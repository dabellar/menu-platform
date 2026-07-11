# Notes

## Decisions

- Chose SQLite over flat file for the backend datastore: I wanted to push myself to use a language that I don't typically use. Also, it has safe handling of concurrent writes rather than do the read-modify-write logic myself.
- Added an `allergies` field to the menu item schema as a flat comma-separated TEXT column rather than a normalized separate table. Keeps the schema simple for this scope; would normalize it (a separate allergens table with a join) if this were a real production feature.
- Added `image_url` to the menu item schema as a plain TEXT field (a link to an externally-hosted image) rather than building file upload/storage, to keep Step 1 scoped and leave more time for Step 2.
- Used PATCH (not PUT) for editing menu items, since PUT usually means full replacement. PATCH is the semantically correct verb for partial updates.
- Chose to use five useState calls for form data since the scope is small, but I am aware there are alternatives (one state object holding all the fields with a single generic change handler).
- Ran a manual WCAG contrast check on the color palette; the original terracotta accent (#c1673c) only hit ~4.0:1 against white, below the 4.5:1 minimum for normal text. Darkened it to #a8501f (~5.5:1) and added aria-label to the icon-only close button and explicit focus-visible outlines for keyboard navigation.

## Left out / cut

## AI Usage

- Relied on heavily when working in languages/frameworks I'm not familiar with (TypeScript, React, Vite), but asked for explanations so I could understand for personal fulfillment and debugging
- Wireframed what the websites should look like and asked for the code and explained the color palette/vibe I was going for and tweaked things if I felt strongly about them.
