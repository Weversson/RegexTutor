// examples.js — Exemplos pré-definidos para aprendizado rápido.

export const examples = [
  {
    titulo: 'E-mails',
    regex: '[\\w.-]+@[\\w.-]+\\.\\w{2,}',
    flags: 'g',
    texto: 'Meu email é joao@exemplo.com e maria@teste.org.br. Contato: suporte@empresa.io.',
    nota: 'Captura endereços de e-mail simples. Repare nos grupos de caracteres antes e depois do @.',
  },
  {
    titulo: 'Datas (dd/mm/aaaa)',
    regex: '(\\d{2})/(\\d{2})/(\\d{4})',
    flags: 'g',
    texto: 'Hoje é 14/05/2026 e o evento foi em 03/12/2025. A próxima reunião: 01/01/2027.',
    nota: 'Três grupos capturam dia, mês e ano separadamente.',
  },
  {
    titulo: 'Palavras com 4+ letras',
    regex: '\\b\\w{4,}\\b',
    flags: 'g',
    texto: 'A regex tutor ensina padrões textuais de forma divertida.',
    nota: '\\b é um limite de palavra; \\w{4,} pede 4 ou mais caracteres.',
  },
  {
    titulo: 'Lookahead positivo',
    regex: '\\d+(?= reais)',
    flags: 'g',
    texto: 'O livro custa 50 reais e o caderno custa 12 reais; a caneta custa 3 euros.',
    nota: 'O lookahead exige “ reais” após o número, mas sem incluí-lo no match.',
  },
];
