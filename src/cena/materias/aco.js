// Aço em fusão, coberto de carepa, que esfria com uFrio.
export const aco = `
float vAco(vec3 p, vec2 c){
  vec4 n = ru(p.xy*.5+p.z*.4);
  return solido(c.r, p.z, D, .07)-(n.r-.5)*.06-n.g*.012;
}
vec3 estudioAco(vec3 r, vec2 onde, float s){
  Luzes l = luzes(r, onde, s);
  return mix(vec3(.16,.035,0.), vec3(.02), smoothstep(.0,.6,l.g))+vec3(.35,.38,.42)*l.topo*(1.+uFrio*2.6)+mix(vec3(.9,.3,.06),vec3(1.1,1.2,1.3),uFrio)*l.lado+vec3(1.,1.05,1.1)*l.fio*uFrio;
}
vec3 paredeAco(vec3 o, vec3 r){
  vec2 p = naParede(o,r), c = campo(p-vec2(.05,-.16));
  float q = calor(p);
  float h = exp(-max(c.r,0.)*9.)*.17+exp(-max(c.r,0.)*2.6)*.028;
  return vec3(.0025)+vec3(.010,.013,.016)*uFrio+vec3(1.,.15,.012)*(h+q*.09)*(1.-uFrio);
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
  // esfria primeiro onde a peça é fina e por último no miolo
  float frio = smoothstep(0.,1., uFrio*1.75-(a.r*.55+smoothstep(.0,.2,c)*.35)*(1.-uFrio));
  quente = max(quente-frio*1.7,0.)+junta*.10*frio*(1.-uFrio);
  vec3 crosta = estudioAco(reflect(r,normalize(n+vec3(b.r-.5,b.a-.5,0.)*.5)),p.xy,.2)*.55+vec3(.010,.007,.006);
  // cores de revenido: palha, violeta e azul que o aço ganha ao esfriar
  vec3 revenido = mix(mix(vec3(1.5,.98,.42), vec3(.92,.42,.98), smoothstep(.36,.50,a.r)), vec3(.30,.66,1.7), smoothstep(.48,.64,a.r));
  crosta *= mix(vec3(1.), revenido*1.5, frio*.75);
  float f = pow(1.-max(dot(n,-r),0.),3.);
  return crosta*(1.-min(quente,1.))+brasa(quente)+vec3(.9,.12,.01)*f*.35;
}
`;
