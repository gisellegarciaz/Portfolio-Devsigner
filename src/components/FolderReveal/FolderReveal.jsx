import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './FolderReveal.css';

gsap.registerPlugin(ScrollTrigger);

/*
  "Folder reveal": a tela Peach (com o conteúdo dentro) fica presa e, conforme se rola,
  encolhe em zoom out, com cantos arredondados, até sumir, revelando o fundo roxo em movimento
  do hero por baixo. Rolando de volta, ela cresce de novo. Tudo segue a rolagem (scrub).
  Na metade, a nav volta ao vidro escuro, já que o fundo deixa de ser Peach.
*/
export default function FolderReveal({ children }) {
  const wrapRef = useRef(null);
  const panelRef = useRef(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const panel = panelRef.current;
    if (!wrap || !panel) return undefined;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const root = document.documentElement;
    const setNav = (light) => {
      if (light) root.dataset.nav = 'light';
      else delete root.dataset.nav;
    };

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: wrap,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.6,
          onUpdate: (self) => setNav(self.progress < 0.45),
          onToggle: (self) => {
            // o fundo Peach da tela é ligado quando ela prende no topo (a transição já cobriu
            // tudo de Peach nesse ponto, então a troca não aparece)
            if (self.isActive) wrap.classList.add('is-pinned');
          },
          onEnter: () => wrap.classList.add('is-pinned'),
          onLeave: () => setNav(false),
          onEnterBack: () => setNav(true),
          onLeaveBack: () => {
            wrap.classList.remove('is-pinned');
            setNav(true);
          },
        },
      });
      if (reduce) {
        // sem zoom: a tela Peach só some em fade
        tl.to(panel, { autoAlpha: 0, duration: 1 }, 0.3);
        return;
      }
      // segura um instante, encolhe em zoom out e, já pequena, some
      tl.to(panel, { scale: 0.1, borderRadius: 120, ease: 'power2.in', duration: 1 }, 0.12)
        .to(panel, { boxShadow: '0 40px 120px rgba(12, 8, 28, 0.55)', duration: 0.3 }, 0.12)
        .to(panel, { autoAlpha: 0, duration: 0.2, ease: 'power1.in' }, 0.92);
    }, wrap);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={wrapRef} className="folder">
      <div className="folder__sticky">
        <div ref={panelRef} className="folder__panel">
          {children}
        </div>
      </div>
    </div>
  );
}
