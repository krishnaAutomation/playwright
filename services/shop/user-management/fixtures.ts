import { randomUUID } from 'crypto';
import { test as base, expect } from '../_shared/fixtures';
import { AuthApi } from '../_shared/AuthApi';
import { adminLogin, apiUse } from '../_shared/service.config';
import { UsersApi, type NewUser } from './clients/UsersApi';
import { AccountPage } from './pages/AccountPage';

type Fixtures = {
  accountPage: AccountPage;
  usersApi: UsersApi;
  newUser: NewUser & { id: string };
};

/* Playwright creates these for any test that asks for them by name. */
export const test = base.extend<Fixtures>({
  /* UI */
  accountPage: async ({ page }, use) => {
    await use(new AccountPage(page));
  },

  /* API: managing users needs an admin, so this does not use the shared login. */
  usersApi: async ({ playwright }, use) => {
    const guest = await playwright.request.newContext({ baseURL: apiUse.baseURL });
    const response = await new AuthApi(guest).login(adminLogin.email, adminLogin.password);
    expect(response.status(), 'The admin login should work').toBe(200);
    const { access_token } = await response.json();
    await guest.dispose();

    const admin = await playwright.request.newContext({
      baseURL: apiUse.baseURL,
      extraHTTPHeaders: { Accept: 'application/json', Authorization: `Bearer ${access_token}` },
    });
    await use(new UsersApi(admin));
    await admin.dispose();
  },

  /* Creates a user before the test and deletes it after the test. */
  newUser: async ({ usersApi }, use) => {
    const id = randomUUID();
    const user: NewUser = {
      first_name: 'Test',
      last_name: 'User',
      dob: '1990-01-01',
      email: `test.${id}@example.com`,
      password: `Pw!${id}Z`,
      address: { street: 'Test street 1', city: 'Vienna', state: 'Vienna', country: 'AT', postal_code: '1010' },
    };
    const response = await usersApi.create(user);
    expect(response.status()).toBe(201);
    const created = await response.json();

    await use({ ...user, id: created.id });

    await usersApi.delete(created.id);
  },
});

export { expect };
