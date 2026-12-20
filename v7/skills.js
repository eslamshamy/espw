/* About: "Skills & Specializations", six tiles. Each has a small line drawing that draws itself as the tile comes in and again on hover. */
(() => {
const box = document.getElementById('skills'); if (!box) return;
const AR = document.documentElement.dir === 'rtl' || document.documentElement.lang === 'ar', L = () => (document.documentElement.lang === 'ar' ? 1 : 0);
const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const H = ['Skills & Specializations', 'المهارات والتخصصات'];
const S = [
  [['Brand Design', 'تصميم الهوية البصرية'], '<circle cx="9" cy="9" r="5"/><path d="M13.5 7.5 20 19H7z"/>'],
  [['Product Design', 'تصميم المنتجات'], '<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M10 18.5h4M9 7h6M9 10.5h4"/>'],
  [['Brand Strategy', 'استراتيجية العلامة التجارية'], '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/><path d="M12 12 19.5 4.5M16 4h3.5V7.5"/>'],
  [['Marketing', 'التسويق'], '<path d="M3.5 10v4h3l8 4.5v-13L6.5 10z"/><path d="M18 9.5a4 4 0 0 1 0 5M6.5 14l1.2 5.5h2.6L9.4 15"/>'],
  [['Web Design', 'تصميم المواقع'], '<rect x="2.5" y="4.5" width="19" height="15" rx="2.5"/><path d="M2.5 9h19M6 6.8h.01M8.8 6.8h.01M7 13.5h6M7 16h9"/>'],
  [['Design Systems', 'أنظمة التصميم'], '<rect x="3.5" y="3.5" width="7.5" height="7.5" rx="1.5"/><rect x="13" y="3.5" width="7.5" height="7.5" rx="3.75"/><rect x="3.5" y="13" width="7.5" height="7.5" rx="3.75"/><path d="m16.7 13 3.8 7.5h-7.6z"/>']];
function render() { const l = L();
  box.innerHTML = `<h3 class="lab" id="skH">${esc(H[l])}</h3>
    <ul class="sk" role="list">${S.map((s, i) => `<li class="sk-i" style="--i:${i}" tabindex="0"><svg viewBox="0 0 24 24" aria-hidden="true">${s[1].replace(/<(\w+) /g, '<$1 pathLength="1" ')}</svg><span class="sk-n" dir="ltr">${String(i + 1).padStart(2, '0')}</span><b dir="auto">${esc(s[0][l])}</b></li>`).join('')}</ul>`;
  const ul = box.querySelector('.sk'); if (CALM) return ul.classList.add('in');
  new IntersectionObserver((en, ob) => { if (en[0].isIntersecting) { ul.classList.add('in'); ob.disconnect(); } }, { threshold: .25 }).observe(ul); }
render(); document.addEventListener('langchange', render);
})();
