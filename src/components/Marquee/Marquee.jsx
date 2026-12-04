import './Marquee.css';

// Duas frases que se alternam; a primeira em negrito itálico
const BOLD = 'i design and i code';
const REGULAR = 'you scroll down and enjoy';
const SEP = '  /  ';

// Duas metades idênticas: a animação anda 50% e recomeça sem pular
function Half() {
  return (
    <span className="marquee__half">
      {Array.from({ length: 4 }, (_, i) => (
        <span key={i}>
          <strong className="marquee__bold">{BOLD}</strong>
          {SEP}
          {REGULAR}
          {SEP}
        </span>
      ))}
    </span>
  );
}

export default function Marquee() {
  return (
    <div className="marquee on-accent" aria-hidden="true">
      <div className="marquee__track">
        <Half />
        <Half />
      </div>
    </div>
  );
}
