import { test, expect } from '../fixtures';

test.beforeEach(async ({ productsPage }) => {
  await productsPage.open();
});

test('search shows only matching products', async ({ productsPage }) => {
  await productsPage.search('pliers');

  // The list loads again after a search, so keep checking until it is right.
  await expect(async () => {
    const names = await productsPage.names.allInnerTexts();
    expect(names.length).toBeGreaterThan(0);
    for (const name of names) expect(name).toMatch(/pliers/i);
  }).toPass({ timeout: 10_000 });
});

test('products can be sorted by lowest price', async ({ productsPage }) => {
  await productsPage.sortBy('Price (Low - High)');

  await expect(async () => {
    const prices = await productsPage.priceValues();
    expect(prices.length).toBeGreaterThan(1);
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  }).toPass({ timeout: 10_000 });
});
