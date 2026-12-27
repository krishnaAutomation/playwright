import { test as base, expect, type APIRequestContext } from '@playwright/test';
import { AuthApi } from './AuthApi';
import { LoginPage } from './LoginPage';
import shopUse, { apiUse, login } from './service.config';

/* Every shop module builds its fixtures on this file, so they all share one login. */

type Fixtures = {
  loggedIn: boolean;
  apiRequest: APIRequestContext;
  authApi: AuthApi;
  loginPage: LoginPage;
};

type WorkerFixtures = {
  /** Returns a valid token for the shared login. */
  shopToken: () => Promise<string>;
};

/* The shop's tokens stop working after 5 minutes, so get a new one after 4. */
const TOKEN_LIFETIME_MS = 4 * 60 * 1000;

export const test = base.extend<Fixtures, WorkerFixtures>({
  /* Tests start logged in. To start as a guest: test.use({ loggedIn: false }) */
  loggedIn: [true, { option: true }],

  /* Logs in once per worker, not once per test. */
  shopToken: [async ({ playwright }, use) => {
    const request = await playwright.request.newContext({ baseURL: apiUse.baseURL });
    let token = '';
    let createdAt = 0;

    await use(async () => {
      if (!token || Date.now() - createdAt > TOKEN_LIFETIME_MS) {
        const response = await new AuthApi(request).login(login.email, login.password);
        expect(response.status(), 'The shared shop login should work').toBe(200);
        token = (await response.json()).access_token;
        createdAt = Date.now();
      }
      return token;
    });

    await request.dispose();
  }, { scope: 'worker' }],

  /* UI: the browser opens with the shared login already saved in it. */
  storageState: async ({ loggedIn, shopToken, storageState }, use) => {
    if (!loggedIn) return use(storageState);
    await use({
      cookies: [],
      origins: [{
        origin: new URL(shopUse.baseURL).origin,
        localStorage: [{ name: 'auth-token', value: await shopToken() }],
      }],
    });
  },

  /* API: sends the shared login with every request. Works in UI tests too. */
  apiRequest: async ({ playwright, loggedIn, shopToken }, use) => {
    const context = await playwright.request.newContext({
      baseURL: apiUse.baseURL,
      extraHTTPHeaders: {
        Accept: 'application/json',
        ...(loggedIn ? { Authorization: `Bearer ${await shopToken()}` } : {}),
      },
    });
    await use(context);
    await context.dispose();
  },

  authApi: async ({ apiRequest }, use) => {
    await use(new AuthApi(apiRequest));
  },
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
});

export { expect };
