/* Loads the Atmosphere sky renderer (vendor/atmosphere, MIT) as a module and hands it to sky.js, which runs as a plain script.
   v7: it waits until the page has loaded and the browser is idle, so the headline and the work paint first; sky.js draws its own
   gradient sky until then and switches over on 'katmo'. */
const go = () => import('./vendor/atmosphere/atmosphere.js').then(({ Atmosphere }) => {
  window.KAtmosphere = Atmosphere; document.dispatchEvent(new CustomEvent('katmo')); }, () => {});
const idle = () => ('requestIdleCallback' in window ? requestIdleCallback(go, { timeout: 2500 }) : setTimeout(go, 1200));
if (document.readyState === 'complete') idle(); else addEventListener('load', idle, { once: true });
