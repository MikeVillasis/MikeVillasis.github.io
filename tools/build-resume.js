// Rebuilds docs/MiguelVillasisResume.pdf from docs/resume/resume.html.
// Usage: node tools/build-resume.js   (needs the `playwright` package with Chromium)
const path = require('path');
const { chromium } = require('playwright');

(async () => {
  const root = path.resolve(__dirname, '..');
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto('file://' + path.join(root, 'docs/resume/resume.html'));
  await page.pdf({
    path: path.join(root, 'docs/MiguelVillasisResume.pdf'),
    format: 'Letter',
    preferCSSPageSize: true,
    printBackground: false,
    displayHeaderFooter: false,
  });
  await browser.close();
})();
