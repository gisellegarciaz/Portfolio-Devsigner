import './Footer.css';

export default function Footer() {
  return (
    <footer className="container footer">
      <span>© 2026 Giselle Garcia</span>
      <a className="footer__top" href="#inicio">
        voltar ao topo
        <svg aria-hidden="true" viewBox="0 0 24 24">
          <path d="M12 20V4M5 11l7-7 7 7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </a>
    </footer>
  );
}
