// visualizer.js — Renderiza o texto com matches destacados.

export function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// matches: [{ match, index, groups, namedGroups }]
// Em caso de sobreposição, mantém o primeiro e descarta os seguintes.
export function highlightMatches(text, matches) {
  if (!text) return '';
  if (!matches || matches.length === 0) return escapeHtml(text);

  const ordered = [...matches]
    .map((m, i) => ({ ...m, _idx: i }))
    .sort((a, b) => a.index - b.index);

  const chosen = [];
  let lastEnd = -1;
  for (const m of ordered) {
    const start = m.index;
    const end = m.index + m.match.length;
    if (start < lastEnd) continue; // sobreposição → descarta
    if (end === start) continue;   // zero-width → ignora visualmente
    chosen.push({ start, end, idx: m._idx, match: m.match });
    lastEnd = end;
  }

  let out = '';
  let cursor = 0;
  let visualOrder = 0;
  for (const m of chosen) {
    out += escapeHtml(text.slice(cursor, m.start));
    const color = m.idx % 5;
    out += `<span class="match match-${color}" data-idx="${m.idx}" style="--i:${visualOrder}" title="Match #${m.idx + 1}">${escapeHtml(m.match)}</span>`;
    cursor = m.end;
    visualOrder++;
  }
  out += escapeHtml(text.slice(cursor));
  return out;
}

export function renderMatchTable(matches) {
  if (!matches || matches.length === 0) {
    return '<p class="empty">Nada foi encontrado. Experimente outro exemplo ou ajuste o padrão.</p>';
  }
  const hasGroups = matches.some((m) => m.groups.length > 0 || m.namedGroups);
  let html = '<table class="match-table"><thead><tr><th>#</th><th>Match</th><th>Índice</th>';
  if (hasGroups) html += '<th>Grupos</th>';
  html += '</tr></thead><tbody>';
  matches.forEach((m, i) => {
    html += `<tr data-idx="${i}" style="--i:${i}"><td>${i + 1}</td><td><code>${escapeHtml(m.match)}</code></td><td>${m.index}</td>`;
    if (hasGroups) {
      const numbered = m.groups
        .map((g, gi) => `<li><strong>$${gi + 1}</strong>: <code>${g === undefined ? '(vazio)' : escapeHtml(g)}</code></li>`)
        .join('');
      const named = m.namedGroups
        ? Object.entries(m.namedGroups)
            .map(([k, v]) => `<li><strong>${escapeHtml(k)}</strong>: <code>${v === undefined ? '(vazio)' : escapeHtml(v)}</code></li>`)
            .join('')
        : '';
      html += `<td><ul class="groups">${numbered}${named}</ul></td>`;
    }
    html += '</tr>';
  });
  html += '</tbody></table>';
  return html;
}

export function renderAnatomy(explained) {
  if (!explained || explained.length === 0) {
    return '<p class="empty">Digite uma regex para ver a anatomia.</p>';
  }
  return explained
    .map(
      (t, i) =>
        `<span class="tok tok-${t.type}" style="--i:${i}" title="${escapeHtml(t.plain)}">${escapeHtml(t.raw)}</span>` +
        `<span class="tok-desc" style="--i:${i}">${escapeHtml(t.plain)}</span>`,
    )
    .join('');
}

export function renderSplitParts(parts) {
  if (!parts || parts.length === 0) return '<p class="empty">Resultado vazio.</p>';
  return (
    '<div class="split-list">' +
    parts
      .map((p, i) => `<span class="split-part" style="--i:${i}"><em>[${i}]</em> <code>${escapeHtml(p)}</code></span>`)
      .join('') +
    '</div>'
  );
}
