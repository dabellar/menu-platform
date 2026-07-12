/**
 * @author Darleine Abellard
 * Eulerity FDE Assignment
 *
 * Logic for talking to the menu API
 * Contains plain functions that fetch, create, update, and delete menu items
 *
 * Every function distinguishes two kinds of failure, since a restaurant
 * owner needs to see different things for each:
 *   - the backend is unreachable entirely (network down, wrong URL,
 *     server not running) -- fetch() itself throws in this case
 *   - the backend responded, but with an error status (bad request,
 *     server error, etc.) -- response.ok is false in this case
 */

import type { MenuItem } from "./types.js";

/**
 * Fetches all menu items from the given API base URL.
 *
 * @param {string} apiUrl - the backend's base URL
 * @param {string} restaurantId - which restaurant's menu to load
 * @returns {Promise<MenuItem[]>} array of all menu items
 * @throws {Error} distinguishing "unreachable" from "server error" so
 * callers can show the right message to the user
 */
export async function fetchMenuItems(apiUrl: string, restaurantId: string): Promise<MenuItem[]> {
  let response: Response;
  try {
    response = await fetch(`${apiUrl}/menu-items?restaurant_id=${encodeURIComponent(restaurantId)}`);
  } catch (err) {
    throw new Error("Could not reach the menu server. Please check your connection.");
  }
  if (!response.ok) {
    throw new Error(`Menu server returned an error (status ${response.status}).`);
  }
  return response.json();
}

/**
 * Creates a new menu item.
 *
 * @param {string} apiUrl - the backend's base URL
 * @param {string} restaurantId - which restaurant this item belongs to
 * @param {Object} newItem - fields for the new item (no id -- server assigns it)
 * @returns {Promise<MenuItem>} the created item, including its new id
 * @throws {Error} distinguishing "unreachable" from "server error"
 */
export async function createMenuItem(
    apiUrl: string, 
    restaurantId: string, 
    newItem: Omit<MenuItem, "id" | "restaurant_id">,
    authToken?: string
): Promise<MenuItem> {
  let response: Response;
  try {
    response = await fetch(`${apiUrl}/menu-items`, {
      method: "POST",
      headers: { "Content-Type": "application/json",
      ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      },
      body: JSON.stringify({ restaurant_id: restaurantId, ...newItem }),
    });
  } catch (err) {
    throw new Error("Could not reach the menu server. Please check your connection.");
  }
  if (!response.ok) {
    throw new Error(`Failed to create item (status ${response.status}).`);
  }
  return response.json();
}

/**
 * Partially updates an existing menu item.
 *
 * @param {string} apiUrl - the backend's base URL
 * @param {string} restaurantId - which restaurant this item belongs to
 * @param {number} id - id of the item to update
 * @param {Object} updates - only the fields being changed
 * @returns {Promise<MenuItem>} the updated item
 * @throws {Error} distinguishing "unreachable" from "server error"
 */
export async function updateMenuItem(
  apiUrl: string,
  restaurantId: string,
  id: number,
  updates: Partial<Omit<MenuItem, "id" | "restaurant_id">>,
  authToken?: string
): Promise<MenuItem> {
  let response: Response;
  try {
    response = await fetch(`
      ${apiUrl}/menu-items/${id}?restaurant_id=${encodeURIComponent(restaurantId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json",
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        },
        body: JSON.stringify(updates),
    });
  } catch (err) {
    throw new Error("Could not reach the menu server. Please check your connection.");
  }
  if (!response.ok) {
    throw new Error(`Failed to update item (status ${response.status}).`);
  }
  return response.json();
}

/**
 * Deletes a menu item by id.
 *
 * @param {string} apiUrl - the backend's base URL
 * @param {string} restaurantId - which restaurant this item belongs to
 * @param {number} id - id of the item to delete
 * @throws {Error} distinguishing "unreachable" from "server error"
 */
export async function deleteMenuItem(apiUrl: string, restaurantId: string, id: number, authToken?: string): Promise<void> {
  let response: Response;
  try {
    response = await fetch(`
        ${apiUrl}/menu-items/${id}?restaurant_id=${encodeURIComponent(restaurantId)}`, {
            method: "DELETE",
            headers: authToken ? { Authorization: `Bearer ${authToken}` } : {},
    });
  } catch (err) {
    throw new Error("Could not reach the menu server. Please check your connection.");
  }
  if (!response.ok) {
    throw new Error(`Failed to delete item (status ${response.status}).`);
  }
}