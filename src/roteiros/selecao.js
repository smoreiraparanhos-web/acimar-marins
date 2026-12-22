// O que está marcado vive nas caixas de seleção da página, e só nelas.
const caixas = () => [...document.querySelectorAll('input[data-servico]')];

export const servicosMarcados = () => caixas().filter((c) => c.checked).map((c) => c.dataset.servico);

// Marca ou desmarca avisando quem escuta, como se a pessoa tivesse clicado.
export function marcar(caixa, valor = true) {
  if (caixa.checked === valor) return;
  caixa.checked = valor;
  caixa.dispatchEvent(new Event('change', { bubbles: true }));
}

export function iniciarSelecao() {
  const contadores = document.querySelectorAll('[data-contador]');
  const atualizar = () => {
    const n = servicosMarcados().length;
    contadores.forEach((c) => {
      c.querySelector('[data-numero]').textContent = n || '';
      c.querySelector('[data-descricao]').textContent = n ? `${n} ${n > 1 ? 'serviços marcados' : 'serviço marcado'}` : '';
    });
  };
  document.addEventListener('change', (e) => { if (e.target.matches('input[data-servico]')) atualizar(); });
  atualizar();                          // o navegador pode devolver marcações ao voltar à página
}
