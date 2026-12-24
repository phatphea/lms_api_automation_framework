const { test, expect } = require('../fixtures/api.fixture');
const endpoints = require('../../src/api/endpoints.json');
const {
  expectJsonSuccess,
  loginCredentials,
  reportDateRange,
  requireLive,
} = require('../helpers/feature-api');

test.describe('Abnormal records API', () => {
  test('lists abnormal records for the configured system', async ({ authenticatedApi }) => {
    requireLive(test);
    const response = await authenticatedApi.send(endpoints['abnormal.listAbnormal'], {
      params: { systemId: loginCredentials.systemId },
    });
    await expectJsonSuccess(response, expect);
  });

  test('searches abnormal events by date range and page', async ({ authenticatedApi }) => {
    requireLive(test);
    const response = await authenticatedApi.send(endpoints['abnormal.listAbnormalEvent'], {
      data: {
        ...reportDateRange(),
        ZoneId: null,
        TextSearch: '',
        VpStartID: '',
        Page: 1,
      },
    });
    await expectJsonSuccess(response, expect);
  });
});
