import { login } from '../../../_shared/service.config';
import { test, expect } from '../../fixtures';

// These tests check the login itself, so they start as a guest.
test.use({ loggedIn: false });

test('valid login returns a token', async ({ authApi }) => {
  const response = await authApi.login(login.email, login.password);

  expect(response.status()).toBe(200);
  expect(await response.json()).toMatchObject({ access_token: expect.any(String), token_type: 'bearer' });
});

// Uses an unknown email, because wrong passwords could lock the shared account.
test('wrong login is refused', async ({ authApi }) => {
  const response = await authApi.login('nobody@example.com', 'wrong-password');

  expect(response.status()).toBe(401);
  expect(await response.json()).toEqual({ error: 'Unauthorized' });
});

test('token gives access to the current user', async ({ authApi, shopToken }) => {
  const response = await authApi.currentUser(await shopToken());

  expect(response.status()).toBe(200);
  expect(await response.json()).toMatchObject({ email: login.email });
});

test('current user is refused without a token', async ({ authApi }) => {
  const response = await authApi.currentUser();
  expect(response.status()).toBe(401);
});
