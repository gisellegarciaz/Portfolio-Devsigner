import { useRef, useState } from 'react';
import { sendMessage } from '../../lib/sendMessage.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validate({ name, email, message }) {
  const errors = {};
  if (name.trim().length < 2) errors.name = 'Diga seu nome (pelo menos 2 letras).';
  if (!email.trim()) errors.email = 'Informe seu e-mail.';
  else if (!EMAIL_RE.test(email.trim())) errors.email = 'Esse e-mail parece incompleto. Exemplo: voce@email.com';
  if (message.trim().length < 10) errors.message = 'Escreva uma mensagem com pelo menos 10 caracteres.';
  return errors;
}

const EMPTY = { name: '', email: '', message: '' };

export default function ContactForm() {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | sending | success | error
  const honeypotRef = useRef(null);
  const fieldRefs = { name: useRef(null), email: useRef(null), message: useRef(null) };

  const onChange = (event) => {
    const { name, value } = event.target;
    const next = { ...values, [name]: value };
    setValues(next);
    if (status === 'success' || status === 'error') setStatus('idle');
    // se o campo estava com erro, revalida enquanto a pessoa corrige
    if (errors[name]) {
      const nextErrors = validate(next);
      setErrors((prev) => {
        const copy = { ...prev };
        if (nextErrors[name]) copy[name] = nextErrors[name];
        else delete copy[name];
        return copy;
      });
    }
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    if (status === 'sending') return;

    const found = validate(values);
    setErrors(found);
    const firstInvalid = ['name', 'email', 'message'].find((key) => found[key]);
    if (firstInvalid) {
      fieldRefs[firstInvalid].current?.focus();
      return;
    }

    // Honeypot: campo escondido que só robôs preenchem. Finge sucesso e não envia nada.
    if (honeypotRef.current && honeypotRef.current.value) {
      setValues(EMPTY);
      setStatus('success');
      return;
    }

    setStatus('sending');
    try {
      await sendMessage({
        name: values.name.trim(),
        email: values.email.trim(),
        message: values.message.trim(),
      });
      setValues(EMPTY);
      setStatus('success');
    } catch (error) {
      console.error('[ContactForm] falha ao enviar', error);
      setStatus('error');
    }
  };

  const describedBy = (key) => (errors[key] ? `contact-${key}-error` : undefined);

  return (
    <form className="form" onSubmit={onSubmit} noValidate>
      <div className="field">
        <label htmlFor="contact-name">seu nome</label>
        <input
          ref={fieldRefs.name}
          id="contact-name"
          name="name"
          type="text"
          autoComplete="name"
          placeholder="como posso te chamar?"
          value={values.name}
          onChange={onChange}
          aria-invalid={errors.name ? 'true' : undefined}
          aria-describedby={describedBy('name')}
          required
        />
        {errors.name && (
          <p className="field__error" id="contact-name-error">
            {errors.name}
          </p>
        )}
      </div>

      <div className="field">
        <label htmlFor="contact-email">seu e-mail</label>
        <input
          ref={fieldRefs.email}
          id="contact-email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="voce@email.com"
          value={values.email}
          onChange={onChange}
          aria-invalid={errors.email ? 'true' : undefined}
          aria-describedby={describedBy('email')}
          required
        />
        {errors.email && (
          <p className="field__error" id="contact-email-error">
            {errors.email}
          </p>
        )}
      </div>

      <div className="field">
        <label htmlFor="contact-message">sua mensagem</label>
        <textarea
          ref={fieldRefs.message}
          id="contact-message"
          name="message"
          rows={5}
          placeholder="conte um pouco sobre o projeto ou a ideia"
          value={values.message}
          onChange={onChange}
          aria-invalid={errors.message ? 'true' : undefined}
          aria-describedby={describedBy('message')}
          required
        />
        {errors.message && (
          <p className="field__error" id="contact-message-error">
            {errors.message}
          </p>
        )}
      </div>

      {/* Honeypot anti-spam: fora da tela e fora da ordem de tabulação */}
      <div className="form__trap" aria-hidden="true">
        <label htmlFor="contact-website">Não preencha este campo</label>
        <input ref={honeypotRef} id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="form__actions">
        <button className="btn btn--accent on-accent" type="submit" disabled={status === 'sending'} aria-busy={status === 'sending'}>
          {status === 'sending' ? 'enviando…' : 'enviar mensagem'}
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path d="M4 12h16M14 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>

        <p className={`form__status form__status--${status}`} role="status" aria-live="polite">
          {status === 'success' && 'Mensagem enviada. Obrigada! Respondo em breve.'}
          {status === 'error' && 'Não foi possível enviar agora. Tente de novo em instantes ou escreva direto pelos contatos abaixo.'}
        </p>
      </div>
    </form>
  );
}
