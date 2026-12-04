import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { contactLinks } from '../../data/contact.js';
import StickerScene from './StickerScene.jsx';
import './About.css';

gsap.registerPlugin(ScrollTrigger, SplitText);

const linkedin = contactLinks.find((l) => /linkedin/i.test(l.label));

/*
  "Sobre": texto à esquerda, cena de stickers à direita.
  O texto entra linha por linha (SplitText em linhas, cada uma sobe de dentro de uma máscara
  com fade) quando a seção chega na tela. As linhas são recalculadas se a largura mudar.
*/
export default function About() {
  const textRef = useRef(null);

  useEffect(() => {
    const el = textRef.current;
    if (!el) return undefined;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return undefined;

    const ctx = gsap.context(() => {}, el);
    // espera a fonte carregar: as quebras de linha dependem dela
    document.fonts.ready.then(() =>
      ctx.add(() => {
        const trigger = { trigger: el, start: 'top 75%', once: true };
        SplitText.create('.about__p', {
          type: 'lines',
          mask: 'lines',
          autoSplit: true,
          onSplit: (self) =>
            gsap.from(self.lines, {
              yPercent: 100,
              opacity: 0,
              duration: 0.9,
              ease: 'power3.out',
              stagger: 0.09,
              scrollTrigger: trigger,
            }),
        });
        gsap.from('.about__cta', { y: 16, opacity: 0, duration: 0.7, ease: 'power3.out', delay: 0.9, scrollTrigger: trigger });
      })
    );
    return () => ctx.revert();
  }, []);

  return (
    <section id="sobre" className="about">
      <div className="about__inner">
        <div ref={textRef} className="about__text">
          <p className="about__p about__p--lead">
            Product Designer <em>que também programa</em>, do conceito à entrega. Combino UX/UI, design systems e
            desenvolvimento com React e Salesforce (LWC e Apex) para que experiência e viabilidade técnica sejam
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
