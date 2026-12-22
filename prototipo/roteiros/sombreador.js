// Programas de vídeo (GLSL) da cena. A palavra não é uma malha: é um campo de
// distância. Para cada pixel, um raio avança até encostar na superfície, e a
// superfície pode afinar, ondular ou engrossar conforme o calor naquele ponto.

export const VERTICE = `#version 300 es
in vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }`;

// Textura de ruído repetível, desenhada uma vez ao abrir a página.
// R: nuvem · G: veios e trincas · B: células · A: grão fino
export const RUIDO = `#version 300 es
precision highp float;
uniform float uLado; out vec4 cor;
vec2 h2(vec2 p){ p = vec2(dot(p, vec2(127.1,311.7)), dot(p, vec2(269.5,183.3))); return fract(sin(p)*43758.5453); }
float gr(vec2 p, float per){
  vec2 i = floor(p), f = fract(p), u = f*f*f*(f*(f*6.-15.)+10.);
  #define G(o) dot(h2(mod(i+o, per))*2.-1., f-o)
  return mix(mix(G(vec2(0,0)),G(vec2(1,0)),u.x), mix(G(vec2(0,1)),G(vec2(1,1)),u.x), u.y);
}
float fbm(vec2 p, float per, int n){ float s=0., a=.5; for(int i=0;i<n;i++){ s+=a*gr(p,per); p*=2.; per*=2.; a*=.5; } return s; }
float veio(vec2 p, float per){ float s=0., a=.55; for(int i=0;i<4;i++){ s+=a*pow(1.-abs(gr(p,per))*2.2, 6.); p*=2.; per*=2.; a*=.5; } return s; }
void main(){
  vec2 u = gl_FragCoord.xy/uLado;
  vec2 w = vec2(fbm(u*4.,4.,4), fbm(u*4.+17.,4.,4));
  float d1=9., d2=9.; vec2 q=u*14., i=floor(q), f=fract(q);
  for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 o=vec2(x,y); float d=length(o+h2(mod(i+o,14.))-f); if(d<d1){d2=d1;d1=d;} else if(d<d2) d2=d; }
  cor = vec4(fbm(u*5.,5.,6)+.5, clamp(veio(u*4.+w*.9,4.),0.,1.), clamp(d2-d1,0.,1.), fbm(u*40.,40.,4)+.5);
}`;

export const CENA = `#version 300 es
precision highp float;
uniform vec2 uRes, uCampo;
uniform float uTempo, uFrente, uFoco;
uniform int uA, uB;               // matéria que sai e matéria que entra
uniform vec3 uOlho; uniform mat3 uCam;
uniform sampler2D uSdf, uCalor, uRuido;
out vec4 cor;

const float D = .2;               // meia profundidade das letras
const float ZM = D + .15;         // limite da região onde existe matéria
float gM;                         // mistura entre uA e uB neste pixel

vec4 ru(vec2 p){ return texture(uRuido, p); }
vec2 campo(vec2 p){                // x: letra · y: letra com pingentes
  vec2 u = p/uCampo+.5, k = clamp(u,.002,.998);
  return texture(uSdf, k).rg + length((u-k)*uCampo);
}
float calor(vec2 p){ return texture(uCalor, clamp(p/uCampo+.5,0.,1.)).r; }
float smin(float a, float b, float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
float solido(float d, float z, float prof, float r){
  vec2 w = vec2(d+r, abs(z)-prof+r);
  return min(max(w.x,w.y),0.)+length(max(w,0.))-r;
}

/* ---------- volumes ---------- */
float nucleo(vec3 p){ return solido(campo(p.xy).r, p.z, D, .035); }

float derretido(vec2 p){ return smoothstep(.16,.62, calor(p)*(1.+(ru(p*.42).r-.5)*1.5)); }
float vGelo(vec3 p, vec2 c){
  float n = ru(p.xy*.33+p.z*.21).r, q = derretido(p.xy);
  float esp = mix(.07+(n-.5)*.12, -.03, smoothstep(.35,1.,q)) + .03*exp(-pow((q-.45)/.2,2.));
  float a = solido(c.r, p.z, D, .06)-esp;
  float b = solido(c.g, p.z, D*.85, .15)+.015+q*.3;
  return smin(a,b,.07);
}
float vAgua(vec3 p, vec2 c){
  float t=uTempo, q=calor(p.xy);
  float o = .016*sin(p.x*6.+t*1.1+p.y*3.)+.011*sin(p.y*9.-t*1.6+p.x*4.)+.007*sin(p.x*17.-t*2.1-p.y*13.);
  o += q*.022*sin(q*13.-t*6.);
  return solido(smin(c.r, c.g+.085, .10), p.z, D, .19)+o-.01;
}
float vCobre(vec3 p, vec2 c){
  float a = c.r > abs(p.z)-D ? p.z : c.r;
  float s = fract(a/.085)*2.-1.;
  return solido(c.r, p.z, D-.02, .05)-.034*sqrt(max(1.-s*s,0.));
}
float vAco(vec3 p, vec2 c){
  vec4 n = ru(p.xy*.5+p.z*.4);
  return solido(c.r, p.z, D, .07)-(n.r-.5)*.06-n.g*.012;
}
float volume(vec3 p, int e){
  vec2 c = campo(p.xy);
  if(e==0) return min(vGelo(p,c), solido(c.r,p.z,D,.035));
  if(e==1) return vAgua(p,c);
  if(e==2) return vCobre(p,c);
  return vAco(p,c);
}
float mundo(vec3 p){
  if(gM<.002) return volume(p,uA);
  if(gM>.998) return volume(p,uB);
  return mix(volume(p,uA), volume(p,uB), gM);
}
vec3 normal(vec3 p, float h){
  vec2 k = vec2(1.,-1.);
  return normalize(k.xyy*mundo(p+k.xyy*h)+k.yyx*mundo(p+k.yyx*h)+k.yxy*mundo(p+k.yxy*h)+k.xxx*mundo(p+k.xxx*h));
}
vec3 normalNucleo(vec3 p){
  vec2 k = vec2(1.,-1.); float h=.004;
  return normalize(k.xyy*nucleo(p+k.xyy*h)+k.yyx*nucleo(p+k.yyx*h)+k.yxy*nucleo(p+k.yxy*h)+k.xxx*nucleo(p+k.xxx*h));
}

/* ---------- luz: um estúdio de fotografia por matéria ---------- */
float caixa(vec2 p, vec2 c, vec2 m, float s){ vec2 q=abs(p-c)-m; return (1.-smoothstep(-s,s,q.x))*(1.-smoothstep(-s,s,q.y)); }
vec3 estudio(vec3 r, vec2 onde, int e, float s){
  vec2 p = r.xy/(abs(r.z)+.35)+onde*.42;   // o reflexo caminha pela peça, como num estúdio próximo
  float topo = caixa(p, vec2(-.4,1.35), vec2(1.7,.42), .05+s);
  float lado = caixa(p, vec2(1.75,.1), vec2(.16,1.6), .04+s);
  float fio  = caixa(p, vec2(-1.7,-.2), vec2(.05,1.4), .03+s);
  float frente = caixa(p, vec2(.35,-.12), vec2(.75,.10), .12+s);
  float g = clamp(r.y*.5+.5+onde.y*.16,0.,1.);
  if(e==0) return mix(vec3(.05,.07,.08), vec3(.62,.72,.75), smoothstep(.25,1.,g))+vec3(1.9)*topo+vec3(1.5,1.7,1.8)*lado+vec3(1.2)*fio+vec3(.5)*frente;
  if(e==1) return mix(vec3(0.,.05,.06), vec3(.02,.30,.30), g)+vec3(2.2,2.6,2.4)*topo+vec3(1.2,1.9,1.8)*lado+vec3(1.)*fio;
  if(e==2) return mix(vec3(.10,.03,.015), vec3(.75,.42,.28), smoothstep(.1,.95,g))+vec3(2.8,2.3,1.9)*topo+vec3(1.8,1.3,1.)*lado+vec3(1.)*fio+vec3(.7)*frente;
  return mix(vec3(.16,.035,0.), vec3(.02), smoothstep(.0,.6,g))+vec3(.35,.38,.42)*topo+vec3(.9,.3,.06)*lado;
}

/* ---------- fundo ---------- */
float caustica(vec2 p){
  float t=uTempo*.025;
  float a=ru(p*.24+vec2(t,t*.6)).g, b=ru(p*.29-vec2(t*.8,-t)).g;
  return pow(min(a,b)*1.7,1.6);
}
vec3 parede(vec3 o, vec3 r, int e){
  float t = (-.75-o.z)/min(r.z,-.05);
  vec2 p = o.xy+r.xy*t;
  vec2 c = campo(p-vec2(.05,-.16));
  float alt = p.y/uCampo.y;
  if(e==0){
    vec4 n = ru(p*.21);
    vec3 b = vec3(.80,.865,.875)+(n.r-.5)*.07+n.g*.05;
    float sombra = exp(-max(c.g+.12,0.)*4.2);
    return b*mix(vec3(1.), vec3(.36,.50,.55), sombra*.75);
  }
  if(e==1){
    vec3 b = mix(vec3(0.,.018,.024), vec3(0.,.085,.085), smoothstep(-.7,.7,alt))*(1.-.45*exp(-max(c.r,0.)*5.));
    return b+vec3(.05,.42,.35)*caustica(p)*smoothstep(-.8,.5,alt)*.30;
  }
  if(e==2) return vec3(.40,.092,.027)*(1.-.75*exp(-max(c.r,0.)*4.));
  float q = calor(p);
  float h = exp(-max(c.r,0.)*9.)*.17+exp(-max(c.r,0.)*2.6)*.028;
  return vec3(.0025)+vec3(1.,.15,.012)*(h+q*.09);
}

/* ---------- matérias ---------- */
vec3 metal(vec3 p, vec3 n, vec3 r, int e){
  float esc = ru(vec2(p.x*.12, p.y*3.1+p.z*2.)).a-.5, m = ru(p.xy*.6).r-.5;
  n = normalize(n+vec3(m*.30, esc*.10+m*.38, 0.));
  vec3 l = estudio(reflect(r,n), p.xy, e, .13);
  float f = pow(1.-max(dot(n,-r),0.),5.);
  return l*mix(vec3(.52,.55,.57), vec3(1.), f)*(.92+esc*.5);
}

vec3 mGelo(vec3 p, vec3 n, vec3 r){
  vec2 c = campo(p.xy);
  float q = derretido(p.xy);
  if(vGelo(p,c) > solido(c.r,p.z,D,.035)-.0005){       // calor já expôs o metal
    vec3 m = metal(p,n,r,0);
    float beira = 1.-smoothstep(.0,.03, vGelo(p,c)-solido(c.r,p.z,D,.035));
    return m+vec3(.5,.62,.66)*beira*.35;
  }
  vec4 a = ru(p.xy*.55+p.z*.3), b = ru(p.xy*1.9+p.z*1.3);
  vec3 nn = normalize(n+vec3(a.r-.5+(b.r-.5)*.6, a.a-.5+(b.a-.5)*.4, 0.)*.32);
  vec3 rr = refract(r, nn, 1./1.31);

  // dentro do gelo: procura o metal e acumula trincas e bolhas pelo caminho
  float t=.015, d=1.; bool bateu=false;
  for(int i=0;i<22;i++){ d=nucleo(p+rr*t); if(d<.002){bateu=true;break;} t+=max(d*.95,.004); if(t>.9) break; }
  vec3 dentro;
  if(bateu){ vec3 pm=p+rr*t; dentro = metal(pm, normalNucleo(pm), rr, 0)*.62; }
  else { dentro = parede(p, refract(r,normalize(nn+vec3(0,0,.4)),1./1.12), 0)*.96; t=min(t,.42); }
  dentro *= exp(-(t+.10)*vec3(7.5,1.5,1.15));
  float trinca=0.;
  for(int i=1;i<=3;i++){
    vec3 s = p+rr*float(i)*.035; float k=1.-float(i)*.22;
    vec4 v = ru(s.xy*(.48+.17*float(i))+float(i)*.37);
    trinca += smoothstep(.55,.95,v.g)*smoothstep(.45,.62,v.r)*k;
  }
  vec3 clara = dentro+vec3(.55,.78,.80)*trinca*.42+vec3(.035,.16,.18)*(1.-exp(-(t+.03)*6.));

  // geada: branca, fosca, some antes de o gelo ceder
  float borda = smoothstep(-.13,-.01,c.r), geada = smoothstep(.44,.66, a.r*.74+b.r*.20+borda*.16+max(n.y,0.)*.3+.02);
  geada *= 1.-smoothstep(.0,.28,q);
  float luz = .50+.5*dot(nn, normalize(vec3(-.35,.75,.55)));
  vec3 fosca = mix(vec3(.24,.47,.54), vec3(.98,1.,1.), smoothstep(.2,.92,luz))*(.84+b.a*.26);
  vec3 s = mix(clara, fosca, geada*.90);

  float f = .035+.965*pow(1.-max(dot(nn,-r),0.),5.);
  s += estudio(reflect(r,nn),p.xy,0,.02)*f*(1.-geada*.8);
  float br = pow(max(dot(reflect(r,nn), normalize(vec3(-.35,.8,.5))),0.),90.);
  return s+br*(1.-geada)*1.6;
}

vec3 mAgua(vec3 p, vec3 n, vec3 r){
  vec3 rr = refract(r, n, 1./1.33);
  float esp = clamp(-campo(p.xy).r*2.2+.12,0.,.7);
  vec3 f0 = parede(p, normalize(rr+vec3(n.xy*-.55,0.)), 1);
  vec3 s = f0*exp(-esp*vec3(2.6,.35,.5))*1.6;
  s += vec3(.16,1.,.80)*caustica(p.xy*1.3+n.xy*.5+rr.xy*.4)*(.30+esp*1.1);
  s += vec3(.0,.17,.155)*(.25+esp)*(.55+.45*n.y);
  float f = .03+.97*pow(1.-max(dot(n,-r),0.),4.);
  s += estudio(reflect(r,n),p.xy,1,.015)*f*1.15;
  float br = pow(max(dot(reflect(r,n), normalize(vec3(-.4,.85,.45))),0.),160.);
  return s+br*3.5;
}

vec3 mCobre(vec3 p, vec3 n, vec3 r){
  vec4 v = ru(p.xy*.7+p.z), w = ru(p.xy*3.1);
  n = normalize(n+vec3(v.r-.5,w.a-.5,0.)*.13);
  vec3 F0 = mix(vec3(.96,.50,.31), vec3(.80,.29,.13), v.r);
  float f = pow(1.-max(dot(n,-r),0.),5.);
  vec3 s = estudio(reflect(r,n),p.xy,2,.07)*mix(F0,vec3(1.,.9,.8),f);
  float c = campo(p.xy).r;
  float a = c > abs(p.z)-D ? p.z : c;
  float vala = 1.-abs(fract(a/.085)*2.-1.);           // sombra entre os fios
  s *= (smoothstep(.0,.42,vala)*.92+.08)*(.12+.88*smoothstep(.004,.022,abs(c-(abs(p.z)-D))));
  // corrente: pulsos que correm por fio e se concentram onde há calor
  float id = floor(a/.085), fase = (p.x*1.1+p.y*.7)*(mod(id,2.)*2.-1.)-uTempo*1.6+id*2.4;
  float pulso = pow(.5+.5*sin(fase*2.2),26.), q=calor(p.xy);
  return s+vec3(3.2,2.5,1.7)*smoothstep(.45,1.,vala)*(pulso*(.12+q*1.6)+q*q*.25);
}

vec3 brasa(float t){ return vec3(1.,.13,.008)*smoothstep(0.,.35,t)*1.5+vec3(1.4,.62,.09)*smoothstep(.3,.75,t)+vec3(1.1,1.15,.85)*smoothstep(.65,1.15,t); }
vec3 mAco(vec3 p, vec3 n, vec3 r){
  float t = uTempo*.012;
  vec4 a = ru(p.xy*.38+vec2(t,-t*.5)+p.z*.3), b = ru(p.xy*.95-vec2(t*.7,t)+a.r*.25);
  float c = -campo(p.xy).r, q=calor(p.xy);
  // placas de carepa escuras; o calor aparece nas juntas e onde a placa se abriu
  float junta = 1.-smoothstep(.0,.13, ru(p.xy*.21+(a.rg-.5)*.10+vec2(0.,-t*.4)).b);
  float aberto = smoothstep(.54,.74, a.r*.8+b.r*.22);
  float fundo_ = smoothstep(.9,-.9, p.y/uCampo.y*2.)*.16;
  float quente = junta*(.30+a.r*.42)+aberto*(.34+b.r*.40)+fundo_+smoothstep(.09,.0,c)*.12-.13;
  quente = max(quente,0.)*(.92+.08*sin(uTempo*1.7+a.r*20.))+q*.78;
  vec3 crosta = estudio(reflect(r,normalize(n+vec3(b.r-.5,b.a-.5,0.)*.5)),p.xy,3,.2)*.55+vec3(.010,.007,.006);
  float f = pow(1.-max(dot(n,-r),0.),3.);
  return crosta*(1.-min(quente,1.))+brasa(quente)+vec3(.9,.12,.01)*f*.35;
}
vec3 materia(int e, vec3 p, vec3 n, vec3 r){
  if(e==0) return mGelo(p,n,r);
  if(e==1) return mAgua(p,n,r);
  if(e==2) return mCobre(p,n,r);
  return mAco(p,n,r);
}

void main(){
  vec2 u = (gl_FragCoord.xy-.5*uRes)/uRes.y, tela = gl_FragCoord.xy/uRes;
  // frente de calor: sobe pela tela e troca a matéria por onde passa
  float n = ru(u*.5+vec2(0.,-uTempo*.01)).r;
  float dist = tela.y+(n-.5)*.34-mix(-.22,1.22,uFrente);
  gM = uA==uB ? 0. : 1.-smoothstep(-.035,.035,dist);

  vec3 r = uCam*normalize(vec3(u,uFoco)), o = uOlho;
  float t = (ZM-o.z)/r.z, fim = (-ZM-o.z)/r.z, d; bool bateu=false;
  for(int i=0;i<64;i++){
    d = mundo(o+r*t);
    if(d<.0012){ bateu=true; break; }
    t += d*.82; if(t>fim) break;
  }
  int e = gM>.5 ? uB : uA;
  vec3 s;
  if(bateu){ vec3 p=o+r*t; s = materia(e, p, normal(p, e==0 ? .0045 : .0085), r); }
  else s = parede(o,r,e);

  // a borda da frente brilha com a cor da matéria que chega
  if(uA!=uB){
    float l = exp(-abs(dist)*38.)*smoothstep(0.,.06,uFrente)*smoothstep(1.,.94,uFrente);
    vec3 cl = uB==1 ? vec3(.5,1.,.9) : uB==2 ? vec3(1.6,.8,.4) : vec3(2.2,.6,.08);
    s += cl*l*.8;
  }
  s = s/(1.+max(s-.8,0.)*.55);                      // segura os brancos sem acinzentar
  s = pow(clamp(s,0.,1.), vec3(1./2.2));
  s += (fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)*.016;
  cor = vec4(s,1.);
}`;
