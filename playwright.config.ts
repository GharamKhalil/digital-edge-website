import {defineConfig,devices} from '@playwright/test';

export default defineConfig({
  testDir:'./tests/e2e',
  timeout:120000,
  expect:{timeout:10000},
  workers:1,
  reporter:'list',
  // الخادم المحلي: 5173 افتراضيًا، أو E2E_BASE_URL لاختبار نسخة على منفذ آخر.
  use:{baseURL:process.env.E2E_BASE_URL||'http://127.0.0.1:5173',trace:'retain-on-failure',screenshot:'only-on-failure'},
  projects:[
    {name:'chromium',use:{...devices['Desktop Chrome']}},
    {name:'firefox',use:{...devices['Desktop Firefox']}},
    {name:'webkit',use:{...devices['Desktop Safari']}},
  ],
});
