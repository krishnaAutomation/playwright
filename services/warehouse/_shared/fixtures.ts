import { test as base, expect, type BrowserContextOptions } from '@playwright/test';
import { LoginPage } from './LoginPage';
import warehouseUse, { login } from './service.config';

/* Every warehouse module builds its fixtures on this file, so they all share one login. */

type Fixtures = {
  loggedIn: boolean;
};

type WorkerFixtures = {
  warehouseSession: () => Promise<BrowserContextOptions['storageState']>;
};

export const test = base.extend<Fixtures, WorkerFixtures>({
  /* Tests start logged in. To start as a guest: test.use({ loggedIn: false }) */
  loggedIn: [true, { option: true }],

  /* Logs in on the website once per worker and saves the session. */
  warehouseSession: [async ({ browser }, use) => {
    let session: BrowserContextOptions['storageState'];

    await use(async () => {
      if (!session) {
        const page = await browser.newPage({ baseURL: warehouseUse.baseURL, storageState: undefined });
        const loginPage = new LoginPage(page);
        await loginPage.open();
        await loginPage.login(login.username, login.password);
        await expect(page, 'The shared warehouse login should work').toHaveURL(/inventory/);
        session = await page.context().storageState();
        await page.close();
      }
      return session;
    });
  }, { scope: 'worker' }],

  /* UI: the browser opens with the shared login already saved in it. */
  storageState: async ({ loggedIn, warehouseSession, storageState }, use) => {
    await use(loggedIn ? await warehouseSession() : storageState);
  },
});

export { expect };
