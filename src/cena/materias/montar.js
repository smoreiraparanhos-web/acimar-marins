// Monta o programa de uma passagem só com as duas matérias que ela usa.
// Menos código por programa: compila mais rápido e a abertura aparece antes.
import { CABECALHO, CORPO } from './comum.js';
import { gelo } from './gelo.js';
import { agua } from './agua.js';
import { cobre } from './cobre.js';
import { aco } from './aco.js';
import { placa } from './placa.js';

// brilho: cor da frente de calor quando esta é a matéria que chega
const materias = [
  { nome: 'Gelo', fonte: gelo, brilho: '1.,1.,1.' },
  { nome: 'Agua', fonte: agua, brilho: '.5,1.,.9' },
  { nome: 'Cobre', fonte: cobre, brilho: '1.6,.8,.4' },
  { nome: 'Aco', fonte: aco, brilho: '2.2,.6,.08' },
  { nome: 'Placa', fonte: placa, brilho: '.9,1.,1.05' },
];

const ligar = (letra, { nome }) => `
float volume${letra}(vec3 p){ return v${nome}Total(p); }
vec3 materia${letra}(vec3 p, vec3 n, vec3 r){ return m${nome}(p,n,r); }
vec3 parede${letra}(vec3 o, vec3 r){ return parede${nome}(o,r); }`;

const total = ({ nome }) => nome === 'Gelo'
  ? 'float vGeloTotal(vec3 p){ vec2 c=campo(p.xy); return min(vGelo(p,c), solido(c.r,p.z,D,.035)); }'
  : `float v${nome}Total(vec3 p){ return v${nome}(p,campo(p.xy)); }`;

export function montarCena(a, b) {
  const A = materias[a], B = materias[b], usadas = a === b ? [A] : [A, B];
  return [CABECALHO, `const bool MESMA = ${a === b}; const float FINO = ${a === 0 ? '.0045' : '.0085'}; const vec3 BRILHO = vec3(${B.brilho});`,
    ...usadas.map((m) => m.fonte + total(m)), ligar('A', A), ligar('B', B), CORPO].join('\n');
}
