import { useEffect, useRef } from 'react';
import './IntroTransition.css';

/*
  Transição da primeira tela, guiada pela rolagem.
  O hero (e o marquee) ficam presos na tela enquanto se rola por esta área. Conforme a rolagem
  avança, um traço grosso em onda (o mesmo do PageTransition) é desenhado por cima de tudo, como se a fita Peach continuasse para baixo, e o fundo Peach aparece aos poucos.
  Rolando de volta, o traço se desfaz e o fundo some. Nada roda sozinho: tudo segue a rolagem.

  Junto com o traço, hero e marquee sobem 10% da tela e somem em fade; no fim fica tudo Peach.

  Ordem das camadas dentro da área presa: hero < marquee < efeito (fundo + traço): o traço passa por cima da fita.
*/

const VB_W = 1316;
const VB_H = 664;
const MAX_STROKE = 560;
const MIN_STROKE = 2;
const RIM = 18; // borda Aqua do traço, como a sombra do marquee
// a transição termina (tela toda Peach) um pouco antes do fim da rolagem; no fim, a tela
// Peach seguinte prende no topo e o texto aparece (ver .after-intro no CSS)
const END = 0.95;

// Onda em S de baixo para cima e de cima para baixo, passando da tela (±330) para cobrir tudo
// quando engrossa. Começa embaixo à esquerda e passa por cima do marquee.
const WAVE_PATH = (() => {
  const segments = 6;
  const startX = -140;
  const step = (VB_W + 280) / segments;
  const top = -330;
  const bottom = VB_H + 330;
  let d = `M${startX} ${bottom}`;
  for (let i = 0; i < segments; i++) {
    const x0 = startX + i * step;
    const x1 = x0 + step;
    const xm = (x0 + x1) / 2;
    const y0 = i % 2 === 0 ? bottom : top;
    const y1 = i % 2 === 0 ? top : bottom;
    d += ` C${xm} ${y0} ${xm} ${y1} ${x1} ${y1}`;
  }
  return d;
})();

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const easeInCubic = (t) => 0.15 * t + 0.85 * t * t * t;
const smoothstep = (a, b, v) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

export default function IntroTransition({ children }) {
  const wrapRef = useRef(null);
  const stickyRef = useRef(null);
  const fxRef = useRef(null);
  const bgRef = useRef(null);
  const peachRef = useRef(null);
  const aquaRef = useRef(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const fx = fxRef.current;
    if (!wrap || !fx) return undefined;

    // hero e marquee: sobem juntos e somem enquanto o traço é desenhado
    const layers = Array.from(stickyRef.current.children).filter((el) => el !== fx);
    const root = document.documentElement;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    let raf = 0;
    let last = -1;

    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      const total = Math.max(1, wrap.offsetHeight - vh);
      const raw = -wrap.getBoundingClientRect().top / total;
      // depois do fim, a área presa some: senão ela apareceria por trás quando a tela Peach
      // seguinte encolher (FolderReveal)
      // (opacity, e não visibility: os filhos com visibility própria continuariam aparecendo)
      stickyRef.current.style.opacity = raw > 1.001 ? '0' : '';
      const p = clamp01(raw);
      if (Math.abs(p - last) < 0.0005) return;
      last = p;

      fx.style.visibility = p > 0 ? 'visible' : 'hidden';

      // Nav: a partir de ~metade da transição em diante (e no resto da página, já Peach) vira vidro claro
      if (p >= 0.4) root.dataset.nav = 'light';
      else delete root.dataset.nav;

      // Sobem até 10% da tela (de baixo para cima) e fazem fade out; no fim, só Peach
      const rise = reduce.matches ? 0 : -0.1 * vh * smoothstep(0, END, p);
      const fade = 1 - smoothstep(0.25, END - 0.05, p);
      layers.forEach((el) => {
        el.style.transform = rise ? `translate3d(0, ${rise.toFixed(1)}px, 0)` : '';
        el.style.opacity = fade < 1 ? fade.toFixed(3) : '';
        el.style.visibility = fade <= 0 ? 'hidden' : '';
      });

      // Fundo Peach: entra devagar, depois que o traço já começou
      bgRef.current.style.opacity = String(smoothstep(0.3, END, p));

      // Traço: o comprimento acompanha a rolagem 1:1 (o próprio scroll é a "easing"),
      // e a espessura cresce devagar no começo e acelera no fim, até cobrir a tela
      const d = reduce.matches ? 0 : clamp01(p / (END - 0.05));
      const width = MIN_STROKE + (MAX_STROKE - MIN_STROKE) * easeInCubic(d);
      const dash = `${d} 2`;
      peachRef.current.style.strokeDasharray = dash;
      peachRef.current.style.strokeWidth = String(width);
      aquaRef.current.style.strokeDasharray = dash;
      aquaRef.current.style.strokeWidth = String(width + RIM);
      // a borda Aqua some quando a tela fica toda Peach
      aquaRef.current.style.opacity = String(1 - smoothstep(END - 0.2, END, p));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    const onResize = () => {
      last = -1;
      onScroll();
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    reduce.addEventListener('change', onResize);
    return () => {
      delete root.dataset.nav;
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      reduce.removeEventListener('change', onResize);
    };
  }, []);

  return (
    <div ref={wrapRef} className="intro">
      <div ref={stickyRef} className="intro__sticky">
        {children}
        <div ref={fxRef} className="intro__fx" aria-hidden="true">
          <div ref={bgRef} className="intro__bg" />
          <svg className="intro__wave" viewBox={`0 0 ${VB_W} ${VB_H}`} preserveAspectRatio="none" focusable="false">
            <path ref={aquaRef} className="intro__stroke intro__stroke--aqua" d={WAVE_PATH} pathLength="1" />
            <path ref={peachRef} className="intro__stroke intro__stroke--peach" d={WAVE_PATH} pathLength="1" />
          </svg>
        </div>
      </div>
    </div>
  );
}
