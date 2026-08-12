# Menu Platform

A small restaurant menu system built as three coordinated pieces sharing one backend: an **admin dashboard** for restaurant staff, an **embeddable widget** for a restaurant's own website, and the **API** both talk to.

This is a local, portfolio-only project — there's no hosted deployment. Everything runs on your machine in a few minutes; see [Getting started](#getting-started).

![Menu widget embedded on restaurant-site](images/widget-embed.png)

## The pieces

| Folder                               | What it is                                                                                               | Docs                                          |
| ------------------------------------ | -------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| [`backend`](backend)                 | Express + SQLite API for menu items, scoped by restaurant and gated by a bearer token for writes         | [APIDOC.md](backend/APIDOC.md)                |
| [`menu-admin`](menu-admin)           | React + TypeScript dashboard for restaurant staff to view/add/edit/delete their menu                     | [README.md](menu-admin/MENU-ADMIN_README.md)  |
| [`menu-sdk`](menu-sdk)               | A `<menu-widget>` Web Component — the same CRUD experience (or a read-only view), embeddable on any site | [WIDGET_README.md](menu-sdk/WIDGET_README.md) |
| [`restaurant-site`](restaurant-site) | A static demo restaurant site with the widget embedded, showing what a real integration looks like       | —                                             |

## Architecture

```
menu-admin  ──┐
              ├──▶  backend (Express + SQLite)
menu-sdk      │      · GET  /menu-items
 (embedded    │      · POST/PATCH/DELETE, bearer-token gated
  in          │
  restaurant- ┘
  site)
```

Both `menu-admin` and the `menu-sdk` widget are thin UIs over the same API, scoped to one restaurant via a `restaurant_id`. `restaurant-site` is a static site with the widget dropped in, demonstrating the embed from a site owner's perspective.

## Tech stack

- **backend** — Node, Express, TypeScript, SQLite (`sqlite3`)
- **menu-admin** — React 19, TypeScript, Vite
- **menu-sdk** — TypeScript Web Component, bundled with Vite
- **restaurant-site** — static HTML/CSS/JS, no build step

## Getting started

Run the backend first, then whichever client(s) you want to try.

### 1. Backend

```
cd backend
npm install
npm run dev
```

Runs on `http://localhost:8080`. Its SQLite file (`menu.db`) isn't checked in, so it's created fresh on first run — the menu will start empty until you add items through menu-admin or the widget.

By default it accepts the bearer token `dev-secret-token` for write requests (`API_TOKEN` env var overrides this).

### 2. menu-admin (admin dashboard)

```
cd menu-admin
npm install
```

Create `menu-admin/.env` (not checked in) with:

```
VITE_RESTAURANT_ID=demo-restaurant
VITE_AUTH_TOKEN=dev-secret-token
```

`VITE_RESTAURANT_ID` can be any string — it just needs to match what you use elsewhere, since the backend scopes everything by this ID with no separate signup step. `VITE_AUTH_TOKEN` must match the backend's token above.

```
npm run dev
```

Opens at `http://localhost:5173`. Click "Add Item" to start populating the menu.

![menu-admin dashboard with add-item modal open](images/menu-admin.png)

### 3. restaurant-site (public demo site + embedded widget)

It's static HTML/JS that uses `<script type="module">`, which browsers block over `file://`, so serve it instead:

```
cd restaurant-site
npx serve .
```

Open the printed URL. Edit the `restaurant-id` / `auth-token` attributes on the `<menu-widget>` tag in `index.html` to match whatever `VITE_RESTAURANT_ID` / token you used above, so it shows the same data as menu-admin.

![Widget in admin mode vs. read-only display mode](images/widget-modes.png)

### 4. menu-sdk (widget source)

Only needed if you're editing the widget itself — `restaurant-site/menu-widget.js` is already a built copy.

```
cd menu-sdk
npm install
npm run dev   # or: npm run build, to regenerate dist/menu-widget.js
```

## Design decisions

[`NOTES.md`](NOTES.md) has the full log of tradeoffs made along the way — why SQLite over a flat file, a real style-isolation bug found and fixed in the widget's CSS, what was deliberately left out, and how AI tools were used while building this.
