import { type Category } from '../../clients/CategoriesApi';
import { test, expect } from '../../fixtures';

test('category list contains Hand Tools', async ({ categoriesApi }) => {
  const response = await categoriesApi.list();
  expect(response.status()).toBe(200);

  const categories: Category[] = await response.json();
  const handTools = categories.find(category => category.slug === 'hand-tools');
  expect(handTools).toMatchObject({ name: 'Hand Tools', parent_id: null });
});
