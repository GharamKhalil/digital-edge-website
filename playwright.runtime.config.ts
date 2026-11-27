import {defineConfig,devices} from '@playwright/test';

export default defineConfig({
  testDir:'./tests/runtime',workers:1,timeout:240000,expect:{timeout:15000},reporter:'list',
  use:{baseURL:process.env.RUNTIME_BASE_URL||'http://127.0.0.1:5185',trace:'retain-on-failure'},
  projects:[{name:'chromium',use:{...devices['Desktop Chrome']}},{name:'firefox',use:{...devices['Desktop Firefox']}},{name:'webkit',use:{...devices['Desktop Safari']}}],
});
