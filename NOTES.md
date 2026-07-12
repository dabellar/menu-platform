# Notes

## Decisions

- Chose SQLite over flat file for the backend datastore: I wanted to push myself to use a language that I don't typically use. Also, it has safe handling of concurrent writes rather than do the read-modify-write logic myself.
- Added an `allergies` field to the menu item schema as a flat comma-separated TEXT column rather than a normalized separate table. Keeps the schema simple for this scope; would normalize it (a separate allergens table with a join) if this were a real production feature.
- Added `image_url` to the menu item schema as a plain TEXT field (a link to an externally-hosted image) rather than building file upload/storage, to keep Step 1 scoped and leave more time for Step 2.
- Used PATCH (not PUT) for editing menu items, since PUT usually means full replacement. PATCH is the semantically correct verb for partial updates.
- Chose to use five useState calls for form data since the scope is small, but I am aware there are alternatives (one state object holding all the fields with a single generic change handler).
- Ran a manual WCAG contrast check on the color palette; the original terracotta accent (#c1673c) only hit ~4.0:1 against white, below the 4.5:1 minimum for normal text. Darkened it to #a8501f (~5.5:1) and added aria-label to the icon-only close button and explicit focus-visible outlines for keyboard navigation.
- Backend needed `"type": "module"` in package.json to properly support ESM import/export syntax, which surfaced a few related fixes: separating type-only imports (`import type { Request, Response, NextFunction }`) from the real `express` import, and adding explicit `.js` extensions to relative imports (required by strict ESM resolution, even though the source files are `.ts` -- TypeScript preserves whatever extension you write, and compiled output is always `.js`).

### Step 2 (specifically)

- Duplicated the MenuItem type between menu-admin and menu-sdk rather than sharing a single source of truth. In a larger real project, these would likely live in a shared package both consume; for this scope, keeping menu-sdk fully self-contained (no dependency on menu-admin's code) was more important than avoiding the duplication.
- menu-sdk's core.ts distinguishes "backend unreachable" (fetch itself throws -- network down, wrong URL) from "backend responded with an error" (response.ok is false) as two different error types, rather than collapsing both into one generic message. The widget layer uses this distinction to show the restaurant owner a more specific, useful message depending on what actually went wrong.
- Built the widget's CRUD UI using raw DOM (innerHTML templates + manual event listener re-attachment on every render) rather than a framework, since Web Components don't have JSX or automatic re-rendering. Verified this pattern works correctly for add, edit (pre-filled form), and delete against the real backend.
- Used a <dialog>-based modal for add/edit in the widget, matching menu-admin's UX exactly. Considered an inline expand/collapse section instead, but chose the modal for consistency between the SDK and its sibling admin app, and because <dialog> provides built-in accessibility handling (focus, ESC-to-close, backdrop) with less custom code than a from-scratch inline pattern.
- menu-admin's restaurant ID comes from a VITE_RESTAURANT_ID environment variable rather than a hardcoded string, so a new deployment for a different restaurant only requires a config change, not a code edit. Still architecturally different from the SDK's model though -- menu-admin is one running instance per restaurant, while the widget is configured dynamically per-embed via an HTML attribute, potentially serving many different restaurants from the same shipped SDK file simultaneously.
- Initially built theming as configurable attributes plus CSS custom properties (var(--menu-widget-\*, ...)), letting a host customize colors/fonts. Removed it after discovering that rem-based sizing anywhere in the widget's CSS allowed the host page's root font-size to leak in and affect the widget's text size -- a real, tested violation of "style isolation that goes both ways." Rather than risk a similar subtle leak surviving into presentation, chose a simpler, fully self-contained, hardcoded style sheet (all absolute px units, no rem, no CSS variables) that I could verify was completely leak-proof through deliberate testing (adding aggressive conflicting CSS to the host page and confirming zero effect on the widget). The SDK isn't end-user facing in a way that benefits much from theming anyway -- a restaurant embedding this for internal menu management doesn't need brand-matched styling the way, say, a customer-facing widget might.

## Left out / cut

- No search/filter in menu-admin's item list -- given the scope, a scrollable list was sufficient; would add if the menu grew large.
- No image upload/storage -- image_url is a plain link to an externally-hosted image rather than building file upload handling, to keep Step 1 scoped.
- No pagination on GET /menu-items -- returns the full list every time; fine at this scale, would need addressing for a restaurant with hundreds of items.
- Considered adding a read-only "display" mode to the widget (mode="display") for restaurant customers to browse the menu, separate from the admin CRUD mode. Didn't build it due to time -- the architecture (a mode attribute branching render()) would support it cleanly if extended.
- Added delete confirmation to the widget matching menu-admin's UX (click Delete shows Yes/Cancel inline, rather than deleting immediately).
- Configurable theming (attributes + CSS variables) was built, tested, and then deliberately removed in favor of a simpler, fully isolated, hardcoded stylesheet, after finding a real style-isolation leak caused by rem units. A production version revisiting theming would need to audit every single CSS value for absolute units before reintroducing any host-configurable styling.

## AI Usage

- Relied on heavily when working in languages/frameworks I'm not familiar with (TypeScript, React, Vite, SDK building), but asked for explanations so I could understand for personal fulfillment and debugging
- Wireframed what the websites should look like and asked for the code and explained the color palette/vibe I was going for and tweaked things if I felt strongly about them.
- Used Claude Code for a final documentation review pass across core.ts, widget.ts, and README.md, asking it to report issues rather than auto-fix. It correctly found that README.md still described auth-token as a "future update" even though it was already fully implemented and tested. Verified the claim myself against widget.ts before applying the fix.
