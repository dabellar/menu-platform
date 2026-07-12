/**
 * @author Darleine Abellard
 * Eulerity FDE Assignment
 * 
 * Shared type definition for menu-admin
 */

/**
 * Shape of a menu-item, matching the SQLite table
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