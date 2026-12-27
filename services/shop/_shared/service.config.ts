import type { PlaywrightTestConfig } from '@playwright/test';
import { forEnvironment } from '../../_shared/environment';

/* Settings for every module of shop. A module can override them in its own service.config.ts. */

/* The practice shop has only one site, so both environments use it.
   In a real project, each environment has its own addresses. */
const address = forEnvironment({
  qa: { ui: 'https://practicesoftwaretesting.com/', api: 'https://api.practicesoftwaretesting.com/' },
  staging: { ui: 'https://practicesoftwaretesting.com/', api: 'https://api.practicesoftwaretesting.com/' },
});

/* UI tests: Toolshop, a public practice shop. */
const use = {
  baseURL: address.ui,
  testIdAttribute: 'data-test', // getByTestId() looks for data-test="..."
  screenshot: 'on', // 'on', 'only-on-failure' or 'off'
} satisfies PlaywrightTestConfig['use'];

export default use;

/* API tests: the API of the same shop. UI tests also use it to prepare test data. */
export const apiUse = {
  baseURL: address.api,
};

/* The one login that all shop modules share, for UI and API. These are public demo details.
   For a real account, set the environment variables instead of writing the password here. */
export const login = {
  email: process.env.SHOP_USERNAME ?? 'customer@practicesoftwaretesting.com',
  password: process.env.SHOP_PASSWORD ?? 'welcome01',
};

/* Only for managing test users, which a normal user is not allowed to do. */
export const adminLogin = {
  email: process.env.SHOP_ADMIN_USERNAME ?? 'admin@practicesoftwaretesting.com',
  password: process.env.SHOP_ADMIN_PASSWORD ?? 'welcome01',
};
