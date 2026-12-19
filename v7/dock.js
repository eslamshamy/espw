/* v4: a small version of the home page's glass bar on the inner pages (about, work, case studies): the name, the same four pills,
   then search and the language switch, moved in from the old top bar (which is hidden), so every page has one bar.
   Links are relative, so pages with a <base> (the /ar/ twins, the case studies) resolve them from the site root. */
(() => {
  if (document.querySelector('.dock')) return;
  const root = document.documentElement, b = document.body;
  const here = b.classList.contains('ab') ? 'about' : b.classList.contains('pp') ? 'work' : '';
  const L = { en: { name: 'Eslam ElShamy', home: 'Home', work: 'Work', about: 'About', contact: 'Contact' }, ar: { name: 'إسلام الشامي', home: 'الرئيسية', work: 'الأعمال', about: 'نبذة', contact: 'تواصل' } };
  const nav = document.createElement('nav'); nav.className = 'dock cr-dock'; nav.setAttribute('aria-label', 'Main');
  const name = document.createElement('a'), pills = document.createElement('span'), tools = document.createElement('span');
  name.className = 'cd-name'; pills.className = 'cd-pills'; tools.className = 'cd-tools';
  nav.append(name, pills, tools);
  const paint = () => {
    const ar = root.lang === 'ar', p = ar ? 'ar/' : '', t = L[ar ? 'ar' : 'en'], cur = (k) => (here === k ? ' aria-current="page"' : '');
    name.href = p || './'; name.textContent = t.name;
    pills.innerHTML = `<a href="${p || './'}">${t.home}</a>`
      + `<a href="${p}about.html"${cur('about')}>${t.about}</a>`
      + `<a href="${p}work.html"${cur('work')}>${t.work}</a>`
      + `<a href="${p || './'}#contact">${t.contact}</a>`;
  };
  /* the buttons keep their own listeners (search.js, main.js / case.js), they only change place */
  const adopt = () => ['search', 'lang'].forEach((id) => { const el = document.getElementById(id); if (el && el.parentNode !== tools) tools.appendChild(el); });
  paint(); adopt(); b.appendChild(nav);
  addEventListener('DOMContentLoaded', adopt); addEventListener('load', adopt);
  new MutationObserver(paint).observe(root, { attributes: true, attributeFilter: ['lang'] });
})();
