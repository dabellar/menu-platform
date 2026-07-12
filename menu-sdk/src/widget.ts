/**
 * @author Darleine Abellard
 * Eulerity FDE Assignment
 *
 * The Web Component itself -- a custom HTML element <menu-widget> that
 * renders a restaurant's menu using core.ts's framework-agnostic logic.
 * Uses Shadow DOM so its styles never leak into the host page, and the
 * host page's styles never leak in and break it.
 */

import { fetchMenuItems, createMenuItem, updateMenuItem, deleteMenuItem } from "./core.js";
import type { MenuItem } from "./types.js";

/**
 * A custom element representing an embeddable, read-only menu display.
 * Usage in host HTML: <menu-widget api-url="..." restaurant-id="..."></menu-widget>
 */
class MenuWidget extends HTMLElement {
    private shadow: ShadowRoot; // holds the DOM bubble this renders into (invisible to the host page's CSS)
    private items: MenuItem[] = []; // menu items currently loaded
    private isLoading: boolean = true;
    private errorMessage: string | null = null;
    private editingItem: MenuItem | null = null; // null if not editing
    private isSaving: boolean = false; // check to disable form and avoid doubles-submits 
    private deletingItemId: number | null = null;
    private dialogEl: HTMLDialogElement | null = null;
    private formErrorMessage: string | null = null; // error specific to a failed edd/edit/delete
    /**
     * Tells the Custom Elements API which attributes this component
     * should watch for changes. Without this, attributeChangedCallback
     * never fires -- the browser only observes attributes explicitly
     * listed here.
     */
   static observedAttributes = ["mode"];

    constructor() {
        super(); // required -- runs HTMLElement's own setup first
        this.shadow = this.attachShadow({ mode: "open" });
    }

    /**
     * Called automatically by the browser when this element is inserted
     * into the page. This is where we kick off loading the menu data --
     * NOT the constructor, since attributes (like api-url) may not be
     * fully available yet at construction time.
     */
    connectedCallback() {
        const restaurantId = this.getRestaurantId();
        if (!restaurantId) {
            console.warn("menu-widget: no restaurant-id attribute set. The widget will not function correctly without one.")
        }
        this.render(); // show a loading state immediately
        this.loadItems();
    }

    /**
     * Called automatically by the browser whenever one of the attributes
     * listed in observedAttributes changes on this element (including
     * being set, changed, or removed via JS -- not just at initial
     * mount). Used here to re-render when the host toggles mode="display"
     * on or off after the widget is already running.
     * 
     * @param {string} name - which observed attribute changed
     * @param {string | null} oldValue - its previous value
     * @param {string | null} newValue - its new value
     */
    attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null) {
        if (oldValue !== newValue) {
        this.render();
        }
    }

    /**
     * Fetches the menu items and re-renders once they arrive (or an
     * error occurs).
     */
    private async loadItems() {
        const apiUrl = this.getAttribute("api-url") ?? "";
        const restaurantId = this.getRestaurantId();
        try {
            this.items = await fetchMenuItems(apiUrl, restaurantId);
            this.errorMessage = null;
        } catch (err) {
            this.errorMessage = (err as Error).message;
        } finally {
            this.isLoading = false;
            this.render();
        }
    }

    /**
     * Renders the widget's current state (loading, error, or the list of
     * items) into the shadow root.
     */
    private render() {
        // preserve scroll position across re-renders, since innerHTML
        // rebuilds the whole list and would otherwise reset scroll to top
        const list = this.shadow.querySelector("ul");
        const scrollTop = list?.scrollTop ?? 0;

        if (this.isLoading) {
            this.shadow.innerHTML = `<style>${this.getStyles()}</style><p>Loading menu...</p>`;
            return;
        }

        if (this.errorMessage) {
            this.shadow.innerHTML = `<style>${this.getStyles()}</style><p style="color: red;">${this.errorMessage}</p>`;
            return;
        }

        const mode = this.getMode();

        const itemsHtml = this.items.map((item) => {
            if (mode === "display") {
                // read-only card -- no edit/delete controls at all
                return `
                    <li class="menu-card">
                    <img class="menu-card-image" src="${item.image_url ?? ""}" alt="${item.name}" />
                    <div class="menu-card-info">
                        <h3>${item.name}</h3>
                        <p class="menu-card-description">${item.description ?? ""}</p>
                        ${item.allergies ? `<p class="menu-card-allergies">Allergies: ${item.allergies}</p>` : ""}
                    </div>
                    <p class="menu-card-price">$${item.price.toFixed(2)}</p>
                    </li>`;
                }
            if (this.deletingItemId === item.id) {
                return `
                    <li class="menu-card">
                        <div class="delete-confirm">
                            <p>Delete ${item.name}?</p>
                            ${this.formErrorMessage ? `<p style="color: #a3403c; font-size: 14px;">${this.formErrorMessage}</p>` : ""}
                            <div class="menu-card-actions">
                            <button type="button" class="confirm-delete-btn" data-confirm-delete-id="${item.id}">Yes, delete</button>
                            <button type="button" class="cancel-delete-btn" data-cancel-delete-id="${item.id}">Cancel</button>
                            </div>
                        </div>
                    </li>`;
            }
            return `
                <li class="menu-card">
                    <img class="menu-card-image" src="${item.image_url ?? ""}" alt="" />
                    <div class="menu-card-info">
                        <h3>${item.name}</h3>
                        <p class="menu-card-description">${item.description ?? ""}</p>
                        ${item.allergies ? `<p class="menu-card-allergies">Allergies: ${item.allergies}</p>` : ""}
                    </div>
                    <p class="menu-card-price">$${item.price.toFixed(2)}</p>
                    <div class="menu-card-actions">
                        <button type="button" class="edit-btn" data-edit-id="${item.id}">Edit</button>
                        <button type="button" class="delete-btn" data-delete-id="${item.id}">Delete</button>
                    </div>
                </li>`;
        }).join("");

        if (mode === "display") {
            this.shadow.innerHTML = `
            <style>${this.getStyles()}</style>
            <ul>${itemsHtml}</ul>`;
            return;
        }

        // if we're currently editing an item, show its form pre-filled;
        // otherwise show the normal "add new item" form
        const formHtml = this.editingItem ? this.buildItemFormHtml(this.editingItem): this.buildItemFormHtml(null);

        const formErrorHtml = this.formErrorMessage ? `<p style="color: #a3403c; font-size: 14px;">${this.formErrorMessage}</p>` : "";

        this.shadow.innerHTML = `
            <style>${this.getStyles()}</style>
            <div class="widget-header">
                <button type="button" id="add-item-btn">Add Item</button>
            </div>
            <ul>${itemsHtml}</ul>
            <dialog id="item-dialog">
                <button type="button" id="close-dialog-btn" aria-label="Close dialog">&times;</button>
                ${formErrorHtml}
                ${formHtml}
            </dialog>`
        ;

        // restore scroll position on the freshly-rendered list
        const newList = this.shadow.querySelector("ul");
        if (newList) {
            newList.scrollTop = scrollTop;
        }
        this.attachFormListeners();
        this.attachListButtonListeners();
    }

    /**************************** HTML/CSS BUILDING ***************************/

    /**
     * Builds the HTML for the add/edit item form. If itemToEdit is
     * provided, the form is pre-filled with that item's values and
     * will update it on submit; otherwise it's a blank "add new" form.
     *
     * @param {MenuItem | null} itemToEdit - the item being edited, or null to add new
     * @returns {string} the form's HTML
   */
    private buildItemFormHtml(itemToEdit: MenuItem | null): string {
        const name = itemToEdit?.name ?? "";
        const price = itemToEdit?.price?.toString() ?? "";
        const description = itemToEdit?.description ?? "";
        const allergies = itemToEdit?.allergies ?? "";
        const imageUrl = itemToEdit?.image_url ?? "";
        const heading = itemToEdit ? "Edit Item" : "New Item";
        const submitLabel = this.isSaving ? "Saving..." : itemToEdit ? "Save Changes" : "Add Item";

        return `
            <h3>${heading}</h3>
            <form id="item-form">
                <label>Name: <input name="name" type="text" value="${name}" required /></label>
                <label>Price: <input name="price" type="number" step="0.01" value="${price}" required /></label>
                <label>Description: <textarea name="description" required>${description}</textarea></label>
                <label>Allergies: <input name="allergies" type="text" value="${allergies}" /></label>
                <label>Image URL: <input name="image_url" type="url" value="${imageUrl}" /></label>
                <input type="submit" value="${submitLabel}" ${this.isSaving ? "disabled" : ""} />
                ${itemToEdit ? `<button type="button" id="cancel-edit-btn">Cancel</button>` : ""}
            </form>`
        ;
    }

    
    /**
     * Returns the widget's CSS as a string, injected into a <style> tag
     * inside the shadow root on every render. Scoped entirely to this
     * component -- these rules can never leak out to the host page, and
     * the host page's CSS can never reach in here.
     */
    private getStyles(): string {
        return `
        * {
            font-size: 16px;
            color: #1f2937;
            box-sizing: border-box;
        }

        :host {
            all: initial;
            display: block;
            font-family: system-ui, sans-serif;
            color: #1f2937;
            font-size: 16px;
            width: 100%;
        }

        ul {
            list-style: none;
            padding: 0;
            margin: 0;
            display: flex;
            flex-direction: column;
            gap: 12px;
            max-height: 400px;
            overflow-y: auto;
        }

        li {
            display: flex;
            align-items: center;
            gap: 16px;
            background-color: #ffffff;
            border: 1px solid #d8dce1;
            border-radius: 8px;
            padding: 16px;
        }

        .menu-card-image {
            width: 60px;
            height: 60px;
            object-fit: cover;
            border-radius: 6px;
            flex-shrink: 0;
            background-color: #d8dce1;
        }

        .menu-card-info { flex: 1; }
        .menu-card-info h3 { margin: 0 0 4px 0; font-size: 16px; }
        .menu-card-description { margin: 0 0 4px 0; font-size: 13px; opacity: 0.8; }
        .menu-card-allergies { margin: 0; font-size: 12px; font-weight: 600; color: #a3403c; }
        .menu-card-price { margin: 0; font-weight: bold; white-space: nowrap; font-size: 16px; }
        .menu-card-actions { display: flex; flex-direction: column; gap: 6px; width: 70px; }

        .edit-btn, .delete-btn { width: 100%; }
        .edit-btn { color: #2f5d8a; border-color: #2f5d8a; }
        .delete-btn { color: #a3403c; border-color: #a3403c; }

        .confirm-delete-btn { 
            background-color: #a3403c;
            color: white;
            border: none;
        }

        .confirm-delete-btn:hover {
            background-color: #8a3330;
        }

        .cancel-delete-btn {
            background: white;
            border: 1px solid #ccc;
            color: #1f2937;
        }

        .cancel-delete-btn:hover {
            background-color: #f0f0f0;
        }

        button {
            cursor: pointer;
            border-radius: 4px;
            border: 1px solid #2f5d8a;
            color: #2f5d8a;
            background: white;
            padding: 5px 11px;
            font-size: 14px;
        }

        form {
            display: flex;
            flex-direction: column;
            gap: 12px;
            margin-top: 24px;
            background-color: #ffffff;
            border: 1px solid #d8dce1;
            border-radius: 8px;
            padding: 24px;
            color: #1f2937;
            font-size: 16px;
        }

        label { display: flex; flex-direction: column; font-size: 14px; gap: 4px; }
        input, textarea { padding: 6px; border: 1px solid #d8dce1; border-radius: 4px; font-family: inherit; font-size: 14px; }
        input[type="submit"] { background-color: #2f5d8a; color: white; border: none; cursor: pointer; padding: 8px; margin-top: 8px; font-size: 14px; }

        .widget-header { display: flex; justify-content: flex-end; margin-bottom: 16px; }
        #add-item-btn { background-color: #2f5d8a; color: white; border: none; padding: 8px 16px; font-size: 14px; }

        dialog { border: none; border-radius: 10px; padding: 24px; width: 350px; background-color: #ffffff; color: #1f2937; }
        dialog::backdrop { background-color: black; opacity: 0.6; }
        #close-dialog-btn { float: right; background: none; border: none; font-size: 21px; cursor: pointer; color: #1f2937; }`;
    }

    /**
     * Reads the restaurant-id attribute -- required config telling the
     * widget which restaurant's menu to load and modify.
     * 
     * @returns {string} the restaurant id, or an empty string if unset
     * (which will correctly fail against the backend, since it requires this value)
     */
    private getRestaurantId(): string {
        return this.getAttribute("restaurant-id") ?? "";
    }
    
    /**
     * Reads the auth-token attribute -- sent as a Bearer token on write
     * requests so the backend can verify the request is authorized.
     * Never hardcoded in the SDK's own code; supplied by the host at
     * mount time, the same way api-url and restaurant-id are.
     * 
     * @returns {string | undefined} the token, or undefined if unset
     */
    private getAuthToken(): string | undefined {
        return this.getAttribute("auth-token") ?? undefined;
    }

    /**
     * Reads the mode attribute -- "admin" (default) shows full CRUD
     * management; "display" shows a read-only menu list with no add/
     * edit/delete controls, intended for a restaurant's public-facing
     * page rather than a staff-only admin area.
     * 
     * @returns {"admin" | "display"} the widget's current mode
     */
    private getMode(): "admin" | "display" {
        return this.getAttribute("mode") === "display" ? "display" : "admin";
    }

    /******************************* HANDLERS *********************************/
        
    /**
     * Handles submission of the item form. Creates a new item if
     * editingItem is null, otherwise updates the existing item.
     *
     * @param {SubmitEvent} evt - the form's submit event
     */
    private async handleSubmitItem(evt: SubmitEvent) {
        evt.preventDefault();

        const form = evt.target as HTMLFormElement;
        const formData = new FormData(form);
        const apiUrl = this.getAttribute("api-url") ?? "";
        const restaurantId = this.getRestaurantId();

        const itemData = {
            name: formData.get("name") as string,
            price: parseFloat(formData.get("price") as string),
            description: formData.get("description") as string,
            allergies: (formData.get("allergies") as string) || null,
            image_url: (formData.get("image_url") as string) || null,
        };

        this.isSaving = true;
        this.formErrorMessage = null;
        this.render();
        this.dialogEl?.showModal();

        try {
            if (this.editingItem) {
                await updateMenuItem(apiUrl, restaurantId, this.editingItem.id, itemData, this.getAuthToken());
            } else {
                await createMenuItem(apiUrl, restaurantId, itemData, this.getAuthToken());
            }
            this.items = await fetchMenuItems(apiUrl, restaurantId);
            this.editingItem = null;
            this.dialogEl?.close();
        } catch (err) {
            this.formErrorMessage = (err as Error).message;
        } finally {
            this.isSaving = false;
            this.render();
            if (this.formErrorMessage) {
                this.dialogEl?.showModal();
            }
        }
    }

    /**
     * Deletes the given item by id, then re-fetches and re-renders.
     * 
     * @param {number} id - id of the item to delete
     */
    private async handleDeleteItem(id: number) {
        const apiUrl = this.getAttribute("api-url") ?? "";
        const restaurantId = this.getRestaurantId();
        this.formErrorMessage = null;
        try {
            await deleteMenuItem(apiUrl, restaurantId, id, this.getAuthToken());
            this.items = await fetchMenuItems(apiUrl, restaurantId);
            this.deletingItemId = null;
        } catch (err) {
            this.formErrorMessage = (err as Error).message;
        } finally {
            this.render();
        }
    }

    /******************************* LISTENERS ********************************/

    /**
     * Re-finds the item-form (just rebuilt by render()) and wires up its
     * submit handler. Must run after every render(), since innerHTML
     * destroys and recreates the form each time.
     */
    private attachFormListeners() {
        this.dialogEl = this.shadow.getElementById("item-dialog") as HTMLDialogElement;
        
        const addBtn = this.shadow.getElementById("add-item-btn");
        addBtn?.addEventListener("click", () => {
            this.editingItem = null;
            this.formErrorMessage = null;
            this.render();
            this.dialogEl?.showModal();
        });

        const closeBtn = this.shadow.getElementById("close-dialog-btn");
        closeBtn?.addEventListener("click", () => {
            this.formErrorMessage = null;
            this.dialogEl?.close();
        });

        const form = this.shadow.getElementById("item-form") as HTMLFormElement;
        form.addEventListener("submit", (evt) => this.handleSubmitItem(evt as SubmitEvent));

        const cancelBtn = this.shadow.getElementById("cancel-edit-btn");
        cancelBtn?.addEventListener("click", () => {
            this.editingItem = null;
            this.formErrorMessage = null;
            this.render();
        });
  }

    /**
     * Re-finds every Edit/Delete button in the freshly-rendered list and
     * wires up their click handlers, reading each button's stamped
     * data-edit-id/data-delete-id to know which item it belongs to.
     */
    private attachListButtonListeners() {
        const editButtons = this.shadow.querySelectorAll("[data-edit-id]");
        editButtons.forEach((btn) => {
            btn.addEventListener("click", () => {
                const id = Number(btn.getAttribute("data-edit-id"));
                this.editingItem = this.items.find((item) => item.id === id) ?? null;
                this.formErrorMessage = null;
                this.render();
                this.dialogEl?.showModal();
            });
        });
        const deleteButtons = this.shadow.querySelectorAll("[data-delete-id]");
        deleteButtons.forEach((btn) => {
            btn.addEventListener("click", () => {
                this.deletingItemId = Number(btn.getAttribute("data-delete-id"));
                this.render();
            });
        });

        const confirmButtons = this.shadow.querySelectorAll("[data-confirm-delete-id]");
        confirmButtons.forEach((btn) => {
            btn.addEventListener("click", () => {
                const id = Number(btn.getAttribute("data-confirm-delete-id"));
                this.handleDeleteItem(id);
            });
        });

        const cancelDeleteButtons = this.shadow.querySelectorAll("[data-cancel-delete-id]");
        cancelDeleteButtons.forEach((btn) => {
            btn.addEventListener("click", () => {
                this.deletingItemId = null;
                this.formErrorMessage = null;
                this.render();
            });
        });
    }
}

customElements.define("menu-widget", MenuWidget);