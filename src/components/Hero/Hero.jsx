import { useMemo } from 'react';
import letteringRaw from '../../assets/giselle-lettering.svg?raw';
import { prepareLettering } from '../../lib/lettering.js';
import LensCluster from '../LensCluster/LensCluster.jsx';
import RoleTypewriter from '../RoleTypewriter/RoleTypewriter.jsx';
import PenIcon from './PenIcon.jsx';
import './Hero.css';

// Palavras que se alternam depois de "creative". Edite aqui.
const ROLES = ['designer', 'developer'];

export default function Hero() {
  const lettering = useMemo(() => prepareLettering(letteringRaw), []);

  return (
    <section id="inicio" className="hero">
      <div className="container hero__container">
        <div className="hero__left">
          <h1 className="hero__title">
            <span className="hero__lettering" dangerouslySetInnerHTML={{ __html: lettering }} />
          </h1>
          <p className="hero__role">
            <RoleTypewriter prefix="creative" words={ROLES} />
          </p>
        </div>

        <div className="hero__right">
          <LensCluster />
        </div>

        {/* Decoração: uma ponta de caneta em baixa opacidade */}
        <PenIcon className="hero__deco hero__deco--pen-pink" />

        <a className="hero__scroll" href="#experiencia">
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path
              d="M12 4v16M5 13l7 7 7-7"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          role para explorar
        </a>
      </div>
    </section>
  );
}
