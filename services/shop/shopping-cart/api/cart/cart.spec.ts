import { test, expect } from '../../fixtures';

test('product can be added to a cart', async ({ cartApi, newCart, product }) => {
  const added = await cartApi.addProduct(newCart.id, { product_id: product.id, quantity: 2 });
  expect(added.status()).toBe(200);

  const cart = await (await cartApi.get(newCart.id)).json();
  expect(cart.cart_items).toHaveLength(1);
  expect(cart.cart_items[0]).toMatchObject({ product_id: product.id, quantity: 2 });
});

test('quantity can be changed', async ({ cartApi, newCart, product }) => {
  await cartApi.addProduct(newCart.id, { product_id: product.id, quantity: 1 });

  const changed = await cartApi.changeQuantity(newCart.id, { product_id: product.id, quantity: 5 });
  expect(changed.status()).toBe(200);

  const cart = await (await cartApi.get(newCart.id)).json();
  expect(cart.cart_items[0]).toMatchObject({ product_id: product.id, quantity: 5 });
});

test('product can be removed from a cart', async ({ cartApi, newCart, product }) => {
  await cartApi.addProduct(newCart.id, { product_id: product.id, quantity: 1 });

  const removed = await cartApi.removeProduct(newCart.id, product.id);
  expect(removed.status()).toBe(204);

  const cart = await (await cartApi.get(newCart.id)).json();
  expect(cart.cart_items).toEqual([]);
});

test('adding without a product id is refused', async ({ cartApi, newCart }) => {
  const response = await cartApi.addProduct(newCart.id, { quantity: 1 });

  expect(response.status()).toBe(422);
  const { errors } = await response.json();
  expect(errors).toHaveProperty('product_id');
});

test('deleted cart cannot be found', async ({ cartApi, newCart }) => {
  const deleted = await cartApi.delete(newCart.id);
  expect(deleted.status()).toBe(204);

  const response = await cartApi.get(newCart.id);
  expect(response.status()).toBe(404);
});
