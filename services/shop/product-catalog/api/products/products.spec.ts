import { type Product } from '../../clients/ProductsApi';
import { test, expect } from '../../fixtures';

test('product details match the product list', async ({ productsApi }) => {
  const list = await productsApi.list();
  expect(list.status()).toBe(200);
  const [first]: Product[] = (await list.json()).data;

  const response = await productsApi.get(first.id);

  expect(response.status()).toBe(200);
  expect(await response.json()).toMatchObject({
    id: first.id,
    name: first.name,
    price: first.price,
  });
});

test('search returns only matching products', async ({ productsApi }) => {
  const response = await productsApi.search('pliers');
  expect(response.status()).toBe(200);

  const products: Product[] = (await response.json()).data;
  expect(products.length).toBeGreaterThan(0);
  for (const product of products) expect(product.name).toMatch(/pliers/i);
});

test('search with no match returns an empty list', async ({ productsApi }) => {
  const response = await productsApi.search('no-such-product-xyz');

  expect(response.status()).toBe(200);
  expect(await response.json()).toMatchObject({ data: [], total: 0 });
});

test('products can be sorted by lowest price', async ({ productsApi }) => {
  const response = await productsApi.list('price,asc');
  expect(response.status()).toBe(200);

  const products: Product[] = (await response.json()).data;
  const prices = products.map(product => product.price);
  expect(prices.length).toBeGreaterThan(1);
  expect(prices).toEqual([...prices].sort((a, b) => a - b));
});

test('missing product returns 404', async ({ productsApi }) => {
  const response = await productsApi.get('does-not-exist');
  expect(response.status()).toBe(404);
});
