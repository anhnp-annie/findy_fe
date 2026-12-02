/** User as returned by the backend's GET /auth/me (and the login response). */
export interface IAuthUser {
  id: string;
  name: string;
  email: string;
  roles: string[];
}

export interface ILoginResponse {
  user: IAuthUser;
}

export type TAuthError = 'auth.invalidInput' | 'auth.invalidCredentials';
