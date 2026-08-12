# Menu API Documentation

**Author:** Darleine Abellard

**Last Updated:** 08/12/26

_Note: Documentation format adapted from my Full Fit Fashions API docs (CS132)_

The Menu API provides functionality to retrieve, create, edit, and delete menu items for a restaurant. It's the backend used by the menu-admin app and the embeddable menu SDK. Every request is scoped to a single restaurant via `restaurant_id`, so multiple restaurants' menus never mix.

Summary of endpoints:

- GET /menu-items
- GET /menu-items/:id
- POST /menu-items
- PATCH /menu-items/:id
- DELETE /menu-items/:id

In the current version of this API, all error responses are returned as plain text. Any 500 errors represent a server-side issue and include a generic error message. Any 400-level errors represent an invalid request by a client, and are documented appropriately for any parameterized endpoint.

Endpoints marked **Requires auth** need an `Authorization: Bearer <token>` header matching the server's configured `API_TOKEN` (defaults to `dev-secret-token` locally). Requests to these endpoints with a missing or incorrect token return a 401 error.

---

## _GET /menu-items_

**Returned Data Format:** JSON

**Description:**
Returns an array of all menu items for the given restaurant.

**Supported Parameters**

- Query string parameters:
  - `restaurant_id` (required) — which restaurant's menu to retrieve

**Example Request:** `/menu-items?restaurant_id=demo-restaurant`

**Example Response:**

```json
[
  {
    "id": 1,
    "restaurant_id": "demo-restaurant",
    "name": "Caesar Salad",
    "price": 10.99,
    "description": "Romaine, parmesan, croutons, extra dressing",
    "allergies": "dairy, gluten",
    "image_url": null
  },
   {
    "id": 2,
    "restaurant_id": "demo-restaurant",
    "name": "Pepperoni Pie",
    "price": 20.99,
    "description": "Pizza, pepperoni topping, cut into 8 slices",
    "allergies": "dairy, gluten, NOT KOSHER",
    "image_url": null
  }, ...
]
```

**Error Handling:**
Returns a 400 error if `restaurant_id` is missing from the query string.

---

## _GET /menu-items/:id_

**Returned Data Format:** JSON

**Description:**
Returns a single menu item by id, scoped to the given restaurant.

**Supported Parameters**

- /:id (required)
  - The id of the menu item to retrieve
- Query string parameters:
  - `restaurant_id` (required) — must match the restaurant the item belongs to

**Example Request:** `/menu-items/1?restaurant_id=demo-restaurant`

**Example Response:**

```json
{
  "id": 1,
  "restaurant_id": "demo-restaurant",
  "name": "Caesar Salad",
  "price": 10.99,
  "description": "Romaine, parmesan, croutons, extra dressing",
  "allergies": "dairy, gluten",
  "image_url": null
}
```

**Error Handling:**
Returns a 400 error if `restaurant_id` is missing from the query string, or if no menu item exists with the given id for that restaurant.

---

## _POST /menu-items_ — Requires auth

**Returned Data Format:** JSON

**Description:**
Creates a new menu item for the given restaurant.

**Supported Parameters**

- POST body parameters:
  - `restaurant_id` (required) - which restaurant this item belongs to
  - `name` (required) - name of the menu item
  - `price` (required) - price of the menu item
  - `description` (required) - short description of the menu item
  - `allergies` (optional) - comma-separated list of allergens
  - `image_url` (optional) - link to an externally-hosted image

**Example Request:** `/menu-items`

- POST body parameters:
  - `restaurant_id="demo-restaurant"`
  - `name="Caesar Salad"`
  - `price=10.99`
  - `description="Romaine, parmesan, croutons"`

**Example Response:**

```json
{
  "id": 1,
  "restaurant_id": "demo-restaurant",
  "name": "Caesar Salad",
  "price": 10.99,
  "description": "Romaine, parmesan, croutons",
  "allergies": null,
  "image_url": null
}
```

**Error Handling:**
Returns a 401 error if the bearer token is missing or incorrect. Returns a 400 error if `restaurant_id`, `name`, `price`, or `description` is missing.

---

## _PATCH /menu-items/:id_ — Requires auth

**Returned Data Format:** JSON

**Description:**
Partially updates an existing menu item, scoped to the given restaurant. Only the fields included in the request body are changed; any omitted fields keep their current value.

**Supported Parameters**

- /:id (required)
  - The id of the menu item to update
- Query string parameters:
  - `restaurant_id` (required) — must match the restaurant the item belongs to
- PATCH body parameters (any subset):
  - `name` (optional)
  - `price` (optional)
  - `description` (optional)
  - `allergies` (optional)
  - `image_url` (optional)

**Example Request:** `/menu-items/1?restaurant_id=demo-restaurant`

- PATCH body parameters:
  - `price=15.99`

**Example Response:**

```json
{
  "id": 1,
  "restaurant_id": "demo-restaurant",
  "name": "Caesar Salad",
  "price": 15.99,
  "description": "Romaine, parmesan, croutons",
  "allergies": null,
  "image_url": null
}
```

**Error Handling:**
Returns a 401 error if the bearer token is missing or incorrect. Returns a 400 error if `restaurant_id` is missing from the query string, if no menu item exists with the given id for that restaurant, or if the resulting item would be missing a required field (`name`, `price`, `description`).

---

## _DELETE /menu-items/:id_ — Requires auth

**Returned Data Format:** JSON

**Description:**
Deletes a menu item by id, scoped to the given restaurant.

**Supported Parameters**

- /:id (required)
  - The id of the menu item to delete
- Query string parameters:
  - `restaurant_id` (required) — must match the restaurant the item belongs to

**Example Request:** `/menu-items/1?restaurant_id=demo-restaurant`

**Example Response:**

```json
{
  "message": "Menu item deleted",
  "deletedItem": {
    "id": 1,
    "restaurant_id": "demo-restaurant",
    "name": "Caesar Salad",
    "price": 15.99,
    "description": "Romaine, parmesan, croutons",
    "allergies": null,
    "image_url": null
  }
}
```

**Error Handling:**
Returns a 401 error if the bearer token is missing or incorrect. Returns a 400 error if `restaurant_id` is missing from the query string, or if no menu item exists with the given id for that restaurant.
