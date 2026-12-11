# Pin & Plate ♡

A playful, responsive Gauteng restaurant and personal adventure bucket-list website. <br>
Live site: https://pinandplate.netlify.app/

### Preview
<img width="1255" height="833" alt="image" src="https://github.com/user-attachments/assets/1c00d09d-156e-43f6-b8f7-279e57669df5" />
<br>

## Pages
- `index.html` — homepage and featured discoveries
- `restaurants.html` — Gauteng restaurant directory, search, area/category filters, sorting, Hidden Gems and add-place form
  - Restaurant cards include a details view, category tags, optional price guide and Google Maps directions.
  - When adding your own place, you can optionally include cuisine, a price guide and a direct photo URL.
- `map.html` — interactive Leaflet/OpenStreetMap map with all-discovery and saved-place views, area/type filters, search, category-coloured markers, place pop-ups and Google Maps directions
- `bucket-list.html` — save places, add destinations, mark visits and keep a personal note on each saved place
- `visited.html` — completed adventures with visit dates, personal star ratings and reviews
- `journal.html` — create, edit and delete memory entries, with photo uploads or image URLs
- Every page includes downloadable JSON backup and restore controls in the footer, plus improved keyboard and mobile-navigation support

## Run locally
1. Extract the folder.
2. Open it in Visual Studio Code.
3. Install the VS Code extension **Live Server**.
4. Right-click `index.html` and select **Open with Live Server**.
5. Do not open the HTML file directly using `file://`; the project uses JavaScript modules.

## Deploy to Netlify
1. Upload the contents of this folder to a GitHub repository.
2. In Netlify select **Add new site → Import an existing project**.
3. Connect GitHub and select the repository.
4. Leave the build command blank and use `.` as the publish directory.
5. Deploy.

This is a static site; no build step is required.

## Data and map notes
- Your saved places, visited ticks, bucket-list notes, visit dates/ratings/reviews and journal entries use browser `localStorage`. They remain in that browser/device and do not automatically sync between devices. Use **Download my backup** in the footer to save a JSON copy. **Restore backup** replaces the personal data currently stored in that browser, so download a current backup first if you want to keep it.
- Journal photos selected from your device are resized in the browser and saved locally in `localStorage`; they are not uploaded to a server. The JSON backup can include these image data, so it may be a fairly large file. Large photos may still reach the browser storage limit, so use reasonably sized images. Clearing browser site data can erase this information.
- The map uses Leaflet, OpenStreetMap map tiles and the public Nominatim geocoder. It requires internet access. Starter places with coordinates appear immediately; custom places without coordinates are looked up one at a time and their coordinates are cached in that browser to reduce repeat lookups. Address lookups are deliberately paced to respect the public service; do not repeatedly refresh or use it for high-traffic production. The map supports all discoveries or saved places, area/type filters, text search and category-coloured markers.
- The starter restaurant directory is an editable seed list, not a live restaurant feed. Venue details, locations, categories and operating status can change. Verify addresses, opening hours and bookings with each venue before visiting.
- Each starter place has `lat`/`lng` so its pin appears instantly. Places marked `"approx": true` are close but not exact: check them on Google Maps (right-click the spot, copy the numbers) and update them.
- Places you add yourself can be deleted from their card (Discover/Visited), and destinations with the × on My List. Journal entries have Edit and Delete actions. Destructive actions ask "Sure?" first.
- To add curated listings, edit `js/data.js`. You can also add places from the website.
- Starter listings do not yet include verified venue photographs or price guides. These fields are optional; do not add guessed prices or photos that misrepresent a venue. For your own listings, add a direct image URL and an optional price guide in the Add a place form.
- To change the footer credit, edit `Catherine Maponya` in `js/app.js`.

## Structure
```text
pin-and-plate/
├── index.html
├── restaurants.html
├── map.html
├── bucket-list.html
├── visited.html
├── journal.html
├── css/
│   ├── style.css
│   ├── responsive.css
│   └── themes.css
├── js/
│   ├── app.js
│   ├── data.js
│   ├── map.js
│   └── storage.js
├── assets/
│   └── images/
└── README.md
```
