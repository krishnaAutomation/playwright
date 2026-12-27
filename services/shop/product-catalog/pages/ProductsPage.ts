import { type Locator, type Page } from '@playwright/test';

export class ProductsPage {
  readonly names: Locator;
  readonly prices: Locator;
  readonly searchBox: Locator;
  readonly searchButton: Locator;
  readonly sortList: Locator;

  constructor(private readonly page: Page) {
    this.names = page.getByTestId('product-name');
    this.prices = page.getByTestId('product-price');
    this.searchBox = page.getByTestId('search-query');
    this.searchButton = page.getByTestId('search-submit');
    this.sortList = page.getByTestId('sort');
  }

  /** Opens the shop and waits until the products are loaded. */
  async open() {
    await this.page.goto('./');
    await this.names.first().waitFor();
  }

  async search(text: string) {
    await this.searchBox.fill(text);
    await this.searchButton.click();
  }

  async sortBy(option: string) {
    await this.sortList.selectOption({ label: option });
  }

  /** Reads the prices as numbers: "$14.15" becomes 14.15. */
  async priceValues(): Promise<number[]> {
    const texts = await this.prices.allInnerTexts();
    return texts.map(text => Number(text.replace('$', '')));
  }
}
