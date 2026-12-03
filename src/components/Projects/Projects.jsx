import { useEffect, useRef } from 'react';
import { projects, allProjects } from '../../data/projects.js';
import KanbanThumb from './KanbanThumb.jsx';
import './Projects.css';

const ArrowRight = () => (
  <svg aria-hidden="true" viewBox="0 0 80 24" className="projects__arrow">
    <path d="M2 12h74M64 2l12 10-12 10" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

function Thumb({ project }) {
  if (project.image) {
    return <img className="project__img" src={project.image} alt="" loading="lazy" draggable="false" />;
  }
  if (project.thumbnail === 'kanban') return <KanbanThumb />;
  return (
    <>
      <span className="project__num" aria-hidden="true">
        {project.number}
      </span>
      <span className="project__ph">[imagem do projeto]</span>
    </>
  );
}

export default function Projects() {
  const trackRef = useRef(null);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return undefined;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let down = false;
    let dragged = false;
    let startX = 0;
    let startScroll = 0;

    // Arrastar com o mouse (toque e trackpad já rolam nativamente)
    const onDown = (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      down = true;
      dragged = false;
      startX = e.clientX;
      startScroll = el.scrollLeft;
    };
    const onMove = (e) => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (!dragged && Math.abs(dx) > 5) {
        dragged = true;
        el.classList.add('is-dragging'); // desliga o snap enquanto arrasta
        try { el.setPointerCapture(e.pointerId); } catch (_) { /* segue */ }
      }
      if (dragged) el.scrollLeft = startScroll - dx;
    };
    const onEnd = () => {
      if (!down) return;
      down = false;
      el.classList.remove('is-dragging'); // o snap volta e encaixa no card mais próximo
    };
    // Depois de arrastar, não deixa o clique "vazar" para o link do card
    const onClickCapture = (e) => {
      if (dragged) {
        e.preventDefault();
        e.stopPropagation();
        dragged = false;
      }
    };

    // Setas do teclado
    const onKey = (e) => {
      const card = el.querySelector('.project, .projects__all');
      const step = (card ? card.getBoundingClientRect().width : 400) + 24;
      const behavior = reduce ? 'auto' : 'smooth';
      if (e.key === 'ArrowRight') el.scrollBy({ left: step, behavior });
      else if (e.key === 'ArrowLeft') el.scrollBy({ left: -step, behavior });
      else if (e.key === 'Home') el.scrollTo({ left: 0, behavior });
      else if (e.key === 'End') el.scrollTo({ left: el.scrollWidth, behavior });
      else return;
      e.preventDefault();
    };

    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onEnd);
    el.addEventListener('pointercancel', onEnd);
    el.addEventListener('click', onClickCapture, true);
    el.addEventListener('keydown', onKey);
    return () => {
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerup', onEnd);
      el.removeEventListener('pointercancel', onEnd);
      el.removeEventListener('click', onClickCapture, true);
      el.removeEventListener('keydown', onKey);
    };
  }, []);

  return (
    <section id="projetos" className="projects">
      <div className="container projects__head">
        <div>
          <p className="label projects__label">projetos</p>
          <h2 className="projects__title">
            trabalhos <em>selecionados</em>
          </h2>
        </div>
        <p className="projects__hint">
          role para o lado
          <ArrowRight />
        </p>
      </div>

      <div
        className="projects__track"
        ref={trackRef}
        tabIndex={0}
        role="region"
        aria-label="Trabalhos selecionados. Role para o lado ou use as setas do teclado."
      >
        {projects.map((project) => (
          <article className="project" key={project.id}>
            <div className="project__thumb" style={{ background: project.background }}>
              <Thumb project={project} />
            </div>
            <div className="project__body">
              <h3 className="project__title">
                {project.href ? (
                  <a className="project__link" href={project.href}>
                    {project.title}
                  </a>
                ) : (
                  project.title
                )}
              </h3>
              <p className="project__desc">{project.description}</p>
            </div>
          </article>
        ))}

        <a className="projects__all on-accent" href={allProjects.href}>
          <span className="projects__all-label">{allProjects.label}</span>
          <ArrowRight />
        </a>
      </div>
    </section>
  );
}
