// Proves tapping Replay Intro shows the opening again.
// Usage: node scripts/albie-replay-intro.playwright.cjs <url>
const { chromium } = require(process.env.PLAYWRIGHT_PATH || '/home/box/.dali-tools/node_modules/playwright');
const url = process.argv[2];
if (!url) { console.error('Usage: node scripts/albie-replay-intro.playwright.cjs <url>'); process.exit(2); }
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.addInitScript(() => localStorage.setItem('albie_skip_intro', '1'));
  await page.goto(url, { waitUntil: 'load' });
  await page.locator('#albie2-root .albie2-avatar-btn').waitFor({ state: 'attached' });
  await page.click('#albie2-root .albie2-avatar-btn', { force: true });
  await page.waitForTimeout(900);
  const before = await page.locator('.albie2-panel.albie2-intro').count();
  await page.locator('#albie2-root .albie2-replay').click();
  await page.waitForSelector('.albie2-panel.albie2-intro', { timeout: 3000 });
  const skip = await page.locator('.albie2-skip').boundingBox();
  const close = await page.locator('.albie2-intro-close').boundingBox();
  if (before !== 0) throw new Error('intro was already showing before Replay Intro');
  if (!skip || !close || skip.x >= close.x) throw new Error('Skip Animation is not left of the red X');
  await page.waitForFunction(() => !document.querySelector('.albie2-panel').classList.contains('albie2-intro'), null, { timeout: 12000 });
  const settled = await page.locator('.albie2-panel.albie2-open').count();
  if (settled !== 1) throw new Error('panel did not settle back into chat');
  console.log('Replay Intro showed the opening again and settled back into chat:', url);
  await browser.close();
})().catch(async (e) => { console.error(e.message); process.exit(1); });
