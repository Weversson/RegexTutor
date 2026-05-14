// regex-engine.js — wrappers puros sobre RegExp/String que retornam dados normalizados.

export function buildRegex(pattern, flags) {
  if (!pattern) return { regex: null, error: 'Digite uma expressão regular.' };
  try {
    return { regex: new RegExp(pattern, flags), error: null };
  } catch (e) {
    return { regex: null, error: traduzirErro(e.message) };
  }
}

function traduzirErro(msg) {
  const m = String(msg);
  if (/Unterminated character class/i.test(m)) return 'Classe de caracteres não fechada (faltou “]”).';
  if (/Unterminated group/i.test(m)) return 'Grupo não fechado (faltou “)”).';
  if (/Invalid escape/i.test(m)) return 'Sequência de escape inválida.';
  if (/Nothing to repeat/i.test(m)) return 'Quantificador sem nada para repetir.';
  if (/Invalid flags/i.test(m)) return 'Flag inválida.';
  return 'Regex inválida: ' + m;
}

export function runTest(regex, text) {
  const r = withFreshLastIndex(regex);
  return { ok: r.test(text) };
}

// Avança um match por vez. Estado é mantido pelo chamador via cursor.
// Para regex sem flag /g, sempre retorna o primeiro match.
export function runExec(regex, text, cursor = 0) {
  const flags = regex.flags.includes('g') || regex.flags.includes('y')
    ? regex.flags
    : regex.flags + 'g';
  const r = new RegExp(regex.source, flags);
  r.lastIndex = cursor;
  const m = r.exec(text);
  if (!m) return { match: null, nextCursor: 0, reset: cursor > 0 };
  return {
    match: normalizeMatch(m),
    nextCursor: r.lastIndex === m.index ? r.lastIndex + 1 : r.lastIndex,
    reset: false,
  };
}

export function runMatchAll(regex, text) {
  // matchAll exige flag g; se faltar, simulamos.
  const flags = regex.flags.includes('g') ? regex.flags : regex.flags + 'g';
  const r = new RegExp(regex.source, flags);
  const matches = [];
  let m;
  let guard = 0;
  while ((m = r.exec(text)) !== null) {
    matches.push(normalizeMatch(m));
    if (m.index === r.lastIndex) r.lastIndex++; // evita loop em zero-width
    if (++guard > 10000) break;
  }
  return { matches };
}

export function runReplace(regex, text, replacement) {
  try {
    const result = text.replace(regex, replacement);
    // Para destaque visual, também coletamos as posições substituídas.
    const all = runMatchAll(regex, text).matches;
    return { result, matches: all };
  } catch (e) {
    return { result: text, matches: [], error: 'Erro ao substituir: ' + e.message };
  }
}

export function runSplit(regex, text) {
  return { parts: text.split(regex) };
}

function normalizeMatch(m) {
  const groups = [];
  for (let i = 1; i < m.length; i++) groups.push(m[i]);
  return {
    match: m[0],
    index: m.index,
    input: m.input,
    groups,
    namedGroups: m.groups ? { ...m.groups } : null,
  };
}

function withFreshLastIndex(regex) {
  const r = new RegExp(regex.source, regex.flags);
  r.lastIndex = 0;
  return r;
}
