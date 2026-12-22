// Placa de aço escovado com o nome gravado. É a única matéria sem parede: ela é a parede.
export const placa = `
const float FUNDO = .13;
float vPlaca(vec3 p, vec2 c){
  float rasgo = max(c.r-.012, D-FUNDO-p.z);
  return -smin(-(p.z-D), rasgo, .022);
}
vec3 mPlaca(vec3 p, vec3 n, vec3 r){
  float risco = ru(vec2(p.x*.07, p.y*2.3)).a-.5, risco2 = ru(vec2(p.x*.16+.4, p.y*6.1)).a-.5, m = ru(p.xy*.13).r-.5;
  n = normalize(n+vec3(m*.05, (risco+risco2)*.05, 0.));
  Luzes l = luzes(reflect(r,n), p.xy*.5, .3);
  vec3 face = vec3(.60,.64,.65)*(.90+risco*.24+risco2*.20+m*.22)+vec3(.10)*l.topo+vec3(.07)*l.frente;
  float prof = clamp((D-p.z)/FUNDO,0.,1.);
  vec3 dentro = vec3(.012,.016,.018)*(1.+risco*2.);
  vec3 s = mix(face, dentro, smoothstep(.12,.75,prof));
  // quina do rasgo: pega luz embaixo, sombra em cima
  float quina = smoothstep(.02,.0,abs(prof-.10))*smoothstep(.15,.6,abs(n.x)+abs(n.y));
  return s+vec3(.55)*quina*max(n.y*-.0+dot(n,normalize(vec3(-.3,.8,.5))),0.);
}
vec3 paredePlaca(vec3 o, vec3 r){ return vec3(.60,.64,.65); }
`;
