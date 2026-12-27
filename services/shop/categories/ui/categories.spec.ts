import { test, expect } from '../fixtures';

test('user can open a category from the menu', async ({ categoryPage }) => {
  await categoryPage.open();
  await categoryPage.openHandTools();

  await expect(categoryPage.title).toHaveText('Category: Hand Tools');
  await expect(categoryPage.productNames.first()).toBeVisible();
});
