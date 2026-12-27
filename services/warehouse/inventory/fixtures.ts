import { test as base } from '../_shared/fixtures';
import { StockApi } from './clients/StockApi';
import { InventoryPage } from './pages/InventoryPage';

type Fixtures = {
  inventoryPage: InventoryPage;
  stockApi: StockApi;
};

/* Playwright creates these for any test that asks for them by name. */
export const test = base.extend<Fixtures>({
  /* UI */
  inventoryPage: async ({ page }, use) => {
    await use(new InventoryPage(page));
  },

  /* API: this practice API needs no login. */
  stockApi: async ({ request }, use) => {
    await use(new StockApi(request));
  },
});

export { expect } from '@playwright/test';
