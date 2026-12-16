import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

// Fuentes auto-alojadas (SIL OFL 1.1) — ver docs/assets.md
// Solo subset latin: cubre pt, en, es y fr (á ã ç ñ œ « ») y evita cargar @font-face de otros alfabetos.
import '@fontsource/bungee/latin-400.css';
// Texto: grotesca variable con ink traps (ejes peso + tamaño óptico; ~77 KB latin)
import '@fontsource-variable/bricolage-grotesque/opsz.css';

// Orden fijo: tokens → base → utilidades → efectos
import './styles/tokens.css';
import './styles/base.css';
import './styles/utilities.css';
import './styles/fx.css';

import './i18n';
import App from './App.jsx';
import { ErrorBoundary } from './components/layout/ErrorBoundary/ErrorBoundary.jsx';
import { finishPreloader } from './boot/finishPreloader.js';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
);

// Pantalla de carga (index.html): se llena, se va cuando la app pintó y deja la firma en el header
finishPreloader();
