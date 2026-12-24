// Desenha os ícones 3D (formas matemáticas, sem modelos prontos). Uso: node gerar.js [largura] → *.png
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const FS = `#version 300 es
precision highp float; out vec4 cor; uniform vec2 tam; uniform vec2 desl; uniform int cena;
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*h*k/6.;}
float cap(vec3 p,vec3 a,vec3 b,float r1,float r2){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-mix(r1,r2,h);}
float rbox(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float cil(vec3 p,float h,float r,float a){vec2 d=vec2(length(p.xz)-r+a,abs(p.y)-h+a);return min(max(d.x,d.y),0.)+length(max(d,0.))-a;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float dobrado(vec3 p,float x,float y,float r){ // dedo fechado: sobe um pouco, vira para a frente e desce
  float d=cap(p,vec3(x,y-.12,.02),vec3(x,y+.05,.22),r*1.05,r*1.1);
  d=smin(d,cap(p,vec3(x,y+.05,.22),vec3(x*.97,y-.25,.38),r*1.1,r*1.04),.16);
  return smin(d,cap(p,vec3(x*.97,y-.25,.38),vec3(x*.95,y-.40,.24),r*1.04,r),.12);}
vec2 mao(vec3 p,bool um){
  float palma=smin(rbox(p-vec3(.01,.0,0.),vec3(.54,.50,.23),.22),cap(p,vec3(0.,-.3,0.),vec3(0.,-1.0,-.02),.36,.30),.25);
  float d=palma;
  d=smin(d,dobrado(p,.125,.50,.155),.05); 
  d=smin(d,dobrado(p,.39,.43,.146),.05)  ;
  float a=dobrado(p,-.15,.53,.16), b=dobrado(p,-.42,.49,.156), i=cap(p,vec3(-.38,.36,.05),vec3(-.42,1.36,.05),.19,.165);
  // quatro dedos, do indicador (esquerda) ao mínimo (direita)
  d=smin(d,a,.045); d=smin(d,um?i:b,um?.16:.045);
  float t=cap(p,vec3(-.42,-.28,.12),vec3(-.50,.00,.38),.22,.19);
  t=smin(t,cap(p,vec3(-.50,.00,.38),vec3(-.04,um?.17:.12,.60),.19,.162),.14);
  d=smin(d,t,.05);
  float punho=cil(p-vec3(0.,-1.08,-.02),.22,.46,.11);
  return punho<d?vec2(punho,2.):vec2(d,1.);}
vec3 pl(vec3 p,int k){ // leva o ponto para o espaço de cada placa
  if(k==1){p-=vec3(.36,.12,.32);p.xy*=rot(.16);p.xz*=rot(-.30);p.yz*=rot(.06);}
  else{p-=vec3(-.42,.36,-.30);p.xy*=rot(-.20);p.xz*=rot(-.22);p.yz*=rot(.06);}
  return p;}
vec2 placa(vec3 q){float d=rbox(q,vec3(.62,.877,.075),.065);float c=cil(q-vec3(0.,-1.05,-.05),.42,.10,.08);return c<d?vec2(c,4.):vec2(d,3.);}
vec2 mapa(vec3 p){
  if(cena==0){vec2 a=placa(pl(p,0)),b=placa(pl(p,1));return a.x<b.x?a:vec2(b.x,b.y+10.);}
  p/=cena==1?1.:1.18; p-=cena==1?vec3(.20,-.10,0.):vec3(.02,.27,0.); p.xz*=rot(cena==1?.38:.34); p.xy*=rot(cena==1?-.10:.08);
  vec2 m=mao(p,cena==1);if(cena==2)m.x*=1.18;return m;}
vec3 nor(vec3 p){vec2 e=vec2(.0012,0.);return normalize(vec3(mapa(p+e.xyy).x-mapa(p-e.xyy).x,mapa(p+e.yxy).x-mapa(p-e.yxy).x,mapa(p+e.yyx).x-mapa(p-e.yyx).x));}
float sombra(vec3 o,vec3 l){float r=1.,t=.03;for(int i=0;i<44;i++){float h=mapa(o+l*t).x;r=min(r,.5+.5*h/(.13*t));if(r<0.)break;t+=clamp(h,.012,.12);if(t>3.5)break;}r=max(r,0.);return r*r*(3.-2.*r);}
float ao(vec3 p,vec3 n){float s=0.,k=1.;for(int i=1;i<7;i++){float h=.05*float(i);s+=(h-mapa(p+n*h).x)*k;k*=.72;}return clamp(1.-1.5*s,0.,1.);}
bool ret(vec2 p,float x,float y,float w,float h,float r){vec2 q=abs(p-vec2(x+w/2.,y+h/2.))-vec2(w,h)/2.+r;return length(max(q,0.))+min(max(q.x,q.y),0.)<r;}
bool tinta(vec2 m,bool um){ // mesmo desenho da placa de papel, em milímetros
  if(ret(m,22.,22.,166.,253.,7.)&&!ret(m,32.,32.,146.,233.,3.))return true;
  if(!um)return ret(m,57.,60.,96.,177.,48.)&&!ret(m,90.,93.,30.,111.,15.);
  if(m.x>87.5&&m.x<122.5&&m.y>60.&&m.y<237.)return true;
  if(m.x>57.&&m.x<153.&&m.y>207.&&m.y<237.)return true;
  if(m.x>62.&&m.x<90.){float k=(m.x-62.)/28.;return m.y>84.-24.*k&&m.y<118.-16.5*k;}
  return false;}
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
void main(){
  vec2 u=(gl_FragCoord.xy+desl-tam/2.)/tam.y*3.15; vec3 o=vec3(u*.0,7.5),d=normalize(vec3(u/7.5,-1.));o=vec3(0.,0.,7.5);
  float t=4.5;vec2 m;bool ok=false;for(int i=0;i<150;i++){m=mapa(o+d*t);if(m.x<.0008){ok=true;break;}t+=m.x*.8;if(t>11.)break;}
  if(!ok){cor=vec4(0.);return;}
  vec3 p=o+d*t,n=nor(p),l=normalize(vec3(-.55,.85,.75)),f=normalize(vec3(.9,.1,.55)),v=-d,h=normalize(l+v);
  bool frente=m.y>10.;float id=frente?m.y-10.:m.y;vec3 b;
  if(id<1.5)b=lin(vec3(1.,.795,.13));else if(id<2.5)b=lin(vec3(.17,.24,.96));else if(id<3.5){
    vec3 q=pl(p,frente?1:0);b=lin(vec3(.985));if(q.z>.055){vec2 a=vec2(q.x/.62*105.+105.,148.5-q.y/.877*148.5);if(tinta(a,frente))b=lin(vec3(.075,.08,.13));}
    else b=lin(vec3(1.,.40,.23));}
  else b=lin(vec3(.17,.24,.96));
  float s=sombra(p+n*.01,l),a=ao(p,n),dl=max(dot(n,l),0.),env=dl*.75+.25*smoothstep(-.4,1.,dot(n,l));
  vec3 c=b*(vec3(1.,.97,.92)*1.22*env*mix(.34,1.,s)+vec3(.80,.86,1.)*.62*(.6+.4*n.y)*a+vec3(1.,.72,.62)*.22*max(dot(n,f),0.)*a);
  if(id<1.5)c+=lin(vec3(1.,.45,.12))*.11*(1.-a+.35*(1.-s)); // cor quente nas dobras
  c+=vec3(1.)*pow(max(dot(n,h),0.),70.)*.38*s; c+=vec3(1.)*pow(1.-max(dot(n,v),0.),3.5)*.17*a;
  c=c/(1.+max(max(c.r,c.g),c.b)*.10)*1.06;
  cor=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.);}`;
(async () => {
  const L = +process.argv[2] || 760, b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage();
  for (const [i, nome] of ['placas', 'um', 'zero'].entries()) {
    const u = await p.evaluate(async ([FS, L, cena]) => {
      const S = 2, W = L * S, T = 190, c = document.createElement('canvas'); c.width = c.height = T; const g = c.getContext('webgl2', { premultipliedAlpha: false, preserveDrawingBuffer: true });
      const pr = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0,1);}'], [g.FRAGMENT_SHADER, FS]]) { const h = g.createShader(t); g.shaderSource(h, s); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(h)); g.attachShader(pr, h); }
      g.linkProgram(pr); g.useProgram(pr); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
      const U = n => g.getUniformLocation(pr, n); g.uniform2f(U('tam'), W, W); g.uniform1i(U('cena'), cena);
      const o = document.createElement('canvas'); o.width = o.height = W; const x = o.getContext('2d');
      for (let ty = 0; ty < W; ty += T) for (let tx = 0; tx < W; tx += T) { g.uniform2f(U('desl'), tx, ty); g.viewport(0, 0, T, T); g.drawArrays(g.TRIANGLES, 0, 3); x.drawImage(c, tx, W - ty - T); await new Promise(r => setTimeout(r)); }
      const f = document.createElement('canvas'); f.width = f.height = L; const y = f.getContext('2d'); y.imageSmoothingQuality = 'high'; y.drawImage(o, 0, 0, L, L); return f.toDataURL('image/webp', .9);
    }, [FS, L, i]);
    fs.writeFileSync(path.join(__dirname, nome + '.webp'), Buffer.from(u.split(',')[1], 'base64'));
  }
  await b.close();
})();
