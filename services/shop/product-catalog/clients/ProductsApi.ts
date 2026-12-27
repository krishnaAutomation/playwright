import { type APIRequestContext } from '@playwright/test';

export type Product = {
  id: string;
  name: string;
  price: number;
};

export class ProductsApi {
  constructor(private readonly request: APIRequestContext) {}

  /** Example of sort: "price,asc" */
  async list(sort?: string) {
    return this.request.get('products', { params: sort ? { sort } : {} });
  }

  async get(id: string) {
    return this.request.get(`products/${id}`);
  }

  async search(text: string) {
    return this.request.get('products/search', { params: { q: text } });
  }
}
