const { randomUUID } = require('node:crypto');
const { test, expect } = require('../fixtures/api.fixture');
const endpoints = require('../../src/api/endpoints.json');
const {
  expectJsonSuccess,
  expectSuccessStatus,
  findRecord,
  findRecordId,
  loginCredentials,
  requireLive,
  testIds,
} = require('../helpers/feature-api');

test.describe('MCU API', () => {
  test('gets a station by its configured VP Start ID', async ({ api }) => {
    requireLive(test, { authenticated: false, ids: ['vpStartId'] });
    const response = await api.send(endpoints['mcu.getStationByVpStartId'], {
      params: { vpstartId: testIds.vpStartId },
    });
    await expectJsonSuccess(response, expect);
  });

  test('modifies MCU telemetry only for a station created by this test', async ({ api, authenticatedApi }) => {
    requireLive(test, { mutation: true });

    const vpStartId = `PW${randomUUID().replace(/-/g, '').slice(0, 20)}`;
    let createAttempted = false;
    let stationExists = false;
    const zeroTriple = () => [0, 0, 0];
    const telemetry = {
      vpId: vpStartId,
      dt: new Date().toISOString(),
      sn: vpStartId,
      tmp: 0,
      trans: '',
      e: [0, 0, 0, 0, 0, 0],
      vr: zeroTriple(),
    };
    for (let feeder = 1; feeder <= 12; feeder += 1) {
      telemetry[`f${feeder}`] = [0, 0, 0];
      telemetry.vp = telemetry.vp || {};
      telemetry.vp[String(feeder)] = [0, 0, 0];
    }

    async function locateStation() {
      const response = await authenticatedApi.send(endpoints['station.listAll']);
      const stations = await expectJsonSuccess(response, expect);
      return findRecord(stations, 'VpStartID', vpStartId);
    }

    try {
      createAttempted = true;
      const createResponse = await authenticatedApi.send(endpoints['station.manageDevice'], {
        data: [{ SystemID: loginCredentials.systemId, VpStartID: vpStartId }],
      });
      expectSuccessStatus(createResponse, expect, [200, 201]);
      const station = await locateStation();
      expect(station, 'a new station is required before MCU settings can be changed').not.toBeNull();
      const stationId = findRecordId([station], 'VpStartID', vpStartId);
      expect(stationId).not.toBeNull();
      stationExists = true;

      const modifyResponse = await api.send(endpoints['mcu.mcuModify'], {
        data: [0, 0, telemetry, 0],
      });
      expectSuccessStatus(modifyResponse, expect, [200, 201, 204]);

      const readBackResponse = await api.send(endpoints['mcu.getStationByVpStartId'], {
        params: { vpstartId: vpStartId },
      });
      await expectJsonSuccess(readBackResponse, expect);
    } finally {
      if (createAttempted) {
        const remainingStation = await locateStation();
        if (remainingStation || stationExists) {
          const deleteResponse = await authenticatedApi.send(endpoints['station.deleteById'], {
            params: { vpStartId },
          });
          expectSuccessStatus(deleteResponse, expect, [200, 204]);
        }
      }
    }
  });
});
