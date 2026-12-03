/**
 * Envio do formulário de contato. É a ÚNICA função que você precisa ligar a um serviço.
 *
 * Como está:
 *  - Com VITE_FORM_ENDPOINT definido no .env (ex.: Formspree), faz um POST com JSON e funciona.
 *  - Sem endpoint, em desenvolvimento (npm run dev) ela só simula o envio, para você testar os estados.
 *  - Sem endpoint, no site publicado (npm run build), ela falha de propósito. Assim ninguém vê
 *    "mensagem enviada" sem que o e-mail tenha realmente saído.
 *
 * Opção A, Formspree (a mais simples):
 *   1. Crie um formulário em formspree.io e copie a URL (https://formspree.io/f/xxxxxxx).
 *   2. Crie o arquivo .env com: VITE_FORM_ENDPOINT=https://formspree.io/f/xxxxxxx
 *   3. Pronto, não precisa mexer neste arquivo.
 *
 * Opção B, EmailJS (sem backend):
 *   1. npm install @emailjs/browser
 *   2. Troque o bloco "fetch" abaixo por:
 *        import emailjs from '@emailjs/browser';
 *        await emailjs.send('SEU_SERVICE_ID', 'SEU_TEMPLATE_ID',
 *          { from_name: name, reply_to: email, message }, { publicKey: 'SUA_PUBLIC_KEY' });
 *
 * @param {{ name: string, email: string, message: string }} data
 * @returns {Promise<{ ok: true }>} rejeita (throw) se o envio falhar
 */
const ENDPOINT = import.meta.env.VITE_FORM_ENDPOINT;

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function sendMessage({ name, email, message }) {
  if (!ENDPOINT) {
    if (import.meta.env.DEV) {
      console.warn('[sendMessage] VITE_FORM_ENDPOINT não definido: envio simulado (só em desenvolvimento).');
      await wait(900);
      return { ok: true };
    }
    throw new Error('FORM_NOT_CONFIGURED');
  }

  const response = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ name, email, message }),
  });

  if (!response.ok) {
    throw new Error(`FORM_REQUEST_FAILED_${response.status}`);
  }
  return { ok: true };
}
