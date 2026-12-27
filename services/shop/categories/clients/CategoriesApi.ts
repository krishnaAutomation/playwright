import { type APIRequestContext } from '@playwright/test';

export type Category = {
  id: string;
  name: string;
  slug: string;
  parent_id: string | null;
};

export class CategoriesApi {
  constructor(private readonly request: APIRequestContext) {}

  async list() {
    return this.request.get('categories');
  }
}
