import { type Locator, type Page } from '@playwright/test';

/** The list of items a user sees after logging in. */
export class InventoryPage {
  readonly items: Locator;
  readonly cartCount: Locator;

  constructor(private readonly page: Page) {
    this.items = page.getByTestId('inventory-item');
    this.cartCount = page.getByTestId('shopping-cart-badge');
  }

  async open() {
    await this.page.goto('inventory.html');
  }

  item(name: string) {
    return this.items.filter({ hasText: name });
  }

  async addItem(name: string) {
    await this.item(name).getByRole('button', { name: 'Add to cart' }).click();
  }
}
