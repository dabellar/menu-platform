/**
 * @author Darleine Abellard
 * Eulerity FDE Assignment
 *
 * The Web Component itself -- a custom HTML element <menu-widget> that
 * renders a restaurant's menu using core.ts's framework-agnostic logic.
 * Uses Shadow DOM so its styles never leak into the host page, and the
 * host page's styles never leak in and break it.
 */

import { fetchMenuItems, createMenuItem, updateMenuItem, deleteMenuItem } from "./core";
import type { MenuItem } from "./types";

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
        this.render(); // show a loading state immediately
        this.loadItems();
    }

    /**
     * Fetches the menu items and re-renders once they arrive (or an
     * error occurs).
     */
    private async loadItems() {
        const apiUrl = this.getAttribute("api-url") ?? "";
        try {
            this.items = await fetchMenuItems(apiUrl);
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
        if (this.isLoading) {
            this.shadow.innerHTML = `<p>Loading menu...</p>`;
            return;
        }

        if (this.errorMessage) {
            this.shadow.innerHTML = `<p style="color: red;">${this.errorMessage}</p>`;
            return;
        }

        const itemsHtml = this.items.map((item) => {
            if (this.deletingItemId === item.id) {
                return `
                    <li>
                        Delete ${item.name}?
                        <button type="button" data-confirm-delete-id="${item.id}">Yes, delete</button>
                        <button type="button" data-cancel-delete-id="${item.id}">Cancel</button>
                    </li>`;
            }
            return `
                <li>
                    ${item.name} — $${item.price.toFixed(2)}
                    <button type="button" data-edit-id="${item.id}">Edit</button>
                    <button type="button" data-delete-id="${item.id}">Delete</button>
                </li>`;
            }).join("");

        // if we're currently editing an item, show its form pre-filled;
        // otherwise show the normal "add new item" form
        const formHtml = this.editingItem ? this.buildItemFormHtml(this.editingItem): this.buildItemFormHtml(null);

        this.shadow.innerHTML = `
            <ul>${itemsHtml}</ul>
            ${formHtml}`
        ;

        this.attachFormListeners();
        this.attachListButtonListeners();
    }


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
     * Re-finds the item-form (just rebuilt by render()) and wires up its
     * submit handler. Must run after every render(), since innerHTML
     * destroys and recreates the form each time.
     */
    private attachFormListeners() {
        const form = this.shadow.getElementById("item-form") as HTMLFormElement;
        form.addEventListener("submit", (evt) => this.handleSubmitItem(evt as SubmitEvent));

        const cancelBtn = this.shadow.getElementById("cancel-edit-btn");
        if (cancelBtn) {
            cancelBtn.addEventListener("click", () => {
                this.editingItem = null;
                this.render();
            });
        }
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
                this.render();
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
                this.render();
            });
        });
    }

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

        const itemData = {
            name: formData.get("name") as string,
            price: parseFloat(formData.get("price") as string),
            description: formData.get("description") as string,
            allergies: (formData.get("allergies") as string) || null,
            image_url: (formData.get("image_url") as string) || null,
        };

        this.isSaving = true;
        this.render();

        try {
            if (this.editingItem) {
                await updateMenuItem(apiUrl, this.editingItem.id, itemData);
            } else {
                await createMenuItem(apiUrl, itemData);
            }
            this.items = await fetchMenuItems(apiUrl);
            this.errorMessage = null;
            this.editingItem = null;
        } catch (err) {
            this.errorMessage = (err as Error).message;
        } finally {
            this.isSaving = false;
            this.render();
        }
    }

    /**
     * Deletes the given item by id, then re-fetches and re-renders.
     * 
     * @param {number} id - id of the item to delete
     */
    private async handleDeleteItem(id: number) {
        const apiUrl = this.getAttribute("api-url") ?? "";
        try {
            await deleteMenuItem(apiUrl, id);
            this.items = await fetchMenuItems(apiUrl);
            this.errorMessage = null;
        } catch (err) {
            this.errorMessage = (err as Error).message;
        } finally {
            this.deletingItemId = null;
            this.render();
        }
    }
}

customElements.define("menu-widget", MenuWidget);