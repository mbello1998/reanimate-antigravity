# CLAUDE.md — reanimate-antigravity

> Adaptado para **Antigravity** por **SKL Developers** (`mbello1998`). Skill original por Niaz Morshed (`NiazMorshed2007/reanimate`).

## Visão geral

`reanimate-antigravity` é uma Agent Skill compatível com o Antigravity para engenharia reversa de animações web, vídeo, GIF, Lottie e WebGL/WebGPU/3D quadro a quadro, com verificação automática do clone contra a referência.

## Estrutura

- `skills/reanimate/` — Pacote canônico da skill:
  - `SKILL.md` — Instruções principais no Antigravity (`read_file` para folhas PNG, `run_command` com `node`/`bun`, setup multiplataforma).
  - `references/` — Guias em pt-BR (`capture.md`, `analysis.md`, `implementation.md`, `verify.md`, `webgl.md`).
  - `scripts/` — Ferramentas TypeScript sem build (`capture.ts`, `compare.ts`, `easing.ts`, `frames.ts`, `gl.ts`, `sheet.ts`, `lib.ts`) + setup (`setup.mjs`, `setup.ps1`, `setup.sh`) + testes (`scripts.test.mjs`).
  - `scripts/inpage/` — Relógio virtual (`clock.js`) e tracer WebGL/WebGPU/Canvas2D (`gl-hooks.js`).
- `site/` — Site showcase estático Next.js 16 do repositório original.

## Notas de adaptação Antigravity (2026-12-01)

- **Runtime multiplataforma**: scripts rodam nativamente em **Node.js 22.18+** (testado no Node 24) ou **Bun 1.1+** no Windows, macOS e Linux.
- **Correção `ffmpeg` no Windows**: `skills/reanimate/scripts/lib.ts` resolve `ffmpeg.exe` em `win32` e `ffmpeg` em POSIX, com timeout explícito em `spawnSync`.
- **Setup multiplataforma**: `skills/reanimate/scripts/setup.mjs` + `setup.ps1` + `setup.sh`.
- **Ferramentas Antigravity**: `read_file` para inspecionar `.png`, `run_command` para CLI, `browser` / `chrome-devtools` MCP para seletores.
- **Tradução completa pt-BR**: `SKILL.md`, `references/*.md`, `README.md`, `CLAUDE.md` e `AGENTS.md`.

## Comandos

```powershell
# Setup (uma vez)
node skills/reanimate/scripts/setup.mjs

# Testes e lint dos scripts
cd skills/reanimate/scripts
npm.cmd test
npm.cmd run lint

# Ajuda dos scripts
node skills/reanimate/scripts/capture.ts --help
node skills/reanimate/scripts/frames.ts --help
node skills/reanimate/scripts/compare.ts --help
node skills/reanimate/scripts/easing.ts --help
node skills/reanimate/scripts/sheet.ts --help
node skills/reanimate/scripts/gl.ts --help
```
