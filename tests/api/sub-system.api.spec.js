const { randomUUID } = require('node:crypto');
const { test, expect } = require('../fixtures/api.fixture');
const endpoints = require('../../src/api/endpoints.json');
const {
  expectJsonSuccess,
  expectSuccessStatus,
  findRecordId,
  loginCredentials,
  requireLive,
  testIds,
} = require('../helpers/feature-api');

test.describe('Subsystem API', () => {
  test('lists subsystems', async ({ authenticatedApi }) => {
    requireLive(test);
    const response = await authenticatedApi.send(endpoints['subSystem.listAllSubSystem']);
    await expectJsonSuccess(response, expect);
  });

  for (const [title, endpointName] of [
    ['lists stations assigned to a subsystem', 'subSystem.listStationInSubSystem'],
    ['lists stations not assigned to a subsystem', 'subSystem.listStationNotInSubSystem'],
  ]) {
    test(title, async ({ authenticatedApi }) => {
      requireLive(test, { ids: ['systemId'] });
      const response = await authenticatedApi.send(endpoints[endpointName], {
        params: { systemId: testIds.systemId },
      });
      await expectJsonSuccess(response, expect);
    });
  }

  test('checks subsystem activation with configured machine identifiers', async ({ api }) => {
    requireLive(test, { authenticated: false, ids: ['systemId', 'machineId'] });
    const response = await api.send(endpoints['subSystem.checkActivate'], {
      params: {
        systemId: testIds.systemId,
        machineId: testIds.machineId,
      },
    });
    await expectJsonSuccess(response, expect);
  });

  test('creates, voids, and deletes only a generated subsystem', async ({ authenticatedApi }) => {
    requireLive(test, { mutation: true, ids: ['locationId'] });

    const suffix = randomUUID().replace(/-/g, '').slice(0, 12);
    const name = `pw-subsystem-${suffix}`;
    let createAttempted = false;
    let subsystemId = null;
    async function locateSubsystem() {
      const response = await authenticatedApi.send(endpoints['subSystem.listAllSubSystem']);
      const body = await expectJsonSuccess(response, expect);
      return findRecordId(body, 'SubSystemName', name);
    }

    try {
      createAttempted = true;
      const createResponse = await authenticatedApi.send(endpoints['subSystem.createNew'], {
        data: {
          SubSystemName: name,
          AmountUser: 0,
          AmountDRC: 0,
          AmountDevice: 0,
          Email: `subsystem-${suffix}@example.invalid`,
          Phone: '0000000000',
          LocationID: Number(testIds.locationId),
          Address: 'Playwright API test',
          Latitude: 0,
          Longitude: 0,
          Note: null,
        },
      });
      expectSuccessStatus(createResponse, expect, [200, 201]);
      subsystemId = findRecordId(await createResponse.json(), 'SubSystemName', name);
      if (subsystemId === null) subsystemId = await locateSubsystem();
      expect(subsystemId, 'the created subsystem ID must be discoverable for safe cleanup')
        .not.toBeNull();

      const updateResponse = await authenticatedApi.send(endpoints['subSystem.update'], {
        data: {
          ID: Number(subsystemId),
          SubSystemName: `${name}-updated`,
          SystemID: loginCredentials.systemId,
          AmountUser: 0,
          AmountDRC: 0,
          AmountDevice: 0,
          Email: `subsystem-${suffix}@example.invalid`,
          Phone: '0000000000',
          LocationID: Number(testIds.locationId),
          LocationName: 'Playwright API test location',
          Address: 'Updated Playwright API test',
          Latitude: 0,
          Longitude: 0,
          Note: null,
        },
      });
      expectSuccessStatus(updateResponse, expect, [200, 204]);

      const voidResponse = await authenticatedApi.send(endpoints['subSystem.voidSubSystem'], {
        params: { subSystemId: subsystemId },
      });
      expectSuccessStatus(voidResponse, expect, [200, 204]);

      const deleteResponse = await authenticatedApi.send(endpoints['subSystem.deleteById'], {
        params: { subSystemId },
      });
      expectSuccessStatus(deleteResponse, expect, [200, 204]);
      subsystemId = null;
      expect(await locateSubsystem()).toBeNull();
    } finally {
      if (createAttempted) {
        if (subsystemId === null) subsystemId = await locateSubsystem();
        if (subsystemId !== null) {
          const deleteResponse = await authenticatedApi.send(endpoints['subSystem.deleteById'], {
            params: { subSystemId },
          });
          expectSuccessStatus(deleteResponse, expect, [200, 204]);
        }
      }
    }
  });

  test('deletes a newly created subsystem through deleteManageSubSystem', async ({ authenticatedApi }) => {
    requireLive(test, { mutation: true, ids: ['locationId'] });

    const suffix = randomUUID().replace(/-/g, '').slice(0, 12);
    const name = `pw-managed-subsystem-${suffix}`;
    let createAttempted = false;
    let subsystemId = null;
    async function locateSubsystem() {
      const response = await authenticatedApi.send(endpoints['subSystem.listAllSubSystem']);
      const body = await expectJsonSuccess(response, expect);
      return findRecordId(body, 'SubSystemName', name);
    }

    try {
      createAttempted = true;
      const createResponse = await authenticatedApi.send(endpoints['subSystem.createNew'], {
        data: {
          SubSystemName: name,
          AmountUser: 0,
          AmountDRC: 0,
          AmountDevice: 0,
          Email: `managed-${suffix}@example.invalid`,
          Phone: '0000000000',
          LocationID: Number(testIds.locationId),
          Address: 'Playwright API test',
          Latitude: 0,
          Longitude: 0,
          Note: null,
        },
      });
      expectSuccessStatus(createResponse, expect, [200, 201]);
      subsystemId = findRecordId(await createResponse.json(), 'SubSystemName', name);
      if (subsystemId === null) subsystemId = await locateSubsystem();
      expect(subsystemId).not.toBeNull();

      const deleteResponse = await authenticatedApi.send(
        endpoints['subSystem.deleteManageSubSystem'],
        { data: [{ ID: Number(subsystemId) }] },
      );
      expectSuccessStatus(deleteResponse, expect, [200, 204]);
      subsystemId = null;
    } finally {
      if (createAttempted && subsystemId === null) {
        const remainingId = await locateSubsystem();
        if (remainingId !== null) {
          const cleanupResponse = await authenticatedApi.send(endpoints['subSystem.deleteById'], {
            params: { subSystemId: remainingId },
          });
          expectSuccessStatus(cleanupResponse, expect, [200, 204]);
        }
      } else if (createAttempted && subsystemId !== null) {
        const cleanupResponse = await authenticatedApi.send(endpoints['subSystem.deleteById'], {
          params: { subSystemId: subsystemId },
        });
        expectSuccessStatus(cleanupResponse, expect, [200, 204]);
      }
    }
  });

  test('system activation rejects an invalid system identity', async ({ api }) => {
    requireLive(test, { authenticated: false });
    const response = await api.send(endpoints['subSystem.systemActivation'], {
      data: {
        SystemID: '__invalid_system__',
        MachineID: '__invalid_machine__',
        Username: '__invalid_user__',
        Password: '__invalid_password__',
        DeviceName: 'Playwright negative test',
        IP: '127.0.0.1',
      },
    });
    expect([400, 401, 403, 404, 422]).toContain(response.status());
  });
});
