# Menu Widget

Add a live, editable menu to your restaurant's website in minutes — no coding experience required beyond copying a snippet.

With the Menu Widget embedded on your site, you can add, edit, and remove menu items directly from your own page, and changes show up instantly.

## Getting started

Add this snippet wherever you'd like your menu to appear on your site:

```html
<script type="module" src="menu-widget.js"></script>

<menu-widget
  api-url="https://api.your-restaurant.com"
  restaurant-id="your-restaurant-id"
  auth-token="your-access-token"
></menu-widget>
```

Replace `api-url` and `restaurant-id` with the values provided to you when you signed up. That's it — the widget will automatically load your menu and display it, styled to look clean and professional out of the box.

The widget adjusts to fit the space you give it on the page, so it will fit naturally into your existing site layout.

## Configuration attributes

`api-url` and `restaurant-id` are required. `auth-token` is optional but strongly recommended for production use. `mode` is optional.

| Attribute       | Required? | Description                                                                                                                                                                                                           |
| --------------- | --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `api-url`       | Yes       | Base URL of the backend the widget talks to (e.g. `https://api.example.com`)                                                                                                                                          |
| `restaurant-id` | Yes       | Identifies which restaurant's menu to load and modify. All requests are scoped to this ID.                                                                                                                            |
| `auth-token`    | No        | Sent as an `Authorization: Bearer` header on create/update/delete requests, so the backend can verify the request is authorized. Without it, write requests will be rejected if your backend requires authentication. |
| `mode`          | No        | `"admin"` (default) shows full add/edit/delete controls, for restaurant staff use. `"display"` shows a read-only menu list with no management controls, for your site's public-facing menu page.                      |

### Switching modes after mounting

The widget watches its `mode` attribute for changes, so you can toggle it after the widget is already running — no need to remove and re-add it. For example, wiring a button to switch views:

```javascript
const widget = document.getElementById("my-menu-widget");
widget.setAttribute("mode", "display"); // switch to read-only
widget.removeAttribute("mode"); // switch back to admin (the default)
```

## What you can do with it

- **View your menu** as visitors to your site would see it
- **Add a new item** — name, price, description, allergy info, and an image link
- **Edit an existing item** at any time
- **Remove an item** you no longer offer (with a confirmation step, so nothing is deleted by accident)

All changes save immediately to your menu — there's nothing to publish or sync separately.

## If something goes wrong

The widget is designed to fail gracefully:

- If it's still loading your menu, you'll see a simple loading message.
- If your internet connection or our servers are having trouble, you'll see a clear message explaining that, rather than a blank or broken screen.
- If a save doesn't go through, you'll be told so you can try again.

## Good to know

- **One widget, one restaurant.** Your `restaurant-id` ensures only your own menu is ever shown or editable through your embed — your data is never mixed up with another restaurant's.
- **Consistent look.** The widget's appearance is fixed and doesn't change based on your site's own styling, so it always displays cleanly and predictably, regardless of what other design elements are on your page.
- **Authentication.** Write requests (add, edit, delete) include an `auth-token`, sent as a Bearer token, so only requests with the correct credential can modify your menu.
- **Two views, one widget.** Use `mode="display"` on your public menu page so visitors see a clean, read-only view with no editing controls, and leave `mode` unset (or use a toggle, as shown above) on your staff-facing admin page.
