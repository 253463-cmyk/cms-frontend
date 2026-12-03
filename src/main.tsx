import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@shared/view/tokens.css';
import '@core/view/core.css';
import { App } from './App';

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
