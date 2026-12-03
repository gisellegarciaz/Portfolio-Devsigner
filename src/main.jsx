import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/global.css'; // primeiro, para os estilos dos componentes poderem sobrescrevê-lo
import App from './App.jsx';
import { loadDeseo } from './lib/loadDeseo.js';

loadDeseo();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
