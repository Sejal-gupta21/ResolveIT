import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  workers: 1,
  timeout: 45_000,
  expect: { timeout: 10_000 },
  reporter: [['list'], ['html', { open: 'never', outputFolder: 'playwright-report' }]],
  use: {
    baseURL: 'http://127.0.0.1:5175',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: [
    {
      command: 'npm run e2e:server',
      cwd: '../server',
      url: 'http://127.0.0.1:5052/api/health',
      reuseExistingServer: false,
      timeout: 60_000,
      env: {
        NODE_ENV: 'test',
        PORT: '5052',
        CLIENT_ORIGIN: 'http://127.0.0.1:5175',
        MONGODB_URI: 'mongodb://127.0.0.1:27017/resolveit_e2e_test',
        JWT_SECRET: 'resolveit-e2e-secret-at-least-32-characters',
      },
    },
    {
      command: 'npm run e2e:client',
      cwd: '.',
      url: 'http://127.0.0.1:5175',
      reuseExistingServer: false,
      timeout: 60_000,
      env: {
        VITE_API_URL: 'http://127.0.0.1:5052/api',
      },
    },
  ],
})
