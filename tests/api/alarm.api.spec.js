const { test, expect } = require('../fixtures/api.fixture');
const endpoints = require('../../src/api/endpoints.json');
const {
  expectClientError,
  expectJsonSuccess,
  loginCredentials,
  reportDateRange,
  requireLive,
  testIds,
} = require('../helpers/feature-api');

test.describe('Alarm API', () => {
  test('lists alarms for the configured system', async ({ authenticatedApi }) => {
    requireLive(test);
    const response = await authenticatedApi.send(endpoints['alarm.listAlarm'], {
      params: { systemId: loginCredentials.systemId },
    });
    await expectJsonSuccess(response, expect);
  });

  test('lists public current warnings for the configured system', async ({ api }) => {
    requireLive(test, { authenticated: false, ids: ['systemId'] });
    const response = await api.send(endpoints['alarm.listCurrentWarning'], {
      params: { systemId: loginCredentials.systemId },
    });
    await expectJsonSuccess(response, expect);
  });

  for (const [title, endpointName, includeStation] of [
    ['lists alarm events for a date range', 'alarm.listAlarmEventFromToDate', true],
    ['generates an over-current report', 'alarm.overCurrentReport', false],
    ['lists current-warning events for a date range', 'alarm.listCurrentWarningEventFromToDate', true],
  ]) {
    test(title, async ({ authenticatedApi }) => {
      requireLive(test);
      const response = await authenticatedApi.send(endpoints[endpointName], {
        data: {
          ...reportDateRange(),
          ZoneId: null,
          TextSearch: '',
          ...(includeStation ? { VpStartID: '', Page: 1 } : { Page: 1 }),
        },
      });
      await expectJsonSuccess(response, expect);
    });
  }

  test('generates a station report', async ({ authenticatedApi }) => {
    requireLive(test);
    const response = await authenticatedApi.send(endpoints['alarm.stationReport'], {
      data: {
        ZoneId: testIds.zoneId ? Number(testIds.zoneId) : 0,
        TextSearch: '',
        FromDate: null,
        ToDate: null,
      },
    });
    await expectJsonSuccess(response, expect);
  });

  test('rejects deletion of a non-existent alarm ID', async ({ authenticatedApi }) => {
    requireLive(test, { mutation: true });
    const response = await authenticatedApi.send(endpoints['alarm.deleteById'], {
      params: { alarmId: -1 },
    });
    await expectClientError(response, expect);
  });
});
