# CLAUDE.md — reanimate-antigravity

> Adapted for **Antigravity** by **SKL Developers** (`mbello1998`). Original skill by Niaz Morshed (`NiazMorshed2007/reanimate`).

## Overview

`reanimate-antigravity` is an Antigravity-compatible Agent Skill for reverse-engineering web, video, GIF, Lottie, and WebGL/WebGPU/3D animations frame-by-frame and verifying clones against references.

## Structure

- `skills/reanimate/` — Canonical skill package:
  - `SKILL.md` — Main Antigravity skill instructions (`read_file` for PNG sheets, `node`/`bun` CLI scripts, cross-platform setup).
  - `references/` — Workflow guides (`capture.md`, `analysis.md`, `implementation.md`, `verify.md`, `webgl.md`).
  - `scripts/` — Zero-build TypeScript tooling (`capture.ts`, `compare.ts`, `easing.ts`, `frames.ts`, `gl.ts`, `sheet.ts`, `lib.ts`) + cross-platform setup (`setup.mjs`, `setup.ps1`, `setup.sh`).
  - `scripts/inpage/` — Browser-injected virtual clock (`clock.js`) and WebGL/WebGPU/Canvas2D tracer (`gl-hooks.js`).
- `site/` — Upstream Next.js 16 static showcase site (`reanimate.niazmorshed.dev`).

## Antigravity Adaptation Notes (2026-12-01)

- **Cross-platform runtime**: Scripts run natively on **Node.js 22.18+** (tested on Node 24) or **Bun 1.1+**, across Windows, macOS, and Linux.
- **Windows `ffmpeg` fix**: `skills/reanimate/scripts/lib.ts` resolves `ffmpeg.exe` on `win32` and `ffmpeg` on POSIX.
- **Cross-platform setup**: Added `skills/reanimate/scripts/setup.mjs` (npm/bun auto-detect, Playwright Chromium check, `ffmpeg-static` verification) and `setup.ps1`, keeping `setup.sh` as a wrapper.
- **Antigravity tooling**: Replaced Claude-specific `"image viewer"` references in `SKILL.md` and `sheet.ts` with `read_file` (which renders `.png` images directly in Antigravity).

## Commands

```bash
# Setup (once)
node skills/reanimate/scripts/setup.mjs

# Script help
node skills/reanimate/scripts/capture.ts --help
node skills/reanimate/scripts/frames.ts --help
node skills/reanimate/scripts/compare.ts --help
node skills/reanimate/scripts/easing.ts --help
node skills/reanimate/scripts/sheet.ts --help
node skills/reanimate/scripts/gl.ts --help
```
