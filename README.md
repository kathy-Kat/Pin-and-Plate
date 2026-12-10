# Pin & Plate ♡

A playful, responsive Gauteng restaurant and personal adventure bucket-list website. <br>
Live site: https://pinandplate.netlify.app/

### Preview
<img width="1255" height="833" alt="image" src="https://github.com/user-attachments/assets/1c00d09d-156e-43f6-b8f7-279e57669df5" />
<br>

## Pages
- `index.html` — homepage and featured discoveries
- `restaurants.html` — Gauteng restaurant directory, filters, Hidden Gems and add-place form
- `map.html` — interactive Leaflet/OpenStreetMap map of saved places
- `bucket-list.html` — save places, add destinations and tick off visits
- `visited.html` — completed adventures
- `journal.html` — save notes and memory entries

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
- Your saved places, visited ticks and journal entries use browser `localStorage`. They remain in that browser/device and do not automatically sync between devices.
- The map uses Leaflet, OpenStreetMap map tiles and the public Nominatim geocoder. It requires internet access. Address lookups are deliberately paced to respect the public service; do not repeatedly refresh or use it for high-traffic production.
- The starter restaurant directory is an editable seed list, not a live restaurant feed. Venue details, locations, categories and operating status can change. Verify addresses, opening hours and bookings with each venue before visiting.
- Each starter place has `lat`/`lng` so its pin appears instantly. Places marked `"approx": true` are close but not exact: check them on Google Maps (right-click the spot, copy the numbers) and update them.
- Places you add yourself can be deleted from their card (Discover/Visited), and destinations with the × on My List. Journal entries have a Delete button. Each delete asks "Sure?" first.
- To add curated listings, edit `js/data.js`. You can also add places from the website.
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
│   └── responsive.css
├── js/
│   ├── app.js
│   ├── data.js
│   ├── map.js
│   └── storage.js
├── assets/
│   └── images/
└── README.md
```
