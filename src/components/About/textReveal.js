// Aviso entre o texto (About) e a cena de stickers: a cena só segue da lâmpada em diante
// depois que o texto terminou de aparecer, linha por linha.
let done = false;
const listeners = new Set();

export const textReveal = {
  get done() {
    return done;
  },
  finish() {
    if (done) return;
    done = true;
    listeners.forEach((fn) => fn());
  },
  onDone(fn) {
    if (done) {
      fn();
      return () => {};
    }
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
};
