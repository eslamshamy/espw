/* Optional interface sound, kept quiet and tasteful: soft taps, a paper-like swish, a gentle swell for the universe change.
   Off until the visitor turns it on with the ♪ button; the choice is remembered. */
(() => { let on = false, ac = null, out = null, nz = null; try { on = localStorage.getItem('snd') === '1'; } catch (e) {}
  const start = () => { if (ac) { if (ac.state === 'suspended') ac.resume(); return true; } const C = window.AudioContext || window.webkitAudioContext; if (!C) return false;
    ac = new C(); const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 5200; const cp = ac.createDynamicsCompressor(); cp.threshold.value = -24; cp.ratio.value = 3;
    const g = ac.createGain(); g.gain.value = .8; lp.connect(cp); cp.connect(g); g.connect(ac.destination); out = lp;
    nz = ac.createBuffer(1, ac.sampleRate * .6, ac.sampleRate); const d = nz.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return true; };
  const env = (g, t, a, d, v) => { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); };
  const tone = (f, a, d, v, delay = 0, f2) => { if (!on || !start()) return; const t = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + a + d);
    env(g, t, a, d, v); o.connect(g); g.connect(out); o.start(t); o.stop(t + a + d + .05); };
  const air = (a, d, v, f0, f1, q = 1, delay = 0) => { if (!on || !start()) return; const t = ac.currentTime + delay, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = nz; f.type = 'bandpass'; f.Q.value = q;
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + a + d); env(g, t, a, d, v); s.connect(f); f.connect(g); g.connect(out); s.start(t); s.stop(t + a + d + .05); };
  const API = window.SND = {
    click: () => { tone(620, .004, .07, .05); tone(930, .004, .05, .018); },                  /* a soft, round tap */
    flip: () => air(.012, .13, .06, 2200, 800, .9),                                           /* a page turning */
    glitch: () => { air(.03, .34, .045, 3000, 420, .8); [1700, 2300, 1300].forEach((f, i) => tone(f, .002, .018, .012, .05 + i * .07)); tone(330, .05, .45, .028, .12, 262); }  /* a quick shimmer, then a low settle */
  };
  const btns = []; const ar = () => document.documentElement.lang === 'ar';
  const paint = () => btns.forEach(b => { b.classList.toggle('on', on); b.setAttribute('aria-pressed', on);
    if (b.id === 'sndM') b.textContent = '♪ ' + (ar() ? (on ? 'الصوت: يعمل' : 'الصوت: مغلق') : (on ? 'Sound: on' : 'Sound: off'));
    b.setAttribute('aria-label', on ? 'Sound on' : 'Sound off'); b.title = on ? 'Sound on' : 'Sound off'; });
  const toggle = () => { on = !on; try { localStorage.setItem('snd', on ? '1' : '0'); } catch (e) {} paint(); if (on) API.click(); };
  const mk = id => { const b = document.createElement('button'); b.id = id; b.type = 'button'; b.className = 'mono'; b.addEventListener('click', toggle); btns.push(b); return b; };
  const host = document.querySelector('.nav-r'); if (host) { const b = mk('snd'); b.textContent = '♪'; host.insertBefore(b, host.firstChild); }
  const mf = document.querySelector('#menu .menu-foot'); if (mf) mf.appendChild(mk('sndM'));
  paint(); document.addEventListener('langchange', paint); new MutationObserver(paint).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  document.addEventListener('click', e => { if (e.target.closest('.vnav a, .chipf, .roles-sw button, .bk, .pre-o, .btn, #dPrev, #dNext, .pc-tags button')) API.click(); }, true);
})();
