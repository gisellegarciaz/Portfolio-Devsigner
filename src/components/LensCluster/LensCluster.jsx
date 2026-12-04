import { useEffect, useRef, useState } from 'react';
import './LensCluster.css';

/*
  Cluster de palavras + lupa, tudo em um único SVG (viewBox "0 -40 1040 840", mais largo
  que alto: no desktop ele ocupa ~65% da largura do hero).
  - Camada de baixo: as 3 palavras visíveis.
  - A lupa é um grupo desenhado em torno de (0, 0) e movido com translate(x, y).
  - Dentro do vidro (recortado em círculo) está uma segunda camada com as MESMAS coordenadas
    do cluster: as 3 visíveis + as escondidas, ampliadas 1.15× em torno do centro da lente. Para isso o grupo
    de conteúdo recebe scale(1.15) translate(-x, -y) a cada movimento.
  Mover a lupa só atualiza dois atributos `transform`, sem re-render do React.
*/

const MAG = 1.15;
const START = { x: 620, y: 256 }; // posição inicial: revela "prototyping"
// Limites iniciais da lupa (unidades do SVG). Depois são recalculados a partir do hero,
// para a lupa poder ir até a borda direita da tela e até o topo/fundo do hero (e passar um pouco).
const LIMITS = { minX: 60, maxX: 960, minY: 90, maxY: 740 };
const RING = 167; // raio externo do aro da lupa

// Palavras escondidas (x, baseline) e o trecho de código que a lupa mostra perto de cada uma.
const HIDDEN = [
  { key: 'branding', x: 20, y: -5, size: 70, code: '--brand-color', guess: { x: 140, y: -25 } },
  { key: 'figma', x: 820, y: 20, size: 76, code: 'auto layout: hug', guess: { x: 905, y: -2 } },
  { key: 'key visuals', x: 480, y: 110, size: 76, code: '// art direction', guess: { x: 655, y: 88 } },
  { key: 'react', x: 880, y: 220, size: 76, code: 'useState()', guess: { x: 965, y: 198 } },
  { key: 'research', x: 30, y: 280, size: 76, code: 'const insights = []', guess: { x: 145, y: 258 } },
  { key: 'prototyping', x: 470, y: 280, size: 76, code: '<span class="ui">', guess: { x: 630, y: 258 } },
  { key: 'backend', x: 30, y: 490, size: 76, code: 'GET /api/tasks', guess: { x: 145, y: 468 } },
  { key: 'salesforce', x: 610, y: 490, size: 76, code: 'SOQL: SELECT Id FROM Lead', guess: { x: 775, y: 468 } },
  { key: 'accessibility', x: 670, y: 600, size: 76, code: 'aria-live="polite"', guess: { x: 835, y: 578 } },
  { key: 'design systems', x: 20, y: 770, size: 76, code: 'tokens.color.accent', guess: { x: 235, y: 748 } },
  { key: 'user testing', x: 20, y: 860, size: 70, code: 'n = 5 users', guess: { x: 175, y: 840 } },
  { key: 'adobe suite', x: 640, y: 860, size: 70, code: 'ps · ai · ae · id', guess: { x: 800, y: 840 } },
];

function VisibleWords() {
  return (
    <>
      <text className="lc-ux" x="20" y="175">
        UX/UI
      </text>
      <text className="lc-front" x="330" y="395">
        frontend
      </text>
      <text className="lc-graphic" x="40" y="600">
        graphic
      </text>
      <text className="lc-motion" x="600" y="780">
        motion
      </text>
    </>
  );
}

export default function LensCluster() {
  const svgRef = useRef(null);
  const lensRef = useRef(null);
  const contentRef = useRef(null);
  const hiddenRefs = useRef([]);
  const [active, setActive] = useState(0);
  const [moved, setMoved] = useState(false);

  useEffect(() => {
    const svg = svgRef.current;
    const lens = lensRef.current;
    const content = contentRef.current;
    if (!svg || !lens || !content) return undefined;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let x = START.x;
    let y = START.y;
    let vx = 0;
    let vy = 0;
    let tx = x;
    let ty = y;
    let grabX = 0;
    let grabY = 0;
    let dragging = false;
    let hasMoved = false;
    let raf = 0;
    let current = 0;
    let centers = HIDDEN.map((w) => w.guess);
    const limits = { ...LIMITS };

    // Converte a caixa do hero (pixels da tela) para unidades do SVG e tira o raio do aro
    const measureBounds = () => {
      const m = svg.getScreenCTM();
      const hero = svg.closest('section');
      if (!m || !hero || !m.a) return;
      const r = hero.getBoundingClientRect();
      // a lupa pode passar até metade do aro para fora: parece deslizar para fora da tela
      const reach = RING * 0.5;
      limits.maxX = Math.max(LIMITS.maxX, (r.right - m.e) / m.a - reach);
      limits.minY = Math.min(LIMITS.minY, (r.top - m.f) / m.d + reach);
      limits.maxY = Math.max(LIMITS.maxY, (r.bottom - m.f) / m.d - reach);
    };

    // Centro de cada palavra escondida, medido de verdade quando as fontes carregam
    const measure = () => {
      centers = HIDDEN.map((w, i) => {
        const el = hiddenRefs.current[i];
        try {
          const b = el.getBBox();
          if (b.width > 0) return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
        } catch (_) {
          /* sem layout ainda */
        }
        return w.guess;
      });
    };

    const nearestHidden = () => {
      let best = 0;
      let bestD = Infinity;
      centers.forEach((c, i) => {
        const d = (0.4 * (x - c.x)) ** 2 + (y - c.y) ** 2;
        if (d < bestD) {
          bestD = d;
          best = i;
        }
      });
      return best;
    };

    const apply = () => {
      lens.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)})`);
      content.setAttribute('transform', `scale(${MAG}) translate(${(-x).toFixed(2)} ${(-y).toFixed(2)})`);
      const next = nearestHidden();
      if (next !== current) {
        current = next;
        setActive(next);
      }
    };

    const clamp = () => {
      if (x < limits.minX) { x = limits.minX; vx = Math.abs(vx) * 0.45; }
      if (x > limits.maxX) { x = limits.maxX; vx = -Math.abs(vx) * 0.45; }
      if (y < limits.minY) { y = limits.minY; vy = Math.abs(vy) * 0.45; }
      if (y > limits.maxY) { y = limits.maxY; vy = -Math.abs(vy) * 0.45; }
    };

    const markMoved = () => {
      if (hasMoved) return;
      hasMoved = true;
      setMoved(true);
    };

    // Coordenadas do ponteiro no sistema do SVG (funciona em qualquer tamanho de tela)
    const point = svg.createSVGPoint();
    const toSvg = (e) => {
      const m = svg.getScreenCTM();
      if (!m) return { x: 0, y: 0 };
      point.x = e.clientX;
      point.y = e.clientY;
      const p = point.matrixTransform(m.inverse());
      return { x: p.x, y: p.y };
    };

    const tick = () => {
      if (dragging) {
        const nx = x + (tx - x) * 0.4;
        const ny = y + (ty - y) * 0.4;
        vx = nx - x;
        vy = ny - y;
        x = nx;
        y = ny;
      } else {
        x += vx;
        y += vy;
        const k = reduce ? 0 : 0.92;
        vx *= k;
        vy *= k;
      }
      clamp();
      apply();
      if (dragging || Math.abs(vx) > 0.05 || Math.abs(vy) > 0.05) raf = requestAnimationFrame(tick);
      else raf = 0;
    };
    const start = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const onPointerDown = (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      e.preventDefault();
      try { lens.setPointerCapture(e.pointerId); } catch (_) { /* segue sem captura */ }
      const p = toSvg(e);
      grabX = x - p.x;
      grabY = y - p.y;
      tx = x;
      ty = y;
      vx = 0;
      vy = 0;
      dragging = true;
      lens.classList.add('is-dragging');
      markMoved();
      start();
    };
    const onPointerMove = (e) => {
      if (!dragging) return;
      const p = toSvg(e);
      tx = p.x + grabX;
      ty = p.y + grabY;
    };
    const onPointerEnd = () => {
      if (!dragging) return;
      dragging = false;
      lens.classList.remove('is-dragging');
    };
    // Em telas de toque, impede a página de rolar enquanto o dedo está na lupa
    const onTouchStart = (e) => {
      if (e.cancelable) e.preventDefault();
    };
    const onKeyDown = (e) => {
      const step = e.shiftKey ? 60 : 24;
      const delta = {
        ArrowLeft: [-step, 0],
        ArrowRight: [step, 0],
        ArrowUp: [0, -step],
        ArrowDown: [0, step],
      }[e.key];
      if (!delta) return;
      e.preventDefault();
      markMoved();
      vx = 0;
      vy = 0;
      x += delta[0];
      y += delta[1];
      clamp();
      apply();
    };

    lens.addEventListener('pointerdown', onPointerDown);
    lens.addEventListener('pointermove', onPointerMove);
    lens.addEventListener('pointerup', onPointerEnd);
    lens.addEventListener('pointercancel', onPointerEnd);
    lens.addEventListener('lostpointercapture', onPointerEnd);
    lens.addEventListener('touchstart', onTouchStart, { passive: false });
    lens.addEventListener('keydown', onKeyDown);

    measure();
    measureBounds();
    apply();
    const onResize = () => {
      measureBounds();
      clamp();
      apply();
    };
    window.addEventListener('resize', onResize);
    let disposed = false;
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (disposed) return;
        measure();
        measureBounds();
        apply();
      });
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      lens.removeEventListener('pointerdown', onPointerDown);
      lens.removeEventListener('pointermove', onPointerMove);
      lens.removeEventListener('pointerup', onPointerEnd);
      lens.removeEventListener('pointercancel', onPointerEnd);
      lens.removeEventListener('lostpointercapture', onPointerEnd);
      lens.removeEventListener('touchstart', onTouchStart);
      lens.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  return (
    <div className="lc-wrap">
      <svg
        ref={svgRef}
        className="lc"
        viewBox="0 -40 1040 840"
        role="group"
        aria-label={`Habilidades: UX/UI, frontend, graphic e motion. Use a lupa para revelar ${HIDDEN.map((w) => w.key).join(', ')}.`}
      >
        <defs>
          <clipPath id="lc-clip">
            <circle r="133" />
          </clipPath>
          <pattern id="lc-px" width="16" height="16" patternUnits="userSpaceOnUse">
            <path d="M16 0H0V16" fill="none" stroke="#85CED1" strokeOpacity=".28" strokeWidth="1" />
          </pattern>
          <filter id="lc-b2" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2" />
          </filter>
          <filter id="lc-b5" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="5" />
          </filter>
          <filter id="lc-shadow" x="-30%" y="-30%" width="170%" height="170%">
            <feDropShadow dx="12" dy="22" stdDeviation="16" floodColor="#000" floodOpacity=".55" />
          </filter>
          <linearGradient id="lc-metal" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#7A7C88" />
            <stop offset=".22" stopColor="#2A2A31" />
            <stop offset=".55" stopColor="#101014" />
            <stop offset=".85" stopColor="#34353C" />
            <stop offset="1" stopColor="#5E606C" />
          </linearGradient>
          <radialGradient id="lc-glass" cx=".5" cy=".5" r=".5">
            <stop offset="0" stopColor="#241A52" />
            <stop offset=".75" stopColor="#150F34" />
            <stop offset="1" stopColor="#07050F" />
          </radialGradient>
          <radialGradient id="lc-vig" cx=".5" cy=".5" r=".5">
            <stop offset=".6" stopColor="#000" stopOpacity="0" />
            <stop offset="1" stopColor="#000" stopOpacity=".6" />
          </radialGradient>
          <radialGradient id="lc-gloss" cx=".3" cy=".25" r=".6">
            <stop offset="0" stopColor="#fff" stopOpacity=".5" />
            <stop offset=".5" stopColor="#fff" stopOpacity=".08" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="lc-rgb" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#FF2D55" />
            <stop offset=".5" stopColor="#2DFF9A" />
            <stop offset="1" stopColor="#2D7BFF" />
          </linearGradient>
          <linearGradient id="lc-hbody" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0F0F13" />
            <stop offset=".3" stopColor="#4F505B" />
            <stop offset=".5" stopColor="#9A9CAB" />
            <stop offset=".7" stopColor="#3C3D46" />
            <stop offset="1" stopColor="#0C0C10" />
          </linearGradient>
          <linearGradient id="lc-hcollar" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3B3C44" />
            <stop offset=".35" stopColor="#D5D6E0" />
            <stop offset=".5" stopColor="#FFFFFF" />
            <stop offset=".7" stopColor="#8A8C98" />
            <stop offset="1" stopColor="#2A2A30" />
          </linearGradient>
          <radialGradient id="lc-knob" cx=".35" cy=".3" r=".8">
            <stop offset="0" stopColor="#FFFFFF" />
            <stop offset=".5" stopColor="#CFD0DC" />
            <stop offset="1" stopColor="#7D7F8C" />
          </radialGradient>
        </defs>

        {/* Camada de baixo: só as 3 palavras visíveis */}
        <VisibleWords />

        {/* Dica "arraste a lupa" com seta tracejada apontando para o cabo */}
        <g className={`lc-hint${moved ? ' is-hidden' : ''}`} aria-hidden="true" transform="translate(340 50)">
          <path d="M478 540C470 517 490 497 500 478" fill="none" stroke="var(--accent)" strokeWidth="2" strokeDasharray="5 6" strokeLinecap="round" />
          <path d="M490 488L501 471L511 489" fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <text x="440" y="570">arraste a lupa</text>
        </g>

        {/* A lupa */}
        <g
          ref={lensRef}
          className="lc-lens"
          tabIndex={0}
          role="img"
          aria-label="Lupa. Arraste, ou use as setas do teclado, para mover sobre as palavras."
          transform={`translate(${START.x} ${START.y})`}
        >
          {/* Moldura: cabo a 45° e aro de metal, com sombra projetada */}
          <g filter="url(#lc-shadow)">
            <g transform="rotate(45)">
              <path d="M170 -17L300 -21L300 21L170 17Z" fill="url(#lc-hbody)" />
              <circle cx="306" cy="0" r="22" fill="url(#lc-knob)" />
              <rect x="158" y="-24" width="34" height="48" rx="8" fill="url(#lc-hcollar)" />
            </g>
            <circle r="150" fill="none" stroke="url(#lc-metal)" strokeWidth="34" />
          </g>
          {/* Brilhos no arco superior esquerdo: um fino e um borrado */}
          <path d="M-152 -55A162 162 0 0 1 -55 -152" fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M-145 -39A150 150 0 0 1 -39 -145" fill="none" stroke="#fff" strokeOpacity=".45" strokeWidth="9" strokeLinecap="round" filter="url(#lc-b5)" />
          <circle r="134" fill="none" stroke="#000" strokeOpacity=".7" strokeWidth="5" />

          {/* Vidro */}
          <circle r="133" fill="url(#lc-glass)" />
          <g clipPath="url(#lc-clip)" aria-hidden="true">
            <rect x="-140" y="-145" width="280" height="290" fill="url(#lc-px)" />
            <line x1="-106" y1="-145" x2="-106" y2="145" stroke="#BB2649" strokeWidth="1" />
            <line x1="-140" y1="31" x2="140" y2="31" stroke="#BB2649" strokeWidth="1" />

            {/* As 6 linhas, mesmas coordenadas do cluster, ampliadas em torno do centro da lente */}
            <g ref={contentRef}>
              <VisibleWords />
              {HIDDEN.map((w, i) => (
                <g key={w.key} style={{ fontSize: w.size }}>
                  <text className="lc-hidden lc-fringe lc-fringe--r" x={w.x - 3} y={w.y}>
                    {w.key}
                  </text>
                  <text className="lc-hidden lc-fringe lc-fringe--b" x={w.x + 3} y={w.y}>
                    {w.key}
                  </text>
                  <text
                    className="lc-hidden"
                    x={w.x}
                    y={w.y}
                    ref={(el) => {
                      hiddenRefs.current[i] = el;
                    }}
                  >
                    {w.key}
                  </text>
                </g>
              ))}
            </g>

            {/* Retângulo de seleção, alças de canto e etiqueta de tamanho (50%) */}
            <g opacity=".5">
              <rect x="-106" y="-49" width="212" height="80" fill="none" stroke="#85CED1" strokeWidth="1.5" strokeDasharray="6 4" />
              <rect x="-110" y="-53" width="8" height="8" fill="#F0EEE9" stroke="#85CED1" />
              <rect x="102" y="-53" width="8" height="8" fill="#F0EEE9" stroke="#85CED1" />
              <rect x="-110" y="27" width="8" height="8" fill="#F0EEE9" stroke="#85CED1" />
              <rect x="102" y="27" width="8" height="8" fill="#F0EEE9" stroke="#85CED1" />
              <rect x="-40" y="93" width="80" height="16" rx="8" fill="#85CED1" />
              <text className="lc-tag" x="0" y="105" textAnchor="middle">
                212 × 80
              </text>
            </g>

            {/* Trecho de código: muda conforme a palavra escondida mais próxima */}
            <text className="lc-code" x="0" y="-85" textAnchor="middle">
              {HIDDEN[active].code}
            </text>

            {/* Vinheta, aro RGB borrado, dois arcos RGB e reflexos */}
            <circle r="133" fill="url(#lc-vig)" />
            <circle r="126" fill="none" stroke="url(#lc-rgb)" strokeWidth="9" opacity=".4" filter="url(#lc-b2)" />
            <path d="M113 41A120 120 0 0 1 21 118" fill="none" stroke="url(#lc-rgb)" strokeWidth="10" strokeLinecap="round" opacity=".6" filter="url(#lc-b2)" style={{ mixBlendMode: 'screen' }} />
            <path d="M-110 -37A120 120 0 0 1 -60 -93" fill="none" stroke="url(#lc-rgb)" strokeWidth="7" strokeLinecap="round" opacity=".45" filter="url(#lc-b2)" style={{ mixBlendMode: 'screen' }} />
            <ellipse cx="-58" cy="-63" rx="88" ry="46" transform="rotate(-35 -58 -63)" fill="url(#lc-gloss)" />
            <ellipse cx="-72" cy="-71" rx="16" ry="6" transform="rotate(-35 -72 -71)" fill="#fff" fillOpacity=".85" filter="url(#lc-b2)" />
          </g>

          {/* Anel de foco (aparece só no foco por teclado) */}
          <circle className="lc-focus" r="176" fill="none" strokeWidth="2" />
        </g>
      </svg>

      {/* As palavras escondidas também existem como texto para leitores de tela */}
      <p className="visually-hidden">Também: {HIDDEN.map((w) => w.key).join(', ')}.</p>
    </div>
  );
}
