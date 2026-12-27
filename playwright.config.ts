import { defineConfig, devices, type PlaywrightTestConfig } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import { testEnv } from './services/_shared/environment';

/* services/<application>/<module>/ holds the tests of one module, in ui/ and api/.
   Folders that start with "_", such as _shared, are not modules. */
const servicesDir = path.join(__dirname, 'services');
const foldersIn = (dir: string) => fs.readdirSync(dir, { withFileTypes: true })
  .filter(entry => entry.isDirectory() && !entry.name.startsWith('_'))
  .map(entry => entry.name);
const applications = foldersIn(servicesDir);
const modules = applications.flatMap(application =>
  foldersIn(path.join(servicesDir, application)).map(module => ({
    application,
    name: `${application}-${module}`,
    dir: path.join(servicesDir, application, module),
    sharedDir: path.join(servicesDir, application, '_shared'),
  })));

/* Settings from services/<application>/_shared/service.config.ts, for all modules of an application,
   and from <module>/service.config.ts, for one module. Both win over the shared "use" below.
   "default" is for all of the module's tests, and "apiUse" adds to it for the tests in api/. */
type ServiceConfig = {
  default?: PlaywrightTestConfig['use'];
  apiUse?: PlaywrightTestConfig['use'];
};
const loadServiceConfig = (dir: string): ServiceConfig => {
  const file = path.join(dir, 'service.config.ts');
  return fs.existsSync(file) ? require(file) : {};
};

/* Applications with a check in _shared/ready.setup.ts, which runs before all tests of that application. */
const withReadyCheck = applications.filter(application =>
  fs.existsSync(path.join(servicesDir, application, '_shared', 'ready.setup.ts')));

/* UI tests use Chromium locally. CI, or ALL_BROWSERS=1, adds Firefox and WebKit. */
const allBrowsers = !!process.env.CI || process.env.ALL_BROWSERS === '1';

/* What to save for the report: 'all' = pass and fail, 'fail' = failures only, 'off' = never */
type Capture = 'all' | 'fail' | 'off';

const capture = {
  screenshot: (process.env.SCREENSHOT ?? 'all') as Capture,
  video: (process.env.VIDEO ?? 'off') as Capture,
  trace: (process.env.TRACE ?? 'fail') as Capture,
};

const screenshotMode = { all: 'on', fail: 'only-on-failure', off: 'off' } as const;
const recordMode = { all: 'on', fail: 'retain-on-failure', off: 'off' } as const;

/* SCREENSHOT, VIDEO and TRACE, when set for a run, also win over service.config.ts. */
const envUse: PlaywrightTestConfig['use'] = {
  ...(process.env.SCREENSHOT ? { screenshot: screenshotMode[capture.screenshot] } : {}),
  ...(process.env.VIDEO ? { video: recordMode[capture.video] } : {}),
  ...(process.env.TRACE ? { trace: recordMode[capture.trace] } : {}),
};

export default defineConfig({
  testDir: './services',
  /* Run tests in files in parallel */
  fullyParallel: true,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  /* Opt out of parallel tests on CI. */
  workers: process.env.CI ? 1 : undefined,
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  reporter: [
    ['list'],
    ['html', { open: 'never' }],
    /* The Allure report shows which environment was tested. */
    ['allure-playwright', { resultsDir: 'allure-results', environmentInfo: { Environment: testEnv } }],
  ],
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    /* What to capture. Change the defaults in "capture" at the top of this file. */
    screenshot: screenshotMode[capture.screenshot],
    video: recordMode[capture.video],
    trace: recordMode[capture.trace],

    /* SLOW_MO=500 waits half a second after each browser action, to follow a headed run. */
    launchOptions: { slowMo: Number(process.env.SLOW_MO ?? 0) },
  },

  /* Created from the folders: shop-product-catalog-ui, shop-product-catalog-api, ... */
  projects: [
    ...withReadyCheck.map(application => ({
      name: `${application}-ready`,
      testDir: path.join(servicesDir, application, '_shared'),
      testMatch: 'ready.setup.ts',
    })),
    ...modules.flatMap(({ application, name, dir, sharedDir }) => {
      const ui = path.join(dir, 'ui');
      const api = path.join(dir, 'api');
      const shared = loadServiceConfig(sharedDir);
      const own = loadServiceConfig(dir);
      const config: ServiceConfig = {
        default: { ...shared.default, ...own.default },
        apiUse: { ...shared.apiUse, ...own.apiUse },
      };
      const serviceUse = { ...config.default, ...envUse };
      const dependencies = withReadyCheck.includes(application) ? [`${application}-ready`] : [];
      return [
        { name: `${name}-api`, testDir: api, dependencies, use: { ...config.default, ...config.apiUse, ...envUse } },
        { name: `${name}-ui`, testDir: ui, dependencies, use: { ...devices['Desktop Chrome'], ...serviceUse } },
        ...(allBrowsers ? [
          { name: `${name}-ui-firefox`, testDir: ui, dependencies, use: { ...devices['Desktop Firefox'], ...serviceUse } },
          { name: `${name}-ui-webkit`, testDir: ui, dependencies, use: { ...devices['Desktop Safari'], ...serviceUse } },
        ] : []),
      ];
    }),
  ],
});
