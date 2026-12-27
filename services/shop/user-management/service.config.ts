import type { PlaywrightTestConfig } from '@playwright/test';

/* Only what differs from ../_shared/service.config.ts. The address and login come from there. */
const use: PlaywrightTestConfig['use'] = {
  video: 'on', // 'on', 'retain-on-failure' or 'off'
};

export default use;
