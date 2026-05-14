// licoes.js — Explicações progressivas pensadas para apresentar a crianças.
// Cada lição tem: símbolo em destaque, analogia simples, pontos-chave,
// e um exemplo (regex + texto) que pode ser carregado no editor.
// Cada uma também carrega uma paleta única, aplicada como CSS custom properties.

export const PALETAS = [
  { nome: 'rosa',     bg: '#fff0f4', border: '#ffc4d3', accent: '#e64880', deep: '#b8295e', glow: 'rgba(230,72,128,0.25)', match: '#ffd5e0' },
  { nome: 'azul',     bg: '#eaf2ff', border: '#b2d0ff', accent: '#2465d9', deep: '#1a4cb0', glow: 'rgba(36,101,217,0.25)', match: '#c8defc' },
  { nome: 'roxo',     bg: '#f2ecff', border: '#cfb7ff', accent: '#6e3cd1', deep: '#502aa6', glow: 'rgba(110,60,209,0.25)', match: '#e0cbff' },
  { nome: 'verde',    bg: '#e8f9ef', border: '#9fe2bb', accent: '#1d9959', deep: '#127944', glow: 'rgba(29,153,89,0.25)', match: '#c5edd2' },
  { nome: 'laranja',  bg: '#fff3dd', border: '#ffd17e', accent: '#d77918', deep: '#a85d0c', glow: 'rgba(215,121,24,0.28)', match: '#ffe1a3' },
  { nome: 'turquesa', bg: '#e2f7f4', border: '#8bd3cb', accent: '#0d8c82', deep: '#076d65', glow: 'rgba(13,140,130,0.25)', match: '#b4e6df' },
  { nome: 'magenta',  bg: '#ffeaf6', border: '#ffb1d8', accent: '#c12c7c', deep: '#991c62', glow: 'rgba(193,44,124,0.25)', match: '#fcc8e0' },
  { nome: 'âmbar',    bg: '#fff8d2', border: '#ebcf52', accent: '#a37908', deep: '#7e5e05', glow: 'rgba(163,121,8,0.28)', match: '#f7e58a' },
];

export const licoes = [
  {
    n: 1,
    simbolo: 'bolo',
    titulo: 'O que é uma regex?',
    analogia:
      'Uma regex é como uma cartinha de detetive: você escreve o que está procurando, e ela acha no texto pra você.',
    pontos: [
      'Letras "soltas" procuram exatamente aquela palavra.',
      'Os pedaços coloridos no texto mostram o que foi encontrado.',
    ],
    regex: 'bolo',
    flags: 'g',
    texto: 'Eu fiz um bolo de chocolate e outro bolo de morango.',
  },
  {
    n: 2,
    simbolo: '\\d',
    titulo: 'A cartinha do número',
    analogia:
      'Quando você quer um número qualquer (de 0 a 9), usa \\d. É como dizer: "tem um dígito aqui, qualquer um serve".',
    pontos: [
      '\\d casa com um dígito de cada vez.',
      'Repare: o número 12 aparece como duas cartinhas separadas, 1 e 2.',
    ],
    regex: '\\d',
    flags: 'g',
    texto: 'Tenho 3 cachorros e 12 gatos lá em casa.',
  },
  {
    n: 3,
    simbolo: '+',
    titulo: 'Repetir várias vezes',
    analogia:
      'O sinal + quer dizer "repete pelo menos uma vez". É como falar: "vou continuar pegando enquanto tiver".',
    pontos: [
      '\\d+ junta os dígitos vizinhos num número só.',
      'Agora o 12 aparece inteiro, como um único pedaço.',
      'Existem outros: * (zero ou mais vezes) e ? (talvez tenha, talvez não).',
    ],
    regex: '\\d+',
    flags: 'g',
    texto: 'Tenho 3 cachorros e 12 gatos lá em casa.',
  },
  {
    n: 4,
    simbolo: '\\w',
    titulo: 'A cartinha das letras',
    analogia:
      '\\w pega letras e números — basicamente, qualquer pedacinho de uma palavra. Junte com + e você acha palavras inteiras.',
    pontos: [
      '\\w sozinho pega uma letra/dígito.',
      '\\w+ pega palavras inteiras de uma vez.',
      'Existe também \\s, que pega os espaços entre as palavras.',
    ],
    regex: '\\w+',
    flags: 'g',
    texto: 'Olá, mundo! Hoje é um bom dia para aprender.',
  },
  {
    n: 5,
    simbolo: '[aeiou]',
    titulo: 'A listinha de opções',
    analogia:
      'Os colchetes [ ] fazem uma listinha de letras permitidas. [aeiou] significa: "qualquer uma dessas letras serve".',
    pontos: [
      'Você pode usar intervalos: [a-z] são todas as letras minúsculas.',
      'Coloque ^ no começo da lista para inverter: [^0-9] = "tudo menos números".',
    ],
    regex: '[aeiou]',
    flags: 'gi',
    texto: 'A regex acha as vogais escondidas aqui dentro.',
  },
  {
    n: 6,
    simbolo: '\\b',
    titulo: 'As bordas das palavras',
    analogia:
      '\\b é a bordinha de uma palavra: o lugar onde uma palavra começa ou termina. Serve para não pegar pedaços no meio.',
    pontos: [
      '\\b\\w{5}\\b acha palavras com exatamente 5 letras.',
      '^ é o começo de uma linha e $ é o fim — outras "bordas" úteis.',
    ],
    regex: '\\b\\w{5}\\b',
    flags: 'g',
    texto: 'O gato pulou no muro e olhou para o passarinho amarelo.',
  },
  {
    n: 7,
    simbolo: '( )',
    titulo: 'As caixinhas que lembram',
    analogia:
      'Parênteses fazem caixinhas que guardam pedaços do que foi achado. Cada caixinha tem um número: a primeira é $1, a segunda é $2…',
    pontos: [
      'Útil para separar partes de uma data, telefone, e-mail…',
      'Dá pra dar nome para a caixinha: (?<dia>\\d{2}).',
    ],
    regex: '(\\d{2})/(\\d{2})/(\\d{4})',
    flags: 'g',
    texto: 'Hoje é 14/05/2026 e o evento foi em 03/12/2025.',
  },
  {
    n: 8,
    simbolo: '(?= )',
    titulo: 'Espiando à frente',
    analogia:
      'Às vezes você quer achar uma coisa só quando ela vem seguida de outra — mas sem pegar essa outra junto. É como espiar à frente sem mexer.',
    pontos: [
      '\\d+(?= reais) acha números só quando aparecem antes da palavra "reais".',
      'A palavra "reais" não fica destacada — ela só serve de pista.',
    ],
    regex: '\\d+(?= reais)',
    flags: 'g',
    texto: 'O livro custa 50 reais e o caderno custa 12 reais. O lápis custa 3 euros.',
  },
];
