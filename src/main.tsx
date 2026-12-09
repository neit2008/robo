import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Prevent third-party browser extension injected scripts (e.g. video sniffers scanning cross-origin iframes)
// from surfacing noisy uncaught SecurityError overlays inside the application.
window.addEventListener(
  'error',
  (event) => {
    const filename = event.filename || '';
    const stack = event.error?.stack || '';
    const message = event.message || '';
    if (
      filename.startsWith('chrome-extension://') ||
      filename.startsWith('moz-extension://') ||
      stack.includes('chrome-extension://') ||
      stack.includes('moz-extension://') ||
      (message.includes('Blocked a frame with origin') &&
        (stack.includes('get-video-src') || stack.includes('video-src-sniff')))
    ) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  },
  true,
);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
