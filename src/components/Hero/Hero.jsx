import { useMemo } from 'react';
import letteringRaw from '../../assets/giselle-lettering.svg?raw';
import { prepareLettering } from '../../lib/lettering.js';
import LensCluster from '../LensCluster/LensCluster.jsx';
import RoleTypewriter from '../RoleTypewriter/RoleTypewriter.jsx';
import GlassOrb from './GlassOrb.jsx';
import './Hero.css';

// Palavras que se alternam depois de "creative". Edite aqui.
const ROLES = ['designer', 'developer'];

export default function Hero() {
  const lettering = useMemo(() => prepareLettering(letteringRaw), []);

  return (
    <section id="inicio" className="hero">
      <div className="container hero__container">
        <div className="hero__left">
          {/* Esfera de vidro atrás do nome: distorce o fundo, flutua e abre um "buraco" com o mouse */}
          <GlassOrb />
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
      </div>
    </section>
  );
}
