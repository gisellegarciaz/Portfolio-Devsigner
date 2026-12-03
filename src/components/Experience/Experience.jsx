import { experience } from '../../data/experience.js';
import './Experience.css';

export default function Experience() {
  return (
    <section id="experiencia" className="experience">
      <div className="experience__panel on-cream">
        <p className="label experience__label">01 — experiência</p>
        <h2 className="experience__title">
          Onde já <em>trabalhei</em> e onde me formei
        </h2>

        <ol className="experience__list">
          {experience.map((item, index) => (
            <li className="experience__row" key={`${item.role}-${index}`}>
              <p className="experience__period">{item.period}</p>
              <div className="experience__what">
                <h3 className="experience__role">{item.role}</h3>
                <p className="experience__company">{item.company}</p>
              </div>
              <div className="experience__more">
                <p className="experience__desc">{item.description}</p>
                <ul className="experience__tags">
                  {item.tags.map((tag, i) => (
                    <li key={`${tag}-${i}`}>{tag}</li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
