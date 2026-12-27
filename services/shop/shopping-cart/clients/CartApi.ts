import { type APIRequestContext } from '@playwright/test';

export class CartApi {
  constructor(private readonly request: APIRequestContext) {}

  async create() {
    return this.request.post('carts');
  }

  async get(cartId: string) {
    return this.request.get(`carts/${cartId}`);
  }

  /** Leave out the product id to check that the API refuses the request. */
  async addProduct(cartId: string, item: { product_id?: string; quantity: number }) {
    return this.request.post(`carts/${cartId}`, { data: item });
  }

  async changeQuantity(cartId: string, item: { product_id: string; quantity: number }) {
    return this.request.put(`carts/${cartId}/product/quantity`, { data: item });
  }

  async removeProduct(cartId: string, productId: string) {
    return this.request.delete(`carts/${cartId}/product/${productId}`);
  }

  async delete(cartId: string) {
    return this.request.delete(`carts/${cartId}`);
  }
}
