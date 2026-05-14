// tokenizer.js — Decompõe o pattern em tokens para anatomia e explicação.
// Cobre o subconjunto descrito no plano (não é um parser PCRE completo).

export function tokenize(pattern) {
  const tokens = [];
  let i = 0;

  while (i < pattern.length) {
    const c = pattern[i];

    // Escape
    if (c === '\\' && i + 1 < pattern.length) {
      const next = pattern[i + 1];
      const raw = c + next;
      if ('dDwWsSbB'.includes(next)) {
        tokens.push({ raw, type: classOrAnchorType(next), char: next, position: i });
      } else {
        tokens.push({ raw, type: 'literal', char: next, position: i });
      }
      i += 2;
      continue;
    }

    // Âncoras simples
    if (c === '^' || c === '$') {
      tokens.push({ raw: c, type: 'anchor', char: c, position: i });
      i++;
      continue;
    }

    // Ponto
    if (c === '.') {
      tokens.push({ raw: '.', type: 'any', position: i });
      i++;
      continue;
    }

    // Alternância
    if (c === '|') {
      tokens.push({ raw: '|', type: 'alternation', position: i });
      i++;
      continue;
    }

    // Classe de caracteres [ ... ]
    if (c === '[') {
      const end = findClosing(pattern, i, '[', ']');
      const body = pattern.slice(i + 1, end);
      const negated = body.startsWith('^');
      tokens.push({
        raw: pattern.slice(i, end + 1),
        type: 'charclass',
        body: negated ? body.slice(1) : body,
        negated,
        position: i,
      });
      i = end + 1;
      continue;
    }

    // Grupos ( ... )
    if (c === '(') {
      const end = findClosing(pattern, i, '(', ')');
      const raw = pattern.slice(i, end + 1);
      const inner = raw.slice(1, -1);
      let groupType = 'group';
      let name = null;
      if (inner.startsWith('?:')) groupType = 'group-noncapture';
      else if (inner.startsWith('?=')) groupType = 'lookahead';
      else if (inner.startsWith('?!')) groupType = 'neg-lookahead';
      else if (inner.startsWith('?<=')) groupType = 'lookbehind';
      else if (inner.startsWith('?<!')) groupType = 'neg-lookbehind';
      else if (inner.startsWith('?<')) {
        const close = inner.indexOf('>');
        if (close > 2) {
          name = inner.slice(2, close);
          groupType = 'group-named';
        }
      }
      tokens.push({ raw, type: groupType, name, inner, position: i });
      i = end + 1;
      continue;
    }

    // Quantificadores
    if (c === '*' || c === '+' || c === '?') {
      const lazy = pattern[i + 1] === '?';
      tokens.push({ raw: lazy ? c + '?' : c, type: 'quantifier', char: c, lazy, position: i });
      i += lazy ? 2 : 1;
      continue;
    }

    if (c === '{') {
      const end = pattern.indexOf('}', i);
      if (end !== -1) {
        const body = pattern.slice(i + 1, end);
        const m = body.match(/^(\d+)(,(\d+)?)?$/);
        if (m) {
          const lazy = pattern[end + 1] === '?';
          tokens.push({
            raw: pattern.slice(i, end + 1) + (lazy ? '?' : ''),
            type: 'quantifier-range',
            min: parseInt(m[1], 10),
            max: m[2] === undefined ? parseInt(m[1], 10) : (m[3] === undefined ? Infinity : parseInt(m[3], 10)),
            lazy,
            position: i,
          });
          i = end + 1 + (lazy ? 1 : 0);
          continue;
        }
      }
    }

    // Literal
    tokens.push({ raw: c, type: 'literal', char: c, position: i });
    i++;
  }

  return tokens;
}

function classOrAnchorType(ch) {
  if (ch === 'b' || ch === 'B') return 'anchor';
  return 'class';
}

function findClosing(s, start, open, close) {
  // Considera escape e classe; o suficiente para grupos e classes de caracteres.
  let depth = 0;
  for (let i = start; i < s.length; i++) {
    const c = s[i];
    if (c === '\\') { i++; continue; }
    if (open === '[' && c === '[' && i !== start) { /* classes não aninham */ }
    if (c === open) depth++;
    else if (c === close) {
      depth--;
      if (depth === 0) return i;
    }
  }
  return s.length - 1;
}
