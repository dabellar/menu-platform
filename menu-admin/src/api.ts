/**
 * @author Darleine Abellard
 * Eulerity FDE Assignment 
 * 
 * Helper functions that are responsible for talking to the backend API.
 */

import type { MenuItem } from "./types";

const API_BASE = "http://localhost:8080";
const RESTAURANT_ID = import.meta.env.VITE_RESTAURANT_ID;

// menu-admin's own credential for talking to its backend. In a real
// deployment this would be a genuine secret, rotated and stored
// securely -- for this project, it comes from the same .env pattern
// as RESTAURANT_ID, so it's a config change, not a hardcoded value.
const AUTH_TOKEN = import.meta.env.VITE_AUTH_TOKEN;

/**
 * Fetches all menu items from the backend
 */
export async function fetchMenuItems(): Promise<MenuItem[]> {
    const response = await fetch(`
        ${API_BASE}/menu-items?restaurant_id=${encodeURIComponent(RESTAURANT_ID)}`);
    if (!response.ok) {
        throw new Error("Failed to fetch menu items");
    }
    return response.json();
}

/**
 * Creates a new menu item
 * 
 * @param {Object} newItem - fields for the new item
 * @returns {Promise<MenuItem>} the created item, including its new id
 * @throws {Error} if the request fails
 */
export async function createMenuItem(
    newItem: Omit<MenuItem, "id" | "restaurant_id">
): Promise<MenuItem> {
    const response = await fetch(`${API_BASE}/menu-items`, {
        method: "POST",
        headers: { 
            "Content-Type": "application/json",
            Authorization: `Bearer ${AUTH_TOKEN}`,
         },
        body: JSON.stringify({ restaurant_id: RESTAURANT_ID, ...newItem}),
    });
    if (!response.ok) {
        throw new Error("Failed to create menu item");
    }
    return response.json();
}

/**
 * Partially updates an existing menu item
 * 
 * @param {number} id - id of the item to update
 * @param {Object} updates - only the fields being changed
 * @returns {Promise<MenuItem>} the updated item
 * @throws {Error} if the request fails
 */
export async function updateMenuItem(
    id: number, 
    updates: Partial<Omit<MenuItem, "id" | "restaurant_id">>
): Promise<MenuItem> {
    const response = await fetch(`
        ${API_BASE}/menu-items/${id}?restaurant_id=${encodeURIComponent(RESTAURANT_ID)}`, {
        method: "PATCH",
        headers: { 
            "Content-Type": "application/json",
            Authorization: `Bearer ${AUTH_TOKEN}`,
        },
        body: JSON.stringify(updates),
    });
    if (!response.ok) {
        throw new Error("Failed to update menu item");
    }
    return response.json();
}

/**
 * Deletes a menu item by id
 * 
 * @param {number} id - id of the item to delete
 * @throws {Error} if the request fails
 */
export async function deleteMenuItem(id: number): Promise<void> {
    const response = await fetch(`
        ${API_BASE}/menu-items/${id}?restaurant_id=${encodeURIComponent(RESTAURANT_ID)}`, 
        { method: "DELETE",
            headers: {
                Authorization: `Bearer ${AUTH_TOKEN}`,
            },
        }
    );
    if (!response.ok) {
        throw new Error("Failed to delete menu item");
    }
}
