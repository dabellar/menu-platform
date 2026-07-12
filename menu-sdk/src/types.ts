/**
 * @author Darleine Abellard
 * Eulerity FDE Assignment
 *
 * Shared type definitions for the menu SDK. Identical shape to
 * menu-admin's types.ts -- both must match the backend's menu_items
 * table, since they're both clients of the same API.
 */

/**
 * The shape of a menu item, matching the menu_items SQLite table.
 */
export interface MenuItem {
  id: number;
  restaurant_id: string;
  name: string;
  price: number;
  description: string;
  allergies: string | null;
  image_url: string | null;
}