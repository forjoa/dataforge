import { defineConfig, devices } from '@playwright/test'

/** End-to-end checks of the in-browser Python runner. Pyodide comes from its CDN; Hugging Face is mocked. */
export default defineConfig({
  testDir: 'e2e',
  timeout: 180_000,
  expect: { timeout: 120_000 },
  use: { baseURL: 'http://127.0.0.1:4183', ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
  webServer: {
    command: 'npx next start -p 4183 -H 127.0.0.1',
    url: 'http://127.0.0.1:4183',
    reuseExistingServer: !process.env.CI,
  },
})
