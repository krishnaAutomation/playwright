import { type Locator, type Page } from '@playwright/test';

/** The details page of one product. */
export class ProductPage {
  readonly name: Locator;
  readonly quantity: Locator;
  readonly addToCartButton: Locator;
  readonly cartCount: Locator;

  constructor(private readonly page: Page) {
    this.name = page.getByTestId('product-name');
    this.quantity = page.getByTestId('quantity');
    this.addToCartButton = page.getByTestId('add-to-cart');
    this.cartCount = page.getByTestId('cart-quantity');
  }

  async open(productId: string) {
    await this.page.goto(`product/${productId}`);
  }

  async addToCart(quantity: number) {
    await this.quantity.fill(String(quantity));
    await this.addToCartButton.click();
  }
}
