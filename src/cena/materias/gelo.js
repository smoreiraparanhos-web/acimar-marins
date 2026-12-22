// Gelo com aço dentro. O calor afina o gelo até expor o metal.
export const gelo = `
float nucleo(vec3 p){ return solido(campo(p.xy).r, p.z, D, .035); }

float derretido(vec2 p){ return smoothstep(.16,.62, calor(p)*(1.+(ru(p*.42).r-.5)*1.5)); }
float vGelo(vec3 p, vec2 c){
  float n = ru(p.xy*.33+p.z*.21).r, q = derretido(p.xy);
  float esp = mix(.07+(n-.5)*.12, -.03, smoothstep(.35,1.,q)) + .03*exp(-pow((q-.45)/.2,2.));
  float a = solido(c.r, p.z, D, .06)-esp;
  float b = solido(c.g, p.z, D*.85, .15)+.015+q*.3;
  return smin(a,b,.07);
}
vec3 normalNucleo(vec3 p){
  vec2 k = vec2(1.,-1.); float h=.004;
  return normalize(k.xyy*nucleo(p+k.xyy*h)+k.yyx*nucleo(p+k.yyx*h)+k.yxy*nucleo(p+k.yxy*h)+k.xxx*nucleo(p+k.xxx*h));
}

vec3 estudioGelo(vec3 r, vec2 onde, float s){
  Luzes l = luzes(r, onde, s);
  return mix(vec3(.05,.07,.08), vec3(.62,.72,.75), smoothstep(.25,1.,l.g))+vec3(1.9)*l.topo+vec3(1.5,1.7,1.8)*l.lado+vec3(1.2)*l.fio+vec3(.5)*l.frente;
}
vec3 paredeGelo(vec3 o, vec3 r){
  vec2 p = naParede(o,r), c = campo(p-vec2(.05,-.16));
  vec4 n = ru(p*.21);
  vec3 b = vec3(.80,.865,.875)+(n.r-.5)*.07+n.g*.05;
  float sombra = exp(-max(c.g+.12,0.)*4.2);
  return b*mix(vec3(1.), vec3(.36,.50,.55), sombra*.75);
}
vec3 metal(vec3 p, vec3 n, vec3 r){
  float esc = ru(vec2(p.x*.12, p.y*3.1+p.z*2.)).a-.5, m = ru(p.xy*.6).r-.5;
  n = normalize(n+vec3(m*.30, esc*.10+m*.38, 0.));
  vec3 l = estudioGelo(reflect(r,n),p.xy,.13);
  float f = pow(1.-max(dot(n,-r),0.),5.);
  return l*mix(vec3(.52,.55,.57), vec3(1.), f)*(.92+esc*.5);
}

vec3 mGelo(vec3 p, vec3 n, vec3 r){
  vec2 c = campo(p.xy);
  float q = derretido(p.xy);
  if(vGelo(p,c) > solido(c.r,p.z,D,.035)-.0005){       // calor já expôs o metal
    vec3 m = metal(p,n,r);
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
  if(bateu){ vec3 pm=p+rr*t; dentro = metal(pm, normalNucleo(pm), rr)*.62; }
  else { dentro = paredeGelo(p, refract(r,normalize(nn+vec3(0,0,.4)),1./1.12))*.96; t=min(t,.42); }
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
  s += estudioGelo(reflect(r,nn),p.xy,.02)*f*(1.-geada*.8);
  float br = pow(max(dot(reflect(r,nn), normalize(vec3(-.35,.8,.5))),0.),90.);
  return s+br*(1.-geada)*1.6;
}
`;
