// Tudo que você pode querer trocar sem mexer no código está aqui.

// Enquanto um contato estiver vazio, ele aparece em rosa no fim do site.
// Quando o WhatsApp for preenchido, os botões passam a abrir a conversa nele.
export const CONTATOS = {
  whatsapp: '', // só números, com 55 e DDD. Exemplo: '5571900000000'
  email: '',
  instagram: 'olucasloboo',
};

export const linkPrincipal = CONTATOS.whatsapp
  ? `https://wa.me/${CONTATOS.whatsapp}`
  : `https://www.instagram.com/${CONTATOS.instagram}/`;

// Projetos que estampam o lobo, em preto e cinza, na abertura e no rodapé
export const PELES = ['bahia-2', 'campo-largo', 'kid-acai', 'aposentar-3', 'lucca'];

// A frase da tela vermelha. As palavras entre asteriscos ganham destaque.
export const FRASE = 'Ser *diferente* por ser diferente não resolve muita coisa. A diferença precisa ter *significado* para quem *escolhe*.';

// Os sete cartões do leque, da esquerda para a direita. A primeira imagem é a do cartão;
// `foco` é o ponto dela que fica no meio do recorte (0 = esquerda, 100 = direita).
// Ao clicar, as imagens aparecem inteiras.
export const PROJETOS = [
  { nome: 'Aposentar', foco: 43, imagens: [
    ['aposentar-2', 'Caderno e bloco azul-marinho com o símbolo da Aposentar.'],
    ['aposentar-3', 'Painel da Aposentar com um casal idoso sorrindo.'],
    ['aposentar-1', 'Papelaria da Aposentar e o logo em metal na parede de uma sala de reunião.'],
  ] },
  { nome: 'Vinho Campo Largo', foco: 27, imagens: [['campo-largo', 'Garrafa de vinho Campo Largo em um campo ao pôr do sol.']] },
  { nome: 'Bahia em cada Esquina', foco: 81, imagens: [
    ['bahia-1', 'Sacola e cartazes Bahia em cada Esquina, em laranja e vermelho.'],
    ['bahia-2', 'Outdoor Bahia em cada Esquina com o retrato de uma mulher sorrindo.'],
  ] },
  { nome: 'Kid+Açaí', foco: 50, imagens: [['kid-acai', 'Três potes Kid+Açaí em fundos rosa, roxo e verde.']] },
  { nome: 'SmileCred', foco: 25, imagens: [['smilecred', 'Aplicações da SmileCred: cartões, notebook, folheto e fotografia.']] },
  { nome: 'Lucca', foco: 50, imagens: [['lucca', 'Camisas e publicação da Lucca em preto e magenta.']] },
  { nome: 'Zapforms', foco: 50, imagens: [
    ['zapforms-3', 'Carrossel da Zapforms atravessando a tela de um celular.'],
    ['zapforms-1', 'Três anúncios da Zapforms em tons de azul.'],
    ['zapforms-2', 'Anúncios da Zapforms para agências de viagem e energia solar.'],
  ] },
];

export const SERVICOS = [
  { nome: 'Direção de Marca', texto: 'Define pelo que o negócio quer ser reconhecido e com quais razões. Está em todo projeto e leva de 4 a 5 semanas.',
    itens: ['Entrevistas e pesquisas', 'Relatório de Estratégia', 'Plataforma de Marca', 'Guia de Aplicação'] },
  { nome: 'Expressão Visual', texto: 'Dá forma à estratégia em um sistema visual. É opcional e entra depois da Direção.',
    itens: ['Key Visual, a prévia da identidade', 'Marca, cores e tipografia', 'Elementos gráficos', 'Manual e aplicações principais'] },
  { nome: 'Expressão Verbal', texto: 'Dá voz à estratégia. É opcional e pode entrar com a Expressão Visual ou sem ela.',
    itens: ['Key Word, a prévia da identidade', 'Voz e tom', 'Vocabulário', 'Textos-chave'] },
];

export const ETAPAS = [
  { nome: 'Reconhecimento', fundo: '#E9E9E9', cor: '#231F20', texto: 'Uma conversa de 45 a 60 minutos para entender o momento do negócio e decidir juntos se faz sentido seguir.' },
  { nome: 'Exploração', fundo: '#231F20', cor: '#E9E9E9', texto: 'Entrevistas com quem decide, com colaboradores e com quem já comprou. Depois, pesquisas de mercado e concorrência.' },
  { nome: 'Território', fundo: '#ED1733', cor: '#FFFFFF', texto: 'A escolha das razões, o posicionamento e a mensagem central, reunidos no Relatório de Estratégia e na Plataforma de Marca.' },
  { nome: 'Expressão', fundo: '#E9E9E9', cor: '#ED1733', texto: 'Key Word e Key Visual mostram o caminho antes de a identidade verbal e a visual serem desenvolvidas. Esta etapa é opcional.' },
  { nome: 'Trilha', fundo: '#231F20', cor: '#E9E9E9', texto: 'O Guia de Aplicação leva a direção para o dia a dia, com mensagens, critérios de decisão e três pontos de contato.' },
];

// x e y em % da área do quadro, l = largura em % dela, r = rotação
export const QUADRO = [
  { img: 'doce-negocio', nome: 'Do Doce ao Negócio', alt: 'Logo e publicações rosa do Do Doce ao Negócio.', x: 12, y: 8, l: 29, r: -3 },
  { img: 'criar-recriar', nome: 'Criar & Recriar', alt: 'Cartões de visita da Criar & Recriar em verde e branco.', x: 58, y: 5, l: 28, r: 2 },
  { img: 'pbs', nome: 'PBS', alt: 'Peças da PBS em preto e amarelo em um notebook e um celular.', x: 17, y: 57, l: 28, r: 2.5 },
  { img: 'splendore', nome: 'Splendore', alt: 'Logo Splendore em cinza-claro sobre preto.', x: 60, y: 60, l: 27, r: -2.5 },
];

export const PERGUNTAS = [
  ['Preciso mesmo trocar o meu logo?', 'Talvez. Mas uma identidade nova muda a aparência do negócio, não necessariamente o motivo para alguém escolhê-lo. A primeira conversa ajuda a descobrir qual é o caso.'],
  ['Dá para contratar só a identidade visual?', 'A Direção de Marca faz parte de todo projeto, porque é ela que fundamenta as escolhas visuais e verbais. O contrário é possível: você pode contratar só a Direção.'],
  ['O projeto garante mais vendas?', 'Não prometo crescimento, vendas ou reconhecimento. Você recebe uma direção fundamentada e critérios claros para comunicar o valor do negócio.'],
  ['O que não está incluído?', 'Implementação, gestão de redes sociais, site, campanhas, treinamento de equipe e registro de marca no INPI.'],
];
