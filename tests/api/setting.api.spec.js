const { randomUUID } = require('node:crypto');
const { test, expect } = require('../fixtures/api.fixture');
const endpoints = require('../../src/api/endpoints.json');
const { loginCredentials } = require('../../src/config/env');
const {
  expectJsonSuccess,
  expectSuccessStatus,
  findRecord,
  requireLive,
} = require('../helpers/feature-api');

test.describe('Settings API', () => {
  test('lists settings', async ({ authenticatedApi }) => {
    requireLive(test);
    const response = await authenticatedApi.send(endpoints['setting.listAllSetting']);
    await expectJsonSuccess(response, expect);
  });

  test('updates settings only for a station created by this test', async ({ authenticatedApi }) => {
    requireLive(test, { mutation: true });
    const vpStartId = `PW${randomUUID().replace(/-/g, '').slice(0, 20)}`;
    let createAttempted = false;

    async function locateTestStation() {
      const listResponse = await authenticatedApi.send(endpoints['station.listAll']);
      const stations = await expectJsonSuccess(listResponse, expect);
      return findRecord(stations, 'VpStartID', vpStartId);
    }

    try {
      createAttempted = true;
      const createResponse = await authenticatedApi.send(endpoints['station.manageDevice'], {
        data: [{ SystemID: loginCredentials.systemId, VpStartID: vpStartId }],
      });
      expectSuccessStatus(createResponse, expect, [200, 201]);
      const station = await locateTestStation();
      expect(station, 'a generated station must exist before its settings are changed').not.toBeNull();

      const updateResponse = await authenticatedApi.send(endpoints['setting.modify'], {
        data: {
          VpStartID: vpStartId,
          IsOverCurrentAlarm: false,
          IsOverTemperatureAlarm: false,
          IsPowerSupplyOffAlarm: false,
          IsCurrentWarning: false,
          OverTemperature: 0,
          CS1: 0,
          CS2: 0,
          CS3: 0,
          CS4: 0,
          CS5: 0,
          CS6: 0,
          CS7: 0,
          CS8: 0,
          CS9: 0,
          CS10: 0,
          CS11: 0,
          CS12: 0,
        },
      });
      expectSuccessStatus(updateResponse, expect, [200, 204]);

      const settingsResponse = await authenticatedApi.send(endpoints['setting.listAllSetting']);
      await expectJsonSuccess(settingsResponse, expect);
    } finally {
      if (createAttempted) {
        const remainingStation = await locateTestStation();
        if (remainingStation) {
          const deleteResponse = await authenticatedApi.send(endpoints['station.deleteById'], {
            params: { vpStartId },
          });
          expectSuccessStatus(deleteResponse, expect, [200, 204]);
        }
      }
    }
  });
});
