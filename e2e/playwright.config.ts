import { defineConfig, devices } from '@playwright/test';

/**
 * E2E del export estático de OnlysfreePage_AI.
 *
 * `E2E_BASE_URL` define contra qué sitio corren:
 *   - Preview local (docker-compose.qa.yml): http://localhost:8081
 *   - QA:                                    https://ai.onlysfree.com
 *
 * El export inyecta `NEXT_PUBLIC_API_URL` en build time, así que el navegador
 * pega a la API que se haya compilado (QA por defecto en el workflow).
 */
const baseURL = process.env.E2E_BASE_URL ?? 'http://localhost:8081';

export default defineConfig({
  testDir: './tests',
  timeout: 60_000,
  expect: { timeout: 15_000 },
  // La API limita a 60 requests/min por IP y cada página dispara varios
  // fetch: en paralelo la suite se come el cupo y recibe 429. Secuencial
  // tarda ~8s y entra cómoda, incluso con un retry.
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI
    ? [['list'], ['html', { open: 'never' }]]
    : [['list']],
  use: {
    baseURL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
