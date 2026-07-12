//#region src/core.ts
async function e(e, t) {
	let n;
	try {
		n = await fetch(`${e}/menu-items?restaurant_id=${encodeURIComponent(t)}`);
	} catch {
		throw Error("Could not reach the menu server. Please check your connection.");
	}
	if (!n.ok) throw Error(`Menu server returned an error (status ${n.status}).`);
	return n.json();
}
async function t(e, t, n) {
	let r;
	try {
		r = await fetch(`${e}/menu-items`, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				restaurant_id: t,
				...n
			})
		});
	} catch {
		throw Error("Could not reach the menu server. Please check your connection.");
	}
	if (!r.ok) throw Error(`Failed to create item (status ${r.status}).`);
	return r.json();
}
async function n(e, t, n, r) {
	let i;
	try {
		i = await fetch(`
        ${e}/menu-items/${n}?restaurant_id=${encodeURIComponent(t)}`, {
			method: "PATCH",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(r)
		});
	} catch {
		throw Error("Could not reach the menu server. Please check your connection.");
	}
	if (!i.ok) throw Error(`Failed to update item (status ${i.status}).`);
	return i.json();
}
async function r(e, t, n) {
	let r;
	try {
		r = await fetch(`
        ${e}/menu-items/${n}?restaurant_id=${encodeURIComponent(t)}`, { method: "DELETE" });
	} catch {
		throw Error("Could not reach the menu server. Please check your connection.");
	}
	if (!r.ok) throw Error(`Failed to delete item (status ${r.status}).`);
}
//#endregion
//#region src/widget.ts
var i = class extends HTMLElement {
	shadow;
	items = [];
	isLoading = !0;
	errorMessage = null;
	editingItem = null;
	isSaving = !1;
	deletingItemId = null;
	dialogEl = null;
	constructor() {
		super(), this.shadow = this.attachShadow({ mode: "open" });
	}
	connectedCallback() {
		this.getRestaurantId() || console.warn("menu-widget: no restaurant-id attribute set. The widget will not function correctly without one."), this.render(), this.loadItems();
	}
	async loadItems() {
		let t = this.getAttribute("api-url") ?? "", n = this.getRestaurantId();
		try {
			this.items = await e(t, n), this.errorMessage = null;
		} catch (e) {
			this.errorMessage = e.message;
		} finally {
			this.isLoading = !1, this.render();
		}
	}
	render() {
		let e = this.shadow.querySelector("ul")?.scrollTop ?? 0;
		if (this.isLoading) {
			this.shadow.innerHTML = `<style>${this.getStyles()}</style><p>Loading menu...</p>`;
			return;
		}
		if (this.errorMessage) {
			this.shadow.innerHTML = `<style>${this.getStyles()}</style><p style="color: red;">${this.errorMessage}</p>`;
			return;
		}
		let t = this.items.map((e) => this.deletingItemId === e.id ? `
                    <li class="menu-card">
                        <div class="delete-confirm">
                            <p>Delete ${e.name}?</p>
                            <div class="menu-card-actions">
                            <button type="button" class="confirm-delete-btn" data-confirm-delete-id="${e.id}">Yes, delete</button>
                            <button type="button" class="cancel-delete-btn" data-cancel-delete-id="${e.id}">Cancel</button>
                            </div>
                        </div>
                    </li>` : `
                <li class="menu-card">
                    <img class="menu-card-image" src="${e.image_url ?? ""}" alt="${e.name}" />
                    <div class="menu-card-info">
                        <h3>${e.name}</h3>
                        <p class="menu-card-description">${e.description ?? ""}</p>
                        ${e.allergies ? `<p class="menu-card-allergies">Allergies: ${e.allergies}</p>` : ""}
                    </div>
                    <p class="menu-card-price">$${e.price.toFixed(2)}</p>
                    <div class="menu-card-actions">
                        <button type="button" class="edit-btn" data-edit-id="${e.id}">Edit</button>
                        <button type="button" class="delete-btn" data-delete-id="${e.id}">Delete</button>
                    </div>
                </li>`).join(""), n = this.editingItem ? this.buildItemFormHtml(this.editingItem) : this.buildItemFormHtml(null);
		this.shadow.innerHTML = `
            <style>${this.getStyles()}</style>
            <div class="widget-header">
                <button type="button" id="add-item-btn">Add Item</button>
            </div>
            <ul>${t}</ul>
            <dialog id="item-dialog">
                <button type="button" id="close-dialog-btn" aria-label="Close dialog">&times;</button>
                ${n}
            </dialog>`;
		let r = this.shadow.querySelector("ul");
		r && (r.scrollTop = e), this.attachFormListeners(), this.attachListButtonListeners();
	}
	buildItemFormHtml(e) {
		let t = e?.name ?? "", n = e?.price?.toString() ?? "", r = e?.description ?? "", i = e?.allergies ?? "", a = e?.image_url ?? "";
		return `
            <h3>${e ? "Edit Item" : "New Item"}</h3>
            <form id="item-form">
                <label>Name: <input name="name" type="text" value="${t}" required /></label>
                <label>Price: <input name="price" type="number" step="0.01" value="${n}" required /></label>
                <label>Description: <textarea name="description" required>${r}</textarea></label>
                <label>Allergies: <input name="allergies" type="text" value="${i}" /></label>
                <label>Image URL: <input name="image_url" type="url" value="${a}" /></label>
                <input type="submit" value="${this.isSaving ? "Saving..." : e ? "Save Changes" : "Add Item"}" ${this.isSaving ? "disabled" : ""} />
                ${e ? "<button type=\"button\" id=\"cancel-edit-btn\">Cancel</button>" : ""}
            </form>`;
	}
	getStyles() {
		return "\n        * {\n            font-size: 16px;\n            color: #1f2937;\n            box-sizing: border-box;\n        }\n\n        :host {\n            all: initial;\n            display: block;\n            font-family: system-ui, sans-serif;\n            color: #1f2937;\n            font-size: 16px;\n            width: 100%;\n        }\n\n        ul {\n            list-style: none;\n            padding: 0;\n            margin: 0;\n            display: flex;\n            flex-direction: column;\n            gap: 12px;\n            max-height: 400px;\n            overflow-y: auto;\n        }\n\n        li {\n            display: flex;\n            align-items: center;\n            gap: 16px;\n            background-color: #ffffff;\n            border: 1px solid #d8dce1;\n            border-radius: 8px;\n            padding: 16px;\n        }\n\n        .menu-card-image {\n            width: 60px;\n            height: 60px;\n            object-fit: cover;\n            border-radius: 6px;\n            flex-shrink: 0;\n            background-color: #d8dce1;\n        }\n\n        .menu-card-info { flex: 1; }\n        .menu-card-info h3 { margin: 0 0 4px 0; font-size: 16px; }\n        .menu-card-description { margin: 0 0 4px 0; font-size: 13px; opacity: 0.8; }\n        .menu-card-allergies { margin: 0; font-size: 12px; font-weight: 600; color: #a3403c; }\n        .menu-card-price { margin: 0; font-weight: bold; white-space: nowrap; font-size: 16px; }\n        .menu-card-actions { display: flex; flex-direction: column; gap: 6px; width: 70px; }\n\n        .edit-btn, .delete-btn { width: 100%; }\n        .edit-btn { color: #2f5d8a; border-color: #2f5d8a; }\n        .delete-btn { color: #a3403c; border-color: #a3403c; }\n\n        button {\n            cursor: pointer;\n            border-radius: 4px;\n            border: 1px solid #2f5d8a;\n            color: #2f5d8a;\n            background: white;\n            padding: 5px 11px;\n            font-size: 14px;\n        }\n\n        form {\n            display: flex;\n            flex-direction: column;\n            gap: 12px;\n            margin-top: 24px;\n            background-color: #ffffff;\n            border: 1px solid #d8dce1;\n            border-radius: 8px;\n            padding: 24px;\n            color: #1f2937;\n            font-size: 16px;\n        }\n\n        label { display: flex; flex-direction: column; font-size: 14px; gap: 4px; }\n        input, textarea { padding: 6px; border: 1px solid #d8dce1; border-radius: 4px; font-family: inherit; font-size: 14px; }\n        input[type=\"submit\"] { background-color: #2f5d8a; color: white; border: none; cursor: pointer; padding: 8px; margin-top: 8px; font-size: 14px; }\n\n        .widget-header { display: flex; justify-content: flex-end; margin-bottom: 16px; }\n        #add-item-btn { background-color: #2f5d8a; color: white; border: none; padding: 8px 16px; font-size: 14px; }\n\n        dialog { border: none; border-radius: 10px; padding: 24px; width: 350px; background-color: #ffffff; color: #1f2937; }\n        dialog::backdrop { background-color: black; opacity: 0.6; }\n        #close-dialog-btn { float: right; background: none; border: none; font-size: 21px; cursor: pointer; color: #1f2937; }";
	}
	getRestaurantId() {
		return this.getAttribute("restaurant-id") ?? "";
	}
	async handleSubmitItem(r) {
		r.preventDefault();
		let i = r.target, a = new FormData(i), o = this.getAttribute("api-url") ?? "", s = this.getRestaurantId(), c = {
			name: a.get("name"),
			price: parseFloat(a.get("price")),
			description: a.get("description"),
			allergies: a.get("allergies") || null,
			image_url: a.get("image_url") || null
		};
		this.isSaving = !0, this.render();
		try {
			this.editingItem ? await n(o, s, this.editingItem.id, c) : await t(o, s, c), this.items = await e(o, s), this.errorMessage = null, this.editingItem = null, this.dialogEl?.close();
		} catch (e) {
			this.errorMessage = e.message;
		} finally {
			this.isSaving = !1, this.render();
		}
	}
	async handleDeleteItem(t) {
		let n = this.getAttribute("api-url") ?? "", i = this.getRestaurantId();
		try {
			await r(n, i, t), this.items = await e(n, i), this.errorMessage = null;
		} catch (e) {
			this.errorMessage = e.message;
		} finally {
			this.deletingItemId = null, this.render();
		}
	}
	attachFormListeners() {
		this.dialogEl = this.shadow.getElementById("item-dialog"), this.shadow.getElementById("add-item-btn")?.addEventListener("click", () => {
			this.editingItem = null, this.render(), this.dialogEl?.showModal();
		}), this.shadow.getElementById("close-dialog-btn")?.addEventListener("click", () => {
			this.dialogEl?.close();
		}), this.shadow.getElementById("item-form").addEventListener("submit", (e) => this.handleSubmitItem(e)), this.shadow.getElementById("cancel-edit-btn")?.addEventListener("click", () => {
			this.editingItem = null, this.render();
		});
	}
	attachListButtonListeners() {
		this.shadow.querySelectorAll("[data-edit-id]").forEach((e) => {
			e.addEventListener("click", () => {
				let t = Number(e.getAttribute("data-edit-id"));
				this.editingItem = this.items.find((e) => e.id === t) ?? null, this.render(), this.dialogEl?.showModal();
			});
		}), this.shadow.querySelectorAll("[data-delete-id]").forEach((e) => {
			e.addEventListener("click", () => {
				this.deletingItemId = Number(e.getAttribute("data-delete-id")), this.render();
			});
		}), this.shadow.querySelectorAll("[data-confirm-delete-id]").forEach((e) => {
			e.addEventListener("click", () => {
				let t = Number(e.getAttribute("data-confirm-delete-id"));
				this.handleDeleteItem(t);
			});
		}), this.shadow.querySelectorAll("[data-cancel-delete-id]").forEach((e) => {
			e.addEventListener("click", () => {
				this.deletingItemId = null, this.render();
			});
		});
	}
};
customElements.define("menu-widget", i);
//#endregion
