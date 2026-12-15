// Playtest: serves the game, waits for the loading screen and taps in, scans two handles, watches an AI fight at 16x and checks a winner is declared.
// Run with `npm install && npx playwright install chromium && npm test`. Screenshots go to tests/shots/.
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json', '.json': 'application/json' };

function serve() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      let p = decodeURIComponent(req.url.split('?')[0]);
      if (p.endsWith('/')) p += 'index.html';
      const file = path.join(ROOT, p);
      if (!file.startsWith(ROOT) || !fs.existsSync(file)) { res.writeHead(404); return res.end(); }
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
      fs.createReadStream(file).pipe(res);
    }).listen(0, () => resolve(server));
  });
}

(async () => {
  const server = await serve();
  const url = `http://localhost:${server.address().port}/`;
  const shots = path.join(__dirname, 'shots');
  fs.mkdirSync(shots, { recursive: true });
  const browser = await chromium.launch();
  const errors = [];
  let failed = false;
  for (const [name, viewport] of [['phone', { width: 390, height: 844 }], ['desktop', { width: 1280, height: 860 }]]) {
    const page = await browser.newPage({ viewport });
    page.on('pageerror', (e) => errors.push(`${name}: ${e.message}`));
    page.on('response', (r) => { if (r.status() >= 400) errors.push(`${name}: ${r.status()} ${r.url()}`); });
    await page.goto(url);
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(shots, `${name}-0-intro.png`) });
    await page.waitForSelector('#boot.ready', { timeout: 20000 });
    await page.screenshot({ path: path.join(shots, `${name}-0-ready.png`) });
    await page.click('#boot');
    await page.waitForSelector('#boot', { state: 'detached', timeout: 3000 });
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(shots, `${name}-1-title.png`) });
    await page.evaluate(() => {
      document.querySelector('#handle').value = 'player_one';
      document.querySelector('#handle2').value = 'player_two';
      document.querySelector('#paste').value = 'Player One\n@player_one\nindie dev making games 🎮\nJoined March 2012\n512 Following  1,204 Followers\n8,431 posts';
    });
    await page.click('#scanLbl');
    await page.waitForSelector('#cardScr.on', { timeout: 10000 });
    await page.waitForTimeout(800);
    await page.screenshot({ path: path.join(shots, `${name}-2-cards.png`), fullPage: true });
    await page.click('#fightBtn');
    await page.waitForTimeout(4000);
    await page.screenshot({ path: path.join(shots, `${name}-3-fight.png`) });
    await page.evaluate(() => { game.speed = 16; });
    await page.waitForSelector('#result.on', { timeout: 60000 }).catch(() => {});
    const out = await page.evaluate(() => ({ shown: !!game.shown, title: document.querySelector('#rTitle').textContent, share: document.querySelector('#shareBtn').href }));
    await page.screenshot({ path: path.join(shots, `${name}-4-result.png`) });
    const ok = out.shown && /WINS!/.test(out.title) && out.share.startsWith('https://x.com/intent/tweet');
    console.log(`${ok ? 'PASS' : 'FAIL'} ${name}: ${out.title}`);
    if (!ok) failed = true;
    await page.close();
  }
  await browser.close();
  server.close();
  if (errors.length) { console.log('Errors:\n' + errors.join('\n')); failed = true; }
  process.exit(failed ? 1 : 0);
})();
