/* The sky's shared parts, for the home intro (sky.js) and the basement's Pocket room (basement/pocket.js): where the sun and
   the moon stand for a place and a moment, the sky's colours by the sun's height (a dark and a light set), the place the
   visitor picked (Dessau by default, kept in localStorage) and the weather there (Open-Meteo, kept 15 minutes). */
window.KSkyCore = (function () {
  'use strict';
  const RAD = Math.PI / 180, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k;
  /* ---------- where the sun and the moon are (low-precision formulas, good to a degree or so) ---------- */
  function sky(ms, LAT, LON) {
    const d = ms / 864e5 - 10957.5, eps = (23.439 - 4e-7 * d) * RAD, gmst = (280.46061837 + 360.98564736629 * d) % 360;
    const place = (lam, bet) => { const ra = Math.atan2(Math.sin(lam) * Math.cos(eps) - Math.tan(bet) * Math.sin(eps), Math.cos(lam)), dec = Math.asin(Math.sin(bet) * Math.cos(eps) + Math.cos(bet) * Math.sin(eps) * Math.sin(lam));
      const ha = (gmst + LON) * RAD - ra, lat = LAT * RAD;
      const alt = Math.asin(Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(ha));
      const az = Math.atan2(Math.sin(ha), Math.cos(ha) * Math.sin(lat) - Math.tan(dec) * Math.cos(lat)) + Math.PI;   /* from north, clockwise */
      return { alt: alt / RAD, az: ((az / RAD) % 360 + 360) % 360 }; };
    const g = (357.528 + .9856003 * d) * RAD, sl = (280.46 + .9856474 * d + 1.915 * Math.sin(g) + .02 * Math.sin(2 * g)) * RAD;
    const ML = (218.316 + 13.176396 * d) * RAD, MM = (134.963 + 13.064993 * d) * RAD, MF = (93.272 + 13.22935 * d) * RAD;
    const ml = ML + 6.289 * RAD * Math.sin(MM), mb = 5.128 * RAD * Math.sin(MF);
    const el = ((ml - sl) / RAD % 360 + 360) % 360;   /* the moon's angle from the sun: 0 new, 180 full */
    return { sun: place(sl, 0), moon: place(ml, mb), lit: (1 - Math.cos(el * RAD)) / 2, waxing: el < 180, phase: Math.round(el / 45) % 8, sideral: gmst };
  }

  /* ---------- colours by the sun's height: zenith, middle, horizon ---------- */
  const hx = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const KEYS = [[-90, '#03050c', '#060a18', '#0b1430'], [-18, '#040714', '#08102a', '#111e46'], [-10, '#0a1233', '#1a2a5c', '#3b4079'], [-4, '#1b2a5e', '#4b4f8f', '#d9826a'],
    [0, '#2b4a8a', '#8a7fb0', '#ffb07a'], [6, '#3d6fc0', '#8fb3e0', '#ffd9a8'], [20, '#3f7fd6', '#86b6ec', '#cfe5f8'], [90, '#2f6fcf', '#7fb2ee', '#d8ebfa']].map(([a, ...c]) => [a, c.map(hx)]);
  /* the light theme's own sky: the same hours in pastel, so black dots still read on it */
  const KEYS_L = [[-90, '#6f7fc0', '#95a2d8', '#bfc6ea'], [-18, '#7383c4', '#9aa6db', '#c4c9ec'], [-10, '#8c8fd0', '#b3addf', '#dcc9e6'], [-4, '#9aa3dc', '#c9b8e2', '#f6c9b4'],
    [0, '#8fb0e6', '#d4c4e4', '#ffd2b0'], [6, '#8ebdf0', '#c2dcf6', '#ffe6c8'], [20, '#86bcf2', '#bcdaf7', '#e8f3fc'], [90, '#7db6f0', '#b8d8f6', '#eaf4fc']].map(([a, ...c]) => [a, c.map(hx)]);
  const lum = (c) => (.2126 * c[0] + .7152 * c[1] + .0722 * c[2]) / 255;
  const mixC = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
  const rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
  function palette(alt, light, acc) {
    const K = light ? KEYS_L : KEYS; let i = 0; while (i < K.length - 2 && alt > K[i + 1][0]) i++;
    const [a0, c0] = K[i], [a1, c1] = K[i + 1], k = clamp((alt - a0) / (a1 - a0), 0, 1);
    const night = clamp((-alt - 4) / 12, 0, 1);
    return c0.map((c, n) => { let v = mixC(c, c1[n], k);
      v = mixC(v, acc, (light ? .14 : .22) * night * (n === 2 ? .5 : 1));                     /* the tint creeps into the night */
      const L = lum(v);
      if (!light && L > .26) v = mixC(v, [0, 0, 0], 1 - .26 / L);               /* dark theme: never so bright that the white dots of the name fade */
      if (light && L < .4) v = mixC(v, [255, 255, 255], (.4 - L) / (1 - L));    /* light theme: never so dark that the black dots fade */
      return v; });
  }

  const HOME = { name: 'Dessau', ctry: 'Germany', lat: 51.835, lon: 12.246, tz: 'Europe/Berlin' };
  const loc = () => { try { const v = JSON.parse(localStorage.getItem('k-skyloc') || 'null'); if (v && isFinite(v.lat) && isFinite(v.lon) && v.tz) return v; } catch (e) {} return HOME; };
  const wxKey = (l) => `k-skywx:${(+l.lat).toFixed(2)},${(+l.lon).toFixed(2)}`;
  const cached = (l) => { try { const c = JSON.parse(sessionStorage.getItem(wxKey(l)) || 'null'); if (c && Date.now() - c.t < 15 * 6e4) return c; } catch (e) {} return null; };
  async function weather(l, force) {
    const c = !force && cached(l); if (c) return c;
    const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${l.lat}&longitude=${l.lon}&current=temperature_2m,weather_code,cloud_cover,precipitation,wind_speed_10m&timezone=auto`);
    if (!r.ok) throw new Error('weather'); const j = await r.json(), k = j.current;
    const out = { t: Date.now(), tz: j.timezone, w: { code: k.weather_code, temp: k.temperature_2m, cloud: k.cloud_cover, precip: k.precipitation, wind: k.wind_speed_10m } };
    try { sessionStorage.setItem(wxKey(l), JSON.stringify(out)); } catch (e) {}
    return out; }
  const wxKind = (c) => (c >= 95 ? 'storm' : c >= 85 ? 'snow' : c >= 80 ? 'rain' : c >= 71 ? 'snow' : c >= 51 ? 'rain' : c >= 45 ? 'fog' : c >= 2 ? 'cloud' : 'clear');
  return { sky, palette, hx, mixC, rgb, lum, clamp, mix, HOME, loc, weather, cached, wxKind };
})();
