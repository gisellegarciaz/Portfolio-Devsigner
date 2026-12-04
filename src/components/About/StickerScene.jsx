import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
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
  1. a foto e, logo abaixo com um pequeno atraso, o MacBook;
  2. a lâmpada vem no sentido contrário (de cima) e cai sobre a testa;
  3. a mãozinha chega e clica na lâmpada;
  4. cara de surpresa;
  5. BOOM: explosão com zoom in que some rápido;
     Por trás dela, a lâmpada e o MacBook somem;
  6. piscadinha, e os ícones dos programas formam um anel girando em volta;
  7. depois que todos os ícones entram, volta para a cara normal. Passando o mouse na figura,
     ela pisca, cresce um pouco e inclina; nos ícones, o mesmo zoom leve com inclinação.
  O passo 1 começa quando a cena entra na tela; do 2 em diante, só quando o texto ao lado
  chegou inteiro na tela. Clicar na cena repete a animação.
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
// no final só fica a foto (piscadinha), centralizada no anel: desce 13% do palco = 26% dela
const GIRL_DROP = 26;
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

      // hover na figura (só depois que a animação termina): piscadinha, cresce e inclina um pouco
      const girl = q('.st-girl')[0];
      let ready = false;
      let hovering = false;
      const hoverIn = () => {
        hovering = true;
        if (!ready) return;
        showFace('g3')();
        gsap.to(girl, { scale: 1.06, rotation: -5, duration: reduce ? 0 : 0.4, ease: 'back.out(2)', overwrite: 'auto' });
      };
      const hoverOut = () => {
        hovering = false;
        if (!ready) return;
        showFace('g1')();
        gsap.to(girl, { scale: 1, rotation: 0, duration: reduce ? 0 : 0.4, ease: 'power2.out', overwrite: 'auto' });
      };
      girl.addEventListener('pointerenter', hoverIn);
      girl.addEventListener('pointerleave', hoverOut);

      // hover nos ícones: o mesmo zoom leve com inclinação
      const iconIn = (e) => {
        if (!ready) return;
        gsap.to(e.currentTarget, { scale: 1.18, rotation: -8, duration: reduce ? 0 : 0.35, ease: 'back.out(2)', overwrite: 'auto' });
      };
      const iconOut = (e) => {
        if (!ready) return;
        gsap.to(e.currentTarget, { scale: 1, rotation: 0, duration: reduce ? 0 : 0.35, ease: 'power2.out', overwrite: 'auto' });
      };
      icons.forEach((el) => {
        el.addEventListener('pointerenter', iconIn);
        el.addEventListener('pointerleave', iconOut);
      });

      const removeHover = () => {
        girl.removeEventListener('pointerenter', hoverIn);
        girl.removeEventListener('pointerleave', hoverOut);
        icons.forEach((el) => {
          el.removeEventListener('pointerenter', iconIn);
          el.removeEventListener('pointerleave', iconOut);
        });
      };

      if (reduce) {
        showFace('g1')();
        gsap.set(girl, { autoAlpha: 1, yPercent: GIRL_DROP });
        gsap.set(icons, { left: placeX(RING), top: placeY(RING), autoAlpha: 1 });
        gsap.set(q('.st-boom, .st-pointer'), { autoAlpha: 0 });
        ready = true;
        return removeHover;
      }

      let textSeen = false;
      const tl = gsap.timeline({ paused: true, defaults: { ease: 'back.out(1.7)' } });
      tl.add(() => {
        ready = false;
        spin.pause(0);
        counter.pause(0);
        float.pause(0);
      })
        .add(showFace('g1'))
        .set(icons, { left: '50%', top: '50%', scale: 0, rotation: 0, autoAlpha: 0 })
        .set(q('.st-girl, .st-mac'), { autoAlpha: 0 })
        .set(q('.st-lamp'), { yPercent: -260, autoAlpha: 0, scale: 1, rotation: 0 })
        .set(q('.st-pointer'), { xPercent: 260, yPercent: 160, autoAlpha: 0, rotation: -18, scale: 1 })
        .set(q('.st-boom'), { scale: 0.2, autoAlpha: 0, rotation: -25 })
        // 1. foto, e logo abaixo, com um pequeno atraso, o MacBook (vem de baixo)
        .fromTo(q('.st-girl'), { scale: 0.4, autoAlpha: 0, rotation: -8, yPercent: 0, overwrite: 'auto' }, { scale: 1, autoAlpha: 1, rotation: 0, duration: 0.7 })
        .fromTo(q('.st-mac'), { scale: 0.6, autoAlpha: 0, yPercent: 60 }, { scale: 1, autoAlpha: 1, yPercent: 0, duration: 0.6 }, '-=0.35')
        // espera aqui até o texto inteiro estar na tela (ver textTrigger abaixo)
        .addLabel('lamp', '+=0.15')
        .call(() => {
          if (!textSeen) tl.pause();
        }, null, 'lamp')
        // 2. a lâmpada vem no sentido contrário (de cima) e cai sobre a testa
        .to(q('.st-lamp'), { yPercent: 0, autoAlpha: 1, duration: 0.8, ease: 'bounce.out' }, 'lamp')
        // 3. a mãozinha chega e clica na lâmpada
        .to(q('.st-pointer'), { xPercent: 0, yPercent: 0, autoAlpha: 1, rotation: 0, duration: 0.7, ease: 'power3.out' }, '+=0.15')
        .to(q('.st-pointer'), { scale: 0.82, duration: 0.12, ease: 'power2.in' })
        .to(q('.st-lamp'), { scale: 1.2, duration: 0.12, ease: 'power2.out' }, '<')
        .to(q('.st-pointer'), { scale: 1, duration: 0.2, ease: 'power2.out' })
        .to(q('.st-lamp'), { scale: 1, duration: 0.3 }, '<')
        // 4. cara de surpresa
        .add(showFace('g2'), '<')
        .to(q('.st-pointer'), { xPercent: 300, yPercent: 120, autoAlpha: 0, rotation: 20, duration: 0.5, ease: 'power2.in' }, '+=0.2')
        // 5. BOOM: explode com zoom in e some rápido
        .to(q('.st-boom'), { scale: 1.2, rotation: 0, duration: 0.5, ease: 'power3.out' }, '-=0.1')
        .to(q('.st-boom'), { autoAlpha: 1, duration: 0.08, ease: 'none' }, '<')
        // por trás da explosão: a lâmpada e o MacBook somem e a foto desce para o centro
        .set(q('.st-lamp, .st-mac'), { autoAlpha: 0 }, '-=0.2')
        .set(q('.st-girl'), { yPercent: GIRL_DROP }, '<')
        .to(q('.st-boom'), { autoAlpha: 0, duration: 0.3, ease: 'power1.in' }, '-=0.15')
        // 6. piscadinha; os ícones saem de trás e formam o anel, que fica girando
        .add(showFace('g3'), '<')
        .to(icons, { left: placeX(RING), top: placeY(RING), scale: 1, autoAlpha: 1, duration: 0.8, stagger: 0.05 }, '<')
        .add(() => {
          spin.play();
          counter.play();
        }, '<')
        .add(() => float.play(), '>')
        // depois que todos os ícones entraram, volta para a cara normal e o hover passa a valer
        .add(showFace('g1'), '+=0.5')
        .add(() => {
          ready = true;
          if (hovering) hoverIn();
        });

      const st = gsap.timeline({
        scrollTrigger: {
          trigger: stage,
          start: 'top 80%',
          once: true,
          onEnter: () => tl.play(0),
        },
      });

      // da lâmpada em diante, só quando o texto chegou inteiro na tela (a base dele passa
      // da base da tela): cerca de meia tela de rolagem depois que a seção aparece
      // (o fim do texto é o último parágrafo; o botão do LinkedIn entra depois)
      const text = [...(stage.closest('.about')?.querySelectorAll('.about__p') || [])].pop();
      const textTrigger = ScrollTrigger.create({
        trigger: text || stage,
        start: 'bottom bottom',
        once: true,
        onEnter: () => {
          textSeen = true;
          // se a foto e o MacBook já entraram e a animação está parada esperando, segue
          if (tl.paused() && tl.time() >= tl.labels.lamp) tl.play();
        },
      });

      const replay = () => {
        if (tl.isActive() || !textSeen) return;
        gsap.set(q('.st-hero'), { y: 0 });
        tl.play(0);
      };
      stage.addEventListener('click', replay);
      return () => {
        stage.removeEventListener('click', replay);
        removeHover();
        st.kill();
        textTrigger.kill();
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
        {/* a explosão de ideias fica na frente de tudo */}
        <img className="st-boom" src={boom} alt="" draggable="false" />
      </div>
    </div>
  );
}
