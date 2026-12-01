import { randomBytes } from 'node:crypto';

import nextJest from 'next/jest.js';

import type { Config } from 'jest';

// Test-only env, generated per run (never real secrets). Set before next/jest loads
// next.config.ts (which validates env); Jest workers inherit it.
process.env.SESSION_SECRET ??= randomBytes(32).toString('hex');
process.env.AUTH_DEMO_EMAIL ??= 'demo@example.com';
process.env.AUTH_DEMO_PASSWORD ??= randomBytes(8).toString('hex');

const createJestConfig = nextJest({ dir: './' });

const config: Config = {
  testEnvironment: 'jest-fixed-jsdom',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
    '^server-only$': '<rootDir>/src/test-utils/empty-module.ts',
  },
  testPathIgnorePatterns: [
    '<rootDir>/.next/',
    '<rootDir>/node_modules/',
    '<rootDir>/.claude/',
    '<rootDir>/e2e/',
  ],
  collectCoverageFrom: ['src/**/*.{ts,tsx}', '!src/**/index.ts', '!src/test-utils/**'],
};

/** ESM-only packages that Jest (CommonJS) must transform. */
const ESM_PACKAGES = [
  '@t3-oss',
  'nuqs',
  'jose',
  'rettime',
  'until-async',
  '@open-draft',
  '@mswjs',
  'headers-polyfill',
  'set-cookie-parser',
];

const jestConfig = async (): Promise<Config> => {
  const nextConfig = await createJestConfig(config)();
  return {
    ...nextConfig,
    transformIgnorePatterns: [
      `/node_modules/(?!(${ESM_PACKAGES.join('|')})/)`,
      '^.+\\.module\\.(css|sass|scss)$',
    ],
  };
};

export default jestConfig;
