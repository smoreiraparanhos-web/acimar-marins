import test from 'node:test';
import assert from 'node:assert/strict';
import { montarMensagem, linkWhatsApp } from '../src/roteiros/mensagem.js';

test('mensagem completa', () => {
  assert.equal(montarMensagem({ servicos: ['Refrigeração industrial', 'Manutenção elétrica'], local: { nome: 'Indústria', icone: '🏭' }, onde: ' Guaíba, Centro ', situacao: 'Câmara não gela' }),
    'Olá! 👋 Vim pelo site e quero um orçamento.\n\n🔧 Serviços: Refrigeração industrial, Manutenção elétrica\n🏭 Local: Indústria\n📍 Onde: Guaíba, Centro\n📝 Situação: Câmara não gela\n\nQual o valor e quando pode vir?');
});
test('um serviço fica no singular e campo vazio não entra', () => {
  assert.equal(montarMensagem({ servicos: ['Reformas'], onde: '  ', situacao: '' }),
    'Olá! 👋 Vim pelo site e quero um orçamento.\n\n🔧 Serviço: Reformas\n\nQual o valor e quando pode vir?');
});
test('sem escolhas, tudo em uma linha', () => {
  assert.equal(montarMensagem({}), 'Olá! 👋 Vim pelo site e quero um orçamento. Qual o valor e quando pode vir?');
});
test('caracteres especiais chegam inteiros', () => {
  const texto = montarMensagem({ situacao: 'Quadro A & B #2?\nCai à noite 100%' });
  const url = new URL(linkWhatsApp('5551999999999', texto));
  assert.equal(url.origin + url.pathname, 'https://api.whatsapp.com/send');
  assert.equal(url.searchParams.get('phone'), '5551999999999');
  assert.equal(url.searchParams.get('text'), texto);
});
