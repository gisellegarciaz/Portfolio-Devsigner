/**
 * Ponta de caneta (ícone da ferramenta Caneta / pen tool), só contorno.
 * Usa currentColor no traço: a cor vem do CSS de quem usa.
 */
export default function PenIcon({ className }) {
  return (
    <svg
      className={className}
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* corpo da ponta */}
      <path d="M24 4L33 16L36 30L30 38H18L12 30L15 16Z" />
      {/* fenda e furo central */}
      <path d="M24 4V23" />
      <circle cx="24" cy="27.5" r="3.5" />
      {/* base */}
      <rect x="14" y="41" width="20" height="4" rx="1" />
    </svg>
  );
}
