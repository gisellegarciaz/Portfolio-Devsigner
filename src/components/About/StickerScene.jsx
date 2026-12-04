import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import g1 from '../../assets/stickers/g1.webp';
import g2 from '../../assets/stickers/g2.webp';
import g3 from '../../assets/stickers/g3.webp';
import mac from '../../assets/stickers/mac.webp';
import lamp from '../../assets/stickers/lamp.webp';
import pointer from '../../assets/stickers/pointer.webp';
import boom from '../../assets/stickers/boom.webp';
import ai from '../../assets/stickers/ai.webp';
import fig from '../../assets/stickers/fig.webp';
import js from '../../assets/stickers/js.webp';
import ja from '../../assets/stickers/ja.webp';
import nat from '../../assets/stickers/nat.webp';
import ps from '../../assets/stickers/ps.webp';
import pstg from '../../assets/stickers/pstg.webp';
import py from '../../assets/stickers/py.webp';
import re from '../../assets/stickers/re.webp';
import ty from '../../assets/stickers/ty.webp';

/*
  Cena de stickers (inspirada no vídeo IntroMotion):
  1. a foto e o MacBook "colam" na tela;
  2. os ícones dos programas saem de trás e formam um anel que gira devagar;
  3. a lâmpada cai acima da cabeça, a mãozinha chega e clica nela;
  4. cara de surpresa, BOOM atrás, os ícones são empurrados para fora e voltam;
  5. piscadinha, e a cena fica flutuando.
  Começa quando a cena entra na tela. Clicar nela repete a animação.
  Com movimento reduzido, mostra direto o estado final, parado.
*/

const ICONS = [
  ['Figma', fig],
  ['React', re],
  ['JavaScript', js],
  ['TypeScript', ty],
  ['React Native', nat],
  ['PostgreSQL', pstg],
  ['Python', py],
  ['Java', ja],
  ['Illustrator', ai],
  ['Photoshop', ps],
];
const RING = 43; // raio do anel em % do palco
const START_ANGLE = -72; // dois ícones ladeando o topo: a lâmpada fica entre eles

export default function StickerScene() {
  const stageRef = useRef(null);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return undefined;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const q = gsap.utils.selector(stage);

    const ctx = gsap.context(() => {
      const icons = q('.st-icon');
      const faces = { g1: q('.st-face--g1'), g2: q('.st-face--g2'), g3: q('.st-face--g3') };
      const showFace = (name) => () => {
        Object.entries(faces).forEach(([k, el]) => gsap.set(el, { autoAlpha: k === name ? 1 : 0 }));
      };
      // posição de cada ícone no anel (em % do palco), com o raio como variável
      const place = (radius) => (i) => {
        const a = ((START_ANGLE + (i * 360) / icons.length) * Math.PI) / 180;
        return { left: `${50 + Math.cos(a) * radius}%`, top: `${50 + Math.sin(a) * radius}%` };
      };
      const placeX = (radius) => (i) => place(radius)(i).left;
      const placeY = (radius) => (i) => place(radius)(i).top;

      // anel girando devagar o tempo todo; cada ícone gira ao contrário para ficar de pé
      const spin = gsap.to(q('.st-ring'), { rotation: 360, duration: 60, ease: 'none', repeat: -1, paused: true });
      const counter = gsap.to(q('.st-icon__img'), { rotation: -360, duration: 60, ease: 'none', repeat: -1, paused: true });
      const float = gsap.to(q('.st-hero'), { y: -8, duration: 2.4, ease: 'sine.inOut', yoyo: true, repeat: -1, paused: true });

      if (reduce) {
        showFace('g3')();
        gsap.set(icons, { left: placeX(RING), top: placeY(RING), autoAlpha: 1 });
        gsap.set(q('.st-boom, .st-pointer'), { autoAlpha: 0 });
        return;
      }

      const tl = gsap.timeline({ paused: true, defaults: { ease: 'back.out(1.7)' } });
      tl.add(showFace('g1'))
        .set(icons, { left: '50%', top: '50%', scale: 0, autoAlpha: 0 })
        .set(q('.st-lamp'), { yPercent: -260, autoAlpha: 0, scale: 1 })
        .set(q('.st-pointer'), { xPercent: 260, yPercent: 160, autoAlpha: 0, rotation: -18 })
        .set(q('.st-boom'), { scale: 0, autoAlpha: 0, rotation: -20 })
        // 1. foto e MacBook colando
        .fromTo(q('.st-girl'), { scale: 0.4, autoAlpha: 0, rotation: -8 }, { scale: 1, autoAlpha: 1, rotation: 0, duration: 0.7 })
        .fromTo(q('.st-mac'), { scale: 0.4, autoAlpha: 0, y: 40 }, { scale: 1, autoAlpha: 1, y: 0, duration: 0.6 }, '-=0.45')
        // 2. ícones formando o anel
        .to(icons, { left: placeX(RING), top: placeY(RING), scale: 1, autoAlpha: 1, duration: 0.8, stagger: 0.06 }, '-=0.2')
        .add(() => {
          spin.play();
          counter.play();
        }, '<')
        // 3. lâmpada cai, mãozinha chega e clica
        .to(q('.st-lamp'), { yPercent: 0, autoAlpha: 1, duration: 0.8, ease: 'bounce.out' }, '+=0.1')
        .to(q('.st-pointer'), { xPercent: 0, yPercent: 0, autoAlpha: 1, rotation: 0, duration: 0.7, ease: 'power3.out' }, '+=0.1')
        .to(q('.st-pointer'), { scale: 0.82, duration: 0.12, ease: 'power2.in' })
        .to(q('.st-lamp'), { scale: 1.25, duration: 0.12, ease: 'power2.out' }, '<')
        .to(q('.st-pointer'), { scale: 1, duration: 0.2, ease: 'power2.out' })
        .add(showFace('g2'), '<')
        // 4. BOOM: explosão atrás, ícones empurrados para fora e de volta
        .to(q('.st-boom'), { scale: 1.15, autoAlpha: 1, rotation: 0, duration: 0.45, ease: 'back.out(2.5)' }, '+=0.25')
        .to(icons, { left: placeX(RING + 9), top: placeY(RING + 9), duration: 0.35, ease: 'power2.out' }, '<')
        .to(q('.st-pointer'), { xPercent: 300, yPercent: 120, autoAlpha: 0, rotation: 20, duration: 0.5, ease: 'power2.in' }, '<')
        .to(q('.st-lamp'), { scale: 1, duration: 0.4 }, '<')
        .to(q('.st-boom'), { scale: 0.6, autoAlpha: 0, duration: 0.6, ease: 'power2.in' }, '+=0.35')
        .to(icons, { left: placeX(RING), top: placeY(RING), duration: 0.9, ease: 'elastic.out(1, 0.5)', stagger: 0.02 }, '<')
        // 5. piscadinha e flutua
        .add(showFace('g3'), '<0.2')
        .add(() => float.play());

      const st = gsap.timeline({
        scrollTrigger: {
          trigger: stage,
          start: 'top 55%',
          once: true,
          onEnter: () => tl.play(0),
        },
      });

      const replay = () => {
        if (tl.isActive()) return;
        float.pause();
        gsap.set(q('.st-hero'), { y: 0 });
        tl.play(0);
      };
      stage.addEventListener('click', replay);
      return () => {
        stage.removeEventListener('click', replay);
        st.kill();
      };
    }, stage);
    return () => ctx.revert();
  }, []);

  return (
    <div className="st">
      <div
        ref={stageRef}
        className="st-stage"
        role="img"
        aria-label="Ilustração: Giselle com um MacBook, cercada pelos ícones das ferramentas que usa: Figma, React, JavaScript, TypeScript, React Native, PostgreSQL, Python, Java, Illustrator e Photoshop"
        title="Clique para repetir">
        <img className="st-boom" src={boom} alt="" draggable="false" />
        <div className="st-ring">
          {ICONS.map(([name, src]) => (
            <span key={name} className="st-icon">
              <img className="st-icon__img" src={src} alt={name} title={name} draggable="false" />
            </span>
          ))}
        </div>
        <div className="st-hero">
          <span className="st-girl">
            <img className="st-face st-face--g1" src={g1} alt="" draggable="false" />
            <img className="st-face st-face--g2" src={g2} alt="" draggable="false" />
            <img className="st-face st-face--g3" src={g3} alt="" draggable="false" />
          </span>
          <img className="st-mac" src={mac} alt="" draggable="false" />
          <img className="st-lamp" src={lamp} alt="" draggable="false" />
        </div>
        <img className="st-pointer" src={pointer} alt="" draggable="false" />
      </div>
    </div>
  );
}
