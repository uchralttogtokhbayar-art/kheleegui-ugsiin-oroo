{
const $ = (s) => document.querySelector(s), AR = 16 / 9;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const portrait = () => innerWidth < innerHeight;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t, ease = (t) => t * t * (3 - 2 * t);

/* ---------------------------------------------------------------- drawings
   bg: painted room. fg: figures on their own sheet (array = successive drawings).
   cam: [x, y, zoom] from -> to; wide screens and tall screens are framed apart.  */
const seq = (n, k) => Array.from({ length: k }, (_, i) => `art/${n}_${i}.webp`);
const ART = {
  s01: { bg: 'art/s01.webp', mask: 'art/s01m.webp', cam: [[.5, .5, 1], [.62, .47, 1.30]], tall: [[.40, .5, 1], [.66, .48, 1.12]], rain: 1 },
  h2: { bg: 'art/h2bg.webp', mask: 'art/h2bgm.webp', fg: seq('h2', 20), cam: [[.5, .52, 1.02], [.5, .5, 1.12]], tall: [[.47, .5, 1], [.47, .5, 1.05]], rain: .8 },
  s03: { bg: 'art/s03.webp', mask: 'art/s03m.webp', fg: ['art/s03f.webp'], cam: [[.46, .53, 1.03], [.58, .48, 1.20]], tall: [[.46, .5, 1.02], [.62, .5, 1.12]], rain: .9 },
  s04: { still: 1, bg: 'art/s04.webp', mask: 'art/s04m.webp', fg: ['art/s04f.webp'], cam: [[.42, .5, 1.05], [.56, .52, 1.16]], tall: [[.43, .5, 1], [.55, .5, 1.05]], rain: .9 },
  s05: { still: 1, bg: 'art/s05.webp', mask: 'art/s05m.webp', fg: ['art/s05f.webp'], cam: [[.5, .5, 1.03], [.47, .48, 1.10]], tall: [[.32, .5, 1], [.52, .5, 1.04]], dust: 1, day: 1, hand: .5 },
  s05p: { bg: 'art/s05p.webp', mask: 'art/s05pm.webp', fg: ['art/s05pf.webp'], cam: [[.55, .48, 1.12], [.56, .45, 1.22]], tall: [[.56, .48, 1.03], [.56, .47, 1.1]], dust: .7, day: 1, hand: 1.6 },
  s05c: { bg: 'art/s05p.webp', mask: 'art/s05pm.webp', fg: ['art/s05cf.webp'], cam: [[.58, .48, 1.16], [.62, .52, 1.26]], tall: [[.60, .48, 1.05], [.66, .5, 1.12]], dust: .7, day: 1, hand: 2 },
  s06: { bg: 'art/s06.webp', cam: [[.46, .5, 1.12], [.47, .5, 1.34]], tall: [[.5, .5, 1], [.5, .5, 1.06]], dust: 1, dyn: 1 },
  s07: { still: 1, bg: 'art/s07.webp', mask: 'art/s07m.webp', fg: ['art/s07f.webp'], cam: [[.5, .5, 1.02], [.5, .5, 1.0]], tall: [[.27, .52, 1.02], [.84, .52, 1.02]], rain: 1 },
  s07a: { still: 1, bg: 'art/s07a.webp', mask: 'art/s07am.webp', fg: ['art/s07af.webp'], cam: [[.5, .5, 1.0], [.45, .52, 1.10]], tall: [[.84, .52, 1.02], [.27, .52, 1.04]], rain: 1 },
  s07b: { still: 1, bg: 'art/s07b.webp', mask: 'art/s07bm.webp', fg: ['art/s07bf.webp'], cam: [[.5, .5, 1.0], [.36, .52, 1.22]], tall: [[.70, .52, 1.02], [.31, .52, 1.12]], rain: .8 },
  s08a: { still: 1, bg: 'art/s08a.webp', mask: 'art/s08am.webp', fg: ['art/s08af.webp'], cam: [[.5, .52, 1.10], [.5, .5, 1.02]], tall: [[.37, .5, 1.05], [.46, .5, 1.0]], breath: .7, rain: 1 },
  s11b: { still: 1, bg: 'art/s11b.webp', mask: 'art/s11bm.webp', fg: ['art/s11bf.webp'], cam: [[.55, .5, 1.02], [.42, .52, 1.20]], tall: [[.70, .5, 1], [.33, .52, 1.08]], breath: .7, dust: .35, day: 1 },
  s08: { still: 1, bg: 'art/s08.webp', mask: 'art/s08m.webp', fg: ['art/s08f.webp'], cam: [[.5, .47, 1.03], [.5, .46, 1.07]], tall: [[.56, .5, 1.0], [.57, .5, 1.03]], breath: 1 },
  h9: { bg: 'art/h9bg.webp', mask: 'art/h9bgm.webp', fg: seq('h9', 20), cam: [[.45, .5, 1.03], [.46, .5, 1.1]], tall: [[.45, .5, 1], [.56, .5, 1]], rain: .55 },
  s10: { bg: 'art/s10.webp', mask: 'art/s10m.webp', fg: seq('s10', 4), cam: [[.5, .5, 1.03], [.47, .5, 1.13]], tall: [[.38, .5, 1], [.38, .5, 1.05]], rain: .5 },
  s11: { bg: 'art/s11.webp', mask: 'art/s11m.webp', cam: [[.46, .5, 1.02], [.74, .5, 1.5]], tall: [[.30, .5, 1], [.79, .5, 1.12]] }
};

/* ---------------------------------------------------------------- renderer */
const cv = $('#c'), gl = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
const FS = `#version 300 es
precision highp float;
uniform sampler2D aB,aF,aM,bB,bF,bM; uniform vec2 R; uniform float T,P,G,still;
uniform vec4 ca,cb,sa,sb; uniform vec4 xa,xb; uniform vec4 pa,pb; uniform vec3 tb; uniform vec2 tr; uniform float W;
out vec4 o;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fb(vec2 p){return n(p)*.55+n(p*2.1+7.)*.28+n(p*4.3+3.)*.17;}
// pen strokes of rain behind the glass, slow beads on it
vec2 rain(vec2 u,float k){
  float s=0.,b=0.,px=fwidth(u.y);
  for(int i=0;i<3;i++){float f=float(i);vec2 q=vec2(u.x*1.78+u.y*.10,u.y)*vec2(42.+f*23.,2.6+f*.8);q.y-=T*(3.6+f*.9)*(1.-still*.0);float c=floor(q.x);q.y+=h(vec2(c,f))*9.;
    vec2 id=vec2(c,floor(q.y)),g=fract(q);float r=h(id+f*17.);float L=.18+.34*h(id+3.);
    s+=step(r,.34*k)*smoothstep(.10,.03,abs(g.x-.5))*smoothstep(0.,.06,g.y)*smoothstep(L,L-.08,g.y)*(.42-.09*f);}
  for(int i=0;i<2;i++){float f=float(i);vec2 q=u*vec2(1.78,1.)*(13.+f*9.);float c=floor(q.x);float sp=h(vec2(c,9.+f));q.y-=T*(.03+.16*sp*sp);q.y+=sp*13.;vec2 id=vec2(c,floor(q.y));vec2 g=fract(q)-.5;
    float r=h(id+f*5.);if(r<.30*k){g-=(vec2(h(id+1.),h(id+2.))-.5)*.5;g.x*=1.5+.4*h(id+4.);float d=length(g)-(.045+.075*h(id+6.));float e=px*(13.+f*9.);b=max(b,smoothstep(e,-e,d));s-=smoothstep(.030+e,.030-e,d)*.0;}}
  return vec2(clamp(s,0.,1.),b);}
vec2 motes(vec2 u,float k){
  float a=0.,e=0.,px=fwidth(u.y);
  for(int i=0;i<3;i++){float f=float(i);vec2 q=u*vec2(1.78,1.)*(5.+f*3.5);q+=vec2(T*(.030+.012*f),T*(.018+.01*f)+.35*sin(T*.16+f*2.+f*3.));vec2 id=floor(q),g=fract(q)-.5;
    float r=h(id+f*31.);if(r<.22*k){g-=(vec2(h(id+1.),h(id+2.))-.5)*.55;float an=h(id+8.)*3.+T*.12;g=mat2(cos(an),-sin(an),sin(an),cos(an))*g;g.y*=1.7;float d=length(g)-(.018+.030*h(id+6.))*(1.+.25*sin(atan(g.y,g.x)*3.+r*9.));float w=px*(5.+f*3.5);a=max(a,smoothstep(w,-w,d));e=max(e,smoothstep(w+.012,-w+.012,d));}}
  return vec2(a,e);}
vec3 scene(sampler2D B,sampler2D F,sampler2D M,vec4 c,vec4 s,vec4 x,vec4 p,vec2 v){
  // c: centre, scale.xy | s: fg shift, fg zoom, brightness | x: hasFg, hasMask, rain, day | p: dust, breath, lamp, -
  vec2 u=c.xy+(v-.5)*c.zw;
  float ph=floor(T*5.)*(1.-still);vec2 bo=(vec2(n(u*38.+ph*7.3),n(u*38.+ph*3.1+40.))-.5)*.00125;
  vec3 m=x.y>.5?texture(M,u).rgb:vec3(0);
  vec2 ub=u+bo;ub.x+=m.g*(sin(u.y*5.+T*.55+u.x*30.)*.0020+sin(T*.31+u.y*2.)*.0016)*smoothstep(.0,.7,u.y)*(1.-still);
  vec3 col=texture(B,ub).rgb;
  if(x.z>0.){vec2 r=rain(u,x.z);vec3 rc=vec3(.66,.73,.86);col=mix(col,rc,r.x*m.r*.62);col=mix(col,vec3(.80,.85,.92),r.y*m.r*.60);}
  float fl=.5+.5*n(vec2(T*.7,2.));col*=1.+m.b*(.05*fl+.03)*p.z;col+=vec3(.17,.085,.025)*m.b*(.30+.22*fl)*p.z*(1.-x.w);
  if(x.x>.5){vec2 w=(u-c.xy)/s.z+c.xy+s.xy;w.y+=p.y*(sin(T*1.23)*.0016)*smoothstep(1.,.25,u.y)*(1.-still);vec4 f=texture(F,w+bo);col=col*(1.-f.a)+f.rgb*(1.+m.b*.03);}
  if(p.x>0.){vec2 d=motes(u,p.x);vec3 k=x.w>.5?vec3(1.,.97,.88):vec3(.95,.80,.56);col=mix(col,x.w>.5?vec3(.45,.30,.26):vec3(.10,.08,.13),(d.y-d.x)*.5);col=mix(col,k,d.x*.85);}
  return col*s.w;}
void main(){
  vec2 v=gl_FragCoord.xy/R;v.y=1.-v.y;vec3 A=P<1.?scene(aB,aF,aM,ca,sa,xa,pa,v):vec3(0);
  if(P>0.){vec3 B=scene(bB,bF,bM,cb,sb,xb,pb,v);vec2 q=v*vec2(R.x/R.y,1.);float w=fb(q*2.6+3.)*.72+fb(q*11.)*.16+n(q*vec2(60.,9.))*.06;float e=P*1.36-.18;float k=smoothstep(w-.17,w+.17,e);A=mix(A,B,k);A*=1.-.16*k*(1.-k)*4.*(1.-abs(P-.5));}
  // place for the words
  vec2 z=(v-tb.xy)/tr;float d=exp(-dot(z,z)*1.6)*abs(tb.z);A=mix(A,tb.z>0.?vec3(.040,.043,.075):vec3(.965,.90,.77),d);
  // paper and grain
  vec2 g=gl_FragCoord.xy/max(1.,R.y/1000.);g=mat2(.80,.60,-.60,.80)*g;float pa_=n(g*.71)*.5+n(mat2(.6,-.8,.8,.6)*g*.33+9.)*.5-.5;float gr=h(g+floor(T*10.)*(1.-still)*13.7)-.5;
  float L=dot(A,vec3(.3,.6,.1));A*=1.+pa_*.075+gr*.045;A+=(.012+pa_*.012)*(1.-L)*step(.004,L);
  vec2 e2=v-.5;A*=1.-dot(e2,e2)*.42;A=mix(A,vec3(.945,.885,.775)*(1.+pa_*.05),W);o=vec4(A*G,1.);}`;
let U = {}, pr;
const blank = {};
function tex(img) {
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
  if (img) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
  for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  return t;
}
function setup() {
  if (!gl) return;
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(x)); return x; };
  pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, '#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}')); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
  U = {}; for (const k of 'aB,aF,aM,bB,bF,bM,R,T,P,G,still,ca,cb,sa,sb,xa,xb,pa,pb,tb,tr,W'.split(',')) U[k] = gl.getUniformLocation(pr, k);
  'aB,aF,aM,bB,bF,bM'.split(',').forEach((k, i) => gl.uniform1i(U[k], i));
  blank.t = tex(null);
}
const store = {};
const grab = async (u, tries = 2) => { try { const r = await fetch(u); if (!r.ok) throw 0; return await createImageBitmap(await r.blob()); } catch (e) { if (tries) return grab(u, tries - 1); throw new Error('drawing ' + u); } };
function load(id) {
  const a = ART[id];
  return store[id] ||= (async () => {
    const [bg, mask, ...fg] = await Promise.all([grab(a.bg), a.mask ? grab(a.mask) : null, ...(a.fg || []).map((u) => grab(u))]);
    const s = { id, a, bg, mask, fg, f: 0, up: -1 };
    if (a.dyn) { s.cv = document.createElement('canvas'); s.cv.width = 1920; s.cv.height = 1080; s.dirty = true; }
    if (gl) { s.tb = tex(bg); s.tm = mask ? tex(mask) : blank.t; s.tf = fg.length ? tex(fg[0]) : s.cv ? tex(s.cv) : blank.t; s.up = 0; }
    return s;
  })().catch((e) => { delete store[id]; throw e; });
}
async function drop(keep) { for (const id in store) if (!keep.includes(id)) { const p = store[id]; delete store[id]; const s = await p.catch(() => null); if (!s) continue; if (gl) for (const t of [s.tb, s.tm, s.tf]) if (t !== blank.t) gl.deleteTexture(t); [s.bg, s.mask, ...s.fg].forEach((b) => b?.close?.()); } }

// what the camera sees right now
const view = { a: null, b: null, p: 0, g: .0, gT: .0, still: 0, shade: [.5, .8, 0], sr: [.4, .16], shadeT: 0, w: 0, wT: 0 };
function frame(s, now) {
  const a = s.a, tall = portrait(), [c0, c1] = tall ? a.tall : a.cam, k = calm.matches ? .5 : ease(clamp((now - s.t0) / s.dur, 0, 1));
  let x = lerp(c0[0], c1[0], k), y = lerp(c0[1], c1[1], k), z = lerp(c0[2], c1[2], k), w = innerWidth / innerHeight;
  z *= 1 + (s.push || 0); let sx = w > AR ? 1 : w / AR, sy = w > AR ? AR / w : 1; sx /= z; sy /= z;
  if (a.hand && !calm.matches) { const t = now / 1000, m = a.hand * .0055; x += m * (Math.sin(t * 1.7) + .5 * Math.sin(t * 4.1 + 1)); y += m * (Math.sin(t * 2.1 + 2) + .4 * Math.sin(t * 5.3)); }
  if (!calm.matches) { x += view.mx * .006; y += view.my * .004; }
  x = clamp(x, sx / 2, 1 - sx / 2); y = clamp(y, sy / 2, 1 - sy / 2);
  return { x, y, sx, sy, fx: calm.matches || a.still ? 0 : clamp((x - .5) * .030, -.012, .012), fy: calm.matches || a.still ? 0 : clamp((y - .5) * .02, -.008, .008), fz: calm.matches || a.still ? 1 : 1 + (z - 1) * .035 };
}
view.mx = view.my = 0; let tmx = 0, tmy = 0;
function bind(s, o, now) {
  const c = frame(s, now), a = s.a, q = o ? 'b' : 'a'; s.c = c;
  if (s.fg.length && s.up !== s.f) { gl.activeTexture(gl.TEXTURE0 + o * 3 + 1); gl.bindTexture(gl.TEXTURE_2D, s.tf); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, s.fg[s.f]); s.up = s.f; }
  if (s.cv && s.dirty) { gl.activeTexture(gl.TEXTURE0 + o * 3 + 1); gl.bindTexture(gl.TEXTURE_2D, s.tf); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, s.cv); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); s.dirty = false; }
  [s.tb, s.tf, s.tm].forEach((t, i) => { gl.activeTexture(gl.TEXTURE0 + o * 3 + i); gl.bindTexture(gl.TEXTURE_2D, t); });
  gl.uniform4f(U['c' + q], c.x, c.y, c.sx, c.sy); gl.uniform4f(U['s' + q], s.cv ? 0 : c.fx, s.cv ? 0 : c.fy, s.cv ? 1 : c.fz, 1);
  gl.uniform4f(U['x' + q], s.fg.length || s.cv ? 1 : 0, s.mask ? 1 : 0, a.rain || 0, a.day || 0); gl.uniform4f(U['p' + q], a.dust || 0, a.breath || 0, 1, 0);
}
function flat(s, c, x) { // plain fallback without WebGL
  const W = cv.width, H = cv.height, d = (i) => i && x.drawImage(i, (c.x - c.sx / 2) * i.width, (c.y - c.sy / 2) * i.height, c.sx * i.width, c.sy * i.height, 0, 0, W, H); d(s.bg); d(s.fg[s.f]); d(s.cv);
}
let last = 0, scaleQ = 1, slow = 0, tAcc = 0;
function size() { const d = Math.min(devicePixelRatio || 1, 2) * scaleQ, k = Math.min(1, 2560 / (innerWidth * d)); cv.width = innerWidth * d * k; cv.height = innerHeight * d * k; if (gl) gl.viewport(0, 0, cv.width, cv.height); }
function draw(now) {
  requestAnimationFrame(draw);
  const dt = Math.min(100, now - last); last = now; if (document.hidden) return;
  if (dt > 30) { if (++slow > 50 && scaleQ > .5) { scaleQ *= .8; slow = 0; size(); } } else slow = Math.max(0, slow - 1);
  tAcc += view.still ? 0 : dt * (calm.matches ? .35 : 1);
  view.g += clamp(view.gT - view.g, -dt / view.gs, dt / view.gs); view.shade[2] += (view.shadeT - view.shade[2]) * Math.min(1, dt / 700);
  view.w += clamp(view.wT - view.w, -dt / 1200, dt / 7000);
  view.mx += (tmx - view.mx) * dt / 900; view.my += (tmy - view.my) * dt / 900;
  live?.(now, dt); if (!view.a) return;
  if (view.b && view.tp) { view.p = clamp((now - view.t1) / view.tp, 0, 1); if (view.p >= 1) { view.a = view.b; view.b = null; view.p = 0; view.done?.(); } }
  if (!gl) { const x = cv.getContext('2d'); x.globalAlpha = 1; flat(view.a, frame(view.a, now), x); if (view.b) { x.globalAlpha = view.p; flat(view.b, frame(view.b, now), x); } if (view.w) { x.globalAlpha = view.w; x.fillStyle = '#f1e2c6'; x.fillRect(0, 0, cv.width, cv.height); } x.globalAlpha = 1 - view.g; x.fillStyle = '#000'; x.fillRect(0, 0, cv.width, cv.height); view.a.c = frame(view.a, now); return; }
  gl.useProgram(pr); bind(view.a, 0, now); if (view.b) bind(view.b, 1, now);
  gl.uniform2f(U.R, cv.width, cv.height); gl.uniform1f(U.T, (tAcc / 1000) % 3600); gl.uniform1f(U.P, view.p); gl.uniform1f(U.G, ease(view.g)); gl.uniform1f(U.W, ease(view.w)); gl.uniform1f(U.still, view.still || calm.matches ? 1 : 0);
  gl.uniform3f(U.tb, ...view.shade); gl.uniform2f(U.tr, ...view.sr); gl.drawArrays(gl.TRIANGLES, 0, 3);
}
view.gs = 3000; let live = null;

/* ---------------------------------------------------------------- the running film */
let way = null, token = 0, scene = -1, tap = null;
const Stop = Symbol();
const guard = (k) => { if (k !== token) throw Stop; };
const wait = (ms, k) => new Promise((r, j) => setTimeout(() => (k === token ? r() : j(Stop)), ms));
const tapOr = (ms, k) => new Promise((r, j) => { const f = () => { clearTimeout(i); tap = null; k === token ? r() : j(Stop); }; const i = setTimeout(f, ms); tap = f; });
async function show(id, k, dur = 16000, cut = 2800) {
  const s = await load(id); guard(k); s.t0 = performance.now(); s.dur = dur; view.still = 0;
  if (!view.a) { view.a = s; return s; }
  if (view.a === s) return s;
  view.b = s; view.t1 = performance.now(); view.tp = calm.matches ? 1200 : cut; view.p = 0; return s;
}
const poem = $('#poem'), hint = $('#hint');
const say = (t) => { if (t) hint.textContent = t; hint.classList.toggle('on', !!t); };
function clear() { [...poem.children].forEach((e) => { e.classList.remove('on'); setTimeout(() => e.remove(), 1500); }); view.shadeT = 0; }
/* pos: wide {l,t,w} in % of the screen; tall screens use `T` (top %) */
function words(lines, pos, opt = {}) {
  const box = document.createElement('div'), tall = portrait(); box.className = 'line on' + (opt.day ? ' day' : '');
  const p = tall ? { l: 9, t: pos.T ?? 9, w: 82, b: pos.B } : pos;
  if (p.c && !tall) { box.style.left = '50%'; box.style.transform = 'translateX(-50%)'; box.style.textAlign = 'center'; box.style.width = 'max-content'; } else box.style.left = p.l + '%';
  if (p.b != null) box.style.bottom = p.b + '%'; else box.style.top = p.t + '%';
  box.style.maxWidth = p.w + 'vw';
  const els = lines.map((t) => { const e = document.createElement('p'); t.split(' ').forEach((w, i) => { if (i) e.append(' '); const s = document.createElement('i'); s.textContent = w; e.append(s); }); box.append(e); return e; });
  poem.append(box);
  const r = box.getBoundingClientRect(); view.shade[0] = (r.left + r.width / 2) / innerWidth; view.shade[1] = (r.top + r.height / 2) / innerHeight; view.sr = [r.width / innerWidth * .72 + .05, r.height / innerHeight * .8 + .07]; view.shadeT = opt.day ? -.55 : (opt.dark ?? .62);
  return els;
}
async function write(e, k, gap = 190) { for (const w of e.children) { w.classList.add('on'); await wait(gap, k); } }

const LINES = [
  'Маргаашийг би мэдэхгүй, бас хармааргүй',
  'Тиймээс ганцхан удаа надаас чанга атгаач',
  'Нүд рүү минь хараад ганцхан үг чихэнд шивнээч',
  'Хүлээж байсан эсвэл хүсэж байсан аль нь ч хамаагүй',
  'Чи л хамгаас хэрэгтэй яг одоо',
  'Өчигдөр шигээ зүгээр л намайг зөвшөөр',
  'Өнгөрөх цаг хугацааг ингэж л аргадъя',
  'Чамтай таарсан би хэчнээн азгүйгээ',
  'Хэлээд түлхмээр байвч',
  'Яг одоо болохоор чамаас дулаахан хүн надад үгүй',
  'Битгий тавь гэж гуйхгүй ээ',
  'Гэхдээ дахиад жаахан оршооч, зөвхөн надад',
  'Нэгэнт л хэн хэнээ мэдэлгүй явахаас хойш',
  'Дахиад зүгээр л инээгээч, ганцхан надад',
  'Ингэж л байж маргааш чамайг би үзэн ядаж чадна'
];

/* pointer state shared by the scenes that are touched */
const ptr = { x: .5, y: .5, down: false, seen: 0 };
addEventListener('pointermove', (e) => { ptr.x = e.clientX / innerWidth; ptr.y = e.clientY / innerHeight; ptr.seen = performance.now(); if (e.pointerType === 'mouse') { tmx = ptr.x * 2 - 1; tmy = ptr.y * 2 - 1; } });
addEventListener('pointerdown', (e) => { if (e.target.closest('#sound,#marks,#photo,#choice,#dial,#enter,#again')) return; ptr.down = true; ptr.x = e.clientX / innerWidth; ptr.y = e.clientY / innerHeight; ptr.seen = performance.now(); });
for (const t of ['pointerup', 'pointercancel', 'blur']) addEventListener(t, (e) => { if (t === 'pointerup' && ptr.down) tap?.(); ptr.down = false; });
addEventListener('contextmenu', (e) => e.preventDefault());

const FILM = [
  async (k) => { // 1. the room
    Sound.mix({ rain: 1, glass: 1, city: .8, room: .5, vinyl: .5 }, 4);
    await show('s01', k, 21000); view.gs = 5000; view.gT = 1; await wait(4200, k);
    const [a] = words([LINES[0]], { c: 1, b: 17, w: 80, B: 20 }); await write(a, k, 430); await tapOr(7500, k);
  },
  async (k) => { // 2. hold me
    Sound.mix({ rain: .55, glass: .5, city: .4, room: .9, vinyl: .5, breath: .5, piano: .35 }); const s = await show('h2', k, 26000); s.f = 5;
    let v = .27, held = 0, was = false, released = 0, on = true, t0 = performance.now(), touched = false;
    live = (now, dt) => {
      const want = ptr.down || keyHold; if (want && !was) { Sound.cloth(); touched = true; say(''); } if (!want && was && held > 1100) released = now; was = want;
      if (want) held += dt; const goal = want ? 1 : 0; if (now - t0 > 3000 || touched) v += clamp(goal - v, -dt / (touched ? 5200 : 15000), dt / 1900);
      const tremble = want && v > .97 && !calm.matches && Math.sin(now / 90) * Math.sin(now / 1300) > .8 ? -1 : 0; s.f = clamp(Math.round(v * 19) + tremble, 0, 19); s.push = .15 * ease(v);
    };
    await wait(1800, k); const [a] = words([LINES[1]], { l: 6, t: 74, w: 44, T: 9 }); await write(a, k, 330); if (!touched) say('Дараад, бүү тавь.');
    const end = performance.now() + 24000; while (performance.now() < end && !(released && performance.now() - released > 4300 && !ptr.down)) await wait(120, k); say('');
  },
  async (k) => { // 3. the whisper
    Sound.mix({ rain: .10, glass: .08, room: .5, breath: 1, tone: 5200 }, 2.2); await show('s03', k, 21000); await wait(3400, k);
    const [a] = words([LINES[2]], { l: 5, t: 13, w: 25, T: 8 }); await write(a, k, 760); await tapOr(6800, k);
  },
  async (k) => { // 4. right now
    Sound.mix({ rain: .6, glass: .6, city: .3, room: .9, vinyl: .8, piano: .85 }); await show('s04', k, 26000); await wait(2600, k);
    const [a, b] = words([LINES[3], LINES[4]], { l: 6, t: 10, w: 56, T: 8 }); await write(a, k, 260); await wait(1300, k); await write(b, k, 330); await tapOr(9000, k);
  },
  async (k) => { // 5. yesterday
    Sound.mix({ room: .9, city: .5, vinyl: 1.3, piano: .7, tone: 1500 }, 2.4); await show('s05', k, 22000, 3400); load('s05p').catch(() => {}); load('s05c').catch(() => {}); await wait(2800, k);
    const [a] = words([LINES[5]], { l: 5, t: 6, w: 60, T: 8 }, { day: 1 }); await write(a, k, 260);
    const ph = $('#photo'); ph.firstChild.src = 'art/photo.webp'; place(ph); ph.classList.add('on'); let open = false;
    await new Promise((r, j) => { const i = setTimeout(() => (k === token ? r() : j(Stop)), 15000); ph.onclick = () => { clearTimeout(i); open = true; k === token ? r() : j(Stop); }; });
    ph.classList.remove('on'); ph.onclick = null;
    if (open) { Sound.shutter(); clear(); await show('s05p', k, 7000, 1500); await wait(4700, k); Sound.cloth(); await show('s05c', k, 6000, 420); await wait(3300, k); }
  },
  async (k) => { // 6. time
    Sound.mix({ rain: .45, glass: .35, room: 1, vinyl: .6, piano: .5 }, 4); const s = await show('s06', k, 20000, 3600), d = $('#dial'); Object.assign(clock, { off: 0, vel: 0, grab: false, s, k, moved: 0, t0: performance.now() }); live = clock.run; d.classList.add('on'); d.tabIndex = 0;
    await wait(2800, k); const [a] = words([LINES[6]], { l: 5, t: 40, w: 23, T: 8 }); await write(a, k, 330); if (!clock.moved) say('Зүүг буцааж эргүүл.');
    const end = performance.now() + 14000; while ((performance.now() < end || clock.grab) && !(clock.moved && !clock.grab && Math.abs(clock.off) < .01 && performance.now() - clock.moved > 2600)) await wait(150, k); say('');
  },
  async (k) => { // 7. the contradiction
    Sound.mix({ rain: .9, glass: .9, city: .7, room: .4, piano: .18 }); await show('s07', k, portrait() ? 17000 : 26000, 3200); await wait(3200, k);
    const [a, b] = words([LINES[7], LINES[8]], { l: 6, t: 10, w: 42, T: 8 }); await write(a, k, 330); await wait(1500, k); await write(b, k, 420); await wait(1200, k);
    const c = $('#choice'); c.classList.add('on'); c.inert = false;
way = null; load('s07a').catch(() => {}); load('s07b').catch(() => {});
    await new Promise((r, j) => { const i = setTimeout(() => { way = 'stay'; k === token ? r() : j(Stop); }, 30000); c.onclick = (e) => { if (!e.target.dataset.c) return; clearTimeout(i); way = e.target.dataset.c; k === token ? r() : j(Stop); }; });
    c.classList.remove('on'); c.inert = true; clear(); load(way === 'push' ? 's08a' : 's08').catch(() => {});
    if (way === 'push') { Sound.mix({ rain: 1, glass: 1, city: .8, room: .3 }, 5); await wait(700, k); Sound.steps(6, .9); await show('s07a', k, 9000, 3000); await wait(7600, k); }
    else { Sound.mix({ rain: .6, glass: .6, city: .3, room: .8, vinyl: .5, piano: .55 }, 5); await wait(700, k); Sound.steps(3, .5); await show('s07b', k, 10000, 3000); await wait(2200, k); Sound.cloth(); await wait(5600, k); }
  },
  async (k) => { // 8. warmth
    if (way === 'push') { // the same floor, one person
      Sound.mix({ rain: .9, glass: .8, city: .5, room: .5, breath: .45, piano: .22 }, 4); await show('s08a', k, 24000, 4200); await wait(4600, k);
      const [e] = words([LINES[9]], { l: 5, t: 11, w: 58, T: 8 }); await write(e, k, 480); return tapOr(10500, k);
    }
    Sound.mix({ rain: .3, glass: .25, room: 1, vinyl: .7, breath: .8, piano: 1 }, 4); await show('s08', k, 30000, 4200); await wait(4200, k);
    const [a] = words([LINES[9]], { l: 4.5, t: 12, w: 25, T: 74 }, { dark: .5 }); await write(a, k, 420); await tapOr(12000, k);
  },
  async (k) => { // 9. a little longer
    Sound.mix({ rain: .5, glass: .5, city: .5, room: .6, breath: .35 }, 4); const s = await show('h9', k, 24000, 3400); s.f = 0; const stay = way !== 'push'; let v = 0, near = 0, t0 = performance.now(), spent = 0, turn = false;
    live = (now, dt) => { // 0 together, 1 apart. Coming close brings them back, for as long as it can.
      const d = Math.hypot((ptr.x - .47) * innerWidth / innerHeight, ptr.y - .5), c = (now - ptr.seen < 2600 || ptr.down) && d < .38 || keyHold; if (c && !near && v > .15) { Sound.cloth(); say(''); } near = c;
      if (now - t0 < 4600) return;
      if (stay) { if (v > .52) turn = true; if (c) turn = turn || v > .2; v = clamp(v + (turn ? -dt / (c ? 4200 : 8200) : dt / 9500), 0, 1); }
      else if (c && spent < 6500 && v < .74) { spent += dt; v = Math.max(0, v - dt / 2600); } else v = Math.min(1, v + dt / (v > .6 ? 5600 : 9200));
      s.f = Math.round(v * 19);
    };
    await wait(2600, k); const [a, b] = words([LINES[10], LINES[11]], { l: 6, t: 68, w: 52, T: 8 }); await write(a, k, 330); await wait(1200, k); await write(b, k, 330); if (v < .8 && !(turn && v < .1)) say('Гар руу ойрт.');
    while (stay ? !(turn && v <= 0) : v < 1) await wait(150, k); say(''); await wait(3600, k);
  },
  async (k) => { // 10. one last smile
    Sound.mix({ rain: .3, glass: .3, room: .6, vinyl: .4, piano: .4 }, 3); const gone = way === 'push', s = await show(gone ? 's05p' : 's10', k, 20000, 3600); s.f = 0; document.body.classList.toggle('day', gone); await wait(3000, k);
    const [a, b] = words([LINES[12], LINES[13]], gone ? { l: 71, t: 24, w: 25, T: 74 } : { l: 57, t: 54, w: 42, T: 74 }, { day: gone }); await write(a, k, 300); await wait(1100, k); await write(b, k, 330); await wait(1300, k);
    if (!gone) { s.f = 1; await wait(420, k); s.f = 2; await wait(520, k); s.f = 3; } else Sound.shutter(); await wait(gone ? 2200 : 2400, k);
    Sound.hold(true, .25); view.still = 1; s.t0 += 0; const fz = performance.now(), t0 = s.t0; live = (now) => { s.t0 = t0 + now - fz; }; await wait(3000, k); live = null; view.still = 0; Sound.hold(false, 4);
  },
  async (k) => { // 11. tomorrow
    const stay = way !== 'push'; document.body.classList.toggle('day', stay);
    if (stay) { // they fell asleep. It is already tomorrow.
      Sound.mix({ room: .5, city: .3, breath: .6 }, 5); await show('s11b', k, 26000, 6500); await wait(3500, k); Sound.birds(9); await wait(5500, k); Sound.resolve();
    } else { Sound.mix({ room: .35, city: .12 }, 5); await show('s11', k, 24000, 6000); await wait(3000, k); Sound.steps(5, .55); await wait(6500, k); }
    const [a] = words([LINES[14]], stay ? { l: 5, t: 9, w: 62, T: 8 } : { c: 1, b: 17, w: 80, B: 18 }, { day: stay }); await write(a, k, 520); await wait(8500, k); clear(); await wait(1200, k);
    Sound.mix(stay ? { room: .2, city: .2 } : { room: .12 }, 6); if (stay) view.wT = 1; else { view.gs = 6000; view.gT = 0; } $('#marks').classList.remove('on'); $('#sound').classList.remove('on'); await wait(8200, k);
    $('#end').classList.toggle('morning', stay); $('#end').classList.add('on'); await wait(4200, k); for (const g of [$('#again'), $('#other')]) { g.classList.add('on'); g.tabIndex = 0; await wait(1200, k); }
  }
];
const PATH = () => way === 'push' ? { 7: 's08a', 9: 's05p', 10: 's11' } : { 10: 's11b' };
const at = (i) => PATH()[i] || ORDER[i];
const ORDER = ['s01', 'h2', 's03', 's04', 's05', 's06', 's07', 's08', 'h9', 's10', 's11'];
function place(ph) { const t = portrait(); ph.style.left = t ? '52%' : '70%'; ph.style.top = t ? '56%' : '47%'; }

/* the clock: hands drawn by the same pen */
const clock = {
  off: 0, vel: 0, grab: false, moved: 0, lastSec: 0,
  run(now, dt) {
    const c = clock, s = c.s; if (!c.grab) { const a = -c.off * 9 - c.vel * 4.6; c.vel += a * dt / 1000; c.off += c.vel * dt / 1000; if (Math.abs(c.off) < .002 && Math.abs(c.vel) < .01) c.off = c.vel = 0; }
    const sec = Math.floor((now - c.t0) / 1900); if (sec !== c.lastSec) { c.lastSec = sec; Sound.clockTick(sec % 2); }
    const m = 1.0 + (now - c.t0) / 1000 * .0028 + c.off; if (Math.abs(m - (c.m ?? -9)) > .0016 || s.dirtyOnce !== s) { c.m = m; s.dirtyOnce = s; c.paint(s, m, sec); }
    if (s.c) { const r = 270 / 1920 / s.c.sx * innerWidth, x = ((.5 - s.c.x) / s.c.sx + .5) * innerWidth, y = ((.5 - s.c.y) / s.c.sy + .5) * innerHeight, d = $('#dial').style; d.width = d.height = r * 2 + 'px'; d.left = x - r + 'px'; d.top = y - r + 'px'; clock.cx = x; clock.cy = y; }
    $('#dial').setAttribute('aria-valuenow', Math.round(c.off / 6.283 * 12));
  },
  paint(s, m, sec) {
    const x = s.cv.getContext('2d'), R = 259; x.clearRect(0, 0, 1920, 1080); x.save(); x.translate(960, 540);
    const hand = (a, L, w, back, col) => { x.save(); x.rotate(a); x.beginPath(); x.moveTo(-w * .55, back); x.quadraticCurveTo(-w * 1.15, -L * .45, -w * .28, -L * .96); x.lineTo(0, -L); x.lineTo(w * .32, -L * .95); x.quadraticCurveTo(w * 1.05, -L * .5, w * .5, back + 1); x.closePath(); x.fillStyle = col; x.fill(); x.restore(); };
    const hr = 10.18 / 12 * 6.283 + (m - 1.0) / 12, mn = m;
    x.save(); x.translate(9, 8); hand(hr, R * .50, 8.5, 22, 'rgba(74,68,88,.45)'); hand(mn, R * .76, 6, 28, 'rgba(74,68,88,.45)'); x.restore();
    hand(hr, R * .50, 8.5, 22, '#15111c'); hand(mn, R * .76, 6, 28, '#15111c'); x.beginPath(); x.arc(0, 0, 9.5, 0, 7); x.fillStyle = '#15111c'; x.fill(); x.beginPath(); x.arc(-1, -1, 4, 0, 7); x.fillStyle = '#a3703f'; x.fill(); x.restore(); s.dirty = true;
  }
};
{ const d = $('#dial'); let la = 0; const ang = (e) => Math.atan2(e.clientX - clock.cx, clock.cy - e.clientY);
  d.addEventListener('pointerdown', (e) => { clock.grab = true; la = ang(e); d.setPointerCapture(e.pointerId); say(''); });
  d.addEventListener('pointermove', (e) => { if (!clock.grab) return; const a = ang(e); let v = a - la; if (v > Math.PI) v -= 2 * Math.PI; if (v < -Math.PI) v += 2 * Math.PI; la = a; clock.off = clamp(clock.off + v, -75, .25); clock.vel = 0; if (Math.abs(v) > .001) clock.moved = performance.now(); });
  for (const t of ['pointerup', 'pointercancel']) d.addEventListener(t, () => { if (clock.grab && clock.moved) clock.moved = performance.now(); clock.grab = false; });
  d.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { clock.vel -= 5; clock.moved = performance.now(); say(''); e.preventDefault(); e.stopPropagation(); } }); }

/* ---------------------------------------------------------------- moving through it */
function tidy() { live = null; tap = null; say(''); clear(); $('#photo').classList.remove('on'); $('#dial').classList.remove('on'); $('#dial').tabIndex = -1; $('#choice').classList.remove('on'); $('#choice').inert = true; $('#end').classList.remove('on'); for (const g of [$('#again'), $('#other')]) { g.classList.remove('on'); g.tabIndex = -1; } view.wT = 0; view.still = 0; Sound.hold(false, 1.5); }
async function go(i) {
  const k = ++token; tidy(); scene = i; view.gT = 1; document.body.classList.toggle('day', i === 4); $('#marks').classList.add('on'); $('#sound').classList.add('on');
  [...$('#marks').children].forEach((b, j) => { b.className = j < i ? 'past' : j === i ? 'now' : ''; j === i ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'); });
  if (i < 7) way = null; if (ORDER[i + 1] && i !== 6) load(at(i + 1)).catch(() => {});
  try { await FILM[i](k); guard(k); if (i < 10) { await load(at(i + 1)); guard(k); go(i + 1); setTimeout(() => drop([view.a?.id, view.b?.id, at(scene), at(scene + 1), scene === 4 && 's05p', scene === 4 && 's05c', scene === 6 && 's07a', scene === 6 && 's07b', scene === 6 && 's08a', scene === 6 && 's08']), 9000); } }
  catch (e) { if (e !== Stop) { console.warn(e); if (k === token) { say('Холболт тасарлаа. Дахин оролдож байна.'); setTimeout(() => k === token && go(i), 4000); } } }
}
let keyHold = false;
addEventListener('keydown', (e) => { if (scene < 0 || e.target.closest('input')) return; if (e.key === 'ArrowRight' && scene < 10) go(scene + 1); else if (e.key === 'ArrowLeft' && scene > 0) go(scene - 1); else if (e.key === ' ' && !e.target.closest('button')) { keyHold = true; if (!e.repeat) tap?.(); e.preventDefault(); } });
addEventListener('keyup', (e) => { if (e.key === ' ') keyHold = false; });
ORDER.forEach((_, i) => { const b = document.createElement('button'); b.setAttribute('aria-label', `Үзэгдэл ${i + 1}`); b.onclick = () => go(i); $('#marks').append(b); });
$('#mute').onclick = () => $('#mute').setAttribute('aria-pressed', Sound.toggle());
$('#vol').oninput = (e) => { Sound.volume = e.target.value / 100; $('#mute').setAttribute('aria-pressed', +e.target.value === 0); };
$('#again').onclick = async () => { ++token; tidy(); Sound.start(); view.a = null; view.b = null; view.p = 0; view.g = 0; view.w = 0; way = null; await wait(900, token).catch(() => {}); go(0); };
$('#other').onclick = () => { Sound.start(); go(6); };
$('#enter').onclick = () => { if (scene >= 0) return; Sound.start(); $('#enter').classList.add('off'); setTimeout(() => $('#enter').remove(), 1900); go(0); };
document.addEventListener('visibilitychange', () => Sound.sleep(document.hidden));
addEventListener('resize', () => { size(); place($('#photo')); });
$('#choice').inert = true;
cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); }); cv.addEventListener('webglcontextrestored', () => { for (const id in store) delete store[id]; setup(); view.a = view.b = null; if (scene >= 0) go(scene); });

setup(); size(); requestAnimationFrame(draw);
load('s01').then((s) => { if (scene >= 0) return; s.t0 = performance.now(); s.dur = 1e9; view.a = s; view.gs = 9000; view.gT = .30; }).catch(() => {});
window.film = { go, view, set way(v) { way = v; }, get way() { return way; }, get scene() { return scene; } };
}
