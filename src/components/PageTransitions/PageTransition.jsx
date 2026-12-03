import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
} from 'react'

/**
 * PageTransition — traço grosso que desenha por cima da tela, a página troca
 * por baixo e o traço se desfaz. SVG + stroke-dasharray + requestAnimationFrame,
 * sem biblioteca de animação.
 *
 * As cores vêm do seu global styles (CSS custom properties), lidas na hora
 * de cada transição — então trocar dark/light mode já muda a cor do traço.
 */

// Variáveis do seu global styles que entram no sorteio de cor.
// Troque pelos nomes que existirem no projeto novo (ou passe via prop `colors`).
const DEFAULT_COLOR_VARS = ['--color-primary', '--color-accent', '--color-ocean']
// Só usadas se nenhuma das variáveis acima existir no :root.
const FALLBACK_COLORS = ['#5B3FD9', '#FF4FD8', '#2F6BFF']

const VB_W = 1316
const VB_H = 664
const MAX_STROKE = 540
const MIN_STROKE = 2

// Onda em S que vai de baixo pra cima e de cima pra baixo, passando da tela
// (-330 / +330) pra o traço cobrir tudo quando engrossa.
const WAVE_PATH = (() => {
  const segments = 6
  const startX = -140
  const step = (VB_W + 280) / segments
  const top = -330
  const bottom = VB_H + 330
  let d = `M${startX} ${bottom}`
  for (let i = 0; i < segments; i++) {
    const x0 = startX + i * step
    const x1 = x0 + step
    const xm = (x0 + x1) / 2
    const y0 = i % 2 === 0 ? bottom : top
    const y1 = i % 2 === 0 ? top : bottom
    d += ` C${xm} ${y0} ${xm} ${y1} ${x1} ${y1}`
  }
  return d
})()

const easeInOutCubic = (t) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2

const animate = (duration, onFrame) =>
  new Promise((resolve) => {
    let t0 = null
    const tick = (now) => {
      if (t0 === null) t0 = now
      const t = Math.min(1, (now - t0) / duration)
      onFrame(easeInOutCubic(t))
      if (t < 1) requestAnimationFrame(tick)
      else resolve()
    }
    requestAnimationFrame(tick)
  })

const nextFrames = (n) =>
  new Promise((resolve) => {
    const step = () => (n-- <= 0 ? resolve() : requestAnimationFrame(step))
    step()
  })

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

const PageTransitionContext = createContext(null)

export function usePageTransition() {
  const ctx = useContext(PageTransitionContext)
  if (!ctx) {
    throw new Error('usePageTransition precisa estar dentro de <PageTransitionProvider>')
  }
  return ctx
}

/**
 * Props:
 *  - colors:   lista de variáveis CSS ('--color-accent') ou cores ('#ff4fd8')
 *  - duration: ms de cada metade da transição (cobrir / revelar). Padrão 900
 *  - intro:    se true, o site abre coberto e o traço se desfaz
 */
export function PageTransitionProvider({
  children,
  colors = DEFAULT_COLOR_VARS,
  duration = 900,
  intro = true,
}) {
  const overlayRef = useRef(null)
  const pathRef = useRef(null)
  const busyRef = useRef(false)
  const lastColorRef = useRef(-1)
  const introStartedRef = useRef(false)
  const colorsRef = useRef(colors)
  colorsRef.current = colors

  const resolveColor = useCallback((value) => {
    if (!value) return null
    if (value.startsWith('--')) {
      const v = getComputedStyle(document.documentElement).getPropertyValue(value).trim()
      return v || null
    }
    return value
  }, [])

  // Sorteia uma cor da paleta sem repetir a anterior.
  const pickColor = useCallback(() => {
    const palette = colorsRef.current.map(resolveColor).filter(Boolean)
    const list = palette.length ? palette : FALLBACK_COLORS
    let i = Math.floor(Math.random() * list.length)
    if (list.length > 1 && i === lastColorRef.current) {
      i = (i + 1 + Math.floor(Math.random() * (list.length - 1))) % list.length
    }
    lastColorRef.current = i
    return list[i]
  }, [resolveColor])

  // start/end: trecho visível do traço (0 a 1); width: espessura em unidades do viewBox.
  const draw = useCallback((start, end, width) => {
    const path = pathRef.current
    if (!path) return
    path.style.strokeDasharray = `${Math.max(0, end - start)} 2`
    path.style.strokeDashoffset = String(-start)
    path.style.strokeWidth = String(width)
  }, [])

  const hide = useCallback(() => {
    if (overlayRef.current) overlayRef.current.style.display = 'none'
    draw(0, 0, MIN_STROKE)
  }, [draw])

  const cover = useCallback(
    (color) => {
      overlayRef.current.style.display = 'block'
      pathRef.current.style.stroke = color
      draw(0, 0, MIN_STROKE)
      return animate(duration, (p) =>
        draw(0, p, MIN_STROKE + (MAX_STROKE - MIN_STROKE) * p)
      )
    },
    [draw, duration]
  )

  const reveal = useCallback(() => {
    overlayRef.current.style.display = 'block'
    return animate(duration, (p) =>
      draw(p, 1, MAX_STROKE - (MAX_STROKE - MIN_STROKE) * p)
    ).then(hide)
  }, [draw, duration, hide])

  /**
   * transitionTo(action, { color })
   * Cobre a tela, roda `action` (navegar, rolar até a seção, trocar de tema...)
   * e depois revela. `color` pode ser '--color-accent' ou '#ff4fd8'; sem ela, sorteia.
   */
  const transitionTo = useCallback(
    async (action, { color } = {}) => {
      if (busyRef.current) return
      if (prefersReducedMotion()) {
        await action?.()
        return
      }
      busyRef.current = true
      try {
        await cover(resolveColor(color) ?? pickColor())
        await action?.()
        await nextFrames(6) // dá tempo da página nova pintar por baixo
        await reveal()
      } catch (err) {
        hide()
        throw err
      } finally {
        busyRef.current = false
      }
    },
    [cover, reveal, hide, resolveColor, pickColor]
  )

  // Abertura do site: nasce coberto e o traço se desfaz.
  useLayoutEffect(() => {
    if (!intro || prefersReducedMotion()) {
      hide()
      return
    }
    pathRef.current.style.stroke = pickColor()
    draw(0, 1, MAX_STROKE)
    if (introStartedRef.current) return // StrictMode roda o efeito 2x em dev
    introStartedRef.current = true

    let opened = false
    const open = () => {
      if (opened) return
      opened = true
      setTimeout(reveal, 250)
    }
    if (document.readyState === 'complete') open()
    else {
      window.addEventListener('load', open, { once: true })
      setTimeout(open, 2500)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const value = useMemo(() => ({ transitionTo }), [transitionTo])

  return (
    <PageTransitionContext.Provider value={value}>
      {children}
      <div
        ref={overlayRef}
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 9999,
          pointerEvents: 'none',
          display: intro ? 'block' : 'none',
        }}
      >
        <svg
          viewBox={`0 0 ${VB_W} ${VB_H}`}
          preserveAspectRatio="none"
          focusable="false"
          style={{ width: '100%', height: '100%', display: 'block' }}
        >
          <path
            ref={pathRef}
            d={WAVE_PATH}
            pathLength="1"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </PageTransitionContext.Provider>
  )
}
