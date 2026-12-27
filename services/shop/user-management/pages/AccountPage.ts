import { type Locator, type Page } from '@playwright/test';

/** The page a user sees after logging in. */
export class AccountPage {
  readonly title: Locator;
  readonly userMenu: Locator;
  readonly logoutButton: Locator;

  constructor(private readonly page: Page) {
    this.title = page.getByTestId('page-title');
    this.userMenu = page.getByTestId('nav-menu');
    this.logoutButton = page.getByTestId('nav-sign-out');
  }

  async open() {
    await this.page.goto('account');
  }

  async logout() {
    await this.userMenu.click();
    await this.logoutButton.click();
  }
}
