import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/inter';
import '@fontsource-variable/outfit';
import 'leaflet/dist/leaflet.css';
import '@photo-sphere-viewer/core/index.css';
import './index.css';
import App from './App';
import { applyPerformanceMode } from './lib/performance';

// Tag the document before React paints so low-power devices never get a first
// frame with the expensive blur effects.
applyPerformanceMode();

const container = document.getElementById('root');
if (!container) throw new Error('Root element missing');

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
