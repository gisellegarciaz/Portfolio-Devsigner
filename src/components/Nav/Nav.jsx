import { useEffect, useState } from 'react';
import './Nav.css';

const LINKS = [
  { id: 'inicio', label: 'início' },
  { id: 'experiencia', label: 'experiência' },
  { id: 'projetos', label: 'projetos' },
  { id: 'curriculo', label: 'baixar CV' },
  { id: 'contato', label: 'contato', cta: true },
];

export default function Nav() {
  const [current, setCurrent] = useState('inicio');

  // Marca no menu a seção que está na tela
  useEffect(() => {
    const sections = LINKS.map((l) => document.getElementById(l.id)).filter(Boolean);
    if (!('IntersectionObserver' in window) || !sections.length) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setCurrent(entry.target.id);
        });
      },
      { rootMargin: '-35% 0px -55% 0px' },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  return (
    <header className="nav">
      <nav className="nav__pill" aria-label="Principal">
        {LINKS.map((link) => (
          <a
            key={link.id}
            href={`#${link.id}`}
            className={`nav__link${link.cta ? ' nav__link--cta' : ''}`}
            aria-current={!link.cta && current === link.id ? 'location' : undefined}
          >
            {link.label}
          </a>
        ))}
      </nav>
    </header>
  );
}
