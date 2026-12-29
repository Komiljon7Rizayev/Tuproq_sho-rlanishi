'use strict';
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, f) => a + (b - a) * f;
const calm = matchMedia('(prefers-reduced-motion:reduce)'), narrow = matchMedia('(max-width:760px) and (orientation:portrait),(max-width:760px) and (min-height:481px)'), flat = matchMedia('(max-height:480px) and (orientation:landscape)'), small = () => narrow.matches || flat.matches;
const cut = earcut.default || earcut, { L, LI, num } = I18N, HM = 20037508.342789244;
const K0 = Date.UTC(2025, 9, 1), T0 = 61, TEND = 170, TMAX = 211, iso = d => new Date(K0 + d * 864e5).toISOString().slice(0, 10), dayOf = s => Math.round((Date.parse(s.slice(0, 10)) - K0) / 864e5);       // day 0 is 1 October 2025; leaching is counted from 1 December (61) to 20 March (170), later images only show the field after the water
const REG = new URLSearchParams(location.hash.slice(1)).get('h') === 'sirdaryo' ? 'sir' : 'qqr', DIR = `d/${REG}/`;
let W = { ...L.uz, ...L.uz.hud[REG] }, M = null, A = null, map = null, layer = null, G = [];
const st = { lang: 'uz', mode: 'map', view: 'holat', ix: 'keyin', lay: 'rgb', full: true, t: TEND, crop: 1, sel: { t: 'r' }, focus: -1, play: false };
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
  const n = M.n, o = {}; M.ustun.forEach((k, i) => { o[k] = b.subarray(i * n, (i + 1) * n); }); o.d = new Uint8Array(n); for (const k of ['ga', 'tz', 'v0', 'v1', 'so']) o[k] = new Float32Array(n); o.c = new Uint32Array(n);
  const q = (a, b) => { const v = a | b << 8; return v === 65535 ? NaN : v; };
  for (let i = 0; i < n; i++) { o.d[i] = M.tm[o.tuman[i]]; o.ga[i] = (o.ga0[i] | o.ga1[i] << 8) / 100; o.tz[i] = (o.tz0[i] | o.tz1[i] << 8) / 100; o.v0[i] = q(o.v00[i], o.v01[i]) / 1e4; o.v1[i] = q(o.v10[i], o.v11[i]) / 1e4; o.so[i] = (q(o.so0[i], o.so1[i]) - 32768) / 1e4; o.c[i] = o.c0[i] | o.c1[i] << 8 | o.c2[i] << 16; } return o;
}
function unpackGeom(b, c) {                                 // one block of fields: outlines as steps from point to point, cut into triangles here
  const [nf, nr, nv] = new Uint32Array(b.slice(0, 12).buffer); let o = 12; const take = n => b.subarray(o, o += n), rc = take(nf), r0 = take(nr), r1 = take(nr), x0 = take(nv), x1 = take(nv), y0 = take(nv), y1 = take(nv);
  const vx = new Uint16Array(4 * nv), R0 = new Uint32Array(nf + 1), V0 = new Uint32Array(nr + 1), bb = new Uint16Array(4 * nf), lin = new Uint16Array(2 * nv), tc = new Float32Array(2 * nf), tri = []; let v = 0, r = 0, x = 0, y = 0;
  for (let f = 0; f < nf; f++) {
    R0[f] = r; let big = -1, ax = 65535, ay = 65535, bx = 0, by = 0; const parts = [];
    for (let q = 0; q < rc[f]; q++, r++) {
      V0[r] = v; const n = r0[r] | r1[r] << 8, vs = v; let a = 0;
      for (let i = 0; i < n; i++, v++) { x = (x + (x0[v] | x1[v] << 8)) & 65535; y = (y + (y0[v] | y1[v] << 8)) & 65535; vx[4 * v] = x; vx[4 * v + 1] = y; vx[4 * v + 2] = f; if (x < ax) ax = x; if (x > bx) bx = x; if (y < ay) ay = y; if (y > by) by = y; lin[2 * v] = v; lin[2 * v + 1] = i === n - 1 ? vs : v + 1; }
      for (let i = vs, j = v - 1; i < v; j = i++) a += (vx[4 * j] - vx[4 * i]) * (vx[4 * j + 1] + vx[4 * i + 1]); parts.push([vs, v, a]);
    }
    const sg = Math.sign(parts[0][2]), out = []; for (const p of parts) if (!out.length || Math.sign(p[2]) === sg) out.push([p]); else out[out.length - 1].push(p);
    for (const po of out) { const cc = [], h = [], id = []; for (const p of po) { if (p !== po[0]) h.push(cc.length / 2); for (let i = p[0]; i < p[1]; i++) { cc.push(vx[4 * i], vx[4 * i + 1]); id.push(i); } } const e = cut(cc, h.length ? h : null, 2); for (let i = 0; i < e.length; i++) tri.push(id[e[i]]); for (let i = 0; i < e.length; i += 3) { const [a, b, c] = [id[e[i]], id[e[i + 1]], id[e[i + 2]]], q = Math.abs((vx[4 * b] - vx[4 * a]) * (vx[4 * c + 1] - vx[4 * a + 1]) - (vx[4 * c] - vx[4 * a]) * (vx[4 * b + 1] - vx[4 * a + 1])); if (q > big) { big = q; tc[2 * f] = (vx[4 * a] + vx[4 * b] + vx[4 * c]) / 3; tc[2 * f + 1] = (vx[4 * a + 1] + vx[4 * b + 1] + vx[4 * c + 1]) / 3; } } }
    bb.set([ax, ay, bx, by], 4 * f);
  }
  R0[nf] = r; V0[nr] = v; const k = M.chunk[c]; return { f0: k[0], nf, ox: k[3], oy: k[4], w: k[5], h: k[6], vx, R0, V0, bb, lin, tc, cp: new Float32Array(2 * nf).fill(-1), tri: new Uint16Array(tri) };
}
const chunkP = [], chunkOf = f => { let a = 0, b = M.chunk.length - 1; while (a < b) { const m = (a + b + 1) >> 1; M.chunk[m][0] <= f ? a = m : b = m - 1; } return a; };
const loadChunk = c => chunkP[c] ||= raw(`${DIR}g/${String(c).padStart(2, '0')}.bin`).then(b => { G[c] = unpackGeom(b, c); layer && layer.add(c); if (settle(c)) paintSaved(); });
const hists = {}, hist = f => hists[f >> 10] ||= raw(`${DIR}h/${f >> 10}.bin`);
const series = (b, f) => { const k = f & 1023, n = Math.min(1024, M.n - (f >> 10 << 10)), S = M.sana.length; return M.sana.map((s, j) => { const w = b[j * n + k], i = b[S * n + j * n + k] | b[2 * S * n + j * n + k] << 8, v = b[3 * S * n + j * n + k]; return { j, d: M.day[j], w: w === 255 ? null : w, si: i === 65535 ? null : i / 1e4, nd: v === 255 ? null : (v - 100) / 100 }; }); };
const odd = (v, i) => H(i) === 7 && v.w >= 20 && v.d <= TEND;       // a weak sign of water on one day only: damp soil, not counted as leaching
const satDays = (i, W) => { const a = []; for (let k = 0; k < 8; k++) { const d = A['sd' + k][i], b = A['ss' + k][i]; if (d === 255) break; a.push([iso(d), [1, 2, 4, 8].filter(x => b & x).map(x => W.sat[x]).join(' + ')]); } return a; };
const wetDays = (z, i) => { const p = z.filter(v => v.w != null && v.d >= A.bosh[i] && v.d <= A.oxir[i]), q = p.filter(v => v.w >= 20); return (q.length ? q : p.filter(v => v.w >= 10)).map(v => M.sana[v.j]); };
const H = f => A.h[f] & 7 | A.h[f] >> 3 & 8, sure = f => A.h[f] >> 3 & 3, SH = f => A.sh[f] & 7;

/* ---------- colours ---------- */
const rgb = c => `rgb(${c})`, NONE = [206, 212, 209], SIR = [[255, 255, 229], [254, 227, 145], [254, 153, 41], [204, 76, 2], [102, 37, 6]], SI0 = .06, SI1 = .24, DIV = [[1, 102, 94], [128, 205, 193], [240, 240, 236], [223, 168, 106], [140, 81, 10]], DF = .1;
/* natural colour is shown sharper and with more contrast; the stored values and the index are not touched */
const SHARP = [.9, .4], TONE = .4, SAT = 1.12;                // fine detail, wide detail, contrast curve, colour strength
const lutC = new Uint8Array(256), lutS = new Float32Array(256), lutI = new Uint32Array(256);
for (let i = 0; i < 256; i++) { const r = (Math.pow(i / 255, 1 / .6) * 4400 + 100) / 1e4; lutC[i] = Math.round(255 * Math.pow(clamp((r - .02) / .26, 0, 1), .8)); lutS[i] = Math.sqrt(r); const q = i / 255 * 4, a = Math.min(3, q | 0), c = SIR[a].map((v, j) => Math.round(lerp(v, SIR[a + 1][j], q - a))); lutI[i] = (255 << 24 | c[2] << 16 | c[1] << 8 | c[0]) >>> 0; }
function crisp(d, n) {                                       // the same look as on the map, for the small field pictures
  const s = Float32Array.from(d, v => v / 255), R = (x, y, k) => s[4 * (clamp(y, 0, n - 1) * n + clamp(x, 0, n - 1)) + k], W = [[2, 1], [5, 4]];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = 4 * (y * n + x), v = [0, 0, 0];
    for (let k = 0; k < 3; k++) { const c = s[i + k]; let u = 0; W.forEach(([e, g], j) => { u += SHARP[j] * (c - (R(x + e, y, k) + R(x - e, y, k) + R(x, y + e, k) + R(x, y - e, k) + R(x + g, y + g, k) + R(x - g, y - g, k) + R(x + g, y - g, k) + R(x - g, y + g, k)) / 8); }); u = clamp(c + clamp(u, -.1, .1), 0, 1); v[k] = lerp(u, u * u * (3 - 2 * u), TONE); }
    const l = .3 * v[0] + .59 * v[1] + .11 * v[2]; for (let k = 0; k < 3; k++) d[i + k] = Math.round(255 * clamp(lerp(l, v[k], SAT), 0, 1)); }
}
function paint(d, lay) {                                    // stored colour -> natural colour, or the salinity index: root(blue x red)
  if (lay === 'rgb') { for (let i = 0; i < d.length; i += 4) { d[i] = lutC[d[i]]; d[i + 1] = lutC[d[i + 1]]; d[i + 2] = lutC[d[i + 2]]; } crisp(d, Math.sqrt(d.length / 4)); return; }
  const u = new Uint32Array(d.buffer); for (let i = 0; i < u.length; i++) { const a = d[4 * i + 3]; if (a) u[i] = (lutI[clamp((lutS[d[4 * i]] * lutS[d[4 * i + 2]] - SI0) / (SI1 - SI0) * 255, 0, 255) | 0] & 0xffffff | a << 24) >>> 0; }
}
/* ---------- satellite images: one packed file per date, read piece by piece ---------- */
/* two sets: r = cut along the fields (sharper), u = the whole area, uncut */
let RA = null, rasP = null, UA = null, uaP = null; const bits = new Map(), canvas = (w, h) => { if (window.OffscreenCanvas) return new OffscreenCanvas(w, h); const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const tk = (z, x, y) => (z * 8192 + x) * 8192 + y;
const readRas = b => { const n = new Uint32Array(b.slice(0, 4).buffer)[0], S = M.sana.length, k = new Map(); let o = 4; const z = b.subarray(o, o += n), x = new Uint16Array(b.slice(o, o += 2 * n).buffer), y = new Uint16Array(b.slice(o, o += 2 * n).buffer), P = [0, 1, 2].map(() => b.subarray(o, o += S * n)); for (let i = 0; i < n; i++) k.set(tk(z[i], x[i], y[i]), i);
  const off = M.sana.map((_, j) => { const a = new Uint32Array(n + 1); for (let i = 0; i < n; i++) { const q = j * n + i; a[i + 1] = a[i] + (P[0][q] | P[1][q] << 8 | P[2][q] << 16); } return a; }); return { k, off }; };
const loadRas = () => rasP ||= raw(DIR + 'ras.bin').then(b => { RA = readRas(b); map && map.triggerRepaint(); });
const loadUa = () => uaP ||= raw(DIR + 'uras.bin').then(b => { UA = readRas(b); map && map.triggerRepaint(); }).catch(e => { uaP = null; throw e; });
const isFull = () => st.full && M.u && st.mode === 'img' && !isPl(), hazy = j => (M.xira || []).includes(M.sana[j]);
const held = (j, z, x, y, u) => { const R = u ? UA : RA, i = R.k.get(tk(z, x, y)); return i != null && R.off[j][i + 1] > R.off[j][i]; };
function bitmap(j, z, x, y, u) {
  const R = u ? UA : RA, i = R.k.get(tk(z, x, y)); if (i == null) return null; const a = R.off[j][i], b = R.off[j][i + 1]; if (b === a) return Promise.resolve(null);
  const id = (u ? 'u' : '') + j + '/' + i; let p = bits.get(id); if (p) { bits.delete(id); bits.set(id, p); return p; }
  p = fetch(`${DIR}${u ? 'u' : 'r'}/${M.sana[j]}.bin?v=${M.v}`, { headers: { Range: `bytes=${a}-${b - 1}` } }).then(r => { if (!r.ok) throw new Error('image ' + r.status); return r.arrayBuffer().then(q => r.status === 206 ? q : q.slice(a, b)); }).then(q => createImageBitmap(new Blob([q], { type: 'image/avif' }), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }));
  p.catch(() => bits.delete(id)); bits.set(id, p); if (bits.size > (st.full ? 180 : 90)) bits.delete(bits.keys().next().value); return p;
}
/* every field is drawn from its own nearest clean day; a later day counts as twice as far. The images were put together by the same rule */
const srcs = [], srcOf = j => { if (srcs[j]) return srcs[j]; const o = new Uint8Array(M.n), S = M.sana.length, ord = [...Array(S).keys()].map(k => { const d = M.day[j] - M.day[k]; return [d >= 0 ? d : -2 * d, k]; }).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(v => v[1]); for (let i = 0; i < M.n; i++) { const c = A.c[i]; let r = 255; if (c) for (const k of ord) if (c >> k & 1) { r = k; break; } o[i] = r; } return srcs[j] = o; };
/* Planet pictures: whole, uncut, only on the computer that holds them (the local server gives them out; the open site has none) */
let PL = null, plOn = '', bare = false; const isPl = () => !!PL && st.mode === 'img' && st.lay === 'pl', IS = () => isPl() ? PL : M;
const loadPl = async () => { if (!['localhost', '127.0.0.1'].includes(location.hostname)) return; try { const r = await fetch(`planet/${REG}/meta.json`, { cache: 'no-cache' }); if (!r.ok) return; const p = await r.json(); if (!p.sana.length) return; PL = { ...p, day: p.sana.map(dayOf), toza: p.sana.map(() => 100) }; $('#lay [data-v=pl]').hidden = false; } catch (e) { console.warn(e.message); } };
function plView() {                                         // shows the picture of the chosen day and takes the drawn roads and canals off it
  const cl = isPl() || isFull(); if (cl !== bare) { bare = cl; for (const l of map.getStyle().layers) if (/^(rail|road|canal|water$)/.test(l.id)) map.setLayoutProperty(l.id, 'visibility', cl ? 'none' : 'visible'); }
  const s = isPl() ? PL.sana[imgAt(st.t)] : ''; if (s === plOn) return; const was = plOn; plOn = s;
  if (s) { const id = 'pl' + s; if (!map.getSource(id)) { map.addSource(id, { type: 'raster', tiles: [`${location.origin}/planet/${REG}/${s}/{z}/{x}/{y}`], tileSize: 512, minzoom: 7, maxzoom: 15 }); map.addLayer({ id, type: 'raster', source: id, paint: { 'raster-fade-duration': 120 } }, layer.id); } map.moveLayer(id, layer.id); map.setLayoutProperty(id, 'visibility', 'visible'); }
  const off = () => PL && PL.sana.forEach(k => { if (k !== plOn && map.getLayer('pl' + k)) map.setLayoutProperty('pl' + k, 'visibility', 'none'); }); if (s && was) map.once('idle', off); else off();
}
const imgAt = t => { let b = 0, bd = 1e9; IS().day.forEach((d, j) => { const q = Math.abs(d - t); if (q < bd) { bd = q; b = j; } }); return b; };
/* ---------- fields on the GPU ---------- */
class Fields {
  constructor() { this.id = 'fields'; this.type = 'custom'; this.renderingMode = '2d'; this.c = []; this.T = new Map(); this.j = -1; this.to = -1; }
  onAdd(m, gl) {
    this.m = m; this.gl = gl; const v3 = a => a.map(c => `vec3(${c.map(x => (x / 255).toFixed(4)).join(',')})`).join(','), R = M.rang, RAMP = `const vec3 I[5]=vec3[5](${v3(SIR)});vec3 ramp(float v){float q=clamp(v,0.,1.)*4.;int a=min(3,int(q));return mix(I[a],I[a+1],q-float(a));}`;
    const VS = `#version 300 es
precision highp float;precision highp int;precision highp usampler2D;
layout(location=0) in vec2 p;layout(location=1) in uint f;
uniform mat4 M;uniform usampler2D A,V,B,X;uniform int F0,view,foc,dist,ln;uniform float t,gh;out vec4 o;
const vec3 C[9]=vec3[9](${v3(R.holat)});const vec3 D[8]=vec3[8](${v3(R.oy)});const vec3 S[5]=vec3[5](${v3(R.shor)});const vec3 N=${v3([NONE])};const vec3 J[5]=vec3[5](${v3(DIV)});${RAMP}
void main(){int i=F0+int(f);ivec2 c=ivec2(i&1023,i>>10);uvec4 a=texelFetch(A,c,0);
 if(texelFetch(V,c,0).r==0u){if(gh<=0.){gl_Position=vec4(2.,2.,2.,1.);o=vec4(0.);return;}o=vec4(vec3(.835,.868,.862)*gh,gh);gl_Position=M*vec4(p,0.,1.);return;}
 if(ln>0){int e=int(texelFetch(X,c,0).r);if(ln==2&&e==0){gl_Position=vec4(2.,2.,2.,1.);o=vec4(0.);return;}o=e==1?vec4(1.,.93,.35,1.):e==2?vec4(1.,1.,1.,1.):vec4(.45,.52,.54,1.);gl_Position=M*vec4(p,0.,1.);return;}
 int s=int(a.r)&7|int(a.r)>>3&8,b=int(a.g),d=int(a.b)&7,h=int(a.b)>>3,g;bool e=t>=${TEND}.-.01;
 float on=e?1.:b==255?0.:clamp((t-float(b)+1.)*.5,0.,1.),al=1.;vec3 k;
 if(view>=3){uvec4 q=texelFetch(B,c,0);int v=int(view==3?q.r:view==4?q.g:q.b);g=-1;if(v==255)k=N;else if(view==5){float w=float(v)/250.*4.;int m=min(3,int(w));k=mix(J[m],J[m+1],w-float(m));}else k=ramp(float(v)/250.);}
 else if(view==2){k=S[h];g=h;}else if(view==1){if(d<7){k=mix(N,D[d],on);g=d;}else{k=N;g=7;}}else{k=mix(N,C[s],s==0||s==5||s==4?(e?1.:0.):on);g=s;}
 if(foc>=0&&g!=foc){k=vec3(.875,.905,.9);al=.75;}
 if(dist>=0&&int(a.a)!=dist)k=mix(k,vec3(.92,.94,.935),.78);
 o=vec4(k*al,al);gl_Position=M*vec4(p,0.,1.);}`;
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error('webgl ' + gl.getShaderInfoLog(x)); return x; };
    const link = (v, f) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('webgl ' + gl.getProgramInfoLog(p)); return p; }, uni = (p, a) => Object.fromEntries(a.map(n => [n, gl.getUniformLocation(p, n)]));
    const P = this.P = link(VS, '#version 300 es\nprecision highp float;in vec4 o;uniform vec4 L;uniform float al;out vec4 c;void main(){c=L.a>0.?vec4(L.rgb*L.a,L.a):o*al;}'); this.u = uni(P, ['M', 'A', 'V', 'B', 'X', 'F0', 'view', 'foc', 'dist', 'ln', 't', 'gh', 'L', 'al']);
    this.Q = link('#version 300 es\nprecision highp float;layout(location=0) in vec2 p;uniform mat4 M;uniform vec3 w;out vec2 q;void main(){q=p*w.z+w.xy;gl_Position=M*vec4(p,0.,1.);}', `#version 300 es
precision highp float;in vec2 q;uniform sampler2D T;uniform int lay;uniform float sh;out vec4 c;${RAMP}
vec3 nat(vec3 v){return pow(clamp((pow(v,vec3(1./.6))*.44-.01)/.26,0.,1.),vec3(.8));}
vec3 at(vec2 p){return texture(T,p/512.).rgb;}
vec3 cub(vec2 p){vec2 b=floor(p-.5)+.5,f=p-b,w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),g=w1+w2,m=b+w2/g,a=b-1.,d=b+2.;
return clamp((at(vec2(m.x,a.y))*g.x*w0.y+at(vec2(a.x,m.y))*w0.x*g.y+at(m)*g.x*g.y+at(vec2(d.x,m.y))*w3.x*g.y+at(vec2(m.x,d.y))*g.x*w3.y)/(g.x*w0.y+w0.x*g.y+g.x*g.y+w3.x*g.y+g.x*w3.y),0.,1.);}
vec3 ring(vec2 p,float d){float e=d*.7071;return(at(p+vec2(d,0.))+at(p-vec2(d,0.))+at(p+vec2(0.,d))+at(p-vec2(0.,d))+at(p+e)+at(p-e)+at(p+vec2(e,-e))+at(p+vec2(-e,e)))*.125;}
void main(){vec2 p=q*512.;if(lay==0){vec3 k=nat(cub(p)),a=nat(ring(p,1.6)),b=nat(ring(p,5.));k+=clamp(${SHARP[0].toFixed(2)}*(k-a)+${SHARP[1].toFixed(2)}*(k-b),-.1,.1)*sh;k=clamp(k,0.,1.);k=mix(k,k*k*(3.-2.*k),${TONE.toFixed(2)});c=vec4(clamp(mix(vec3(dot(k,vec3(.3,.59,.11))),k,${SAT.toFixed(2)}),0.,1.),1.);}
else{vec3 r=pow(at(p),vec3(1./.6))*.44+.01;c=vec4(ramp((sqrt(r.r*r.b)-${SI0})/${(SI1 - SI0).toFixed(3)}),1.);}c*=smoothstep(.4,.6,texture(T,q).a);}`); this.uq = uni(this.Q, ['M', 'w', 'T', 'lay', 'sh']);
    this.qv = gl.createVertexArray(); gl.bindVertexArray(this.qv); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null);
    const H_ = this.H = Math.ceil(M.n / 1024), a = new Uint8Array(4 * 1024 * H_), b = new Uint8Array(4 * 1024 * H_), by = (v, lo, hi) => v === v ? clamp(Math.round((v - lo) / (hi - lo) * 250), 0, 250) : 255;
    for (let i = 0; i < M.n; i++) { a[4 * i] = A.h[i]; a[4 * i + 1] = A.bosh[i]; a[4 * i + 2] = A.davr[i] | (A.sh[i] & 7) << 3; a[4 * i + 3] = A.d[i]; b[4 * i] = by(A.v0[i], SI0, SI1); b[4 * i + 1] = by(A.v1[i], SI0, SI1); b[4 * i + 2] = by(A.v1[i] - A.v0[i], -DF, DF); }
    this.A = this.tex(gl.RGBA8UI, gl.RGBA_INTEGER, a); this.B = this.tex(gl.RGBA8UI, gl.RGBA_INTEGER, b); this.x = new Uint8Array(1024 * H_); this.X = this.tex(gl.R8UI, gl.RED_INTEGER, this.x); this.vis = new Uint8Array(1024 * H_); this.setVis(); G.forEach((g, c) => g && this.add(c));
  }
  tex(f, fmt, a) { const gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); this.store(); gl.texImage2D(gl.TEXTURE_2D, 0, f, 1024, this.H, 0, fmt, gl.UNSIGNED_BYTE, a); this.par(gl.NEAREST); gl.bindTexture(gl.TEXTURE_2D, null); return t; }
  par(q) { const gl = this.gl; for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, q], [gl.TEXTURE_MAG_FILTER, q], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); }
  store() { const gl = this.gl; gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); }
  pick() { const f = st.sel.t === 'f' && !inCrop(st.sel.i) ? st.sel.i : -1; if (f !== this.own) this.setVis(); }   // the chosen field is shown whatever crop is chosen
  setVis() { if (!this.gl) return; for (let i = 0; i < M.n; i++) this.vis[i] = inCrop(i) ? 1 : 0; this.own = st.sel.t === 'f' && !inCrop(st.sel.i) ? st.sel.i : -1; if (this.own >= 0) this.vis[this.own] = 1; if (this.V) this.gl.deleteTexture(this.V); this.V = this.tex(this.gl.R8UI, this.gl.RED_INTEGER, this.vis); this.m.triggerRepaint(); }
  add(c) {
    if (!this.gl || this.c[c]) return; const gl = this.gl, g = G[c], buf = (t, d) => { const b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, d, gl.STATIC_DRAW); return b; }, vao = gl.createVertexArray();
    gl.bindVertexArray(vao); buf(gl.ARRAY_BUFFER, g.vx); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.UNSIGNED_SHORT, false, 8, 0); gl.enableVertexAttribArray(1); gl.vertexAttribIPointer(1, 1, gl.UNSIGNED_SHORT, 8, 4); gl.bindVertexArray(null);
    this.c[c] = { vao, T: buf(gl.ELEMENT_ARRAY_BUFFER, g.tri), nt: g.tri.length, L: buf(gl.ELEMENT_ARRAY_BUFFER, g.lin), nl: g.lin.length, box: [...toLL(g.ox, g.oy), ...toLL(g.ox + g.w * M.q, g.oy + g.h * M.q)] }; g.box = this.c[c].box; g.tri = null; this.m.triggerRepaint();
  }
  /* pictures: the new day replaces the old one only when every piece in view has arrived */
  day(j) { this.to = j; this.since = performance.now(); this.m.triggerRepaint(); }
  swap(j) { const s = srcOf(j), gl = this.gl; for (let i = 0; i < M.n; i++) this.x[i] = s[i] === 255 ? 0 : s[i] === j ? 1 : 2; gl.deleteTexture(this.X); this.X = this.tex(gl.R8UI, gl.RED_INTEGER, this.x); this.j = j; }
  piece(j, z, x, y, ask, u) {
    const id = `${u ? 'u' : ''}${j}/${z}/${x}/${y}`; let q = this.T.get(id); if (q) { if (q.t) { this.T.delete(id); this.T.set(id, q); } return q; } if (!ask) return null; q = { t: null, done: false }; this.T.set(id, q); const p = bitmap(j, z, x, y, u);
    Promise.resolve(p).then(b => { if (b && this.T.get(id) === q) { const gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); this.store(); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, b); this.par(gl.LINEAR); gl.bindTexture(gl.TEXTURE_2D, null); q.t = t; } q.done = true; this.m.triggerRepaint(); }).catch(e => { console.warn(e.message); q.done = true; q.bad = true; setTimeout(() => this.T.get(id) === q && this.T.delete(id), 3000); });
    const cap = (small() ? 60 : 130) * (st.full ? 1.6 : 1); if (this.T.size > cap) for (const [k, v] of this.T) { if (this.T.size <= cap) break; if (v.t && !v.keep) { this.gl.deleteTexture(v.t); this.T.delete(k); } } return q;
  }
  view_(z, R) { const b = this.m.getBounds(), n = 2 ** z, X = l => Math.floor((l + 180) / 360 * n), Y = l => Math.floor((1 - Math.asinh(Math.tan(l * Math.PI / 180)) / Math.PI) / 2 * n), o = []; for (let x = X(b.getWest()); x <= X(b.getEast()); x++) for (let y = Y(b.getNorth()); y <= Y(b.getSouth()); y++) if (R.k.has(tk(z, x, y))) o.push([x, y]); return o; }
  pics(gl, m, u) {                                        // u: the whole, uncut picture. It is drawn first, the sharper fields go on top of it
    const z = clamp(Math.round(this.m.getZoom() + (devicePixelRatio > 1.4 ? .55 : .1)), 7, u ? M.u : 13), V = this.view_(z, u ? UA : RA);
    const all = (j, ask) => { let ok = true; for (const [x, y] of V) if (held(j, z, x, y, u)) { const q = this.piece(j, z, x, y, ask, u); if (q) q.keep = true; if (!q || !q.done) ok = false; } return ok; };
    if (u) { this.uOk = this.to < 0 || this.to === this.j || all(this.to, true); if (this.j < 0) return; all(this.j, true); }
    else { if (this.to >= 0 && this.to !== this.j) { const ok = all(this.to, true) && (!isFull() || !UA || this.uOk); if (ok || this.j < 0 || performance.now() - this.since > 6000) { this.swap(this.to); requestAnimationFrame(() => render(true)); } } if (this.j < 0) return; all(this.j, true); document.body.classList.toggle('wait', this.to !== this.j); if (isFull() && UA && hazy(this.j)) return; }
    gl.useProgram(this.Q); gl.bindVertexArray(this.qv); gl.activeTexture(gl.TEXTURE0); gl.uniform1i(this.uq.T, 0); gl.uniform1i(this.uq.lay, st.lay === 'si' ? 1 : 0); gl.uniform1f(this.uq.sh, clamp(this.m.getZoom() - 11.5, .25, 1)); const F = new Float32Array(16), n = 2 ** z; let wait = false;
    for (const [x, y] of V) { let q = held(this.j, z, x, y, u) ? this.piece(this.j, z, x, y, false, u) : null, k = 0, w = [0, 0, 1]; if (!q || !q.t) { if (held(this.j, z, x, y, u)) wait = true; q = null; for (k = 1; z - k >= 7; k++) { const up = this.piece(this.j, z - k, x >> k, y >> k, false, u); if (up && up.t) { q = up; const s = 1 / (1 << k), a = (1 << k) - 1; w = [(x & a) * s, (y & a) * s, s]; break; } } } if (!q || !q.t) continue;
      for (let i = 0; i < 4; i++) { F[i] = m[i] / n; F[4 + i] = m[4 + i] / n; F[8 + i] = m[8 + i]; F[12 + i] = m[i] * x / n + m[4 + i] * y / n + m[12 + i]; } gl.uniformMatrix4fv(this.uq.M, false, F); gl.uniform3f(this.uq.w, ...w); gl.bindTexture(gl.TEXTURE_2D, q.t); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    if (u) { document.body.dataset.uimg = wait ? '' : `${M.sana[this.j]}/${z}`; gl.bindVertexArray(null); return; }
    if (!wait && this.to === this.j) document.body.dataset.img = `${M.sana[this.j]}/${z}`; else delete document.body.dataset.img; gl.bindVertexArray(null);
  }
  render(gl, mat) {
    const s = M.q / (2 * HM), m = mat.defaultProjectionData ? mat.defaultProjectionData.mainMatrix : mat, F = new Float32Array(16), u = this.u, b = this.m.getBounds(), z = this.m.getZoom(), img = st.mode === 'img', w = b.getWest(), e = b.getEast(), so = b.getSouth(), no = b.getNorth();
    const line = img ? clamp((z - 11) / 2, 0, 1) * .8 : clamp((z - 10.8) / 2.4, 0, 1) * .5, far = img ? 0 : clamp((10.6 - z) / 1.2, 0, 1);
    const set = () => { gl.useProgram(this.P); [this.A, this.V, this.B, this.X].forEach((t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); }); gl.uniform1i(u.A, 0); gl.uniform1i(u.V, 1); gl.uniform1i(u.B, 2); gl.uniform1i(u.X, 3); gl.uniform1i(u.view, st.view === 'ind' ? { oldin: 3, keyin: 4, farq: 5 }[st.ix] : { holat: 0, davr: 1, shor: 2 }[st.view]); gl.uniform1i(u.foc, img ? -1 : st.focus); gl.uniform1i(u.dist, !img && st.sel.t === 'd' ? st.sel.i : -1); gl.uniform1f(u.t, st.t); gl.uniform1i(u.ln, 0); gl.uniform1f(u.gh, 0); gl.uniform4f(u.L, 0, 0, 0, 0); };
    const draw = edge => this.c.forEach((c, k) => { if (!c || c.box[0] > e || c.box[2] < w || c.box[1] > no || c.box[3] < so) return; const g = G[k], ox = (g.ox + HM) / (2 * HM), oy = (HM - g.oy) / (2 * HM); for (let i = 0; i < 4; i++) { F[i] = m[i] * s; F[4 + i] = -m[4 + i] * s; F[8 + i] = m[8 + i]; F[12 + i] = m[i] * ox + m[4 + i] * oy + m[12 + i]; }
      gl.uniformMatrix4fv(u.M, false, F); gl.uniform1i(u.F0, g.f0); gl.bindVertexArray(c.vao); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, edge ? c.L : c.T); gl.drawElements(edge ? gl.LINES : gl.TRIANGLES, edge ? c.nl : c.nt, gl.UNSIGNED_SHORT, 0); });
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.disable(gl.STENCIL_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); set();
    if (isPl()) { if (line > .02) { gl.uniform4f(u.L, 1, .93, .35, line * .75); draw(true); } }
    else if (img) {                                        // the picture is cut along the field outlines: nothing outside them is shown
      if (!RA) return; for (const q of this.T.values()) q.keep = false; if (isFull() && UA) { this.pics(gl, m, true); set(); } if (this.j >= 0) { gl.enable(gl.STENCIL_TEST); gl.stencilMask(255); gl.clearStencil(0); gl.clear(gl.STENCIL_BUFFER_BIT); gl.stencilFunc(gl.ALWAYS, 1, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.REPLACE); gl.colorMask(false, false, false, false); gl.uniform1i(u.ln, 2); gl.uniform1f(u.al, 1); draw(false); gl.colorMask(true, true, true, true); gl.stencilFunc(gl.EQUAL, 1, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.KEEP); }
      this.pics(gl, m); gl.disable(gl.STENCIL_TEST); if (line > .02) { set(); gl.uniform1i(u.ln, 1); gl.uniform1f(u.al, line); draw(true); }
    } else {
      gl.uniform1f(u.al, 1); gl.uniform1f(u.gh, clamp((z - 10.4) / 1.2, 0, 1)); draw(false);
      if (far > 0) { gl.uniform1f(u.al, far * .85); gl.uniform1f(u.gh, 0); draw(true); } else if (line >= .02) { gl.uniform1f(u.gh, clamp((z - 10.4) / 1.2, 0, 1) * .5); gl.uniform4f(u.L, .04, .16, .2, line); draw(true); }
    }
    gl.bindVertexArray(null); gl.activeTexture(gl.TEXTURE0);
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
/* a point well inside the field, for its number: the centre of gravity, or the middle of its largest triangle when the centre falls outside */
const spot = (g, k) => { const o = 2 * k; if (g.cp[o] >= 0) return [g.cp[o], g.cp[o + 1]]; let a = 0, sx = 0, sy = 0, c = false; const r = g.R0[k], x0 = g.vx[4 * g.V0[r]], y0 = g.vx[4 * g.V0[r] + 1]; for (let i = g.V0[r], j = g.V0[r + 1] - 1; i < g.V0[r + 1]; j = i++) { const xi = g.vx[4 * i] - x0, yi = g.vx[4 * i + 1] - y0, xj = g.vx[4 * j] - x0, yj = g.vx[4 * j + 1] - y0, q = xj * yi - xi * yj; a += q; sx += (xi + xj) * q; sy += (yi + yj) * q; }
  let x = g.tc[o], y = g.tc[o + 1]; if (a) { const px = x0 + sx / (3 * a), py = y0 + sy / (3 * a); for (let q = g.R0[k]; q < g.R0[k + 1]; q++) for (let i = g.V0[q], j = g.V0[q + 1] - 1; i < g.V0[q + 1]; j = i++) { const xi = g.vx[4 * i], yi = g.vx[4 * i + 1], xj = g.vx[4 * j], yj = g.vx[4 * j + 1]; if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) c = !c; } if (c) { x = px; y = py; } } g.cp[o] = x; g.cp[o + 1] = y; return [x, y]; };
const EMPTY = { type: 'FeatureCollection', features: [] }, ringsLL = f => ({ type: 'Feature', properties: {}, geometry: { type: 'MultiLineString', coordinates: rings(f).map(r => r.map(p => toLL(...p))) } });
const inPoly = (p, rs) => { let c = false; for (const r of rs) for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > p[1]) !== (r[j][1] > p[1]) && p[0] < (r[j][0] - r[i][0]) * (p[1] - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
const distAt = ll => M.bound.features.findIndex(f => (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates).some(p => inPoly([ll.lng, ll.lat], p)));

/* ---------- statistics: counted from the fields themselves ---------- */
let S = {}, Sc = null;
function stats() {                                       // hectares for the chosen crop: whole region and every district
  if (Sc === st.crop) return S; Sc = st.crop; const nw = () => ({ ha: 0, h: new Float64Array(9), dv: new Float64Array(8), sh: new Float64Array(5), cum: new Float64Array(TEND + 1) }); S = { r: nw(), d: M.V.map(nw) };
  for (let i = 0; i < M.n; i++) { if (st.crop >= 0 && A.ekin[i] !== st.crop) continue; const a = A.ga[i], h = H(i); for (const q of [S.r, S.d[A.d[i]]]) { q.ha += a; q.h[h] += a; q.sh[SH(i)] += a; if (h === 2) { q.dv[A.davr[i]] += a; q.cum[A.bosh[i] === 255 ? TEND : A.bosh[i]] += a; } else q.dv[A.davr[i] === 6 ? 6 : 7] += a; } }
  for (const q of [S.r, ...S.d]) for (let d = 1; d <= TEND; d++) q.cum[d] += q.cum[d - 1]; return S;
}
const cur = () => { const s = st.sel; stats(); return s.t === 'd' ? S.d[s.i] : S.r; }, share = (q, t) => q.ha ? q.cum[clamp(Math.floor(t + 1e-6), 0, TEND)] / q.ha * 100 : 0;
/* middle value of the index before and after, for the leached and for the dry fields of the chosen area */
let Mc = null, Mk = ''; const mids = () => { const s = st.sel, k = `${st.crop}/${s.t === 'd' ? s.i : 'r'}`; if (Mk === k) return Mc; const B = [[], [], [], []]; for (let i = 0; i < M.n; i++) { if (st.crop >= 0 && A.ekin[i] !== st.crop || s.t === 'd' && A.d[i] !== s.i) continue; const h = H(i), q = h === 2 ? 0 : h === 0 ? 2 : -1; if (q < 0 || !(A.v0[i] === A.v0[i]) || !(A.v1[i] === A.v1[i])) continue; B[q].push(A.v0[i]); B[q + 1].push(A.v1[i]); } Mk = k; return Mc = B.map(a => a.length > 9 ? a.sort((x, y) => x - y)[a.length >> 1] : null); };
let Ec = null, Ek = ''; const exact = j => { const s = st.sel, k = `${j}/${st.crop}/${s.t === 'd' ? s.i : 'r'}`; if (Ek === k) return Ec; let a = 0, b = 0; for (let i = 0; i < M.n; i++) { if (st.crop >= 0 && A.ekin[i] !== st.crop || s.t === 'd' && A.d[i] !== s.i) continue; b += A.ga[i]; if (A.c[i] >> j & 1) a += A.ga[i]; } Ek = k; return Ec = b ? a / b * 100 : 0; };
const peak = q => { let b = 0; for (let i = 1; i < 6; i++) if (q.dv[i] > q.dv[b]) b = i; return b; };

/* ---------- time line ---------- */
const R = { w: 0, h: 0, hv: null };
function layoutRiver() { const box = $('#flow').getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1), c = $('#rv'), k = small(); R.w = box.width; R.h = box.height; R.dpr = dpr; c.width = Math.round(R.w * dpr); c.height = Math.round(R.h * dpr); R.l = k ? 47 : 50; R.r = k ? 14 : 30; R.t = k ? 24 : 36; R.bt = k ? 34 : 38; R.a = T0; }
const late = () => st.mode === 'img' || st.sel.t === 'f', Rb = () => late() ? TMAX : TEND;       // the later images are on the axis only where they are used
const X = d => R.l + (d - R.a) / (Rb() - R.a) * (R.w - R.l - R.r), Xi = x => R.a + (x - R.l) / (R.w - R.l - R.r) * (Rb() - R.a), Yy = v => R.t + (1 - v / 100) * (R.h - R.t - R.bt);
function drawRiver() {
  if (!A) return; const c = $('#rv').getContext('2d'), sm = small(), f = st.sel.t === 'f', img = st.mode === 'img', q = cur(), base = Yy(0), F = '500 12.5px Commissioner,sans-serif', ink2 = '#46606a'; c.setTransform(R.dpr, 0, 0, R.dpr, 0, 0); c.clearRect(0, 0, R.w, R.h); c.font = F; c.textBaseline = 'middle';
  c.lineWidth = 1; c.fillStyle = ink2; c.textAlign = 'right'; for (const v of [0, 50, 100]) { const y = Math.round(Yy(v)) + .5; c.strokeStyle = v ? '#e4ecec' : '#b9c8cc'; c.beginPath(); c.moveTo(R.l, y); c.lineTo(R.w - R.r, y); c.stroke(); c.fillText(W.pct(v), R.l - 8, y); }
  c.textAlign = 'center'; const mw = X(31) - X(0); for (let m = 0; m < 7; m++) { const d0 = [0, 31, 61, 92, 123, 151, 182][m], d1 = [31, 61, 92, 123, 151, 182, 212][m]; if (d1 <= R.a || d0 >= Rb()) continue; if (d0 > R.a) { c.strokeStyle = '#b9c8cc'; c.beginPath(); c.moveTo(Math.round(X(d0)) + .5, base); c.lineTo(Math.round(X(d0)) + .5, base + 6); c.stroke(); } const x = X((Math.max(d0, R.a) + Math.min(d1, Rb())) / 2), k = (m + 9) % 12; c.fillStyle = ink2; c.fillText(mw > 74 && !sm && st.lang !== 'ru' ? W.M[k] : W.Ms[k], x, base + (sm ? 23 : 25)); }
  c.lineJoin = c.lineCap = 'round';
  if (late() && TMAX > TEND) { const x = X(TEND + .5); c.fillStyle = 'rgba(11,40,51,.05)'; c.fillRect(x, R.t - 6, X(TMAX) - x, base - R.t + 6); c.strokeStyle = '#8fa4aa'; c.lineWidth = 1; c.setLineDash([3, 3]); c.beginPath(); c.moveTo(x, R.t - 6); c.lineTo(x, base); c.stroke(); c.setLineDash([]); c.fillStyle = ink2; c.textAlign = 'right'; if (!sm) c.fillText(W.after20, X(TMAX) - 6, R.t + 34); }
  if (!f) {                                              // share of land leached so far
    const line = (a, b) => { c.beginPath(); for (let d = a; d <= b; d++) { const y = Yy(q.ha ? q.cum[d] / q.ha * 100 : 0); d === a ? c.moveTo(X(d), y) : c.lineTo(X(d), y); } }, k = clamp(Math.round(st.t), R.a, TEND);
    line(R.a, TEND); c.lineTo(X(TEND), base); c.lineTo(X(R.a), base); c.closePath(); c.fillStyle = '#e9f3f6'; c.fill(); line(R.a, TEND); c.strokeStyle = '#a9cfda'; c.lineWidth = 2; c.stroke();
    if (k > R.a) { line(R.a, k); c.lineTo(X(k), base); c.lineTo(X(R.a), base); c.closePath(); c.fillStyle = 'rgba(0,153,181,.24)'; c.fill(); line(R.a, k); c.strokeStyle = '#0099b5'; c.lineWidth = 3.5; c.stroke(); }
  } else { const i = st.sel.i, b = A.bosh[i], o = A.oxir[i], z = st.sel.z; if (b !== 255 && o !== 255 && H(i) >= 1 && H(i) <= 3) { c.fillStyle = 'rgba(0,153,181,.13)'; const x0 = X(clamp(b, R.a, TMAX)) - 3, x1 = X(clamp(o, R.a, TMAX)) + 3; c.fillRect(x0, R.t - 4, x1 - x0, base - R.t + 4); }
    if (z) { const p = z.filter(v => v.w != null && v.d >= R.a); c.beginPath(); p.filter(v => !odd(v, i)).forEach((v, k) => k ? c.lineTo(X(v.d), Yy(v.w)) : c.moveTo(X(v.d), Yy(v.w))); c.strokeStyle = '#0099b5'; c.lineWidth = 2; c.stroke(); for (const v of p) { c.beginPath(); c.arc(X(v.d), Yy(v.w), 3.6, 0, 7); const n = odd(v, i); c.fillStyle = n ? '#fff' : '#0099b5'; c.fill(); c.strokeStyle = n ? '#5c737b' : '#fff'; c.lineWidth = 1.5; c.stroke(); } } }
  /* days with an image */
  const j0 = img ? imgAt(st.t) : -1; IS().day.forEach((d, j) => { if (d < R.a || d > Rb()) return; const x = X(d), on = j === j0; c.beginPath(); c.arc(x, base + (sm ? 9 : 10), on ? 5 : img ? 3.6 : 2.4, 0, 7); if (IS().toza[j] >= 50) { c.fillStyle = on ? '#0b2833' : img ? '#00697f' : '#7f979f'; c.fill(); } else { c.fillStyle = '#fff'; c.fill(); c.strokeStyle = on ? '#0b2833' : '#7f979f'; c.lineWidth = 1.3; c.stroke(); } });
  /* what the picture means */
  if (!sm) { c.textAlign = 'left'; c.fillStyle = ink2; c.font = '620 12.5px Commissioner,sans-serif'; const a = f ? W.axisF : W.axis; c.fillText(a, R.l, 13); const w = c.measureText(a).width; c.font = F; c.beginPath(); c.arc(R.l + w + 25, 13, 3, 0, 7); c.fillStyle = '#7f979f'; c.fill(); c.fillStyle = ink2; c.fillText(W.dot, R.l + w + 34, 13); }
  else { c.textAlign = 'left'; c.fillStyle = ink2; c.fillText(f ? W.axisF : W.axis, R.l, 11); }
  /* a look ahead under the pointer */
  const val = t => { if (!f) return W.pct(n0(share(q, t))); const z = st.sel.z && st.sel.z.filter(v => v.w != null); if (!z || !z.length) return ''; const v = z.reduce((a, b) => Math.abs(b.d - t) < Math.abs(a.d - t) ? b : a); return Math.abs(v.d - t) < 1.5 ? W.pct(v.w) + (odd(v, st.sel.i) ? ', ' + W.odd : '') : ''; };
  if (R.hv != null && Math.abs(R.hv - st.t) > .6) { const x = X(R.hv), v = val(R.hv), t = W.date(iso(R.hv)) + (v ? ': ' + v : ''); c.strokeStyle = 'rgba(11,40,51,.4)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x, 24); c.lineTo(x, base); c.stroke(); c.font = '560 12.5px Commissioner,sans-serif'; const w = c.measureText(t).width + 14, bx = clamp(x - w / 2, 4, R.w - w - 4); c.fillStyle = '#fff'; c.strokeStyle = '#a9bdc3'; c.beginPath(); c.roundRect(bx, R.t + 2, w, 22, 6); c.fill(); c.stroke(); c.fillStyle = '#0b2833'; c.textAlign = 'center'; c.fillText(t, bx + w / 2, R.t + 13.5); }
  /* handle */
  const t = clamp(st.t, R.a, Rb()), hx = X(t), v = val(st.t), hy = f ? null : Yy(share(q, st.t)); c.strokeStyle = '#0b2833'; c.lineWidth = 2; c.beginPath(); c.moveTo(hx, sm ? 20 : 24); c.lineTo(hx, base + 3); c.stroke(); c.beginPath(); c.arc(hx, hy == null ? R.t - 4 : hy, 7.5, 0, 7); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 3; c.stroke();
  if (v) { c.font = '660 13px Commissioner,sans-serif'; const w = c.measureText(v).width + 14, bx = Math.max(4, hx + 13 + w > R.w - 4 ? hx - 13 - w : hx + 13), by = clamp((hy == null ? R.t + 8 : hy) - 11, sm ? 18 : 24, base - 24); c.fillStyle = '#0b2833'; c.beginPath(); c.roundRect(bx, by, w, 22, 6); c.fill(); c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText(v, bx + w / 2, by + 11.5); }
}

/* ---------- words and small figures ---------- */
const sgn = v => (v < 0 ? '−' : '+') + n3(Math.abs(v)), ok = v => v === v;
function paintWords() {
  const f = st.sel.t === 'f', img = st.mode === 'img', t = Math.round(st.t), end = t >= TEND, b = document.body.classList; b.toggle('img', img); b.toggle('field', f);
  const j = img ? imgAt(st.t) : -1, d = img ? IS().sana[j] : iso(Math.min(t, TEND)); $('.credit').textContent = isPl() ? W.plCredit : W.credit; $('#whenDate').textContent = W.dateY(d); $('#whenKind').textContent = img ? W.kImg : end ? W.kEnd : W.kTo;
  const fl = $('#flow'); fl.setAttribute('aria-valuemin', R.a || 0); fl.setAttribute('aria-valuemax', Rb()); fl.setAttribute('aria-valuenow', t); fl.setAttribute('aria-valuetext', `${W.dateY(d)}, ${$('#whenKind').textContent}`);
  let head, nums = '';
  if (f) { const i = st.sel.i, h = H(i), a = A.bosh[i], has = a !== 255, z = st.sel.z; head = W.fHead[h];
    if (h === 6 && has) nums = W.fLate(iso(a), A.foiz[i]); else if (h === 8 && has) nums = W.fRdo(iso(a), iso(A.oxir[i])); else if (h === 7) nums = W.fDamp(has ? iso(a) : null, A.foiz[i]); else if (h >= 1 && h <= 3 && has) { nums = W.fWhen(iso(a), iso(A.oxir[i])) + (A.foiz[i] === 255 ? '.' : W.fPct(A.foiz[i])); if (h === 1) nums += W.fOne; if (h < 3) nums += W.fDays(A.kam[i], A.kop[i] === 255 ? 0 : A.kop[i]); if (A.h[i] >> 5 & 1) nums += ' ' + W.fRad; } else if (h === 0) nums = W.fNone(A.foiz[i] === 255 ? 0 : A.foiz[i]); else if (h === 5) nums = W.fUnk;
    if (h !== 4 && h !== 5) nums += W.fSure(sure(i)); if (A.qism[i]) nums += ' ' + W.part[A.qism[i]]; const sd = h === 1 || h === 2 ? satDays(i, W) : []; $('#dates').innerHTML = sd.length ? W.fDates(sd) + (A.soni[i] > sd.length ? W.fMore(A.soni[i] - sd.length) : '') + (z ? W.fList([], z.filter(v => v.w >= 20 && v.d > TEND).map(v => M.sana[v.j]), 1) : '') : z && (has || h === 0) && h !== 6 && h !== 4 && h !== 8 ? W.fList(has ? wetDays(z, i) : [], z.filter(v => v.w >= 20 && v.d > TEND && (!has || v.d > A.oxir[i])).map(v => M.sana[v.j])) : ''; $('#dates').hidden = !$('#dates').innerHTML;
    const ns = (k, i) => { const v = A[k + '0'][i] | A[k + '1'][i] << 8; return v === 65535 ? null : sgn((v - 32768) / 1e4); }, v0 = A.v0[i], v1 = A.v1[i], q = A.izoh[i], dd = k => k === 255 ? '' : M.sana[k]; $('#ixp').innerHTML = ok(v0) || ok(v1) ? W.ixp(ok(v0) ? n3(v0) : null, dd(A.oldin[i]), ok(v1) ? n3(v1) : null, dd(A.keyin[i]), ok(v0) && ok(v1) ? sgn(v1 - v0) : null, ok(A.so[i]) ? sgn(A.so[i]) : null, has && h !== 0 && h !== 8, A.n0[i], ns('m0', i), ns('m1', i), ok(A.so[i]) && ok(v0) && ok(v1) ? sgn(v1 - v0 - A.so[i]) : null, ok(A.so[i]) ? Math.abs(A.so[i]) < .005 ? 0 : Math.sign(A.so[i]) : 0) + (q === 1 ? ' ' + W.ixNo[1] : '') : W.ixNo[q] || '';
    $('#ndp').innerHTML = A.nd[i] === 255 ? '' : W.ndp(n2((A.nd[i] - 100) / 100), A.nd[i] >= 130);
    $('#soil').hidden = !M.shorB; if (M.shorB) $('#soil').innerHTML = W.soil(W.shor[SH(i)], n1(A.tz[i]) === n1(0) ? n2(A.tz[i]) : n1(A.tz[i]), A.sh[i] >> 3 & 1); }
  else if (isPl()) { head = W.iHead(d); nums = W.plNums(...PL.kun[j]); }
  else if (img) { const p = exact(j); head = W.iHead(d); nums = W.iNums(p > 0 && p < 1 ? n1(p) : n0(p)); }
  else { const q = cur(), dn = st.sel.t === 'd' ? dName(st.sel.i) : null, p = share(q, st.t); if (!q.ha) head = W.headNo(dn); else if (st.view === 'ind') { const v = mids(); head = v[0] == null ? W.headI0(dn, st.crop) : W.headI(dn, st.crop, n3(v[0]), n3(v[1])); nums = v[2] == null ? '' : W.numsI(n3(v[2]), n3(v[3])); } else if (st.view === 'shor') { const v = q.sh[2] + q.sh[3] + q.sh[4], r = v / q.ha * 100; head = W.headS(dn, st.crop, r > 0 && r < 1 ? n1(r) : n0(r)); nums = W.numsS(area(q.ha), area(v)); } else { head = W.head(dn, st.crop, p > 0 && p < 1 ? n1(p) : n0(p), end ? null : iso(t)); const k = peak(q); nums = W.nums(area(q.ha), area(q.cum[Math.min(t, TEND)]), end && q.dv[k] > 0 ? W.davr[k] : '', area(q.dv[k])) + (end && q.dv[5] > 0 ? ' ' + W.numsM(area(q.dv[5])) : '') + (end && q.h[6] > 0 ? ' ' + W.numsL(area(q.h[6])) : ''); } }
  $('#head').innerHTML = head; $('#nums').innerHTML = nums; drawLegend(); for (const l of labels) if (l.k === 0) l.val();
}
const HO = [2, 1, 8, 7, 6, 0, 3, 4, 5];                       // the order of the states in the legend
function ramp(cols, a, b, ...notes) { const r = el('div', 'ramp2'), c = el('div', 'cap'); r.style.background = `linear-gradient(90deg,${cols.map(rgb)})`; c.append(el('span', '', a), el('span', '', b)); return [r, c, ...notes.map(t => el('p', 'note', t))]; }
function drawLegend() {
  const box = $('#rows'), bar = $('#sbar'), img = st.mode === 'img', f = st.sel.t === 'f', ind = st.view === 'ind'; $('#full').hidden = !img || !M.u || isPl(); $('#leg').hidden = f && !img; $('#ixs').hidden = img || !ind || f; $('#raw').hidden = !f && (img || st.view === 'shor' || ind); const sn = $('#shorNote'), lt = $('#legT'); lt.hidden = img || f || st.view === 'shor' || ind || st.t >= TEND - .01; lt.textContent = I18N.cap(W.kEnd) + ':';  sn.hidden = !(st.view === 'shor' && !img && !f); if (!sn.hidden) sn.textContent = W.shorNote(M.how.sinf, M.how.sinf1);
  if (img) { bar.hidden = true; const k = el('div', 'key'), un = isFull() ? [el('p', 'note', `${hazy(imgAt(st.t)) ? W.fullHaze + ' ' : ''}${W.fullNote}`)] : []; if (!isPl()) [['#ffed59', W.lnEx], ['#fff', W.lnOt]].forEach(([c, t]) => { const s = el('span'), i = el('i', 'ln'); i.style.borderColor = c; s.append(i, t); k.append(s); }); if (st.lay !== 'si') { const q = el('div', 'key'); W.rgbKey.forEach((t, i) => { const s = el('span'), c = el('i'); c.style.background = ['#26353b', '#a58d74', '#5c7a3c', '#f3f1ec'][i]; if (i === 3) c.style.boxShadow = 'inset 0 0 0 1px #b9c8cc'; s.append(c, t); q.append(s); }); box.replaceChildren(q, k, el('p', 'note', isPl() ? (REG === 'sir' ? W.plNoteS : W.plNote) : W.rgbNote), ...un); } else box.replaceChildren(...ramp(SIR, `${n2(SI0)} ${W.siLo}`, `${W.siHi} ${n2(SI1)}`), k, el('p', 'note', W.idxNote), ...un); return; }
  if (f) { bar.hidden = true; box.replaceChildren(); return; }
  if (ind) { bar.hidden = true; box.replaceChildren(...(st.ix === 'farq' ? ramp(DIV, `−${n2(DF)} ${W.dfLo}`, `${W.dfHi} +${n2(DF)}`, W.dfNote) : ramp(SIR, `${n2(SI0)} ${W.siLo}`, `${W.siHi} ${n2(SI1)}`, W.idxNote)), el('p', 'note', W.zoomNote)); return; }
  const q = cur(), [C, T, V] = st.view === 'holat' ? [M.rang.holat, W.holat, q.h] : st.view === 'davr' ? [M.rang.oy, W.davr, q.dv] : [M.rang.shor, W.shor, q.sh], o = st.view === 'holat' ? HO : C.map((_, i) => i); bar.hidden = false; bar.replaceChildren(...o.filter(i => V[i] > 0).map(i => { const e = el('i'); e.style.cssText = `flex:${V[i] / q.ha};background:${rgb(C[i])}`; e.title = `${T[i]}: ${area(V[i])}`; return e; }));
  box.replaceChildren(...o.filter(i => V[i] > 0).map(i => { const e = el('button'), c = el('i'); e.type = 'button'; c.style.background = rgb(C[i]); e.title = st.view === 'holat' ? `${W.holatT[i]}. ${W.chipT}` : W.chipT; e.setAttribute('aria-pressed', st.focus === i); const s = V[i] / q.ha * 100; e.append(c, el('span', '', I18N.cap(T[i])), el('small', '', area(V[i])), el('b', '', s > 0 && s < 1 ? '<' + W.pct(1) : W.pct(n0(s)))); e.onclick = () => { st.focus = st.focus === i ? -1 : i; render(true); }; return e; }));
}
/* ---------- before, during and after the water: small pictures of the field ---------- */
function triple(f) {                                     // which images to show; where no water was seen, three clear days of the main months
  const z = st.sel.z, q = [A.oldin[f], A.suvda[f], A.keyin[f]].map(v => v === 255 ? -1 : v); if (q[1] >= 0 || [1, 2].includes(A.h[f] & 71)) return { j: q, t: W.tri };
  if (!z) return null; const c = z.filter(v => v.w != null), near = d => c.length ? c.reduce((a, b) => Math.abs(b.d - d) < Math.abs(a.d - d) ? b : a).j : -1, u = [near(143), near(TEND), near(202)]; return { j: [u[0], u[1] === u[0] ? -1 : u[1], u[2] === u[1] ? -1 : u[2]], t: W.tri0 };
}
/* Planet days for the same three moments, best first. A picture put together over several days counts by its whole range of days */
function plDays(f, q) {
  if (!PL) return null; const K = PL.kun.map(([a, b], j) => ({ j, a: dayOf(a), b: dayOf(b), d: PL.day[j] })), z = st.sel.z || [], by = (l, g) => l.sort((x, y) => g(x) - g(y)).map(k => k.j);
  if (q.t !== W.tri) { let last = -1; return [143, TEND, 202].map(t => { const l = by(K.filter(k => Math.abs(k.d - t) <= 21 && k.d > last), k => Math.abs(k.d - t)); if (l.length) last = PL.day[l[0]]; return l; }); }
  const s = A.bosh[f], m = q.j[1] >= 0 ? M.day[q.j[1]] : A.bosh[f], end = q.j[2] >= 0 ? M.day[q.j[2]] : 999, wet = Math.max(A.oxir[f], ...z.filter(v => v.w >= 20 && v.d > A.oxir[f] && v.d < end).map(v => v.d));
  return [by(K.filter(k => k.b < s), k => -k.d), by(K.filter(k => k.a >= s && k.b <= A.oxir[f]), k => Math.abs(k.d - m)), by(K.filter(k => k.a > wet), k => k.d)];
}
const plName = j => { const [a, b] = PL.kun[j]; return a === b ? W.short(a) : `${W.short(a)} – ${W.short(b)}`; };
async function chipPl(b, p, f, days) {
  await loadChunk(chunkOf(f)); const { r, cx, cy } = frame(f); let z = 15; const res = k => 2 * HM / 2 ** k / 512; while (z > 9 && 2 * r / res(z) > 640) z--; const s = res(z), n = Math.max(8, Math.ceil(2 * r / s)), px = (cx - r + HM) / s, py = (HM - cy - r) / s, P = rings(f);
  for (const j of days) {
    const c = canvas(n, n), g = c.getContext('2d', { willReadFrequently: true }), T = []; for (let x = Math.floor(px / 512); x * 512 < px + n; x++) for (let y = Math.floor(py / 512); y * 512 < py + n; y++) T.push([x, y]);
    const B = await Promise.all(T.map(([x, y]) => fetch(`planet/${REG}/${PL.sana[j]}/${z}/${x}/${y}`).then(q => { if (!q.ok) throw new Error('planet ' + q.status); return q.blob(); }).then(createImageBitmap))); g.beginPath(); for (const o of P) o.forEach((v, k) => { const x = (v[0] - cx + r) / s, y = (cy + r - v[1]) / s; k ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); g.fill('evenodd');
    const all = g.getImageData(0, 0, n, n).data; let a = 0, h = 0; g.globalCompositeOperation = 'source-in'; const w = canvas(n, n), wg = w.getContext('2d', { willReadFrequently: true }); T.forEach(([x, y], i) => wg.drawImage(B[i], Math.round(x * 512 - px), Math.round(y * 512 - py), 512, 512)); const d = wg.getImageData(0, 0, n, n).data; for (let i = 3; i < d.length; i += 4) if (all[i] > 127) { a++; if (d[i] > 127) h++; }
    if (h < a * .9) continue; clipTo(b.firstChild, w, r, cx, cy, P); p.textContent = plName(j); b.onclick = () => { st.lay = 'pl'; pressed($('#lay'), 'v', 'pl'); st.t = PL.day[j]; setMode('img', true); render(true); }; b.setAttribute('aria-label', `${W.open}: Planet, ${plName(j)}`); return true;
  }
  return false;
}
let triSeq = 0, siQ = null;
const siCls = v => {                                    // low, middle or high among all fields of the region: the middle half of all values is "middle"
  if (!siQ) { const a = Float32Array.from([...A.v0, ...A.v1].filter(ok)).sort(); siQ = [a[a.length >> 2], a[a.length * 3 >> 2]]; }
  return v < siQ[0] ? 0 : v > siQ[1] ? 2 : 1;
};
function buildTrio() {
  const box = $('#trio'); if (st.sel.t !== 'f') { box.replaceChildren(); return; } const f = st.sel.i, q = triple(f), my = ++triSeq; if (!q) return;
  box.replaceChildren(...q.j.map((j, i) => { const g = el('figure'), c = el('figcaption'); c.append(el('b', '', q.t[i]), el('span', '', j < 0 ? '' : W.short(M.sana[j]))); g.append(c); if (j < 0) { g.append(el('p', 'none', W.noImg)); return g; }
    for (const lay of ['rgb', 'si']) { const b = el('button', lay), v = el('canvas'); b.type = 'button'; b.title = W.open; b.setAttribute('aria-label', `${W.open}: ${q.t[i]}, ${W.short(M.sana[j])}, ${lay === 'rgb' ? W.vRgb : W.vSi}`); b.onclick = () => { st.lay = lay; pressed($('#lay'), 'v', lay); st.t = M.day[j]; setMode('img', true); render(true); }; b.append(v); g.append(b); }
    const v = st.sel.z && st.sel.z[j], p = el('p', 'si'); if (v) { p.append(v.si != null ? `${W.idx} ${n3(v.si)}, ${W.siCls[siCls(v.si)]}` : v.w >= 5 ? W.idxWet : `${W.idx} ${W.none}`); if (v.nd != null) p.append(el('br'), `NDVI ${n2(v.nd)}`); } g.append(p); return g; }));
  if (q.j.some(j => j >= 0)) { const k = el('div', 'sik'); siCls(0); k.append(el('b', '', W.siName), ...ramp(SIR, `${n2(SI0)} ${W.siLo}`, `${W.siHi} ${n2(SI1)}`, W.siHow(n3(siQ[0]), n3(siQ[1])))); box.append(k); }
  const D = plDays(f, q); if (D) D.forEach((l, i) => { const g = box.children[i], b = el('button', 'pl'), c = el('p', 'si plc'), none = () => { b.remove(); c.replaceChildren(el('b', '', 'Planet'), W.noPl); }; b.type = 'button'; b.title = W.open; b.append(el('canvas')); c.append(el('b', '', 'Planet, 3 m')); const s = el('span'); c.append(s); g.append(c, b); if (!l.length) return none(); chipPl(b, s, f, l).then(ok => { if (!ok) none(); }).catch(e => { console.warn(e.message); none(); }); });
  q.j.forEach((j, i) => { if (j >= 0) chip($$('button:not(.pl) canvas', box.children[i]), f, j).catch(e => { if (my === triSeq) { console.warn(e.message); $$('button:not(.pl)', box.children[i]).forEach(b => b.classList.add('bad')); } }); });
}
const frame = f => { const b = boxM(f); return { r: Math.max(b[2] - b[0], b[3] - b[1]) * .55 + 25, cx: (b[0] + b[2]) / 2, cy: (b[1] + b[3]) / 2 }; };
function clipTo(v, c, r, cx, cy, P) {                         // draws the picture on the small canvas, cut along the field
  const w = v.width = v.height = Math.round((v.clientWidth || 104) * Math.min(2, devicePixelRatio || 1)), q = v.getContext('2d'); q.fillStyle = '#eff4f4'; q.fillRect(0, 0, w, w); q.imageSmoothingQuality = 'high';
  q.beginPath(); for (const o of P) o.forEach((p, k) => { const x = (p[0] - cx + r) / (2 * r) * w, y = (cy + r - p[1]) / (2 * r) * w; k ? q.lineTo(x, y) : q.moveTo(x, y); }); q.closePath(); q.save(); q.clip('evenodd'); q.drawImage(c, 0, 0, w, w); q.restore(); q.lineJoin = 'round'; q.strokeStyle = '#46606a'; q.lineWidth = w / 110; q.stroke(); v.dataset.ok = 1;
}
async function chip(cs, f, j) {
  await Promise.all([loadRas(), loadChunk(chunkOf(f))]); const { r, cx, cy } = frame(f); let z = 13; const res = k => 2 * HM / 2 ** k / 512; while (z > 9 && 2 * r / res(z) > 640) z--; const s = res(z), n = Math.max(8, Math.ceil(2 * r / s)), px = (cx - r + HM) / s, py = (HM - cy - r) / s, c = canvas(n, n), g = c.getContext('2d', { willReadFrequently: true });
  const T = []; for (let x = Math.floor(px / 512); x * 512 < px + n; x++) for (let y = Math.floor(py / 512); y * 512 < py + n; y++) T.push([x, y]); const B = await Promise.all(T.map(([x, y]) => bitmap(j, z, x, y))); T.forEach(([x, y], i) => B[i] && g.drawImage(B[i], Math.round(x * 512 - px), Math.round(y * 512 - py)));
  const src = g.getImageData(0, 0, n, n), P = rings(f); ['rgb', 'si'].forEach((lay, i) => { const im = new ImageData(new Uint8ClampedArray(src.data), n, n); paint(im.data, lay); g.putImageData(im, 0, 0); clipTo(cs[i], c, r, cx, cy, P); });
}

/* ---------- labels on the map (own type, own collision) ---------- */
const labels = [];
function addLabel(k, ll, text, minz, cls) {
  const e = el('div', 'lbl' + (cls ? ' ' + cls : '')), b = el('b'), v = el('i'); if (!k) e.append(b, v); e.style.opacity = 0; const box = el('div'); box.append(e); const m = new maplibregl.Marker({ element: box }).setLngLat(ll).addTo(map); box.removeAttribute('tabindex'); box.setAttribute('aria-hidden', 'true');
  const o = { k, ll, e, m, minz, set() { k ? e.textContent = text() : b.textContent = text(); o.w = 0; }, val() { const q = S.d[o.i], t = st.mode === 'img' || st.view === 'shor' || st.view === 'ind' || !q.ha ? '' : W.pct(n0(share(q, st.t))); if (v.textContent !== t) { v.textContent = t; o.w = 0; } } }; o.set(); labels.push(o); return o;
}
function placeLabels() {
  const z = map.getZoom(), C = map.getContainer().getBoundingClientRect(), boxes = []; for (const s of ['.say', '.mapctl']) { const b = $(s).getBoundingClientRect(); boxes.push([b.left - C.left - 4, b.top - C.top - 4, b.right - C.left + 4, b.bottom - C.top + 4]); }
  for (const o of labels) { let ok = z >= o.minz; if (ok) { const p = map.project(o.ll); if (p.x < -40 || p.y < -20 || p.x > C.width + 40 || p.y > C.height + 20) ok = false; else { if (!o.w) { o.w = o.e.offsetWidth; o.h = o.e.offsetHeight; } const r = [p.x - o.w / 2 - 3, p.y - o.h / 2 - 1, p.x + o.w / 2 + 3, p.y + o.h / 2 + 1]; ok = !boxes.some(b => r[0] < b[2] && r[2] > b[0] && r[1] < b[3] && r[3] > b[1]); if (ok) boxes.push(r); } } o.e.style.opacity = ok ? 1 : 0; }
}

/* ---------- the index value written on every field, once the field is wide enough on screen ---------- */
const lz = 12.6; let vk = '';
function drawValues() {
  const cv = $('#vals'), box = map.getContainer(), w = box.clientWidth, h = box.clientHeight, r = Math.min(2, devicePixelRatio || 1), z = map.getZoom(), img = st.mode === 'img', on = z >= lz && (!img || st.lay === 'si'); if (!on) { if (vk) { cv.getContext('2d').clearRect(0, 0, cv.width, cv.height); vk = ''; } return; } vk = 'x';
  if (cv.width !== Math.round(w * r) || cv.height !== Math.round(h * r)) { cv.width = Math.round(w * r); cv.height = Math.round(h * r); } const c = cv.getContext('2d'), B = map.getBounds(), p0 = map.project([0, 0]), sc = 512 * 2 ** z / (2 * HM), px = x => p0.x + x * sc, py = y => p0.y - y * sc, j = layer.j, sj = img && j >= 0 ? srcOf(j) : null, put = []; let seen = 0;
  c.setTransform(r, 0, 0, r, 0, 0); c.clearRect(0, 0, w, h); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; if (img && !sj) return;
  const V = img ? null : st.view === 'ind' && st.ix === 'oldin' ? A.v0 : st.view === 'ind' && st.ix === 'farq' ? null : A.v1, F = st.view === 'ind' && st.ix === 'farq' && !img, fs = clamp(11 + (z - 13) * 1.2, 11, 15), tw = fs * (F ? 3.3 : 2.75); c.font = `620 ${fs}px Commissioner,sans-serif`; c.lineWidth = 3; c.strokeStyle = 'rgba(255,255,255,.92)'; c.fillStyle = '#0b2833';
  for (const g of G) { if (!g || !g.box || g.box[0] > B.getEast() || g.box[2] < B.getWest() || g.box[1] > B.getNorth() || g.box[3] < B.getSouth()) continue; const k = M.q * sc;
    for (let f = 0; f < g.nf; f++) { const id = g.f0 + f, b = 4 * f; if (!inCrop(id) && !(st.sel.t === 'f' && st.sel.i === id)) continue; if ((g.bb[b + 2] - g.bb[b]) * k < tw || (g.bb[b + 3] - g.bb[b + 1]) * k < fs * 1.15) continue; const x0 = px(g.ox + g.bb[b] * M.q), y0 = py(g.oy + g.bb[b + 3] * M.q); if (x0 > w || y0 > h || px(g.ox + g.bb[b + 2] * M.q) < 0 || py(g.oy + g.bb[b + 1] * M.q) < 0) continue;
      if (A.ga[id] * 1e4 * (k / M.q) ** 2 * 1.8 < tw * fs * 1.5) continue; let v; if (img) { if (sj[id] === 255) continue; const q = hists[id >> 10]; if (!q) { hist(id).then(b => { b.ok = 1; hists[id >> 10].b = b; map.triggerRepaint(); }).catch(() => {}); continue; } if (!q.b) { q.then(b => { q.b || (q.b = b, map.triggerRepaint()); }); continue; } const n = Math.min(1024, M.n - (id >> 10 << 10)), S = M.sana.length, i = q.b[S * n + sj[id] * n + (id & 1023)] | q.b[2 * S * n + sj[id] * n + (id & 1023)] << 8; if (i === 65535) continue; v = i / 1e4; } else v = F ? A.v1[id] - A.v0[id] : V[id]; if (v !== v) continue;
      const [sx, sy] = spot(g, f), t = F ? sgn(v) : n3(v), x = px(g.ox + sx * M.q), y = py(g.oy + sy * M.q); if (put.some(p => Math.abs(p[0] - x) < tw + 3 && Math.abs(p[1] - y) < fs + 1)) continue; put.push([x, y]); c.strokeText(t, x, y); c.fillText(t, x, y); seen++; } }
  cv.dataset.n = seen;
}

/* ---------- render ---------- */
let want = 0, words = false, lastT = -99, tween = 0, imgT = 0;
function render(full) { if (full) words = true; if (want) return; want = requestAnimationFrame(() => { want = 0; const i = Math.round(st.t); if (words || i !== lastT) { lastT = i; words = false; paintWords(); placeLabels(); hash(); if (layer) plView(); if (st.mode === 'img' && !isPl()) { const j = imgAt(st.t); if (layer && layer.to !== j) { clearTimeout(imgT); if (st.drag) imgT = setTimeout(() => layer.day(j), 120); else layer.day(j); } } } drawRiver(); map.triggerRepaint(); }); }
function glide(to, ms = 420, done) { cancelAnimationFrame(tween); const a = st.t, t0 = performance.now(); if (calm.matches) { st.t = to; render(true); done && done(); return; } const f = n => { const p = clamp((n - t0) / ms, 0, 1); st.t = p < 1 ? lerp(a, to, 1 - Math.pow(1 - p, 3)) : to; render(); if (p < 1) tween = requestAnimationFrame(f); else done && done(); }; tween = requestAnimationFrame(f); }
let playT = 0;
function setPlay(on) {
  st.play = on; clearTimeout(playT); document.body.classList.toggle('playing', on); $('#play').setAttribute('aria-label', on ? W.pause : W.play); $('#play').title = on ? W.pause : W.play; if (!on) return; cancelAnimationFrame(tween);
  if (st.mode === 'img') { let j = imgAt(st.t); if (j >= IS().day.length - 1) j = -1; const go = () => { if (!st.play) return; if (isPl() ? !map.areTilesLoaded() : layer.to >= 0 && layer.j !== layer.to) { playT = setTimeout(go, 300); return; } if (++j >= IS().day.length) return setPlay(false); st.t = IS().day[j]; render(true); playT = setTimeout(go, 1700); }; go(); return; }
  if (st.view === 'shor' || st.view === 'ind') { st.view = 'holat'; st.focus = -1; pressed($('#view'), 'v', 'holat'); } if (st.t > TEND - .5 || st.t < R.a) st.t = R.a; let p = performance.now(); const f = n => { if (!st.play) return; st.t = Math.min(TEND, st.t + Math.min(80, n - p) * .0135); p = n; render(); if (st.t >= TEND) { setPlay(false); render(true); } else tween = requestAnimationFrame(f); }; tween = requestAnimationFrame(f);
}
function hash() { const s = st.sel, p = new URLSearchParams(), img = st.mode === 'img'; if (REG === 'sir') p.set('h', 'sirdaryo'); if (img) { p.set('s', IS().sana[imgAt(st.t)]); if (st.lay !== 'rgb') p.set('q', st.lay); if (!st.full) p.set('u', 0); } else { if (st.t < TEND) p.set('d', iso(Math.round(st.t))); if (st.view !== 'holat') p.set('v', st.view); if (st.view === 'ind' && st.ix !== 'keyin') p.set('x', st.ix); } if (st.crop !== 1) p.set('e', st.crop); if (s.t === 'd') p.set('t', s.i + 1); if (s.t === 'f') p.set('f', s.i + 1); if (st.lang !== 'uz') p.set('l', st.lang); const h = p.toString(); history.replaceState(null, '', h ? '#' + h : location.pathname + location.search); }

/* ---------- choices ---------- */
const pressed = (box, key, v) => $$('button', box).forEach(b => b.setAttribute('aria-pressed', String(b.dataset[key]) === String(v)));
let own = false;                                       // the visitor has moved the map by hand
const look = ms => { const s = st.sel; own = false; if (s.t !== 'f') return fit(s.t === 'd' ? M.V[s.i].b : M.bbox, ms); const b = boxM(s.i); map.fitBounds([toLL(b[0], b[1]), toLL(b[2], b[3])], { padding: pad(70), maxZoom: Math.max(13.8, Math.min(15, map.getZoom())), duration: calm.matches ? 0 : ms || 800 }); };
const refit = () => { if (small() && !own) setTimeout(() => look(400), 80); };
function setFull(v) { st.full = v; $('#full').setAttribute('aria-pressed', v); if (v) loadUa().catch(fail); render(true); }
function setMode(m, stay) { if (st.mode === m) { if (stay) render(true); return; } setPlay(false); if (narrow.matches) setMore(false); st.mode = m; st.focus = -1; pressed($('#tabs'), 'mode', m); $('#view').hidden = m === 'img'; $('#lay').hidden = m !== 'img'; if (m === 'img') { loadRas().catch(fail); if (st.full && M.u) loadUa().catch(fail); if (isPl()) st.t = PL.day[imgAt(st.t)]; else if (!stay) { let j = imgAt(st.t); if (st.t >= TEND) { const c = st.sel.t === 'f' ? triple(st.sel.i) : null; if (c && c.j[1] >= 0) j = c.j[1]; else M.day.forEach((d, k) => { if (d <= TEND && (M.day[j] > TEND || M.toza[k] > M.toza[j])) j = k; }); } st.t = M.day[j]; } } else { if (!stay) glide(TEND, 500); } render(true); if (!stay) refit(); }
async function select(s, move = true) {
  if (s.t === 'f') { await loadChunk(chunkOf(s.i)); }
  st.sel = s; st.focus = -1; layer && layer.pick(); const o = $('#scope option[value=f]'); if (o) o.remove(); $('#clear').hidden = s.t === 'r'; paintSaved();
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
const KEY = 'shor-yuvish:saqlangan' + (REG === 'sir' ? ':sir' : ''); let saved = [], keep = true;
const readSaved = () => { try { const v = JSON.parse(localStorage.getItem(KEY) || '[]'); saved = Array.isArray(v) ? v.filter(o => o && Array.isArray(o.c) && o.c.length === 2 && o.c.every(Number.isFinite)) : []; } catch (e) { saved = []; } settle(); };          // avval saqlangan belgilar ham yangi joyiga o'tadi
function settle(c) { let n = 0; for (const o of saved) if (isF(o) && G[chunkOf(o.f)] && (c == null || chunkOf(o.f) === c)) { o.c = tip(o.f); n++; } return n; }
const writeSaved = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)); keep = true; } catch (e) { keep = false; } paintSaved(); };
const isF = o => o.f >= 0 && o.f < M.n && Math.abs(A.ga[o.f] - o.ga) < .006;                       // still the same field in the data
const nameOf = o => o.n || (isF(o) ? `${I18N.cap(W.crop[A.ekin[o.f]])}, ${W.ha(A.ga[o.f] < 1 ? n2(A.ga[o.f]) : n1(A.ga[o.f]))}` : W.placeN(o.k || 1));
const subOf = o => { if (isF(o)) return `${dName(A.d[o.f])} · ${W.holat[H(o.f)]}`; const d = distAt({ lng: o.c[0], lat: o.c[1] }); return `${d >= 0 ? dName(d) + ' · ' : ''}${num(o.c[1], 4, W.dec, '')}, ${num(o.c[0], 4, W.dec, '')}`; };
const heldAt = () => st.sel.t === 'f' ? saved.findIndex(o => isF(o) && o.f === st.sel.i) : -1;
function paintSaved() {
  const b = $('#mark'), on = heldAt() >= 0, t = on ? W.unsave : W.save; b.hidden = st.sel.t !== 'f'; b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', t); b.title = t; const n = $('#savedN'); n.textContent = saved.length; n.hidden = !saved.length;
  const s = map && map.getSource('bm'); s && s.setData({ type: 'FeatureCollection', features: saved.map(o => ({ type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: o.c } })) });
}
const tip = f => { let b = null; for (const r of rings(f)) for (const p of r) if (!b || p[1] > b[1]) b = p; return toLL(b[0], b[1]).map(v => +v.toFixed(6)); };          // belgi uchi dalaning eng yuqori burchagida turadi, qo'shni dalaga tushmaydi
function toggleSaved() { const i = heldAt(); if (i >= 0) saved.splice(i, 1); else { const f = st.sel.i; saved.push({ f, ga: +A.ga[f].toFixed(2), c: tip(f), n: '' }); } writeSaved(); }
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
const inCrop = i => st.crop < 0 || A.ekin[i] === st.crop;
function setCrop(c) { st.crop = c; st.focus = -1; $('#crop').value = c; stats(); layer && layer.setVis(); render(true); }
const pad = p => { const r = st.sel.t === 'r'; if (flat.matches) return { top: 12, left: 14, right: r ? 14 : 58, bottom: 26 }; if (narrow.matches) { const h = $('.say').getBoundingClientRect().height, H_ = $('#map').clientHeight; return { top: Math.min(h + 12, H_ - 110), left: 14, right: r ? 14 : 58, bottom: 26 }; } return { top: p, bottom: p, right: p + 30, left: 400 + p }; };
const fit = (b, ms = 800) => map.fitBounds([[b[0], b[1]], [b[2], b[3]]], { padding: pad(26), duration: calm.matches ? 0 : ms });
function setLang(l) {
  st.lang = l; W = { ...L[l], ...L[l].hud[REG] }; document.documentElement.lang = l; document.title = W.title; pressed($('#lang'), 'l', l); $$('[data-t]').forEach(e => { e.textContent = W[e.dataset.t] || ''; }); $$('[data-ta]').forEach(e => { e.setAttribute('aria-label', W[e.dataset.ta] || ''); if (e.tagName === 'BUTTON') e.title = W[e.dataset.ta] || ''; }); $('#flow').setAttribute('aria-label', W.flowLabel); $('#play').setAttribute('aria-label', W.play); setMore(document.body.classList.contains('open'));
  if (!live) { loadWords(); return; } const s = $('#scope'), cs = $('#crop'), by = (a, b) => a[1].localeCompare(b[1], l); s.replaceChildren(new Option(W.region, 'r'), ...M.V.map((v, i) => [i, dName(i)]).sort(by).map(([i, n]) => new Option(n, i))); cs.replaceChildren(new Option(I18N.cap(W.crop[1]), 1), new Option(W.allCrops, -1), ...W.crop.map((n, i) => [i, I18N.cap(n)]).filter(v => v[0] !== 1 && v[0] !== 0).sort(by).map(([i, n]) => new Option(n, i)), new Option(I18N.cap(W.crop[0]), 0)); cs.value = st.crop;
  for (const o of labels) o.set(); select(st.sel, false); if ($('#sheetDist').open) buildDist(); if ($('#sheetHow').open) buildHow(); if ($('#sheetSaved').open) buildSaved();
}
const setMore = on => { document.body.classList.toggle('open', on); $('#more').textContent = on ? W.less : W.more; $('#more').setAttribute('aria-expanded', on); };
function buildDist() {
  stats(); const t = el('table'), h = el('tr'); W.dCols.forEach((x, j) => { const e = el('th', [1, 4, 5, 6, 7].includes(j) ? 'wd' : '', x); e.scope = 'col'; h.append(e); }); const th = el('thead'); th.append(h); const tb = el('tbody');
  const row = (n, q, sel, tot) => { const r = el('tr', tot ? 'tot' : ''), td = el('td'), b = el('button', '', n), k = v => v > 0 && v < 50 ? '<' + n1(.1) : n1(v / 1e3), p = q.h[2] / q.ha * 100, c = el('td', 'sh'), i = el('i'); b.type = 'button'; b.onclick = () => { $('#sheetDist').close(); if (st.mode !== 'map') setMode('map'); select(sel); }; td.append(b); i.style.width = p * .56 + 'px'; c.append(i, W.pct(n0(p))); r.append(td, el('td', 'wd', k(q.ha)), el('td', '', k(q.h[2])), c, el('td', 'wd', k(q.h[1])), el('td', 'wd', k(q.h[7])), el('td', 'wd', k(q.h[8])), el('td', 'wd', k(q.h[0])), el('td', '', q.h[2] > 0 ? W.davr[peak(q)] : '')); tb.append(r); };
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
  M = await (await fetch(DIR + 'meta.json', { cache: 'no-cache' })).json(); $('#view [data-v=shor]').hidden = !M.shorB; $('#reg').hidden = M.hud.length < 2; pressed($('#reg'), 'h', REG); M.day = M.sana.map(dayOf); const tot = M.chunk.reduce((a, c) => a + c[7], 0) + M.ab; let got = 0; const more = n => { got += n; pct = Math.min(99, Math.round(100 * got / tot)); if (!why) loadWords(); $('#loadBar').style.width = pct + '%'; };
  const [a, base] = await Promise.all([raw(DIR + 'a.bin'), fetch(`${DIR}base.json?v=${M.v}`).then(r => r.json()), lib()]); A = unpackAttr(a); more(M.ab); if (q.has('e')) { const e = +q.get('e'); if (e >= -1 && e < 12) st.crop = e; } stats();
  map = new maplibregl.Map({ container: 'map', antialias: true, attributionControl: false, dragRotate: false, pitchWithRotate: false, touchPitch: false, minZoom: Math.min(screen.width, screen.height) < 600 || small() ? 5 : 6, maxZoom: 17, bounds: [[M.bbox[0], M.bbox[1]], [M.bbox[2], M.bbox[3]]], fitBoundsOptions: { padding: pad(26) }, maxBounds: M.maxb, style: { version: 8, sources: {}, layers: [{ id: 'bg', type: 'background', paint: { 'background-color': '#f6f8f7' } }] } }); $('#map').map = map; map.touchZoomRotate.disableRotation(); map.keyboard.disableRotation();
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
  readSaved(); wire(); layoutRiver(); live = true; document.body.dataset.ready = 1; const v = q.get('v'); if (['davr', 'ind', 'shor'].includes(v) && (v !== 'shor' || M.shorB)) { st.view = v; pressed($('#view'), 'v', v); } if (['oldin', 'farq'].includes(q.get('x'))) { st.ix = q.get('x'); pressed($('#ixs'), 'x', st.ix); } if (q.has('d')) { const d = dayOf(q.get('d')); if (d >= T0 && d <= TEND) st.t = d; }
  await loadPl(); st.full = !!M.u && q.get('u') !== '0'; $('#full').setAttribute('aria-pressed', st.full); setLang(st.lang); $('#load').classList.add('mini'); const fi = +q.get('f') - 1, di = +q.get('t') - 1; if (fi >= 0 && fi < M.n) await select({ t: 'f', i: fi }); else if (di >= 0 && di < M.V.length) select({ t: 'd', i: di }); const sj = M.sana.indexOf((q.get('s') || '').slice(0, 10)), pj = PL && q.get('q') === 'pl' ? PL.sana.indexOf((q.get('s') || '').slice(0, 10)) : -1; if (pj >= 0) { st.lay = 'pl'; pressed($('#lay'), 'v', 'pl'); st.t = PL.day[pj]; setMode('img', true); } else if (sj >= 0) { st.t = M.day[sj]; if (q.get('q') === 'si') { st.lay = 'si'; pressed($('#lay'), 'v', 'si'); } setMode('img', true); }
  const pc = (q.get('c') || '').split(',').map(Number); if (pc.length === 3 && pc.every(Number.isFinite) && Math.abs(pc[1]) < 85) goTo([pc[0], pc[1]], clamp(pc[2], 5, 17), 0);
  else if (small()) requestAnimationFrame(() => requestAnimationFrame(() => look(0))); if (document.fonts) document.fonts.ready.then(() => { for (const o of labels) o.w = 0; render(true); });
  const todo = M.chunk.map((_, c) => c), pull = async () => { while (todo.length) { const c = todo.shift(); await loadChunk(c); more(M.chunk[c][7]); await new Promise(r => setTimeout(r)); } }; await Promise.all([1, 2, 3, 4, 5, 6].map(pull)); $('#load').classList.add('off'); document.body.dataset.all = 1; setTimeout(() => loadRas().catch(() => {}), 1500);
}
const tipHead = f => st.mode === 'map' && st.view === 'shor' ? I18N.cap(W.shor[SH(f)]) : st.mode === 'map' && st.view === 'ind' ? W.tipIx(ok(A.v0[f]) ? n3(A.v0[f]) : '–', ok(A.v1[f]) ? n3(A.v1[f]) : '–') : W.holat[H(f)];
function wire() {
  $('#tabs').onclick = e => { const b = e.target.closest('button'); b && setMode(b.dataset.mode); };
  $('#view').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (['shor', 'ind'].includes(b.dataset.v)) setPlay(false); st.view = b.dataset.v; st.focus = -1; pressed($('#view'), 'v', st.view); render(true); };
  $('#full').onclick = () => setFull(!st.full);
  $('#lay').onclick = e => { const b = e.target.closest('button'); if (!b) return; setPlay(false); st.lay = b.dataset.v; pressed($('#lay'), 'v', st.lay); st.t = IS().day[imgAt(st.t)]; render(true); };
  $('#ixs').onclick = e => { const b = e.target.closest('button'); if (!b) return; st.ix = b.dataset.x; pressed($('#ixs'), 'x', st.ix); render(true); };
  $('#reg').onclick = e => { const b = e.target.closest('button'); if (!b || b.dataset.h === REG) return; location.hash = (b.dataset.h === 'sir' ? 'h=sirdaryo&' : '') + 'l=' + st.lang; location.reload(); };
  map.on('render', drawValues);
  $('#scope').onchange = e => { const v = e.target.value; if (v !== 'f') select(v === 'r' ? { t: 'r' } : { t: 'd', i: +v }); }; $('#crop').onchange = e => { const c = +e.target.value; setCrop(c); };
  $('#clear').onclick = e => { letGo(); if (!e.detail) $('#scope').focus(); }; $('#mark').onclick = toggleSaved; addEventListener('storage', e => { if (e.key === KEY) { readSaved(); paintSaved(); if ($('#sheetSaved').open) buildSaved(); } });
  $('#more').onclick = () => { setMore(!document.body.classList.contains('open')); placeLabels(); }; $('#play').onclick = () => setPlay(!st.play); $('#zin').onclick = () => map.zoomIn(); $('#zout').onclick = () => map.zoomOut(); $('#home').onclick = () => select({ t: 'r' });
  for (const [b, s, f] of [['#openDist', '#sheetDist', buildDist], ['#openHow', '#sheetHow', buildHow], ['#openSaved', '#sheetSaved', () => buildSaved()]]) $(b).onclick = () => { f(); $(s).showModal(); $('.sbody', $(s)).scrollTop = 0; }; $$('.sheet').forEach(s => { s.onclick = e => { if (e.target === s || e.target.closest('[data-close]')) s.close(); }; });
  const fl = $('#flow'), at = e => clamp(Xi(e.clientX - fl.getBoundingClientRect().left), R.a, Rb()), mv = e => { const t = at(e); if (st.mode === 'img') st.t = IS().day[imgAt(t)]; else st.t = t > TEND - 1.5 ? TEND : t; render(); };
  fl.addEventListener('pointerdown', e => { st.drag = true; R.hv = null; setPlay(false); cancelAnimationFrame(tween); fl.setPointerCapture(e.pointerId); mv(e); }); fl.addEventListener('pointermove', e => { if (st.drag) return mv(e); if (e.pointerType !== 'mouse') return; const i = Math.round(at(e)); if (i !== R.hv) { R.hv = i; render(); } }); fl.addEventListener('pointerleave', () => { R.hv = null; render(); });
  for (const n of ['pointerup', 'pointercancel']) fl.addEventListener(n, () => { if (st.drag) { st.drag = false; st.t = Math.round(st.t); render(true); } });
  fl.addEventListener('keydown', e => { const k = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -10, PageUp: 10 }[e.key], hm = e.key === 'Home' ? -999 : e.key === 'End' ? 999 : 0; if (!k && !hm) return; e.preventDefault(); setPlay(false); if (st.mode === 'img') { const j = clamp(imgAt(st.t) + (hm || Math.sign(k) * (Math.abs(k) > 1 ? 4 : 1)), 0, IS().day.length - 1); st.t = IS().day[j]; render(true); } else glide(clamp(Math.round(st.t) + (hm || k), R.a, TEND), 180); });
  map.on('movestart', e => { if (e.originalEvent) own = true; }); map.on('moveend', placeLabels); map.on('zoom', placeLabels); let hv = null; const tip = $('#tip'), near = () => map.getZoom() >= 10.4;
  map.on('mousemove', e => { const o = pinAt(e.point); if (o) { map.getCanvas().style.cursor = 'pointer'; if (hv !== o) { hv = o; map.getSource('hov').setData(EMPTY); tip.replaceChildren(el('b', '', nameOf(o)), subOf(o)); } tip.hidden = false; tip.style.left = map.getContainer().offsetLeft + clamp(e.point.x, 100, map.getContainer().clientWidth - 100) + 'px'; tip.style.top = Math.max(70, e.point.y - 14) + 'px'; return; }
    const f = near() ? fieldAt(e.lngLat) : -1, d = f < 0 && !near() ? distAt(e.lngLat) : -1, k = f >= 0 ? 'f' + f : d >= 0 ? 'd' + d : ''; map.getCanvas().style.cursor = k ? 'pointer' : ''; if (k !== hv) { hv = k; map.getSource('hov').setData(f >= 0 ? ringsLL(f) : d >= 0 ? M.bound.features[d] : EMPTY); if (f >= 0) { const w = A.bosh[f] !== 255 && H(f) !== 4; tip.replaceChildren(el('b', '', tipHead(f)), `${I18N.cap(W.crop[A.ekin[f]])} · ${W.ha(A.ga[f] < 1 ? n2(A.ga[f]) : n1(A.ga[f]))}${w ? ' · ' + W.date(iso(A.bosh[f])) : ''}`); if (st.mode === 'img' && layer.j >= 0) { const s = srcOf(layer.j)[f]; tip.append(el('br'), s === 255 ? W.noImg : W.tipImg(W.date(M.sana[s]))); } } } tip.hidden = f < 0; if (f < 0) return; tip.style.left = map.getContainer().offsetLeft + clamp(e.point.x, 100, map.getContainer().clientWidth - 100) + 'px'; tip.style.top = Math.max(70, e.point.y) + 'px'; });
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
