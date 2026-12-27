import { login } from '../../_shared/service.config';
import { test, expect } from '../fixtures';

// The site loads the account page again after a login, which can take longer than the usual 5 seconds.
const afterLogin = { timeout: 15_000 };

test('shared login opens the account page', async ({ accountPage }) => {
  await accountPage.open();

  await expect(accountPage.title).toHaveText('My account');
  await expect(accountPage.userMenu).toBeVisible();
});

test.describe('login page', () => {
  // These tests check the login itself, so they start as a guest.
  test.use({ loggedIn: false });

  test.beforeEach(async ({ loginPage }) => {
    await loginPage.open();
  });

  test('user can log in', async ({ page, loginPage, accountPage }) => {
    await loginPage.login(login.email, login.password);

    await expect(page).toHaveURL(/account/, afterLogin);
    await expect(accountPage.title).toHaveText('My account');
  });

  test('user can log out', async ({ loginPage, accountPage }) => {
    await loginPage.login(login.email, login.password);
    await expect(accountPage.title).toHaveText('My account', afterLogin);
    await accountPage.logout();

    await expect(loginPage.loginButton).toBeVisible();
  });

  // Uses an unknown email, because wrong passwords could lock the shared account.
  test('wrong login shows an error', async ({ loginPage }) => {
    await loginPage.login('nobody@example.com', 'wrong-password');

    await expect(loginPage.errorMessage).toHaveText('Invalid email or password');
  });

  test('empty login shows what is missing', async ({ loginPage }) => {
    await loginPage.loginButton.click();

    await expect(loginPage.emailError).toHaveText('Email is required');
    await expect(loginPage.passwordError).toHaveText('Password is required');
  });
});
