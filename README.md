<h1 align="center">reanimate-antigravity</h1>

<p align="center"><b>Engenharia reversa de animações que você curte. Construa a sua por cima.</b><br>Skill do <b>Antigravity</b> (adaptada pela <b>SKL Developers</b> a partir de <a href="https://github.com/NiazMorshed2007/reanimate">NiazMorshed2007/reanimate</a>) que funciona a partir de um site ao vivo, gravação de tela, mp4, gif ou arquivo Lottie.</p>

<p align="center">
  <a href="https://github.com/mbello1998/reanimate-antigravity"><img src="https://img.shields.io/badge/Antigravity-skill-171717?style=flat-square" alt="Antigravity skill"></a>
  <a href="https://agentskills.io"><img src="https://img.shields.io/badge/Agent_Skills-compatible-171717?style=flat-square" alt="Agent Skills compatible"></a>
  <a href="#instalação-antigravity"><img src="https://img.shields.io/badge/runs_on-Node_22+_/_Bun-171717?style=flat-square" alt="Roda em Node 22+ ou Bun"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-171717?style=flat-square" alt="Licença MIT"></a>
</p>

<p align="center">
  <a href="https://reanimate.niazmorshed.dev/demo.mp4"><img src=".github/assets/demo.webp" width="760" alt="Demonstração do reanimate"></a>
</p>

Boas ideias começam no site de alguém. Pedir para um agente recriar uma animação só por link ou screenshot gera uma única tentativa que erra o timing e o easing.

O `reanimate-antigravity` grava a referência, reconstrói no seu código, grava o clone da mesma forma e compara os dois quadro a quadro. Cada rodada mostra o que ainda está fora, até os números baterem.

## Instalação (Antigravity)

Clone ou copie `skills/reanimate/` para a pasta de skills do Antigravity:

- **Global (todos os projetos):** `~/.gemini/config/skills/reanimate/`
- **Workspace (projeto específico):** `.agents/skills/reanimate/`

Ou instale via [skills CLI](https://skills.sh):

```sh
npx skills add mbello1998/reanimate-antigravity -g
```

Depois rode o setup multiplataforma uma vez dentro de `skills/reanimate/scripts/`:

```powershell
# Windows (PowerShell)
node setup.mjs
# ou: pwsh setup.ps1
```

```bash
# macOS / Linux
node setup.mjs
# ou: bash setup.sh
```

No Antigravity, diga o que você quer, onde está e para onde vai:

```text
/reanimate a entrada do hero em https://example.com, para components/Hero.tsx
/reanimate esse loader, de 0:03 a 0:05 de ~/Downloads/loader.mov
/reanimate o hover do card nesse gif, idêntico
/reanimate o marquee de logos de https://example.com, com nossas logos e pausa no hover
```

Requer **Node.js 22.18+** (TypeScript nativo, testado no Node 24) ou **Bun 1.1+** no Windows, macOS ou Linux. A primeira execução instala um `ffmpeg` estático na pasta da skill e o Chromium do Playwright (~250 MB no total). Sem chaves de API.

## Como funciona

1. **Gravar.** Filma a referência em navegador headless com viewport e fps fixos: vídeo, quadros numerados, animações CSS/WAAPI e posição dos elementos por quadro. Para canvas/WebGL, rastreia chamadas de GPU em relógio virtual determinístico.
2. **Spec.** Uma linha por elemento por propriedade: início, duração, de → para, easing, stagger.
3. **Construir.** Escreve na stack que o projeto já usa: CSS, Framer Motion, GSAP, three.js.
4. **Verificar.** Filma o clone igual, compara timing, easing e pixels e gera folhas lado a lado inspecionadas com `read_file`.
5. **Repetir.** Corrige a maior diferença e filma de novo (2 a 5 rodadas).

| Você diz | Nível | O que precisa bater |
|---|---|---|
| "clona essa animação" | Move igual (padrão) | gatilho, ordem, stagger, timing (±80 ms), família de easing, distância |
| "idêntico", "pixel-perfect" | Parece igual | tudo acima + fontes, tamanhos, cores, espaçamentos, assets; ≤ 2 % de diff |
| "clona X e adiciona Y" | Seu conteúdo por cima | partes clonadas em um dos níveis acima; adições isoladas |

## Repositório

- [`skills/reanimate/`](skills/reanimate/) — Skill principal para Antigravity (`SKILL.md`, `references/`, `scripts/`).
- [`site/`](site/) — Site showcase original com exemplos ao vivo ([`site/README.md`](site/README.md)).

## Créditos e Licença

- **Adaptação para Antigravity, suporte Windows/Node.js, tradução pt-BR e auditoria:** **SKL Developers** ([mbello1998](https://github.com/mbello1998))
- **Skill original:** [Niaz Morshed](https://github.com/NiazMorshed2007/reanimate)

[MIT](LICENSE). Os exemplos recriam partes de sites públicos apenas como estudo técnico; todas as marcas pertencem aos seus respectivos donos.
