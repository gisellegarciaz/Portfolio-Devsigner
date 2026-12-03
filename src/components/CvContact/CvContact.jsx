import { cvFile, contactLinks } from '../../data/contact.js';
import ContactForm from './ContactForm.jsx';
import './CvContact.css';

export default function CvContact() {
  const cvHref = `${import.meta.env.BASE_URL}${cvFile}`;

  return (
    <div className="container cvcontact">
      <section id="curriculo" className="panel panel--cv on-accent" aria-labelledby="cv-title">
        <p className="label panel__label">02 — currículo</p>
        <h2 id="cv-title" className="panel__title panel__title--cv">
          Quer ver tudo num só lugar?
        </h2>
        <p className="panel__text">Experiência, formação e habilidades reunidas em um PDF.</p>

        <div className="panel__foot">
          <a className="btn btn--ink" href={cvHref} download={cvFile}>
            baixar CV
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <path d="M12 3v12M6 10l6 6 6-6M4 21h16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </a>

          {/* Miniatura decorativa de documento */}
          <div className="doc" aria-hidden="true">
            <span className="doc__line doc__line--title" style={{ width: '60%' }} />
            <span className="doc__line" style={{ width: '90%' }} />
            <span className="doc__line" style={{ width: '80%' }} />
            <span className="doc__line" style={{ width: '85%' }} />
            <span className="doc__line doc__line--title doc__line--gap" style={{ width: '40%' }} />
            <span className="doc__line" style={{ width: '90%' }} />
            <span className="doc__line" style={{ width: '70%' }} />
          </div>
        </div>
      </section>

      <section id="contato" className="panel panel--contact" aria-labelledby="contact-title">
        <p className="label panel__label">03 — contato</p>
        <h2 id="contact-title" className="panel__title panel__title--contact">
          vamos conversar?
        </h2>

        <ContactForm />

        <p className="direct">
          ou escreva direto:{' '}
          {contactLinks.map((link, i) => (
            <span key={link.label}>
              {i > 0 && <span aria-hidden="true"> · </span>}
              {link.href ? (
                <a className="direct__link" href={link.href}>
                  {link.label}
                </a>
              ) : (
                <span>{link.label}</span>
              )}
            </span>
          ))}
        </p>
      </section>
    </div>
  );
}
