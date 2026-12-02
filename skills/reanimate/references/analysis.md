# Lendo quadros e escrevendo a spec de movimento

A spec transforma "eu assisti" em linhas verificáveis. Escreva antes de codar; atualize quando a verificação ensinar algo; é a primeira coisa a mostrar ao usuário quando ele perguntar "está igual?".

## Template de `spec.md`

```markdown
# spec de movimento: <nome>

Alvo: <url + seletor | arquivo + intervalo>   Viewport: 1440x900   Fps: 25
Destino: <caminho/Componente.tsx> (<stack: React + Framer Motion | CSS | GSAP …>)
Fidelidade: motion-faithful | pixel-faithful | mixed (adições: …)
Captura de referência: .reanimate/<nome>/ref  (comando: …)

## Estrutura (estática)
| elemento | role / seletor (ref → clone) | caixa em repouso (x,y,w,h) | notas (overflow, z-index, origin, clip) |

## Linha do tempo (t=0 é o gatilho)
| # | elemento | propriedade | de → para | início ms | duração ms | easing | stagger / repeat | fonte |
| 1 | h1 | opacity | 0 → 1 | 200 | 700 | cubic-bezier(.16,1,.3,1) | – | inspect.json |
| 2 | h1 | translateY | 40px → 0 | 200 | 700 | mesmo | – | inspect.json |
| 2b | canvas card | three:Card.rotation.x | 0 → 0.26 rad | 30 | 630 | ease-in-out (lag 0.004/ms) | segue ponteiro | gl-track.json + easing.ts --channel |
| 3 | p | opacity, translateY | 0→1, 30px→0 | 400 | 700 | mesmo | +200 ms após h1 | track.json + easing.ts |
| 4 | .cta | opacity, translateY | 0→1, 24px→0 | 600 | 600 | mesmo | +200 ms | quadros #15–#30 |

Gatilho: load | entra no viewport (threshold ~25 %) | hover | click | ligado ao scroll (0–600px) | loop a cada N ms
Duração total: <ms>   Última mudança visível: <ms>

## Fatos de estilo necessários para o movimento (e tudo, se pixel-faithful)
fontes, tamanhos, cores, raios, sombras, espaçamentos, assets (com URLs ou onde foram copiados)

## Adições (apenas mixed)
o que é novo, onde mora, como fica isolado da região comparada ou por que não afeta o timing
```

## De onde vêm os números

1. **`inspect.json › animations`** (sites com CSS/WAAPI): `timing.delay`, `timing.duration`, `easing` por keyframe, `iterations`, `direction`. Transições aparecem como `CSSTransition` com `transitionProperty`. Copie-os.
2. **`track.json` + `easing.ts`** (sites, qualquer tecnologia): por elemento e propriedade, imprime delay, duração visível, overshoot e o easing nomeado de melhor ajuste com sua duração ajustada. Rode para cada elemento e propriedade móvel (`translateY`, `opacity`, `scale`, `x`, `w`…). Overshoot > 2 % indica mola (spring) ou `back` easing; anote a porcentagem de overshoot e o tempo de acomodação.
3. **`gl-track.json` + `easing.ts --channel`** (canvas, WebGL, 3D, capturado com `--gl`): uniforms e valores do grafo de cena (câmera, transforms de objetos, uniforms de material) por quadro renderizado. `gl.ts summary` lista os animados por tipo (`clock`, `transition`, `there-and-back`, `oscillation`, `steps`) com suas janelas de mudança, e os uniforms fixos são constantes para copiar como estão. Veja `references/webgl.md`.
4. **Quadros** (vídeos, gifs e canvas sem trace): para cada elemento encontre o primeiro quadro que muda e o último; `início = primeiro/fps`, `duração = (último − primeiro + 1)/fps`. Julgue o easing pelo ponto médio: se percorreu mais da metade da distância em 1/3 da duração é ease-out; menos de 1/4, ease-in; simétrico, ease-in-out; passos constantes, linear. Passou da posição final e voltou: back/spring. `compare.ts` imprime uma curva de atividade por conjunto mostrando essas formas em barras.
5. **Staggers**: intervalo entre os quadros iniciais de elementos irmãos. Anote se é constante (+80 ms cada), crescente (ease no stagger) ou por caractere/palavra (revelação de texto).

## Padrões comuns

| Padrão | Quadros característicos | Números típicos |
|---|---|---|
| fade-up stagger | irmãos sobem 16–48 px enquanto aparecem, cada um um pouco depois | 500–800 ms, ease-out-expo/quint, stagger 60–150 ms |
| text reveal (linhas, palavras, letras) | partes surgem em ordem, geralmente recortadas pela linha (`overflow: hidden`) | 600–1000 ms, stagger 20–50 ms |
| clip/mask reveal | conteúdo se revela por uma borda, sem fade | 800–1200 ms, ease-in-out, `clip-path: inset()` |
| scale-in (modal, menu, card) | cresce de 0.9–0.96 com fade, `transform-origin` na âncora | 150–250 ms, ease-out |
| hover lift | card sobe 2–8 px, sombra cresce | 150–300 ms, ease-out; saída usa tempo igual ou menor |
| marquee | `translateX` contínuo de uma linha duplicada | linear, período 10–40 s, loop; meça o período |
| ligado ao scroll | muda só durante o scroll, para quando você para | ligado a faixas de `scrollY`; leia `scrollY` vs valor em `track.json` |
| seção fixa (pinned) | elemento fica fixo enquanto a página rola | `y` no track fica constante numa faixa de scroll |
| parallax | camadas movem em frações diferentes do delta de scroll | razões como 0.2 / 0.5 / 1 |
| contador / typewriter | números ou caracteres mudam por quadro | duração + easing no valor |
| spring (mola) | passa do ponto (overshoot) e acomoda, às vezes duas vezes | stiffness/damping; veja `references/implementation.md` |
| loader / skeleton pulse | opacidade ou posição de gradiente oscila | período 1–2 s, ease-in-out, `infinite alternate` |
| transição de página | view antiga sai, nova entra, muitas vezes com elemento compartilhado | 300–600 ms, saída menor que entrada |
| shader clock | canvas que nunca para; canal `clock` como `u_time` | taxa (+1000/s = ms, +1/s = segundos) e shader que usa |
| uniform tween | canal `transition` em um uniform (`u_hover`, `u_progress`) | duração e easing como qualquer tween |
| pointer lag (WebGL) | valor perseguindo o ponteiro, mais lento em movimentos longos | taxa `k` por quadro/ms; `x += (target − x)·k` |
| modelo com keyframes (glTF) | `AnimationMixer` em `gl.ts summary` | nome do clip, duração, loop, timeScale |

## Como ler uma folha (sheet)

- Leia linha por linha usando os timestamps. Anote, por elemento, o quadro em que começa a mover e o quadro em que para. Faça para todo elemento, não só o maior.
- Compare quadros consecutivos: salto grande no início e pequeno depois = ease-out; pequeno depois grande = ease-in.
- Procure detalhes sutis: backdrop que aparece, sombra que cresce, `letter-spacing` que aperta, blur que limpa, borda que surge, ícone que gira. Tudo faz parte do movimento.
- Anote o que **não** move. Um clone que anima algo que a referência mantém parado também falha.
