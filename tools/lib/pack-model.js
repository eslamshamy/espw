/* Packs the phone model (OBJ text, ~1 MB) into a small binary file the playground reads directly.
   node tools/lib/pack-model.js <in.obj> <out.bin>
   Per object: positions quantized to 16 bits inside its own box, normals to 8 bits, shared vertices indexed. */
const fs = require('fs'), vm = require('vm'), path = require('path');
const V = path.join(__dirname, '..', '..', 'v2', 'assets', 'vendor');
const ctx = { self: {}, window: {}, console }; ctx.globalThis = ctx; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(V, 'three.min.js'), 'utf8'), ctx);
ctx.THREE = ctx.THREE || ctx.self.THREE || ctx.window.THREE;
vm.runInContext(fs.readFileSync(path.join(V, 'OBJLoader.js'), 'utf8'), ctx);
const group = new ctx.THREE.OBJLoader().parse(fs.readFileSync(process.argv[2], 'utf8'));
const meshes = [], chunks = [];
group.traverse(o => { if (!o.isMesh) return;
  const g = o.geometry, P = g.attributes.position, N = g.attributes.normal, n = P.count;
  const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
  for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { const v = P.array[i * 3 + k]; if (v < mn[k]) mn[k] = v; if (v > mx[k]) mx[k] = v; }
  const q = (v, k) => Math.round((v - mn[k]) / ((mx[k] - mn[k]) || 1) * 65535);
  const map = new Map(), pos = [], nor = [], idx = [];
  for (let i = 0; i < n; i++) {
    const p = [q(P.array[i * 3], 0), q(P.array[i * 3 + 1], 1), q(P.array[i * 3 + 2], 2)];
    const m = N ? [0, 1, 2].map(k => Math.round(Math.max(-1, Math.min(1, N.array[i * 3 + k])) * 127)) : [0, 0, 0];
    const key = p.join(',') + '|' + m.join(','); let j = map.get(key);
    if (j === undefined) { j = pos.length / 3; map.set(key, j); pos.push(...p); nor.push(...m); }
    idx.push(j); }
  const vc = pos.length / 3, big = vc > 65535;
  meshes.push({ name: o.name, v: vc, i: idx.length, min: mn, max: mx, n: !!N, big });
  chunks.push(Buffer.from(new Uint16Array(pos).buffer), Buffer.from(new Int8Array(nor).buffer));
  /* indices as differences from the previous one: neighbours are close, so they compress far better */
  let prev = 0; const d = idx.map(x => { const r = x - prev; prev = x; return r; });
  chunks.push(Buffer.from((big ? new Int32Array(d) : new Int16Array(d)).buffer)); });
let body = Buffer.concat(chunks.map(c => { const pad = (4 - c.length % 4) % 4; return pad ? Buffer.concat([c, Buffer.alloc(pad)]) : c; }));
const head = Buffer.from(JSON.stringify(meshes)), hl = Buffer.alloc(4); hl.writeUInt32LE(head.length);
const hpad = Buffer.alloc((4 - (4 + head.length) % 4) % 4, 32);
fs.writeFileSync(process.argv[3], Buffer.concat([hl, head, hpad, body]));
console.log('packed', meshes.length, 'parts,', meshes.reduce((a, m) => a + m.v, 0), 'vertices ->', fs.statSync(process.argv[3]).size, 'bytes');
