// O que todas as matérias usam. A palavra não é uma malha: é um campo de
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

export const CABECALHO = `#version 300 es
precision highp float;
uniform vec2 uRes, uCampo;
uniform float uTempo, uFrente, uFoco, uFrio, uForca;   // uForca: 0 a 1, o quanto o gesto do ambiente avançou
uniform vec3 uOlho; uniform mat3 uCam;
uniform sampler2D uSdf, uCalor, uRuido;
out vec4 cor;

const float D = .2;               // meia profundidade das letras
const float ZM = D + .15;         // limite da região onde existe matéria
float gM;                         // mistura entre a matéria que sai (A) e a que entra (B) neste pixel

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

struct Luzes { float topo, lado, fio, frente, g; };
float caixa(vec2 p, vec2 c, vec2 m, float s){ vec2 q=abs(p-c)-m; return (1.-smoothstep(-s,s,q.x))*(1.-smoothstep(-s,s,q.y)); }
// Estúdio de fotografia: caixas de luz fixas, que cada matéria colore do seu jeito.
Luzes luzes(vec3 r, vec2 onde, float s){
  vec2 p = r.xy/(abs(r.z)+.35)+onde*.42;            // o reflexo caminha pela peça
  return Luzes(
    caixa(p, vec2(-.4,1.35), vec2(1.7,.42), .05+s),
    caixa(p, vec2(1.75,.1), vec2(.16,1.6), .04+s),
    caixa(p, vec2(-1.7,-.2), vec2(.05,1.4), .03+s),
    caixa(p, vec2(.35,-.12), vec2(.75,.10), .12+s),
    clamp(r.y*.5+.5+onde.y*.16,0.,1.));
}
vec2 naParede(vec3 o, vec3 r){ return o.xy+r.xy*(-.75-o.z)/min(r.z,-.05); }
`;

export const CORPO = `
float mundo(vec3 p){
  if(MESMA || gM<.002) return volumeA(p);
  if(gM>.998) return volumeB(p);
  return mix(volumeA(p), volumeB(p), gM);
}
vec3 normal(vec3 p, float h){
  vec2 k = vec2(1.,-1.);
  return normalize(k.xyy*mundo(p+k.xyy*h)+k.yyx*mundo(p+k.yyx*h)+k.yxy*mundo(p+k.yxy*h)+k.xxx*mundo(p+k.xxx*h));
}

void main(){
  vec2 u = (gl_FragCoord.xy-.5*uRes)/uRes.y, tela = gl_FragCoord.xy/uRes;
  // frente de calor: sobe pela tela e troca a matéria por onde passa
  float n = ru(u*.5+vec2(0.,-uTempo*.01)).r;
  float dist = tela.y+(n-.5)*.34-mix(-.22,1.22,uFrente);
  gM = MESMA ? 0. : 1.-smoothstep(-.035,.035,dist);

  vec3 r = uCam*normalize(vec3(u,uFoco)), o = uOlho;
  float t = (ZM-o.z)/r.z, fim = (-ZM-o.z)/r.z, d; bool bateu=false;
  for(int i=0;i<64;i++){
    d = mundo(o+r*t);
    if(d<.0012){ bateu=true; break; }
    t += d*.82; if(t>fim) break;
  }
  bool nova = gM>.5;
  vec3 s;
  if(bateu){ vec3 p=o+r*t; s = nova ? materiaB(p, normal(p,.0085), r) : materiaA(p, normal(p,FINO), r); }
  else s = nova ? paredeB(o,r) : paredeA(o,r);

  // a borda da frente brilha com a cor da matéria que chega
  if(!MESMA){
    float l = exp(-abs(dist)*38.)*smoothstep(0.,.06,uFrente)*smoothstep(1.,.94,uFrente);
    s += BRILHO*l*.8;
  }
  s = s/(1.+max(s-.8,0.)*.55);                      // segura os brancos sem acinzentar
  s = pow(clamp(s,0.,1.), vec3(1./2.2));
  s += (fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)*.016;
  cor = vec4(s,1.);
}`;
