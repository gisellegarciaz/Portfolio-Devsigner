# Giselle Garcia · landing do portfólio

Vite + React 18, sem outras dependências.

```bash
npm install
npm run dev      # desenvolvimento
npm run build    # site pronto em dist/
```

## Onde eu preencho o conteúdo

| O quê | Onde |
| --- | --- |
| Experiência e formação (3 linhas do painel creme) | `src/data/experience.js` |
| Projetos do carrossel e o último card ("ver todos") | `src/data/projects.js` |
| E-mail, LinkedIn, Behance, GitHub e nome do arquivo do CV | `src/data/contact.js` |
| Cor de destaque do site inteiro | `--accent` em `src/styles/global.css` |
| Lettering "Giselle Garcia" | `src/assets/giselle-lettering.svg` (já veio o seu; troque o arquivo se mudar) |
| Fonte Deseo do "vamos conversar?" | `src/assets/fonts/` (`.woff2`, `.woff`, `.ttf` ou `.otf`). Sem ela, usa a Playball |
| CV em PDF | `public/cv-giselle-garcia.pdf` |
| Imagens dos projetos | `public/` e o caminho em `image` no `projects.js` |
| Textos entre `[colchetes]` | são placeholders: procure por `[` nos arquivos de `src/data` |

As palavras que se alternam em "creative ___" (designer ⇄ developer) ficam em `ROLES`, no começo de `src/components/Hero/Hero.jsx`. O efeito é o componente `RoleTypewriter` (`<RoleTypewriter prefix="creative" words={ROLES} />`); a velocidade pode ser ajustada pela prop `timing={{ hold, erase, pause, type }}`. Os outros textos do hero (as 6 palavras e os trechos de código da lupa) ficam em `src/components/LensCluster/LensCluster.jsx`, no começo do arquivo.

## Ligar o formulário de contato

Tudo passa por `sendMessage()` em `src/lib/sendMessage.js`.

- **Formspree (mais simples):** crie um formulário em formspree.io, copie a URL e crie um arquivo `.env` (use o `.env.example` como modelo) com `VITE_FORM_ENDPOINT=https://formspree.io/f/xxxxxxx`. Não precisa mexer no código.
- **EmailJS:** `npm install @emailjs/browser` e troque o `fetch` em `sendMessage.js` pelo bloco `emailjs.send(...)` que está nos comentários do arquivo.

Enquanto não houver endpoint, o `npm run dev` simula o envio (para você ver os estados), mas o site publicado mostra erro de propósito, para ninguém achar que a mensagem foi enviada sem ter saído.

## Estrutura

```
src/
  components/  Nav, Hero, LensCluster, RoleTypewriter, Marquee, Experience, Projects, CvContact, Footer
  data/        experience.js, projects.js, contact.js
  lib/         sendMessage.js, loadDeseo.js, lettering.js
  assets/      giselle-lettering.svg, fonts/
  styles/      global.css (tokens, fundo, granulado)
public/        cv-giselle-garcia.pdf
```

## Notas

- **Sem GSAP.** A lupa e o carrossel usam só pointer events e `requestAnimationFrame`: funciona com mouse, toque e teclado sem dependência extra. Se um dia quiser `Draggable`/`inertia`, a lógica está concentrada em `LensCluster.jsx`.
- **Hero de uma tela só:** o `.hero` tem `height: 100svh` e a lupa e o lettering são dimensionados pela altura que sobra (`Hero.css` e `LensCluster.css`). Se mudar o espaço da nav, ajuste o `padding-block` do `.hero`. A área por onde a lupa anda está em `LIMITS`, em `LensCluster.jsx`.
- **Cards sempre retos:** não há `rotate`, `skew` ou tilt em nenhum card, nem no hover. (Os únicos `rotate` do projeto estão desenhados dentro do SVG da lupa: o cabo a 45° e o reflexo do vidro.)
- **Acessibilidade:** links e botões reais, foco com contorno de 2px, rótulos visíveis nos campos, animações desligadas com `prefers-reduced-motion`. A lupa também move com as setas do teclado.
