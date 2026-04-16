import puppeteer from 'puppeteer';
import { existsSync, mkdirSync, readdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const screenshotsDir = join(__dirname, 'temporary screenshots');

if (!existsSync(screenshotsDir)) {
  mkdirSync(screenshotsDir, { recursive: true });
}

// Auto-increment screenshot number
function nextScreenshotPath(label = '') {
  const existing = existsSync(screenshotsDir)
    ? readdirSync(screenshotsDir).filter(f => f.endsWith('.png'))
    : [];
  const nums = existing.map(f => parseInt(f.match(/screenshot-(\d+)/)?.[1] ?? '0')).filter(Boolean);
  const next = nums.length ? Math.max(...nums) + 1 : 1;
  const name = label ? `screenshot-${next}-${label}.png` : `screenshot-${next}.png`;
  return join(screenshotsDir, name);
}

const url = process.argv[2] || 'http://localhost:3000';
const label = process.argv[3] || '';

const browser = await puppeteer.launch({
  headless: true,
  args: ['--no-sandbox', '--disable-setuid-sandbox'],
});

const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 2 });
await page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 });

// Wait a moment for fonts and animations to settle
await new Promise(r => setTimeout(r, 800));

const outputPath = nextScreenshotPath(label);
await page.screenshot({ path: outputPath, fullPage: true });

console.log(`Screenshot saved: ${outputPath}`);
await browser.close();
