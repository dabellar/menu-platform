# Notes

## Decisions

- Chose SQLite over flat file for the backend datastore: I wanted to push myself to use a language that I don't typically use. Also, it has safe handling of concurrent writes rather than do the read-modify-write logic myself.
- Added an `allergies` field to the menu item schema as a flat comma-separated TEXT column rather than a normalized separate table. Keeps the schema simple for this scope; would normalize it (a separate allergens table with a join) if this were a real production feature.
- Added `image_url` to the menu item schema as a plain TEXT field (a link to an externally-hosted image) rather than building file upload/storage, to keep Step 1 scoped and leave more time for Step 2.
- Used PATCH (not PUT) for editing menu items, since PUT usually means full replacement. PATCH is the semantically correct verb for partial updates.

## Left out / cut

## AI Usage
