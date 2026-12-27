import { type StockItem } from '../../clients/StockApi';
import { test, expect } from '../../fixtures';

test('every item has a stock code and a valid quantity', async ({ stockApi }) => {
  const response = await stockApi.list(10);
  expect(response.status()).toBe(200);

  const items: StockItem[] = (await response.json()).products;
  expect(items).toHaveLength(10);
  for (const item of items) {
    expect(item.sku, `${item.title} should have a stock code`).toBeTruthy();
    expect(item.stock, `${item.title} should not have negative stock`).toBeGreaterThanOrEqual(0);
  }
});
