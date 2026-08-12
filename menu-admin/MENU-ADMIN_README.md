# Menu Admin

A React + TypeScript admin dashboard for restaurant staff to manage their menu: view items, add new ones, edit existing ones, and delete items they no longer offer.

It's a thin UI over the [Menu API](../backend/APIDOC.md) — all data lives in the backend, scoped to a single restaurant.

## Prerequisites

The `backend` server must be running first:

```
cd ../backend
npm install
npm run dev
```

This runs on `http://localhost:8080` and menu-admin talks to it directly.

## Setup

```
npm install
```

Configure `.env` with the restaurant this dashboard manages and its API credential:

```
VITE_RESTAURANT_ID=your-restaurant-id
VITE_AUTH_TOKEN=your-auth-token
```

A `.env` already checked into this repo points at the backend's dev restaurant and dev token, so no changes are needed to run against the local backend.

## Running it

```
npm run dev
```

Opens a Vite dev server, usually at `http://localhost:5173`.

Other scripts: `npm run build` (typecheck + production build), `npm run lint`, `npm run preview`.

## Features

- **View** all menu items for the configured restaurant, with image, name, price, description, and allergy info.
- **Add** a new item via a modal form (name, price, and description are required; allergies and image URL are optional).
- **Edit** an existing item, pre-filled with its current values.
- **Delete** an item, with a confirmation step so nothing is removed by accident.

## Related docs

- [`backend/APIDOC.md`](../backend/APIDOC.md) — the API this app talks to.
- [`menu-sdk/WIDGET_README.md`](../menu-sdk/WIDGET_README.md) — the embeddable widget that offers a similar admin view (plus a read-only display mode) for restaurants to drop into their own site.
