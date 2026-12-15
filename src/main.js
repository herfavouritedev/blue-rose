import '@fontsource/cormorant-garamond/400.css';
import '@fontsource/cormorant-garamond/600.css';
import '@fontsource/cormorant-garamond/600-italic.css';
import '@fontsource/plus-jakarta-sans/400.css';
import '@fontsource/plus-jakarta-sans/600.css';
import './styles/main.css';

import { initGate, isSessionUnlocked } from './gate.js';
import { detectInitialTier, probeGateFps } from './perf/governor.js';

let probedFps = 60;
const fpsProbePromise = probeGateFps(650).then((fps) => {
  probedFps = fps;
  return fps;
});

async function loadNotoFonts() {
  await Promise.allSettled([
    import('@fontsource/great-vibes/400.css'),
    import('@fontsource/noto-sans/400.css'),
    import('@fontsource/noto-sans-devanagari/400.css'),
    import('@fontsource/noto-sans-bengali/400.css'),
    import('@fontsource/noto-sans-tamil/400.css'),
    import('@fontsource/noto-sans-telugu/400.css'),
    import('@fontsource/noto-sans-gujarati/400.css'),
    import('@fontsource/noto-sans-gurmukhi/400.css'),
    import('@fontsource/noto-sans-kannada/400.css'),
    import('@fontsource/noto-sans-malayalam/400.css'),
    import('@fontsource/noto-sans-oriya/400.css'),
    import('@fontsource/noto-sans-arabic/400.css'),
    import('@fontsource/noto-sans-hebrew/400.css'),
    import('@fontsource/noto-sans-thai/400.css'),
    import('@fontsource/noto-sans-sc/400.css'),
    import('@fontsource/noto-sans-jp/400.css'),
    import('@fontsource/noto-sans-kr/400.css'),
  ]);
}

async function enterGarden() {
  const gateScreen = document.getElementById('gate-screen');
  const gardenApp = document.getElementById('garden-app');
  gateScreen.hidden = true;
  gardenApp.hidden = false;

  await fpsProbePromise;
  const initialTier = detectInitialTier(probedFps);

  // Lazy-load heavy garden module, language JSON, and multi-script Noto fonts after gate unlock
  const [{ startGarden }, languagesMod] = await Promise.all([
    import('./garden.js'),
    import('./data/languages.json'),
    loadNotoFonts(),
  ]);

  if (document.fonts?.ready) {
    await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1500))]);
  }

  startGarden({
    languages: languagesMod.default,
    initialTier,
  });
}

function registerServiceWorker() {
  if ('serviceWorker' in navigator && import.meta.env.PROD) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }
}

if (isSessionUnlocked()) {
  enterGarden();
} else {
  initGate({ onUnlock: enterGarden });
}

registerServiceWorker();
