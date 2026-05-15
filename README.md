# RegexTutor

Aplicação web 100% frontend que ensina Expressões Regulares (Regex) de forma
interativa e lúdica, pensada para apresentar a iniciantes e crianças.

**Em produção:** https://regextutor404.vercel.app/

---

## Prompt usado para gerar o projeto

> preciso criar um aplicação web frontend que mostra o passo a passo como
> funciona o Regex, preciso de campos de inputs que o usuário possa aprender
> com isso de forma lúdica, não precisa ter backend, quero demostrar a partir
> da entrada do usuário como funciona os matchs, os grupos, todas as funções
> do Regex.
>
> Estruture esse pedido para que seja possível criar um sistema a partir
> disso, liste de forma detalhada como funcionará cada coisa.

A partir desse pedido inicial, o projeto foi sendo refinado em iterações
sucessivas (linguagem amigável para leigos, tema claro, várias animações,
carrossel colorido de lições, responsividade) — todas implementadas com
Claude Code.

---

## O que tem na aplicação

### Carrossel de lições
Oito lições progressivas, cada uma com paleta de cor própria (rosa, azul,
roxo, verde, laranja, turquesa, magenta, âmbar):

| # | Símbolo | Conceito |
|---|---------|----------|
| 1 | `bolo` | O que é uma regex |
| 2 | `\d` | A cartinha do número |
| 3 | `+` | Repetir várias vezes |
| 4 | `\w` | A cartinha das letras |
| 5 | `[aeiou]` | A listinha de opções |
| 6 | `\b` | As bordas das palavras |
| 7 | `( )` | As caixinhas que lembram (grupos) |
| 8 | `(?= )` | Espiando à frente (lookahead) |

Cada card tem analogia em linguagem de criança, pontos-chave, preview do
exemplo com matches já destacados e botão "Experimentar" que carrega o
exemplo no editor.

Navegação por **setas**, **pontinhos**, **teclado** (← →) e **arrastar**
(swipe no celular).

### Editor interativo

- **Entrada da regex** com validação em tempo real e mensagem de erro
  amigável em português quando inválida.
- **Flags** clicáveis (`g`, `i`, `m`, `s`, `u`, `y`) com explicação de cada
  uma em PT-BR.
- **Texto de teste** em textarea.
- **Paleta de blocos** clicáveis (`\d`, `\w`, `\s`, `\b`, `.`, `+`, `*`,
  `?`, `(...)`, `[a-z]`, `^`, `$`) que insere no cursor do input.
- **Preview ao vivo** dos matches enquanto você digita (debounce 180 ms).

### Operações regex demonstradas

| Ação | Função JS | O que mostra |
|------|-----------|--------------|
| Encontrar todos | `String.matchAll` | Todos os matches destacados em cores, tabela com índice e grupos |
| Existe algum? | `RegExp.test` | Badge "Sim, encontrei" / "Não encontrei" |
| Um por um | `RegExp.exec` | Match atual destacado + cursor piscante na posição da próxima busca |
| Substituir | `String.replace` | Texto antes e depois, com suporte a `$1`, `$&`, `` $` ``, `$'` |
| Dividir | `String.split` | Array de pedaços como cards visuais |

### Anatomia da regex

Painel lateral que decompõe a regex em tokens coloridos por tipo (classes,
âncoras, quantificadores, grupos, lookaheads, classes de caracteres,
alternância) com explicação em português de cada token.

### Experiência

- Tema **light** com várias animações suaves (entrada em cascata, hover-lift,
  pop-in, marcador de cursor piscando, contador com pop, faixa rainbow no
  topo, animações encadeadas ao ativar uma lição do carrossel)
- **Responsivo** de 320 px a 1400 px+ com breakpoints específicos para
  tablet (760 px), mobile (540 px) e mobile estreito (380 px)
- Respeita `prefers-reduced-motion: reduce`
- **Sem emojis**, interface minimalista
- **Sem backend** — tudo roda no navegador, sem servidor, sem analytics, sem
  cookies

---

## Tecnologia

- HTML5 semântico
- CSS3 (Custom Properties, Grid, Flexbox, animações com keyframes, color-mix)
- JavaScript ES Modules (sem build, sem bundler, sem framework)
- Deploy estático na Vercel com `vercel.json` configurando cache, MIME types
  e headers de segurança

---

## Estrutura

```
.
├── index.html
├── css/
│   └── style.css
├── js/
│   ├── app.js            # orquestração da UI
│   ├── regex-engine.js   # wrappers de test/exec/match/replace/split
│   ├── tokenizer.js      # parser de tokens da regex
│   ├── explainer.js      # tradução de tokens para PT-BR
│   ├── visualizer.js     # destaque de matches + tabela + anatomia
│   ├── examples.js       # exemplos rápidos do editor
│   └── licoes.js         # 8 lições do carrossel + paletas de cor
└── vercel.json           # config de deploy
```

---

## Rodar localmente

Como o projeto usa ES Modules nativos (`<script type="module">`), é preciso
servir os arquivos via HTTP (não `file://`).

```bash
git clone git@github.com:Weversson/RegexTutor.git
cd RegexTutor
python3 -m http.server 8000
```

Depois abra http://localhost:8000 no navegador.

Qualquer servidor estático funciona — `npx serve`, `php -S`, etc.

---

## Licença

Sinta-se à vontade para usar como referência didática.
