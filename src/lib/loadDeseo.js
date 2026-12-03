/**
 * Carrega a fonte Deseo se você colocar o arquivo em src/assets/fonts/
 * (aceita .woff2, .woff, .ttf ou .otf; de preferência com "deseo" no nome).
 * Sem o arquivo, o título "vamos conversar?" usa a Playball como substituta
 * (veja --font-contact em styles/global.css).
 */
const files = import.meta.glob('../assets/fonts/*.{woff2,woff,ttf,otf}', {
  eager: true,
  query: '?url',
  import: 'default',
});

export function loadDeseo() {
  const entries = Object.entries(files);
  if (!entries.length || !('FontFace' in window)) return;

  const [, url] = entries.find(([path]) => /deseo/i.test(path)) || entries[0];

  new FontFace('Deseo', `url(${url})`, { display: 'swap' })
    .load()
    .then((font) => document.fonts.add(font))
    .catch(() => {
      /* arquivo inválido: segue com a fonte substituta */
    });
}
