import { test, expect } from '@playwright/test';

/**
 * Smoke E2E del front: rutas críticas y estados de error controlados.
 *
 * Los textos esperados salen de las páginas (`src/pages/**`). Si se cambia
 * una copy visible, actualizar acá.
 */
test.describe('Home', () => {
  test('muestra el listado de packs o el estado vacío', async ({ page }) => {
    await page.goto('/');

    await expect(page).toHaveTitle(/OnlysFree/);
    await expect(
      page.getByRole('heading', { name: /^(Featured Models|No Models Found)$/ }),
    ).toBeVisible({ timeout: 30_000 });
    await expect(
      page.getByRole('heading', { name: 'Error Loading Models' }),
    ).toHaveCount(0);
  });

  test('desde la home se abre el detalle del primer producto', async ({ page }) => {
    await page.goto('/');

    const featured = page.getByRole('heading', { name: 'Featured Models' });
    const empty = page.getByRole('heading', { name: 'No Models Found' });
    await expect(featured.or(empty)).toBeVisible({ timeout: 30_000 });

    test.skip(await empty.isVisible(), 'Sin productos publicados en este entorno');

    const firstCard = page.locator('a[href^="/products/detail?id="]').first();
    await firstCard.click();

    await expect(page).toHaveURL(/\/products\/detail\?id=/);
    await expect(
      page.getByRole('button', { name: 'Back', exact: true }),
    ).toBeVisible({ timeout: 30_000 });
    await expect(
      page.getByRole('heading', { name: /Error Loading Product|Product Not Found/ }),
    ).toHaveCount(0);
  });
});

test.describe('Búsqueda', () => {
  test('buscar desde el topbar navega a resultados', async ({ page }) => {
    await page.goto('/');

    const input = page.getByLabel('Search products');
    await expect(input).toBeVisible();
    await input.fill('a');
    await input.press('Enter');

    await expect(page).toHaveURL(/\/search\/query\?term=a/);
    await expect(
      page.getByRole('heading', { name: /Search Results for:/ }),
    ).toBeVisible({ timeout: 30_000 });
    await expect(page.getByRole('heading', { name: 'Search Error' })).toHaveCount(0);
  });
});

test.describe('Streamings', () => {
  test('la página de streams carga sin error', async ({ page }) => {
    await page.goto('/streamings');

    await expect(
      page.getByRole('heading', { name: /^(Featured Streams|No Streams Found)$/ }),
    ).toBeVisible({ timeout: 30_000 });
    await expect(
      page.getByRole('heading', { name: 'Error Loading Streams' }),
    ).toHaveCount(0);
  });
});

test.describe('Detalle', () => {
  test('un producto inexistente muestra el error controlado', async ({ page }) => {
    await page.goto('/products/detail?id=999999999');

    await expect(
      page.getByRole('heading', { name: /Error Loading Product|Product Not Found/ }),
    ).toBeVisible({ timeout: 30_000 });
  });
});
