// Orçamento: a mensagem se forma enquanto a pessoa responde.
import { montarMensagem, linkWhatsApp } from './mensagem.js';
import { servicosMarcados, marcar } from './selecao.js';

export function iniciarPlaca() {
  const form = document.querySelector('[data-orcamento]');
  const previa = form.querySelector('[data-mensagem]'), enviar = form.querySelector('[data-enviar]');
  const chaves = [...form.querySelectorAll('[data-para]')];

  const atualizar = () => {
    const local = form.querySelector('input[name="local"]:checked');
    const texto = montarMensagem({
      servicos: servicosMarcados(),
      local: local && { nome: local.value, icone: local.dataset.icone },
      onde: form.elements.onde.value,
      situacao: form.elements.situacao.value,
    });
    previa.textContent = texto;
    enviar.href = linkWhatsApp(enviar.dataset.numero, texto);
    chaves.forEach((b) => b.setAttribute('aria-pressed', String(document.getElementById(b.dataset.para).checked)));
  };

  chaves.forEach((b) => b.addEventListener('click', () => { const c = document.getElementById(b.dataset.para); marcar(c, !c.checked); }));
  form.addEventListener('submit', (e) => e.preventDefault());
  form.addEventListener('input', atualizar);
  document.addEventListener('change', atualizar);
  atualizar();
}
