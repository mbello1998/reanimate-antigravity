---
name: reanimate
description: Clona uma seção, widget, página ou animação de qualquer referência (URL de site ao vivo, gravação de tela, mp4/mov/webm, gif, arquivo Lottie ou export de protótipo) quadro a quadro para o projeto do usuário, depois grava o clone e compara quadro a quadro contra a referência, iterando até timing, easing, sequência e layout baterem. Use sempre que o usuário pedir para clonar, copiar, replicar, recriar, fazer engenharia reversa ou portar um hero, seção, widget, marquee, carrossel, efeito de hover, transição de página, loader, animação de scroll ou interação de um site ou vídeo, inclusive quando quiser adicionar seu próprio conteúdo, cores ou recursos extras por cima, ou apenas parte da referência. Cobre canvas, WebGL, WebGPU e cenas three.js / 3D (shaders, partículas, globos, modelos glTF) além de CSS e JS. Matching pixel a pixel de fontes, cores e espaçamentos só é feito quando solicitado.
---

# reanimate (Antigravity)

Recrie o que o usuário apontar para que se mova exatamente como a referência, prove com comparação quadro a quadro e itere até passar nos critérios. O entregável é código no projeto do usuário mais evidências (números e folhas comparativas lado a lado), nunca "parece bom".

## O que significa "pronto"

Escolha o nível de fidelidade pelas palavras do usuário e declare-o na primeira mensagem; ele define o que será verificado.

| Nível | Quando usar | Deve bater | Pode diferir |
|---|---|---|---|
| **motion-faithful** (padrão) | "clona essa animação", "faz parecer com a deles", "mesmo hero do X mas com nosso texto" | gatilho, sequência e ordem, stagger, timing de cada etapa (±80 ms), família de easing, direção e distância do movimento proporcional ao elemento, proporções do layout | textos, cores, fontes, imagens, detalhes da marca |
| **pixel-faithful** | "idêntico", "pixel-perfect", "os detalhes precisam bater", "1:1" | tudo acima mais fontes, tamanhos, cores, espaçamentos, bordas, sombras, assets; diferença média por quadro ≤ 2 % | nada que o usuário não pediu para mudar |
| **mixed** | "clona X e adiciona Y", "igual ao deles mas com nossos planos" | as partes clonadas em um dos níveis acima | as adições, que você descreve e mostra, mas verifica apenas para garantir que não quebram o movimento clonado |

O usuário pode restringir o alvo a uma seção, widget, página ou trecho de vídeo ("os primeiros 3 segundos", "0:12 até 0:15"). Clone exatamente isso; não puxe o resto da página.

## Fluxo de trabalho

Tudo abaixo fica em `.reanimate/<nome>/` dentro do projeto do usuário (adicione ao `.gitignore`, a menos que o usuário queira commitar as evidências). Mantenha os artefatos de cada rodada; eles são a prova.

### 0. Escopo

Escreva três linhas no topo de `.reanimate/<nome>/spec.md` (via `write_file`) antes de qualquer captura:

- **Alvo**: o que clonar, exatamente como o usuário pediu (URL + seletor / intervalo de tempo / "o toggle do gif").
- **Destino**: onde o código vai e em qual stack (leia `package.json`, componentes existentes e biblioteca de animação já em uso com `read_file`; siga a stack existente em vez de introduzir uma nova).
- **Fidelidade**: `motion-faithful`, `pixel-faithful` ou `mixed`, mais a lista de adições para `mixed`.

Infira o que puder do pedido e do repositório. Só pergunte (via `ask_question` ou texto direto) quando duas leituras levarem a trabalhos diferentes (ex.: "o hero" em uma página com duas seções candidatas). Quando a referência exigir login ou for um link do YouTube/Loom inacessível, peça uma gravação de tela ao usuário e siga com o restante enquanto isso.

### 1. Setup

`<skill>` abaixo é a pasta onde este `SKILL.md` está. Os scripts rodam nativamente com **Node.js 22.18+** (incluindo Node 24) ou **Bun 1.1+** via `run_command`; a primeira execução instala o Chromium do Playwright e um `ffmpeg` estático (cerca de 250 MB).

```powershell
# Windows (PowerShell via run_command)
node <skill>/scripts/setup.mjs
# ou: pwsh <skill>/scripts/setup.ps1
```

```bash
# macOS / Linux
node <skill>/scripts/setup.mjs
# ou: bash <skill>/scripts/setup.sh
```

Todos os scripts rodam com `node <skill>/scripts/<nome>.ts --help` (ou `bun <skill>/scripts/<nome>.ts --help`). São determinísticos e seguem uma regra única: capture a referência e o clone com o **mesmo** viewport, recorte de seletor, gatilho, duração e fps; caso contrário a comparação mede o setup e não o código.

### 2. Capturar a referência

Leia `references/capture.md` com `read_file` para a receita de cada tipo de fonte. Em resumo:

- **Site ao vivo**: `node <skill>/scripts/capture.ts --url … --out ref --selector <seção> --trigger load|scroll|hover|click|none --duration … --track "<elementos>"`. Gera `video.webm`, `frames/`, `inspect.json` (animações declaradas, keyframes, estilos computados, fontes, bibliotecas detectadas) e `track.json` (posição, tamanho, opacidade e transform por quadro). Para CSS/WAAPI, `inspect.json` costuma trazer durações, delays e easings exatos: use-os.
- **Vídeo ou gif**: `node <skill>/scripts/frames.ts --in arquivo --out ref/frames --fps 10..30 --start … --end … --crop …`. Faça `--probe` primeiro e inspecione alguns quadros com `read_file` para achar o recorte do widget.
- **Canvas, WebGL, WebGPU, 3D** (`inspect.json › canvases` mostra um, ou a página usa three.js, Pixi, Babylon, Spline…): adicione `--clock virtual --gl --assets` na captura e leia `gl/summary.md` (`node <skill>/scripts/gl.ts summary <out>`). Traz shaders, uniforms constantes, grafo de cena, render passes, texturas, modelos e canais animados em `gl-track.json`. Leia `references/webgl.md`.
- **Lottie / Rive / export de protótipo**: o arquivo já é a spec; leia-o com `read_file`, não derive pelos pixels.

Depois gere folhas rotuladas e inspecione todas: `node <skill>/scripts/sheet.ts filmstrip --frames ref/frames --out ref/sheets`. Abra cada folha `.png` com `read_file` (no Antigravity, `read_file` renderiza imagens diretamente). Essa é a inspeção quadro a quadro; não pule nem amostre só a primeira folha.

### 3. Escrever a spec de movimento

Preencha `spec.md` usando o template em `references/analysis.md`. Uma linha por elemento por propriedade: gatilho, início, duração, delay ou stagger, de → para, easing, notas. Obtenha os números, em ordem de preferência: animações/keyframes de `inspect.json` → `easing.ts` em `track.json` (ou `gl-track.json --channel` para canvas) → leitura dos quadros (primeiro quadro que muda, último quadro que muda, overshoot ou não). Anote também fatos estáticos dos quais o movimento depende: tamanhos, posições, `z-index`, `overflow`, `transform-origin` e, para `pixel-faithful`, fontes, cores, espaçamentos e assets.

A spec é o contrato entre referência e clone. Cada linha vira uma checagem no passo 5. Se uma linha tiver "?", você ainda não terminou de ler os quadros.

### 4. Construir

Implemente na stack do usuário seguindo `references/implementation.md` (tabelas de easing, matemática de stagger, gatilhos de scroll e hover, `prefers-reduced-motion`). Mantenha a estrutura do DOM próxima à da referência para os seletores rastreados terem equivalentes. Em trabalho `mixed`, separe as adições em componentes/blocos claros e liste-os em `spec.md` sob "Adições".

Dê ao clone um meio de ser capturado igual à referência: uma rota ou página estática que renderize o componente no viewport de referência com o mesmo gatilho. Um servidor local (`capture.ts --url http://localhost:5173/…`) ou arquivo HTML estático funciona.

### 5. Verificar, corrigir, repetir

Capture o clone com o mesmo comando da referência, mudando apenas `--url` e `--out clone-N`, depois rode via `run_command`:

```powershell
node <skill>/scripts/compare.ts --ref ref/frames --clone clone-N/frames --out compare-N
node <skill>/scripts/sheet.ts compare --ref ref/frames --clone clone-N/frames --diff compare-N/diff --out compare-N/sheets --every 2
node <skill>/scripts/easing.ts --track clone-N/track.json --selector "<el>" --prop <translateY|opacity|…> --compare-track ref/track.json
```

Para canvas/WebGL, rode também `node <skill>/scripts/gl.ts compare --ref ref --clone clone-N`.

Leia `references/verify.md` para interpretar o relatório, critérios de aprovação por nível de fidelidade e correções comuns. Inspecione as folhas de comparação com `read_file` em toda rodada; os números mostram que algo está fora, as folhas mostram o quê.

Repita até todas as linhas da spec passarem. Em cada rodada: mude a menor coisa apontada pela evidência, re-capture e re-compare. Espere de 2 a 5 rodadas. Se após 5 rodadas alguma linha ainda falhar, pare e reporte com números e motivo (fonte ausente, shader/modelo protegido, mola física aproximada); nunca baixe o limiar nem remova a linha silenciosamente.

### 6. Relatório final

A resposta final deve se sustentar sozinha:

- Nível de fidelidade, o que foi clonado e o que foi adicionado.
- Onde está o código (arquivos com links clicáveis) e como acionar o movimento.
- Tabela curta da última rodada: erro de timing, diferença média, match de easing por elemento-chave, passou/falhou.
- Caminhos das folhas de comparação finais.
- Desvios residuais, cada um com número e motivo.

## Armadilhas que desperdiçam rodadas

- Viewport ou recorte diferente entre referência e clone: corrija a captura antes de mexer no código.
- Julgar só pelo primeiro e último quadro: o easing mora nos quadros do meio; leia as folhas.
- Fontes: fonte fallback diferente altera pixels de todos os quadros. Em `pixel-faithful`, carregue a mesma fonte (de `inspect.json`) antes de julgar diferença de pixels; em `motion-faithful`, ignore pixels de texto e leia as colunas de timing.
- Referência gravada com página já carregada vs clone capturado frio: use `--wait-before`, ou `--trigger none` com `--pre-js` reiniciando a animação.
- Movimento ligado ao scroll: é função da posição de scroll, não do tempo. Capture ambos com o mesmo `--scroll-steps` e `--scroll-ms`, e compare por `scrollY`, não por segundo.
- Bibliotecas JS (GSAP, molas do Framer Motion): `--playback-rate` não desacelera. Use `track.json` e `easing.ts` (ele detecta overshoot e "spring-like") e ajuste parâmetros da mola pelo overshoot e tempo de acomodação.
- Gravações de tela têm cursor, barra do navegador e ruído de compressão: recorte-os e suba `--pixel-threshold` um pouco (0.15) em vez de caçar ruído.
- Canvas e WebGL capturados no relógio real: quadros caem em GL por software e conteúdo aleatório muda a cada load. Capture ambos os lados com `--clock virtual` e o mesmo `--seed`.
- Reconstruir shader por screenshot: o trace já tem o código-fonte e todas as constantes. Leia `gl/shaders/` e os uniforms fixos antes de escrever GLSL.

---

> Adaptado para **Antigravity** por **SKL Developers** (`mbello1998`). Skill original por Niaz Morshed.
