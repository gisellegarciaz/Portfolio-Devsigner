import { useEffect, useRef } from 'react';

/*
  Esfera de vidro atrás do nome.
  Quando o mouse (ou o dedo) passa por cima, a superfície "foge" do ponteiro e abre um buraco
  de borda iridescente, como óleo encostando numa poça d'água. O buraco cresce com uma mola
  (passa um pouco do tamanho e volta), segue o ponteiro com atraso e se fecha ao sair.
  Tudo via variáveis CSS (--hx, --hy, --hr, --ox, --oy), sem re-render do React.
*/
export default function GlassOrb() {
  const wrapRef = useRef(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const area = wrap && wrap.parentElement; // a coluna do nome recebe os eventos
    if (!wrap || !area) return undefined;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const s = { hx: 0, hy: 0, tx: 0, ty: 0, r: 0, vr: 0, target: 0, ox: 0, oy: 0, tox: 0, toy: 0 };
    let raf = 0;

    const write = () => {
      wrap.style.setProperty('--hx', `${s.hx.toFixed(1)}px`);
      wrap.style.setProperty('--hy', `${s.hy.toFixed(1)}px`);
      wrap.style.setProperty('--hr', `${Math.max(0, s.r).toFixed(1)}px`);
      wrap.style.setProperty('--ox', `${s.ox.toFixed(1)}px`);
      wrap.style.setProperty('--oy', `${s.oy.toFixed(1)}px`);
    };

    const tick = () => {
      if (reduce) {
        s.r = s.target;
        s.hx = s.tx;
        s.hy = s.ty;
        s.ox = s.tox;
        s.oy = s.toy;
      } else {
        // mola com pouco amortecimento: o buraco "balança" como líquido
        s.vr += (s.target - s.r) * 0.09;
        s.vr *= 0.8;
        s.r += s.vr;
        s.hx += (s.tx - s.hx) * 0.18;
        s.hy += (s.ty - s.hy) * 0.18;
        s.ox += (s.tox - s.ox) * 0.08;
        s.oy += (s.toy - s.oy) * 0.08;
      }
      write();
      const moving =
        Math.abs(s.target - s.r) > 0.2 || Math.abs(s.vr) > 0.05 ||
        Math.abs(s.tx - s.hx) > 0.2 || Math.abs(s.ty - s.hy) > 0.2 ||
        Math.abs(s.tox - s.ox) > 0.1 || Math.abs(s.toy - s.oy) > 0.1;
      raf = moving && !reduce ? requestAnimationFrame(tick) : 0;
    };
    const start = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const onMove = (e) => {
      const rect = wrap.getBoundingClientRect();
      const size = rect.width;
      const lx = e.clientX - rect.left;
      const ly = e.clientY - rect.top;
      const dx = lx - size / 2;
      const dy = ly - size / 2;
      const inside = Math.hypot(dx, dy) < size / 2 + 12;
      if (inside && s.target === 0) {
        // o buraco nasce onde o ponteiro entrou
        s.hx = lx;
        s.hy = ly;
      }
      s.tx = lx;
      s.ty = ly;
      s.target = inside ? size * 0.24 : 0;
      // a esfera inteira desliza um pouco para longe do ponteiro
      s.tox = inside ? (-dx / size) * 18 : 0;
      s.toy = inside ? (-dy / size) * 18 : 0;
      start();
    };
    const onLeave = () => {
      s.target = 0;
      s.tox = 0;
      s.toy = 0;
      start();
    };

    area.addEventListener('pointermove', onMove, { passive: true });
    area.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(raf);
      area.removeEventListener('pointermove', onMove);
      area.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <span ref={wrapRef} className="hero__orb" aria-hidden="true">
      <span className="hero__orb-glass" />
    </span>
  );
}
