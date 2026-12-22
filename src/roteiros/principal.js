// Entrada da página. A seleção e o orçamento vêm primeiro e não dependem do 3D.
import { iniciarSelecao } from './selecao.js';
import { iniciarPlaca } from './placa.js';
import { iniciarBlocos } from './gestos/blocos.js';
import { iniciarRegistro } from './gestos/registro.js';
import { iniciarDisjuntores } from './gestos/disjuntores.js';
import { iniciarSolda } from './gestos/solda.js';
import { iniciarTermometro } from './termometro.js';

document.documentElement.classList.add('js');

// Uma parte com defeito não derruba as outras.
for (const iniciar of [iniciarBlocos, iniciarRegistro, iniciarDisjuntores, iniciarSolda, iniciarSelecao, iniciarPlaca]) {
  try { iniciar(); } catch (erro) { console.error(iniciar.name, erro); }
}

import('../cena/cena.js')
  .then(({ iniciarCena }) => iniciarCena({ iniciarTermometro }))
  .catch((erro) => {                    // sem WebGL2 a página estática continua completa
    document.documentElement.classList.remove('vivo');
    console.warn('Cena 3D desligada:', erro.message);
  });
