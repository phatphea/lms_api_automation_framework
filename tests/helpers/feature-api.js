const {
  liveApiTestsEnabled,
  loginCredentials,
  mutationTestsEnabled,
  testIds,
} = require('../../src/config/env');

function requireLive(test, { authenticated = true, mutation = false, ids = [] } = {}) {
  test.skip(!liveApiTestsEnabled, 'Set RUN_LIVE_API_TESTS=true to run live API tests');
  if (authenticated) {
    test.skip(
      !Object.values(loginCredentials).every(Boolean),
      'Provide API_SYSTEM_ID, API_USERNAME, and API_PASSWORD for authenticated tests',
    );
  }
  if (mutation) {
    test.skip(
      !mutationTestsEnabled,
      'Set RUN_MUTATION_TESTS=true to run state-changing API tests',
    );
  }
  for (const id of ids) {
    test.skip(!testIds[id], `Set API_${id.replace(/[A-Z]/g, (letter) => `_${letter}`).toUpperCase()}`);
  }
}

function expectSuccessStatus(response, expect, accepted = [200, 201, 202, 204]) {
  expect(accepted).toContain(response.status());
}

async function expectJsonSuccess(response, expect, accepted = [200, 201, 202]) {
  expectSuccessStatus(response, expect, accepted);
  expect(response.headers()['content-type']).toMatch(/application\/json/i);
  const body = await response.json();
  expect(body).not.toBeNull();
  expect(typeof body).toBe('object');
  return body;
}

async function expectClientError(response, expect) {
  expect([400, 401, 403, 404, 409, 422]).toContain(response.status());
}

function findRecordId(value, nameKey, nameValue) {
  const record = findRecord(value, nameKey, nameValue);
  if (!record) return null;
  const normalized = Object.fromEntries(
    Object.entries(record).map(([key, fieldValue]) => [key.toLowerCase(), fieldValue]),
  );
  const idKeys = new Set(['id', 'userid', 'usergroupid', 'subsystemid', 'zoneid', 'stationid']);
  const idEntry = Object.entries(normalized).find(([key, fieldValue]) =>
    idKeys.has(key) && fieldValue !== null && fieldValue !== undefined && fieldValue !== '',
  );
  return idEntry ? idEntry[1] : null;
}

function findRecord(value, fieldName, fieldValue) {
  const fieldKey = fieldName.toLowerCase();
  const pending = [value];

  while (pending.length) {
    const current = pending.shift();
    if (Array.isArray(current)) {
      pending.push(...current);
      continue;
    }
    if (!current || typeof current !== 'object') continue;

    const normalized = Object.fromEntries(
      Object.entries(current).map(([key, fieldValue]) => [key.toLowerCase(), fieldValue]),
    );
    if (normalized[fieldKey] === fieldValue) return current;
    pending.push(...Object.values(current).filter((entry) => entry && typeof entry === 'object'));
  }

  return null;
}

function reportDateRange() {
  const to = new Date();
  const from = new Date(to);
  from.setDate(from.getDate() - 7);
  return {
    FromDate: from.toISOString().slice(0, 10),
    ToDate: to.toISOString().slice(0, 10),
  };
}

module.exports = {
  expectClientError,
  expectJsonSuccess,
  expectSuccessStatus,
  findRecord,
  findRecordId,
  loginCredentials,
  reportDateRange,
  requireLive,
  testIds,
};
