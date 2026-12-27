// Makes framework-architecture.pdf from framework-architecture.html: npm run docs
const path = require('path');
const { pathToFileURL } = require('url');
const { chromium } = require('@playwright/test');

const file = (name) => path.join(__dirname, name);
const footer = '<div style="font:7pt Segoe UI;color:#64748b;width:100%;text-align:right;padding-right:16mm">'
  + 'Page <span class="pageNumber"></span> of <span class="totalPages"></span></div>';

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto(pathToFileURL(file('framework-architecture.html')).href);
  await page.pdf({
    path: file('framework-architecture.pdf'),
    format: 'A4',
    printBackground: true,
    margin: { top: '16mm', bottom: '17mm', left: '16mm', right: '16mm' },
    displayHeaderFooter: true,
    headerTemplate: '<span></span>',
    footerTemplate: footer,
  });
  await browser.close();
})();
