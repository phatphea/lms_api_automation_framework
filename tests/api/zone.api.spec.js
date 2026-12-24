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

function findRecords(value, records = []) {
  if (Array.isArray(value)) {
    for (const item of value) findRecords(item, records);
  } else if (value && typeof value === 'object') {
    records.push(value);
    for (const item of Object.values(value)) {
      if (item && typeof item === 'object') findRecords(item, records);
    }
  }
  return records;
}

function getZoneName(record) {
  const entry = Object.entries(record).find(([key]) => key.toLowerCase() === 'zonename');
  return entry && entry[1];
}

function getZoneId(record) {
  const entries = Object.fromEntries(
    Object.entries(record).map(([key, value]) => [key.toLowerCase(), value]),
  );
  return entries.zoneid ?? entries.id;
}

async function findZoneIdByName(api, zoneName) {
  const response = await api.send(endpoints['zone.listZones']);
  const body = await expectJsonSuccess(response, expect);
  const record = findRecords(body).find((candidate) => getZoneName(candidate) === zoneName);
  if (!record) return null;

  const zoneId = getZoneId(record);
  if (zoneId === undefined || zoneId === null || zoneId === '') {
    throw new Error(`Created test zone "${zoneName}" did not include a zone ID`);
  }
  return zoneId;
}

test.describe('Zone API', () => {
  test('lists zones', async ({ authenticatedApi }) => {
    requireLive(test);
    const response = await authenticatedApi.send(endpoints['zone.listZones']);
    await expectJsonSuccess(response, expect);
  });

  test('lists stations assigned to a zone', async ({ authenticatedApi }) => {
    requireLive(test, { ids: ['systemId', 'zoneId'] });
    const response = await authenticatedApi.send(endpoints['zone.listStationInZone'], {
      params: { systemId: testIds.systemId, zoneId: testIds.zoneId },
    });
    await expectJsonSuccess(response, expect);
  });

  test('lists stations not assigned to a zone', async ({ authenticatedApi }) => {
    requireLive(test, { ids: ['systemId'] });
    const response = await authenticatedApi.send(endpoints['zone.listStationNotInZone'], {
      params: { systemId: testIds.systemId },
    });
    await expectJsonSuccess(response, expect);
  });

  test('lists users assigned to a zone', async ({ authenticatedApi }) => {
    requireLive(test, { ids: ['zoneId'] });
    const response = await authenticatedApi.send(endpoints['zone.listUserInZone'], {
      params: { zoneId: testIds.zoneId },
    });
    await expectJsonSuccess(response, expect);
  });

  test('lists users not assigned to a zone', async ({ authenticatedApi }) => {
    requireLive(test, { ids: ['zoneId'] });
    const response = await authenticatedApi.send(endpoints['zone.listUserNotInZone'], {
      params: { zoneId: testIds.zoneId },
    });
    await expectJsonSuccess(response, expect);
  });

  test('manages membership for a newly created zone and user only', async ({ authenticatedApi }) => {
    requireLive(test, { mutation: true, ids: ['groupId', 'locationId'] });

    const suffix = randomUUID().replace(/-/g, '').slice(0, 12);
    const zoneName = `pw-membership-${suffix}`;
    const username = `pw_member_${suffix}`;
    let zoneCreateAttempted = false;
    let userCreateAttempted = false;
    let zoneId = null;
    let userId = null;

    async function locateZone() {
      return findZoneIdByName(authenticatedApi, zoneName);
    }

    async function locateUser() {
      const response = await authenticatedApi.send(endpoints['userGroup.listAllUsers']);
      const users = await expectJsonSuccess(response, expect);
      return findRecordId(users, 'Username', username);
    }

    try {
      zoneCreateAttempted = true;
      const zoneResponse = await authenticatedApi.send(endpoints['zone.createNew'], {
        data: {
          SystemID: loginCredentials.systemId,
          ZoneName: zoneName,
          Note: 'Created for isolated zone membership test',
        },
      });
      expectSuccessStatus(zoneResponse, expect, [200, 201]);
      zoneId = await locateZone();
      expect(zoneId).not.toBeNull();

      userCreateAttempted = true;
      const userResponse = await authenticatedApi.send(endpoints['auth.register'], {
        data: {
          SystemID: loginCredentials.systemId,
          UserGroupID: Number(testIds.groupId),
          FullName: `Playwright ${suffix}`,
          Email: `${username}@example.invalid`,
          Phone: '0000000000',
          Username: username,
          Password: `Pw-${suffix}-Aa1!`,
          EmployeeID: `PW-${suffix}`,
          LocationID: Number(testIds.locationId),
          Address: 'Playwright zone membership test',
          Note: null,
          ImageBase64: null,
        },
      });
      expectSuccessStatus(userResponse, expect, [200, 201]);
      userId = findRecordId(await userResponse.json(), 'Username', username);
      if (userId === null) userId = await locateUser();
      expect(userId).not.toBeNull();

      const manageResponse = await authenticatedApi.send(endpoints['zone.manageZoneUser'], {
        data: [{
          ID: 0,
          UserID: Number(userId),
          Username: username,
          ZoneID: Number(zoneId),
          ZoneName: zoneName,
        }],
      });
      expectSuccessStatus(manageResponse, expect, [200, 201, 204]);

      const memberResponse = await authenticatedApi.send(endpoints['zone.listUserInZone'], {
        params: { zoneId },
      });
      const members = await expectJsonSuccess(memberResponse, expect);
      expect(findRecordId(members, 'Username', username)).toBe(userId);
    } finally {
      if (userCreateAttempted) {
        if (userId === null) userId = await locateUser();
        if (userId !== null) {
          const userDeleteResponse = await authenticatedApi.send(endpoints['auth.voidUser'], {
            params: { userId },
          });
          expectSuccessStatus(userDeleteResponse, expect, [200, 204]);
        }
      }

      if (zoneCreateAttempted) {
        if (zoneId === null) zoneId = await locateZone();
        if (zoneId !== null) {
          const zoneDeleteResponse = await authenticatedApi.send(endpoints['zone.deleteById'], {
            params: { zoneId },
          });
          expectSuccessStatus(zoneDeleteResponse, expect, [200, 204]);
        }
      }
    }
  });

  test('creates, updates, and deletes only its uniquely named test zone', async ({ authenticatedApi }) => {
    requireLive(test, { mutation: true });
    const suffix = randomUUID().slice(0, 12);
    const zoneName = `pw-${suffix}`;
    const updatedZoneName = `pu-${suffix}`;
    const zoneNote = 'Created by the Playwright API automation test';
    let createAttempted = false;
    let createSucceeded = false;
    let zoneId = null;
    let deleted = false;

    try {
      createAttempted = true;
      const createResponse = await authenticatedApi.send(endpoints['zone.createNew'], {
        data: {
          SystemID: loginCredentials.systemId,
          ZoneName: zoneName,
          Note: zoneNote,
        },
      });
      expectSuccessStatus(createResponse, expect, [200, 201]);
      createSucceeded = true;

      zoneId = await findZoneIdByName(authenticatedApi, zoneName);
      expect(zoneId).not.toBeNull();

      const updateResponse = await authenticatedApi.send(endpoints['zone.update'], {
        data: {
          ID: zoneId,
          SystemID: loginCredentials.systemId,
          ZoneName: updatedZoneName,
          Note: zoneNote,
        },
      });
      expectSuccessStatus(updateResponse, expect, [200, 204]);

      const updatedId = await findZoneIdByName(authenticatedApi, updatedZoneName);
      expect(String(updatedId)).toBe(String(zoneId));

      const deleteResponse = await authenticatedApi.send(endpoints['zone.deleteById'], {
        params: { zoneId },
      });
      expectSuccessStatus(deleteResponse, expect, [200, 204]);
      expect(await findZoneIdByName(authenticatedApi, updatedZoneName)).toBeNull();
      deleted = true;
    } finally {
      if (createAttempted && !deleted) {
        let remainingId = await findZoneIdByName(authenticatedApi, updatedZoneName);
        if (remainingId === null) {
          remainingId = await findZoneIdByName(authenticatedApi, zoneName);
        }

        if (remainingId !== null) {
          if (zoneId !== null && String(remainingId) !== String(zoneId)) {
            throw new Error('Refusing cleanup because the discovered zone ID differs from the created test zone');
          }

          const cleanupResponse = await authenticatedApi.send(endpoints['zone.deleteById'], {
            params: { zoneId: remainingId },
          });
          expectSuccessStatus(cleanupResponse, expect, [200, 204]);
        } else if (createSucceeded) {
          throw new Error('Could not safely locate the newly created zone for cleanup; no existing zone was touched');
        }
      }
    }
  });
});
