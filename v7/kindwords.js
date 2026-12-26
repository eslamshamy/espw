/* Kind words: the testimonials, just before the contact section, over a landscape of sand. Every longer word of the quote raises a dune, the longer the word the higher, in the order they
   are read. The wind blows over it all the time and takes grains off the crests; a tap brings a gust that carries the dunes over into the next voice. The dune
   under the pointer shows which word it is.
   The heading is one of the site's dotted headings (dotfly.js draws it with the name's dots on the way to the contact heading).
   Strings: I18N.en/ar.voices in i18n.js, each [quote, name, role, website]: a click on the quote opens the company's website. While every quote is still a placeholder the section stays out
   of the live site (it shows on localhost, or with ?voices in the address, so it can be seen and styled before the real quotes are in). */
(() => {
const D = document, root = D.documentElement, AR = root.lang === 'ar', CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const L = (typeof I18N !== 'undefined' && I18N[AR ? 'ar' : 'en']) || {}, voices = L.voices || [], contact = D.getElementById('contact');
if (!contact || !voices.length) return;
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const placeholder = voices.every((v) => /placeholder|مؤقت/i.test(v.join(' ')));
const preview = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) || /[?&]voices\b/.test(location.search);
if (placeholder && !preview) return;

const sec = D.createElement('section'); sec.className = 'voices'; sec.id = 'voices'; sec.setAttribute('aria-labelledby', 'h-voices');
const split = (t, c) => String(t).trim().split(/\s+/).map((w, i) => `<span class="${c}" style="--i:${i}">${esc(w)}</span>`).join(' ');
const q1 = AR ? '«' : '\u201C', q2 = AR ? '»' : '\u201D', many = voices.length > 1;
sec.innerHTML = `<div class="vo-grid">
  <div class="vo-top"><h2 class="c-head vo-h" id="h-voices">${split(String(L.vH || 'Kind words').replace(/<[^>]+>/g, ''), 'w')}</h2>${many ? `<button type="button" class="vo-more">${esc(L.vMore || 'Click to see more')}</button>` : ''}</div>
  <div class="vo-say"><div class="vo-qs" aria-live="polite">${voices.map(([q, n, r, u]) => `<figure class="vo-q">${u ? `<a class="vo-l" href="${esc(u)}" target="_blank" rel="noopener">` : ''}<blockquote><p>${split(q1 + String(q).trim() + q2, 'vw')}</p></blockquote><figcaption><b>${esc(n)}</b><span>${esc(r)}${u ? '<i aria-hidden="true">↗</i>' : ''}</span></figcaption>${u ? '</a>' : ''}</figure>`).join('')}</div></div>
  ${many ? `<button type="button" class="vo-plate" aria-label="${esc(L.vWind || 'The next voice')}">` : '<div class="vo-plate">'}${many ? '</button>' : '</div>'}
</div>`;
contact.before(sec);
const plate = sec.querySelector('.vo-plate'), figs = [...sec.querySelectorAll('.vo-q')];

/* ---------- the land: x runs from 0 to 1 across the screen, z from 0 at the skyline to 1 at the viewer's feet ---------- */
const PH = Math.min(innerWidth, screen.width || 9999) < 760, LUT = 2048, DIR = AR ? -1 : 1;
/* a skyline for each voice: long to windward, short and steep to leeward, like a dune in cross-section */
const LAND = [null, ...voices].map((v, q) => { const S = new Float32Array(LUT), W = new Int16Array(LUT).fill(-1); if (!v) { for (let i = 0; i < LUT; i++) S[i] = .1 + .05 * Math.sin(i / LUT * 9); return { S, W, ph: 0 }; }
  const ws = String(v[0]).trim().split(/\s+/).map((w, id) => ({ id, l: w.replace(/[^\p{L}]/gu, '').length })), most = PH ? 5 : 8, min = [...ws].sort((a, b) => b.l - a.l)[Math.min(most, ws.length) - 1].l, long = ws.filter((w) => w.l >= min).slice(0, most + 1), n = long.length, big = Math.max(...long.map((w) => w.l));
  const P = long.map((w, k) => { const u = .04 + (k + .6) / n * .92; return { id: w.id, u: AR ? 1 - u : u, h: .16 + .72 * Math.pow(w.l / big, 1.4), a: 1.2 / n, b: .62 / n }; });
  for (let i = 0; i < LUT; i++) { const x = i / LUT; let s = 0, top = 0; P.forEach((p) => { const d = (x - p.u) * DIR, t = d < 0 ? Math.max(0, 1 + d / (p.a * 1.5)) : Math.max(0, 1 - d / p.b), y = p.h * (d < 0 ? t * t * (1.6 - .6 * t) : t * (1.35 - .35 * t)); s += y * y * y; if (y > top) { top = y; W[i] = p.id; } }); S[i] = Math.cbrt(s); }
  return { S, W, ph: q * 2.1 }; });
const sky = (L, x) => { const u = Math.max(0, Math.min(LUT - 1.01, x * LUT)), i = u | 0; return L.S[i] + (L.S[i + 1] - L.S[i]) * (u - i); };
/* the crest of a dune is not straight: it winds towards the viewer, and gets lower on the way */
const wind = (L, x, z) => x + .055 * Math.sin(z * 4.2 + L.ph) * z + .03 * Math.sin(z * 9 + x * 7 + L.ph) * z;
const rise = (L, x, z) => sky(L, wind(L, x, z)) * Math.exp(-z * z * 5.5) * .5 + .05 * (1 - z) * Math.sin(x * 5 + z * 6 + L.ph);
/* where a grain lies, and how much light falls there */
const o2 = [0, 0]; const lie = (L, x, z) => { const h = rise(L, x, z), e = .0035, s = (rise(L, x + e, z) - rise(L, x - e, z)) / (2 * e) * DIR, r = Math.sin((wind(L, x, z) * 150 - h * 46) + z * 34); o2[0] = .56 + .44 * Math.pow(z, 1.15) - h; o2[1] = Math.max(0, Math.min(1, .5 + s * .2 + r * .09 * (.4 + z))); return o2; };

/* ---------- the voices. The grains themselves are sand.js: it asks for the land with lie(), and is told when the next voice comes ---------- */
let now = -1, at = 1, started = false; const VO = window.KVoices = { plate, lie: (x, z) => lie(LAND[at], x, z), change: null };
const show = (i, by) => { if (i === now) return; now = i; at = i + 1; point(-1); figs.forEach((f, k) => { f.classList.toggle('on', k === i); f.toggleAttribute('inert', k !== i); }); if (!by) return; if (window.KS) KS.play('focus', 1); if (VO.change) VO.change(); };
/* the dune under the pointer, and its word */
let hit = -1; const point = (k) => { if (k === hit) return; hit = k; sec.querySelectorAll('.vw.hit').forEach((e) => e.classList.remove('hit')); const w = k >= 0 && now >= 0 && figs[now].querySelectorAll('.vw')[k]; if (w) w.classList.add('hit'); };
plate.addEventListener('pointermove', (e) => { const r = plate.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height, L = LAND[at]; let z = 0; while (z < 1 && .56 + .44 * Math.pow(z, 1.15) - rise(L, x, z) < y) z += .04; point(z > 0 && z < .55 ? L.W[Math.max(0, Math.min(LUT - 1, wind(L, x, z) * LUT | 0))] : -1); });
plate.addEventListener('pointerleave', () => point(-1)); if (many) for (const b of [plate, sec.querySelector('.vo-more')]) b.addEventListener('click', () => { if (started) show((now + 1) % voices.length, true); });
new IntersectionObserver((e) => D.body.classList.toggle('atv', e[e.length - 1].isIntersecting && e[e.length - 1].intersectionRatio > .3), { threshold: [0, .3, .35] }).observe(plate);
KM.see(sec.querySelector('.vo-h'), () => sec.querySelector('.vo-h').classList.add('in'), .12);
KM.see(sec.querySelector('.vo-say'), () => { if (started) return; started = true; sec.classList.add('live'); show(0); }, .3);
})();
