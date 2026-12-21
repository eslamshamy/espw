/* Kind words: the testimonials, just before the contact section. The heading is one of the site's dotted headings (dotfly.js draws it
   with the name's dots on the way to the contact heading); the notes sit beside it and rise in one after another.
   Strings: I18N.en/ar.voices in i18n.js, each [quote, name, role]. While every quote is still a placeholder the section stays out
   of the live site (it shows on localhost, or with ?voices in the address, so it can be seen and styled before the real quotes are in). */
(() => {
const D = document, root = D.documentElement, AR = root.lang === 'ar';
const L = (typeof I18N !== 'undefined' && I18N[AR ? 'ar' : 'en']) || {}, voices = L.voices || [], contact = D.getElementById('contact');
if (!contact || !voices.length) return;
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const placeholder = voices.every((v) => /placeholder|مؤقت/i.test(v.join(' ')));
const preview = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) || /[?&]voices\b/.test(location.search);
if (placeholder && !preview) return;

const sec = D.createElement('section'); sec.className = 'voices'; sec.id = 'voices'; sec.setAttribute('aria-labelledby', 'h-voices');
const words = String(L.vH || 'Kind words').replace(/<[^>]+>/g, '').trim().split(/\s+/);
sec.innerHTML = `<div class="vo-grid">
  <div class="vo-l"><h2 class="c-head vo-h" id="h-voices">${words.map((w, i) => `<span class="w" style="--i:${i}">${esc(w)}</span>`).join(' ')}</h2></div>
  <ol class="vo-list">${voices.map(([q, n, r], i) => `<li class="vo-n" style="--i:${i}"><blockquote><p>${esc(q)}</p></blockquote><footer><b>${esc(n)}</b><span>${esc(r)}</span></footer></li>`).join('')}</ol>
</div>`;
contact.before(sec);

/* the heading and the notes rise when they come into view */
const io = new IntersectionObserver((en) => en.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -18% 0px' });
io.observe(sec.querySelector('.vo-h')); sec.querySelectorAll('.vo-n').forEach((n) => io.observe(n));
})();
