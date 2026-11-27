import {defineConfig,devices} from '@playwright/test';

export default defineConfig({
  testDir:'./tests/integration',
  timeout:240000,
  expect:{timeout:15000},
  workers:1,
  reporter:'list',
  use:{...devices['Desktop Chrome'],baseURL:'http://127.0.0.1:5185',trace:'retain-on-failure',screenshot:'only-on-failure'},
});
