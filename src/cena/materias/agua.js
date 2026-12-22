// Água contida na forma da letra.
export const agua = `
float vAgua(vec3 p, vec2 c){
  float t=uTempo, q=calor(p.xy);
  float o = .016*sin(p.x*6.+t*1.1+p.y*3.)+.011*sin(p.y*9.-t*1.6+p.x*4.)+.007*sin(p.x*17.-t*2.1-p.y*13.);
  o += q*.022*sin(q*13.-t*6.);
  // registro aberto: a água desce com força
  o += uForca*(.014*sin(p.y*13.+t*8.+sin(p.x*5.)*1.4)+.009*sin(p.x*21.+p.y*5.+t*5.));
  return solido(smin(c.r, c.g+.085, .10), p.z, D, .19)+o-.01;
}
vec3 estudioAgua(vec3 r, vec2 onde, float s){
  Luzes l = luzes(r, onde, s);
  return mix(vec3(0.,.05,.06), vec3(.02,.30,.30), l.g)+vec3(2.2,2.6,2.4)*l.topo+vec3(1.2,1.9,1.8)*l.lado+vec3(1.)*l.fio;
}
float caustica(vec2 p){
  float t=uTempo*.025;
  float a=ru(p*.24+vec2(t,t*.6)).g, b=ru(p*.29-vec2(t*.8,-t)).g;
  return pow(min(a,b)*1.7,1.6);
}
vec3 paredeAgua(vec3 o, vec3 r){
  vec2 p = naParede(o,r), c = campo(p-vec2(.05,-.16));
  float alt = p.y/uCampo.y;
  vec3 b = mix(vec3(0.,.018,.024), vec3(0.,.085,.085), smoothstep(-.7,.7,alt))*(1.-.45*exp(-max(c.r,0.)*5.));
  return b+vec3(.05,.42,.35)*caustica(p)*smoothstep(-.8,.5,alt)*.30;
}
vec3 mAgua(vec3 p, vec3 n, vec3 r){
  vec3 rr = refract(r, n, 1./1.33);
  float esp = clamp(-campo(p.xy).r*2.2+.12,0.,.7);
  vec3 f0 = paredeAgua(p, normalize(rr+vec3(n.xy*-.55,0.)));
  vec3 s = f0*exp(-esp*vec3(2.6,.35,.5))*1.6;
  s += vec3(.16,1.,.80)*caustica(p.xy*1.3+n.xy*.5+rr.xy*.4)*(.30+esp*1.1)*(1.+uForca*.9);
  s += vec3(.0,.17,.155)*(.25+esp)*(.55+.45*n.y);
  float f = .03+.97*pow(1.-max(dot(n,-r),0.),4.);
  s += estudioAgua(reflect(r,n),p.xy,.015)*f*1.15;
  float br = pow(max(dot(reflect(r,n), normalize(vec3(-.4,.85,.45))),0.),160.);
  return s+br*3.5;
}
`;
