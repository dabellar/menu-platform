/**
 * @author Darleine Abellard
 * Eulerity FDE Assignment 
 * 
 * The main component for the menu-admin app
 * Displays the list of menu items 
 * and handles adding new ones via modal form
 */

import { useState, useEffect, useRef } from "react";
import type { MenuItem } from "./types";
import { fetchMenuItems, createMenuItem, updateMenuItem, deleteMenuItem } from "./api";
import "./App.css"

function App() {
  /*************************** STATE ***************************/

  // holds an error message to display, or null if there's no error
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // the current list of menu items, loaded from the API
  const [items, setItems] = useState<MenuItem[]>([]); 

  // ref to the <dialog> elem, so can call .showModal()/.close()
  const dialogRef = useRef<HTMLDialogElement>(null);

  // controlled form fields for the "add item" form
  const [formName, setFormName] = useState("");
  const [formPrice, setFormPrice] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [formAllergies, setFormAllergies] = useState("");
  const [formImageURL, setFormImageURL] = useState("");

  // if this holds an item, the dialog is in "edit" mode, pre-filled with
  // that item's data; if null, the dialog is in "add" mode
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);

  // the item currently pending a delete confirmation, or null if none
  const [deletingItem, setDeletingItem] = useState<MenuItem | null>(null);

  // true while the initial menu items are being fetched
  const [isLoading, setIsLoading] = useState(true);

  // holds an error message specific to the initial load, or null
  const [loadError, setLoadError] = useState<string | null>(null);

  /**
   * Describes each field in the add-item form: its id, label, input type,
   * current value, and setter. Rendered with .map() below instead of
   * repeating the same label+input markup five times.
   */
  const formFields = [
    { id: "item-name", label: "Name", type: "text", value: formName, onChange: setFormName, required: true },
    { id: "item-price", label: "Price", type: "number", value: formPrice, onChange: setFormPrice, required: true },
    { id: "item-description", label: "Description", type: "textarea", value: formDescription, onChange: setFormDescription, required: true },
    { id: "item-allergies", label: "Allergies", type: "text", value: formAllergies, onChange: setFormAllergies, required: false },
    { id: "item-image-url", label: "Image URL", type: "url", value: formImageURL, onChange: setFormImageURL, required: false },
  ];
  

  /************************** EFFECTS ****************************/ 

  // fetch menu items on load, tracking loading and error state
  useEffect(() => {
    async function loadItems() {
      try {
        const data = await fetchMenuItems();
        setItems(data);
      } catch (err) {
        console.error(err);
        setLoadError("Failed to load menu items. Please refresh the page.");
      } finally {
        setIsLoading(false);
      }
    }
    loadItems();
  }, []);


  /************************** HANDLERS ***************************/

  /**
   * Opens the item dialog in "add" mode -- empty form.
   */
  function openAddDialog() {
    setEditingItem(null);
    clearForm();
    dialogRef.current?.showModal();
  }

  /**
   * Opens the item dialog in "edit" mode, pre-filled with the given item.
   *
   * @param {MenuItem} item - the item being edited
   */
  function openEditDialog(item: MenuItem) {
    setEditingItem(item);
    setFormName(item.name);
    setFormPrice(item.price.toString());
    setFormDescription(item.description ?? "");
    setFormAllergies(item.allergies ?? "");
    setFormImageURL(item.image_url ?? "");
    dialogRef.current?.showModal();
  }

  /**
   * Closes the item dialog and resets its state.
   */
  function closeItemDialog() {
    dialogRef.current?.close();
    clearForm();
    setEditingItem(null);
    setErrorMessage(null);
  }

  /**
   * Clears all "add item" form fields
   */
  function clearForm() {
    setFormName("");
    setFormPrice("");
    setFormDescription("");
    setFormAllergies("");
    setFormImageURL("");
  }

/**
   * Handles submission of the item dialog form. Creates a new item if
   * editingItem is null, otherwise updates the existing item.
   */
  async function handleSubmitItem(evt: React.SyntheticEvent) {
    evt.preventDefault();
    setErrorMessage(null);

    const itemData = {
      name: formName,
      price: parseFloat(formPrice),
      description: formDescription,
      allergies: formAllergies || null,
      image_url: formImageURL || null,
    };

    try {
      if (editingItem) {
        // EDIT MODE: update the existing item, then replace it in the list
        const updated = await updateMenuItem(editingItem.id, itemData);
        setItems(items.map((item) => (item.id === updated.id ? updated : item)));
      } else {
        // ADD MODE: create a new item, then append it to the list
        const created = await createMenuItem(itemData);
        setItems([...items, created]);
      }
      closeItemDialog();
    } catch (err) {
      console.error(err);
      setErrorMessage(
        editingItem ? "Failed to update item. Please try again." : "Failed to add item. Please try again."
      );
    }
  }

  /**
   * Deletes the currently-pending item, then removes it from the list.
   */
  async function handleConfirmDelete() {
    if (!deletingItem) return;
    setErrorMessage(null);

    try {
      await deleteMenuItem(deletingItem.id);
      setItems(items.filter((item) => item.id !== deletingItem.id));
      setDeletingItem(null);
    } catch (err) {
      console.error(err);
      setErrorMessage("Failed to delete item. Please try again.");
    }
  }

  /**************************** RENDER ****************************/

  return (
    // top-level wrapper for the whole app 
    <main className="app">
      <header className="app-header">
        <h1>Menu Admin</h1>
        <button className="add-item-btn" onClick={openAddDialog} disabled={isLoading || !!loadError}>
          Add Item
        </button>
      </header>

      {isLoading ? (
        <p className="status-message">Loading menu items...</p>
      ) : loadError ? (
        <p className="error-message" role="alert">{loadError}</p>
      ) : items.length === 0 ? (
        <p className="status-message">No menu items yet. Click "Add Item" to create your first one!</p>
      ) : (
         <section className="menu-list" aria-label="Menu items">
          {items.map((item) => (
            // <figure> + <figcaption> -- an image with an associated caption
            <figure key={item.id} className="menu-card">
              <img
                className="menu-card-image"
                src={item.image_url ?? "/placeholder-food.png"}
                alt={item.name}
              />
              <figcaption className="menu-card-info">
                <h2>{item.name}</h2>
                <p className="menu-card-description">{item.description}</p>
                {/* only render the allergies line if there are any */}
                {item.allergies && (
                  <p className="menu-card-allergies">
                    Allergies: {item.allergies}
                  </p>
                )}
              </figcaption>
              <p className="menu-card-price">${item.price.toFixed(2)}</p>
              <div className="menu-card-actions">
                <button className="edit-btn" onClick={() => openEditDialog(item)}>
                  Edit
                </button> 
                {deletingItem?.id === item.id ? (
                  <div className="delete-confirm">
                    <p>Delete {item.name}?</p>
                    <button className="confirm-delete-btn" onClick={handleConfirmDelete}>
                      Yes, delete
                    </button>
                    <button className="cancel-delete-btn" onClick={() => setDeletingItem(null)}>
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button className="delete-btn" onClick={() => setDeletingItem(item)}>
                    Delete
                  </button>
                )}
              </div>
            </figure>
          ))}
        </section>
      )}

      {/* ---------------- ADD ITEM MODAL ---------------- */}
      <dialog ref={dialogRef} className="item-dialog">
        <button
          type="button"
          className="close-dialog-btn"
          onClick={closeItemDialog}
          aria-label="Close dialog">
          &times;
        </button>
        <h2>{editingItem ? "Edit Item" : "New Item"}</h2>
        {errorMessage && (
          <p className="error-message" role="alert">
            {errorMessage}
          </p>
        )}
        <form onSubmit={handleSubmitItem}>
          {formFields.map((field) => (
            <label key={field.id} htmlFor={field.id}>
              {field.label}:
              {field.type === "textarea" ? (
                <textarea
                  id={field.id}
                  value={field.value}
                  onChange={(evt) => field.onChange(evt.target.value)}
                  required={field.required}
                />
              ) : (
                <input
                  id={field.id}
                  type={field.type}
                  value={field.value}
                  onChange={(evt) => field.onChange(evt.target.value)}
                  required={field.required}
                />
              )}
            </label>
          ))}
          <input type="submit" value={editingItem ? "Save Changes" : "Add Item"} />
        </form>
      </dialog>

    </main>
  );
}

export default App;