/* Blog post page: the table of contents in the sidebar highlights the section being read, and slides to it when clicked. */
(() => { const links = [...document.querySelectorAll('.toc a')]; if (!links.length) return;
  const heads = links.map(a => document.getElementById(a.hash.slice(1))).filter(Boolean);
  function mark() { let cur = 0; heads.forEach((h, i) => { if (h.getBoundingClientRect().top < innerHeight * .35) cur = i; });
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 4) cur = heads.length - 1;
    links.forEach((a, i) => a.classList.toggle('on', i === cur)); }
  addEventListener('scroll', mark, { passive: true }); addEventListener('resize', mark); mark();
  links.forEach(a => a.addEventListener('click', e => { const h = document.getElementById(a.hash.slice(1)); if (!h) return; e.preventDefault();
    h.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' }); history.replaceState(null, '', a.hash); })); })();
