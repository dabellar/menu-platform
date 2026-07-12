# Menu Widget

Add a live, editable menu to your restaurant's website in minutes — no coding experience required beyond copying a snippet.

With the Menu Widget embedded on your site, you can add, edit, and remove menu items directly from your own page, and changes show up instantly.

## Getting started

Add this snippet wherever you'd like your menu to appear on your site:

```html
<script type="module" src="menu-widget.js"></script>

<menu-widget
  api-url="https://your-backend.example.com"
  restaurant-id="your-restaurant-id"
></menu-widget>
```

Replace `api-url` and `restaurant-id` with the values provided to you when you signed up. That's it — the widget will automatically load your menu and display it, styled to look clean and professional out of the box.

The widget adjusts to fit the space you give it on the page, so it will fit naturally into your existing site layout.

## Configuration attributes

Both attributes are required.

| Attribute       | Required? | Description                                                                                |
| --------------- | --------- | ------------------------------------------------------------------------------------------ |
| `api-url`       | Yes       | Base URL of the backend the widget talks to (e.g. `https://api.example.com`)               |
| `restaurant-id` | Yes       | Identifies which restaurant's menu to load and modify. All requests are scoped to this ID. |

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
- **Security note:** in this current version, anyone who has your `restaurant-id` could technically make changes to your menu through it. A future update will add a secure access key so only authorized staff can make edits — reach out if this is a concern before going live.
