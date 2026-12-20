/* About: "Where I fit". A switch flips one card between the signs that I am a strong fit and the signs that I am probably not;
   each line draws its tick or cross as it comes in. The words are my own, kept here in English and Arabic. */
(() => {
const box = document.getElementById('fit'); if (!box) return;
const AR = () => document.documentElement.dir === 'rtl', L = () => (AR() ? 1 : 0);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const W = {
  h: ['Where I fit', 'أين أكون الأنسب'],
  sub: ['Before we talk: a quick test of whether I am the designer you need. Flip the switch.', 'قبل أن نتحدث: اختبار سريع لمعرفة إن كنت المصمم الذي تحتاجه. اقلب المفتاح.'],
  yes: ['Strong fit', 'مناسب جدًا'], no: ['Probably not', 'غالبًا لا'],
  yesK: ["I'm likely a strong fit when", 'غالبًا أكون مناسبًا جدًا حين'], noK: ['I am probably not the right fit when', 'غالبًا لا أكون الأنسب حين'],
  n: [(n) => `${n} signs`, (n) => `${n} علامات`] };
const YES = [
  ['the product is real but still structurally unsettled;', 'يكون المنتج حقيقيًا لكن بنيته لم تستقر بعد؛'],
  ['founder-led design is beginning to break down;', 'يبدأ التصميم الذي يقوده المؤسسون بالتعثّر؛'],
  ['complex workflows need to become coherent and understandable;', 'تحتاج مسارات العمل المعقدة أن تصبح متماسكة ومفهومة؛'],
  ['the company needs one senior designer who can work across product, systems, brand, and implementation;', 'تحتاج الشركة مصممًا أول واحدًا يعمل عبر المنتج والأنظمة والهوية والتنفيذ؛'],
  ['the designer will work directly with founders and engineers rather than inside an established design department;', 'سيعمل المصمم مباشرة مع المؤسسين والمهندسين، لا داخل قسم تصميم قائم؛'],
  ['ambiguity, incomplete information, and direct ownership are part of the job.', 'يكون الغموض والمعلومات الناقصة والمسؤولية المباشرة جزءًا من العمل.']];
const NO = [
  ['the role depends on prior experience designing at enormous scale;', 'يعتمد الدور على خبرة سابقة في التصميم على نطاق هائل؛'],
  ['the primary need is managing an established design organization;', 'تكون الحاجة الأساسية إدارة فريق تصميم قائم؛'],
  ['success requires extensive experience navigating a large, mature product company;', 'يتطلب النجاح خبرة طويلة في شركة منتجات كبيرة وناضجة؛'],
  ['the company wants a highly specialized visual, growth, or production designer;', 'تريد الشركة مصممًا متخصصًا جدًا في الجانب البصري أو النمو أو الإنتاج؛'],
  ['a conventional institutional track record is an essential hiring requirement.', 'يكون السجل المؤسسي التقليدي شرطًا أساسيًا للتوظيف.']];
const tick = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 10.5l3.2 3.2L15 6.8"/></svg>';
const cross = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6.5 6.5l7 7M13.5 6.5l-7 7"/></svg>';
let side = 'yes';
function render() { const l = L(), w = (k) => W[k][l];
  box.innerHTML = `<h3 class="lab" id="fitH">${esc(w('h'))}</h3><p class="lf-sub">${esc(w('sub'))}</p>
    <div class="fit" data-side="${side}">
      <div class="fit-sw" role="group" aria-label="${esc(w('h'))}"><i class="fit-th" aria-hidden="true"></i>
        <button type="button" data-s="yes" aria-pressed="${side === 'yes'}"><b>${tick}</b>${esc(w('yes'))}</button>
        <button type="button" data-s="no" aria-pressed="${side === 'no'}"><b>${cross}</b>${esc(w('no'))}</button></div>
      <div class="fit-card" aria-live="polite"><div class="fit-hd"><p>${esc(w(side === 'yes' ? 'yesK' : 'noK'))}</p><span dir="auto">${esc(W.n[l]((side === 'yes' ? YES : NO).length))}</span></div>
        <ol class="fit-l">${(side === 'yes' ? YES : NO).map((x, i) => `<li style="--i:${i}"><b class="fit-m">${side === 'yes' ? tick : cross}</b><span>${esc(x[l])}</span></li>`).join('')}</ol></div></div>`;
  box.querySelectorAll('.fit-sw button').forEach((b) => b.addEventListener('click', () => { if (b.dataset.s === side) return; side = b.dataset.s; render(); play(); })); }
/* the lines come in one by one, each drawing its mark */
function play() { const c = box.querySelector('.fit'); if (!c || calm) return; c.classList.remove('fit-in'); void c.offsetWidth; c.classList.add('fit-in'); }
render();
new IntersectionObserver((en, ob) => { if (en[0].isIntersecting) { play(); ob.disconnect(); } }, { threshold: .35 }).observe(box);
document.addEventListener('langchange', render);
})();
