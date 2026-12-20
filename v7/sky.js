/* The sky over the home intro (after pranshuagarwal.com's sky, made in this site's dots). It is the real sky over a real place,
   Dessau unless the visitor picks another: the sun and the moon where they stand, the moon in its phase, stars that wheel with
   the hour, and the weather there now (Open-Meteo, no key): clouds by their cover, rain, snow, fog, a storm's flashes.
   Drag the sun or the moon (or focus it and use the arrow keys) to run the day forward or back; Home, or "Now", returns.
   The round button at the bottom right opens the sky panel: the place, its weather and local time, a dial through the day,
   a city search (or the visitor's own location, only if they ask) and Live / Still / Off, the same switch as in Settings.
   Reduced motion means Still. Theme and tint are followed, and the sky is dimmed or lifted so the name's dots stay readable. */
(function () {
  'use strict';
  const D = document, root = D.documentElement, hero = D.getElementById('hero');
  if (!hero) return;
  const AR = root.lang === 'ar', CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const RAD = Math.PI / 180, HOME = AR ? { name: 'ديساو', ctry: 'ألمانيا', lat: 51.835, lon: 12.246, tz: 'Europe/Berlin' } : { name: 'Dessau', ctry: 'Germany', lat: 51.835, lon: 12.246, tz: 'Europe/Berlin' };
  let LOC = HOME; try { const v = JSON.parse(localStorage.getItem('k-skyloc') || 'null'); if (v && isFinite(v.lat) && isFinite(v.lon) && v.tz) LOC = v; } catch (e) {}
  let LAT = LOC.lat, LON = LOC.lon;
  const T = AR ? { now: 'الآن', phases: ['محاق', 'هلال متزايد', 'تربيع أول', 'أحدب متزايد', 'بدر', 'أحدب متناقص', 'تربيع أخير', 'هلال متناقص'], sun: 'الشمس', orbL: (c) => `السماء فوق ${c}. اسحب أو استخدم الأسهم لتغيير الوقت، و Home للعودة إلى الآن`,
      sky: 'السماء', open: 'إعدادات السماء', back: 'العودة إلى الآن وتحديث الطقس', change: 'تغيير المكان', find: 'ابحث عن مدينة', mine: 'موقعي', mineN: 'موقعك', home: 'ديساو', none: 'لا نتائج', dial: 'الوقت خلال اليوم', rise: 'الشروق', set: 'الغروب', wind: 'رياح', live: 'حيّة', still: 'ثابتة', off: 'إيقاف', close: 'إغلاق', wait: 'جارٍ التحميل…', nowx: 'الطقس غير متاح الآن',
      wx: { 0: 'صافٍ', 1: 'صافٍ غالباً', 2: 'غائم جزئياً', 3: 'غائم', 45: 'ضباب', 48: 'ضباب', 51: 'رذاذ', 56: 'رذاذ متجمد', 61: 'مطر', 66: 'مطر متجمد', 71: 'ثلج', 77: 'حبيبات ثلج', 80: 'زخات مطر', 85: 'زخات ثلج', 95: 'عاصفة رعدية' } }
    : { now: 'Now', phases: ['New moon', 'Waxing crescent', 'First quarter', 'Waxing gibbous', 'Full moon', 'Waning gibbous', 'Last quarter', 'Waning crescent'], sun: 'Sun', orbL: (c) => `The sky over ${c} right now. Drag, or use the arrow keys, to change the time; Home returns to now`,
      sky: 'Sky', open: 'Sky settings', back: 'Back to now and refresh the weather', change: 'Change location', find: 'Search a city', mine: 'My location', mineN: 'Your location', home: 'Dessau', none: 'No matches', dial: 'Time of day', rise: 'Sunrise', set: 'Sunset', wind: 'wind', live: 'Live', still: 'Still', off: 'Off', close: 'Close', wait: 'Loading…', nowx: 'Weather unavailable right now',
      wx: { 0: 'Clear', 1: 'Mostly clear', 2: 'Partly cloudy', 3: 'Overcast', 45: 'Fog', 48: 'Fog', 51: 'Drizzle', 56: 'Freezing drizzle', 61: 'Rain', 66: 'Freezing rain', 71: 'Snow', 77: 'Snow grains', 80: 'Showers', 85: 'Snow showers', 95: 'Thunderstorm' } };
  /* weather codes (WMO) to a word and a kind of sky */
  const wxWord = (c) => { const k = Object.keys(T.wx).map(Number).filter((n) => n <= c).pop(); return T.wx[k == null ? 0 : k]; };
  /* The fallback: the sky is a bonus, never a cost. On a weak device, a slow or data-saving connection, no WebGL, an atmosphere that does not
     load in time, a weather call that does not answer, or a sky that cannot keep 20 frames a second, every weather feature switches off
     (the sky, the sun and moon, the chip, the weather button and its panel) and the page is the normal design. It is remembered for the
     visit (sessionStorage), so moving between pages does not try again. ?sky=force skips the checks, for testing. */
  const FORCE = /[?&]sky=force\b/.test(location.search);
  let FAIL = ''; try { FAIL = FORCE ? '' : sessionStorage.getItem('k-skyfail') || ''; } catch (e) {}
  if (!FAIL && !FORCE) { const c = navigator.connection || {};
    if (c.saveData || /^(slow-2g|2g|3g)$/.test(c.effectiveType || '')) FAIL = 'net';
    else if ((navigator.deviceMemory || 8) <= 2 || (navigator.hardwareConcurrency || 8) <= 2) FAIL = 'weak';
    else { try { const t = D.createElement('canvas'), g = t.getContext('webgl2') || t.getContext('webgl'); if (!g) FAIL = 'gl'; else { const x = g.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } } catch (e) { FAIL = 'gl'; } } }
  if (FAIL) root.dataset.skyFail = FAIL;
  const mode = () => (FAIL ? 'off' : CALM && root.dataset.sky !== 'off' ? 'still' : root.dataset.sky || 'live');
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k;

  const { palette, hx, mixC, rgb, lum, wxKind } = window.KSkyCore, sky = (ms) => window.KSkyCore.sky(ms, LAT, LON);   /* skycore.js */

  /* ---------- the sky canvas ---------- */
  const cv = D.createElement('canvas'), cx = cv.getContext('2d'); cv.className = 'skycv'; cv.setAttribute('aria-hidden', 'true'); hero.prepend(cv);
  /* Atmosphere (vendor/atmosphere, MIT, loaded by skyatmo.js) paints the real sky behind when WebGL allows: the gradient, sun,
     moon, stars, the ten kinds of cloud, rain and snow. The 2D canvas above it then only keeps the name readable; without it,
     the 2D canvas paints the whole sky itself, as before. */
  const acv = D.createElement('canvas'); acv.className = 'skyatm'; acv.setAttribute('aria-hidden', 'true'); hero.prepend(acv);
  const CAM = { yaw: Math.PI, pitch: .33, fov: 1.05 };   /* facing south, the horizon near the bottom of the sky, as the 2D sky draws it */
  let ATM = null, atmOK = false, atmT = 0, atmW = '', atmMs = Date.now();
  const orb = D.createElement('button'); orb.type = 'button'; orb.className = 'sky-orb'; orb.setAttribute('aria-label', T.orbL(LOC.name));
  const chip = D.createElement('div'); chip.className = 'sky-chip'; chip.setAttribute('aria-live', 'polite');
  chip.innerHTML = '<span class="sky-t"></span>';
  hero.append(orb, chip);
  const chipT = chip.querySelector('.sky-t');
  const LC = AR ? 'ar-EG-u-nu-latn' : 'en-GB';
  let fmt, fmtD, fmtW, fmtP;
  const zone = () => { const timeZone = LOC.tz; try { fmt = new Intl.DateTimeFormat(LC, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone }); } catch (e) { LOC.tz = 'UTC'; return zone(); }
    fmtD = new Intl.DateTimeFormat(LC, { day: 'numeric', month: 'short', timeZone }); fmtW = new Intl.DateTimeFormat(LC, { weekday: 'short', day: 'numeric', month: 'short', timeZone });
    fmtP = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone }); };
  zone();
  const locMin = (ms) => { const [h, m] = fmtP.format(new Date(ms)).split(':').map(Number); return h * 60 + m; };   /* minutes since midnight where the sky is */

  let flash = 0, W = 0, H = 0, dpr = 1, off = 0, offT = 0, vis = true, raf = 0, mx = -1e4, my = -1e4, drag = null, shoot = null, nextShoot = 0, S = null, P = null, colT = 0;
  const STARS = []; { let s = 11; const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280); for (let i = 0; i < 340; i++) STARS.push({ a: r() * 360, y: Math.pow(r(), 1.4), m: .25 + r() * .75, tw: r() * 6.3, z: r() < .08 }); }
  let WX = null; const FALL = [];   /* the weather now, and the rain or snow in the air */
  const CLOUDS = []; { let s = 5; const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280); for (let i = 0; i < 14; i++) { const b = []; for (let k = 0; k < 7; k++) b.push([(r() - .5) * 1.6, (r() - .5) * .35, .35 + r() * .5]); CLOUDS.push({ x: r(), y: .12 + r() * .42, s: .09 + r() * .1, v: .004 + r() * .006, b }); } }
  const size = () => { W = innerWidth; H = Math.round(Math.min(innerHeight * .78, 820)); dpr = Math.min(2, devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr; cv.style.height = acv.style.height = H + 'px'; };
  /* the visible sky: east on the left, west on the right (we face south); the horizon a little above the bottom */
  const toXY = (p) => { if (atmOK) { const a = p.az * Math.PI / 180, e = p.alt * Math.PI / 180, d = [Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)];
      const f = [Math.sin(CAM.yaw) * Math.cos(CAM.pitch), Math.sin(CAM.pitch), Math.cos(CAM.yaw) * Math.cos(CAM.pitch)], r = [Math.cos(CAM.yaw), 0, -Math.sin(CAM.yaw)];
      const u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]], z = d[0] * f[0] + d[1] * f[1] + d[2] * f[2], k = (H / 2) / Math.tan(CAM.fov / 2);
      if (z < .05) return [p.az < 180 ? -200 : W + 200, H * .8];
      return [W / 2 + (d[0] * r[0] + d[1] * r[1] + d[2] * r[2]) / z * k * (u[1] < 0 ? -1 : 1), H / 2 - (d[0] * u[0] + d[1] * u[1] + d[2] * u[2]) / z * k * (u[1] < 0 ? -1 : 1)]; }
    const x = W / 2 + ((p.az - 180) / 100) * W * .5, hy = H * .8; return [x, hy - clamp(p.alt, -12, 70) / 62 * (hy - H * .1)]; };
  const atmWx = () => { if (!WX) return 'fair'; const k = wxKind(WX.code);
    return { cloudCover: WX.cloud / 100, precipitation: k === 'rain' || k === 'snow' || k === 'storm' ? Math.max(.4, WX.precip || 0) : 0, precipitationType: k === 'snow' ? 'snow' : 'rain', windSpeed: WX.wind / 3.6, thunder: k === 'storm' ? .7 : 0, visibility: k === 'fog' ? .8 : 25 }; };
  function atmStart() { if (ATM || !window.KAtmosphere || mode() === 'off') return;
    try { ATM = new window.KAtmosphere(acv, { time: new Date(Date.now() + off * 6e4), location: { latitude: LAT, longitude: LON }, weather: atmWx(), camera: CAM, fps: 30, quality: 'balanced',
      lens: { flare: .3, vignette: 0, droplets: 0 }, respectReducedMotion: true,
      onReady: (ok) => { if (!ok) return fail('gl'); atmOK = ok; root.classList.toggle('atmo', ok); if (mode() === 'still') ATM.stop(); else watchFps(); go(); } });
      atmW = JSON.stringify(atmWx()); } catch (e) { ATM = null; atmOK = false; } }
  D.addEventListener('katmo', () => atmStart());
  D.addEventListener('katmo-fail', () => fail('load'));
  function fail(why) { if (FAIL) return; FAIL = why; try { sessionStorage.setItem('k-skyfail', why); } catch (e) {} root.dataset.skyFail = why;
    if (ATM) { try { ATM.dispose({ loseContext: true }); } catch (e) {} ATM = null; } atmOK = false; root.classList.remove('atmo', 'sky-on', 'sky-top'); apply(); }
  /* the frame rate: after the first second (shader compile), two two-second windows under 20 fps in a row and the sky steps aside */
  function watchFps() { if (FORCE || FAIL) return; let f = 0, t0 = 0, slow = 0, warm = 1;
    const tick = (t) => { if (FAIL || mode() !== 'live') return; if (D.hidden) { t0 = 0; f = 0; return setTimeout(() => requestAnimationFrame(tick), 800); }
      if (!t0) { t0 = t; f = 0; } else { f++; const dt = t - t0, need = warm ? 1200 : 2000;
        if (dt >= need) { const fps = f / dt * 1e3; t0 = 0; if (warm) warm = 0; else { slow = fps < 20 ? slow + 1 : 0; if (slow >= 2) return fail('slow'); if (++watchN > 8) return; } } }
      requestAnimationFrame(tick); };
    requestAnimationFrame(tick); }
  let watchN = 0;
  /* the atmosphere and the weather must show up in time, or the page stays as it is */
  setTimeout(() => { if (!FAIL && !FORCE && mode() !== 'off' && !atmOK) fail('late'); }, 12000);

  function read() { const cs = getComputedStyle(root), a = cs.getPropertyValue('--acc').trim() || '#1034a6'; const m = /^#([0-9a-f]{6})$/i.exec(a);
    return { light: root.dataset.theme === 'light', acc: m ? hx(a) : [16, 52, 166], bg: (cs.getPropertyValue('--win').trim() || '#0b0b0c') }; }
  let C = read();

  function frame(t) {
    raf = 0; if (mode() === 'off') return;
    if (++colT % 20 === 0) C = read();
    off += (offT - off) * (drag ? .35 : .08);
    const ms = Date.now() + off * 6e4; S = sky(ms); P = palette(S.sun.alt, C.light, C.acc);
    const kind = WX ? wxKind(WX.code) : 'clear', cover = WX ? WX.cloud / 100 : .3, grey = kind === 'clear' ? 0 : clamp(cover - .45, 0, .55) * (kind === 'cloud' ? .7 : 1);
    if (grey) { const L = P.reduce((a, c) => a + lum(c), 0) / 3; P = P.map((c) => mixC(c, [L * 255, L * 255, L * 262], grey)); }   /* a heavy sky loses its colour */
    const scroll = scrollY, par = scroll * .35;
    cv.style.transform = `translate3d(0,${par}px,0)`; cv.style.opacity = String(clamp(1 - scroll / (H * .9), 0, 1));
    acv.style.transform = cv.style.transform; if (atmOK) acv.style.opacity = cv.style.opacity;
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.globalCompositeOperation = 'source-over'; cx.clearRect(0, 0, W, H);
    const [sx, sy] = toXY(S.sun), [qx, qy] = toXY(S.moon);
    if (atmOK) {
      /* keep Atmosphere on our time, place and weather: jumps while dragging, smooth otherwise */
      const tm = new Date(ms), gap = Math.abs(ms - atmMs); if (gap > 9e4 && t - atmT > 40) { ATM.jump({ time: tm }); atmT = t; atmMs = ms; } else if (gap > 15e3) { ATM.set({ time: tm }); atmT = t; atmMs = ms; }
      const w = JSON.stringify(atmWx()); if (w !== atmW) { atmW = w; ATM.set({ weather: atmWx() }); }
      /* the veil: a bright sky is dimmed under the white dots of the dark theme, a dark one lifted under the black dots of the light one */
      const day = clamp((S.sun.alt + 6) / 18, 0, 1), veil = C.light ? [255, 255, 255, .12 + (1 - day) * .28] : [0, 0, 0, .18 + day * .42];
      cx.fillStyle = `rgba(${veil[0]},${veil[1]},${veil[2]},${veil[3]})`; cx.fillRect(0, 0, W, H);
    } else {
    /* the gradient, with a warm glow on the horizon where the sun is near it */
    const g = cx.createLinearGradient(0, 0, 0, H * .82); g.addColorStop(0, rgb(P[0])); g.addColorStop(.55, rgb(P[1])); g.addColorStop(1, rgb(P[2])); cx.fillStyle = g; cx.fillRect(0, 0, W, H);
    const warm = clamp(1 - Math.abs(S.sun.alt + 2) / 12, 0, 1);
    if (warm > 0) { const r = cx.createRadialGradient(sx, H * .8, 0, sx, H * .8, W * .45); r.addColorStop(0, rgb(C.light ? [255, 190, 150] : [255, 150, 90], .35 * warm)); r.addColorStop(1, 'rgba(255,170,120,0)'); cx.fillStyle = r; cx.fillRect(0, 0, W, H); }
    /* stars: dots like the name's, wheeling with the hour; brighter near the pointer */
    const night = clamp((-S.sun.alt - 3) / 12, 0, 1) * (C.light ? .85 : 1) * (1 - cover * .85), now = t / 1000;
    if (night > .01) { const sc = [235, 240, 255];
      for (const s of STARS) { const x = ((s.a + S.sideral) % 360) / 360 * W * 1.4 - W * .2, y = s.y * H * .78; if (x < -4 || x > W + 4) continue;
        let a = night * s.m * (.65 + .35 * Math.sin(now * 1.7 + s.tw)) * (1 - s.y * .55); const d = Math.hypot(x - mx, y - my); if (d < 120) a = Math.min(1, a + (1 - d / 120) * .7);
        const z = s.z ? 2.4 : 1.5; cx.fillStyle = rgb(sc, a); cx.fillRect(x - z / 2, y - z / 2, z, z); } }
    /* a shooting star now and then */
    if (night > .45 && mode() === 'live') { if (!shoot && t > nextShoot) { shoot = { x: Math.random() * W * .8 + W * .1, y: Math.random() * H * .3, a: .4 + Math.random() * .3, l: 0 }; nextShoot = t + 9000 + Math.random() * 14000; }
      if (shoot) { shoot.l += .022; const k = shoot.l, len = 140, x = shoot.x + Math.cos(shoot.a) * k * 420, y = shoot.y + Math.sin(shoot.a) * k * 420;
        const lg = cx.createLinearGradient(x, y, x - Math.cos(shoot.a) * len, y - Math.sin(shoot.a) * len); lg.addColorStop(0, `rgba(255,255,255,${.8 * (1 - k)})`); lg.addColorStop(1, 'rgba(255,255,255,0)');
        cx.strokeStyle = lg; cx.lineWidth = 1.4; cx.beginPath(); cx.moveTo(x, y); cx.lineTo(x - Math.cos(shoot.a) * len, y - Math.sin(shoot.a) * len); cx.stroke(); if (k >= 1) shoot = null; } }
    /* the moon, in its phase */
    const mr = Math.min(18, W * .02);
    if (S.moon.alt > -4) { const a = clamp((S.moon.alt + 4) / 6, 0, 1), mc = C.light ? [250, 248, 240] : [244, 240, 226];
      const glow = cx.createRadialGradient(qx, qy, 0, qx, qy, mr * 6); glow.addColorStop(0, rgb(mc, .18 * a * (.4 + S.lit))); glow.addColorStop(1, rgb(mc, 0)); cx.globalCompositeOperation = 'screen'; cx.fillStyle = glow; cx.fillRect(qx - mr * 6, qy - mr * 6, mr * 12, mr * 12);
      cx.globalCompositeOperation = 'source-over'; cx.save(); cx.globalAlpha = a; cx.fillStyle = rgb(mixC(P[0], [255, 255, 255], .08)); cx.beginPath(); cx.arc(qx, qy, mr, 0, 7); cx.fill();
      /* the lit part: half a disc plus (or minus) an ellipse */
      const f = S.lit * 2 - 1, side = S.waxing ? 1 : -1; cx.fillStyle = rgb(mc); cx.beginPath();
      cx.arc(qx, qy, mr, -Math.PI / 2, Math.PI / 2, side < 0); cx.ellipse(qx, qy, Math.abs(f) * mr, mr, 0, Math.PI / 2, -Math.PI / 2, (f > 0) === (side > 0)); cx.fill(); cx.restore(); }
    /* the sun */
    if (S.sun.alt > -3) { const a = clamp((S.sun.alt + 3) / 5, 0, 1), sr = Math.min(24, W * .026), sc = mixC([255, 160, 90], [255, 246, 222], clamp(S.sun.alt / 25, 0, 1));
      const glow = cx.createRadialGradient(sx, sy, 0, sx, sy, sr * 7); glow.addColorStop(0, rgb(sc, .45 * a)); glow.addColorStop(1, rgb(sc, 0)); cx.globalCompositeOperation = 'screen'; cx.fillStyle = glow; cx.fillRect(sx - sr * 7, sy - sr * 7, sr * 14, sr * 14); cx.globalCompositeOperation = 'source-over';   /* screen: the glow only ever lightens, never greys a pale sky */
      cx.globalAlpha = a; cx.fillStyle = rgb(sc); cx.beginPath(); cx.arc(sx, sy, sr, 0, 7); cx.fill(); cx.globalAlpha = 1; }
    /* clouds: soft clusters, lit from the sun's side, drifting east */
    const cc = mixC(P[1], C.light ? [255, 255, 255] : [210, 215, 235], C.light ? .7 : .25 + .35 * (1 - night));
    const nC = Math.round(2 + cover * 12), ca = (C.light ? .3 : .13) * (.7 + cover * .8), wind = WX ? 1 + WX.wind / 15 : 1;
    CLOUDS.forEach((c, i) => { if (mode() === 'live') c.x = (c.x + c.v * wind / 60) % 1.3; if (i >= nC) return; const x0 = c.x * W * 1.3 - W * .15, y0 = c.y * H * .8, R = c.s * W * .5 * (1 + cover * .5);
      for (const [u, v, r] of c.b) { const x = x0 + u * R, y = y0 + v * R, rr = r * R; const cg = cx.createRadialGradient(x, y, 0, x, y, rr); cg.addColorStop(0, rgb(cc, ca)); cg.addColorStop(1, rgb(cc, 0)); cx.fillStyle = cg; cx.fillRect(x - rr, y - rr, rr * 2, rr * 2); } });
    /* rain, snow, fog and lightning, where the weather has them */
    if (kind === 'rain' || kind === 'storm' || kind === 'snow') { const snow = kind === 'snow', want = Math.round((snow ? 140 : 180) * clamp(.4 + (WX.precip || 0) / 2, .4, 1.3) * W / 1440), still = mode() !== 'live';
      while (FALL.length < want) FALL.push({ x: Math.random() * W, y: Math.random() * H, v: .6 + Math.random() * .6, p: Math.random() * 6 }); FALL.length = want;
      const pc = C.light ? [60, 75, 120] : [210, 220, 240]; cx.fillStyle = rgb(pc, snow ? .7 : .45); cx.strokeStyle = rgb(pc, .35); cx.lineWidth = 1;
      if (!snow) cx.beginPath();
      for (const f of FALL) { if (!still) { f.y += (snow ? 1.1 : 9) * f.v; f.x += snow ? Math.sin(now + f.p) * .5 : wind * .9; if (f.y > H) { f.y = -10; f.x = Math.random() * W; } if (f.x > W) f.x -= W; }
        if (snow) cx.fillRect(f.x, f.y, 2.2 * f.v, 2.2 * f.v); else { cx.moveTo(f.x, f.y); cx.lineTo(f.x - wind * 2, f.y - 11 * f.v); } }
      if (!snow) cx.stroke(); } else FALL.length = 0;
    if (kind === 'fog') { const fg = cx.createLinearGradient(0, H * .25, 0, H); fg.addColorStop(0, rgb(mixC(P[2], [255, 255, 255], C.light ? .6 : .2), 0)); fg.addColorStop(.6, rgb(mixC(P[2], [255, 255, 255], C.light ? .6 : .2), C.light ? .55 : .3)); cx.fillStyle = fg; cx.fillRect(0, 0, W, H); }
    if (kind === 'storm' && mode() === 'live' && Math.random() < .004) flash = 1;
    if (flash > .01) { cx.fillStyle = `rgba(255,255,255,${flash * .35})`; cx.fillRect(0, 0, W, H); flash *= .82; }
    }
    /* fade into the page */
    cx.globalCompositeOperation = 'destination-in'; const fade = cx.createLinearGradient(0, 0, 0, H); fade.addColorStop(0, 'rgba(0,0,0,1)'); fade.addColorStop(.5, 'rgba(0,0,0,.92)'); fade.addColorStop(1, 'rgba(0,0,0,0)'); cx.fillStyle = fade; cx.fillRect(0, 0, W, H);
    cx.globalCompositeOperation = 'source-over';
    /* the handle sits on whichever is up (the sun first); the chip says when and what */
    /* when both are down, the handle waits on the horizon under the one that rises next (the higher of the two) */
    const body = S.sun.alt > -3 || S.sun.alt > S.moon.alt ? 'sun' : 'moon', [ox, oy0] = body === 'sun' ? [sx, sy] : [qx, qy], oy = Math.min(oy0, H * .78);
    orb.style.transform = `translate3d(${clamp(ox, 24, W - 24) - 22}px,${oy - 22 + par}px,0)`; orb.dataset.b = body;
    const when = fmt.format(new Date(ms)), day = Math.abs(off) > 720 ? ' · ' + fmtD.format(new Date(ms)) : '';
    chipT.textContent = `${LOC.name} · ${when}${day} · ${body === 'sun' ? T.sun + ' ' + Math.round(S.sun.alt) + '°' : T.phases[S.phase]}`;
    if (panel && !panel.hidden) paint(ms);
    { const away = Math.abs(offT) >= 2; chip.classList.toggle('away', away); if (panel) { skyB.classList.toggle('away', away); pNow.classList.toggle('on', away); } }   /* the reset lives in the panel; its button wears a dot meanwhile */
    chip.style.transform = `translate3d(0,${par}px,0)`;   /* the chip keeps to its corner, clear of the greeting */
    if (mode() === 'live' && vis || Math.abs(offT - off) > .5) raf = requestAnimationFrame(frame);
  }
  const go = () => { if (!raf && mode() !== 'off') raf = requestAnimationFrame(frame); };
  const apply = () => { const m = mode(); cv.hidden = acv.hidden = orb.hidden = chip.hidden = m === 'off'; if (ATM) { if (m === 'live') ATM.start(); else ATM.stop(); } else if (m !== 'off') atmStart(); if (skyB) { skyB.hidden = m === 'off'; if (m === 'off') openP(false); modeB(); } root.classList.toggle('sky-on', m !== 'off'); top(); C = read(); go(); };

  /* ---------- dragging the sun or the moon through the day ---------- */
  orb.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); orb.setPointerCapture(e.pointerId); drag = { x: e.clientX, o: offT }; chip.classList.add('on'); orb.classList.add('drag'); go(); });
  orb.addEventListener('pointermove', (e) => { if (!drag) return; offT = drag.o + (e.clientX - drag.x) / W * 720 * (AR ? 1 : 1); go(); });   /* the width of the screen is twelve hours */
  const end = () => { if (!drag) return; drag = null; orb.classList.remove('drag'); setTimeout(() => { if (!drag && !orb.matches(':hover, :focus-visible')) chip.classList.remove('on'); }, 1600); };
  orb.addEventListener('pointerup', end); orb.addEventListener('pointercancel', end);
  orb.addEventListener('dblclick', () => { offT = 0; go(); });
  orb.addEventListener('keydown', (e) => { const step = e.shiftKey ? 120 : 15;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') offT += step; else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') offT -= step; else if (e.key === 'Home') offT = 0; else return;
    e.preventDefault(); e.stopPropagation(); chip.classList.add('on'); go(); });
  orb.addEventListener('pointerenter', () => chip.classList.add('on')); orb.addEventListener('pointerleave', () => { if (!drag) chip.classList.remove('on'); });
  orb.addEventListener('focus', () => chip.classList.add('on')); orb.addEventListener('blur', () => chip.classList.remove('on'));
  addEventListener('pointermove', (e) => { mx = e.clientX; my = e.clientY + scrollY - scrollY * .35; }, { passive: true });
  addEventListener('resize', () => { size(); if (ATM) ATM.resize(); go(); });
  /* while the sky is behind the top bar, its grey icons and labels take a stronger ink (home5.css, .sky-top) */
  const top = () => root.classList.toggle('sky-top', mode() !== 'off' && scrollY < H * .7);
  addEventListener('scroll', () => { top(); if (mode() === 'still') go(); }, { passive: true });
  new IntersectionObserver((en) => { vis = en[0].isIntersecting; go(); }).observe(hero);
  D.addEventListener('visibilitychange', () => { vis = !D.hidden; go(); });
  D.addEventListener('kpref', apply);
  /* ================= the weather ================= */
  const ICON = { sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>', cloud: '<path d="M7 18h10a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.2 10.2 4 4 0 0 0 7 18z"/>',
    rain: '<path d="M7 15h10a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.2 7.2 4 4 0 0 0 7 15z"/><path d="M9 18l-1 3M13 18l-1 3M17 18l-1 3"/>',
    snow: '<path d="M7 15h10a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.2 7.2 4 4 0 0 0 7 15z"/><path d="M9 19h.01M13 21h.01M17 19h.01"/>',
    fog: '<path d="M4 9h16M3 13h18M6 17h12"/>', storm: '<path d="M7 15h10a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.2 7.2 4 4 0 0 0 7 15z"/><path d="M12 14l-2 4h4l-2 4"/>' };
  const icon = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>`;
  const iconNow = () => { const k = WX ? wxKind(WX.code) : 'clear', day = S ? S.sun.alt > -3 : true; return k === 'clear' ? (day ? 'sun' : 'moon') : k; };
  let wxT = 0, wxEver = false;
  async function weather(force) {
    const id = ++wxT; if (!WX) wxSay(T.wait);
    try { const o = await Promise.race([window.KSkyCore.weather(LOC, force), new Promise((_, no) => setTimeout(() => no(new Error('slow')), 8000))]); if (id !== wxT) return; WX = o.w; wxEver = true;
      if (o.tz && o.tz !== LOC.tz) { LOC.tz = o.tz; zone(); keep(); }
      wxDone(); } catch (e) { if (id === wxT) { WX = null; wxSay(T.nowx); go(); if (!wxEver && !FORCE) fail('wx'); } } }
  const wxDone = () => { wxSay(`${wxWord(WX.code)} · ${Math.round(WX.temp)}°C · ${T.wind} ${Math.round(WX.wind)} km/h`); go(); };
  const keep = () => { try { if (LOC === HOME) localStorage.removeItem('k-skyloc'); else localStorage.setItem('k-skyloc', JSON.stringify(LOC)); } catch (e) {} };
  const place = (l) => { LOC = l; LAT = l.lat; LON = l.lon; if (ATM) ATM.jump({ location: { latitude: l.lat, longitude: l.lon }, time: new Date() }); zone(); keep(); WX = null; offT = off = 0; orb.setAttribute('aria-label', T.orbL(l.name)); if (panel) { pCity.textContent = l.name; pCtry.textContent = l.ctry || ''; } weather(); go(); };

  /* ================= the sky panel ================= */
  const skyB = D.createElement('button'); skyB.type = 'button'; skyB.className = 'sky-b'; skyB.setAttribute('aria-label', T.open); skyB.setAttribute('aria-expanded', 'false'); skyB.setAttribute('aria-controls', 'skyP');
  const panel = D.createElement('div'); panel.className = 'sky-p'; panel.id = 'skyP'; panel.hidden = true; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', T.sky);
  const N = 240, CX = 120, CY = 126, R = 92;
  panel.innerHTML = `<div class="sp-h"><div><p class="sp-city"></p><p class="sp-ctry"></p></div></div>
    <p class="sp-wx"><span class="sp-wi"></span><span class="sp-wt"></span></p>
    <div class="sp-dial" dir="ltr"><svg viewBox="0 0 ${N} 134" aria-hidden="true"><defs><linearGradient id="spg" x1="0" x2="1"></linearGradient></defs>
      <path class="sp-trk" d="M${CX - R} ${CY} A${R} ${R} 0 0 1 ${CX + R} ${CY}"/>
      <g class="sp-dots">${[...Array(9)].map((_, i) => { const a = Math.PI * (1 - i / 8); return `<circle cx="${(CX + Math.cos(a) * R).toFixed(1)}" cy="${(CY - Math.sin(a) * R).toFixed(1)}" r="2.5"/>`; }).join('')}</g>
      <g class="sp-ticks"></g></svg>
      <div class="sp-read"><b class="sp-tm"></b><span class="sp-when"></span><button type="button" class="sp-now" title="${T.back}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/></svg><span>${T.now}</span></button></div>
      <div class="sp-knob" role="slider" tabindex="0" aria-label="${T.dial}" aria-valuemin="0" aria-valuemax="1439"></div></div><p class="sp-rs"></p>
    <div class="sp-loc"><button type="button" class="sp-chg"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.1-7-11.5A7 7 0 0 1 19 9.5C19 14.9 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg><span>${T.change}</span></button>
      <div class="sp-find" hidden><input type="search" class="sp-in" placeholder="${T.find}" aria-label="${T.find}" autocomplete="off" spellcheck="false"><ul class="sp-res" role="listbox"></ul>
      <div class="sp-row"><button type="button" class="sp-mine">${T.mine}</button><button type="button" class="sp-home">${T.home}</button></div></div></div>
    <div class="sp-mode" role="group" aria-label="${T.sky}"><button type="button" data-m="live">${T.live}</button><button type="button" data-m="still">${T.still}</button><button type="button" data-m="off">${T.off}</button></div>`;
  D.body.append(skyB, panel);
  panel.addEventListener('keydown', (e) => { if (e.key !== 'Escape') e.stopPropagation(); });   /* the page's single-key shortcuts (and the guide's walking keys) stay quiet in here */
  const pq = (q) => panel.querySelector(q), pCity = pq('.sp-city'), pCtry = pq('.sp-ctry'), pWi = pq('.sp-wi'), pWt = pq('.sp-wt'), pWhen = pq('.sp-when'), pTm = pq('.sp-tm'), pNow = pq('.sp-now'), knob = pq('.sp-knob'), grad = pq('#spg'), ticks = pq('.sp-ticks'), pRs = pq('.sp-rs');
  const find = pq('.sp-find'), fin = pq('.sp-in'), res = pq('.sp-res');
  pCity.textContent = LOC.name; pCtry.textContent = LOC.ctry || '';
  function wxSay(t) { pWt.textContent = t; const k = iconNow(); pWi.innerHTML = icon(k); skyB.innerHTML = icon(k); }
  const modeB = () => panel.querySelectorAll('[data-m]').forEach((b) => b.setAttribute('aria-pressed', String((root.dataset.sky || 'live') === b.dataset.m)));
  panel.querySelectorAll('[data-m]').forEach((b) => b.addEventListener('click', () => { const t = D.querySelector(`#pref [data-k=sky] [data-v=${b.dataset.m}]`); if (t) t.click(); modeB(); }));
  /* the dial: the day at that place, midnight to midnight; its colours are the sky's through the day */
  let dayKey = '';
  const ang = (m) => Math.PI * (1 - m / 1440), atA = (a, r = R) => [CX + Math.cos(a) * r, CY - Math.sin(a) * r];
  function dayPaint(ms) { const m0 = ms - locMin(ms) * 6e4, k = LOC.tz + Math.round(m0 / 864e5) + (C.light ? 'l' : 'd'); if (k === dayKey) return; dayKey = k;
    let stops = '', tk = '', prev = null; const rs = [];
    for (let m = 0; m <= 1440; m += 15) { const a = sky(m0 + m * 6e4).sun.alt;
      if (m % 60 === 0) { const c = palette(a, true, C.acc)[a > -6 ? 2 : 0];   /* the pastel sky reads on both a light and a dark card */ stops += `<stop offset="${((1 - Math.cos(Math.PI * m / 1440)) / 2).toFixed(3)}" stop-color="${rgb(c)}"/>`; }
      if (prev != null && (prev < -.83) !== (a < -.83)) { const [x1, y1] = atA(ang(m)); tk += `<circle cx="${x1.toFixed(1)}" cy="${y1.toFixed(1)}" r="3.4"/>`; rs.push([a > prev ? T.rise : T.set, m]); }
      prev = a; }
    grad.innerHTML = stops; ticks.innerHTML = tk;
    pRs.textContent = rs.map(([n, m]) => `${n} ${String(m / 60 | 0).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`).join('   ·   '); }
  function paint(ms) { dayPaint(ms); const m = locMin(ms), [x, y] = atA(ang(m)); knob.style.transform = `translate(${(x / N * 100).toFixed(2)}cqw, ${(y / N * 100).toFixed(2)}cqw) translate(-50%, -50%)`;
    knob.dataset.b = S && S.sun.alt > -3 ? 'sun' : 'moon'; knob.setAttribute('aria-valuenow', String(m)); knob.setAttribute('aria-valuetext', fmt.format(new Date(ms)));
    pTm.textContent = fmt.format(new Date(ms)); pWhen.textContent = fmtW.format(new Date(ms)); }
  const setMin = (m) => { offT = clamp(m, 0, 1439) - locMin(Date.now()); go(); };   /* the dial sets a time today, where the sky is */
  let kd = null;
  const dialAt = (e) => { const r = pq('.sp-dial svg').getBoundingClientRect(), s = r.width / N, x = (e.clientX - r.left) / s - CX, y = CY - (e.clientY - r.top) / s;
    let a = Math.atan2(Math.max(y, 0), x); return (1 - a / Math.PI) * 1440; };
  pq('.sp-dial').addEventListener('pointerdown', (e) => { if (e.target.closest('text, .sp-now')) return; e.preventDefault(); kd = e.pointerId; e.currentTarget.setPointerCapture(e.pointerId); knob.classList.add('drag'); setMin(dialAt(e)); knob.focus({ preventScroll: true }); });
  pq('.sp-dial').addEventListener('pointermove', (e) => { if (kd === e.pointerId && e.buttons) setMin(dialAt(e)); else if (kd != null && !e.buttons) kup(); });
  const kup = () => { kd = null; knob.classList.remove('drag'); }; pq('.sp-dial').addEventListener('pointerup', kup); pq('.sp-dial').addEventListener('pointercancel', kup);
  knob.addEventListener('keydown', (e) => { const m = locMin(Date.now() + offT * 6e4), st = e.shiftKey ? 60 : 15;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') setMin(m + st); else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') setMin(m - st); else if (e.key === 'Home') { offT = 0; go(); } else return; e.preventDefault(); });
  pNow.setAttribute('aria-label', T.back); pNow.addEventListener('click', () => { offT = 0; weather(true); go(); pNow.classList.remove('on'); });
  /* change the place: search a city (Open-Meteo geocoding), the visitor's own location, or back to Dessau */
  pq('.sp-chg').addEventListener('click', () => { find.hidden = !find.hidden; pq('.sp-chg').setAttribute('aria-expanded', String(!find.hidden)); if (!find.hidden) fin.focus(); });
  let qT = 0, qN = 0;
  const say = (t) => { res.innerHTML = t ? `<li class="sp-none">${t}</li>` : ''; };
  fin.addEventListener('input', () => { clearTimeout(qT); const q = fin.value.trim(); if (q.length < 2) return say(''); qT = setTimeout(async () => { const id = ++qN;
    try { const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=6&language=${AR ? 'ar' : 'en'}&format=json`), j = await r.json(); if (id !== qN) return;
      const L = (j.results || []).filter((x) => x.timezone); if (!L.length) return say(T.none);
      res.innerHTML = ''; L.forEach((x) => { const li = D.createElement('li'), b = D.createElement('button'); b.type = 'button'; b.setAttribute('role', 'option');
        b.innerHTML = '<b></b><span></span>'; b.firstChild.textContent = x.name; b.lastChild.textContent = [x.admin1, x.country].filter(Boolean).join(', ');
        b.addEventListener('click', () => { place({ name: x.name, ctry: x.country || '', lat: x.latitude, lon: x.longitude, tz: x.timezone }); find.hidden = true; fin.value = ''; say(''); pq('.sp-chg').focus(); });
        li.append(b); res.append(li); }); } catch (e) { if (id === qN) say(T.nowx); } }, 260); });
  fin.addEventListener('keydown', (e) => { if (e.key === 'ArrowDown') { const b = res.querySelector('button'); if (b) { e.preventDefault(); b.focus(); } } });
  res.addEventListener('keydown', (e) => { const bs = [...res.querySelectorAll('button')], i = bs.indexOf(D.activeElement); if (e.key === 'ArrowDown' && bs[i + 1]) { e.preventDefault(); bs[i + 1].focus(); } if (e.key === 'ArrowUp') { e.preventDefault(); (bs[i - 1] || fin).focus(); } });
  pq('.sp-mine').addEventListener('click', () => { if (!navigator.geolocation) return say(T.nowx);
    navigator.geolocation.getCurrentPosition((p) => { place({ name: T.mineN, ctry: '', lat: +p.coords.latitude.toFixed(2), lon: +p.coords.longitude.toFixed(2), tz: LOC.tz }); find.hidden = true; }, () => say(T.nowx), { timeout: 9000, maximumAge: 6e5 }); });
  pq('.sp-home').addEventListener('click', () => { place(HOME); find.hidden = true; });
  const openP = (o) => { panel.hidden = !o; skyB.setAttribute('aria-expanded', String(o)); root.classList.toggle('sky-pop', o); if (o) { dayKey = ''; paint(Date.now() + off * 6e4); if (!WX) weather(); knob.focus({ preventScroll: true }); } };
  skyB.addEventListener('click', (e) => { e.stopPropagation(); openP(panel.hidden); });
  D.addEventListener('click', (e) => { if (!panel.hidden && !panel.contains(e.target) && !skyB.contains(e.target)) openP(false); });
  D.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden) { e.stopPropagation(); openP(false); skyB.focus(); } }, true);
  wxSay(''); skyB.innerHTML = icon('sun');
  size(); apply();
  setTimeout(() => { if (mode() !== 'off') weather(); }, 900);
  if (window.KAtmosphere) atmStart();
  setInterval(() => { if (!D.hidden && mode() !== 'off') weather(true); }, 20 * 6e4);

  window.KSky = { state: () => S, palette: () => P, at: (min) => { offT = off = min; go(); }, wx: (w) => { WX = w; if (w) wxDone(); else go(); }, open: openP, place, atm: () => ATM };
})();
