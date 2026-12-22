// Monta o pedido de orçamento. Uma informação por linha, e só entra o que foi respondido.
// Sem *negrito*: na caixa de texto do WhatsApp muitos aparelhos mostram os asteriscos.
const ABERTURA = 'Olá! 👋 Vim pelo site e quero um orçamento.';
const PERGUNTA = 'Qual o valor e quando pode vir?';

export function montarMensagem({ servicos = [], local = null, onde = '', situacao = '' } = {}) {
  const linhas = [
    servicos.length && `🔧 ${servicos.length > 1 ? 'Serviços' : 'Serviço'}: ${servicos.join(', ')}`,
    local && `${local.icone} Local: ${local.nome}`,
    onde.trim() && `📍 Onde: ${onde.trim()}`,
    situacao.trim() && `📝 Situação: ${situacao.trim()}`,
  ].filter(Boolean);
  return linhas.length ? `${ABERTURA}\n\n${linhas.join('\n')}\n\n${PERGUNTA}` : `${ABERTURA} ${PERGUNTA}`;
}

// Endereço direto da API: o redirecionamento do wa.me estraga os ícones em alguns aparelhos.
export const linkWhatsApp = (numero, texto) =>
  `https://api.whatsapp.com/send?phone=${numero}&text=${encodeURIComponent(texto)}`;
