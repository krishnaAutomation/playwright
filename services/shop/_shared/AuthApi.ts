import { type APIRequestContext } from '@playwright/test';

export class AuthApi {
  constructor(private readonly request: APIRequestContext) {}

  async login(email: string, password: string) {
    return this.request.post('users/login', { data: { email, password } });
  }

  /** Returns the logged-in user. Leave out the token to check that the API refuses. */
  async currentUser(token?: string) {
    return this.request.get('users/me', {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
  }
}
