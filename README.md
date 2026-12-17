# Tiffany's Forecast — Tiffs Tigers

Live wind, swell, 2nd swell, inshore current, sea temperature, tide, first and last light, the Cobra meter and the next OGTT for Tiffany's Beach, Salt Rock. A plain static web app: no build step, no keys, no server.

## Files

| File | What it does |
| --- | --- |
| `index.html` | The whole app: layout, styles and the code that loads and draws the forecast |
| `logo.svg` | The Tiffs Tigers logo, traced from the club artwork |
| `manifest.webmanifest`, `icons/` | Lets phones install it with the tiger icon |
| `sw.js` | Lets the app open without signal, showing the last forecast it loaded |
| `netlify.toml` | Netlify settings: publish the folder as is, never cache the page or `sw.js` |

## Deploy

1. Put these files at the top level of a GitHub repo (for example `tiffanys-forecast`).
2. In Netlify: **Add new site → Import an existing project → GitHub**, pick the repo. Leave the build command empty; the publish directory is `.` (set by `netlify.toml`). Deploy.
3. In **Site configuration → Change site name**, pick a short name, for example `tiffanys-forecast`. The link becomes `https://tiffanys-forecast.netlify.app`.
4. Share the link in the club WhatsApp group.

Every push to the repo redeploys the site within a minute or so.

## Install on a phone

- **Android (Chrome):** open the link, tap ⋮, then **Add to Home screen** or **Install app** (or the **Install app** button on the page).
- **iPhone (Safari):** open the link, tap Share, then **Add to Home Screen**.

## Settings in `index.html`

- `BEACH` and `SEA`: the beach and the offshore sea point.
- `OGTT`: first and last Thursday of the season, and the leaderboard link.
- `MOODS`: the Cobra meter's moods and swell ranges in metres.

## Data

- Wind, air temperature, sunrise and sunset: Open-Meteo forecast API.
- Swell and 2nd swell: Météo-France MFWAM via Open-Meteo, with Open-Meteo's best-match sea model as a fallback.
- Inshore current, sea temperature and tide: Open-Meteo marine API. The current comes from Météo-France's ocean model on an ~8 km grid: a coastal drift off the backline, not rips in the surf zone.

Weather data by [Open-Meteo.com](https://open-meteo.com/), under CC BY 4.0. Open-Meteo's free API is for non-commercial use, which suits a club page.
