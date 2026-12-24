// Logo 3D: letras da fonte infladas e dois zeros com olhos. Uso: node logo.js [escala] → logo.webp e rosto.png
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const FS = `#version 300 es
precision highp float; out vec4 cor; uniform vec2 tam,desl,vis,campo; uniform sampler2D dist,tom; uniform vec4 olho[4]; uniform int nolhos; uniform vec2 mira;
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
vec3 gira(vec3 p){p.yz*=rot(.20);p.xz*=rot(-.10);return p;}
vec2 uv(vec2 p){return vec2(p.x/campo.x+.5,.5-p.y/campo.y);}
vec2 mapa(vec3 p){p=gira(p);
  vec2 e=max(abs(p.xy)-campo*.49,0.);float d2=texture(dist,uv(p.xy)).r+length(e);
  vec2 q=vec2(d2+.095,abs(p.z)-.15+.095);float d=min(max(q.x,q.y),0.)+length(max(q,0.))-.095;vec2 m=vec2(d,1.);
  for(int i=0;i<nolhos;i++){float o=length(p-vec3(olho[i].xy,.15))-olho[i].z;if(o<m.x)m=vec2(o,2.+float(i));}
  return m;}
vec3 nor(vec3 p){vec2 e=vec2(.004,0.);return normalize(vec3(mapa(p+e.xyy).x-mapa(p-e.xyy).x,mapa(p+e.yxy).x-mapa(p-e.yxy).x,mapa(p+e.yyx).x-mapa(p-e.yyx).x));}
float sombra(vec3 o,vec3 l){float r=1.,t=.015;for(int i=0;i<40;i++){float h=mapa(o+l*t).x;r=min(r,.5+.5*h/(.16*t));if(r<0.)break;t+=clamp(h*.8,.006,.06);if(t>1.2)break;}r=max(r,0.);return r*r*(3.-2.*r);}
float ao(vec3 p,vec3 n){float s=0.,k=1.;for(int i=1;i<6;i++){float h=.025*float(i);s+=(h-mapa(p+n*h).x)*k;k*=.72;}return clamp(1.-2.6*s,0.,1.);}
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
void main(){
  vec2 u=(gl_FragCoord.xy+desl-tam/2.)/tam*vis;vec3 o=vec3(u,3.),d=vec3(0.,0.,-1.);float t=1.8;vec2 m;bool ok=false;
  for(int i=0;i<170;i++){m=mapa(o+d*t);if(m.x<.0007){ok=true;break;}t+=m.x*.7;if(t>4.5)break;}
  if(!ok){cor=vec4(0.);return;}
  vec3 p=o+d*t,n=nor(p),q=gira(p),l=normalize(vec3(-.5,.85,.8)),f=normalize(vec3(.9,.1,.5)),h=normalize(l-d);vec3 b;float br=.45;
  if(m.y<1.5)b=lin(textureLod(tom,uv(q.xy),0.).rgb);
  else{int i=int(m.y-1.5);vec3 e=normalize(q-vec3(olho[i].xy,.15));vec2 mi=olho[i].w>.5?vec2(-.30,.34):mira;b=dot(e,normalize(vec3(mi,1.)))>.80?lin(vec3(.05,.055,.11)):vec3(.98);br=.9;}
  float s=sombra(p+n*.006,l),a=ao(p,n),dl=max(dot(n,l),0.),env=dl*.75+.25*smoothstep(-.4,1.,dot(n,l));
  vec3 c=b*(vec3(1.,.97,.92)*1.25*env*mix(.4,1.,s)+vec3(.82,.88,1.)*.66*(.62+.38*n.y)*a+vec3(1.,.75,.65)*.22*max(dot(n,f),0.)*a);
  c+=vec3(1.)*pow(max(dot(n,h),0.),60.)*br*s;c+=vec3(1.)*pow(1.-max(n.z,0.),3.5)*.14*a;
  c=c/(1.+max(max(c.r,c.g),c.b)*.10)*1.06;cor=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.);}`;
const AZUL = '#2b3df4', CORAL = '#ff6338', OURO = '#ffc31a';
// letra, cor, sobe/desce, giro, tamanho
const PALAVRA = [['B', AZUL, 0, -5, 1], ['y', AZUL, .05, 4, 1], ['t', AZUL, -.02, -4, 1], ['e', AZUL, .05, 5, 1], ['p', AZUL, 0, -3, 1], ['r', AZUL, .05, 4, 1], ['0', CORAL, .10, -7, .92], ['n', AZUL, 0, 3, 1], ['t', AZUL, .05, -4, 1], ['0', OURO, .02, 9, .92]];
const CENAS = [['logo', PALAVRA, 5.95, 1.52, 1760, 'webp'], ['rosto', [['0', OURO, 0, -6, 1]], 1.0, 1.0, 128, 'png']];
(async () => {
  const esc = +process.argv[2] || 1, fonte = fs.readFileSync(path.join(__dirname, '../numeros.woff2')).toString('base64');
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage();
  for (const [nome, letras, VW, VH, larg, tipo] of CENAS) {
    const u = await p.evaluate(async ([FS, letras, VW, VH, L, fonte, tipo]) => {
      const ff = new FontFace('N', `url(data:font/woff2;base64,${fonte})`, { weight: '100 900' }); document.fonts.add(await ff.load());
      const PX = 360, CW = Math.round(VW * PX), CH = Math.round(VH * PX), nova = () => { const c = document.createElement('canvas'); c.width = CW; c.height = CH; return c.getContext('2d', { willReadFrequently: true }); };
      const m = nova(), cor = nova(), olhos = []; for (const x of [m, cor]) { x.textBaseline = 'alphabetic'; x.textAlign = 'center'; }
      const f = t => `800 ${PX * t}px N`, folga = .052 * PX; let tot = -folga; const larg = letras.map(([c, , , , t]) => { m.font = f(t); const w = m.measureText(c).width; tot += w + folga; return w; });
      const so = letras.length === 1, base = CH / 2 + PX * (so ? .33 : .21); let x = (CW - tot) / 2;
      letras.forEach(([c, k, dy, g, t], i) => {
        const cx = x + larg[i] / 2, cy = base - dy * PX, a = g * Math.PI / 180, meio = -.33 * PX * t;
        for (const y of [m, cor]) { y.save(); y.translate(cx, cy + meio); y.rotate(a); y.font = f(t); y.fillStyle = y === m ? '#fff' : k; y.fillText(c, 0, -meio); if (y === cor) { y.lineWidth = 26; y.lineJoin = 'round'; y.strokeStyle = k; y.globalCompositeOperation = 'destination-over'; y.strokeText(c, 0, -meio); } y.restore(); }
        if (c === '0') for (const s of [-1, 1]) { const ox = s * .108 * t * PX, oy = -.265 * t * PX; olhos.push([(cx + ox * Math.cos(a) - oy * Math.sin(a) - CW / 2) / PX, (CH / 2 - (cy + meio + ox * Math.sin(a) + oy * Math.cos(a))) / PX, .108 * t, i > 7 ? 1 : 0]); }
        x += larg[i] + folga;
      });
      // distância até a borda das letras (exata, linha a linha e coluna a coluna)
      const px = m.getImageData(0, 0, CW, CH).data, edt = dentro => { const g = new Float32Array(CW * CH); for (let i = 0; i < g.length; i++) { const al = px[i * 4 + 3] / 255, v = dentro ? al : 1 - al; g[i] = v >= 1 ? 1e9 : v <= 0 ? 0 : Math.max(0, v - .5) ** 2; }
        const um = (n, o, st) => { const v = new Int32Array(n), z = new Float32Array(n + 1), h = new Float32Array(n); for (let i = 0; i < n; i++) h[i] = g[o + i * st]; let k = 0; z[0] = -1e20; z[1] = 1e20; for (let q = 1; q < n; q++) { let s; do { const r = v[k]; s = (h[q] + q * q - h[r] - r * r) / (2 * q - 2 * r); } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = 1e20; } k = 0; for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; g[o + q * st] = (q - v[k]) ** 2 + h[v[k]]; } };
        for (let c = 0; c < CW; c++) um(CH, c, CW); for (let r = 0; r < CH; r++) um(CW, r * CW, 1); return g; };
      const A = edt(true), B = edt(false), D = new Float32Array(CW * CH); for (let i = 0; i < D.length; i++) D[i] = (Math.sqrt(Math.min(B[i], 1e8)) - Math.sqrt(Math.min(A[i], 1e8))) / PX - .016;
      // alisa a distância: tira ranhuras e arredonda as quinas
      const raio = Math.round(PX * .022), alisa = (n, k, o, st) => { const h = new Float32Array(n); let s = 0; const v = i => D[o + Math.max(0, Math.min(n - 1, i)) * st]; for (let i = -raio; i <= raio; i++) s += v(i); for (let i = 0; i < n; i++) { h[i] = s / (2 * raio + 1); s += v(i + raio + 1) - v(i - raio); } for (let i = 0; i < n; i++) D[o + i * st] = h[i]; };
      for (let k = 0; k < 3; k++) { for (let c = 0; c < CW; c++) alisa(CH, k, c, CW); for (let r = 0; r < CH; r++) alisa(CW, k, r * CW, 1); }
      const S = 2, W = L * S, H = Math.round(L * VH / VW) * S, T = 256, c = document.createElement('canvas'); c.width = c.height = T; const g = c.getContext('webgl2', { premultipliedAlpha: false, preserveDrawingBuffer: true }); g.getExtension('OES_texture_float_linear');
      const pr = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0,1);}'], [g.FRAGMENT_SHADER, FS]]) { const h = g.createShader(t); g.shaderSource(h, s); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(h)); g.attachShader(pr, h); }
      g.linkProgram(pr); g.useProgram(pr); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
      const U = n => g.getUniformLocation(pr, n), tex = (i, fn) => { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, g.createTexture()); fn(); for (const [a, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, a, v); };
      tex(0, () => g.texImage2D(g.TEXTURE_2D, 0, g.R32F, CW, CH, 0, g.RED, g.FLOAT, D)); tex(1, () => g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, cor.canvas));
      g.uniform1i(U('dist'), 0); g.uniform1i(U('tom'), 1); g.uniform2f(U('tam'), W, H); g.uniform2f(U('vis'), VW, VH); g.uniform2f(U('campo'), VW, VH); g.uniform2f(U('mira'), .28, .18); g.uniform1i(U('nolhos'), olhos.length); g.uniform4fv(U('olho'), [...olhos.flat(), ...Array(16).fill(0)].slice(0, 16));
      const o = document.createElement('canvas'); o.width = W; o.height = H; const q = o.getContext('2d');
      for (let ty = 0; ty < H; ty += T) for (let tx = 0; tx < W; tx += T) { g.uniform2f(U('desl'), tx, ty); g.viewport(0, 0, T, T); g.drawArrays(g.TRIANGLES, 0, 3); q.drawImage(c, tx, H - ty - T); await new Promise(r => setTimeout(r)); }
      const z = document.createElement('canvas'); z.width = L; z.height = H / S; const y = z.getContext('2d'); y.imageSmoothingQuality = 'high'; y.drawImage(o, 0, 0, L, H / S); if (so) return z.toDataURL('image/' + tipo, .9);
      const i = y.getImageData(0, 0, z.width, z.height).data; let x0 = 1e9, x1 = 0, y0 = 1e9, y1 = 0; for (let k = 0; k < i.length; k += 4) if (i[k + 3]) { const a = k / 4 % z.width, b = k / 4 / z.width | 0; x0 = Math.min(x0, a); x1 = Math.max(x1, a); y0 = Math.min(y0, b); y1 = Math.max(y1, b); }
      const r = document.createElement('canvas'); r.width = x1 - x0 + 5; r.height = y1 - y0 + 5; r.getContext('2d').drawImage(z, 2 - x0, 2 - y0); return r.toDataURL('image/' + tipo, .9);
    }, [FS, letras, VW, VH, Math.round(larg * esc), fonte, tipo]);
    fs.writeFileSync(path.join(__dirname, nome + '.' + tipo), Buffer.from(u.split(',')[1], 'base64'));
  }
  await b.close();
})();
