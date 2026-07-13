/**
 * @author Darleine Abellard
 * Eulerity FDE Assignment
 * 
 * Backend API for menu items. 
 * 
 * This API supports the following endpoints:
 *  GET /menu-items
 *  GET /menu-items/:id
 *  POST /menu-items
 *  PATCH /menu-items/:id
 *  DELETE /menu-items/:id
 */

import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import { getDb } from './db.js';

interface MenuItem {
    id: number;
    restaurant_id: string;
    name: string;
    price: number;
    description: string;
    allergies: string | null;
    image_url: string | null;
}

const CLIENT_ERR_CODE = 400;
const SERVER_ERR_CODE = 500;
const CREATED_CODE = 201;
const SERVER_ERROR = "Server error... Please try again later.";
const DEBUG = true;
const API_TOKEN = process.env.API_TOKEN || "dev-secret-token";

const app = express();
app.use(cors()); // clients able to fetch from API from other domains 
app.use(express.json());

/**
 * Minimal auth check for write operations -- confirms the request carries
 * the expected bearer token before allowing create/update/delete
 * Not full production-grade authorization
 * Token is supplied by the host at mount time via the auth-token attribute
 */
function requireAuth(req: Request, res: Response, next: NextFunction) {
    const authHeader = req.headers.authorization;
    if (authHeader !== `Bearer ${API_TOKEN}`) {
        res.status(401);
        next(Error("Unauthorized"));
        return;
    }
    next();
}

/********************************* ENDPOINTS **********************************/

/**
 * Returns a list of JSON objects of all menu items for the given restaurant_id
 * Sends a 400 error if restaurant_id is missing from the query string
 * Sends a 500 error if something's wrong server side
 */
app.get("/menu-items", async(req: Request, res: Response, next: NextFunction) => {
    const { restaurant_id } = req.query;
    if (!restaurant_id) {
        res.status(CLIENT_ERR_CODE);
        return next(Error("restaurant_id is required"));
    }
    try {
        const all_items = await db.all<MenuItem[]>(
            "SELECT * FROM menu_items WHERE restaurant_id = ?", restaurant_id
        );
        res.json(all_items);
    } catch (err) {
        res.status(SERVER_ERR_CODE);
        next(err);
    }
});

/**
 * Returns a JSON object of single menu item by id, scoped to restaurant_id
 * Sends a 400 error if restaurant_id is missing from the query string
 * Sends a 400 error if the id doesn't match any item for that restaurant
 * Sends a 500 error if something's wrong server side
 */
app.get("/menu-items/:id", async(req: Request, res: Response, next: NextFunction) => {
    const { restaurant_id } = req.query;
    if (!restaurant_id) {
        res.status(CLIENT_ERR_CODE);
        return next(Error("restaurant_id is required"));
    }
    try {
        const item = await db.get<MenuItem>(
            "SELECT * FROM menu_items WHERE id = ? AND restaurant_id = ?", req.params.id, restaurant_id);
        if (item) {
            res.json(item);
        } else {
            res.status(CLIENT_ERR_CODE);
            next(Error("No menu item found with that id"));
        }
    } catch (err) {
        res.status(SERVER_ERR_CODE);
        next(err);
    }
});

/**
 * Creates a new menu item and sends newly created JSON if successful
 * Sends a 400 error if required fields (restaurant_id, name, price, description) are missing
 * Sends a 500 error if something's wrong server side
 */
app.post("/menu-items", requireAuth, async(req: Request, res: Response, next: NextFunction) => {
    const { restaurant_id, name, price, description, allergies, image_url } = req.body;
    if (!restaurant_id || !name || price === undefined || !description) {
        res.status(CLIENT_ERR_CODE);
        return next(Error("restaurant_id, name, price and description are required to create a menu item"));
    }
    try {
        const result = await db.run(
            "INSERT INTO menu_items (restaurant_id, name, price, description, allergies, image_url) VALUES (?, ?, ?, ?, ?, ?)",
            restaurant_id, name, price, description, allergies || null, image_url || null
        );
        const newItem = await db.get<MenuItem>(
            "SELECT * FROM menu_items WHERE id = ?",
            result.lastID
        );
        res.status(CREATED_CODE);
        res.json(newItem);
    } catch (err) {
        res.status(SERVER_ERR_CODE);
        next(err);
    }
});

/**
 * Updates an existing menu item by id, scoped to restaurant_id, with only the
 * fields provided (omitted fields keep current  value)
 * sends updated JSON if successful
 * Sends a 400 error if restaurant_id is missing from the query string
 * Sends a 400 error if the id doesn't exist for that restaurant
 * Sends a 500 error if something's wrong on the server side
 */
app.patch("/menu-items/:id", requireAuth, async(req: Request, res: Response, next: NextFunction) => {
    const { restaurant_id } = req.query;
    const { name, price, description, allergies, image_url } = req.body;
    if (!restaurant_id) {
        res.status(CLIENT_ERR_CODE);
        return next(Error("restaurant_id is required"));
    }
    try {
        const existing = await db.get<MenuItem>(
            "SELECT * FROM menu_items WHERE id = ? AND restaurant_id = ?",
            req.params.id, restaurant_id
        );
        if (!existing) {
            res.status(CLIENT_ERR_CODE);
            return next(Error("No menu item found with that id"));
        }
        // only overwrite fields that were included
        const updatedName = name !== undefined ? name : existing.name;
        const updatedPrice = price !== undefined ? price : existing.price;
        const updatedDescription = description !== undefined ? description : existing.description;
        const updatedAllergies = allergies !== undefined ? allergies : existing.allergies;
        const updatedImageUrl = image_url !== undefined ? image_url : existing.image_url;

        // sanity check for required fields
        if (!updatedName || updatedPrice === undefined || !updatedDescription) {
            res.status(CLIENT_ERR_CODE);
            return next(Error("name, price, and description cannot be empty"));
        }

        await db.run(
            "UPDATE menu_items SET name = ?, price = ?, description = ?, allergies = ?, image_url = ? WHERE id = ? AND restaurant_id = ?",
            updatedName,
            updatedPrice,
            updatedDescription,
            updatedAllergies || null,
            updatedImageUrl || null,
            req.params.id,
            restaurant_id
        );
        const updatedItem = await db.get<MenuItem>(
            "SELECT * FROM menu_items WHERE id = ? AND restaurant_id = ?", req.params.id, restaurant_id
        );
        res.json(updatedItem);
    } catch (err) {
        res.status(SERVER_ERR_CODE);
        next(err);
    }
});

/**
 * Deletes a menu item by id, scoped to restaurant_id, and sends a confirmation
 * message with deleted item if successful
 * Sends a 400 error if restaurant_id is missing from the query string
 * Sends a 400 error if the id doesn't exist for that restaurant
 * Sends a 500 error if something's wrong server side
 */
app.delete("/menu-items/:id", requireAuth, async(req: Request, res: Response, next: NextFunction) => {
    const { restaurant_id } = req.query;
    if (!restaurant_id) {
        res.status(CLIENT_ERR_CODE);
        return next(Error("restaurant_id is required"));
    }
    try {
        const existing = await db.get<MenuItem>(
            "SELECT * FROM menu_items WHERE id = ? AND restaurant_id = ?", req.params.id, restaurant_id
        );
        if (!existing) {
            res.status(CLIENT_ERR_CODE);
            return next(Error("No menu item found with that id"));
        }
        await db.run("DELETE FROM menu_items WHERE id = ? AND restaurant_id = ?", req.params.id, restaurant_id);
        res.json({ message: "Menu item deleted", deletedItem: existing })
    } catch (err) {
        res.status(SERVER_ERR_CODE);
        next(err);
    }
});

/****************************** ERROR HANDLING ********************************/

/** 
 * Error handling middleware function
 */
function errorHandler(err: Error, req: Request, res: Response, next: NextFunction) {
    res.type("text");
    if (DEBUG) {
        console.error(err);
        res.send(err.message);
    } else {
        res.send(SERVER_ERROR);
    }
}

app.use(errorHandler);

let db: Awaited<ReturnType<typeof getDb>>;

async function startServer() {
    db = await getDb();
    console.log("Connected to database.");

    const PORT = process.env.PORT || 8080;
    app.listen(PORT, () => {
        console.log(`Listening on port ${PORT} ...`);
        console.log(`URL: http://localhost:${PORT}`);
    });
}
startServer();