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

test.describe('Station API', () => {
  test('lists stations', async ({ authenticatedApi }) => {
    requireLive(test);
    const response = await authenticatedApi.send(endpoints['station.listAll']);
    await expectJsonSuccess(response, expect);
  });

  test('gets station detail by configured ID', async ({ authenticatedApi }) => {
    requireLive(test, { ids: ['stationId'] });
    const response = await authenticatedApi.send(endpoints['station.getStationDetailById'], {
      params: { stationId: testIds.stationId },
    });
    await expectJsonSuccess(response, expect);
  });

  test('gets the image for a configured station', async ({ authenticatedApi }) => {
    requireLive(test, { ids: ['stationId'] });
    const response = await authenticatedApi.send(endpoints['station.getImageById'], {
      params: { stationId: testIds.stationId },
    });
    expectSuccessStatus(response, expect, [200]);
    expect(response.headers()['content-type']).toBeTruthy();
  });

  test('creates a uniquely identified station through manageDevice, updates it, then deletes it',
    async ({ authenticatedApi }) => {
      requireLive(test, { mutation: true, ids: ['locationId'] });

      const vpStartId = `PW${randomUUID().replace(/-/g, '').slice(0, 20)}`;
      const stationName = `Playwright ${vpStartId}`;
      let createAttempted = false;
      let stationId = null;

      async function locateCreatedStation() {
        const response = await authenticatedApi.send(endpoints['station.listAll']);
        const stations = await expectJsonSuccess(response, expect);
        const station = findRecord(stations, 'VpStartID', vpStartId);
        if (!station) return null;
        return {
          record: station,
          id: findRecordId([station], 'VpStartID', vpStartId),
        };
      }

      try {
        createAttempted = true;
        const createResponse = await authenticatedApi.send(endpoints['station.manageDevice'], {
          data: [{ SystemID: loginCredentials.systemId, VpStartID: vpStartId }],
        });
        expectSuccessStatus(createResponse, expect, [200, 201]);

        const createdStation = await locateCreatedStation();
        expect(createdStation, 'manageDevice must create the unique station before it is updated')
          .not.toBeNull();
        stationId = createdStation.id;
        expect(stationId, 'the created station ID must be discoverable before update').not.toBeNull();

        const updateResponse = await authenticatedApi.send(endpoints['station.update'], {
          data: {
            ID: Number(stationId),
            StationName: stationName,
            VpStartID: vpStartId,
            SerialNumber: `SN-${vpStartId}`,
            SerialCabinet: `CAB-${vpStartId}`,
            Latitude: 0,
            Longitude: 0,
            LocationID: Number(testIds.locationId),
            Note: 'Created and updated by Playwright API test',
            Transformer: '',
            TranTmpSetting: '',
            Pressure: '',
            Feeder1: '',
            Feeder2: '',
            Feeder3: '',
            Feeder4: '',
            Feeder5: '',
            Feeder6: '',
            Feeder7: '',
            Feeder8: '',
            Feeder9: '',
            Feeder10: '',
            Feeder11: '',
            Feeder12: '',
            ImageBase64: '',
          },
        });
        expectSuccessStatus(updateResponse, expect, [200, 204]);

        const deleteResponse = await authenticatedApi.send(endpoints['station.deleteById'], {
          params: { vpStartId },
        });
        expectSuccessStatus(deleteResponse, expect, [200, 204]);
        const remainingStation = await locateCreatedStation();
        expect(remainingStation).toBeNull();
      } finally {
        if (createAttempted) {
          const remainingStation = await locateCreatedStation();
          if (remainingStation) {
            const cleanupResponse = await authenticatedApi.send(endpoints['station.deleteById'], {
              params: { vpStartId },
            });
            expectSuccessStatus(cleanupResponse, expect, [200, 204]);
          }
        }
      }
    });
});
