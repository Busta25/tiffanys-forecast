# Tiffany's Forecast — Tiffs Tigers

Live wind, swell, 2nd swell, wave energy, inshore current, sea temperature, tide, sunrise and sunset, the Busta alert, the Downwind rating with its best time to go, the Cobra meter and the next OGTT for Tiffany's Beach, Salt Rock. A plain static web app: no build step, no keys, no server.

## Files

| File | What it does |
| --- | --- |
| `index.html` | The whole app: layout, styles and the code that loads and draws the forecast |
| `logo.svg` | The Tiffs Tigers logo, traced from the club artwork |
| `manifest.webmanifest`, `icons/` | Lets phones install it with the tiger icon |
| `sw.js` | Lets the app open without signal, showing the last forecast it loaded |
| `netlify.toml` | The old Netlify site: forwards every link to the new address |
| `tiffanys-forecast.apk`, `tiffanys-widget.js` | The Android widget app and the iPhone (Scriptable) widget |

## Deploy

The app is served by GitHub Pages from the `gh-pages` branch: **https://busta25.github.io/tiffanys-forecast/**. Push the same commit to `main` and `gh-pages`; GitHub republishes within a minute or so. `.nojekyll` makes GitHub serve the files as they are.

It moved there from Netlify on 19 Dec 2026, when Netlify's free plan ran out of deploys (300 credits a month, 15 per deploy). `netlify.toml` now forwards the old address, tiffanys-forecast.netlify.app, to the new one; that takes effect on Netlify's next deploy.

## Install on a phone

- **Android (Chrome):** open the link, tap ⋮, then **Add to Home screen** or **Install app** (or the **Install app** button on the page).
- **iPhone (Safari):** open the link, tap Share, then **Add to Home Screen**.

## Settings in `index.html`

- `BEACH` and `SEA`: the beach and the offshore sea point.
- `OGTT`: first and last Thursday of the season, and the leaderboard link.
- `OGTT_TOP`: the year and the ten names in the OGTT top 10 card, copied from the leaderboard (points order). Update after each race.
- `MOODS`: the Cobra meter's moods and swell ranges in metres.
- `NC`: the Night Compass at the top (Bruce's design, 20 Dec 2026): Tiffany's Beach traced by hand from his satellite screenshot, in screenshot pixels, and how they map into the compass circle.
- `WINDC`, `WINDW` and `windBand`: the compass's wind arrow colours, by km/h: green below 12, orange 12 to 24, red from 25.
- On the compass (23 Dec 2026, Bruce's sketch): a 50 px wind arrow turning on its middle, out to sea right of the Tiffany's point, its speed in the arrow's colour; blue swell arrows (S1, S2) and pink current arrows, colours `--swell` and `--current` in the CSS; the next high tide at the top, the next low tide at the bottom. Since Bruce's second sketch the same day: straight swell arrows, the top current arrow out at sea, no Cobra line above the compass, and Refresh with the last refresh time just under the compass and its key.
- `UVSCALE`: the UV index colours on the line under the rain, green when low to red from 8.
- `RAINMM`: the mm in an hour from which it counts as rainy in the line under the compass (chance of rain and rain times).
- `BUSTA`: the Busta alert's strengths and wind ranges in knots.
- `GUSTW`: how much gusts count in the Busta alert's strength (0.5: half sustained wind, half gusts). The blend is what is held against the `BUSTA` ranges.
- `DOWNWIND` and `COAST`: the Downwind rating's bands, and the line of the coast the rating measures the wind against. The Go Time tab picks the best 2-hour daylight window in the next 48 hours.
- `SLOTS`: the hours shown in Next 3 days.
- `WINDSCALE`, `SWELLSCALE` and `KJSCALE`: the colour ribbons behind the wind and gusts (knots), swell (metres) and wave energy (kJ) rows of Today and Next 3 days, dark green to light green, orange, red and dark.

## Data

- Wind, air temperature, rain, cloud cover, UV index, sunrise and sunset: Open-Meteo forecast API.
- Swell and 2nd swell: Météo-France MFWAM via Open-Meteo, with Open-Meteo's best-match sea model as a fallback.
- Inshore current, sea temperature and tide: Open-Meteo marine API. The current comes from Météo-France's ocean model on an ~8 km grid: a coastal drift off the backline, not rips in the surf zone.

Weather data by [Open-Meteo.com](https://open-meteo.com/), under CC BY 4.0. Open-Meteo's free API is for non-commercial use, which suits a club page.
