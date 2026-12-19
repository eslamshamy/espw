// Playground: an isometric studio drawn in Canvas 2D. Five stations, one per
// field of work. Hover a station to light it, click to fly in and open its panel.
window.Playground = (function () {
  const PG = { active: false, onOpen: null, scramble: null, glitch: null };
  const ACC = window.ACCENT;
  let cv, ctx, W = 0, H = 0, dpr = 1, raf = 0, t0 = performance.now();
  const cam = { yaw: 0.74, tyaw: 0.74, pitch: 0.62, z: 1, tz: 1, fx: 0, fz: 0.4, tfx: 0, tfz: 0.4, ox: 0.5, tox: 0.5, oy: 0.6, toy: 0.6 };
  const ptr = { x: -1, y: -1, down: false, sx: 0, syaw: 0, moved: 0 };
  let hover = -1, focus = -1, item = 0, labels = [];
  let cs, sn, sp, cp, S;

  // station geometry: centre, label offset (screen px), preferred yaw when focused
  const GEO = {
    holo:    { x: 0,    z: 0.6,  top: 4.2, lx: 40,   ly: -120, yaw: 0.74 },
    table:   { x: -4.6, z: -3.4, top: 3.0, lx: -200, ly: -105, yaw: 0.55 },
    dome:    { x: -5.4, z: 3.0,  top: 2.8, lx: -250, ly: 30,   yaw: 0.95 },
    printer: { x: 5.0,  z: -3.6, top: 3.8, lx: 40,   ly: -120, yaw: 0.6 },
    screens: { x: 5.2,  z: 3.0,  top: 3.6, lx: 50,   ly: -60,  yaw: 0.9 },
  };
  let stations = [];

  const imgs = {};
  function img(src) {
    if (!src) return null;
    if (!imgs[src]) { imgs[src] = new Image(); imgs[src].src = "img/" + src; }
    const im = imgs[src];
    return im.complete && im.naturalWidth ? im : null;
  }

  /* ---------------- projection ---------------- */
  function setup() {
    cs = Math.cos(cam.yaw); sn = Math.sin(cam.yaw); sp = Math.sin(cam.pitch); cp = Math.cos(cam.pitch);
    S = Math.min(W * (W < 820 ? 1.3 : 0.95), H * 1.3) / 33 * cam.z;
  }
  function P(x, y, z) {
    x -= cam.fx; z -= cam.fz;
    const rx = x * cs - z * sn, rz = x * sn + z * cs;
    return [W * cam.ox + rx * S, H * cam.oy + (rz * sp - y * cp) * S];
  }
  const depth = (x, y, z) => ((x - cam.fx) * sn + (z - cam.fz) * cs) * cp + y * sp * 0.3;

  let bb = null; // bounding box of the station being drawn
  function poly(pts) {
    ctx.beginPath();
    pts.forEach((p, i) => {
      i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]);
      if (bb) { bb[0] = Math.min(bb[0], p[0]); bb[1] = Math.min(bb[1], p[1]); bb[2] = Math.max(bb[2], p[0]); bb[3] = Math.max(bb[3], p[1]); }
    });
    ctx.closePath();
  }
  const shade = (l, k, a = 1) => { const v = BM.light ? 255 - Math.round((255 - l) * 0.18 * k) - 14 : Math.round(l * k); return `rgba(${v},${v},${v + 3},${a})`; };

  // a box: faces that point at the camera, top always
  function box(b, lit) {
    const { x0, x1, y0, y1, z0, z1 } = b, l = b.c || 40;
    const faces = [];
    if (sn > 0) faces.push([[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0], 0.58]);
    else faces.push([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], 0.58]);
    if (cs > 0) faces.push([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], 0.78]);
    else faces.push([[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], 0.78]);
    faces.push([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1], 1]);
    for (const f of faces) {
      poly(f.slice(0, 4).map((q) => P(q[0], q[1], q[2])));
      ctx.fillStyle = b.fill || shade(l, f[4], b.a == null ? 1 : b.a);
      ctx.fill();
      ctx.strokeStyle = lit ? `rgba(${ACC},.85)` : `rgba(${BM.ink},${b.e == null ? 0.26 : b.e})`;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }
  const B = (x0, x1, y0, y1, z0, z1, c, extra) => Object.assign({ x0, x1, y0, y1, z0, z1, c }, extra || {});
  const dsort = (list) => list.sort((a, b) => depth((a.x0 + a.x1) / 2, (a.y0 + a.y1) / 2, (a.z0 + a.z1) / 2) - depth((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, (b.z0 + b.z1) / 2));

  // image mapped onto a parallelogram (p0 top-left, p1 top-right, p3 bottom-left)
  function face(im, p0, p1, p3, alpha) {
    if (!im) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.setTransform((p1[0] - p0[0]) * dpr, (p1[1] - p0[1]) * dpr, (p3[0] - p0[0]) * dpr, (p3[1] - p0[1]) * dpr, p0[0] * dpr, p0[1] * dpr);
    ctx.beginPath(); ctx.rect(0, 0, 1, 1); ctx.clip();
    const r = im.naturalWidth / im.naturalHeight, fr = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) / Math.max(1, Math.hypot(p3[0] - p0[0], p3[1] - p0[1]));
    let w = 1, h = 1;
    if (r > fr) w = r / fr; else h = fr / r;
    ctx.drawImage(im, (1 - w) / 2, (1 - h) / 2, w, h);
    ctx.fillStyle = BM.light ? "rgba(0,0,0,.06)" : "rgba(0,0,0,.25)";
    for (let y = 0; y < 1; y += 0.04) ctx.fillRect(0, y, 1, 0.016);
    ctx.restore();
  }

  /* ---------------- the room ---------------- */
  function room(t) {
    // floor
    box(B(-9, 9, -0.35, 0, -6, 6, 22, { e: 0.18 }), false);
    ctx.strokeStyle = `rgba(${BM.ink},.06)`; ctx.lineWidth = 1;
    for (let x = -9; x <= 9; x += 1.5) { const a = P(x, 0, -6), b = P(x, 0, 6); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    for (let z = -6; z <= 6; z += 1.5) { const a = P(-9, 0, z), b = P(9, 0, z); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    // walls
    box(B(-9, 9, 0, 6.5, -6.4, -6, 30, { e: 0.16 }), false);
    box(B(-9.4, -9, 0, 6.5, -6.4, 6, 26, { e: 0.16 }), false);
    // posters on the back wall
    const posters = [["cover-sakhir-oasis-800.webp", -6.6, -3.4], ["imet-2-800.webp", 1.6, 5.2]];
    for (const [src, a, b] of posters) {
      const p0 = P(a, 5.3, -5.98), p1 = P(b, 5.3, -5.98), p3 = P(a, 2.9, -5.98);
      poly([p0, p1, P(b, 2.9, -5.98), p3]); ctx.fillStyle = BM.panel; ctx.fill();
      face(img(src), p0, p1, p3, 0.55);
      poly([p0, p1, P(b, 2.9, -5.98), p3]); ctx.strokeStyle = `rgba(${BM.ink},.35)`; ctx.stroke();
    }
    // window strip on the left wall, with a slow light
    const w0 = P(-8.98, 5.6, -4), w1 = P(-8.98, 5.6, 4.5), w2 = P(-8.98, 3.6, 4.5), w3 = P(-8.98, 3.6, -4);
    poly([w0, w1, w2, w3]);
    const g = ctx.createLinearGradient(w0[0], w0[1], w1[0], w1[1]);
    const k = (Math.sin(t * 0.3) + 1) / 2;
    g.addColorStop(0, "rgba(150,165,150,.10)"); g.addColorStop(k, "rgba(214,226,214,.22)"); g.addColorStop(1, "rgba(150,165,150,.06)");
    ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = `rgba(${BM.ink},.3)`; ctx.stroke();
    for (let z = -4; z < 4.5; z += 1.7) { const a = P(-8.98, 5.6, z), b = P(-8.98, 3.6, z); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    // shelf with boxes on the back wall
    box(B(-1.2, 0.4, 0, 3.2, -6, -5.2, 34), false);
    box(B(-1.05, -0.4, 3.2, 3.7, -5.85, -5.35, 46), false);
    // rug under the centre, dashed in the accent
    const r = [P(-2.6, 0.01, -1.6), P(2.6, 0.01, -1.6), P(2.6, 0.01, 2.8), P(-2.6, 0.01, 2.8)];
    poly(r); ctx.fillStyle = `rgba(${ACC},.035)`; ctx.fill();
    ctx.setLineDash([4, 5]); ctx.strokeStyle = `rgba(${ACC},.35)`; ctx.stroke(); ctx.setLineDash([]);
  }

  /* ---------------- stations ---------------- */
  const MODEL = [[0, 0, 0.5, 0.5, 0.9], [0.6, 0, 0.4, 0.8, 0.5], [0, 0.6, 0.9, 0.4, 0.35], [1.1, 0.1, 0.5, 0.5, 1.3], [0.4, 1.1, 0.5, 0.4, 0.7], [1.2, 0.8, 0.6, 0.6, 0.45]];
  const DRAW = {
    table(g, t, lit) {
      const { x, z } = g, list = [];
      const x0 = x - 2, x1 = x + 2, z0 = z - 1.2, z1 = z + 1.2;
      for (const [a, b] of [[x0 + 0.1, z0 + 0.1], [x1 - 0.3, z0 + 0.1], [x0 + 0.1, z1 - 0.3], [x1 - 0.3, z1 - 0.3]]) list.push(B(a, a + 0.2, 0, 1.5, b, b + 0.2, 30));
      dsort(list).forEach((b) => box(b, lit));
      box(B(x0, x1, 1.5, 1.68, z0, z1, 52), lit);
      // a sheet of drawings
      const s0 = P(x0 + 0.3, 1.69, z0 + 0.3), s1 = P(x0 + 1.8, 1.69, z0 + 0.3), s2 = P(x0 + 1.8, 1.69, z1 - 0.3), s3 = P(x0 + 0.3, 1.69, z1 - 0.3);
      poly([s0, s1, s2, s3]); ctx.fillStyle = `rgba(${BM.ink},.16)`; ctx.fill();
      ctx.strokeStyle = `rgba(${BM.ink},.35)`; ctx.beginPath();
      for (let i = 1; i < 6; i++) { const a = P(x0 + 0.3 + i * 0.25, 1.69, z0 + 0.3), b = P(x0 + 0.3 + i * 0.25, 1.69, z1 - 0.3); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); }
      ctx.stroke();
      // the massing model, breathing
      const m = MODEL.map((q, i) => {
        const bx = x + 0.1 + q[0] * 0.9, bz = z - 0.8 + q[1] * 0.9, h = q[4] * (0.85 + 0.15 * Math.sin(t * 1.2 + i));
        return B(bx, bx + q[2] * 0.85, 1.68, 1.68 + h, bz, bz + q[3] * 0.85, 70);
      });
      dsort(m).forEach((b) => box(b, lit));
      // a stool
      box(B(x + 0.6, x + 1.4, 0, 0.9, z + 1.7, z + 2.5, 32), lit);
    },
    dome(g, t, lit) {
      const { x, z } = g, R = 2.1, y0 = 0.3;
      box(B(x - 2.5, x + 2.5, 0, y0, z - 2.5, z + 2.5, 34), lit);
      // inner glow: an image projected inside the dome
      const im = img("imet-3-800.webp");
      const e = []; for (let i = 0; i <= 40; i++) { const a = (i / 40) * Math.PI * 2; e.push(P(x + Math.cos(a) * R, y0 + 0.01, z + Math.sin(a) * R)); }
      poly(e); ctx.fillStyle = BM.deep; ctx.fill();
      if (im) {
        ctx.save(); poly(e); ctx.clip(); ctx.globalAlpha = 0.35;
        const c = P(x, y0 + R * 0.6, z), s = R * S * 1.6;
        ctx.drawImage(im, c[0] - s / 2, c[1] - s * 0.45, s, s * 0.7); ctx.restore();
      }
      ctx.lineWidth = 1;
      // meridians, turning slowly
      for (let k = 0; k < 10; k++) {
        const a = (k / 10) * Math.PI + t * 0.15;
        ctx.beginPath();
        for (let i = 0; i <= 24; i++) {
          const v = (i / 24) * Math.PI;
          const p = P(x + Math.cos(v) * Math.cos(a) * R, y0 + Math.sin(v) * R, z + Math.cos(v) * Math.sin(a) * R);
          i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]);
        }
        ctx.strokeStyle = lit ? `rgba(${ACC},.6)` : `rgba(${BM.ink},.22)`; ctx.stroke();
      }
      // latitude rings
      for (let k = 1; k < 5; k++) {
        const v = (k / 5) * (Math.PI / 2), r = Math.cos(v) * R, h = y0 + Math.sin(v) * R;
        ctx.beginPath();
        for (let i = 0; i <= 40; i++) { const a = (i / 40) * Math.PI * 2; const p = P(x + Math.cos(a) * r, h, z + Math.sin(a) * r); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }
        ctx.strokeStyle = lit ? `rgba(${ACC},.5)` : `rgba(${BM.ink},.16)`; ctx.stroke();
      }
      // projector dots running over the shell
      for (let i = 0; i < 60; i++) {
        const a = i * 2.39996 + t * 0.4, v = ((i * 0.618) % 1) * (Math.PI / 2);
        const p = P(x + Math.cos(v) * Math.cos(a) * R, y0 + Math.sin(v) * R, z + Math.cos(v) * Math.sin(a) * R);
        const front = Math.cos(a - cam.yaw + Math.PI / 2) > -0.2;
        ctx.fillStyle = `rgba(${ACC},${front ? 0.9 : 0.3})`;
        ctx.fillRect(p[0] - 1, p[1] - 1, 2.2, 2.2);
        if (bb) { bb[0] = Math.min(bb[0], p[0]); bb[1] = Math.min(bb[1], p[1]); bb[2] = Math.max(bb[2], p[0]); bb[3] = Math.max(bb[3], p[1]); }
      }
    },
    printer(g, t, lit) {
      const { x, z } = g, x0 = x - 1.3, x1 = x + 1.3, z0 = z - 1.3, z1 = z + 1.3, H2 = 3.4;
      box(B(x0 - 0.3, x1 + 0.3, 0, 1.0, z0 - 0.3, z1 + 0.3, 30), lit);          // cabinet
      const post = [[x0, z0], [x1 - 0.12, z0], [x0, z1 - 0.12], [x1 - 0.12, z1 - 0.12]].map(([a, b]) => B(a, a + 0.12, 1.0, 1.0 + H2, b, b + 0.12, 50));
      dsort(post).slice(0, 3).forEach((b) => box(b, lit));
      box(B(x0 + 0.2, x1 - 0.2, 1.0, 1.12, z0 + 0.2, z1 - 0.2, 44), lit);     // bed
      // the vessel, printed layer by layer, then reset
      const prog = (t * 0.09) % 1, layers = Math.floor(prog * 40);
      const rad = (i) => 0.34 + 0.2 * Math.sin(i * 0.16) + 0.06 * Math.sin(i * 0.5);
      let hx = x, hz = z, hy = 1.12;
      for (let i = 0; i <= layers; i++) {
        const y = 1.12 + i * 0.05, r = rad(i);
        ctx.beginPath();
        for (let k = 0; k <= 28; k++) {
          const a = (k / 28) * Math.PI * 2, rr = r * (1 + 0.08 * Math.sin(a * 6 + i * 0.3));
          const p = P(x + Math.cos(a) * rr, y, z + Math.sin(a) * rr);
          k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]);
        }
        ctx.strokeStyle = i === layers ? `rgba(${ACC},.95)` : `rgba(${BM.ink},${0.18 + 0.4 * (i / Math.max(1, layers))})`;
        ctx.stroke();
        if (i === layers) { const a = t * 5; hx = x + Math.cos(a) * r; hz = z + Math.sin(a) * r; hy = y; }
      }
      // gantry + head
      box(B(x0, x1, hy + 0.55, hy + 0.67, hz - 0.08, hz + 0.08, 58), lit);
      box(B(hx - 0.16, hx + 0.16, hy + 0.12, hy + 0.55, hz - 0.16, hz + 0.16, 66), lit);
      const n = P(hx, hy + 0.05, hz);
      ctx.fillStyle = `rgb(${ACC})`; ctx.beginPath(); ctx.arc(n[0], n[1], 2.2, 0, 7); ctx.fill();
      box(post[3], lit);                                                    // nearest post last (post is depth-sorted above)
      box(B(x0, x1, 1.0 + H2, 1.12 + H2, z0, z1, 40, { a: 0.9 }), lit);     // top frame
    },
    screens(g, t, lit) {
      const { x, z } = g;
      box(B(x - 2.4, x + 2.4, 0, 0.35, z - 0.8, z + 0.5, 30), lit);
      const srcs = ["bauhausifier-1-800.webp", "bauhausifier-2-800.webp", "bauhausifier-3-800.webp"];
      for (let i = 0; i < 3; i++) {
        const a = x - 2.25 + i * 1.55, b = a + 1.4, y0 = 0.5, y1 = 3.3, zz = z - 0.2;
        box(B(a, b, y0, y1, zz - 0.12, zz, 18), lit);
        const flick = 0.7 + 0.3 * Math.sin(t * 7 + i * 2) * (Math.sin(t * 0.9 + i) > 0.85 ? 1 : 0.1);
        if (cs > 0) face(img(srcs[i]), P(a + 0.06, y1 - 0.06, zz + 0.002), P(b - 0.06, y1 - 0.06, zz + 0.002), P(a + 0.06, y0 + 0.06, zz + 0.002), 0.85 * flick);
      }
      // a camera on a tripod, watching for a pose
      const cx = x + 0.4, cz = z + 1.7;
      box(B(cx - 0.05, cx + 0.05, 0, 1.7, cz - 0.05, cz + 0.05, 40), lit);
      box(B(cx - 0.25, cx + 0.25, 1.7, 2.0, cz - 0.2, cz + 0.2, 60), lit);
      const l = P(cx, 1.85, cz - 0.21);
      if (Math.sin(t * 3) > 0) { ctx.fillStyle = "#ff2a6d"; ctx.beginPath(); ctx.arc(l[0], l[1], 2, 0, 7); ctx.fill(); }
    },
    holo(g, t, lit) {
      const { x, z } = g;
      box(B(x - 1.3, x + 1.3, 0, 0.9, z - 1.3, z + 1.3, 44), lit);
      box(B(x - 0.9, x + 0.9, 0.9, 1.0, z - 0.9, z + 0.9, 60), lit);
      const c = P(x, 2.5, z), base = P(x, 1.0, z);
      // light cone
      const top = 1.0 * S, gr = ctx.createLinearGradient(0, base[1], 0, c[1] - S * 1.4);
      gr.addColorStop(0, `rgba(${ACC},.28)`); gr.addColorStop(1, `rgba(${ACC},0)`);
      ctx.fillStyle = gr;
      ctx.beginPath(); ctx.moveTo(base[0] - top * 0.5, base[1]); ctx.lineTo(base[0] + top * 0.5, base[1]);
      ctx.lineTo(c[0] + S * 1.3, c[1] - S * 1.4); ctx.lineTo(c[0] - S * 1.3, c[1] - S * 1.4); ctx.closePath(); ctx.fill();
      // gyroid-ish point shell, turning
      const a = t * 0.45, ca = Math.cos(a), sa = Math.sin(a);
      for (let i = 0; i < 520; i++) {
        const u = i * 2.39996, v = Math.acos(1 - 2 * ((i + 0.5) / 520));
        let px = Math.sin(v) * Math.cos(u), py = Math.cos(v), pz = Math.sin(v) * Math.sin(u);
        const k = 1 + 0.28 * Math.sin(px * 6 + t) * Math.cos(py * 6) * Math.sin(pz * 6);
        px *= k; py *= k; pz *= k;
        const rx = px * ca - pz * sa, rz = px * sa + pz * ca;
        const p = P(x + rx * 1.1, 2.6 + py * 1.1, z + rz * 1.1);
        const d = (rx * sn + rz * cs + 1.3) / 2.6;
        ctx.fillStyle = `rgba(${ACC},${(0.2 + 0.8 * d).toFixed(2)})`;
        ctx.fillRect(p[0], p[1], 1.6, 1.6);
        if (bb) { bb[0] = Math.min(bb[0], p[0]); bb[1] = Math.min(bb[1], p[1]); bb[2] = Math.max(bb[2], p[0]); bb[3] = Math.max(bb[3], p[1]); }
      }
      // orbit ring
      ctx.beginPath();
      for (let i = 0; i <= 48; i++) { const q = (i / 48) * Math.PI * 2; const p = P(x + Math.cos(q) * 1.7, 2.6 + Math.sin(q * 2 + t) * 0.1, z + Math.sin(q) * 1.7); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }
      ctx.strokeStyle = `rgba(${ACC},.45)`; ctx.stroke();
    },
  };

  /* ---------------- frame ---------------- */
  function frame(now) {
    raf = 0;
    if (!PG.active) return;
    raf = requestAnimationFrame(frame);
    const t = (now - t0) / 1000;
    for (const k of ["yaw", "z", "fx", "fz", "ox", "oy"]) cam[k] += (cam["t" + k] - cam[k]) * 0.07;
    setup();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const bg = ctx.createRadialGradient(W * cam.ox, H * 0.5, 0, W * cam.ox, H * 0.5, Math.max(W, H) * 0.7);
    bg.addColorStop(0, BM.studio[0]); bg.addColorStop(1, BM.studio[1]);
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    bb = null;
    room(t);
    // stations far to near
    const order = stations.map((s, i) => ({ s, i, d: depth(s.g.x, 0, s.g.z) })).sort((a, b) => a.d - b.d);
    for (const { s, i } of order) {
      bb = [1e9, 1e9, -1e9, -1e9];
      const lit = i === hover || i === focus;
      DRAW[s.station](s.g, t, lit);
      s.bb = bb; bb = null;
    }
    // labels + leader lines (on phones the labels sit in a row under the room instead)
    for (let i = 0; i < stations.length && W >= 820; i++) {
      const s = stations[i], a = P(s.g.x, s.g.top, s.g.z), el = labels[i];
      const lx = Math.max(8, Math.min(W - el.offsetWidth - 8, a[0] + s.g.lx * Math.min(1, W / 1100))), ly = Math.max(110, a[1] + s.g.ly * Math.min(1, H / 800));
      el.style.transform = `translate(${lx.toFixed(1)}px, ${ly.toFixed(1)}px)`;
      if (focus >= 0) continue;
      const on = i === hover;
      ctx.strokeStyle = on ? `rgba(${ACC},.9)` : `rgba(${BM.ink},.45)`;
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(lx + (s.g.lx < 0 ? el.offsetWidth : 0), ly + el.offsetHeight / 2); ctx.stroke();
      ctx.fillStyle = on ? `rgb(${ACC})` : `rgb(${BM.ink})`;
      ctx.fillRect(a[0] - 3, a[1] - 3, 6, 6);
      if (on) { ctx.strokeStyle = `rgba(${ACC},.6)`; ctx.strokeRect(a[0] - 7 - Math.sin(t * 6) * 2, a[1] - 7 - Math.sin(t * 6) * 2, 14 + Math.sin(t * 6) * 4, 14 + Math.sin(t * 6) * 4); }
    }
  }

  function pick(x, y) {
    let best = -1, bd = -1e9;
    stations.forEach((s, i) => {
      const b = s.bb; if (!b) return;
      if (x > b[0] - 6 && x < b[2] + 6 && y > b[1] - 6 && y < b[3] + 6) {
        const d = depth(s.g.x, 0, s.g.z);
        if (d > bd) { bd = d; best = i; }
      }
    });
    return best;
  }
  function setHover(i) {
    if (i === hover) return;
    hover = i;
    labels.forEach((l, k) => l.classList.toggle("on", k === i));
    cv.style.cursor = ptr.down ? "grabbing" : i >= 0 ? "pointer" : "grab";
    if (i >= 0 && PG.glitch) PG.glitch(labels[i]);
  }

  /* ---------------- panel ---------------- */
  const $ = (s) => document.querySelector(s);
  const pad = (n) => String(n).padStart(2, "0");
  let panel;
  function itemsOf(s) {
    const D = window.DATA;
    if (s.projects === "research") return D.research.map((r) => ({ k: r.k, t: r.t, d: r.d, img: null, i: null }));
    return s.projects.map((name) => {
      const i = D.projects.findIndex((p) => p.t === name), p = D.projects[i];
      return p ? { k: p.y, t: p.t, d: p.d, img: p.img, i } : null;
    }).filter(Boolean);
  }
  function showItem(k) {
    const s = stations[focus], list = s.items;
    item = (k + list.length) % list.length;
    const it = list[item];
    $("#pgK").textContent = `${pad(item + 1)} / ${pad(list.length)}  ·  ${it.k}`;
    $("#pgT").textContent = it.t;
    $("#pgD").textContent = it.d;
    $("#pgMedia").innerHTML = it.img ? `<img src="img/${it.img}" alt="${it.t}">` : `<div class="pg-empty">${s.projects === "research" ? "◇ " + it.t.toUpperCase() : "NO SIGNAL YET · IMAGES COMING SOON"}</div>`;
    $("#pgOpen").hidden = it.i == null;
    [...$("#pgTabs").children].forEach((b, j) => { b.classList.toggle("on", j === item); b.setAttribute("aria-current", j === item ? "true" : "false"); });
    if (PG.scramble) PG.scramble($("#pgT"), true);
    if (PG.glitch) PG.glitch($("#pgMedia"));
  }
  function focusOn(i) {
    focus = i; setHover(-1);
    const s = stations[i];
    cam.tfx = s.g.x; cam.tfz = s.g.z; cam.tz = 2.0; cam.toy = 0.7; cam.tyaw = s.g.yaw;
    cam.tox = innerWidth > 820 ? 0.34 : 0.5;
    document.getElementById("playground").classList.add("focused");
    $("#pgCat").textContent = `${s.n} · ${s.name}`;
    $("#pgTabs").innerHTML = s.items.map((_, j) => `<button type="button" aria-label="Work ${j + 1}">${pad(j + 1)}</button>`).join("");
    panel.hidden = false;
    panel.style.animation = "none"; void panel.offsetWidth; panel.style.animation = "";
    showItem(0);
    $("#pgX").focus({ preventScroll: true });
  }
  function unfocus() {
    if (focus < 0) return;
    focus = -1; panel.hidden = true;
    cam.tfx = 0; cam.tfz = 0.4; cam.tz = 1; cam.tox = 0.5; cam.toy = 0.6;
    document.getElementById("playground").classList.remove("focused");
  }

  /* ---------------- api ---------------- */
  PG.init = function (canvas, labelBox) {
    cv = canvas; ctx = cv.getContext("2d");
    panel = $("#pgPanel");
    stations = window.DATA.playground.map((s) => Object.assign({}, s, { g: GEO[s.station], items: itemsOf(s) }));
    labelBox.innerHTML = stations.map((s, i) => `<button type="button" class="pg-label" data-i="${i}"><b>${s.n}</b><i>Explore</i><strong>${s.name}</strong></button>`).join("");
    labels = [...labelBox.children];
    labels.forEach((l, i) => {
      l.addEventListener("pointerenter", () => setHover(i));
      l.addEventListener("pointerleave", () => setHover(-1));
      l.addEventListener("click", () => focusOn(i));
    });
    document.querySelector(".pg-tick span").textContent = "SELECTED WORK  //  ".repeat(16);
    $("#pgX").onclick = unfocus;
    $("#pgTabs").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) showItem([...b.parentNode.children].indexOf(b)); });
    $("#pgOpen").onclick = () => { const it = stations[focus].items[item]; if (it.i != null && PG.onOpen) PG.onOpen(it.i); };

    const resize = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      W = innerWidth; H = innerHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    };
    resize(); addEventListener("resize", resize);

    cv.addEventListener("pointerdown", (e) => {
      ptr.down = true; ptr.sx = e.clientX; ptr.syaw = cam.tyaw; ptr.moved = 0;
      cv.setPointerCapture(e.pointerId);
    });
    cv.addEventListener("pointermove", (e) => {
      ptr.x = e.clientX; ptr.y = e.clientY;
      if (ptr.down) {
        const dx = e.clientX - ptr.sx;
        ptr.moved = Math.max(ptr.moved, Math.abs(dx));
        if (focus < 0) cam.tyaw = Math.max(0.2, Math.min(1.35, ptr.syaw - dx * 0.004));
        cv.style.cursor = "grabbing";
      } else if (focus < 0) setHover(pick(e.clientX, e.clientY));
    });
    cv.addEventListener("pointerup", (e) => {
      ptr.down = false;
      if (ptr.moved < 5) {
        const i = pick(e.clientX, e.clientY);
        if (focus >= 0 && i !== focus) unfocus();
        else if (focus < 0 && i >= 0) focusOn(i);
      }
      cv.style.cursor = hover >= 0 ? "pointer" : "grab";
    });
    cv.addEventListener("pointerleave", () => { if (!ptr.down) setHover(-1); });
    return true;
  };
  PG.enter = function () { if (PG.active) return; PG.active = true; t0 = performance.now() - 2000; if (!raf) raf = requestAnimationFrame(frame); };
  PG.leave = function () { PG.active = false; unfocus(); };
  PG.open = () => focus >= 0;
  PG.key = function (k) {
    if (focus < 0) return false;
    if (k === "Escape") { unfocus(); return true; }
    if (k === "ArrowRight" || k === "ArrowDown") { showItem(item + 1); return true; }
    if (k === "ArrowLeft" || k === "ArrowUp") { showItem(item - 1); return true; }
    return false;
  };
  return PG;
})();
