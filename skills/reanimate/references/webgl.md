# Canvas, WebGL e 3D

Um canvas só mostra pixels, mas tudo que os gerou passou por chamadas de API: shaders, uniforms, draw calls, texturas e grafo de cena. `capture.ts --gl` grava essas chamadas, e `--clock virtual` torna a gravação repetível quadro a quadro.

## Captura

```powershell
node <skill>/scripts/capture.ts --url https://example.com --out .reanimate/<nome>/ref `
  --viewport 1440x900 --selector ".hero" --trigger move --target ".hero canvas" --path "0.5,0.5;0.2,0.3;0.8,0.7" `
  --duration 3000 --clock virtual --gl --assets
node <skill>/scripts/gl.ts summary .reanimate/<nome>/ref
```

| Flag | O que faz | Quando usar |
|---|---|---|
| `--clock virtual` | Roda a página em relógio avançado pelo capturador (`performance.now`, `Date`, timers, `requestAnimationFrame`, CSS/WAAPI, `<video>`). Duas capturas saem idênticas byte a byte. | Sempre para canvas e WebGL. |
| `--seed N` | Semente para `Math.random` na página e workers (padrão 1 com relógio virtual). | Conteúdo aleatório; use o mesmo seed na referência e no clone. |
| `--gl` | Rastreia WebGL 1/2, WebGPU, canvas 2D e grafos de cena (three.js, Pixi, PlayCanvas, Babylon, OGL), incluindo `OffscreenCanvas` em workers. | Qualquer canvas. |
| `--gl-buffers 16` | Salva buffers de vértices e índices (até 16 MB). | Partículas e nuvens de pontos exatas. |
| `--assets` | Salva modelos (`glb`, `gltf`, `hdr`, `ktx2`, `drc`, `usdz`, `splat`…), arquivos Spline/Rive/Lottie, shaders, texturas e scripts. | Cenas com arquivos externos. |

## Lendo o trace

Abra `gl/summary.md` com `read_file`:

- **Canvases e renderers**: tamanho, tipo de contexto, atributos (`antialias`, `alpha`, `premultipliedAlpha`), configurações do renderer (`outputColorSpace`, `toneMapping`, `toneMappingExposure`), contagem de draws por quadro.
- **`gl/shaders/`**: código-fonte dos shaders em arquivos numerados (`prog01.vert.glsl`, `prog01.frag.glsl`…).
- **`gl/channels.json` / `gl-track.json`**: cada uniform, câmera, objeto ou material animado agrupado por comportamento (`clock`, `transition`, `there-and-back`, `oscillation`, `steps`).
- **`gl/textures/` e `assets/`**: texturas amostradas, modelos e scripts salvos.

Use `node <skill>/scripts/easing.ts --track gl-track.json --channel <chave>` para ajustar o easing e duração de qualquer canal.

## Verificando

```powershell
node <skill>/scripts/compare.ts --ref ref/frames --clone clone-1/frames --out compare-1
node <skill>/scripts/gl.ts compare --ref ref --clone clone-1 --grep "<filtro>"
node <skill>/scripts/easing.ts --track clone-1/gl-track.json --channel u_hover --compare-track ref/gl-track.json
```

## Limites

- `--gpu hardware` usa a GPU real (macOS: Metal; Linux: Vulkan). O padrão (SwiftShader) é mais lento, mas gera os mesmos pixels em qualquer máquina.
- Workers recebem seed e trace, mas seus próprios relógios rodam em tempo real.
- Shaders, modelos e texturas pertencem aos seus autores; leia para entender o efeito e copie apenas quando tiver permissão.
