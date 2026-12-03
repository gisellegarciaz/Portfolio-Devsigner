import { useEffect, useState } from 'react';

/**
 * Alterna entre as palavras em loop com efeito de máquina de escrever:
 * espera, apaga letra por letra, digita a próxima.
 * Retorna o texto atual e `busy` (true enquanto apaga/digita, para o cursor parar de piscar).
 */
export function useTypewriter(words, { hold = 2400, erase = 55, pause = 280, type = 95 } = {}) {
  const [text, setText] = useState(words[0]);
  const [busy, setBusy] = useState(false);
  const key = words.join('|');

  useEffect(() => {
    let cancelled = false;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
    const list = key.split('|');

    (async () => {
      let index = 0;
      let current = list[0];
      setText(current);

      while (!cancelled) {
        await sleep(hold);
        if (cancelled) return;
        index = (index + 1) % list.length;

        if (reduce) {
          current = list[index];
          setText(current);
          continue;
        }

        setBusy(true);
        while (current.length && !cancelled) {
          current = current.slice(0, -1);
          setText(current);
          await sleep(erase);
        }
        await sleep(pause);
        for (const char of list[index]) {
          if (cancelled) return;
          current += char;
          setText(current);
          await sleep(type);
        }
        setBusy(false);
      }
    })();

    return () => {
      cancelled = true;
      setBusy(false);
    };
  }, [key, hold, erase, pause, type]);

  return { text, busy };
}
