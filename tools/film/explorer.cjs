// The only file that knows how Explore Scilly and Row Scilly work: it opens them in a headless browser and has them draw. Another tool needs only these two things:
//   open({ program, size, density, weather, detail, options, fps, from }) -> a stage
//   stage.warm(seconds), stage.to({ eye, look }), stage.draw(file), stage.step(frames), stage.close()
const { chromium } = require('playwright');

exports.open = async ({ program = 'explore', size: [width, height], density = 1, weather = {}, detail = 0, options = '', fps = 30, from }) => {
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-gpu-watchdog'] });
  const page = await browser.newPage({ viewport: { width: width / density, height: height / density }, deviceScaleFactor: density });
  page.setDefaultTimeout(900000); page.on('pageerror', (e) => console.log('page error:', e.message));
  await page.addInitScript(() => { let s = 1; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; }); // the same film every time
  const q = new URLSearchParams(options); for (const k in weather) q.set(k, weather[k]);
  await page.goto(`${from}/${program}/?shot&go&panel=0&detail=1.6&dpr=${density}&dt=${1 / fps}&${q}`);
  await page.waitForFunction(() => window.__ready || window.__error);
  const wrong = await page.evaluate(() => window.__error && String(window.__error)); if (wrong) throw new Error(wrong);
  await page.addStyleTag({ content: 'body > *:not(#view) { display: none !important } #view *:not(canvas):not(:has(canvas)) { visibility: hidden !important }' });
  await page.evaluate(async (reach) => {
    const g = window.__game, draw = g.sea.render, none = () => {}, wait = (ms) => new Promise((r) => { setTimeout(r, ms); });
    if (reach) g.ctx.reach = reach;
    const settle = async () => { await g.geography.settle?.(); await g.scenery.settle?.(g.ctx.camera); };
    window.__film = {
      async step(n) { g.sea.render = none; for (let i = 0; i < n; i++) { g.frame(); if (i % 30 === 29) await wait(0); } g.sea.render = draw; }, // time goes on without drawing
      to({ eye, look }) { const [x, y, z] = [0, 1, 2].map((i) => eye[i] - look[i]); g.fly.begin([...eye, Math.atan2(x, z), Math.atan2(-y, Math.hypot(x, z))]); },
      async settle() { for (let i = 0; i < 3; i++) { await this.step(1); await settle(); await wait(700); } },
      async draw() { await settle(); g.sea.render = draw; g.frame(); },
      async wash(n) { for (let i = 0; i < n; i += 5) { await this.step(4); g.frame(); await wait(0); } }, // one frame in five is enough for the foam, and takes a fifth of the time
    };
    for (let i = 0; i < 300 && g.sea.ready === false; i++) await wait(100);
  }, detail);
  return {
    page,
    step: (n) => page.evaluate((k) => window.__film.step(k), n),
    to: (at) => page.evaluate((a) => window.__film.to(a), at),
    settle: () => page.evaluate(() => window.__film.settle()),
    // Foam is made as the sea is drawn and takes some seconds to gather: let them go by, drawn very small.
    async warm(seconds) {
      const full = page.viewportSize(), resize = async (size) => {
        await page.setViewportSize(size); // the page hears of it a little later, and its picture is blank until it is drawn again
        await page.waitForFunction(([w, d]) => window.innerWidth === w && document.querySelector('#view canvas').width === Math.floor(w * d), [size.width, density]);
        await page.evaluate(() => new Promise((r) => { requestAnimationFrame(() => requestAnimationFrame(r)); }));
      };
      if (!seconds) return;
      await resize({ width: 96, height: 54 }); await page.evaluate((n) => window.__film.wash(n), Math.round(seconds * fps)); await resize(full);
    },
    async draw(file) { await page.evaluate(() => window.__film.draw()); await page.screenshot({ path: file, timeout: 1800000 }); },
    close: () => browser.close(),
  };
};
