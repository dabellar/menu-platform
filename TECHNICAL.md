# Menu Widget SDK

An embeddable Web Component for managing a restaurant's menu (add, edit, delete) from inside any website — no framework required.

## Basic usage

```html
<script type="module" src="menu-widget.js"></script>

<menu-widget
  api-url="https://your-backend.example.com"
  restaurant-id="your-restaurant-id"
></menu-widget>
```

That's the minimum needed to get a working menu manager embedded in your page. The widget fills whatever width its container provides — it doesn't impose its own layout, so it sits naturally inside your existing page structure.

## Configuration attributes

Both attributes are required.

| Attribute       | Required? | Description                                                                                |
| --------------- | --------- | ------------------------------------------------------------------------------------------ |
| `api-url`       | Yes       | Base URL of the backend the widget talks to (e.g. `https://api.example.com`)               |
| `restaurant-id` | Yes       | Identifies which restaurant's menu to load and modify. All requests are scoped to this ID. |

### Example

```html
<menu-widget
  api-url="https://api.your-restaurant.com"
  restaurant-id="your-restaurant-id"
></menu-widget>
```

## Multi-restaurant support

The backend scopes every menu item by `restaurant_id`, so a single deployed backend can safely serve multiple restaurants — each `<menu-widget>` instance only ever sees and modifies the menu belonging to the `restaurant-id` it was given. In a real product, this ID would be generated and handed to a restaurant at signup (the same pattern Stripe or Google Analytics use for their embeddable widgets); for this project, it's a fixed example ID configured directly in the embed code.

## Known limitations

- **No authentication yet enforced.** The `restaurant-id` attribute scopes _which_ data is accessed, but nothing yet verifies the request is actually authorized to write to it — anyone who knows a restaurant's ID could currently modify its menu. See NOTES.md for the planned credential-handling approach and what's left to harden for production.
- **No style customization.** The widget's appearance is fully self-contained and fixed - it does not accept theme customization.
