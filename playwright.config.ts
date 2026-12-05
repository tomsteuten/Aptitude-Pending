import { defineConfig } from '@playwright/test';
import { existsSync, readFileSync } from 'node:fs';
export default defineConfig({
  testDir: './tests', fullyParallel: true, workers: 2,
  projects: [
    { name: 'existing-applications', testIgnore: /phase28/, use: { storageState: {
      cookies: [], origins: [{ origin: 'http://127.0.0.1:5173', localStorage: [
        { name: 'aptitude-pending:v22', value: readFileSync('tests/fixtures/prototype27.json', 'utf8') },
      ] }],
    } } },
    { name: 'new-applications', testMatch: /phase28.*\.spec\.ts/ },
  ],
  use: { baseURL: 'http://127.0.0.1:5173', viewport: { width: 1440, height: 1000 },
    launchOptions: { executablePath: process.env.CHROMIUM_PATH || ['/usr/bin/chromium', '/opt/pw-browsers/chromium'].find(p => existsSync(p)), args: ['--no-sandbox'] } },
  webServer: { command: 'npm run dev -- --port 5173 --strictPort', url: 'http://127.0.0.1:5173', reuseExistingServer: !process.env.CI },
});
