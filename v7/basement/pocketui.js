// Pocket UI: the arrow pad, the terminal windows each station opens, a taskbar
// for minimised windows and a one-time tour. Drives window.Pocket.
window.PocketUI = (function () {
  const UI = { open: null };
  const D = window.DATA, PK = window.Pocket;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  let desk, bar, dialEl, cap, tour, z = 10, wins = {};
  const wide = () => innerWidth > 760;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------- windows ---------------- */
  function win(id, title, body, o = {}) {
    if (wins[id]) { restore(id); front(wins[id]); return wins[id]; }
    const w = document.createElement("div");
    w.className = "pk-win" + (o.cls ? " " + o.cls : "");
    w.dataset.id = id;
    w.setAttribute("role", "dialog");
    w.setAttribute("aria-label", title);
    w.innerHTML =
      `<div class="pk-tb"><span class="pk-ic" aria-hidden="true"></span><b>${esc(title)}</b>` +
      `<span class="pk-btns"><button type="button" data-a="min" aria-label="Minimise">_</button>` +
      `<button type="button" data-a="max" aria-label="Maximise">□</button>` +
      `<button type="button" data-a="x" aria-label="Close">×</button></span></div>` +
      (o.menu === false ? "" : `<div class="pk-menu" aria-hidden="true"><span>File</span><span>Edit</span><span>View</span><span>Help</span></div>`) +
      `<div class="pk-body">${body}</div>` +
      `<div class="pk-status"><span class="pk-st">${esc(o.status || "Ready")}</span><span>${esc(o.right || "Dessau, DE")}</span></div>`;
    if (o.w) w.style.width = `min(${o.w}px, 94vw)`;
    // cascade windows on wide screens
    if (wide()) {
      const n = Object.keys(wins).length;
      const ww = Math.min(o.w || 520, innerWidth * 0.94);
      w.style.left = Math.max(12, (innerWidth - ww) / 2 + (n % 4) * 26 - 30) + "px";
      const tp = 130 + (n % 4) * 24; w.style.top = tp + "px"; w.style.maxHeight = (innerHeight - tp - 24) + "px";
    }
    desk.appendChild(w);
    wins[id] = w;
    front(w);
    w.addEventListener("pointerdown", () => front(w));
    $(".pk-btns", w).addEventListener("click", (e) => {
      const a = e.target.closest("button")?.dataset.a;
      if (a === "x") close(id);
      if (a === "min") minimise(id, title);
      if (a === "max") w.classList.toggle("max");
    });
    dragBar(w);
    sync();
    return w;
  }
  function front(w) { w.style.zIndex = ++z; document.querySelectorAll(".pk-win.pk-front").forEach((x) => x.classList.remove("pk-front")); w.classList.add("pk-front"); }
  function close(id) {
    const w = wins[id]; if (!w) return;
    delete wins[id];
    const chip = bar.querySelector(`[data-id="${id}"]`); if (chip) chip.remove();
    if (reduce) w.remove(); else { w.classList.add("bye"); setTimeout(() => w.remove(), 260); }
    sync();
  }
  function minimise(id, title) {
    const w = wins[id]; if (!w) return;
    w.classList.add("min");
    if (!bar.querySelector(`[data-id="${id}"]`)) {
      const b = document.createElement("button");
      b.type = "button"; b.dataset.id = id; b.textContent = title;
      b.addEventListener("click", () => restore(id));
      bar.appendChild(b);
    }
    sync();
  }
  function restore(id) {
    const w = wins[id]; if (!w) return;
    w.classList.remove("min");
    const chip = bar.querySelector(`[data-id="${id}"]`); if (chip) chip.remove();
    front(w); sync();
  }
  function topId() {
    let best = null, bz = -1;
    for (const id in wins) { const w = wins[id]; if (w.classList.contains("min")) continue; const zz = +w.style.zIndex; if (zz > bz) { bz = zz; best = id; } }
    return best;
  }
  // while a window is open the room is "behind" it: only the back button stays live
  function sync() {
    const w = !!topId();
    dialEl.classList.toggle("win", w);
    dialEl.querySelectorAll(".pk-d").forEach((b) => (b.disabled = w ? b.dataset.d !== "d" : b.dataset.d === "d"));
    bar.hidden = !bar.children.length;
  }
  function dragBar(w) {
    const tb = $(".pk-tb", w);
    let sx, sy, ox, oy, on = false;
    tb.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button") || !wide() || w.classList.contains("max")) return;
      on = true; sx = e.clientX; sy = e.clientY; ox = w.offsetLeft; oy = w.offsetTop; tb.setPointerCapture(e.pointerId);
    });
    tb.addEventListener("pointermove", (e) => {
      if (!on) return;
      w.style.left = Math.min(innerWidth - 80, Math.max(-w.offsetWidth + 120, ox + e.clientX - sx)) + "px";
      w.style.top = Math.min(innerHeight - 40, Math.max(48, oy + e.clientY - sy)) + "px";
    });
    tb.addEventListener("pointerup", () => { on = false; });
    tb.addEventListener("dblclick", (e) => { if (!e.target.closest("button")) w.classList.toggle("max"); });
  }

  /* ---------------- station windows ---------------- */
  const idx = (t) => D.projects.findIndex((p) => p.t === t);
  const thumb = (p) => p.img ? `<img src="img/${esc(p.img)}" alt="" loading="lazy">` : `<span class="pk-noimg">${esc(p.t.slice(0, 2))}</span>`;

  function hello() {
    win("hello", "hello.exe",
      `<div class="pk-hello"><img src="img/portrait.webp" alt="Portrait of Eslam El-Shamy">
        <div><b>Hi, I'm Eslam</b><span>Architect, designer and researcher</span><span>Let's design something.</span>
        <a class="pk-btn" href="mailto:info@eslamshamy.com">Write to me ›</a></div></div>`,
      { w: 420, cls: "pk-small", status: "1 new message", right: "Dessau, DE" });
  }

  function about() {
    const ps = [...document.querySelectorAll("#about .rail p")].map((p) => `<p>${p.innerHTML}</p>`).join("");
    const facts = [...document.querySelectorAll("#about .facts > div")].map((d) =>
      `<div><dt>${d.querySelector("dt").innerHTML}</dt><dd>${d.querySelector("dd").innerHTML}</dd></div>`).join("");
    win("about", "about_me.txt",
      `<div class="pk-about"><figure><img src="img/portrait.webp" alt="Portrait of Eslam El-Shamy"><figcaption>fig. 01 · Dessau</figcaption></figure>
        <div class="pk-prose">${ps}<dl class="pk-facts">${facts}</dl>
        <h4>Toolkit</h4><ul class="pk-chips">${D.toolkit.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></div></div>`,
      { w: 720, status: "about_me.txt · read only", right: "51.84°N 12.24°E" });
  }

  // a tiny file explorer: folders -> project tiles -> project viewer
  function explorer(id, title, root, folders) {
    const w = win(id, title, `<div class="pk-nav"><button type="button" data-n="back" aria-label="Back">‹</button>
        <button type="button" data-n="fwd" aria-label="Forward">›</button><button type="button" data-n="up" aria-label="Up one level">↑</button>
        <span class="pk-addr"></span></div><div class="pk-pane"></div>`, { w: 640, status: "" });
    if (w._ex) return;
    const pane = $(".pk-pane", w), addr = $(".pk-addr", w), stt = $(".pk-st", w);
    const hist = [], fwd = [];
    let cur = null;
    const go = (loc, push = true) => { if (push && cur) { hist.push(cur); fwd.length = 0; } cur = loc; draw(); };
    function draw() {
      const L = cur;
      if (L.kind === "root") {
        addr.textContent = root;
        pane.className = "pk-pane grid";
        pane.innerHTML = folders.map((f, i) => `<button type="button" class="pk-file" data-f="${i}"><span class="pk-folder"></span><b>${esc(f.name)}/</b><i>${f.items.length} items</i></button>`).join("");
        stt.textContent = `${folders.length} folders`;
      } else if (L.kind === "folder") {
        const f = folders[L.f];
        addr.textContent = root + f.name + "\\";
        pane.className = "pk-pane grid";
        pane.innerHTML = f.items.map((pi) => { const p = D.projects[pi]; return `<button type="button" class="pk-file" data-p="${pi}"><span class="pk-th">${thumb(p)}</span><b>${esc(p.t)}</b><i>${esc(p.y)}</i></button>`; }).join("");
        stt.textContent = `${f.items.length} items`;
      } else {
        const f = folders[L.f], p = D.projects[L.p], ims = p.imgs.length ? p.imgs : [];
        const k = L.k || 0;
        addr.textContent = root + f.name + "\\" + p.t;
        pane.className = "pk-pane show";
        pane.innerHTML = `<div class="pk-stage">${ims.length ? `<img src="img/${esc(ims[k])}" alt="${esc(p.t)}, image ${k + 1}">` : `<span class="pk-noimg big">${esc(p.t)}</span>`}
            ${ims.length > 1 ? `<button type="button" class="pk-arw l" data-k="${(k + ims.length - 1) % ims.length}" aria-label="Previous image">‹</button><button type="button" class="pk-arw r" data-k="${(k + 1) % ims.length}" aria-label="Next image">›</button>` : ""}</div>
          <div class="pk-strip">${ims.map((s, j) => `<button type="button" data-k="${j}" class="${j === k ? "on" : ""}" aria-label="Image ${j + 1}"><img src="img/${esc(s)}" alt=""></button>`).join("")}</div>
          <div class="pk-cap2"><span>${esc(p.y)}</span><h3>${esc(p.t)}</h3><p>${esc(p.d)}</p><button type="button" class="pk-btn" data-open="${L.p}">Open full project ›</button></div>`;
        stt.textContent = ims.length ? `image ${k + 1} of ${ims.length}` : "no images yet";
      }
      $("[data-n=back]", w).disabled = !hist.length;
      $("[data-n=fwd]", w).disabled = !fwd.length;
      $("[data-n=up]", w).disabled = L.kind === "root";
    }
    pane.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.f != null) go({ kind: "folder", f: +b.dataset.f });
      else if (b.dataset.p != null) go({ kind: "proj", f: cur.f, p: +b.dataset.p, k: 0 });
      else if (b.dataset.k != null) { cur = { ...cur, k: +b.dataset.k }; draw(); }
    });
    $(".pk-nav", w).addEventListener("click", (e) => {
      const n = e.target.closest("button")?.dataset.n;
      if (n === "back" && hist.length) { fwd.push(cur); cur = hist.pop(); draw(); }
      if (n === "fwd" && fwd.length) { hist.push(cur); cur = fwd.pop(); draw(); }
      if (n === "up") go(cur.kind === "proj" ? { kind: "folder", f: cur.f } : { kind: "root" });
    });
    w._ex = true;
    go(folders.length === 1 ? { kind: "folder", f: 0 } : { kind: "root" }, false);
  }

  function works() {
    const cats = ["Architecture", "Installations", "Multimedia", "Graphic Design", "Research"];
    const folders = cats.map((c) => ({ name: c, items: D.projects.map((p, i) => (p.cats.includes(c) ? i : -1)).filter((i) => i >= 0) }))
      .filter((f) => f.items.length);
    explorer("works", "C:\\works", "C:\\works\\", folders);
  }
  function fab() {
    const items = ["Biomorphic Shell", "Parametric Pottery", "EONS"].map(idx).filter((i) => i >= 0);
    explorer("fab", "C:\\fab_lab", "C:\\fab_lab\\", [{ name: "printed", items }]);
  }

  function research() {
    const im = idx("Explore Imet");
    win("research", "research.log",
      `<div class="pk-log">${D.research.map((r, i) => `<div class="pk-ln"><span>[${String(i + 1).padStart(2, "0")}]</span><div><i>${esc(r.k)}</i><b>${esc(r.t)}</b><p>${esc(r.d)}</p></div></div>`).join("")}
        <p class="pk-cur">&gt; <span>_</span></p>
        ${im >= 0 ? `<button type="button" class="pk-btn" data-open="${im}">See it built: Explore Imet ›</button>` : ""}</div>`,
      { w: 560, status: `${D.research.length} entries`, right: "LOCAI" });
  }

  function contact() {
    win("contact", "contact.html",
      `<div class="pk-addrbar"><span>Address</span><span class="pk-addr">file:///C:/me/contact.html</span><button type="button" tabindex="-1">Go</button></div>
       <div class="pk-ct"><div class="pk-ct-h"><span>Let's design</span><span>something.</span></div>
        <ul><li><span>@</span><a href="mailto:info@eslamshamy.com">info@eslamshamy.com</a></li>
        <li><span>in</span><a href="https://linkedin.com/in/eslamshamy" target="_blank" rel="noopener">linkedin.com/in/eslamshamy ↗</a></li>
        <li><span>◎</span>Dessau, Germany</li></ul></div>`,
      { w: 520, menu: true, status: "Done", right: "My Computer" });
  }

  function arcade() {
    win("arcade", "insert_coin.exe",
      `<div class="pk-coin"><b>CRIT NIGHT</b><p>A small arcade game, built into this site.</p><a class="pk-btn" href="#arcade">Press start ›</a></div>`,
      { w: 380, cls: "pk-small", status: "1 credit", right: "Arcade" });
  }

  // the television switches on by itself: walk up to it, then the picture opens
  function tv() { setTimeout(() => { location.hash = "#race"; }, reduce ? 0 : 420); }

  const OPEN = { about, works, research, fab, contact, arcade, tv };
  UI.openStation = (i) => { if (i !== PK.station()) PK.go(i); if (PK.zoom) PK.zoom(); OPEN[PK.STATIONS[i].id](); };

  /* ---------------- arrow pad ---------------- */
  // left/right walk the room, up opens the station you face, down closes the top window
  const ACT = {
    l: () => PK.step(-1),
    r: () => PK.step(1),
    u: () => UI.openStation(PK.station()),
    d: () => { const t = topId(); if (t) close(t); },
  };
  function press(d) {
    const b = $(`.pk-d.${d}`, dialEl);
    if (b.disabled) return;
    b.classList.remove("hit"); void b.offsetWidth; b.classList.add("hit");
    ACT[d]();
  }
  function pad() {
    dialEl.querySelectorAll(".pk-d").forEach((b) => {
      // act on press, like a real button, not on release
      b.addEventListener("pointerdown", (e) => { e.preventDefault(); b.classList.add("down"); press(b.dataset.d); });
      const up = () => b.classList.remove("down");
      b.addEventListener("pointerup", up); b.addEventListener("pointerleave", up); b.addEventListener("pointercancel", up);
      b.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); press(b.dataset.d); } });
    });
    cap.addEventListener("click", () => UI.openStation(PK.station()));
  }
  function caption(i) {
    const s = PK.STATIONS[i];
    cap.innerHTML = `<span>${String(i + 1).padStart(2, "0")}</span>${esc(s.name)}<i>open ›</i>`;
    cap.classList.remove("blip"); void cap.offsetWidth; cap.classList.add("blip");
  }

  /* ---------------- tour ---------------- */
  function showTour() {
    if (localStorage.getItem("pk-onboarded")) return;
    tour.hidden = false;
    const done = () => { tour.hidden = true; localStorage.setItem("pk-onboarded", "1"); removeEventListener("pointerdown", done, true); };
    setTimeout(() => addEventListener("pointerdown", done, true), 300);
  }

  /* ---------------- api ---------------- */
  UI.init = function (root) {
    desk = $("#pkDesk", root); bar = $("#pkBar", root); dialEl = $("#pkDial", root);
    cap = $("#pkCap", root); tour = $("#pkTour", root);
    PK.onStation = caption;
    PK.onPick = (i) => UI.openStation(i);
    desk.addEventListener("click", (e) => { const o = e.target.closest("[data-open]"); if (o && UI.open) UI.open(+o.dataset.open); });
    pad();
    caption(PK.station());
    sync();
  };
  let greeted = false;
  UI.enter = function () {
    if (!greeted) { greeted = true; setTimeout(hello, 700); }
    showTour();
  };
  UI.key = function (k) {
    if (k === "Escape" || (k === "ArrowDown" && topId())) { if (topId()) { press("d"); return true; } return false; }
    if (topId()) return false;
    if (k === "ArrowRight") { press("r"); return true; }
    if (k === "ArrowLeft") { press("l"); return true; }
    if (k === "ArrowUp" || k === "Enter") { press("u"); return true; }
    return false;
  };
  UI.closeAll = () => Object.keys(wins).forEach(close);
  return UI;
})();
