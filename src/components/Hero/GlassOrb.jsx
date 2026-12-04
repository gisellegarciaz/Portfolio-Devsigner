import { useEffect, useRef } from 'react';

/*
  Esfera de vidro atrás do nome.

  Mouse (desktop): a esfera "amassa". O ponteiro age como outra gota encostando: a borda mais
  próxima afunda, o resto da esfera estufa um pouco (o volume se conserva) e tudo balança como
  gelatina ao soltar, igual a gotas de óleo se tocando na água.
  A forma é um contorno de N pontos com mola em cada um; a cada quadro vira um caminho suave que
  recorta o vidro (clip-path) e desenha a borda e a sombra (SVG).

  Toque (celular): abre um "buraco" de borda iridescente no ponto tocado (máscara via --hx/--hy/--hr).
*/

const N = 72; // pontos do contorno
const FILL = 0.86; // raio da esfera em relação à caixa: a folga deixa espaço para ela estufar

// Caminho fechado e suave (Catmull-Rom -> Bézier) passando pelos pontos
function smoothPath(pts) {
  const n = pts.length;
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += `C${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return `${d}Z`;
}

export default function GlassOrb() {
  const wrapRef = useRef(null);
  const glassRef = useRef(null);
  const shadowRef = useRef(null);
  const rimDarkRef = useRef(null);
  const rimLightRef = useRef(null);
  const svgRefs = useRef([]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const glass = glassRef.current;
    const area = wrap && wrap.parentElement; // a coluna do nome recebe os eventos
    if (!wrap || !glass || !area) return undefined;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const off = new Float32Array(N); // deslocamento de cada ponto (px, + para fora)
    const vel = new Float32Array(N);
    const target = new Float32Array(N);
    const tmp = new Float32Array(N);
    const ang = Array.from({ length: N }, (_, i) => (i / N) * Math.PI * 2);
    const ptr = { x: 0, y: 0, active: false };
    const hole = { hx: 0, hy: 0, tx: 0, ty: 0, r: 0, vr: 0, target: 0 };
    let size = 0;
    let raf = 0;

    const measure = () => {
      size = wrap.offsetWidth;
      svgRefs.current.forEach((svg) => svg && svg.setAttribute('viewBox', `0 0 ${size} ${size}`));
    };

    // Para onde cada ponto do contorno quer ir, dada a posição do mouse
    const computeTarget = () => {
      target.fill(0);
      if (!ptr.active) return;
      const C = size / 2;
      const R = C * FILL;
      const dx = ptr.x - C;
      const dy = ptr.y - C;
      const d = Math.hypot(dx, dy);
      const gap = R * 0.16; // "raio" da gota invisível do mouse
      const depth = Math.min(R * 0.5, Math.max(0, R - (d - gap)));
      if (depth <= 0) return;
      const phi = Math.atan2(dy, dx);
      const sigma = 0.38 + 0.55 * (depth / R); // quanto mais fundo, mais larga a área amassada
      let sum = 0;
      for (let i = 0; i < N; i++) {
        let da = ang[i] - phi;
        da = Math.atan2(Math.sin(da), Math.cos(da));
        const w = Math.exp(-(da * da) / (2 * sigma * sigma));
        target[i] = -depth * w;
        sum += depth * w;
      }
      // conserva o volume: o que afundou estufa um pouco no resto do contorno
      const bulge = (sum / N) * 0.9;
      for (let i = 0; i < N; i++) target[i] += bulge * (1 + target[i] / depth);
    };

    const draw = () => {
      const C = size / 2;
      const R = C * FILL;
      const pts = new Array(N);
      for (let i = 0; i < N; i++) {
        const r = Math.min(C, R + off[i]);
        pts[i] = [C + Math.cos(ang[i]) * r, C + Math.sin(ang[i]) * r];
      }
      const d = smoothPath(pts);
      glass.style.clipPath = `path('${d}')`;
      if (shadowRef.current) shadowRef.current.setAttribute('d', d);
      if (rimDarkRef.current) rimDarkRef.current.setAttribute('d', d);
      if (rimLightRef.current) rimLightRef.current.setAttribute('d', d);

      wrap.style.setProperty('--hx', `${hole.hx.toFixed(1)}px`);
      wrap.style.setProperty('--hy', `${hole.hy.toFixed(1)}px`);
      wrap.style.setProperty('--hr', `${Math.max(0, hole.r).toFixed(1)}px`);
    };

    const tick = () => {
      computeTarget();
      let moving = false;
      for (let i = 0; i < N; i++) {
        if (reduce) {
          off[i] = target[i];
          continue;
        }
        // mola por ponto, pouco amortecida: balança como gelatina
        vel[i] += (target[i] - off[i]) * 0.1;
        vel[i] *= 0.78;
        off[i] += vel[i];
        if (Math.abs(vel[i]) > 0.03 || Math.abs(target[i] - off[i]) > 0.1) moving = true;
      }
      // tensão superficial: cada ponto puxa os vizinhos, deixa a curva lisa
      for (let i = 0; i < N; i++) tmp[i] = (off[(i - 1 + N) % N] + off[(i + 1) % N]) / 2;
      for (let i = 0; i < N; i++) off[i] += (tmp[i] - off[i]) * 0.25;

      // buraco (toque)
      if (reduce) hole.r = hole.target;
      else {
        hole.vr += (hole.target - hole.r) * 0.09;
        hole.vr *= 0.8;
        hole.r += hole.vr;
      }
      hole.hx += (hole.tx - hole.hx) * 0.18;
      hole.hy += (hole.ty - hole.hy) * 0.18;
      if (Math.abs(hole.target - hole.r) > 0.2 || Math.abs(hole.vr) > 0.05) moving = true;

      draw();
      raf = moving || ptr.active ? requestAnimationFrame(tick) : 0;
    };
    const start = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const local = (e) => {
      const rect = wrap.getBoundingClientRect();
      return [e.clientX - rect.left, e.clientY - rect.top];
    };

    const onMove = (e) => {
      const [lx, ly] = local(e);
      const C = size / 2;
      const R = C * FILL;
      const inside = Math.hypot(lx - C, ly - C) < R + 12;
      if (e.pointerType === 'mouse') {
        ptr.x = lx;
        ptr.y = ly;
        ptr.active = Math.hypot(lx - C, ly - C) < R * 1.3;
      } else {
        if (inside && hole.target === 0) {
          hole.hx = lx;
          hole.hy = ly;
        }
        hole.tx = lx;
        hole.ty = ly;
        hole.target = inside ? size * 0.2 : 0;
      }
      start();
    };
    const onLeave = () => {
      ptr.active = false;
      hole.target = 0;
      start();
    };
    const onUp = (e) => {
      if (e.pointerType !== 'mouse') onLeave();
    };
    const onResize = () => {
      measure();
      draw();
    };

    measure();
    draw();
    area.addEventListener('pointermove', onMove, { passive: true });
    area.addEventListener('pointerdown', onMove, { passive: true });
    area.addEventListener('pointerleave', onLeave);
    area.addEventListener('pointerup', onUp);
    window.addEventListener('resize', onResize);
    return () => {
      cancelAnimationFrame(raf);
      area.removeEventListener('pointermove', onMove);
      area.removeEventListener('pointerdown', onMove);
      area.removeEventListener('pointerleave', onLeave);
      area.removeEventListener('pointerup', onUp);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  const svgRef = (i) => (el) => {
    svgRefs.current[i] = el;
  };

  return (
    <span ref={wrapRef} className="hero__orb" aria-hidden="true">
      {/* sombra projetada, acompanha a forma */}
      <svg ref={svgRef(0)} className="hero__orb-svg hero__orb-shadow" viewBox="0 0 100 100">
        <defs>
          <filter id="orb-shadow-blur" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="32" />
          </filter>
        </defs>
        <path ref={shadowRef} filter="url(#orb-shadow-blur)" />
      </svg>
      <span ref={glassRef} className="hero__orb-glass" />
      {/* borda: linha escura fina + reflexo claro, como a beira de uma gota de óleo */}
      <svg ref={svgRef(1)} className="hero__orb-svg hero__orb-rim" viewBox="0 0 100 100">
        <defs>
          <linearGradient id="orb-rim-light" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity=".85" />
            <stop offset=".35" stopColor="#fff" stopOpacity=".15" />
            <stop offset=".65" stopColor="#85ced1" stopOpacity=".2" />
            <stop offset="1" stopColor="#ffbe98" stopOpacity=".7" />
          </linearGradient>
        </defs>
        <path ref={rimDarkRef} className="hero__orb-rim-dark" />
        <path ref={rimLightRef} className="hero__orb-rim-light" stroke="url(#orb-rim-light)" />
      </svg>
    </span>
  );
}
