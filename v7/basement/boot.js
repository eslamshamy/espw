/* runs in the head before the basement paints: it takes the settings chosen upstairs (theme, corners, tint; blue until one is chosen, grey for none)
   and hands them to the CSS and to the canvases (window.BM, window.ACCENT) */
(function () {
  var d = document.documentElement, l = {}; try { l = { th: localStorage.getItem('k-mode'), st: localStorage.getItem('k-style'), ti: localStorage.getItem('k-tint'), so: localStorage.getItem('k-sound') }; } catch (e) {}
  var light = l.th === 'light' || (l.th !== 'dark' && matchMedia('(prefers-color-scheme: light)').matches), hex = !l.ti ? '#1034a6' : /^#[0-9a-f]{6}$/i.test(l.ti) ? l.ti : light ? '#4b4b4e' : '#6a6a6e';
  var acc = [1, 3, 5].map(function (i) { return parseInt(hex.substr(i, 2), 16); });
  var lum = function (c) { c /= 255; return c <= .03928 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4); }, L = .2126 * lum(acc[0]) + .7152 * lum(acc[1]) + .0722 * lum(acc[2]);
  /* on a dark floor a deep tint is lifted a little so its glow still reads; the solid accent stays the one picked */
  var mix = function (c, t, k) { return c.map(function (v, i) { return Math.round(v + (t[i] - v) * k); }); };
  var glow = !light && L < .12 ? mix(acc, [255, 255, 255], .32) : light && L > .6 ? mix(acc, [0, 0, 0], .3) : acc;
  var st = l.st === 'bubbly' ? 'glass' : l.st;
  if (light) d.dataset.theme = 'light'; if (st === 'square' || st === 'glass') d.dataset.style = st;
  d.style.setProperty('--acc', hex); d.style.setProperty('--acc-rgb', acc.join(',')); d.style.setProperty('--glow-rgb', glow.join(','));
  var on = L > .45 ? '#000' : '#fff'; d.style.setProperty('--on-acc', on);
  window.ACCENT = glow.slice();
  window.BM = { light: light, onAcc: on, acc: acc, hex: hex, sound: l.so === 'on',
    ink: light ? '18,18,18' : '236,235,230', inkA: light ? [18, 18, 18] : [236, 235, 230],
    bg: light ? [235, 235, 235] : [6, 6, 7], sky: light ? ['#f4f4f2', '#ebebea', '#e2e2e0'] : ['#040507', '#0a0c0c', '#050506'],
    studio: light ? ['#f6f6f4', '#e6e6e4'] : ['#111312', '#060607'], panel: light ? '#fbfbfa' : '#0c0c0d', deep: light ? 'rgba(250,250,248,.95)' : 'rgba(10,11,10,.95)' };
})();
