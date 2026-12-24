const { randomUUID } = require('node:crypto');
const { test, expect } = require('../fixtures/api.fixture');
const endpoints = require('../../src/api/endpoints.json');
const {
  expectJsonSuccess,
  expectSuccessStatus,
  loginCredentials,
  reportDateRange,
  requireLive,
  testIds,
} = require('../helpers/feature-api');

test.describe('Event log API', () => {
  test('searches system event logs by date and text', async ({ authenticatedApi }) => {
    requireLive(test);
    const response = await authenticatedApi.send(endpoints['eventLog.listEventLog'], {
      data: {
        ...reportDateRange(),
        TextSearch: '',
        Page: 1,
      },
    });
    await expectJsonSuccess(response, expect);
  });

  test('searches station logs by date and text', async ({ authenticatedApi }) => {
    requireLive(test);
    const response = await authenticatedApi.send(endpoints['eventLog.listStationLog'], {
      data: {
        ...reportDateRange(),
        TextSearch: '',
        Page: 1,
      },
    });
    await expectJsonSuccess(response, expect);
  });

  test('creates a unique system event log entry', async ({ authenticatedApi }) => {
    requireLive(test, { mutation: true, ids: ['userId'] });
    const marker = `pw-event-${randomUUID()}`;
    const response = await authenticatedApi.send(endpoints['eventLog.create'], {
      data: {
        SystemID: loginCredentials.systemId,
        UserID: Number(testIds.userId),
        Username: loginCredentials.username,
        DeviceType: 0,
        EmployeeID: '',
        ActionType: 'TEST',
        Event: marker,
      },
    });
    expectSuccessStatus(response, expect, [200, 201, 204]);
  });

  test('creates a unique station log entry', async ({ authenticatedApi }) => {
    requireLive(test, { mutation: true, ids: ['vpStartId'] });
    const marker = `pw-station-log-${randomUUID()}`;
    const response = await authenticatedApi.send(endpoints['eventLog.createStationLog'], {
      data: {
        VpStartID: testIds.vpStartId,
        StationName: `Playwright ${marker}`,
        ActionType: 'TEST',
        Event: marker,
      },
    });
    expectSuccessStatus(response, expect, [200, 201, 204]);
  });

  test('uploads a uniquely named test error log and downloads the exported log', async ({ authenticatedApi }) => {
    requireLive(test, { mutation: true });
    const fileName = `playwright-${randomUUID()}.log`;
    const content = `Playwright API test error log ${randomUUID()}\n`;
    const uploadResponse = await authenticatedApi.send(endpoints['eventLog.uploadErrorLog'], {
      multipart: {
        errorLogs: {
          name: fileName,
          mimeType: 'text/plain',
          buffer: Buffer.from(content, 'utf8'),
        },
      },
    });
    expectSuccessStatus(uploadResponse, expect, [200, 201, 204]);

    const downloadResponse = await authenticatedApi.send(endpoints['eventLog.downloadErrorLog']);
    expectSuccessStatus(downloadResponse, expect, [200]);
    expect(downloadResponse.headers()['content-type']).toBeTruthy();
  });
});
