// explainer.js — Traduz tokens para descrições em PT-BR.

const CLASS_PT = {
  d: 'um dígito (0–9)',
  D: 'qualquer caractere que NÃO seja dígito',
  w: 'um caractere de palavra (letras, dígitos ou _)',
  W: 'qualquer caractere que NÃO seja de palavra',
  s: 'um espaço em branco',
  S: 'qualquer caractere que NÃO seja espaço',
};

const ANCHOR_PT = {
  '^': 'início da linha/string',
  '$': 'fim da linha/string',
  b: 'limite de palavra',
  B: 'posição que NÃO é limite de palavra',
};

export function explainTokens(tokens) {
  return tokens.map((t) => ({
    raw: t.raw,
    type: t.type,
    plain: explainOne(t),
  }));
}

function explainOne(t) {
  switch (t.type) {
    case 'class':
      return CLASS_PT[t.char] || `classe \\${t.char}`;
    case 'anchor':
      if (t.char === '^' || t.char === '$') return ANCHOR_PT[t.char];
      return ANCHOR_PT[t.char] || 'âncora';
    case 'any':
      return 'qualquer caractere (exceto quebra de linha)';
    case 'alternation':
      return 'ou (alternância)';
    case 'charclass':
      return (t.negated ? 'qualquer caractere que NÃO esteja em ' : 'qualquer caractere em ') +
        `[${t.body}]`;
    case 'group':
      return 'grupo de captura';
    case 'group-noncapture':
      return 'grupo (sem captura)';
    case 'group-named':
      return `grupo nomeado “${t.name}”`;
    case 'lookahead':
      return 'lookahead positivo (precisa ser seguido por…)';
    case 'neg-lookahead':
      return 'lookahead negativo (NÃO pode ser seguido por…)';
    case 'lookbehind':
      return 'lookbehind positivo (precisa ser precedido por…)';
    case 'neg-lookbehind':
      return 'lookbehind negativo (NÃO pode ser precedido por…)';
    case 'quantifier': {
      const base = { '*': 'zero ou mais vezes', '+': 'uma ou mais vezes', '?': 'opcional (zero ou uma vez)' }[t.char];
      return t.lazy ? base + ' (preguiçoso)' : base;
    }
    case 'quantifier-range': {
      let base;
      if (t.min === t.max) base = `exatamente ${t.min} ${t.min === 1 ? 'vez' : 'vezes'}`;
      else if (t.max === Infinity) base = `${t.min} ou mais vezes`;
      else base = `entre ${t.min} e ${t.max} vezes`;
      return t.lazy ? base + ' (preguiçoso)' : base;
    }
    case 'literal':
      return `o caractere literal “${t.char}”`;
    default:
      return t.raw;
  }
}

export function explainMatch(matchObj, tokens) {
  const partes = tokens.map((t) => explainOne(t));
  const cabec = `O trecho “${matchObj.match}” foi encontrado porque a regex pede:`;
  return cabec + ' ' + partes.join(', depois ') + '.';
}
