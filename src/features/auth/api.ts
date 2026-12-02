import { apiClient } from '@/lib';

import { AUTH_ENDPOINTS } from './config';

import type { TLoginInput } from './schemas';
import type { ILoginResponse } from './types';

/** Browser → backend. The backend answers with Set-Cookie (httpOnly access/refresh tokens). */
export const login = async (input: TLoginInput): Promise<ILoginResponse> =>
  apiClient(AUTH_ENDPOINTS.login, { method: 'POST', body: JSON.stringify(input) });

export const logout = async (): Promise<void> =>
  apiClient(AUTH_ENDPOINTS.logout, { method: 'POST', body: '{}' });
