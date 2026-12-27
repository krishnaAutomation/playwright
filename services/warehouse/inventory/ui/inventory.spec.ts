import { test, expect } from '../fixtures';

test('user can pick an item from the inventory', async ({ inventoryPage }) => {
  await inventoryPage.open();
  await expect(inventoryPage.items).toHaveCount(6);

  await inventoryPage.addItem('Sauce Labs Backpack');

  await expect(inventoryPage.cartCount).toHaveText('1');
  await expect(inventoryPage.item('Sauce Labs Backpack').getByRole('button', { name: 'Remove' })).toBeVisible();
});
