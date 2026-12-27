import { type Locator, type Page } from '@playwright/test';

export class CategoryPage {
  readonly title: Locator;
  readonly productNames: Locator;
  readonly categoriesMenu: Locator;
  readonly handToolsLink: Locator;

  constructor(private readonly page: Page) {
    this.title = page.getByTestId('page-title');
    this.productNames = page.getByTestId('product-name');
    this.categoriesMenu = page.getByTestId('nav-categories');
    this.handToolsLink = page.getByTestId('nav-hand-tools');
  }

  /** Opens the shop's home page. */
  async open() {
    await this.page.goto('./');
  }

  async openHandTools() {
    await this.categoriesMenu.click();
    await this.handToolsLink.click();
  }
}
