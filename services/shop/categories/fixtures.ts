import { test as base } from '../_shared/fixtures';
import { CategoriesApi } from './clients/CategoriesApi';
import { CategoryPage } from './pages/CategoryPage';

type Fixtures = {
  categoryPage: CategoryPage;
  categoriesApi: CategoriesApi;
};

/* Playwright creates these for any test that asks for them by name. */
export const test = base.extend<Fixtures>({
  /* UI */
  categoryPage: async ({ page }, use) => {
    await use(new CategoryPage(page));
  },

  /* API */
  categoriesApi: async ({ apiRequest }, use) => {
    await use(new CategoriesApi(apiRequest));
  },
});

export { expect } from '@playwright/test';
