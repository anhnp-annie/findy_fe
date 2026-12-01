export interface ISessionPayload {
  userId: string;
}

/** What the UI may know about the signed-in user (DTO: no email, no secrets). */
export interface ISessionUser {
  id: string;
  name: string;
}

export type TAuthError = 'auth.invalidInput' | 'auth.invalidCredentials';

export interface ILoginResult {
  error: TAuthError;
}
