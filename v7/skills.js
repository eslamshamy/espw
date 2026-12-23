/* About: "Skills & Specializations": six names, nothing else. */
(() => {
const box = document.getElementById('skills'); if (!box) return;
const L = () => (document.documentElement.lang === 'ar' ? 1 : 0);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const H = ['Skills & Specializations', 'المهارات والتخصصات'];
const S = [['Brand Design', 'تصميم الهوية البصرية'], ['Product Design', 'تصميم المنتجات'], ['Brand Strategy', 'استراتيجية العلامة التجارية'], ['Marketing', 'التسويق'], ['Web Design', 'تصميم المواقع'], ['Design Systems', 'أنظمة التصميم']];
function render() { const l = L(); box.innerHTML = `<h3 class="lab" id="skH">${esc(H[l])}</h3><ul class="sk" role="list">${S.map((s) => `<li dir="auto">${esc(s[l])}</li>`).join('')}</ul>`; }
render(); document.addEventListener('langchange', render);
})();
