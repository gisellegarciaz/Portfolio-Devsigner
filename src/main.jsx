import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/global.css'; // primeiro, para os estilos dos componentes poderem sobrescrevê-lo
import App from './App.jsx';
import { loadDeseo } from './lib/loadDeseo.js';

loadDeseo();

// Só navegadores Chromium (Chrome, Edge, Opera, Arc) aplicam filtro SVG no backdrop-filter.
// Neles o vidro do menu e da esfera ganha distorção; nos outros fica só o desfoque.
if (navigator.userAgentData) document.documentElement.dataset.glass = 'distort';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
