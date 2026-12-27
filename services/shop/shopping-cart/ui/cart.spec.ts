import { test, expect } from '../fixtures';

/* "product" comes from the API, so these tests do not depend on a fixed product name. */

test('product can be added to the cart', async ({ product, productPage, cartPage }) => {
  await productPage.open(product.id);
  await expect(productPage.name).toHaveText(product.name);

  await productPage.addToCart(1);
  await expect(productPage.cartCount).toHaveText('1');

  await cartPage.open();
  await expect(cartPage.productTitles).toHaveText([product.name]);
  await expect(cartPage.total).toHaveText(`$${product.price.toFixed(2)}`);
});

test('cart total follows the quantity', async ({ product, productPage, cartPage }) => {
  await productPage.open(product.id);
  await expect(productPage.name).toHaveText(product.name);

  await productPage.addToCart(3);
  await expect(productPage.cartCount).toHaveText('3');

  await cartPage.open();
  await expect(cartPage.quantity).toHaveValue('3');
  await expect(cartPage.total).toHaveText(`$${(product.price * 3).toFixed(2)}`);
});
