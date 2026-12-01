import { z } from 'zod';

export const MIN_PASSWORD_LENGTH = 8;

export const loginSchema = z.object({
  email: z.email({ error: 'validation.email' }),
  password: z.string().min(MIN_PASSWORD_LENGTH, { error: 'validation.min' }),
});

export type TLoginInput = z.infer<typeof loginSchema>;
