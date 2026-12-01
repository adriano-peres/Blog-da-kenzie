# Blog da Kenzie

Redesign completo do Blog da Kenzie: um blog de tecnologia com identidade visual da Kenzie Academy Brasil, tema claro/escuro, layout responsivo, acessibilidade WCAG 2.1 AA e testes automatizados.

![Preview do Blog da Kenzie no desktop](docs/preview-desktop.png)

<p align="center">
  <img src="docs/preview-mobile.png" alt="Preview do Blog da Kenzie no mobile" width="320">
</p>

## Sobre o projeto

O ponto de partida era um único `index.html` de 124 linhas, sem CSS, com HTML inválido (título dentro de parágrafo, navegação fora do `body`, links sem `href`), imagens quebradas e layout que não funcionava no celular.

Esta versão reconstrói a página do zero mantendo o conteúdo original: os quatro artigos, os autores e o formulário de newsletter.

## O que foi feito

### Design
- Identidade visual baseada na marca: navy `#001E32`, azul elétrico `#0000FF` e tipografia Montserrat / Open Sans / JetBrains Mono.
- Hero com título em gradiente, cartão de código com syntax highlight em HTML/CSS puro e chips das tecnologias.
- Card de destaque e grid editorial de artigos com capas vetoriais (SVG) criadas para o projeto.
- Newsletter em painel escuro com detalhes tipográficos, footer estruturado e botão flutuante de voltar ao topo.
- Tema claro e escuro com detecção da preferência do sistema e persistência em `localStorage`.

### Código
- HTML semântico (`header`, `nav`, `main`, `section`, `article`, `footer`) e válido segundo `html-validate`.
- CSS organizado em design tokens, componentes e breakpoints — sem frameworks.
- JavaScript sem dependências: tema, menu mobile com foco e Escape, validação da newsletter e estado de rolagem.
- Meta tags de SEO, Open Graph, Twitter Card, favicons e dados estruturados JSON-LD.
- Fontes auto-hospedadas (nenhuma requisição a CDNs de terceiros).
- Imagens locais em SVG e PNG, com `alt`, `width`/`height`, `loading="lazy"` e `decoding="async"`.

### Acessibilidade
- Estrutura de landmarks, hierarquia correta de headings e skip link.
- Navegação por teclado com foco visível, menu mobile com `aria-expanded`, fechamento por Escape e retorno de foco.
- Contraste de cores validado automaticamente com axe-core nos temas claro e escuro.
- Respeito a `prefers-reduced-motion`.
- Formulário com label, `aria-describedby`, `aria-invalid` e mensagens com `aria-live`.

### Performance
- Sem bibliotecas de terceiros: apenas HTML, CSS e JS.
- Fontes com `preload`, `font-display: swap` e subsets latinos.
- SVGs leves, CSS único e JS com `defer`.

Resultado do Lighthouse local:

| Categoria | Nota |
| --- | --- |
| Performance | 95 |
| Acessibilidade | 100 |
| Boas práticas | 100 |
| SEO | 100 |

## Estrutura

```
.
├── index.html
├── css/
│   ├── fonts.css          # @font-face das fontes locais
│   └── style.css          # design system, temas e responsividade
├── js/
│   └── main.js            # tema, menu, newsletter e scroll
├── assets/
│   ├── fonts/             # Montserrat, Open Sans e JetBrains Mono
│   └── img/               # logo, capas SVG, favicons e OG image
├── tests/
│   ├── home.spec.js       # conteúdo, imagens, links e metadados
│   ├── interactions.spec.js
│   ├── responsive.spec.js
│   └── a11y.spec.js       # axe-core (WCAG 2.1 AA)
├── docs/                  # previews usados neste README
├── playwright.config.js
└── .htmlvalidate.json
```

## Como rodar

Não há build. Basta servir a pasta com qualquer servidor estático:

```bash
npm start
# http://127.0.0.1:4173
```

Ou:

```bash
python3 -m http.server 4173
```

## Testes

Requisitos: Node.js 18+ e Python 3 (usado pelo servidor do Playwright).

```bash
npm install          # instala Playwright, axe-core e html-validate
npx playwright install chromium
npm test             # valida o HTML e roda todos os testes
```

Scripts disponíveis:

| Comando | O que faz |
| --- | --- |
| `npm test` | Valida o HTML e executa a suíte completa |
| `npm run test:html` | Valida o `index.html` com `html-validate` |
| `npm run test:e2e` | Executa os testes de ponta a ponta |
| `npm run test:ui` | Abre o modo interativo do Playwright |
| `npm run report` | Abre o relatório HTML da última execução |

A suíte cobre 22 cenários em dois projetos (desktop e mobile), totalizando 44 execuções:

- carregamento sem erros de console, requisições quebradas ou imagens sem `alt`;
- estrutura semântica, 4 artigos, links externos seguros e JSON-LD;
- tema claro/escuro, persistência e preferência do sistema;
- menu mobile (abertura, foco, Escape e fechamento por link);
- validação da newsletter com estados de erro e sucesso;
- ausência de rolagem horizontal em 360, 390, 768, 1024, 1280 e 1600 px;
- grids responsivos e troca de navegação no breakpoint;
- axe-core sem violações WCAG 2.1 A/AA nos temas claro, escuro e com o menu aberto.

## Conteúdo e créditos

- Textos, títulos e autoria: [blog da Kenzie Academy Brasil](https://kenzie.com.br/blog/).
- Marca e logotipo: Kenzie Academy Brasil.
- Capas, ilustrações, favicons e imagem Open Graph: criados para este projeto.
- Tempos de leitura são estimativas.
- Projeto educacional, sem vínculo oficial com a Kenzie Academy Brasil.

## Nota sobre links externos

Na revisão de 01/12/2026, o blog da Kenzie (`kenzie.com.br/blog`) estava fora do ar na origem — HTTP 502, erro de DNS na Vercel — e o link de carreiras `kenzie.gupy.io` retornava 404. Os links foram mantidos exatamente como no conteúdo original e no rodapé do site oficial da Kenzie; quando os serviços forem restabelecidos, voltarão a funcionar sem qualquer alteração no código.

O formulário de newsletter é uma demonstração front-end: valida o e-mail no navegador e não envia dados a nenhum servidor.
