import { createEnv } from '@t3-oss/env-nextjs';
import { z } from 'zod';

const MIN_SECRET_LENGTH = 32;
const MIN_PASSWORD_LENGTH = 8;

export const env = createEnv({
  server: {
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace']).default('info'),
    // Signs the session cookie. Generate with: openssl rand -hex 32
    SESSION_SECRET: z.string().min(MIN_SECRET_LENGTH),
    // Demo account until a real user store is wired in. Leave empty to disable demo login.
    AUTH_DEMO_EMAIL: z.email().optional(),
    AUTH_DEMO_PASSWORD: z.string().min(MIN_PASSWORD_LENGTH).optional(),
  },
  client: {
    NEXT_PUBLIC_APP_URL: z.url().optional(),
    NEXT_PUBLIC_API_URL: z.string().default(''),
  },
  runtimeEnv: {
    NODE_ENV: process.env.NODE_ENV,
    LOG_LEVEL: process.env.LOG_LEVEL,
    SESSION_SECRET: process.env.SESSION_SECRET,
    AUTH_DEMO_EMAIL: process.env.AUTH_DEMO_EMAIL,
    AUTH_DEMO_PASSWORD: process.env.AUTH_DEMO_PASSWORD,
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
  },
  emptyStringAsUndefined: true,
  skipValidation: process.env.SKIP_ENV_VALIDATION === 'true',
});
