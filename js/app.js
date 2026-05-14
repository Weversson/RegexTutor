// app.js — Orquestração da UI.

import {
  buildRegex,
  runTest,
  runExec,
  runMatchAll,
  runReplace,
  runSplit,
} from './regex-engine.js';
import { tokenize } from './tokenizer.js';
import { explainTokens, explainMatch } from './explainer.js';
import {
  escapeHtml,
  highlightMatches,
  renderMatchTable,
  renderAnatomy,
  renderSplitParts,
} from './visualizer.js';
import { examples } from './examples.js';
import { licoes, PALETAS } from './licoes.js';

const FLAGS_DISPONIVEIS = [
  { key: 'g', label: 'todos', desc: 'Encontra todas as ocorrências, não para na primeira.' },
  { key: 'i', label: 'ignora caixa', desc: 'Não diferencia maiúsculas de minúsculas.' },
  { key: 'm', label: 'multilinha', desc: '^ e $ passam a valer em cada linha, não só no início/fim do texto.' },
  { key: 's', label: 'ponto = tudo', desc: 'O “.” também casa com quebras de linha.' },
  { key: 'u', label: 'unicode', desc: 'Trata caracteres especiais como acentos e emojis corretamente.' },
  { key: 'y', label: 'sticky', desc: 'Só casa exatamente na posição atual do cursor.' },
];

const PALETTE = [
  { insert: '\\d', note: 'dígito' },
  { insert: '\\w', note: 'letra/dígito' },
  { insert: '\\s', note: 'espaço' },
  { insert: '\\b', note: 'limite' },
  { insert: '.', note: 'qualquer' },
  { insert: '+', note: '1+' },
  { insert: '*', note: '0+' },
  { insert: '?', note: 'opcional' },
  { insert: '(...)', note: 'grupo', selectInner: true },
  { insert: '[a-z]', note: 'intervalo', selectInner: true },
  { insert: '^', note: 'início' },
  { insert: '$', note: 'fim' },
];

const state = {
  pattern: '',
  flags: 'g',
  text: '',
  replacement: '[$&]',
  execCursor: 0,
  mode: 'match', // 'match' | 'test' | 'exec' | 'replace' | 'split'
};

const el = {};
let livePreviewTimer = null;

document.addEventListener('DOMContentLoaded', () => {
  cacheElements();
  renderFlags();
  renderExamples();
  renderPalette();
  renderLicoes();
  bindEvents();
  syncFromInputs();
  updateAnatomyAndValidation();
  el.explanation.innerHTML = '<p class="empty">A explicação aparece aqui conforme você interage.</p>';
  runLivePreview();
});

function cacheElements() {
  el.regexInput = document.getElementById('regex-input');
  el.flagsContainer = document.getElementById('flags-checkboxes');
  el.textInput = document.getElementById('text-input');
  el.regexError = document.getElementById('regex-error');
  el.btnTest = document.getElementById('btn-test');
  el.btnExec = document.getElementById('btn-exec');
  el.btnExecNext = document.getElementById('btn-exec-next');
  el.btnMatch = document.getElementById('btn-match');
  el.btnReplace = document.getElementById('btn-replace');
  el.btnSplit = document.getElementById('btn-split');
  el.replaceWrapper = document.getElementById('replace-wrapper');
  el.replaceInput = document.getElementById('replace-input');
  el.resultCard = document.getElementById('result-card');
  el.resultDetail = document.getElementById('result-detail');
  el.anatomy = document.getElementById('anatomy');
  el.explanation = document.getElementById('explanation');
  el.examplesContainer = document.getElementById('examples');
  el.compiledRegex = document.getElementById('compiled-regex');
  el.palette = document.getElementById('palette');
  el.licoesTrilha = document.getElementById('licoes-trilha');
  el.licaoPrev = document.getElementById('licao-prev');
  el.licaoNext = document.getElementById('licao-next');
  el.licaoDots = document.getElementById('licao-dots');
  el.licaoAtual = document.getElementById('licao-atual');
  el.licaoTotal = document.getElementById('licao-total');
  el.licaoBarraFill = document.getElementById('licao-barra-fill');
  el.editor = document.getElementById('editor');
  el.matchCounter = document.getElementById('match-counter');
  el.counterNum = document.getElementById('counter-num');
  el.counterLabel = document.getElementById('counter-label');
  el.livePill = document.getElementById('live-pill');
}

function renderFlags() {
  el.flagsContainer.innerHTML = FLAGS_DISPONIVEIS
    .map(
      (f, i) =>
        `<label class="flag-chip" style="--i:${i}" title="${f.desc}">` +
          `<input type="checkbox" value="${f.key}" ${state.flags.includes(f.key) ? 'checked' : ''}/>` +
          `<span class="flag-key">${f.key}</span>` +
          `<span>${f.label}</span>` +
        `</label>`,
    )
    .join('');
}

function renderExamples() {
  el.examplesContainer.innerHTML = examples
    .map(
      (ex, i) =>
        `<button class="example-chip" data-i="${i}" style="--i:${i}" title="${escapeHtml(ex.nota)}">${escapeHtml(ex.titulo)}</button>`,
    )
    .join('');
}

const carrossel = {
  index: 0,
  total: licoes.length,

  init() {
    if (!el.licoesTrilha) return;
    this.render();
    this.renderDots();
    this.bindEvents();
    if (el.licaoTotal) el.licaoTotal.textContent = String(this.total);
    this.go(0, /*instant*/ true);
  },

  render() {
    el.licoesTrilha.innerHTML = licoes
      .map((l, i) => {
        const p = PALETAS[i % PALETAS.length];
        const { regex } = buildRegex(l.regex, l.flags);
        const matches = regex ? runMatchAll(regex, l.texto).matches : [];
        const preview = highlightMatches(l.texto, matches);
        const pontos = l.pontos
          .map((pt, li) => `<li style="--li:${li}">${escapeHtml(pt)}</li>`)
          .join('');
        const styleVars =
          `--card-bg:${p.bg};--card-border:${p.border};--card-accent:${p.accent};` +
          `--card-deep:${p.deep};--card-glow:${p.glow};--card-match:${p.match};`;
        return (
          `<article class="licao-card" data-i="${i}" style="${styleVars}">` +
            `<aside class="licao-card-visual">` +
              `<span class="licao-numero">Lição ${l.n} de ${this.total}</span>` +
              `<div class="licao-simbolo">${escapeHtml(l.simbolo)}</div>` +
              `<div class="licao-card-visual-deco" aria-hidden="true"></div>` +
            `</aside>` +
            `<div class="licao-card-content">` +
              `<h3 class="licao-titulo">${escapeHtml(l.titulo)}</h3>` +
              `<p class="licao-analogia">${escapeHtml(l.analogia)}</p>` +
              `<ul class="licao-pontos">${pontos}</ul>` +
              `<div class="licao-preview">` +
                `<span class="licao-preview-label">No texto</span>` +
                `<div class="licao-preview-texto">${preview}</div>` +
              `</div>` +
              `<button class="licao-acao" type="button" data-i="${i}">Experimentar no editor</button>` +
            `</div>` +
          `</article>`
        );
      })
      .join('');
  },

  renderDots() {
    if (!el.licaoDots) return;
    el.licaoDots.innerHTML = licoes
      .map((l, i) => {
        const p = PALETAS[i % PALETAS.length];
        return `<button type="button" class="carrossel-dot" data-i="${i}" role="tab" ` +
          `aria-label="Ir para lição ${l.n}: ${escapeHtml(l.titulo)}" ` +
          `style="--dot-color:${p.accent}"></button>`;
      })
      .join('');
  },

  bindEvents() {
    el.licaoPrev.addEventListener('click', () => this.prev());
    el.licaoNext.addEventListener('click', () => this.next());

    el.licaoDots.addEventListener('click', (e) => {
      const b = e.target.closest('.carrossel-dot');
      if (!b) return;
      this.go(Number(b.dataset.i));
    });

    el.licoesTrilha.addEventListener('click', (e) => {
      const b = e.target.closest('.licao-acao');
      if (!b) return;
      if (this._dragMoved) return; // evita disparar após arrastar
      const l = licoes[Number(b.dataset.i)];
      if (!l) return;
      loadExample({ regex: l.regex, flags: l.flags, texto: l.texto });
      if (el.editor) el.editor.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    document.addEventListener('keydown', (e) => {
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'ArrowLeft') { e.preventDefault(); this.prev(); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); this.next(); }
    });

    // Arrastar (pointer events) — funciona com mouse e touch
    let startX = 0, currentDx = 0, dragging = false;
    const wrapper = el.licoesTrilha;
    wrapper.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.licao-acao')) return; // não arrastar sobre o botão
      dragging = true;
      this._dragMoved = false;
      startX = e.clientX;
      currentDx = 0;
      wrapper.style.transition = 'none';
      wrapper.setPointerCapture(e.pointerId);
    });
    wrapper.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      currentDx = e.clientX - startX;
      if (Math.abs(currentDx) > 5) this._dragMoved = true;
      wrapper.style.transform = `translateX(calc(-${this.index * 100}% + ${currentDx}px))`;
    });
    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      wrapper.style.transition = '';
      const threshold = wrapper.offsetWidth * 0.15;
      if (currentDx < -threshold) this.next();
      else if (currentDx > threshold) this.prev();
      else this.go(this.index);
      currentDx = 0;
      // Limpa o flag depois do click-burst para permitir cliques na próxima vez.
      setTimeout(() => { this._dragMoved = false; }, 50);
    };
    wrapper.addEventListener('pointerup', endDrag);
    wrapper.addEventListener('pointercancel', endDrag);
    wrapper.addEventListener('pointerleave', endDrag);
  },

  go(i, instant = false) {
    this.index = (i + this.total) % this.total;
    if (instant) el.licoesTrilha.style.transition = 'none';
    el.licoesTrilha.style.transform = `translateX(-${this.index * 100}%)`;
    if (instant) {
      // restore transition next tick
      requestAnimationFrame(() => { el.licoesTrilha.style.transition = ''; });
    }
    this.updateChrome();
    this.activateCurrent();
  },

  next() { this.go(this.index + 1); },
  prev() { this.go(this.index - 1); },

  updateChrome() {
    if (el.licaoAtual) el.licaoAtual.textContent = String(this.index + 1);
    if (el.licaoBarraFill) {
      const pct = ((this.index + 1) / this.total) * 100;
      el.licaoBarraFill.style.width = pct + '%';
    }
    el.licaoDots.querySelectorAll('.carrossel-dot').forEach((d, i) => {
      d.classList.toggle('active', i === this.index);
      d.setAttribute('aria-selected', i === this.index ? 'true' : 'false');
    });
  },

  activateCurrent() {
    const cards = el.licoesTrilha.querySelectorAll('.licao-card');
    cards.forEach((c, i) => {
      c.classList.toggle('active', i === this.index);
      c.setAttribute('aria-hidden', i === this.index ? 'false' : 'true');
    });
  },
};

function renderLicoes() {
  carrossel.init();
}

function renderPalette() {
  const label = el.palette.querySelector('.palette-label');
  const chipsHtml = PALETTE.map((p, i) =>
    `<button class="palette-chip" data-i="${i}" style="--i:${i}" title="Inserir ${p.insert} — ${p.note}">` +
      `<span>${escapeHtml(p.insert)}</span>` +
      `<span class="chip-note">${escapeHtml(p.note)}</span>` +
    `</button>`,
  ).join('');
  el.palette.innerHTML = '';
  if (label) el.palette.appendChild(label);
  el.palette.insertAdjacentHTML('beforeend', chipsHtml);
}

function bindEvents() {
  el.regexInput.addEventListener('input', () => {
    state.pattern = el.regexInput.value;
    state.execCursor = 0;
    updateAnatomyAndValidation();
    scheduleLivePreview();
  });

  el.textInput.addEventListener('input', () => {
    state.text = el.textInput.value;
    state.execCursor = 0;
    scheduleLivePreview();
  });

  el.flagsContainer.addEventListener('change', () => {
    const checked = Array.from(el.flagsContainer.querySelectorAll('input:checked')).map((c) => c.value);
    state.flags = checked.join('');
    state.execCursor = 0;
    updateAnatomyAndValidation();
    scheduleLivePreview();
  });

  el.replaceInput.addEventListener('input', () => {
    state.replacement = el.replaceInput.value;
    if (state.mode === 'replace') runActionForMode();
  });

  el.btnTest.addEventListener('click', () => { state.mode = 'test'; actionTest(); });
  el.btnExec.addEventListener('click', () => { state.mode = 'exec'; actionExec(false); });
  el.btnExecNext.addEventListener('click', () => { state.mode = 'exec'; actionExec(true); });
  el.btnMatch.addEventListener('click', () => { state.mode = 'match'; actionMatch(); });
  el.btnReplace.addEventListener('click', () => { state.mode = 'replace'; actionReplace(); });
  el.btnSplit.addEventListener('click', () => { state.mode = 'split'; actionSplit(); });

  el.examplesContainer.addEventListener('click', (e) => {
    const btn = e.target.closest('.example-chip');
    if (!btn) return;
    const ex = examples[Number(btn.dataset.i)];
    if (!ex) return;
    loadExample(ex);
  });

  el.palette.addEventListener('click', (e) => {
    const chip = e.target.closest('.palette-chip');
    if (!chip) return;
    const p = PALETTE[Number(chip.dataset.i)];
    if (p) insertIntoRegex(p);
  });

  // Hover/click sincronizados entre tabela e destaque no texto.
  el.resultCard.addEventListener('mouseover', (e) => {
    const span = e.target.closest('.match');
    if (!span) return;
    highlightRowByIdx(span.dataset.idx, true);
  });
  el.resultCard.addEventListener('mouseout', (e) => {
    const span = e.target.closest('.match');
    if (!span) return;
    highlightRowByIdx(span.dataset.idx, false);
  });
  el.resultCard.addEventListener('click', (e) => {
    const span = e.target.closest('.match');
    if (!span) return;
    focusMatchByIdx(span.dataset.idx);
  });
  el.resultDetail.addEventListener('mouseover', (e) => {
    const row = e.target.closest('tr[data-idx]');
    if (!row) return;
    highlightSpanByIdx(row.dataset.idx, true);
  });
  el.resultDetail.addEventListener('mouseout', (e) => {
    const row = e.target.closest('tr[data-idx]');
    if (!row) return;
    highlightSpanByIdx(row.dataset.idx, false);
  });

  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      state.mode = 'match';
      actionMatch();
    }
  });

  // Anima cada vez que o conteúdo do resultado muda.
  new MutationObserver(() => animateIn(el.resultCard)).observe(el.resultCard, { childList: true });
  new MutationObserver(() => animateIn(el.resultDetail)).observe(el.resultDetail, { childList: true });
  new MutationObserver(() => animateIn(el.explanation)).observe(el.explanation, { childList: true });
}

function animateIn(node) {
  if (!node) return;
  node.classList.remove('entering');
  void node.offsetWidth;
  node.classList.add('entering');
}

function syncFromInputs() {
  state.pattern = el.regexInput.value;
  state.text = el.textInput.value;
  const checked = Array.from(el.flagsContainer.querySelectorAll('input:checked')).map((c) => c.value);
  state.flags = checked.join('');
  state.replacement = el.replaceInput.value;
}

function loadExample(ex) {
  el.regexInput.value = ex.regex;
  el.textInput.value = ex.texto;
  state.pattern = ex.regex;
  state.text = ex.texto;
  state.flags = ex.flags || '';
  state.execCursor = 0;
  state.mode = 'match';
  Array.from(el.flagsContainer.querySelectorAll('input')).forEach((c) => {
    c.checked = state.flags.includes(c.value);
  });

  // Flash visual: pisca regex e textarea para mostrar que foram preenchidos.
  flashElement(el.regexInput);
  flashElement(el.textInput);

  updateAnatomyAndValidation();
  runLivePreview();
}

function flashElement(node) {
  node.classList.remove('flash');
  void node.offsetWidth;
  node.classList.add('flash');
}

function insertIntoRegex({ insert, selectInner }) {
  const inp = el.regexInput;
  const start = inp.selectionStart ?? inp.value.length;
  const end = inp.selectionEnd ?? inp.value.length;
  const before = inp.value.slice(0, start);
  const after = inp.value.slice(end);
  inp.value = before + insert + after;
  inp.focus();

  let caret = start + insert.length;
  if (selectInner) {
    // Para "(...)" ou "[a-z]" seleciona o conteúdo interno para edição rápida.
    const innerStart = start + 1;
    const innerEnd = start + insert.length - 1;
    inp.setSelectionRange(innerStart, innerEnd);
  } else {
    inp.setSelectionRange(caret, caret);
  }
  state.pattern = inp.value;
  state.execCursor = 0;
  updateAnatomyAndValidation();
  scheduleLivePreview();
}

function updateAnatomyAndValidation() {
  const { regex, error } = buildRegex(state.pattern, state.flags);
  if (error) {
    el.regexError.textContent = error;
    el.regexInput.classList.add('invalid');
    el.compiledRegex.textContent = '';
    setActionsEnabled(false);
  } else {
    el.regexError.textContent = '';
    el.regexInput.classList.remove('invalid');
    el.compiledRegex.textContent = regex ? regex.toString() : '';
    setActionsEnabled(!!regex);
  }

  if (state.pattern) {
    const tokens = tokenize(state.pattern);
    const explained = explainTokens(tokens);
    el.anatomy.innerHTML = renderAnatomy(explained);
  } else {
    el.anatomy.innerHTML = '<p class="empty">Digite um padrão acima para ver cada pedaço explicado aqui.</p>';
  }
}

function setActionsEnabled(on) {
  [el.btnTest, el.btnExec, el.btnExecNext, el.btnMatch, el.btnReplace, el.btnSplit].forEach((b) => {
    b.disabled = !on;
  });
}

function scheduleLivePreview() {
  clearTimeout(livePreviewTimer);
  livePreviewTimer = setTimeout(runLivePreview, 180);
}

function runLivePreview() {
  // Re-executa a ação ativa, mas apenas quando faz sentido (modo live).
  if (state.mode === 'exec' || state.mode === 'split') {
    runActionForMode();
    return;
  }
  if (state.mode === 'replace') {
    runActionForMode();
    return;
  }
  if (state.mode === 'test') {
    runActionForMode();
    return;
  }
  // Default: match() ao vivo.
  state.mode = 'match';
  actionMatch();
}

function runActionForMode() {
  switch (state.mode) {
    case 'test': return actionTest();
    case 'exec': return actionExec(false);
    case 'replace': return actionReplace();
    case 'split': return actionSplit();
    case 'match':
    default: return actionMatch();
  }
}

function ensureTextOrWarn() {
  if (!state.text) {
    el.resultCard.innerHTML = '<p class="empty">Cole um texto na caixa “O texto onde procurar” para começar.</p>';
    el.resultDetail.innerHTML = '';
    el.explanation.innerHTML = '';
    setCounter(null);
    return false;
  }
  return true;
}

function getRegexOrAbort() {
  const { regex } = buildRegex(state.pattern, state.flags);
  return regex;
}

function setCounter(count, labelOverride) {
  if (count === null) {
    el.matchCounter.hidden = true;
    return;
  }
  const prev = el.counterNum.textContent;
  el.matchCounter.hidden = false;
  el.counterNum.textContent = String(count);
  el.counterLabel.textContent = labelOverride || (count === 1 ? 'trecho' : 'trechos');
  el.matchCounter.classList.toggle('zero', count === 0);
  if (prev !== String(count)) {
    el.matchCounter.classList.remove('pop');
    // Force reflow to restart the animation.
    void el.matchCounter.offsetWidth;
    el.matchCounter.classList.add('pop');
  }
}

function actionTest() {
  if (!ensureTextOrWarn()) return;
  const regex = getRegexOrAbort();
  if (!regex) return;
  const { ok } = runTest(regex, state.text);
  el.resultCard.innerHTML =
    `<div class="badge ${ok ? 'badge-true' : 'badge-false'}">${ok ? 'Sim, encontrei' : 'Não encontrei'}</div>` +
    `<p class="lead">${ok
      ? 'Existe pelo menos uma parte do texto que combina com o padrão.'
      : 'Nenhum trecho do texto combina com esse padrão.'}</p>`;
  el.resultDetail.innerHTML = '';
  el.explanation.innerHTML = `<p>Essa é a forma mais simples: responde só <em>sim</em> ou <em>não</em>, sem mostrar onde. Para ver os trechos, use <strong>Encontrar todos</strong>.</p>`;
  setCounter(null);
}

function actionExec(advance) {
  if (!ensureTextOrWarn()) return;
  const regex = getRegexOrAbort();
  if (!regex) return;
  if (!advance) state.execCursor = 0;
  const { match, nextCursor, reset } = runExec(regex, state.text, state.execCursor);

  if (!match) {
    if (reset) {
      state.execCursor = 0;
      el.resultCard.innerHTML = '<p class="empty">Chegamos ao fim do texto. Clique de novo em “Um por um” para começar do início.</p>';
    } else {
      el.resultCard.innerHTML = '<p class="empty">Nenhum trecho do texto combinou com esse padrão. Experimente outro exemplo ou ajuste a regex.</p>';
    }
    el.resultDetail.innerHTML = '';
    el.explanation.innerHTML = '';
    el.btnExecNext.hidden = true;
    setCounter(0);
    return;
  }

  state.execCursor = nextCursor;
  el.resultCard.innerHTML = renderExecText(state.text, match, nextCursor);
  el.resultDetail.innerHTML = renderMatchTable([match]) +
    `<p class="meta">posição no texto: ${match.index} · próxima busca a partir de: ${nextCursor}</p>`;
  el.btnExecNext.hidden = false;
  setCounter(1, 'atual');

  const tokens = tokenize(state.pattern);
  el.explanation.innerHTML = `<p>${escapeHtml(explainMatch(match, tokens))}</p>` +
    `<p class="hint">A barrinha que pisca mostra onde a próxima busca vai começar. Clique em <strong>Próximo</strong>.</p>`;
}

function renderExecText(text, match, cursorPos) {
  const before = text.slice(0, match.index);
  const matched = match.match;
  const matchEnd = match.index + matched.length;
  const between = text.slice(matchEnd, cursorPos);
  const after = text.slice(cursorPos);
  return escapeHtml(before)
    + `<span class="match match-0" data-idx="0" title="Match atual">${escapeHtml(matched)}</span>`
    + escapeHtml(between)
    + '<span class="exec-cursor" title="próxima busca começa daqui"></span>'
    + escapeHtml(after);
}

function actionMatch() {
  if (!ensureTextOrWarn()) return;
  const regex = getRegexOrAbort();
  if (!regex) return;
  const { matches } = runMatchAll(regex, state.text);
  el.resultCard.innerHTML = highlightMatches(state.text, matches);
  el.resultDetail.innerHTML = renderMatchTable(matches);
  setCounter(matches.length);

  const tokens = tokenize(state.pattern);
  if (matches.length === 0) {
    el.explanation.innerHTML = '<p class="empty">Nada foi encontrado. Tente ativar a flag <strong>i</strong> (ignora caixa) ou ajustar o padrão.</p>';
  } else {
    const palavra = matches.length === 1 ? 'trecho' : 'trechos';
    el.explanation.innerHTML =
      `<p>Foram encontrados <strong>${matches.length}</strong> ${palavra}. Cada cor no texto representa uma ocorrência diferente — passe o mouse para sincronizar com a tabela.</p>` +
      `<p>${escapeHtml(explainMatch(matches[0], tokens))}</p>`;
  }
}

function actionReplace() {
  if (!ensureTextOrWarn()) return;
  const regex = getRegexOrAbort();
  if (!regex) return;
  el.replaceWrapper.hidden = false;
  const { result, matches, error } = runReplace(regex, state.text, state.replacement);
  if (error) {
    el.resultCard.innerHTML = `<p class="error">${escapeHtml(error)}</p>`;
    el.resultDetail.innerHTML = '';
    setCounter(null);
    return;
  }
  el.resultCard.innerHTML =
    `<h4 class="result-heading">Antes (com os trechos achados)</h4>${highlightMatches(state.text, matches)}` +
    `<h4 class="result-heading">Depois da troca</h4><div class="result-text">${escapeHtml(result)}</div>`;
  el.resultDetail.innerHTML = renderMatchTable(matches);
  setCounter(matches.length, matches.length === 1 ? 'troca' : 'trocas');
  el.explanation.innerHTML =
    `<p>Cada trecho encontrado foi trocado por <code>${escapeHtml(state.replacement)}</code>. ` +
    `Você pode usar <code>$1</code>, <code>$2</code> etc. para reaproveitar os grupos capturados, e <code>$&amp;</code> para o trecho inteiro.</p>`;
}

function actionSplit() {
  if (!ensureTextOrWarn()) return;
  const regex = getRegexOrAbort();
  if (!regex) return;
  const { parts } = runSplit(regex, state.text);
  el.resultCard.innerHTML = renderSplitParts(parts);
  el.resultDetail.innerHTML = '';
  setCounter(parts.length, parts.length === 1 ? 'pedaço' : 'pedaços');
  el.explanation.innerHTML =
    `<p>O texto foi cortado em <strong>${parts.length}</strong> ${parts.length === 1 ? 'pedaço' : 'pedaços'}. ` +
    `Tudo que combinou com a regex foi usado como “tesoura” e descartado entre os pedaços.</p>`;
}

function highlightRowByIdx(idx, on) {
  const row = el.resultDetail.querySelector(`tr[data-idx="${idx}"]`);
  if (row) row.classList.toggle('hover', on);
}

function highlightSpanByIdx(idx, on) {
  const span = el.resultCard.querySelector(`.match[data-idx="${idx}"]`);
  if (span) span.classList.toggle('hover', on);
}

function focusMatchByIdx(idx) {
  const allSpans = el.resultCard.querySelectorAll('.match');
  const allRows = el.resultDetail.querySelectorAll('tr[data-idx]');
  allSpans.forEach((s) => s.classList.remove('focus'));
  allRows.forEach((r) => r.classList.remove('focus'));
  const span = el.resultCard.querySelector(`.match[data-idx="${idx}"]`);
  const row = el.resultDetail.querySelector(`tr[data-idx="${idx}"]`);
  if (span) span.classList.add('focus');
  if (row) {
    row.classList.add('focus');
    row.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}
