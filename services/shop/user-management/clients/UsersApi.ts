import { type APIRequestContext } from '@playwright/test';

export type NewUser = {
  first_name: string;
  last_name: string;
  dob: string;
  email: string;
  password: string;
  address: { street: string; city: string; state: string; country: string; postal_code: string };
};

export class UsersApi {
  constructor(private readonly request: APIRequestContext) {}

  async get(id: string) {
    return this.request.get(`users/${id}`);
  }

  async create(user: NewUser) {
    return this.request.post('users/register', { data: user });
  }

  async update(id: string, changes: Partial<NewUser>) {
    return this.request.patch(`users/${id}`, { data: changes });
  }

  async delete(id: string) {
    return this.request.delete(`users/${id}`);
  }
}
