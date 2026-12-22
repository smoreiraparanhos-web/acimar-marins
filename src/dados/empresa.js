// Tudo o que muda sem mexer em código: contato, áreas, serviços e etapas.
export const empresa = {
  marca: 'ACIMAR',
  nome: 'Acimar Marins',
  // true: página marcada como prévia e fora dos buscadores. Mudar para false só com o WhatsApp real.
  previa: true,
  // TROCAR pelo número real (55 + DDD + número). Este é de teste e não chega a ninguém.
  whatsapp: '5500000000000',
  cnpj: '52.889.336/0001-50',
  cidade: 'Eldorado do Sul, RS',
  atendimento: null,   // cidades atendidas, quando o Acimar confirmar
  horario: null,       // horário de atendimento, quando o Acimar confirmar
};

export const areas = {
  refrigeracao: { nome: 'Refrigeração', servicos: [
    { id: 'refrigeracao-comercial', nome: 'Refrigeração comercial' },
    { id: 'refrigeracao-industrial', nome: 'Refrigeração industrial' },
    { id: 'camaras-frigorificas', nome: 'Montagem de câmaras frigoríficas' },
  ] },
  hidraulica: { nome: 'Hidráulica', servicos: [
    { id: 'sistemas-hidraulicos', nome: 'Instalação e manutenção de sistemas hidráulicos' },
  ] },
  eletrica: { nome: 'Elétrica', servicos: [
    { id: 'instalacoes-eletricas', nome: 'Instalações elétricas' },
    { id: 'manutencao-eletrica', nome: 'Manutenção elétrica' },
  ] },
  obras: { nome: 'Obras e estruturas', menu: 'Obras', servicos: [
    { id: 'reformas', nome: 'Reformas' },
    { id: 'construcao', nome: 'Construção' },
    { id: 'serralheria', nome: 'Serralheria' },
  ] },
};

// Etapas do atendimento: aparecem no resfriamento do aço. Vazio até o Acimar confirmar.
// Formato: { nome: 'Visita técnica', texto: 'Uma frase.' }
export const etapas = [];

export const locais = [
  { id: 'industria', nome: 'Indústria', icone: '🏭' },
  { id: 'comercio', nome: 'Comércio', icone: '🏪' },
  { id: 'residencia', nome: 'Residência', icone: '🏠' },
];
