import { test as setup, expect } from '@playwright/test';
import { AuthApi } from './AuthApi';
import { adminLogin, apiUse, login } from './service.config';

/* Runs once, before all shop tests. The practice shop is sometimes down for a few minutes,
   so this waits for it. If it stays down, only this check fails and the shop tests do not run. */
const WAIT_MS = 5 * 60 * 1000;

setup('shop is ready', async ({ playwright }) => {
  setup.setTimeout(WAIT_MS + 60_000);
  const request = await playwright.request.newContext({ baseURL: apiUse.baseURL, timeout: 15_000 });
  const authApi = new AuthApi(request);

  await expect(async () => {
    const products = await request.get('products');
    expect(products.status(), 'The shop should list its products').toBe(200);
    expect((await products.json()).data.length, 'The shop should have products').toBeGreaterThan(0);

    for (const { email, password } of [login, adminLogin]) {
      const response = await authApi.login(email, password);
      expect(response.status(), `${email} should be able to log in`).toBe(200);
    }
  }).toPass({ timeout: WAIT_MS, intervals: [5_000, 10_000, 15_000] });

  await request.dispose();
});
