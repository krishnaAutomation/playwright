/* The environments the tests can run against. Choose one with TEST_ENV; without it, qa is used.
   To add one, add its name here. TypeScript then shows every service.config.ts that needs its address. */
const environments = ['qa', 'staging'] as const;

type Environment = typeof environments[number];

const chosen = process.env.TEST_ENV || 'qa';
if (!environments.includes(chosen as Environment))
  throw new Error(`Unknown TEST_ENV "${chosen}". Use one of: ${environments.join(', ')}`);

export const testEnv = chosen as Environment;

/** Returns the settings of the chosen environment. */
export function forEnvironment<T>(settings: Record<Environment, T>): T {
  return settings[testEnv];
}
