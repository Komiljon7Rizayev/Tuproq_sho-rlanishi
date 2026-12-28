'use strict';
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, f) => a + (b - a) * f;
const calm = matchMedia('(prefers-reduced-motion:reduce)'), narrow = matchMedia('(max-width:760px) and (orientation:portrait),(max-width:760px) and (min-height:481px)'), flat = matchMedia('(max-height:480px) and (orientation:landscape)'), small = () => narrow.matches || flat.matches;
const cut = earcut.default || earcut, { L, LI, num } = I18N, HM = 20037508.342789244;
const K0 = Date.UTC(2025, 9, 1), TEND = 211, iso = d => new Date(K0 + d * 864e5).toISOString().slice(0, 10), dayOf = s => Math.round((Date.parse(s.slice(0, 10)) - K0) / 864e5);       // day 0 is 1 October 2025, the last day is 30 April 2026
let W = L.uz, M = null, A = null, map = null, layer = null, G = [];
const st = { lang: 'uz', mode: 'map', view: 'holat', lay: 'rgb', t: TEND, crop: 1, sel: { t: 'r' }, focus: -1, play: false };
const n0 = v => num(v, 0, W.dec, W.th), n1 = v => num(v, 1, W.dec, W.th), n2 = v => num(v, 2, W.dec, W.th), n3 = v => num(v, 3, W.dec, W.th);
const area = v => v >= 1e4 ? W.kha(n1(v / 1e3)) : W.ha(n0(v)), dName = i => M.V[i].n[LI[st.lang]];

/* ---------- data ---------- */
async function raw(url, onp) {
  const r = await fetch(`${url}?v=${M.v}`); if (!r.ok) throw new Error(url + ' ' + r.status);
  const rd = r.body.getReader(), ch = []; let n = 0;
  for (;;) { const { done, value } = await rd.read(); if (done) break; ch.push(value); n += value.length; onp && onp(n); }
  return new Uint8Array(await new Response(new Blob(ch).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer());
}
function unpackAttr(b) {
  const n = M.n, o = {}; M.ustun.forEach((k, i) => { o[k] = b.subarray(i * n, (i + 1) * n); }); o.d = new Uint8Array(n); o.ga = new Float32Array(n); o.tz = new Float32Array(n);
  for (let i = 0; i < n; i++) { o.d[i] = M.tm[o.tuman[i]]; o.ga[i] = (o.ga0[i] | o.ga1[i] << 8) / 100; o.tz[i] = (o.tz0[i] | o.tz1[i] << 8) / 100; } return o;
}
function unpackGeom(b, c) {                                 // one block of fields: outlines as steps from point to point, cut into triangles here
  const [nf, nr, nv] = new Uint32Array(b.slice(0, 12).buffer); let o = 12; const take = n => b.subarray(o, o += n), rc = take(nf), r0 = take(nr), r1 = take(nr), x0 = take(nv), x1 = take(nv), y0 = take(nv), y1 = take(nv);
  const vx = new Uint16Array(4 * nv), R0 = new Uint32Array(nf + 1), V0 = new Uint32Array(nr + 1), bb = new Uint16Array(4 * nf), lin = new Uint16Array(2 * nv), tri = []; let v = 0, r = 0, x = 0, y = 0;
  for (let f = 0; f < nf; f++) {
    R0[f] = r; let ax = 65535, ay = 65535, bx = 0, by = 0; const parts = [];
    for (let q = 0; q < rc[f]; q++, r++) {
      V0[r] = v; const n = r0[r] | r1[r] << 8, vs = v; let a = 0;
      for (let i = 0; i < n; i++, v++) { x = (x + (x0[v] | x1[v] << 8)) & 65535; y = (y + (y0[v] | y1[v] << 8)) & 65535; vx[4 * v] = x; vx[4 * v + 1] = y; vx[4 * v + 2] = f; if (x < ax) ax = x; if (x > bx) bx = x; if (y < ay) ay = y; if (y > by) by = y; lin[2 * v] = v; lin[2 * v + 1] = i === n - 1 ? vs : v + 1; }
      for (let i = vs, j = v - 1; i < v; j = i++) a += (vx[4 * j] - vx[4 * i]) * (vx[4 * j + 1] + vx[4 * i + 1]); parts.push([vs, v, a]);
    }
    const sg = Math.sign(parts[0][2]), out = []; for (const p of parts) if (!out.length || Math.sign(p[2]) === sg) out.push([p]); else out[out.length - 1].push(p);
    for (const po of out) { const cc = [], h = [], id = []; for (const p of po) { if (p !== po[0]) h.push(cc.length / 2); for (let i = p[0]; i < p[1]; i++) { cc.push(vx[4 * i], vx[4 * i + 1]); id.push(i); } } const e = cut(cc, h.length ? h : null, 2); for (let i = 0; i < e.length; i++) tri.push(id[e[i]]); }
    bb.set([ax, ay, bx, by], 4 * f);
  }
  R0[nf] = r; V0[nr] = v; const k = M.chunk[c]; return { f0: k[0], nf, ox: k[3], oy: k[4], w: k[5], h: k[6], vx, R0, V0, bb, lin, tri: new Uint16Array(tri) };
}
const chunkP = [], chunkOf = f => { let a = 0, b = M.chunk.length - 1; while (a < b) { const m = (a + b + 1) >> 1; M.chunk[m][0] <= f ? a = m : b = m - 1; } return a; };
const loadChunk = c => chunkP[c] ||= raw(`d/g/${String(c).padStart(2, '0')}.bin`).then(b => { G[c] = unpackGeom(b, c); layer && layer.add(c); });
const hists = {}, hist = f => hists[f >> 10] ||= raw(`d/h/${f >> 10}.bin`);
const series = (b, f) => { const k = f & 1023, n = Math.min(1024, M.n - (f >> 10 << 10)), S = M.sana.length; return M.sana.map((s, j) => { const w = b[j * n + k], i = b[S * n + j * n + k] | b[2 * S * n + j * n + k] << 8; return { j, d: dayOf(s), w: w === 255 ? null : w, si: i === 65535 ? null : i / 1e4 }; }); };
const odd = (v, i) => v.w >= 20 && v.d >= 31 && (H(i) === 0 ? v.w * .6 > (A.foiz[i] === 255 ? 0 : A.foiz[i]) + 1 : H(i) <= 3 && A.bosh[i] !== 255 && A.oxir[i] !== 255 && (v.d < A.bosh[i] || v.d > A.oxir[i]));       // looked like water that day, but no other image or radar pass confirmed it: not counted
const H = f => A.h[f] & 7, sure = f => A.h[f] >> 3 & 3, SH = f => A.sh[f] & 7;

/* ---------- colours ---------- */
const rgb = c => `rgb(${c})`, NONE = [206, 212, 209], SIR = [[255, 255, 229], [254, 227, 145], [254, 153, 41], [204, 76, 2], [102, 37, 6]], SI0 = .05, SI1 = .30;
const lutC = new Uint8Array(256), lutS = new Float32Array(256), lutI = new Uint32Array(256);
for (let i = 0; i < 256; i++) { const r = (Math.pow(i / 255, 1 / .6) * 4400 + 100) / 1e4; lutC[i] = Math.round(255 * Math.pow(clamp((r - .02) / .26, 0, 1), .8)); lutS[i] = Math.sqrt(r); const q = i / 255 * 4, a = Math.min(3, q | 0), c = SIR[a].map((v, j) => Math.round(lerp(v, SIR[a + 1][j], q - a))); lutI[i] = (255 << 24 | c[2] << 16 | c[1] << 8 | c[0]) >>> 0; }
function paint(d, lay) {                                    // stored colour -> natural colour, or the salinity index: root(blue x red)
  if (lay === 'rgb') { for (let i = 0; i < d.length; i += 4) { d[i] = lutC[d[i]]; d[i + 1] = lutC[d[i + 1]]; d[i + 2] = lutC[d[i + 2]]; } return; }
  const u = new Uint32Array(d.buffer); for (let i = 0; i < u.length; i++) { const a = d[4 * i + 3]; if (a) u[i] = (lutI[clamp((lutS[d[4 * i]] * lutS[d[4 * i + 2]] - SI0) / (SI1 - SI0) * 255, 0, 255) | 0] & 0xffffff | a << 24) >>> 0; }
}

/* ---------- satellite images: one packed file per date, read piece by piece ---------- */
let RA = null, rasP = null; const bits = new Map(), canvas = (w, h) => { if (window.OffscreenCanvas) return new OffscreenCanvas(w, h); const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const loadRas = () => rasP ||= raw('d/ras.bin').then(b => { const n = new Uint32Array(b.slice(0, 4).buffer)[0], S = M.sana.length, k = new Map(); let o = 4; const z = b.subarray(o, o += n), x = new Uint16Array(b.slice(o, o += 2 * n).buffer), y = new Uint16Array(b.slice(o, o += 2 * n).buffer), P = [0, 1, 2].map(() => b.subarray(o, o += S * n)); for (let i = 0; i < n; i++) k.set((z[i] * 8192 + x[i]) * 8192 + y[i], i);
  const off = M.sana.map((_, j) => { const a = new Uint32Array(n + 1); for (let i = 0; i < n; i++) { const q = j * n + i; a[i + 1] = a[i] + (P[0][q] | P[1][q] << 8 | P[2][q] << 16); } return a; }); RA = { k, off }; });
function bitmap(j, z, x, y) {
  const i = RA.k.get((z * 8192 + x) * 8192 + y); if (i == null) return null; const a = RA.off[j][i], b = RA.off[j][i + 1]; if (b === a) return Promise.resolve(null);
  const id = j + '/' + i; let p = bits.get(id); if (p) { bits.delete(id); bits.set(id, p); return p; }
  p = fetch(`d/r/${M.sana[j]}.bin?v=${M.v}`, { headers: { Range: `bytes=${a}-${b - 1}` } }).then(r => { if (!r.ok) throw new Error('image ' + r.status); return r.arrayBuffer().then(q => r.status === 206 ? q : q.slice(a, b)); }).then(q => createImageBitmap(new Blob([q], { type: 'image/avif' })));
  p.catch(() => bits.delete(id)); bits.set(id, p); if (bits.size > 260) bits.delete(bits.keys().next().value); return p;
}
async function wide(j, z, x, y, lay) {                      // the whole region on a phone: put together from the coarsest pieces
  const k = 7 - z, n = 1 << k, s = 512 / n, c = canvas(512, 512), g = c.getContext('2d', { willReadFrequently: true }), P = []; let any = false; for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) { const p = bitmap(j, 7, (x << k) + a, (y << k) + b); if (p) P.push(p.then(q => { if (q) { any = true; g.drawImage(q, a * s, b * s, s, s); } })); }
  await Promise.all(P); if (!any) return null; const im = g.getImageData(0, 0, 512, 512); paint(im.data, lay); g.putImageData(im, 0, 0); return createImageBitmap(c);
}
async function tile(j, z, x, y, lay) {                      // where no detailed piece is kept, the coarser one is enlarged
  await loadRas(); if (z < 7) return wide(j, z, x, y, lay); let k = 0, b = null; for (; z - k >= 7; k++) { const p = bitmap(j, z - k, x >> k, y >> k); if (p) { b = await p; break; } } if (!b) return null;
  const c = canvas(512, 512), g = c.getContext('2d', { willReadFrequently: true }), s = 512 >> k, m = (1 << k) - 1; g.drawImage(b, (x & m) * s, (y & m) * s, s, s, 0, 0, 512, 512); const im = g.getImageData(0, 0, 512, 512); paint(im.data, lay); g.putImageData(im, 0, 0); return createImageBitmap(c);
}
const orbit = j => M.sana[j].slice(-3), pair = j => { const a = orbit(j); let o = j - 1; while (o >= 0 && orbit(o) === a) o--; return o >= 0 ? [o, j] : [j]; };       // the image of the day and the latest one of the other half
let shown = [], seq = 0, imgT = 0;
function showImg(now) {
  clearTimeout(imgT); if (st.mode !== 'img') { shown.forEach(drop); shown = []; return; }
  const j = imgAt(st.t), key = `${j}/${st.lay}`; if (shown.key === key) return; if (!now) { imgT = setTimeout(() => showImg(true), 160); return; }
  const old = shown, nw = pair(j).map(q => { const id = 'im' + seq++; map.addSource(id, { type: 'raster', tiles: [`sr://${st.lay}/${q}/{z}/{x}/{y}`], tileSize: 512, minzoom: 4, maxzoom: M.zm[q], bounds: M.imgBox }); map.addLayer({ id, type: 'raster', source: id, paint: { 'raster-fade-duration': 0, 'raster-resampling': 'linear' } }, 'fields'); return id; }); nw.key = key; shown = nw;
  let over = false; const end = () => { if (over) return; over = true; map.off('idle', end); old.forEach(drop); map.triggerRepaint(); }; map.on('idle', end); setTimeout(end, 5000);
}
const drop = id => { if (map.getLayer(id)) map.removeLayer(id); if (map.getSource(id)) map.removeSource(id); };
const imgAt = t => { let b = 0, bd = 1e9; M.day.forEach((d, j) => { const q = Math.abs(d - t); if (q < bd || q === bd && st.pick === j) { bd = q; b = j; } }); return st.pick != null && Math.abs(M.day[st.pick] - t) < .5 ? st.pick : b; };

/* ---------- fields on the GPU ---------- */
class Fields {
  constructor() { this.id = 'fields'; this.type = 'custom'; this.renderingMode = '2d'; this.c = []; }
  onAdd(m, gl) {
    this.m = m; this.gl = gl; const v3 = a => a.map(c => `vec3(${c.map(x => (x / 255).toFixed(4)).join(',')})`).join(','), R = M.rang;
    const VS = `#version 300 es
precision highp float;precision highp int;precision highp usampler2D;
layout(location=0) in vec2 p;layout(location=1) in uint f;
uniform mat4 M;uniform usampler2D A,V;uniform int F0,view,foc,dist;uniform float t,gh;out vec4 o;
const vec3 C[6]=vec3[6](${v3(R.holat)});const vec3 D[7]=vec3[7](${v3(R.oy)});const vec3 S[5]=vec3[5](${v3(R.shor)});const vec3 N=${v3([NONE])};
void main(){int i=F0+int(f);ivec2 c=ivec2(i&1023,i>>10);uvec4 a=texelFetch(A,c,0);
 if(texelFetch(V,c,0).r==0u){if(gh<=0.){gl_Position=vec4(2.,2.,2.,1.);o=vec4(0.);return;}o=vec4(vec3(.835,.868,.862)*gh,gh);gl_Position=M*vec4(p,0.,1.);return;}
 int s=int(a.r)&7,b=int(a.g),d=int(a.b)&7,h=int(a.b)>>3,g;bool e=t>=${TEND}.-.01;
 float on=e?1.:b==255?0.:clamp((t-float(b)+1.)*.5,0.,1.),al=1.;vec3 k;
 if(view==2){k=S[h];g=h;}else if(view==1){if(s==2&&d<6){k=mix(N,D[d],on);g=d;}else{k=N;g=6;}}else{k=mix(N,C[s],on);g=s;}
 if(foc>=0&&g!=foc){k=vec3(.875,.905,.9);al=.75;}
 if(dist>=0&&int(a.a)!=dist)k=mix(k,vec3(.92,.94,.935),.78);
 o=vec4(k*al,al);gl_Position=M*vec4(p,0.,1.);}`;
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error('webgl ' + gl.getShaderInfoLog(x)); return x; };
    const link = (v, f) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('webgl ' + gl.getProgramInfoLog(p)); return p; };
    const P = this.P = link(VS, '#version 300 es\nprecision highp float;in vec4 o;uniform vec4 L;uniform float al;out vec4 c;void main(){c=L.a>0.?vec4(L.rgb*L.a,L.a):o*al;}'); this.u = {}; for (const n of ['M', 'A', 'V', 'F0', 'view', 'foc', 'dist', 't', 'gh', 'L', 'al']) this.u[n] = gl.getUniformLocation(P, n);
    const H_ = this.H = Math.ceil(M.n / 1024), a = new Uint8Array(4 * 1024 * H_); for (let i = 0; i < M.n; i++) { a[4 * i] = A.h[i]; a[4 * i + 1] = A.bosh[i]; a[4 * i + 2] = A.davr[i] | (A.sh[i] & 7) << 3; a[4 * i + 3] = A.d[i]; }
    this.A = this.tex(gl.RGBA8UI, gl.RGBA_INTEGER, a); this.vis = new Uint8Array(1024 * H_); this.setVis(); G.forEach((g, c) => g && this.add(c));
  }
  tex(f, fmt, a) { const gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); this.store(); gl.texImage2D(gl.TEXTURE_2D, 0, f, 1024, this.H, 0, fmt, gl.UNSIGNED_BYTE, a); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.bindTexture(gl.TEXTURE_2D, null); return t; }
  store() { const gl = this.gl; gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); }
  setVis() { if (!this.gl) return; for (let i = 0; i < M.n; i++) this.vis[i] = st.crop < 0 || A.ekin[i] === st.crop ? 1 : 0; if (this.V) this.gl.deleteTexture(this.V); this.V = this.tex(this.gl.R8UI, this.gl.RED_INTEGER, this.vis); this.m.triggerRepaint(); }
  add(c) {
    if (!this.gl || this.c[c]) return; const gl = this.gl, g = G[c], buf = (t, d) => { const b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, d, gl.STATIC_DRAW); return b; }, vao = gl.createVertexArray();
    gl.bindVertexArray(vao); buf(gl.ARRAY_BUFFER, g.vx); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.UNSIGNED_SHORT, false, 8, 0); gl.enableVertexAttribArray(1); gl.vertexAttribIPointer(1, 1, gl.UNSIGNED_SHORT, 8, 4); gl.bindVertexArray(null);
    this.c[c] = { vao, T: buf(gl.ELEMENT_ARRAY_BUFFER, g.tri), nt: g.tri.length, L: buf(gl.ELEMENT_ARRAY_BUFFER, g.lin), nl: g.lin.length, box: [...toLL(g.ox, g.oy), ...toLL(g.ox + g.w * M.q, g.oy + g.h * M.q)] }; g.tri = null; this.m.triggerRepaint();
  }
  render(gl, mat) {
    const s = M.q / (2 * HM), m = mat.defaultProjectionData ? mat.defaultProjectionData.mainMatrix : mat, F = new Float32Array(16), u = this.u, b = this.m.getBounds(), z = this.m.getZoom(), img = st.mode === 'img', w = b.getWest(), e = b.getEast(), so = b.getSouth(), no = b.getNorth();
    const line = img ? clamp((z - 11.2) / 2, 0, 1) * .75 : clamp((z - 10.8) / 2.4, 0, 1) * .5; if (img && line < .02) return;
    gl.useProgram(this.P); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.A); gl.uniform1i(u.A, 0); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.V); gl.uniform1i(u.V, 1);
    gl.uniform1i(u.view, { holat: 0, davr: 1, shor: 2 }[st.view]); gl.uniform1i(u.foc, img ? -1 : st.focus); gl.uniform1i(u.dist, !img && st.sel.t === 'd' ? st.sel.i : -1); gl.uniform1f(u.t, st.t); gl.uniform1f(u.al, 1); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.disable(gl.STENCIL_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const far = img ? 0 : clamp((10.6 - z) / 1.2, 0, 1); for (const pass of [0, 1]) { const own = pass && far > 0; if (pass ? line < .02 && !own : img) continue; gl.uniform1f(u.al, own ? far * .85 : 1); gl.uniform1f(u.gh, img ? 0 : clamp((z - 10.4) / 1.2, 0, 1) * (pass ? .5 : 1)); gl.uniform4f(u.L, ...(pass && !own ? img ? [1, .93, .35, line] : [.04, .16, .2, line] : [0, 0, 0, 0]));
      this.c.forEach((c, k) => { if (!c || c.box[0] > e || c.box[2] < w || c.box[1] > no || c.box[3] < so) return; const g = G[k], ox = (g.ox + HM) / (2 * HM), oy = (HM - g.oy) / (2 * HM); for (let i = 0; i < 4; i++) { F[i] = m[i] * s; F[4 + i] = -m[4 + i] * s; F[8 + i] = m[8 + i]; F[12 + i] = m[i] * ox + m[4 + i] * oy + m[12 + i]; }
        gl.uniformMatrix4fv(u.M, false, F); gl.uniform1i(u.F0, g.f0); gl.bindVertexArray(c.vao); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, pass ? c.L : c.T); gl.drawElements(pass ? gl.LINES : gl.TRIANGLES, pass ? c.nl : c.nt, gl.UNSIGNED_SHORT, 0); }); }
    gl.bindVertexArray(null);
  }
}

/* ---------- geometry helpers ---------- */
const toLL = (x, y) => [x / HM * 180, Math.atan(Math.sinh(y / HM * Math.PI)) * 180 / Math.PI], toM = (lng, lat) => [lng / 180 * HM, Math.asinh(Math.tan(lat * Math.PI / 180)) / Math.PI * HM];
function fieldAt(ll) {
  const [X_, Y_] = toM(ll.lng, ll.lat); let best = -1, ba = 1e9;
  for (const g of G) { if (!g) continue; const x = (X_ - g.ox) / M.q, y = (Y_ - g.oy) / M.q; if (x < 0 || y < 0 || x > g.w || y > g.h) continue;
    for (let f = 0; f < g.nf; f++) { const b = 4 * f; if (x < g.bb[b] || x > g.bb[b + 2] || y < g.bb[b + 1] || y > g.bb[b + 3]) continue; const id = g.f0 + f;
      let c = false; for (let r = g.R0[f]; r < g.R0[f + 1]; r++) for (let i = g.V0[r], j = g.V0[r + 1] - 1; i < g.V0[r + 1]; j = i++) { const xi = g.vx[4 * i], yi = g.vx[4 * i + 1], xj = g.vx[4 * j], yj = g.vx[4 * j + 1]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; }
      if (c && A.ga[id] < ba) { best = id; ba = A.ga[id]; } } }
  return best;
}
const rings = f => { const g = G[chunkOf(f)], k = f - g.f0, o = []; for (let r = g.R0[k]; r < g.R0[k + 1]; r++) { const a = []; for (let i = g.V0[r]; i < g.V0[r + 1]; i++) a.push([g.ox + g.vx[4 * i] * M.q, g.oy + g.vx[4 * i + 1] * M.q]); a.push(a[0]); o.push(a); } return o; };
const boxM = f => { const g = G[chunkOf(f)], b = 4 * (f - g.f0); return [g.ox + g.bb[b] * M.q, g.oy + g.bb[b + 1] * M.q, g.ox + g.bb[b + 2] * M.q, g.oy + g.bb[b + 3] * M.q]; };
const EMPTY = { type: 'FeatureCollection', features: [] }, ringsLL = f => ({ type: 'Feature', properties: {}, geometry: { type: 'MultiLineString', coordinates: rings(f).map(r => r.map(p => toLL(...p))) } });
const inPoly = (p, rs) => { let c = false; for (const r of rs) for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > p[1]) !== (r[j][1] > p[1]) && p[0] < (r[j][0] - r[i][0]) * (p[1] - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
const distAt = ll => M.bound.features.findIndex(f => (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates).some(p => inPoly([ll.lng, ll.lat], p)));

/* ---------- statistics: counted from the fields themselves ---------- */
let S = {}, Sc = null;
function stats() {                                       // hectares for the chosen crop: whole region and every district
  if (Sc === st.crop) return S; Sc = st.crop; const nw = () => ({ ha: 0, h: new Float64Array(6), dv: new Float64Array(7), sh: new Float64Array(5), cum: new Float64Array(TEND + 1) }); S = { r: nw(), d: M.V.map(nw) };
  for (let i = 0; i < M.n; i++) { if (st.crop >= 0 && A.ekin[i] !== st.crop) continue; const a = A.ga[i], h = H(i); for (const q of [S.r, S.d[A.d[i]]]) { q.ha += a; q.h[h] += a; q.sh[SH(i)] += a; if (h === 2) { q.dv[A.davr[i]] += a; q.cum[A.bosh[i] === 255 ? TEND : A.bosh[i]] += a; } else q.dv[6] += a; } }
  for (const q of [S.r, ...S.d]) for (let d = 1; d <= TEND; d++) q.cum[d] += q.cum[d - 1]; return S;
}
const cur = () => { const s = st.sel; stats(); return s.t === 'd' ? S.d[s.i] : S.r; }, share = (q, t) => q.ha ? q.cum[clamp(Math.floor(t + 1e-6), 0, TEND)] / q.ha * 100 : 0;
const peak = q => { let b = 0; for (let i = 1; i < 6; i++) if (q.dv[i] > q.dv[b]) b = i; return b; };

/* ---------- time line ---------- */
const R = { w: 0, h: 0, hv: null };
function layoutRiver() { const box = $('#flow').getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1), c = $('#rv'), k = small(); R.w = box.width; R.h = box.height; R.dpr = dpr; c.width = Math.round(R.w * dpr); c.height = Math.round(R.h * dpr); R.l = k ? 47 : 50; R.r = k ? 14 : 30; R.t = k ? 24 : 36; R.bt = k ? 34 : 38; R.a = k ? 92 : 31; }       // a phone shows January to April, a wide screen November to April
const X = d => R.l + (d - R.a) / (TEND - R.a) * (R.w - R.l - R.r), Xi = x => R.a + (x - R.l) / (R.w - R.l - R.r) * (TEND - R.a), Yy = v => R.t + (1 - v / 100) * (R.h - R.t - R.bt);
function drawRiver() {
  if (!A) return; const c = $('#rv').getContext('2d'), sm = small(), f = st.sel.t === 'f', img = st.mode === 'img', q = cur(), base = Yy(0), F = '500 12.5px Commissioner,sans-serif', ink2 = '#46606a'; c.setTransform(R.dpr, 0, 0, R.dpr, 0, 0); c.clearRect(0, 0, R.w, R.h); c.font = F; c.textBaseline = 'middle';
  c.lineWidth = 1; c.fillStyle = ink2; c.textAlign = 'right'; for (const v of [0, 50, 100]) { const y = Math.round(Yy(v)) + .5; c.strokeStyle = v ? '#e4ecec' : '#b9c8cc'; c.beginPath(); c.moveTo(R.l, y); c.lineTo(R.w - R.r, y); c.stroke(); c.fillText(W.pct(v), R.l - 8, y); }
  c.textAlign = 'center'; const mw = X(31) - X(0); for (let m = 0; m < 7; m++) { const d0 = [0, 31, 61, 92, 123, 151, 182][m], d1 = [31, 61, 92, 123, 151, 182, 212][m]; if (d1 <= R.a) continue; if (d0 > R.a) { c.strokeStyle = '#b9c8cc'; c.beginPath(); c.moveTo(Math.round(X(d0)) + .5, base); c.lineTo(Math.round(X(d0)) + .5, base + 6); c.stroke(); } const x = X((Math.max(d0, R.a) + d1) / 2), k = (m + 9) % 12; c.fillStyle = ink2; c.fillText(mw > 74 && !sm && st.lang !== 'ru' ? W.M[k] : W.Ms[k], x, base + (sm ? 23 : 25)); }
  c.lineJoin = c.lineCap = 'round';
  if (!f) {                                              // share of land leached so far
    const line = (a, b) => { c.beginPath(); for (let d = a; d <= b; d++) { const y = Yy(q.ha ? q.cum[d] / q.ha * 100 : 0); d === a ? c.moveTo(X(d), y) : c.lineTo(X(d), y); } }, k = clamp(Math.round(st.t), R.a, TEND);
    line(R.a, TEND); c.lineTo(X(TEND), base); c.lineTo(X(R.a), base); c.closePath(); c.fillStyle = '#e9f3f6'; c.fill(); line(R.a, TEND); c.strokeStyle = '#a9cfda'; c.lineWidth = 2; c.stroke();
    if (k > R.a) { line(R.a, k); c.lineTo(X(k), base); c.lineTo(X(R.a), base); c.closePath(); c.fillStyle = 'rgba(0,153,181,.24)'; c.fill(); line(R.a, k); c.strokeStyle = '#0099b5'; c.lineWidth = 3.5; c.stroke(); }
  } else { const i = st.sel.i, b = A.bosh[i], o = A.oxir[i], z = st.sel.z; if (b !== 255 && o !== 255 && H(i) >= 1 && H(i) <= 3) { c.fillStyle = 'rgba(0,153,181,.13)'; const x0 = X(Math.max(b, R.a)) - 3, x1 = X(Math.max(o, R.a)) + 3; c.fillRect(x0, R.t - 4, x1 - x0, base - R.t + 4); }
    if (z) { const p = z.filter(v => v.w != null && v.d >= R.a); c.beginPath(); p.filter(v => !odd(v, i)).forEach((v, k) => k ? c.lineTo(X(v.d), Yy(v.w)) : c.moveTo(X(v.d), Yy(v.w))); c.strokeStyle = '#0099b5'; c.lineWidth = 2; c.stroke(); for (const v of p) { c.beginPath(); c.arc(X(v.d), Yy(v.w), 3.6, 0, 7); const n = odd(v, i); c.fillStyle = n ? '#fff' : '#0099b5'; c.fill(); c.strokeStyle = n ? '#5c737b' : '#fff'; c.lineWidth = 1.5; c.stroke(); } } }
  /* days with an image */
  const j0 = img ? imgAt(st.t) : -1; M.day.forEach((d, j) => { if (d < R.a) return; const x = X(d), on = j === j0; c.beginPath(); c.arc(x, base + (sm ? 9 : 10), on ? 5 : img ? 3.6 : 2.4, 0, 7); if (M.toza[j] >= 50) { c.fillStyle = on ? '#0b2833' : img ? '#00697f' : '#7f979f'; c.fill(); } else { c.fillStyle = '#fff'; c.fill(); c.strokeStyle = on ? '#0b2833' : '#7f979f'; c.lineWidth = 1.3; c.stroke(); } });
  /* what the picture means */
  if (!sm) { c.textAlign = 'left'; c.fillStyle = ink2; c.font = '620 12.5px Commissioner,sans-serif'; const a = f ? W.axisF : W.axis; c.fillText(a, R.l, 13); const w = c.measureText(a).width; c.font = F; c.beginPath(); c.arc(R.l + w + 25, 13, 3, 0, 7); c.fillStyle = '#7f979f'; c.fill(); c.fillStyle = ink2; c.fillText(W.dot, R.l + w + 34, 13); }
  else { c.textAlign = 'left'; c.fillStyle = ink2; c.fillText(f ? W.axisF : W.axis, R.l, 11); }
  /* a look ahead under the pointer */
  const val = t => { if (!f) return W.pct(n0(share(q, t))); const z = st.sel.z && st.sel.z.filter(v => v.w != null); if (!z || !z.length) return ''; const v = z.reduce((a, b) => Math.abs(b.d - t) < Math.abs(a.d - t) ? b : a); return Math.abs(v.d - t) < 1.5 ? W.pct(v.w) + (odd(v, st.sel.i) ? ', ' + W.odd : '') : ''; };
  if (R.hv != null && Math.abs(R.hv - st.t) > .6) { const x = X(R.hv), v = val(R.hv), t = W.date(iso(R.hv)) + (v ? ': ' + v : ''); c.strokeStyle = 'rgba(11,40,51,.4)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x, 24); c.lineTo(x, base); c.stroke(); c.font = '560 12.5px Commissioner,sans-serif'; const w = c.measureText(t).width + 14, bx = clamp(x - w / 2, 4, R.w - w - 4); c.fillStyle = '#fff'; c.strokeStyle = '#a9bdc3'; c.beginPath(); c.roundRect(bx, R.t + 2, w, 22, 6); c.fill(); c.stroke(); c.fillStyle = '#0b2833'; c.textAlign = 'center'; c.fillText(t, bx + w / 2, R.t + 13.5); }
  /* handle */
  const t = clamp(st.t, R.a, TEND), hx = X(t), v = val(st.t), hy = f ? null : Yy(share(q, st.t)); c.strokeStyle = '#0b2833'; c.lineWidth = 2; c.beginPath(); c.moveTo(hx, sm ? 20 : 24); c.lineTo(hx, base + 3); c.stroke(); c.beginPath(); c.arc(hx, hy == null ? R.t - 4 : hy, 7.5, 0, 7); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 3; c.stroke();
  if (v) { c.font = '660 13px Commissioner,sans-serif'; const w = c.measureText(v).width + 14, bx = Math.max(4, hx + 13 + w > R.w - 4 ? hx - 13 - w : hx + 13), by = clamp((hy == null ? R.t + 8 : hy) - 11, sm ? 18 : 24, base - 24); c.fillStyle = '#0b2833'; c.beginPath(); c.roundRect(bx, by, w, 22, 6); c.fill(); c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText(v, bx + w / 2, by + 11.5); }
}

/* ---------- words and small figures ---------- */
function paintWords() {
  const f = st.sel.t === 'f', img = st.mode === 'img', t = Math.round(st.t), end = t >= TEND, b = document.body.classList; b.toggle('img', img); b.toggle('field', f);
  const j = img ? imgAt(st.t) : -1, d = img ? M.sana[j].slice(0, 10) : iso(Math.min(t, TEND)); $('#whenDate').textContent = W.dateY(d); $('#whenKind').textContent = img ? W.kImg : end ? W.kEnd : W.kTo;
  const fl = $('#flow'); fl.setAttribute('aria-valuemin', R.a || 0); fl.setAttribute('aria-valuemax', TEND); fl.setAttribute('aria-valuenow', t); fl.setAttribute('aria-valuetext', `${W.dateY(d)}, ${$('#whenKind').textContent}`);
  let head, nums = '';
  if (f) { const i = st.sel.i, h = H(i), wet = h >= 1 && h <= 3, has = A.bosh[i] !== 255; head = W.fHead[h];
    const od = st.sel.z && st.sel.z.some(v => v.d >= R.a && odd(v, i));
    if (wet && has) nums = W.fWhen(iso(A.bosh[i]), iso(A.oxir[i])) + (A.h[i] >> 5 === 2 ? '. ' + W.fRad : A.foiz[i] === 255 ? '.' : W.fPct(A.foiz[i])) + W.fSure(sure(i)); else if (wet) nums = W.fRad + W.fSure(sure(i)); else if (h === 0) nums = (od && !(A.foiz[i] > 0 && A.foiz[i] < 255) ? W.fNoneC : W.fNone(A.foiz[i] === 255 ? 0 : A.foiz[i])) + W.fSure(sure(i)); else if (h === 5) nums = W.fUnk; if (od) nums += ' ' + W.oddNote;
    $('#soil').innerHTML = W.soil(W.shor[SH(i)], n1(A.tz[i]) === n1(0) ? n2(A.tz[i]) : n1(A.tz[i]), A.sh[i] >> 3 & 1); }
  else if (img) { const p = pair(j), at = o => { const q = p.find(k => orbit(k) === o); return q == null ? null : M.sana[q].slice(0, 10); }; head = W.iHead(d); nums = W.iNums(at('020'), at('063')); }
  else { const q = cur(), dn = st.sel.t === 'd' ? dName(st.sel.i) : null, p = share(q, st.t); if (!q.ha) head = W.headNo(dn); else if (st.view === 'shor') { const v = q.sh[2] + q.sh[3] + q.sh[4], r = v / q.ha * 100; head = W.headS(dn, st.crop, r > 0 && r < 1 ? n1(r) : n0(r)); nums = W.numsS(area(q.ha), area(v)); } else { head = W.head(dn, st.crop, p > 0 && p < 1 ? n1(p) : n0(p), end ? null : iso(t)); const k = peak(q); nums = W.nums(area(q.ha), area(q.cum[Math.min(t, TEND)]), end && q.dv[k] > 0 ? W.davr[k] : '', area(q.dv[k])); } }
  $('#head').innerHTML = head; $('#nums').innerHTML = nums; drawLegend(); for (const l of labels) if (l.k === 0) l.val();
}
function drawLegend() {
  const box = $('#rows'), bar = $('#sbar'), img = st.mode === 'img', f = st.sel.t === 'f'; $('#leg').hidden = f && !img; $('#raw').hidden = !f && (img || st.view === 'shor'); const sn = $('#shorNote'), lt = $('#legT'); lt.hidden = img || f || st.view === 'shor' || st.t >= TEND - .01; lt.textContent = I18N.cap(W.kEnd) + ':';  sn.hidden = !(st.view === 'shor' && !img && !f); if (!sn.hidden) sn.textContent = W.shorNote(M.how.sinf, M.how.sinf1);
  if (img) { bar.hidden = true; box.replaceChildren(); if (st.lay === 'rgb') { const k = el('div', 'key'); W.rgbKey.forEach((t, i) => { const s = el('span'), c = el('i'); c.style.background = ['#26353b', '#a58d74', '#5c7a3c', '#f3f1ec'][i]; if (i === 3) c.style.boxShadow = 'inset 0 0 0 1px #b9c8cc'; s.append(c, t); k.append(s); }); box.append(k, el('p', 'note', W.rgbNote)); } else { const r = el('div', 'ramp2'), c = el('div', 'cap'); r.style.background = `linear-gradient(90deg,${SIR.map(rgb)})`; c.append(el('span', '', `${n2(SI0)} ${W.siLo}`), el('span', '', `${W.siHi} ${n2(SI1)}`)); box.append(r, c, el('p', 'note', W.idxNote)); } return; }
  if (f) { bar.hidden = true; box.replaceChildren(); return; }
  const q = cur(), [C, T, V] = st.view === 'holat' ? [M.rang.holat, W.holat, q.h] : st.view === 'davr' ? [M.rang.oy, W.davr, q.dv] : [M.rang.shor, W.shor, q.sh], o = st.view === 'holat' ? [2, 1, 0, 3, 4, 5] : C.map((_, i) => i); bar.hidden = false; bar.replaceChildren(...o.filter(i => V[i] > 0).map(i => { const e = el('i'); e.style.cssText = `flex:${V[i] / q.ha};background:${rgb(C[i])}`; e.title = `${T[i]}: ${area(V[i])}`; return e; }));
  box.replaceChildren(...o.filter(i => V[i] > 0).map(i => { const e = el('button'), c = el('i'); e.type = 'button'; c.style.background = rgb(C[i]); e.title = st.view === 'holat' ? `${W.holatT[i]}. ${W.chipT}` : W.chipT; e.setAttribute('aria-pressed', st.focus === i); const s = V[i] / q.ha * 100; e.append(c, el('span', '', I18N.cap(T[i])), el('small', '', area(V[i])), el('b', '', s > 0 && s < 1 ? '<' + W.pct(1) : W.pct(n0(s)))); e.onclick = () => { st.focus = st.focus === i ? -1 : i; render(true); }; return e; }));
}

/* ---------- before, during and after the water: small pictures of the field ---------- */
function triple(f) {                                     // which images to show; where no water was seen, three clear days of the main months
  const z = st.sel.z, q = [A.oldin[f], A.suvda[f], A.keyin[f]].map(v => v === 255 ? -1 : v); if (q[1] >= 0) return { j: q, t: W.tri };
  if (!z) return null; const ok = z.filter(v => v.w != null), near = d => ok.length ? ok.reduce((a, b) => Math.abs(b.d - d) < Math.abs(a.d - d) ? b : a).j : -1, u = [near(143), near(170), near(202)]; return { j: [u[0], u[1] === u[0] ? -1 : u[1], u[2] === u[1] ? -1 : u[2]], t: W.tri0 };
}
let triSeq = 0;
function buildTrio() {
  const box = $('#trio'); if (st.sel.t !== 'f') { box.replaceChildren(); return; } const f = st.sel.i, q = triple(f), my = ++triSeq; if (!q) return;
  box.replaceChildren(...q.j.map((j, i) => { const g = el('figure'), c = el('figcaption'); c.append(el('b', '', q.t[i]), el('span', '', j < 0 ? '' : W.short(M.sana[j]))); g.append(c); if (j < 0) { g.append(el('p', 'none', W.noImg)); return g; }
    for (const lay of ['rgb', 'si']) { const b = el('button', lay), v = el('canvas'); b.type = 'button'; b.title = W.open; b.setAttribute('aria-label', `${W.open}: ${q.t[i]}, ${W.short(M.sana[j])}, ${lay === 'rgb' ? W.vRgb : W.vSi}`); b.onclick = () => { st.pick = j; st.lay = lay; pressed($('#lay'), 'v', lay); st.t = M.day[j]; setMode('img', true); render(true); }; b.append(v); g.append(b); }
    const s = st.sel.z && st.sel.z[j].si; const wet = st.sel.z && st.sel.z[j].w >= 20; g.append(el('p', 'si', s != null ? `${W.idx} ${n3(s)}` : wet ? W.idxWet : '')); return g; }));
  q.j.forEach((j, i) => { if (j >= 0) chip($$('canvas', box.children[i]), f, j).catch(e => { if (my === triSeq) { console.warn(e.message); $$('button', box.children[i]).forEach(b => b.classList.add('bad')); } }); });
}
async function chip(cs, f, j) {
  await Promise.all([loadRas(), loadChunk(chunkOf(f))]); const b = boxM(f), r = Math.max(b[2] - b[0], b[3] - b[1]) * .64 + 90, cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2; let z = M.zm[j]; const res = k => 2 * HM / 2 ** k / 512; while (z > 9 && 2 * r / res(z) > 640) z--; const s = res(z), n = Math.max(8, Math.ceil(2 * r / s)), px = (cx - r + HM) / s, py = (HM - cy - r) / s, c = canvas(n, n), g = c.getContext('2d', { willReadFrequently: true });
  const T = []; for (let x = Math.floor(px / 512); x * 512 < px + n; x++) for (let y = Math.floor(py / 512); y * 512 < py + n; y++) T.push([x, y]); const B = await Promise.all(T.map(([x, y]) => bitmap(j, z, x, y))); T.forEach(([x, y], i) => B[i] && g.drawImage(B[i], Math.round(x * 512 - px), Math.round(y * 512 - py)));
  const src = g.getImageData(0, 0, n, n), P = rings(f); ['rgb', 'si'].forEach((lay, i) => { const v = cs[i], w = v.width = v.height = Math.round((v.clientWidth || 104) * Math.min(2, devicePixelRatio || 1)), q = v.getContext('2d'), im = new ImageData(new Uint8ClampedArray(src.data), n, n); paint(im.data, lay); g.putImageData(im, 0, 0); q.fillStyle = '#e3ebec'; q.fillRect(0, 0, w, w); q.imageSmoothingQuality = 'high'; q.drawImage(c, 0, 0, w, w);
    q.beginPath(); for (const o of P) o.forEach((p, k) => { const x = (p[0] - cx + r) / (2 * r) * w, y = (cy + r - p[1]) / (2 * r) * w; k ? q.lineTo(x, y) : q.moveTo(x, y); }); q.lineJoin = 'round'; q.strokeStyle = 'rgba(11,40,51,.75)'; q.lineWidth = w / 38; q.stroke(); q.strokeStyle = lay === 'rgb' ? '#ffe75a' : '#fff'; q.lineWidth = w / 85; q.stroke(); v.dataset.ok = 1; });
}

/* ---------- labels on the map (own type, own collision) ---------- */
const labels = [];
function addLabel(k, ll, text, minz, cls) {
  const e = el('div', 'lbl' + (cls ? ' ' + cls : '')), b = el('b'), v = el('i'); if (!k) e.append(b, v); e.style.opacity = 0; const box = el('div'); box.append(e); const m = new maplibregl.Marker({ element: box }).setLngLat(ll).addTo(map); box.removeAttribute('tabindex'); box.setAttribute('aria-hidden', 'true');
  const o = { k, ll, e, m, minz, set() { k ? e.textContent = text() : b.textContent = text(); o.w = 0; }, val() { const q = S.d[o.i], t = st.mode === 'img' || st.view === 'shor' || !q.ha ? '' : W.pct(n0(share(q, st.t))); if (v.textContent !== t) { v.textContent = t; o.w = 0; } } }; o.set(); labels.push(o); return o;
}
function placeLabels() {
  const z = map.getZoom(), C = map.getContainer().getBoundingClientRect(), boxes = []; for (const s of ['.say', '.mapctl']) { const b = $(s).getBoundingClientRect(); boxes.push([b.left - C.left - 4, b.top - C.top - 4, b.right - C.left + 4, b.bottom - C.top + 4]); }
  for (const o of labels) { let ok = z >= o.minz; if (ok) { const p = map.project(o.ll); if (p.x < -40 || p.y < -20 || p.x > C.width + 40 || p.y > C.height + 20) ok = false; else { if (!o.w) { o.w = o.e.offsetWidth; o.h = o.e.offsetHeight; } const r = [p.x - o.w / 2 - 3, p.y - o.h / 2 - 1, p.x + o.w / 2 + 3, p.y + o.h / 2 + 1]; ok = !boxes.some(b => r[0] < b[2] && r[2] > b[0] && r[1] < b[3] && r[3] > b[1]); if (ok) boxes.push(r); } } o.e.style.opacity = ok ? 1 : 0; }
}

/* ---------- render ---------- */
let want = 0, words = false, lastT = -99, tween = 0;
function render(full) { if (full) words = true; if (want) return; want = requestAnimationFrame(() => { want = 0; const i = Math.round(st.t); if (words || i !== lastT) { lastT = i; words = false; paintWords(); placeLabels(); hash(); showImg(!st.drag); } drawRiver(); map.triggerRepaint(); }); }
function glide(to, ms = 420, done) { cancelAnimationFrame(tween); const a = st.t, t0 = performance.now(); if (calm.matches) { st.t = to; render(true); done && done(); return; } const f = n => { const p = clamp((n - t0) / ms, 0, 1); st.t = p < 1 ? lerp(a, to, 1 - Math.pow(1 - p, 3)) : to; render(); if (p < 1) tween = requestAnimationFrame(f); else done && done(); }; tween = requestAnimationFrame(f); }
let playT = 0;
function setPlay(on) {
  st.play = on; clearTimeout(playT); document.body.classList.toggle('playing', on); $('#play').setAttribute('aria-label', on ? W.pause : W.play); $('#play').title = on ? W.pause : W.play; if (!on) return; cancelAnimationFrame(tween);
  if (st.mode === 'img') { let j = imgAt(st.t); if (j >= M.day.length - 1) j = M.day.findIndex(d => d >= R.a) - 1; const go = () => { if (!st.play) return; do j++; while (j < M.day.length && M.toza[j] < 50); if (j >= M.day.length) return setPlay(false); st.pick = j; st.t = M.day[j]; render(true); playT = setTimeout(go, 1900); }; go(); return; }
  if (st.view === 'shor') { st.view = 'holat'; st.focus = -1; pressed($('#view'), 'v', 'holat'); } if (st.t > TEND - .5 || st.t < R.a) st.t = R.a; let p = performance.now(); const f = n => { if (!st.play) return; st.t = Math.min(TEND, st.t + Math.min(80, n - p) * .0135); p = n; render(); if (st.t >= TEND) { setPlay(false); render(true); } else tween = requestAnimationFrame(f); }; tween = requestAnimationFrame(f);
}
function hash() { const s = st.sel, p = new URLSearchParams(), img = st.mode === 'img'; if (img) { p.set('s', M.sana[imgAt(st.t)]); if (st.lay === 'si') p.set('q', 'si'); } else { if (st.t < TEND) p.set('d', iso(Math.round(st.t))); if (st.view !== 'holat') p.set('v', st.view); } if (st.crop !== 1) p.set('e', st.crop); if (s.t === 'd') p.set('t', s.i + 1); if (s.t === 'f') p.set('f', s.i + 1); if (st.lang !== 'uz') p.set('l', st.lang); const h = p.toString(); history.replaceState(null, '', h ? '#' + h : location.pathname + location.search); }

/* ---------- choices ---------- */
const pressed = (box, key, v) => $$('button', box).forEach(b => b.setAttribute('aria-pressed', String(b.dataset[key]) === String(v)));
let own = false;                                       // the visitor has moved the map by hand
const look = ms => { const s = st.sel; own = false; if (s.t !== 'f') return fit(s.t === 'd' ? M.V[s.i].b : M.bbox, ms); const b = boxM(s.i); map.fitBounds([toLL(b[0], b[1]), toLL(b[2], b[3])], { padding: pad(70), maxZoom: Math.max(13.8, Math.min(15, map.getZoom())), duration: calm.matches ? 0 : ms || 800 }); };
const refit = () => { if (small() && !own) setTimeout(() => look(400), 80); };
function setMode(m, stay) { if (st.mode === m) { if (stay) render(true); return; } setPlay(false); if (narrow.matches) setMore(false); st.mode = m; st.focus = -1; pressed($('#tabs'), 'mode', m); $('#view').hidden = m === 'img'; $('#lay').hidden = m !== 'img'; if (m === 'img') { loadRas().catch(fail); if (!stay) { if (st.t >= TEND) { const c = st.sel.t === 'f' ? triple(st.sel.i) : null; st.pick = c && c.j[1] >= 0 ? c.j[1] : M.sana.findIndex(s => s.startsWith('2026-03-13')); } else st.pick = imgAt(st.t); st.t = M.day[st.pick]; } } else { st.pick = null; if (!stay) glide(TEND, 500); } render(true); if (!stay) refit(); }
async function select(s, move = true) {
  if (s.t === 'f') { await loadChunk(chunkOf(s.i)); }
  st.sel = s; st.focus = -1; const o = $('#scope option[value=f]'); if (o) o.remove(); $('#clear').hidden = s.t === 'r'; paintSaved();
  if (s.t === 'f') { const f = s.i, x = new Option(W.fieldN(A.ekin[f], A.ga[f] < 1 ? n2(A.ga[f]) : n1(A.ga[f]), dName(A.d[f])), 'f'); $('#scope').prepend(x); map.getSource('sel').setData(ringsLL(f)); buildTrio(); hist(f).then(b => { if (st.sel !== s) return; s.z = series(b, f); buildTrio(); render(true); }).catch(e => console.warn(e.message)); }
  else { map.getSource('sel').setData(s.t === 'd' ? M.bound.features[s.i] : EMPTY); buildTrio(); }
  $('#scope').value = s.t === 'd' ? s.i : s.t === 'f' ? 'f' : 'r'; $('#say').scrollTop = 0; if (move && narrow.matches) setMore(false); render(true); if (move) requestAnimationFrame(() => look());
}
/* a click on a field takes it, a second click lets it go; neither changes the zoom */
let back = { t: 'r' };                                 // the area to return to when a field is let go
const letGo = () => { own = true; return select(st.sel.t === 'f' ? back : { t: 'r' }, false); };
const hold = (f, move) => { if (st.sel.t !== 'f') back = st.sel; return select({ t: 'f', i: f }, move); };
const pick = f => st.sel.t === 'f' && st.sel.i === f ? letGo() : hold(f, false).then(() => uncover(f));
const uncover = f => requestAnimationFrame(() => requestAnimationFrame(() => {      // the panel has grown over the field: slide the map aside, same zoom
  if (st.sel.t !== 'f' || st.sel.i !== f) return; const b = boxM(f), c = map.project(toLL((b[0] + b[2]) / 2, (b[1] + b[3]) / 2)), m = map.getContainer().getBoundingClientRect(), s = $('.say').getBoundingClientRect(), x = c.x + m.left, y = c.y + m.top;
  if (x > s.right + 8 || x < s.left || y < s.top || y > s.bottom + 12) return; const to = narrow.matches ? [0, y - Math.min(s.bottom + 50, (s.bottom + m.bottom) / 2)] : [x - s.right - 90, 0]; map.panBy(to, { duration: calm.matches ? 0 : 350 });
}));
const mid = () => { const p = pad(0), c = map.getContainer(); return [(p.left + c.clientWidth - p.right) / 2, (p.top + c.clientHeight - p.bottom) / 2]; };       // middle of the part of the map that the panel leaves free
const goTo = (c, z, ms = 800) => { const m = mid(), e = map.getContainer(); own = true; map.easeTo({ center: c, zoom: z, offset: [m[0] - e.clientWidth / 2, m[1] - e.clientHeight / 2], duration: calm.matches ? 0 : ms }); };

/* ---------- saved fields and places (kept in this browser only) ---------- */
const KEY = 'shor-yuvish:saqlangan'; let saved = [], keep = true;
const readSaved = () => { try { const v = JSON.parse(localStorage.getItem(KEY) || '[]'); saved = Array.isArray(v) ? v.filter(o => o && Array.isArray(o.c) && o.c.length === 2 && o.c.every(Number.isFinite)) : []; } catch (e) { saved = []; } };
const writeSaved = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)); keep = true; } catch (e) { keep = false; } paintSaved(); };
const isF = o => o.f >= 0 && o.f < M.n && Math.abs(A.ga[o.f] - o.ga) < .006;                       // still the same field in the data
const nameOf = o => o.n || (isF(o) ? `${I18N.cap(W.crop[A.ekin[o.f]])}, ${W.ha(A.ga[o.f] < 1 ? n2(A.ga[o.f]) : n1(A.ga[o.f]))}` : W.placeN(o.k || 1));
const subOf = o => { if (isF(o)) return `${dName(A.d[o.f])} · ${W.holat[H(o.f)]}`; const d = distAt({ lng: o.c[0], lat: o.c[1] }); return `${d >= 0 ? dName(d) + ' · ' : ''}${num(o.c[1], 4, W.dec, '')}, ${num(o.c[0], 4, W.dec, '')}`; };
const heldAt = () => st.sel.t === 'f' ? saved.findIndex(o => isF(o) && o.f === st.sel.i) : -1;
function paintSaved() {
  const b = $('#mark'), on = heldAt() >= 0, t = on ? W.unsave : W.save; b.hidden = st.sel.t !== 'f'; b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', t); b.title = t; const n = $('#savedN'); n.textContent = saved.length; n.hidden = !saved.length;
  const s = map && map.getSource('bm'); s && s.setData({ type: 'FeatureCollection', features: saved.map(o => ({ type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: o.c } })) });
}
function toggleSaved() { const i = heldAt(); if (i >= 0) saved.splice(i, 1); else { const f = st.sel.i, b = boxM(f); saved.push({ f, ga: +A.ga[f].toFixed(2), c: toLL((b[0] + b[2]) / 2, b[3]).map(v => +v.toFixed(6)), n: '' }); } writeSaved(); }
function openSaved(o) { $('#sheetSaved').close(); if (isF(o)) return hold(o.f, true); if (st.sel.t === 'f') letGo(); goTo(o.c, o.z || 13); }
const pinAt = p => saved.find(o => { const q = map.project(o.c); return Math.abs(p.x - q.x) < 11 && p.y - q.y < 3 && p.y - q.y > -27; });
function buildSaved(edit) {
  const ico = (d, t, c) => { const b = el('button', 'x ' + c); b.type = 'button'; b.title = t; b.setAttribute('aria-label', t); b.innerHTML = `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="${d}"/></svg>`; return b; };
  const add = el('button', 'cta', W.savePlace); add.type = 'button'; add.onclick = () => { const c = map.unproject(mid()), o = { c: [+c.lng.toFixed(6), +c.lat.toFixed(6)], z: +map.getZoom().toFixed(2), k: Math.max(0, ...saved.map(o => o.k || 0)) + 1, n: '' }; saved.push(o); writeSaved(); buildSaved(o); };
  const ul = el('ul', 'saved'); let foc = null;
  saved.slice().reverse().forEach(o => {
    const li = el('li'), a = el('a', 'go'), nm = el('b', '', nameOf(o)); a.href = isF(o) ? '#f=' + (o.f + 1) : `#c=${o.c.join(',')},${o.z || 13}`; a.append(nm, el('span', '', subOf(o))); a.onclick = e => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); openSaved(o); };
    const ren = ico('M4 16l.8-3.4L13 4.4l2.6 2.6-8.2 8.2z', W.rename, 'ren'), del = ico('M5 5l10 10M15 5L5 15', W.del, 'del');
    const write = () => { const i = el('input'); i.type = 'text'; i.maxLength = 60; i.value = nameOf(o); i.setAttribute('aria-label', W.rename); let done = false; const end = ok => { if (done) return; done = true; const v = i.value.trim(); if (ok && v && v !== nameOf(o)) { o.n = v; writeSaved(); } nm.textContent = nameOf(o); i.replaceWith(a); ren.hidden = false; }; i.onkeydown = e => { if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); end(e.key === 'Enter'); a.focus(); } }; i.onblur = () => end(true); a.replaceWith(i); ren.hidden = true; return i; };
    ren.onclick = () => { const i = write(); i.focus(); i.select(); };
    del.onclick = () => { const at = saved.indexOf(o); if (at < 0) return; saved.splice(at, 1); writeSaved(); const u = el('button', 'undo', W.undo); u.type = 'button'; u.onclick = () => { saved.splice(Math.min(at, saved.length), 0, o); writeSaved(); li.className = ''; li.replaceChildren(a, ren, del); a.focus(); }; li.className = 'gone'; li.replaceChildren(el('span', '', W.gone(nameOf(o))), u); u.focus(); };
    li.append(a, ren, del); if (o === edit) foc = write(); ul.append(li);
  });
  $('#savedBody').replaceChildren(add, saved.length ? ul : el('p', 'none', W.savedNo), el('p', 'note', keep ? W.savedNote : W.saveBad)); if (foc) { foc.focus(); foc.select(); }
}
function setCrop(c) { st.crop = c; st.focus = -1; $('#crop').value = c; stats(); layer && layer.setVis(); render(true); }
const pad = p => { const r = st.sel.t === 'r'; if (flat.matches) return { top: 12, left: 14, right: r ? 14 : 58, bottom: 26 }; if (narrow.matches) { const h = $('.say').getBoundingClientRect().height, H_ = $('#map').clientHeight; return { top: Math.min(h + 12, H_ - 110), left: 14, right: r ? 14 : 58, bottom: 26 }; } return { top: p, bottom: p, right: p + 30, left: 400 + p }; };
const fit = (b, ms = 800) => map.fitBounds([[b[0], b[1]], [b[2], b[3]]], { padding: pad(26), duration: calm.matches ? 0 : ms });
function setLang(l) {
  st.lang = l; W = L[l]; document.documentElement.lang = l; document.title = W.title; pressed($('#lang'), 'l', l); $$('[data-t]').forEach(e => { e.textContent = W[e.dataset.t] || ''; }); $$('[data-ta]').forEach(e => { e.setAttribute('aria-label', W[e.dataset.ta] || ''); if (e.tagName === 'BUTTON') e.title = W[e.dataset.ta] || ''; }); $('#flow').setAttribute('aria-label', W.flowLabel); $('#play').setAttribute('aria-label', W.play); setMore(document.body.classList.contains('open'));
  if (!live) { loadWords(); return; } const s = $('#scope'), cs = $('#crop'), by = (a, b) => a[1].localeCompare(b[1], l); s.replaceChildren(new Option(W.region, 'r'), ...M.V.map((v, i) => [i, dName(i)]).sort(by).map(([i, n]) => new Option(n, i))); cs.replaceChildren(new Option(I18N.cap(W.crop[1]), 1), new Option(W.allCrops, -1), ...W.crop.map((n, i) => [i, I18N.cap(n)]).filter(v => v[0] !== 1 && v[0] !== 0).sort(by).map(([i, n]) => new Option(n, i)), new Option(I18N.cap(W.crop[0]), 0)); cs.value = st.crop;
  for (const o of labels) o.set(); select(st.sel, false); if ($('#sheetDist').open) buildDist(); if ($('#sheetHow').open) buildHow(); if ($('#sheetSaved').open) buildSaved();
}
const setMore = on => { document.body.classList.toggle('open', on); $('#more').textContent = on ? W.less : W.more; $('#more').setAttribute('aria-expanded', on); };
function buildDist() {
  stats(); const t = el('table'), h = el('tr'); W.dCols.forEach((x, j) => { const e = el('th', [1, 4, 5].includes(j) ? 'wd' : '', x); e.scope = 'col'; h.append(e); }); const th = el('thead'); th.append(h); const tb = el('tbody');
  const row = (n, q, sel, tot) => { const r = el('tr', tot ? 'tot' : ''), td = el('td'), b = el('button', '', n), k = v => v > 0 && v < 50 ? '<' + n1(.1) : n1(v / 1e3), p = q.h[2] / q.ha * 100, c = el('td', 'sh'), i = el('i'); b.type = 'button'; b.onclick = () => { $('#sheetDist').close(); if (st.mode !== 'map') setMode('map'); select(sel); }; td.append(b); i.style.width = p * .56 + 'px'; c.append(i, W.pct(n0(p))); r.append(td, el('td', 'wd', k(q.ha)), el('td', '', k(q.h[2])), c, el('td', 'wd', k(q.h[1])), el('td', 'wd', k(q.h[0])), el('td', '', q.h[2] > 0 ? W.davr[peak(q)] : '')); tb.append(r); };
  if (S.r.ha) row(W.region, S.r, { t: 'r' }, true); M.V.map((v, i) => i).filter(i => S.d[i].ha >= 1).sort((a, b) => S.d[b].h[2] - S.d[a].h[2]).forEach(i => row(dName(i), S.d[i], { t: 'd', i })); t.append(th, tb); const wr = el('div'); wr.style.overflowX = 'auto'; wr.append(t); $('#distBody').replaceChildren(el('p', 'lab', st.crop < 0 ? W.allCrops : I18N.cap(W.crop[st.crop])), wr, el('p', 'note', W.raw));
}
function buildHow() { $('#howBody').innerHTML = HOW[st.lang](M, { n0, n1, n2, W, rgb }); }
let live = false, pct = 0, why = '';
const loadWords = () => { $('#loadTxt').textContent = why ? W[why] : W.loading(pct); };
function fail(e) { console.error(e); why = /webgl|DecompressionStream/i.test(e.message) ? 'noGl' : 'loadFail'; loadWords(); $('#load').classList.remove('off'); $('.bar').hidden = true; }
const lib = () => new Promise((ok, no) => { const s = $('#gl'), bad = () => no(new Error('the map library did not arrive')); if (window.maplibregl) ok(); else if (s.dataset.bad) bad(); else { s.addEventListener('load', ok); s.addEventListener('error', bad); } });

/* ---------- start ---------- */
async function start() {
  const q = new URLSearchParams(location.hash.slice(1)); setLang(['uz', 'en', 'ru'].includes(q.get('l')) ? q.get('l') : 'uz'); if (!document.createElement('canvas').getContext('webgl2')) throw new Error('webgl2'); if (!window.DecompressionStream) throw new Error('DecompressionStream');
  M = await (await fetch('d/meta.json', { cache: 'no-cache' })).json(); M.day = M.sana.map(dayOf); const tot = M.chunk.reduce((a, c) => a + c[7], 0) + M.ab; let got = 0; const more = n => { got += n; pct = Math.min(99, Math.round(100 * got / tot)); if (!why) loadWords(); $('#loadBar').style.width = pct + '%'; };
  const [a, base] = await Promise.all([raw('d/a.bin'), fetch('d/base.json?v=' + M.v).then(r => r.json()), lib()]); A = unpackAttr(a); more(M.ab); if (q.has('e')) { const e = +q.get('e'); if (e >= -1 && e < 12) st.crop = e; } stats();
  maplibregl.addProtocol('sr', async p => { const m = p.url.match(/^sr:\/\/(\w+)\/(\d+)\/(\d+)\/(\d+)\/(\d+)/); const b = await tile(+m[2], +m[3], +m[4], +m[5], m[1]); return { data: b || await createImageBitmap(new ImageData(1, 1)) }; });
  map = new maplibregl.Map({ container: 'map', antialias: true, attributionControl: false, dragRotate: false, pitchWithRotate: false, touchPitch: false, minZoom: Math.min(screen.width, screen.height) < 600 || small() ? 5 : 6, maxZoom: 17, bounds: [[M.bbox[0], M.bbox[1]], [M.bbox[2], M.bbox[3]]], fitBoundsOptions: { padding: pad(26) }, maxBounds: [[53.5, 38.6], [66, 46.2]], style: { version: 8, sources: {}, layers: [{ id: 'bg', type: 'background', paint: { 'background-color': '#f6f8f7' } }] } }); $('#map').map = map; map.touchZoomRotate.disableRotation(); map.keyboard.disableRotation();
  await new Promise(r => map.on('load', r)); const src = (id, d) => map.addSource(id, { type: 'geojson', data: d }), line = (id, s, color, width, filter, extra) => map.addLayer({ id, type: 'line', source: s, ...(filter ? { filter } : {}), layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': color, 'line-width': width, ...extra } }), zw = (...a) => ['interpolate', ['linear'], ['zoom'], ...a];
  src('bound', M.bound); for (const k of ['water', 'river', 'canal', 'road', 'rail']) src(k, base[k]); src('sel', EMPTY); src('hov', EMPTY);
  map.addLayer({ id: 'land', type: 'fill', source: 'bound', paint: { 'fill-color': '#e6ecea', 'fill-antialias': false } }); map.addLayer({ id: 'water', type: 'fill', source: 'water', paint: { 'fill-color': '#b9e0e8' } });
  layer = new Fields(); map.addLayer(layer);
  line('rail', 'rail', '#a3b2b7', zw(8, .6, 13, 1.6), null, { 'line-dasharray': [4, 2] }); line('road1c', 'road', '#fff', zw(7, .8, 11, 3, 15, 8), ['==', ['get', 'r'], 1], { 'line-opacity': .85 }); line('road1', 'road', '#9fb0b5', zw(7, .4, 11, 1.1, 15, 4), ['==', ['get', 'r'], 1]); map.addLayer({ id: 'road2', type: 'line', source: 'road', minzoom: 10.2, filter: ['==', ['get', 'r'], 2], paint: { 'line-color': '#b6c3c7', 'line-width': zw(10, .5, 15, 3) } });
  map.addLayer({ id: 'canal2', type: 'line', source: 'canal', minzoom: 10, filter: ['==', ['get', 'r'], 2], paint: { 'line-color': '#5fb9cc', 'line-width': zw(10, .5, 15, 2.6), 'line-opacity': .8 } }); line('canal1', 'canal', '#35a7bf', zw(7, .5, 11, 1.7, 15, 5), ['==', ['get', 'r'], 1]);
  line('river', 'river', '#0099b5', zw(6, 1.2, 9, 2.6, 12, 4, 15, 8), null, { 'line-opacity': .8 }); line('bnd', 'bound', '#fff', zw(7, 1.2, 12, 3)); line('bnd2', 'bound', '#5c737b', zw(7, .5, 12, 1.1)); line('hov1', 'hov', '#0b2833', 2); line('sel0', 'sel', '#fff', zw(8, 5, 13, 6)); line('sel1', 'sel', '#0b2833', zw(8, 2.2, 13, 3));
  { const v = el('canvas'), c = v.getContext('2d'); v.width = 44; v.height = 56; c.scale(2, 2); c.beginPath(); c.moveTo(3, 3); c.lineTo(19, 3); c.lineTo(19, 26); c.lineTo(11, 20); c.lineTo(3, 26); c.closePath(); c.lineJoin = 'round'; c.strokeStyle = '#fff'; c.lineWidth = 4; c.stroke(); c.fillStyle = '#ce1126'; c.fill(); map.addImage('pin', c.getImageData(0, 0, 44, 56), { pixelRatio: 2 }); }
  src('bm', EMPTY); map.addLayer({ id: 'bm', type: 'symbol', source: 'bm', layout: { 'icon-image': 'pin', 'icon-anchor': 'bottom', 'icon-allow-overlap': true, 'icon-ignore-placement': true } });
  M.V.forEach((v, i) => { const o = addLabel(0, v.c, () => dName(i).replace(/ (tumani|shahri|district|city|район)$/, '').replace(/^город /, ''), 6, ''); o.i = i; o.ha = v.ha; }); labels.sort((x, y) => y.ha - x.ha); base.place.features.sort((x, y) => x.properties.k - y.properties.k || y.properties.pop - x.properties.pop).forEach(f => { const p = f.properties; addLabel(p.k === 3 ? 2 : 1, f.geometry.coordinates, () => p.n[LI[st.lang]] || p.n[0], p.k === 1 ? 9.4 : p.k === 2 ? 10 : 11.2, p.k === 3 ? 'vil' : 'twn'); });
  readSaved(); wire(); layoutRiver(); live = true; document.body.dataset.ready = 1; const v = q.get('v'); if (['davr', 'shor'].includes(v)) { st.view = v; pressed($('#view'), 'v', v); } if (q.has('d')) { const d = dayOf(q.get('d')); if (d >= 0 && d <= TEND) st.t = d; }
  setLang(st.lang); $('#load').classList.add('mini'); const fi = +q.get('f') - 1, di = +q.get('t') - 1; if (fi >= 0 && fi < M.n) await select({ t: 'f', i: fi }); else if (di >= 0 && di < M.V.length) select({ t: 'd', i: di }); const sj = M.sana.indexOf(q.get('s')); if (sj >= 0) { st.pick = sj; st.t = M.day[sj]; if (q.get('q') === 'si') { st.lay = 'si'; pressed($('#lay'), 'v', 'si'); } setMode('img', true); }
  const pc = (q.get('c') || '').split(',').map(Number); if (pc.length === 3 && pc.every(Number.isFinite) && Math.abs(pc[1]) < 85) goTo([pc[0], pc[1]], clamp(pc[2], 5, 17), 0);
  else if (small()) requestAnimationFrame(() => requestAnimationFrame(() => look(0))); if (document.fonts) document.fonts.ready.then(() => { for (const o of labels) o.w = 0; render(true); });
  const todo = M.chunk.map((_, c) => c), pull = async () => { while (todo.length) { const c = todo.shift(); await loadChunk(c); more(M.chunk[c][7]); await new Promise(r => setTimeout(r)); } }; await Promise.all([1, 2, 3, 4, 5, 6].map(pull)); $('#load').classList.add('off'); document.body.dataset.all = 1; setTimeout(() => loadRas().catch(() => {}), 1500);
}
function wire() {
  $('#tabs').onclick = e => { const b = e.target.closest('button'); b && setMode(b.dataset.mode); };
  $('#view').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.v === 'shor') setPlay(false); st.view = b.dataset.v; st.focus = -1; pressed($('#view'), 'v', st.view); render(true); };
  $('#lay').onclick = e => { const b = e.target.closest('button'); if (!b) return; st.lay = b.dataset.v; pressed($('#lay'), 'v', st.lay); render(true); };
  $('#scope').onchange = e => { const v = e.target.value; if (v !== 'f') select(v === 'r' ? { t: 'r' } : { t: 'd', i: +v }); }; $('#crop').onchange = e => { const c = +e.target.value; setCrop(c); };
  $('#clear').onclick = e => { letGo(); if (!e.detail) $('#scope').focus(); }; $('#mark').onclick = toggleSaved; addEventListener('storage', e => { if (e.key === KEY) { readSaved(); paintSaved(); if ($('#sheetSaved').open) buildSaved(); } });
  $('#more').onclick = () => { setMore(!document.body.classList.contains('open')); placeLabels(); }; $('#play').onclick = () => setPlay(!st.play); $('#zin').onclick = () => map.zoomIn(); $('#zout').onclick = () => map.zoomOut(); $('#home').onclick = () => select({ t: 'r' });
  for (const [b, s, f] of [['#openDist', '#sheetDist', buildDist], ['#openHow', '#sheetHow', buildHow], ['#openSaved', '#sheetSaved', () => buildSaved()]]) $(b).onclick = () => { f(); $(s).showModal(); $('.sbody', $(s)).scrollTop = 0; }; $$('.sheet').forEach(s => { s.onclick = e => { if (e.target === s || e.target.closest('[data-close]')) s.close(); }; });
  const fl = $('#flow'), at = e => clamp(Xi(e.clientX - fl.getBoundingClientRect().left), R.a, TEND), mv = e => { const t = at(e); if (st.mode === 'img') { st.pick = null; const j = imgAt(t); st.pick = j; st.t = M.day[j]; } else st.t = t > TEND - 1.5 ? TEND : t; render(); };
  fl.addEventListener('pointerdown', e => { st.drag = true; R.hv = null; setPlay(false); cancelAnimationFrame(tween); fl.setPointerCapture(e.pointerId); mv(e); }); fl.addEventListener('pointermove', e => { if (st.drag) return mv(e); if (e.pointerType !== 'mouse') return; const i = Math.round(at(e)); if (i !== R.hv) { R.hv = i; render(); } }); fl.addEventListener('pointerleave', () => { R.hv = null; render(); });
  for (const n of ['pointerup', 'pointercancel']) fl.addEventListener(n, () => { if (st.drag) { st.drag = false; st.t = Math.round(st.t); render(true); } });
  fl.addEventListener('keydown', e => { const k = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -10, PageUp: 10 }[e.key], hm = e.key === 'Home' ? -999 : e.key === 'End' ? 999 : 0; if (!k && !hm) return; e.preventDefault(); setPlay(false); if (st.mode === 'img') { const j = clamp(imgAt(st.t) + (hm || Math.sign(k) * (Math.abs(k) > 1 ? 4 : 1)), Math.max(0, M.day.findIndex(d => d >= R.a)), M.day.length - 1); st.pick = j; st.t = M.day[j]; render(true); } else glide(clamp(Math.round(st.t) + (hm || k), R.a, TEND), 180); });
  map.on('movestart', e => { if (e.originalEvent) own = true; }); map.on('moveend', placeLabels); map.on('zoom', placeLabels); let hv = null; const tip = $('#tip'), near = () => map.getZoom() >= 10.4;
  map.on('mousemove', e => { const o = pinAt(e.point); if (o) { map.getCanvas().style.cursor = 'pointer'; if (hv !== o) { hv = o; map.getSource('hov').setData(EMPTY); tip.replaceChildren(el('b', '', nameOf(o)), subOf(o)); } tip.hidden = false; tip.style.left = map.getContainer().offsetLeft + clamp(e.point.x, 100, map.getContainer().clientWidth - 100) + 'px'; tip.style.top = Math.max(70, e.point.y - 14) + 'px'; return; }
    const f = near() ? fieldAt(e.lngLat) : -1, d = f < 0 && !near() ? distAt(e.lngLat) : -1, k = f >= 0 ? 'f' + f : d >= 0 ? 'd' + d : ''; map.getCanvas().style.cursor = k ? 'pointer' : ''; if (k !== hv) { hv = k; map.getSource('hov').setData(f >= 0 ? ringsLL(f) : d >= 0 ? M.bound.features[d] : EMPTY); if (f >= 0) { const w = A.bosh[f] !== 255 && H(f) >= 1 && H(f) <= 3; tip.replaceChildren(el('b', '', st.view === 'shor' && st.mode === 'map' ? I18N.cap(W.shor[SH(f)]) : W.holat[H(f)]), `${I18N.cap(W.crop[A.ekin[f]])} · ${W.ha(A.ga[f] < 1 ? n2(A.ga[f]) : n1(A.ga[f]))}${w ? ' · ' + W.date(iso(A.bosh[f])) : ''}`); } } tip.hidden = f < 0; if (f < 0) return; tip.style.left = map.getContainer().offsetLeft + clamp(e.point.x, 100, map.getContainer().clientWidth - 100) + 'px'; tip.style.top = Math.max(70, e.point.y) + 'px'; });
  map.on('mouseout', () => { hv = null; tip.hidden = true; map.getSource('hov').setData(EMPTY); });
  map.on('click', e => {                                // a click may bring the map nearer, never farther
    const o = pinAt(e.point); if (o && isF(o) && near()) return pick(o.f); if (o && !near()) return openSaved(o); if (near()) { const f = fieldAt(e.lngLat); if (f >= 0) pick(f); return; } const d = distAt(e.lngLat), z = map.getZoom(); if (d < 0) return;
    if (st.sel.t === 'd' && st.sel.i === d) return goTo(e.lngLat, Math.max(z, 11.2)); const b = M.V[d].b, c = map.cameraForBounds([[b[0], b[1]], [b[2], b[3]]], { padding: pad(26) }); select({ t: 'd', i: d }, !c || c.zoom > z);
  });
  map.on('dblclick', e => { if (near() && fieldAt(e.lngLat) >= 0) e.preventDefault(); });
  let ww = innerWidth; addEventListener('resize', () => { layoutRiver(); render(true); if (ww !== innerWidth) { ww = innerWidth; refit(); } }); addEventListener('keydown', e => { if (e.key === 'Escape' && !$('dialog[open]') && st.sel.t !== 'r') $('#clear').click(); });
}
$('#lang').onclick = e => { const b = e.target.closest('button'); b && setLang(b.dataset.l); };       // works while the data is still on its way
start().catch(fail);
})();
