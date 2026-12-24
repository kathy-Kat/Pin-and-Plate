# Pin & Plate

A restaurant discovery guide for Gauteng: find a place, see it on the map, and save it to your own list.
Live site: https://pinandplate.netlify.app/

## Pages
- `index.html`: homepage with search, categories, featured places, a live map, Hidden Gems and saved places
- `restaurants.html`: Explore. Search, category, location and price filters, sorting, and an "Add a Place" form
- `place.html?id=r1`: details for one place, with its map, directions, notes and nearby places
- `categories.html`: every category with sample places
- `hidden-gems.html`: the Hidden Gems collection
- `map.html`: full interactive map with a matching results list
- `bucket-list.html`: My List. Saved places, notes, visited ticks, personal destinations and outing ideas
- `visited.html`: visit dates, personal ratings and reviews
- `journal.html`: personal entries with photos

Filters are kept in the address bar (for example `map.html?area=Rosebank&category=Fine+Dining`), so a view can be bookmarked or shared.

## Run locally
The project uses JavaScript modules, so it does not work by double-clicking the HTML file. In Visual Studio Code, install the **Live Server** extension, right-click `index.html` and choose **Open with Live Server**.

## Deploy to Netlify
There is no build step. Replace the files in the GitHub repository connected to Netlify (build command blank, publish directory `.`), or drag the folder onto the site's **Deploys** page.

## Update the content
Everything is in `js/data.js`.
- **Listings:** copy an existing entry and give it a new `id`. Do not reuse or change old ids, because saved lists refer to them.
- **Photos:** set `"photo"` to an image URL or a file such as `"assets/images/marble.jpg"`. Use landscape images at least 1200px wide. They are cropped to fit automatically. Listings that use an Unsplash image are labelled "Stock photo" everywhere the picture appears, and the label disappears once the photo is replaced. If you save a stock picture into `assets/images` yourself, add `"stock": true` to that listing to keep the label.
- **Homepage snapshots:** change the image addresses in the `hero-plates` block of `index.html`. Food photographed from above works best.
- **Prices:** add `"priceLevel": "R"`, `"RR"`, `"RRR"` or `"RRRR"`. Only add levels you have checked.
- **Pins:** `"approx": true` marks a pin that is near the place but not exact. Right-click the spot in Google Maps, copy the numbers into `lat` and `lng`, then remove the `approx` line.
- **Categories:** names, descriptions and card colours are in `CATEGORIES` at the top of the file. `"plate"` is the id of the listing whose photo appears on the card.

The footer credit and the outing ideas are in `js/app.js`. Colours, fonts and spacing are at the top of `css/style.css`.

## Data and map notes
- Saved places, notes, visits, reviews and journal entries are stored in the visitor's own browser (`localStorage`). They do not sync between devices. The footer has backup and restore. Storage names are unchanged from the first version, so existing lists and backups still work.
- Journal photos are resized and stored in the browser. They are not uploaded.
- "Near Me" asks for the visitor's location only when pressed, and does not store it.
- Map images come from OpenStreetMap, and addresses without coordinates are looked up with Nominatim, one at a time. Both are free public services meant for light use. If the site gets busy, move to a paid map provider.
- Listings are edited by hand, not a live feed. Check addresses, hours and operating status with each venue.

## Structure
```text
css/style.css        design system and components
css/responsive.css   laptop, tablet and phone layouts
js/data.js           categories and listings
js/storage.js        saved places, notes, visits, journal
js/ui.js             icons, cards, search, filters, save buttons, messages
js/app.js            header, footer and each page
js/map-core.js       shared map engine
js/map.js            full map page
assets/fonts/        DM Sans and Fredoka (SIL Open Font Licence)
assets/vendor/       Leaflet 1.9.4 (BSD 2-Clause)
```
Icons are from Lucide (ISC licence).

## Copyright
© 2026 Catherine Maponya. All rights reserved. Please don't copy or reuse without permission.

This does not cover third-party material, which keeps its own licence: Leaflet, the DM Sans and Fredoka fonts, Lucide icons, OpenStreetMap map data and Unsplash photos.
