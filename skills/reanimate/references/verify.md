# Verificando o clone

Uma rodada é: capturar o clone igual à referência → `compare.ts` → `sheet.ts compare` → `easing.ts --compare-track` para cada elemento rastreado → ler tudo (`read_file`) → corrigir uma causa → próxima rodada. Mantenha a pasta de cada rodada (`clone-1`, `compare-1`, `clone-2`, …) para o relatório mostrar a evolução.

## O que `compare.ts` mostra

`report.md` / `report.json`:

- **offset**: quadro do clone alinhado ao quadro 0 da referência (auto-alinhado nos dez primeiros quadros). Offset grande indica que o clone começou cedo ou tarde; corrija o timing do gatilho ou `--wait-before`, não dependa do alinhamento.
- **mean mismatch** e **worst frames**: fração de pixels que diferem por quadro. `pixel-faithful` lê isso direto. `motion-faithful` lê como tendência: baixo em repouso e com picos apenas onde os dois diferem em estado.
- **motion window**: primeiro/último quadro com mudança visível e o pico, nos dois conjuntos. O **erro de timing** é a diferença em segundos de início, fim, duração e pico — métrica principal de movimento, independente de cores e textos.
- **activity curve**: barras de mudança por quadro. Mesma forma = mesmo easing e stagger; clone com barras concentradas no início contra referência uniforme está usando ease-out forte demais.
- `diff/NNNN.png`: vermelho onde pixels diferem. `sheet.ts compare --diff` coloca referência, clone e diff lado a lado com a diferença por linha.

`easing.ts --compare-track outro.json` imprime `maxAbsDiff` / `meanAbsDiff` da propriedade ao longo do tempo (em px CSS ou opacidade) e o easing de melhor ajuste do clone para comparar com a referência.

## Critérios de aprovação

Motion-faithful (por linha da spec):

- erro de timing de início e fim ≤ 0.08 s (dois quadros a 25 fps); erro de duração ≤ 0.08 s
- easing: mesma família de melhor ajuste (out / in / in-out / linear / spring) e RMSE do melhor ajuste da referência aplicado ao track do clone ≤ 0.05, ou `meanAbsDiff` ≤ 5 % da distância percorrida
- ordem e intervalos de stagger dentro de 0.04 s
- distância percorrida dentro de 10 % da referência proporcional ao tamanho do elemento, mesma direção
- nada move no clone que esteja parado na referência, e vice-versa
- folhas de comparação: mesmo estado visual no mesmo timestamp, permitindo textos/cores diferentes

Pixel-faithful adiciona:

- diferença média ≤ 2 %, nenhum quadro acima de 5 % (use `--threshold 0.02`); em repouso ≤ 0.5 %
- fontes carregadas e idênticas (cheque `inspect.json › fonts` em ambas capturas), cores e tamanhos iguais em `nodes`
- mesmos assets no mesmo tamanho

Mixed: a região clonada passa em um dos critérios acima com `--region` limitado a ela; as adições são mostradas em folha e descritas.

Canvas, WebGL, 3D (capturado com `--clock virtual --gl`, veja `references/webgl.md`):

- `gl.ts compare --ref ref --clone clone-N`: cada canal animado da referência tem um canal do mesmo tipo no clone, início e fim dentro de 0.08 s, erro médio ≤ 5 % da faixa da referência (`--map` quando nomes diferem); atributos do canvas, renderer e estrutura de draw iguais, ou diferença explicada
- taxa do relógio de todo canal `clock` igual (`gl.ts channels`)
- pixels como acima. Se o clone portar o gerador da referência, o random com seed gera as mesmas partículas; se não, julgue com `compare.ts --blur 4` e reporte o número nítido ao lado.

## Lendo falhas → correção usual

| Sintoma | Causa provável | Correção |
|---|---|---|
| tudo deslocado pelo mesmo offset, forma idêntica | latência do gatilho ou delay ausente | adicione/ajuste o delay inicial; cheque `--wait-before` |
| clone mais curto e concentrado no início | easing agressivo demais (expo vs quint), ou duração da janela visível em vez da declarada | use `durationMs` ajustado do `easing.ts` |
| clone termina na hora mas começa tarde | delay longo demais, duração curta demais | ajuste ambos juntos |
| barras uniformes no clone, com pico na referência | linear ou ease-in-out onde a referência é ease-out | troque a família de easing |
| diferença alta em repouso | diferenças de layout/estilo, fonte fallback, recorte diferente | corrija o recorte; em `pixel-faithful` carregue a fonte e ajuste tamanhos |
| referência faz overshoot, clone não | spring vs bezier | use mola (Framer `type: "spring"`, GSAP `back.out`/`elastic`, CSS `linear()`) |
| intervalos de stagger diferentes | matemática do delay por item | `delay = base + index × step`; cheque a origem do índice |
| atividade no clone onde referência está parada | elemento animando sem dever, ou hover acionado pela posição do mouse | tire o mouse, remova a transição sobrando |
| só os últimos quadros diferem | `fill-mode` ou estado final (`forwards` ausente), ou arredondamento | defina `animation-fill-mode: forwards` / `fill: "forwards"` |
| gatilho de scroll: clone começa antes/depois | threshold / rootMargin do IntersectionObserver diferentes | iguale threshold ao ponto de entrada em `track.json` (`y` onde o movimento inicia) |

## Quando parar

- Pare quando toda linha da spec passar nos critérios e as últimas folhas estiverem iguais estado por estado. Informe com os números.
- Pare após 5 rodadas sem progresso em uma linha, ou quando a diferença restante estiver fora do seu controle (licença de fonte, shader/modelo protegido, embed de terceiros, física aproximada). Reporte a linha, os últimos números e o motivo. Nunca relaxe limiares silenciosamente.
- Se a própria referência variar entre capturas (conteúdo aleatório, testes A/B, lazy loading de rede), capture primeiro com `--clock virtual` (mesmo seed): isso remove timing e aleatoriedade.

| Sintoma (canvas) | Causa provável | Correção |
|---|---|---|
| mesmas formas, cores levemente fora | gerenciamento de cor: `outputColorSpace`, espaço de cor da textura, tone mapping, revisão do three.js | copie as configs do renderer de `gl.ts summary`; mesma revisão |
| bordas mais duras ou suaves | `antialias`, pixel ratio, `premultipliedAlpha` | copie os atributos de contexto e pixel ratio |
| movimento bate mas parece mais travado ou suave | cadência de render (referência desenha quadro sim, quadro não) ou lag por quadro em taxa diferente | compare draws por quadro em `gl.ts compare`; iguale cadência e `k` |
| partículas em lugares diferentes, mesma densidade | ordem ou seed aleatória diferente | porte a ordem de chamada do gerador, ou verifique com `--blur` |
| canal ausente no clone | valor fixado no shader, ou nome de uniform diferente | `--map ref=clone`, ou exponha como uniform |

## Bloco de relatório

```markdown
## Verificação (rodada N de M)
| elemento / propriedade | erro de timing (início/fim/dur) | easing (ref → clone) | diff média / pior | resultado |
| h1 translateY+opacity | +0.00 / −0.04 / −0.04 s | easeOutExpo 700 → easeOutExpo 700 | 0.3 % / 1.1 % | passou |
Folhas: .reanimate/<nome>/compare-N/sheets/compare-01.png …
Residuais: <nenhum | linha, números, motivo>
```
