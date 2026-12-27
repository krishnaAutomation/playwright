import { type Locator, type Page } from '@playwright/test';

export class CartPage {
  readonly productTitles: Locator;
  readonly quantity: Locator;
  readonly total: Locator;

  constructor(private readonly page: Page) {
    this.productTitles = page.getByTestId('product-title');
    this.quantity = page.getByTestId('product-quantity');
    this.total = page.getByTestId('cart-total');
  }

  async open() {
    await this.page.goto('checkout');
  }
}
