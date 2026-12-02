# Capturando uma referência

Objetivo: um conjunto numerado de quadros PNG exatamente do que clonar, a um fps conhecido, começando um pouco antes do movimento iniciar, além de toda verdade-base que a fonte puder entregar (animações declaradas, posições rastreadas). A mesma captura, rodada depois no clone, é a verificação.

## Site ao vivo

```powershell
node <skill>/scripts/capture.ts --url https://example.com --out .reanimate/<nome>/ref `
  --viewport 1440x900 --selector "section.hero" --trigger load --duration 3000 `
  --track "section.hero h1, section.hero p, section.hero .cta"
```

Encontre o seletor primeiro: `node <skill>/scripts/capture.ts --no-video --selector body` gera `inspect.json` com cada nó sob o alvo, seu `rect` e estilos. Ou abra a página com o subagente `browser` ou MCP `chrome-devtools` do Antigravity e leia a árvore de acessibilidade. Prefira seletores por `role` ou classes estáveis; classes geradas (`css-1x2y3z`) mudam entre loads em alguns sites.

Gatilhos:

| Movimento inicia quando… | `--trigger` | Notas |
|---|---|---|
| a página carrega | `load` | a janela começa na navegação; nada mais necessário |
| a seção entra no viewport | `scroll` | começa logo abaixo da dobra e rola a seção em `--scroll-ms` com `--scroll-steps` passos; mesmos valores no clone |
| hover sobre um elemento | `hover` | adicione `--target "<seletor>"`; `--wait-before` grava alguns quadros em repouso antes |
| cursor sai do elemento | `leave` | passa o mouse sobre `--target` e sai |
| cursor move por um caminho | `move` | `--target "<seletor>" --path "0.2,0.5;0.8,0.5"` (coordenadas 0..1 dentro do target) |
| drag de ponteiro / arquivo | `drag` / `drop` | `--from "0.2,0.5" --to "0.8,0.5"`, ou `--drop-file <caminho>` |
| clique em um elemento | `click` | adicione `--target "<seletor>"` |
| já em loop ou precisa de JS | `none` | adicione `--wait-before 500` ou `--pre-js "<código>"` |

Saídas em `--out`:

| Arquivo | O que traz |
|---|---|
| `video.webm`, `frames/NNNN.png`, `frames.json` | gravação na taxa `--fps` (padrão 25; use 50 para micro-interações < 300 ms) |
| `inspect.json` | animações CSS/WAAPI declaradas (`duration`, `delay`, `easing`, `keyframes`), estilos, fontes, libs detectadas (`gsap`, `framer-motion`, `three`, `lottie`…) |
| `track.json` | por quadro: `scrollY` e `x, y, w, h, opacity, transform` de cada seletor em `--track` |
| `gl/`, `gl-track.json`, `three/` (`--gl`) | shaders, programas, draw calls, passes, texturas, grafos de cena e canais animados; `node <skill>/scripts/gl.ts summary <out>` lê tudo. Veja `references/webgl.md`. |

## Canvas, WebGL, WebGPU, 3D

Adicione `--clock virtual --gl` (e `--assets` quando a cena carregar arquivos) na captura de qualquer coisa desenhada em canvas, depois leia `gl/summary.md` com `read_file`. O trace entrega fontes dos shaders, constantes e valores animados. Veja `references/webgl.md`.

## Vídeo ou gif

```powershell
node <skill>/scripts/frames.ts --in ref.mp4 --probe
node <skill>/scripts/frames.ts --in ref.mp4 --out .reanimate/<nome>/ref/frames --fps 25 --start 0:12 --end 0:15.5 --crop 320,180,1280,720
node <skill>/scripts/sheet.ts filmstrip --frames .reanimate/<nome>/ref/frames --out .reanimate/<nome>/ref/sheets
```

## Lottie / Rive / export de protótipo

- **Lottie (`.json`, `.lottie`)**: camadas, keyframes e handles bezier já estão no arquivo. Leia com `read_file`; os "quadros" são `fr` (fps) e `ip`/`op`.
- **Rive (`.riv`)** ou **Figma / Principle**: se rodar no navegador, capture pela URL; caso contrário, grave ou exporte um vídeo e use `frames.ts`.
