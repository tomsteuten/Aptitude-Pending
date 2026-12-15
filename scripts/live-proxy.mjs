// Local stand-in for the deployed site, for `playwright.live.config.ts`: forwards /Aptitude-Pending/* to GitHub Pages and,
// like the dev server, redirects other paths under /Aptitude-Pending/. Test-only; never part of the game.
import http from 'node:http';
http.createServer(async (req, res) => {
  if (!req.url.startsWith('/Aptitude-Pending')) { res.writeHead(302, { location: '/Aptitude-Pending' + req.url }); return res.end(); }
  try {
    const r = await fetch('https://tomsteuten.github.io' + req.url);
    const h = {}; r.headers.forEach((v, k) => { if (!['content-encoding','content-length','transfer-encoding'].includes(k)) h[k] = v; });
    res.writeHead(r.status, h); res.end(Buffer.from(await r.arrayBuffer()));
  } catch (e) { res.writeHead(502); res.end(String(e)); }
}).listen(5199, '127.0.0.1');
