import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { contactLinks } from '../../data/contact.js';
import StickerScene from './StickerScene.jsx';
import { textReveal } from './textReveal.js';
import './About.css';

gsap.registerPlugin(ScrollTrigger, SplitText);

const linkedin = contactLinks.find((l) => /linkedin/i.test(l.label));

/*
  "Sobre": texto à esquerda, cena de stickers à direita.
  O texto entra linha por linha (SplitText em linhas, cada uma sobe de dentro de uma máscara
  com fade), já no lugar, quando a transição do traço termina e a tela Peach prende no topo. As linhas são recalculadas se a largura mudar.
*/
export default function About() {
  const textRef = useRef(null);

  useEffect(() => {
    const el = textRef.current;
    if (!el) return undefined;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      textReveal.finish();
      return undefined;
    }

    let cancelled = false;
    const ctx = gsap.context(() => {}, el);
    // espera a fonte carregar: as quebras de linha dependem dela.
    // (no modo dev o React monta, desmonta e monta de novo: o "cancelled" evita dividir o texto duas vezes)
    document.fonts.ready.then(() => {
      if (cancelled) return;
      ctx.add(() => {
        // o texto não sobe com a página: começa a aparecer, já no lugar, quando a tela Peach
        // prende no topo, que é quando a transição do traço termina
        const trigger = { trigger: el.closest('.folder') || el, start: 'top 3%', once: true };
        SplitText.create('.about__p', {
          type: 'lines',
          mask: 'lines',
          autoSplit: true,
          onSplit: (self) =>
            gsap.from(self.lines, {
              yPercent: 100,
              autoAlpha: 0,
              duration: 1.1,
              ease: 'power3.out',
              stagger: 0.22, // uma linha de cada vez
              scrollTrigger: trigger,
              onComplete: () => textReveal.finish(),
            }),
        });
        gsap.from('.about__cta', { y: 16, autoAlpha: 0, duration: 0.8, ease: 'power3.out', delay: 2.4, scrollTrigger: trigger });
      });
    });
    return () => {
      cancelled = true;
      ctx.revert();
    };
  }, []);

  return (
    <section id="experiencia" className="about">
      <div className="about__inner">
        <div ref={textRef} className="about__text">
          <p className="about__p about__p--lead">
            <strong>Product Designer</strong> <em>que também programa</em>, do conceito à entrega. Combino{' '}
            <strong>UX/UI</strong>, design systems e <strong>desenvolvimento</strong> com React e Salesforce (LWC e Apex) para que experiência e viabilidade técnica sejam
            pensadas juntas.
          </p>
          <p className="about__p">
            Sou graduada em Desenho Industrial (UFF), formada em Desenvolvimento Full Stack (Serratec + SENAI) e em
            Desenvolvimento Salesforce (CRM Low-Code) pela PUC-Rio. Essa base me dá visão sistêmica de produto e
            autonomia para prototipar e implementar.
          </p>
          <a
            className="about__cta"
            href={linkedin?.href || '#'}
            target="_blank"
            rel="noopener noreferrer"
          >
            Ver perfil no LinkedIn
            <span aria-hidden="true">↗</span>
          </a>
        </div>
        <StickerScene />
      </div>
    </section>
  );
}
