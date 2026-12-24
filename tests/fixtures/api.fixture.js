const { expect, request, test: base } = require('@playwright/test');
const { ApiClient } = require('../../src/api/api-client');
const { AuthApi } = require('../../src/api/services/auth.api');
const { extractBearerToken } = require('../../src/api/token-extractor');
const {
  apiBaseUrl,
  apiToken,
  liveApiTestsEnabled,
  loginCredentials,
} = require('../../src/config/env');

const test = base.extend({
  api: async ({ request }, use) => {
    const api = new ApiClient(request, {
      baseURL: apiBaseUrl,
      token: apiToken,
    });
    await use(api);
  },
  authApi: async ({ api }, use) => {
    await use(new AuthApi(api));
  },
  authenticatedApi: [async ({}, use) => {
    if (!liveApiTestsEnabled || !Object.values(loginCredentials).every(Boolean)) {
      await use(null);
      return;
    }

    const requestContext = await request.newContext({
      extraHTTPHeaders: { Accept: 'application/json' },
    });

    try {
      const unauthenticatedApi = new ApiClient(requestContext, { baseURL: apiBaseUrl });
      const loginResponse = await new AuthApi(unauthenticatedApi).login({
        SystemID: loginCredentials.systemId,
        Username: loginCredentials.username,
        Password: loginCredentials.password,
      });

      if (!loginResponse.ok()) {
        throw new Error(`Authentication setup failed with HTTP ${loginResponse.status()}`);
      }

      const token = extractBearerToken(await loginResponse.json());
      await use(new ApiClient(requestContext, { baseURL: apiBaseUrl, token }));
    } finally {
      await requestContext.dispose();
    }
  }, { scope: 'worker' }],
});

module.exports = { expect, test };
