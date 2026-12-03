import './Marquee.css';

const LINE = 'i design and i code  /  you scroll down and enjoy  /  ';

// Duas metades idênticas: a animação anda 50% e recomeça sem pular
function Half() {
  return (
    <span className="marquee__half">
      {LINE.repeat(4)}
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
