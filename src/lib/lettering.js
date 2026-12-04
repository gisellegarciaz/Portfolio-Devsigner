/**
 * Prepara o SVG do lettering para ser usado inline (assim ele herda a cor do CSS).
 *  - tira a declaração XML, o id e as medidas fixas;
 *  - se o viewBox for o original (0 0 1089.884 815.718), recorta rente às letras,
 *    para o lettering ficar centralizado com o texto de baixo;
 *  - acrescenta o nome acessível.
 */
export function prepareLettering(raw) {
  const svg = raw
    .replace(/<\?xml[^>]*\?>/i, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .trim();

  return svg.replace(/<svg\b([^>]*)>/i, (_match, attrs) => {
    let a = attrs.replace(/\s(?:width|height|id|class|style)="[^"]*"/gi, '');
    if (/viewBox="0 0 1089\.884 815\.718"/.test(a)) {
      a = a.replace(/viewBox="[^"]*"/, 'viewBox="28 30 1042 772"');
    }
    return `<svg${a} role="img" aria-label="Giselle Garcia" focusable="false" preserveAspectRatio="xMidYMid meet">`;
  });
}
