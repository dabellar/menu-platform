import { open } from 'sqlite';
import sqlite3 from 'sqlite3';

/**
 * @author Darleine Abellard
 * Eulerity FDE Assignment
 * 
 * Creates the db the API is built on
 */

// open/create the database
export async function getDb() {
    const db = await open({
        filename: './menu.db',
        driver: sqlite3.Database
    });

    await db.exec(`
        CREATE TABLE IF NOT EXISTS menu_items (
            id INTEGER PRIMARY KEY,
            restaurant_id TEXT NOT NULL,
            name TEXT NOT NULL,
            price REAL NOT NULL,
            description TEXT NOT NULL,
            allergies TEXT,
            image_url TEXT
        )
    `);

    return db;
}
