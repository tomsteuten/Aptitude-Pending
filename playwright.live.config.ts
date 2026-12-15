// Runs the suite against the deployed site (GitHub Pages) through scripts/live-proxy.mjs.
// npx playwright test -c playwright.live.config.ts tests/town/journey.spec.ts --trace off
// Specs that read development-only hooks (window.__sound, __rollCues) fail here by design.
import base from './playwright.config';
import { defineConfig } from '@playwright/test';
export default defineConfig({
  ...base,
  webServer: { command: 'node scripts/live-proxy.mjs', url: 'http://127.0.0.1:5199/Aptitude-Pending/', reuseExistingServer: false },
  use: { ...base.use, baseURL: 'http://127.0.0.1:5199' },
});
