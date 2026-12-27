import { type APIRequestContext } from '@playwright/test';

export type StockItem = {
  id: number;
  title: string;
  sku: string;
  stock: number;
};

export class StockApi {
  constructor(private readonly request: APIRequestContext) {}

  async list(limit: number) {
    return this.request.get('products', { params: { limit, select: 'title,sku,stock' } });
  }
}
