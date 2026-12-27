import { test, expect } from '../../fixtures';

/* "newUser" is created before each test and deleted after it. */

test('user can be created', async ({ usersApi, newUser }) => {
  const response = await usersApi.get(newUser.id);

  expect(response.status()).toBe(200);
  // toMatchObject checks only these fields and ignores the others.
  expect(await response.json()).toMatchObject({ first_name: 'Test', last_name: 'User', email: newUser.email });
});

test('user can be updated', async ({ usersApi, newUser }) => {
  const updated = await usersApi.update(newUser.id, { last_name: 'Changed' });
  expect(updated.status()).toBe(200);

  const user = await (await usersApi.get(newUser.id)).json();
  expect(user).toMatchObject({ id: newUser.id, last_name: 'Changed' });
});

test('user can be deleted', async ({ usersApi, newUser }) => {
  const deleted = await usersApi.delete(newUser.id);
  expect(deleted.status()).toBe(204);

  const response = await usersApi.get(newUser.id);
  expect(response.status()).toBe(404);
});

test('missing user returns 404', async ({ usersApi }) => {
  const response = await usersApi.get('does-not-exist');
  expect(response.status()).toBe(404);
});
