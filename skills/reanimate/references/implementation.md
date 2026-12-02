# Implementando o movimento na stack do usuário

Use o que o projeto já utiliza. Adicionar GSAP a um projeto que anima com CSS, ou Framer Motion a um app Vue, é uma mudança que o usuário não pediu. Ordem de preferência quando nada existe ainda: CSS (keyframes/transitions, scroll-driven animations quando suportado) → Web Animations API → biblioteca de motion do framework (Framer Motion/`motion` no React, `@vueuse/motion` ou GSAP no Vue, transições no Svelte) → GSAP para timelines com muitas dependências.

## Equivalentes de easing

| Referência | CSS | Framer Motion / motion | GSAP |
|---|---|---|---|
| easeOutExpo `cubic-bezier(0.16,1,0.3,1)` | igual | `ease: [0.16, 1, 0.3, 1]` | `"expo.out"` |
| easeOutQuint `cubic-bezier(0.22,1,0.36,1)` | igual | `[0.22, 1, 0.36, 1]` | `"quint.out"` |
| easeOutCubic `cubic-bezier(0.33,1,0.68,1)` | igual | `[0.33, 1, 0.68, 1]` ou `"easeOut"` | `"power2.out"` |
| easeInOutCubic `cubic-bezier(0.65,0,0.35,1)` | igual | `[0.65, 0, 0.35, 1]` | `"power2.inOut"` |
| material standard `cubic-bezier(0.4,0,0.2,1)` | igual | `[0.4, 0, 0.2, 1]` | `"power1.inOut"` ≈ |
| easeOutBack `cubic-bezier(0.34,1.56,0.64,1)` | igual | `[0.34, 1.56, 0.64, 1]` | `"back.out(1.7)"` |
| spring, overshoot ~10 %, acomoda em ~600 ms | curva `linear(...)` amostrada, ou WAAPI | `type: "spring", stiffness: 300, damping: 20` (menor damping → mais overshoot; menor stiffness → mais lento) | `"elastic.out(1, 0.5)"` ou plugin de física |
| linear | `linear` | `"linear"` | `"none"` |

Ajuste de mola pelas medições: overshoot ≈ `exp(−π ζ / sqrt(1 − ζ²))` onde `ζ = damping / (2·sqrt(stiffness·mass))`. 10 % de overshoot → ζ ≈ 0.59; 5 % → 0.69; 20 % → 0.46. Tempo de acomodação ≈ `4 / (ζ·ω)` com `ω = sqrt(stiffness/mass)`. Comece com `mass: 1`, escolha ζ pelo overshoot, depois stiffness pelo tempo de acomodação e valide com `easing.ts`.

## Padrões

**Fade-up stagger (CSS)**
```css
.item { opacity: 0; transform: translateY(32px); animation: up 700ms cubic-bezier(.16,1,.3,1) forwards; animation-delay: calc(var(--i) * 90ms + 200ms); }
@keyframes up { to { opacity: 1; transform: none; } }
```
Defina `--i` por filho (`style="--i: 2"`), ou regras `:nth-child`. Mantenha `forwards` para segurar o estado final.

**Framer Motion stagger**
```tsx
const parent = { hidden: {}, show: { transition: { staggerChildren: 0.09, delayChildren: 0.2 } } };
const child = { hidden: { opacity: 0, y: 32 }, show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] } } };
<motion.ul variants={parent} initial="hidden" animate="show">{items.map(i => <motion.li key={i} variants={child} />)}</motion.ul>
```

**Gatilho ao entrar no viewport**: Framer `whileInView` + `viewport={{ once: true, amount: 0.25 }}`; JS puro `IntersectionObserver` com `threshold` igual à fração visível quando a referência inicia (leia `track.json`: o `y` do elemento na primeira amostra em movimento dividido pela altura do viewport). CSS scroll-driven: `animation-timeline: view(); animation-range: entry 0% entry 40%` onde suportado.

**Ligado ao scroll**: CSS `animation-timeline: scroll()` com `animation-range`, GSAP ScrollTrigger `scrub: true`, ou Framer `useScroll` + `useTransform([0, 600], [0, -120])`. O mapeamento é px de scroll → valor; pegue os dois extremos do track.

**Revelação de texto por linha/palavra**: divida em spans com wrapper `overflow: hidden` por linha, anime `translateY(110%) → 0`. Mantenha texto acessível intacto (`aria-label` no container, `aria-hidden` nos spans).

**Hover lift**: `transition: transform 220ms cubic-bezier(.2,.8,.2,1), box-shadow 220ms` no card; anime `transform`, não `top`. A saída costuma usar o mesmo timing; confira os quadros de hover-out da referência.

**Marquee**: duplique o conteúdo uma vez, `animation: scroll Ns linear infinite` de `translateX(0)` até `translateX(-50%)`. `N` é o período medido. Pause no hover apenas se a referência pausar.

**Clip/mask reveal**: `clip-path: inset(0 100% 0 0)` → `inset(0 0 0 0)`, ou `mask-image` com posição de gradiente animada.

**Loops e idle**: `animation-iteration-count: infinite; animation-direction: alternate` para pulsos; meça um período pela curva de atividade.

**Canvas, WebGL, 3D**: reconstrua pelo trace, não pelos pixels (`references/webgl.md › Construindo`). Use a mesma engine e versão, configurações de renderer e atributos de contexto, porte os shaders com seus uniforms fixos, mapeie o estado de blend para o material e dirija cada uniform animado com o timing e easing mostrados pelo canal. Lag por quadro `x += (target − x) · k` fica independente de framerate como `x += (target − x) · (1 − (1 − k) ** (dt / 16.67))`.

## Detalhes que definem o resultado

- `transform-origin`: scale-ins crescem a partir da âncora (menu do canto do botão, modal do centro). Leia `nodes › transform-origin` em `inspect.json` se não for o padrão.
- `will-change: transform` ou `translateZ(0)` em elementos que a referência composita, para evitar engasgos no vídeo de comparação.
- Wrappers `overflow: hidden` definem se o elemento deslizante é recortado ou visível fora da caixa; copie-os.
- Ordem dos transforms: `translate() scale()` ≠ `scale() translate()`. Use propriedades individuais (`translate`, `scale`, `rotate`) quando a stack permitir.
- Fill mode e estado inicial: renderize o estado pré-movimento no CSS (`opacity: 0` etc.) para o primeiro quadro já bater; evite flash do estado final antes do JS rodar.
- `prefers-reduced-motion`: envolva movimento não essencial em `@media (prefers-reduced-motion: no-preference)` ou `useReducedMotion()` do Framer; se a referência ignorar, adicione mesmo assim (salvo pedido contrário) e avise.
- Fontes (`pixel-faithful`): carregue a mesma família e pesos listados em `inspect.json › fonts` antes de capturar o clone (`document.fonts.ready`), senão todo quadro diverge.
