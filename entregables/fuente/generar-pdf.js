// Convierte los HTML de esta carpeta en PDF. Requiere Playwright (npm i playwright; npx playwright install chromium).
// Uso: node generar-pdf.js presentacion   |   node generar-pdf.js reporte
const { chromium } = require('playwright');
const path = require('path');
const nombre = process.argv[2];
const presentacion = nombre === 'presentacion';
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  await p.goto('file://' + path.resolve(__dirname, nombre + '.html'));
  await p.pdf({
    path: path.resolve(__dirname, '..', nombre + '.pdf'),
    printBackground: true,
    ...(presentacion
      ? { width: '1280px', height: '720px' }
      : { format: 'A4', margin: { top: '22mm', bottom: '22mm', left: '22mm', right: '22mm' },
          displayHeaderFooter: true, headerTemplate: '<span></span>',
          footerTemplate: '<div style="font-size:9px;width:100%;text-align:center;color:#666"><span class="pageNumber"></span> / <span class="totalPages"></span></div>' }),
  });
  await b.close();
})();
