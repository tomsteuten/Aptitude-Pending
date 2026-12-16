import { defineConfig } from 'vite';
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const version: string = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')).version;

function build(): string {
  if (process.env.GITHUB_SHA) return process.env.GITHUB_SHA.slice(0, 7);
  try { return execSync('git rev-parse --short HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim() || 'dev'; } catch { return 'dev'; }
}

export default defineConfig({
  base: '/Aptitude-Pending/',
  define: { __BUILD__: JSON.stringify(build()), __VERSION__: JSON.stringify(version) },
  // Three games: the original at /, the town edition (Northgate) at /town/ (SPEC.md), and the chat game at /chat/
  // (docs/chat/script.md).
  build: { rollupOptions: { input: {
    main: fileURLToPath(new URL('./index.html', import.meta.url)),
    town: fileURLToPath(new URL('./town/index.html', import.meta.url)),
    chat: fileURLToPath(new URL('./chat/index.html', import.meta.url)),
  } } },
});
