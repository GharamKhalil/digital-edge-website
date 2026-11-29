// قياس مخبري محلي على بناء الإنتاج: LCP وCLS وحجم المنقول وعدد الطلبات، بوسيط عدة مرات.
// ليس Lighthouse ولا قياسًا ميدانيًا (لا INP): شبكة محلية على جهاز التطوير. للمقارنة قبل التعديل وبعده في البيئة نفسها.
// الاستخدام: node scripts/measure-performance.mjs http://127.0.0.1:5185 [عدد المرات] [ملف JSON]
import {writeFileSync} from 'node:fs';
import {chromium, devices} from '@playwright/test';

const origin = process.argv[2] || 'http://127.0.0.1:5185';
if (!['127.0.0.1', 'localhost'].includes(new URL(origin).hostname)) throw Error('Local QA only');
const runs = Number(process.argv[3] || 3);
const pages = ['/?lang=ar', '/services?lang=ar', '/work?lang=ar', '/work/concepts/smile-clinic?lang=ar', '/project-builder?lang=ar'];
const profiles = {desktop: {viewport: {width: 1440, height: 900}}, mobile: devices['Pixel 7']};
const median = values => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];

const browser = await chromium.launch();
const results = [];
for (const [profile, options] of Object.entries(profiles)) for (const path of pages) {
  const samples = [];
  for (let run = 0; run < runs; run++) {
    const context = await browser.newContext(options);
    const page = await context.newPage();
    const session = await context.newCDPSession(page);
    await session.send('Network.enable');
    let bytes = 0, requests = 0;
    session.on('Network.requestWillBeSent', () => requests++);
    session.on('Network.loadingFinished', event => { bytes += event.encodedDataLength; });
    await page.addInitScript(() => {
      window.__vitals = {lcp: 0, cls: 0};
      new PerformanceObserver(list => { for (const entry of list.getEntries()) window.__vitals.lcp = entry.startTime; }).observe({type: 'largest-contentful-paint', buffered: true});
      new PerformanceObserver(list => { for (const entry of list.getEntries()) if (!entry.hadRecentInput) window.__vitals.cls += entry.value; }).observe({type: 'layout-shift', buffered: true});
    });
    await page.goto(origin + path, {waitUntil: 'load', timeout: 120000});
    await page.waitForTimeout(3000);
    samples.push({...await page.evaluate(() => window.__vitals), kb: bytes / 1024, requests});
    await context.close();
  }
  const row = {profile, path, lcpMs: Math.round(median(samples.map(s => s.lcp))), cls: Number(median(samples.map(s => s.cls)).toFixed(3)), transferKB: Math.round(median(samples.map(s => s.kb))), requests: median(samples.map(s => s.requests))};
  results.push(row);
  console.log(JSON.stringify(row));
}
await browser.close();
if (process.argv[4]) writeFileSync(process.argv[4], JSON.stringify({origin, runs, measuredAt: new Date().toISOString(), results}, null, 2));
