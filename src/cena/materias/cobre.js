// Fios de cobre que seguem o contorno da letra.
export const cobre = `
float vCobre(vec3 p, vec2 c){
  float a = c.r > abs(p.z)-D ? p.z : c.r;
  float s = fract(a/.085)*2.-1.;
  return solido(c.r, p.z, D-.02, .05)-.034*sqrt(max(1.-s*s,0.));
}
vec3 estudioCobre(vec3 r, vec2 onde, float s){
  Luzes l = luzes(r, onde, s);
  return mix(vec3(.10,.03,.015), vec3(.75,.42,.28), smoothstep(.1,.95,l.g))+vec3(2.8,2.3,1.9)*l.topo+vec3(1.8,1.3,1.)*l.lado+vec3(1.)*l.fio+vec3(.7)*l.frente;
}
vec3 paredeCobre(vec3 o, vec3 r){
  vec2 p = naParede(o,r), c = campo(p-vec2(.05,-.16));
  return vec3(.40,.092,.027)*(1.-.75*exp(-max(c.r,0.)*4.))*(1.+uForca*.12)+vec3(.30,.10,.03)*uForca*exp(-max(c.r,0.)*7.)*.5;
}
vec3 mCobre(vec3 p, vec3 n, vec3 r){
  vec4 v = ru(p.xy*.7+p.z), w = ru(p.xy*3.1);
  n = normalize(n+vec3(v.r-.5,w.a-.5,0.)*.13);
  vec3 F0 = mix(vec3(.96,.50,.31), vec3(.80,.29,.13), v.r);
  float f = pow(1.-max(dot(n,-r),0.),5.);
  vec3 s = estudioCobre(reflect(r,n),p.xy,.07)*mix(F0,vec3(1.,.9,.8),f);
  float c = campo(p.xy).r;
  float a = c > abs(p.z)-D ? p.z : c;
  float vala = 1.-abs(fract(a/.085)*2.-1.);           // sombra entre os fios
  s *= (smoothstep(.0,.42,vala)*.92+.08)*(.12+.88*smoothstep(.004,.022,abs(c-(abs(p.z)-D))));
  // corrente: pulsos que correm por fio e se concentram onde há calor
  float id = floor(a/.085), fase = (p.x*1.1+p.y*.7)*(mod(id,2.)*2.-1.)-uTempo*1.6+id*2.4;
  float pulso = pow(.5+.5*sin(fase*2.2),26.), q=calor(p.xy);
  return s+vec3(3.2,2.5,1.7)*smoothstep(.45,1.,vala)*(pulso*(.10+uForca*1.5+q*1.6)+q*q*.25);
}
`;
