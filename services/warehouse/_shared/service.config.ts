import type { PlaywrightTestConfig } from '@playwright/test';
import { forEnvironment } from '../../_shared/environment';

/* Settings for every module of warehouse. A module can override them in its own service.config.ts. */

/* The practice sites have only one version, so both environments use it.
   In a real project, each environment has its own addresses. */
const address = forEnvironment({
  qa: { ui: 'https://www.saucedemo.com/', api: 'https://dummyjson.com/' },
  staging: { ui: 'https://www.saucedemo.com/', api: 'https://dummyjson.com/' },
});

/* UI tests: Sauce Demo, a public practice site. */
const use = {
  baseURL: address.ui,
  testIdAttribute: 'data-test', // getByTestId() looks for data-test="..."
  screenshot: 'on', // 'on', 'only-on-failure' or 'off'
} satisfies PlaywrightTestConfig['use'];

export default use;

/* API tests: DummyJSON, a public practice API. */
export const apiUse: PlaywrightTestConfig['use'] = {
  baseURL: address.api,
};

/* The one login that all warehouse modules share. These are public demo details.
   For a real account, set the environment variables instead of writing the password here. */
export const login = {
  username: process.env.WAREHOUSE_USERNAME ?? 'standard_user',
  password: process.env.WAREHOUSE_PASSWORD ?? 'secret_sauce',
};
