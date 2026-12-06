import { defineConfig } from '@playwright/test';
import { existsSync } from 'node:fs';
export default defineConfig({
  testDir: './tests', fullyParallel: true, workers: 3,
  use: { baseURL: 'http://127.0.0.1:5173/Aptitude-Pending/', viewport: { width: 1280, height: 900 }, trace: 'off',
    launchOptions: { executablePath: process.env.CHROMIUM_PATH || ['/usr/bin/chromium', '/opt/pw-browsers/chromium'].find(p => existsSync(p)), args: ['--no-sandbox'] } },
  webServer: { command: 'npm run dev -- --port 5173 --strictPort', url: 'http://127.0.0.1:5173/Aptitude-Pending/', reuseExistingServer: !process.env.CI },
});
