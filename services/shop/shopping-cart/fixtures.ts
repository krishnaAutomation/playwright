import { test as base, expect } from '../_shared/fixtures';
import { CartApi } from './clients/CartApi';
import { CartPage } from './pages/CartPage';
import { ProductPage } from './pages/ProductPage';

type Product = {
  id: string;
  name: string;
  price: number;
  in_stock: boolean;
  is_rental: boolean;
  is_location_offer: boolean;
};

type Fixtures = {
  productPage: ProductPage;
  cartPage: CartPage;
  cartApi: CartApi;
  product: Product;
  newCart: { id: string };
};

/* Playwright creates these for any test that asks for them by name. */
export const test = base.extend<Fixtures>({
  /* UI */
  productPage: async ({ page }, use) => {
    await use(new ProductPage(page));
  },
  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },

  /* API */
  cartApi: async ({ apiRequest }, use) => {
    await use(new CartApi(apiRequest));
  },

  /* Test data: a product that can be bought at its normal price. */
  product: async ({ apiRequest }, use) => {
    const response = await apiRequest.get('products');
    expect(response.status()).toBe(200);
    const products: Product[] = (await response.json()).data;
    const product = products.find(p => p.in_stock && !p.is_rental && !p.is_location_offer);
    if (!product) throw new Error('The shop has no suitable product in stock');
    await use(product);
  },

  /* Creates a cart before the test and deletes it after the test. */
  newCart: async ({ cartApi }, use) => {
    const response = await cartApi.create();
    expect(response.status()).toBe(201);
    const { id } = await response.json();

    await use({ id });

    await cartApi.delete(id);
  },
});

export { expect };
