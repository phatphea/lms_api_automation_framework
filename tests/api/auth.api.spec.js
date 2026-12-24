const { randomUUID } = require('node:crypto');
const { test, expect } = require('../fixtures/api.fixture');
const endpoints = require('../../src/api/endpoints.json');
const {
  expectClientError,
  expectJsonSuccess,
  expectSuccessStatus,
  findRecordId,
  loginCredentials,
  requireLive,
  testIds,
} = require('../helpers/feature-api');
const { extractBearerToken } = require('../../src/api/token-extractor');

test.describe('Authentication API', () => {
  test('login accepts configured valid credentials and returns a bearer token', async ({ authApi }) => {
    requireLive(test);
    const response = await authApi.login({
      SystemID: loginCredentials.systemId,
      Username: loginCredentials.username,
      Password: loginCredentials.password,
    });
    expectSuccessStatus(response, expect, [200]);
    expect(extractBearerToken(await response.json())).toBeTruthy();
  });

  test('login rejects invalid credentials', async ({ authApi }) => {
    requireLive(test, { authenticated: false });
    const response = await authApi.login({
      SystemID: '__invalid_system__',
      Username: `invalid-${randomUUID()}`,
      Password: '__invalid_password__',
    });
    await expectClientError(response, expect);
  });

  test('handheld login accepts the configured account', async ({ authApi }) => {
    requireLive(test);
    const response = await authApi.handheldLogin({
      SystemID: loginCredentials.systemId,
      Username: loginCredentials.username,
      Password: loginCredentials.password,
    });
    expectSuccessStatus(response, expect, [200]);
    expect(extractBearerToken(await response.json())).toBeTruthy();
  });

  test('refresh token succeeds for the authenticated session', async ({ authenticatedApi }) => {
    requireLive(test);
    const response = await authenticatedApi.send(endpoints['auth.refreshToken']);
    await expectJsonSuccess(response, expect);
  });

  test('user registration, update, invalid password change, and void affect only a newly created user',
    async ({ authenticatedApi }) => {
      requireLive(test, { mutation: true, ids: ['groupId', 'locationId'] });

      const suffix = randomUUID().replace(/-/g, '').slice(0, 12);
      const username = `pw_${suffix}`;
      const initialPassword = `Pw-${suffix}-Aa1!`;
      const user = {
        SystemID: loginCredentials.systemId,
        UserGroupID: Number(testIds.groupId),
        FullName: `Playwright ${suffix}`,
        Email: `${username}@example.invalid`,
        Phone: '0000000000',
        Username: username,
        Password: initialPassword,
        EmployeeID: `PW-${suffix}`,
        LocationID: Number(testIds.locationId),
        Address: 'Playwright test account',
        Note: null,
        ImageBase64: null,
      };
      let userId = null;
      let createAttempted = false;
      let createSucceeded = false;

      try {
        createAttempted = true;
        const createResponse = await authenticatedApi.send(endpoints['auth.register'], {
          data: user,
        });
        expectSuccessStatus(createResponse, expect, [200, 201]);
        createSucceeded = true;
        const createBody = await createResponse.json();
        userId = findRecordId(createBody, 'Username', username);

        if (userId === null) {
          const listResponse = await authenticatedApi.send(endpoints['userGroup.listAllUsers']);
          const users = await expectJsonSuccess(listResponse, expect);
          userId = findRecordId(users, 'Username', username);
        }
        expect(userId, 'the newly registered user ID must be discoverable for safe cleanup')
          .not.toBeNull();

        const updatedUser = {
          ID: Number(userId),
          SystemID: loginCredentials.systemId,
          UserGroupID: Number(testIds.groupId),
          FullName: `Playwright Updated ${suffix}`,
          Email: `${username}@example.invalid`,
          Phone: '0000000000',
          Username: username,
          EmployeeID: `PW-${suffix}`,
          LocationID: Number(testIds.locationId),
          Address: 'Updated Playwright test account',
          Note: null,
          ImageBase64: null,
          IsActive: true,
        };
        const updateResponse = await authenticatedApi.send(endpoints['auth.update'], {
          data: updatedUser,
        });
        expectSuccessStatus(updateResponse, expect, [200, 204]);

        const invalidPasswordResponse = await authenticatedApi.send(
          endpoints['auth.changePassword'],
          {
            data: {
              ID: Number(userId),
              CurrentPassword: '__incorrect_current_password__',
              NewPassword: `Changed-${suffix}-Aa1!`,
              ConfirmPassword: `Changed-${suffix}-Aa1!`,
            },
          },
        );
        await expectClientError(invalidPasswordResponse, expect);
      } finally {
        if (createAttempted) {
          if (userId === null) {
            const listResponse = await authenticatedApi.send(endpoints['userGroup.listAllUsers']);
            const users = await expectJsonSuccess(listResponse, expect);
            userId = findRecordId(users, 'Username', username);
          }
          if (userId !== null) {
            const deleteResponse = await authenticatedApi.send(endpoints['auth.voidUser'], {
              params: { userId },
            });
            expectSuccessStatus(deleteResponse, expect, [200, 204]);
          } else if (createSucceeded) {
            throw new Error('Could not locate the newly created user; refusing unsafe cleanup');
          }
        }
      }
    });
});
