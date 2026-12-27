import { test as base } from '../_shared/fixtures';
import { ProductsApi } from './clients/ProductsApi';
import { ProductsPage } from './pages/ProductsPage';

type Fixtures = {
  productsPage: ProductsPage;
  productsApi: ProductsApi;
};

/* Playwright creates these for any test that asks for them by name. */
export const test = base.extend<Fixtures>({
  /* UI */
  productsPage: async ({ page }, use) => {
    await use(new ProductsPage(page));
  },

  /* API */
  productsApi: async ({ apiRequest }, use) => {
    await use(new ProductsApi(apiRequest));
  },
});

export { expect } from '@playwright/test';
