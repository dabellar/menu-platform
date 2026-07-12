# Notes

## Decisions

- Chose SQLite over flat file for the backend datastore: I wanted to push myself to use a language that I don't typically use. Also, it has safe handling of concurrent writes rather than do the read-modify-write logic myself.
- Added an `allergies` field to the menu item schema as a flat comma-separated TEXT column rather than a normalized separate table. Keeps the schema simple for this scope; would normalize it (a separate allergens table with a join) if this were a real production feature.
- Added `image_url` to the menu item schema as a plain TEXT field (a link to an externally-hosted image) rather than building file upload/storage, to keep Step 1 scoped and leave more time for Step 2.
- Used PATCH (not PUT) for editing menu items, since PUT usually means full replacement. PATCH is the semantically correct verb for partial updates.
- Chose to use five useState calls for form data since the scope is small, but I am aware there are alternatives (one state object holding all the fields with a single generic change handler).
- Ran a manual WCAG contrast check on the color palette; the original terracotta accent (#c1673c) only hit ~4.0:1 against white, below the 4.5:1 minimum for normal text. Darkened it to #a8501f (~5.5:1) and added aria-label to the icon-only close button and explicit focus-visible outlines for keyboard navigation.

### Step 2 (specifically)

- Duplicated the MenuItem type between menu-admin and menu-sdk rather than sharing a single source of truth. In a larger real project, these would likely live in a shared package both consume; for this scope, keeping menu-sdk fully self-contained (no dependency on menu-admin's code) was more important than avoiding the duplication.
- menu-sdk's core.ts distinguishes "backend unreachable" (fetch itself throws -- network down, wrong URL) from "backend responded with an error" (response.ok is false) as two different error types, rather than collapsing both into one generic message. The widget layer uses this distinction to show the restaurant owner a more specific, useful message depending on what actually went wrong.
- Built the widget's CRUD UI using raw DOM (innerHTML templates + manual event listener re-attachment on every render) rather than a framework, since Web Components don't have JSX or automatic re-rendering. Verified this pattern works correctly for add, edit (pre-filled form), and delete against the real backend.

## Left out / cut

- No search/filter in menu-admin's item list -- given the scope, a scrollable list was sufficient; would add if the menu grew large.
- No image upload/storage -- image_url is a plain link to an externally-hosted image rather than building file upload handling, to keep Step 1 scoped.
- No pagination on GET /menu-items -- returns the full list every time; fine at this scale, would need addressing for a restaurant with hundreds of items.
- No authentication/login on the backend or menu-admin -- out of scope for this exercise; a real deployment would need this before menu-admin could be safely exposed.
- Considered adding a read-only "display" mode to the widget (mode="display") for restaurant customers to browse the menu, separate from the admin CRUD mode. Didn't build it due to time -- the architecture (a mode attribute branching render()) would support it cleanly if extended.
- Added delete confirmation to the widget matching menu-admin's UX (click Delete shows Yes/Cancel inline, rather than deleting immediately).

## AI Usage

- Relied on heavily when working in languages/frameworks I'm not familiar with (TypeScript, React, Vite, SDK building), but asked for explanations so I could understand for personal fulfillment and debugging
- Wireframed what the websites should look like and asked for the code and explained the color palette/vibe I was going for and tweaked things if I felt strongly about them.
