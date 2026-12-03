import { useTypewriter } from './useTypewriter.js';
import './RoleTypewriter.css';

/**
 * Texto com efeito de máquina de escrever: "creative designer" apaga e vira
 * "creative developer", em loop.
 *
 * Props
 *  - prefix  texto fixo antes da palavra animada (ex.: "creative")
 *  - words   palavras que se alternam (ex.: ['designer', 'developer'])
 *  - timing  opcional: { hold, erase, pause, type } em milissegundos
 *
 * Herda fonte, tamanho e cor do elemento pai. Leitores de tela leem a frase
 * completa uma única vez, sem acompanhar letra por letra.
 */
export default function RoleTypewriter({ prefix = '', words, timing }) {
  const { text, busy } = useTypewriter(words, timing);

  return (
    <span className="role-typewriter" data-busy={busy ? '' : undefined}>
      <span className="visually-hidden">
        {prefix} {words.join(' e ')}
      </span>
      <span aria-hidden="true">
        {prefix} {text}
        <span className="role-typewriter__caret" />
      </span>
    </span>
  );
}
