/* gl.js — 감정대 화면. 한 장의 사각형에 층 다섯 장을 얹고, 렌즈 안쪽만 고른 도구의 빛으로 다시 계산한다. */
const FS = `precision highp float;varying vec2 v;uniform sampler2D tC,tH,tM,tI,tB;uniform vec2 uP,uPx;uniform float uA,uR,uZ,uM,uO,uFull,uT,uBack,uDim;uniform vec4 uRect;
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 h=fract(sin(vec4(dot(i,vec2(127.1,311.7)),dot(i+vec2(1,0),vec2(127.1,311.7)),dot(i+vec2(0,1),vec2(127.1,311.7)),dot(i+1.,vec2(127.1,311.7))))*43758.5);return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}
float hg(vec2 u){return texture2D(tH,u).r;}
vec2 gr(vec2 u,float s){vec2 e=uPx*s;return vec2(hg(u+vec2(e.x,0))-hg(u-vec2(e.x,0)),hg(u+vec2(0,e.y))-hg(u-vec2(0,e.y)));}
vec3 lit(vec2 u,float k){vec2 g=gr(u,1.);return texture2D(tC,u).rgb*(1.+k*dot(g,vec2(.75,.65)));}
vec3 loupe(vec2 u){vec3 c=lit(u,.9);vec2 g=gr(u,1.);float s=pow(max(0.,dot(normalize(vec3(-g*2.2,1.)),normalize(vec3(-.35,-.45,1.)))),40.);return c*1.12+s*.07;}
vec3 rake(vec2 u,vec2 c){vec2 q=(u-c)*vec2(uA,1.);vec2 l=q-vec2(-uR*1.25,-uR*.55);if(uFull>.5)l=vec2(.9,.4);vec2 g=gr(u,1.4)+.45*gr(u,3.);float w=.05*sin(u.x*uA*900.)*sin(u.y*900.);float d=.36+dot(normalize(l),-g)*2.1-smoothstep(.13,.02,hg(u))*.55+w;float f=uFull>.5?1.:1.35-.55*length(l)/uR;vec3 t=mix(vec3(dot(texture2D(tC,u).rgb,vec3(.33))),texture2D(tC,u).rgb,.4)*.55+.3;return t*vec3(1.25,1.02,.7)*max(0.,d)*1.75*f;}
vec3 uv(vec2 u){vec3 c=texture2D(tC,u).rgb;float L=dot(c,vec3(.3,.5,.2));vec3 m=texture2D(tM,u).rgb;float z=n2(u*vec2(9.,6.))*.6+n2(u*vec2(23.,19.)+4.)*.4;vec3 b=mix(vec3(.07,.05,.30),vec3(.36,.52,.74),L)+vec3(.10,.24,.13)*z;b*=.80+.25*z;b*=1.+.35*dot(gr(u,1.),vec2(.7));b=mix(b,vec3(.05,.015,.13)+.05*L,smoothstep(.12,.7,m.r)*.93);b=mix(b,vec3(.86,1.,.22)*(.8+.35*L),m.g);b+=vec3(.25,.75,1.)*smoothstep(.15,.7,m.b)*(1.1+.25*sin(uT*4.));return b;}
vec3 ir(vec2 u){float c=texture2D(tI,u).r;c+=(n2(u*vec2(700.,560.))-.5)*.05;return vec3(c*1.02,c,c*.93);}
vec3 tool(vec2 u,vec2 c){if(uM<.5)return loupe(u);if(uM<1.5)return rake(u,c);if(uM<2.5)return uv(u);if(uM<3.5)return ir(u);return texture2D(tB,u).rgb*vec3(1.14,1.02,.84);}
void main(){vec2 u=uRect.xy+v*uRect.zw;if(uFull>.5){gl_FragColor=vec4(clamp(tool(u,vec2(.5)),0.,1.),1.);return;}
vec3 b=uBack>.5?texture2D(tB,u).rgb*vec3(.20,.21,.25):lit(u,.55);vec2 e=min(u,1.-u);b*=.86+.14*smoothstep(0.,.08,min(e.x*uA,e.y));b*=1.-uDim;
vec2 q=(u-uP)*vec2(uA,1.);float d=length(q),a=uO*(1.-smoothstep(uR-.004,uR,d));
if(a>0.){vec2 s=uP+(u-uP)/uZ;s=mix(s,uP+(u-uP)/(uZ*.86),smoothstep(.75,1.,d/uR));vec3 t=tool(s,uP);if(s.x<0.||s.y<0.||s.x>1.||s.y>1.)t=vec3(.04);float sh=uBack>.5?1.12-.35*d/uR:1.;t*=sh*(1.-.35*smoothstep(uR*.8,uR,d));b=mix(b,t,a);}
vec3 gl=uM<.5?vec3(.5,.45,.3):uM<1.5?vec3(1.,.62,.25):uM<2.5?vec3(.36,.2,1.):uM<3.5?vec3(.8,.22,.16):vec3(1.,.8,.45);b+=gl*uO*.30*exp(-max(0.,d-uR)*16.)*step(uR,d);gl_FragColor=vec4(b,1.);}`;
export const MODE = { loupe: 0, rake: 1, uv: 2, ir: 3, back: 4 };
export class Desk {
  constructor(cv) {
    this.cv = cv; const g = (this.g = cv.getContext("webgl", { antialias: false, alpha: false, preserveDrawingBuffer: true })); if (!g) throw new Error("webgl");
    const sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(o)); return o; };
    const p = g.createProgram(); g.attachShader(p, sh(g.VERTEX_SHADER, "attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0,1);}")); g.attachShader(p, sh(g.FRAGMENT_SHADER, FS)); g.linkProgram(p); g.useProgram(p);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.bindAttribLocation(p, 0, "a"); g.vertexAttribPointer(g.getAttribLocation(p, "a"), 2, g.FLOAT, false, 0, 0);
    this.u = {}; for (const k of ["uP", "uPx", "uA", "uR", "uZ", "uM", "uO", "uFull", "uT", "uBack", "uDim", "uRect", "tC", "tH", "tM", "tI", "tB"]) this.u[k] = g.getUniformLocation(p, k);
    this.tex = ["tC", "tH", "tM", "tI", "tB"].map((k, i) => { const t = g.createTexture(); g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, t); for (const [a, b] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, a, b); g.uniform1i(this.u[k], i); return t; });
    this.s = { x: 0.5, y: 0.5, r: 0.2, zoom: 1.35, tool: "ir", on: 0, back: 0, dim: 0, t: 0 }; this.ready = false;
  }
  load(L) { const g = this.g; this.L = L; [L.col, L.hgt, L.msk, L.ir, L.back].forEach((c, i) => { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, this.tex[i]); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, c); }); this.w = L.col.width; this.h = L.col.height; this.ready = true; }
  size(w, h) { if (this.cv.width !== w || this.cv.height !== h) { this.cv.width = w; this.cv.height = h; } }
  draw(o = {}) {
    if (!this.ready) return; const g = this.g, u = this.u, s = { ...this.s, ...o }; g.viewport(0, 0, this.cv.width, this.cv.height); g.uniform2f(u.uP, s.x, s.y); g.uniform2f(u.uPx, 1 / this.w, 1 / this.h); g.uniform1f(u.uA, 1.25); g.uniform1f(u.uR, s.r); g.uniform1f(u.uZ, s.tool === "loupe" ? s.zoom * 2.1 : s.zoom); g.uniform1f(u.uM, MODE[s.tool]); g.uniform1f(u.uO, s.on); g.uniform1f(u.uFull, s.full ? 1 : 0); g.uniform1f(u.uT, s.t); g.uniform1f(u.uBack, s.back ? 1 : 0); g.uniform1f(u.uDim, s.dim); g.uniform4f(u.uRect, ...(s.rect || [0, 0, 1, 1])); g.drawArrays(g.TRIANGLES, 0, 3);
  }
  // 증거 사진·AI 비교용: 같은 셰이더로 원하는 부분만 찍는다. x, y는 0~1, size는 세로 대비 크기
  snap(tool, x, y, size, w = 200, h = 160) { const W = this.cv.width, H = this.cv.height; this.cv.width = w; this.cv.height = h; const sy = Math.min(1, size), sx = Math.min(1, (size * w) / h / 1.25); this.draw({ tool, full: 1, rect: [Math.min(1 - sx, Math.max(0, x - sx / 2)), Math.min(1 - sy, Math.max(0, y - sy / 2)), sx, sy] }); const c = document.createElement("canvas"); c.width = w; c.height = h; c.getContext("2d").drawImage(this.cv, 0, 0); this.cv.width = W; this.cv.height = H; this.draw(); return c; }
}
