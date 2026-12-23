// Tiffany's Forecast widget for Scriptable (iPhone / iPad). Tiffs Tigers, Salt Rock.
// Wind, swell, 2nd swell, current, sea temperature, next tide and the Cobra meter.
// Data: Open-Meteo.com (CC BY 4.0). Model forecasts, not observations: always check the sea yourself.

const SITE = "https://busta25.github.io/tiffanys-forecast/";
const BEACH = "latitude=-29.5007&longitude=31.2415", SEA = "latitude=-29.508&longitude=31.255";
const POINTS = ["N","NNE","NE","ENE","E","ESE","SE","SSE","S","SSW","SW","WSW","W","WNW","NW","NNW"];
const ARROWS = ["↑","↗","→","↘","↓","↙","←","↖"];   // the way it blows or flows, N first
const MOODS = [["Chilled", "#34C759"], ["Grumpy", "#FF9500"], ["Angry", "#FF3B30"], ["Furious", "#FFFFFF"]];
// Cobra mood, the same rule as the app (cobraScore in index.html): both swells' energy in kJ, pushed up by the wind and gusts, in knots.
const lerp = (x, pts) => { if (x <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0); } return pts[pts.length - 1][1]; };
const energy = (h, t) => (1025 * 9.81 * 9.81 * h * h * t * t) / (16 * Math.PI) / 1000;
function moodOf(h1, t1, h2, t2, w, g) {
  const e = energy(h1, t1 || 9) + (h2 == null ? 0 : energy(h2, t2 || 9)), wind = w == null ? 0 : (w + Math.max(w, g ?? w)) / 2 / 1.852;
  return Math.min(3, Math.floor(lerp(e, [[0, 0], [150, 1], [350, 2], [600, 3], [1400, 4]]) + lerp(wind, [[12, 0], [18, 0.5], [25, 1], [35, 1.5]])));
}
const compass = d => POINTS[Math.round((((d % 360) + 360) % 360) / 22.5) % 16];
const arrowTo = d => ARROWS[Math.round((((d % 360) + 360) % 360) / 45) % 8];
const one = v => v.toFixed(1);
const ok = v => v != null && !Number.isNaN(v);

// The value nearest now, not more than maxGap seconds ahead (3-hourly wave model) or the last hour gone.
function at(h, key, now, maxGap) {
  const t = h?.time, v = h?.[key]; if (!t || !v) return null;
  let best = null, gap = Infinity;
  for (let i = 0; i < t.length; i++) { if (v[i] == null || t[i] > now + maxGap) continue; const g = Math.abs(t[i] - now); if (g < gap) { gap = g; best = v[i]; } }
  return gap <= Math.max(maxGap, 3600) ? best : null;
}

async function load() {
  const q = "&timezone=auto&timeformat=unixtime&forecast_days=3";
  const get = async u => { const r = new Request(u); r.timeoutInterval = 20; return await r.loadJSON(); };
  const [wx, sea, mf] = await Promise.all([
    get("https://api.open-meteo.com/v1/forecast?" + BEACH + "&current=wind_speed_10m,wind_direction_10m,wind_gusts_10m,temperature_2m&timezone=auto"),
    get("https://marine-api.open-meteo.com/v1/marine?" + SEA + "&hourly=swell_wave_height,swell_wave_period,swell_wave_direction,sea_surface_temperature,sea_level_height_msl,ocean_current_velocity,ocean_current_direction" + q),
    get("https://marine-api.open-meteo.com/v1/marine?" + SEA + "&models=meteofrance_wave&hourly=swell_wave_height,swell_wave_period,swell_wave_direction,secondary_swell_wave_height,secondary_swell_wave_period,secondary_swell_wave_direction" + q).catch(() => null)]);
  return { wx, sea, mf, at: Date.now() };
}

function view(d) {
  const now = Date.now() / 1000, zone = d.wx.timezone || "Africa/Johannesburg";
  const hm = ms => new Date(ms).toLocaleTimeString("en-GB", { timeZone: zone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  const c = d.wx.current || {}, r = { updated: hm(d.at) };
  r.wind = ok(c.wind_speed_10m) ? Math.round(c.wind_speed_10m) + " km/h" : "–";
  r.windSub = [ok(c.wind_direction_10m) ? arrowTo(c.wind_direction_10m + 180) + " " + compass(c.wind_direction_10m) : "", ok(c.wind_gusts_10m) ? "gusts " + Math.round(c.wind_gusts_10m) : "", ok(c.temperature_2m) ? Math.round(c.temperature_2m) + "°C" : ""].filter(Boolean).join(" · ");
  const sh = d.sea.hourly, mh = d.mf?.hourly;
  let h1 = mh ? at(mh, "swell_wave_height", now, 5400) : null, p1, d1;
  if (ok(h1)) { p1 = at(mh, "swell_wave_period", now, 5400); d1 = at(mh, "swell_wave_direction", now, 5400); }
  else { h1 = at(sh, "swell_wave_height", now, 0); p1 = at(sh, "swell_wave_period", now, 0); d1 = at(sh, "swell_wave_direction", now, 0); }
  const sw = (name, h, p, dir) => name + " " + one(h) + " m" + (ok(p) ? " · " + Math.round(p) + " s" : "") + (ok(dir) ? " · from " + compass(dir) : "");
  const h2 = mh ? at(mh, "secondary_swell_wave_height", now, 5400) : null, p2 = mh ? at(mh, "secondary_swell_wave_period", now, 5400) : null;
  if (ok(h1)) { r.swell = sw("Swell", h1, p1, d1); r.mood = moodOf(h1, p1, h2, p2, c.wind_speed_10m, c.wind_gusts_10m); }
  if (ok(h2)) r.swell2 = sw("2nd swell", h2, p2, at(mh, "secondary_swell_wave_direction", now, 5400));
  const cv = at(sh, "ocean_current_velocity", now, 0), cd = at(sh, "ocean_current_direction", now, 0), sst = at(sh, "sea_surface_temperature", now, 0);
  if (ok(cv)) r.current = "Current " + one(cv) + " km/h" + (ok(cd) ? " " + arrowTo(cd) + " to " + compass(cd) : "");
  const parts = ok(sst) ? ["Sea " + Math.round(sst) + "°C"] : [], t = sh.time, lv = sh.sea_level_height_msl;
  for (let i = 1; lv && i < t.length - 1; i++) {
    if (lv[i - 1] == null || lv[i] == null || lv[i + 1] == null || t[i] <= now) continue;
    const a = lv[i - 1], b = lv[i], cc = lv[i + 1], hi = b > a && b >= cc; if (!hi && !(b < a && b <= cc)) continue;
    const den = a - 2 * b + cc, f = den ? Math.max(-0.5, Math.min(0.5, (a - cc) / (2 * den))) : 0;
    parts.push((hi ? "High tide " : "Low tide ") + hm((t[i] + f * 3600) * 1000)); break;
  }
  r.tide = parts.join(" · ");
  return r;
}

function line(w, text, size, colour, bold) {
  const t = w.addText(text); t.font = bold ? Font.boldSystemFont(size) : Font.systemFont(size); t.textColor = new Color(colour); t.lineLimit = 1; t.minimumScaleFactor = 0.7; return t;
}

function build(r, offline) {
  const w = new ListWidget(); w.backgroundColor = new Color("#0B0B0B"); w.url = SITE; w.setPadding(14, 14, 12, 14);
  const small = config.widgetFamily === "small";
  const top = w.addStack(); top.centerAlignContent();
  line(top, "TIFFANY'S", 12, "#FFFFFF", true); top.addSpacer();
  line(top, (offline ? "Offline · " : "") + r.updated, 10, "#8F8F8F");
  w.addSpacer(4);
  line(w, r.wind, small ? 26 : 30, "#FFFFFF", true);
  if (r.windSub) line(w, r.windSub, 12, "#C4C4C4");
  w.addSpacer(6);
  if (r.swell) line(w, r.swell, 13, "#FFFFFF");
  if (!small) { for (const k of ["swell2", "current", "tide"]) if (r[k]) line(w, r[k], 12, "#C4C4C4"); }
  if (r.mood != null) {
    w.addSpacer(6);
    const row = w.addStack(); row.centerAlignContent();
    line(row, "Cobra ", 12, "#C4C4C4"); line(row, MOODS[r.mood][0], 14, MOODS[r.mood][1], true);
    if (!small) { row.addSpacer(10);
      ["#34C759", "#FF9500", "#FF3B30", "#000000"].forEach((col, i) => { const s = row.addStack(); s.size = new Size(26, 8); s.cornerRadius = 3; s.backgroundColor = new Color(col, i === r.mood ? 1 : 0.3); s.borderColor = new Color("#555555"); s.borderWidth = 1; if (i < 3) row.addSpacer(3); }); }
  }
  w.addSpacer();
  w.refreshAfterDate = new Date(Date.now() + 30 * 60 * 1000);
  return w;
}

// Keep the last forecast so the widget still shows something without signal.
const fm = FileManager.local(), cache = fm.joinPath(fm.documentsDirectory(), "tiffanys-forecast.json");
let data = null, offline = false;
try { data = await load(); fm.writeString(cache, JSON.stringify(data)); }
catch (e) { offline = true; if (fm.fileExists(cache)) data = JSON.parse(fm.readString(cache)); }

let widget;
if (data) widget = build(view(data), offline);
else { widget = new ListWidget(); widget.backgroundColor = new Color("#0B0B0B"); line(widget, "Tiffany's Forecast", 14, "#FFFFFF", true); line(widget, "No connection yet. It will try again soon.", 12, "#C4C4C4"); }

if (config.runsInWidget) Script.setWidget(widget);
else await widget.presentMedium();
Script.complete();
