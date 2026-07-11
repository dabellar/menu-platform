# Eulerity Menu API Documentation

**Author:** Darleine Abellard

**Last Updated:** 07/10/26

_Note: Documentation format adapted from my Full Fit Fashions API docs (CS132)_

The Eulerity Menu API provides functionality to retrieve, create, edit, and delete menu items for a restaurant. It's the backend used by the menu-admin app and, later, by the embeddable menu SDK.

Summary of endpoints:

- GET /menu-items
- GET /menu-items/:id
- POST /menu-items
- PATCH /menu-items/:id
- DELETE /menu-items/:id

In the current version of this API, all error responses are returned as plain text. Any 500 errors represent a server-side issue and include a generic error message. Any 400-level errors represent an invalid request by a client, and are documented appropriately for any parameterized endpoint.

## _GET /menu-items_

**Returned Data Format:** JSON

**Description:**
Returns an array of all menu items.

**Example Request:** `/menu-items`

**Example Response:**

```json
[
  {
    "id": 1,
    "name": "Caesar Salad",
    "price": 10.99,
    "description": "Romaine, parmesan, croutons, extra dressing",
    "allergies": "dairy, gluten",
    "image_url": null
  },
   {
    "id": 2,
    "name": "Pepperoni Pie",
    "price": 20.99,
    "description": "Pizza, pepperoni topping, cut into 8 slices",
    "allergies": "dairy, gluten, NOT KOSHER",
    "image_url": null
  }, ...
]
```

## _GET /menu-items/:id_

**Returned Data Format:** JSON

**Description:**
Returns a single menu item by id.

**Supported Parameters**

- /:id (required)
  - The id of the menu item to retrieve

**Example Request:** `/menu-items/1`

**Example Response:**

```json
{
  "id": 1,
  "name": "Caesar Salad",
  "price": 10.99,
  "description": "Romaine, parmesan, croutons, extra dressing",
  "allergies": "dairy, gluten",
  "image_url": null
}
```

**Error Handling:**
Returns a 400 error if no menu item exists with the given id.

## _POST /menu-items_

**Returned Data Format:** JSON

**Description:**
Creates a new menu item.

**Supported Parameters**

- POST body parameters:
  - `name` (required) - name of the menu item
  - `price` (required) - price of the menu item
  - `description` (required) - short description of the menu item
  - `allergies` (optional) - comma-separated list of allergens
  - `image_url` (optional) - link to an externally-hosted image

**Example Request:** `/menu-items`

- POST body parameters:
  - `name="Caesar Salad"`
  - `price=10.99`
  - `description="Romaine, parmesan, croutons"`

**Example Response:**

```json
{
  "id": 1,
  "name": "Caesar Salad",
  "price": 10.99,
  "description": "Romaine, parmesan, croutons",
  "allergies": null,
  "image_url": null
}
```

**Error Handling:**
Returns a 400 error if `name`, `price`, or `description` is missing.

## _PATCH /menu-items/:id_

**Returned Data Format:** JSON

**Description:**
Partially updates an existing menu item. Only the fields included in the request body are changed; any omitted fields keep their current value.

**Supported Parameters**

- /:id (required)
  - The id of the menu item to update
- PATCH body parameters (any subset):
  - `name` (optional)
  - `price` (optional)
  - `description` (optional)
  - `allergies` (optional)
  - `image_url` (optional)

**Example Request:** `/menu-items/1`

- PATCH body parameters:
  - `price=15.99`

**Example Response:**

```json
{
  "id": 1,
  "name": "Caesar Salad",
  "price": 15.99,
  "description": "Romaine, parmesan, croutons",
  "allergies": null,
  "image_url": null
}
```

**Error Handling:**
Returns a 400 error if no menu item exists with the given id, or if the resulting item would be missing a required field (`name`, `price`, `description`).

## _DELETE /menu-items/:id_

**Returned Data Format:** JSON

**Description:**
Deletes a menu item by id.

**Supported Parameters**

- /:id (required)
  - The id of the menu item to delete

**Example Request:** `/menu-items/1`

**Example Response:**

```json
{
  "message": "Menu item deleted",
  "deletedItem": {
    "id": 1,
    "name": "Caesar Salad",
    "price": 15.99,
    "description": "Romaine, parmesan, croutons",
    "allergies": null,
    "image_url": null
  }
}
```

**Error Handling:**
Returns a 400 error if no menu item exists with the given id.
