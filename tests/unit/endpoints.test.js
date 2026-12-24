const assert = require('node:assert/strict');
const { test } = require('node:test');
const endpoints = require('../../src/api/endpoints.json');

test('catalog contains every endpoint with a valid method and route', () => {
  const entries = Object.entries(endpoints);

  assert.equal(entries.length, 71);

  for (const [name, endpoint] of entries) {
    assert.equal(typeof endpoint.method, 'string', `${name} has no method`);
    assert.match(endpoint.method, /^(GET|POST|PUT|PATCH|DELETE)$/);
    assert.equal(typeof endpoint.path, 'string', `${name} has no path`);
    assert.notEqual(endpoint.path, '');
    assert.equal(endpoint.path, endpoint.path.replace(/^\/+|\/+$/g, ''));
    assert.equal(typeof endpoint.authRequired, 'boolean', `${name} has no auth metadata`);
  }
});

test('catalog exposes the required feature families', () => {
  const families = new Set(
    Object.keys(endpoints).map((name) => name.split('.')[0]),
  );

  assert.deepEqual(
    [...families].sort(),
    [
      'abnormal',
      'alarm',
      'auth',
      'eventLog',
      'mcu',
      'measure',
      'notUse',
      'setting',
      'station',
      'subSystem',
      'userGroup',
      'zone',
    ],
  );
});

test('protected and public endpoints use the expected auth metadata', () => {
  assert.equal(endpoints['auth.login'].authRequired, false);
  assert.equal(endpoints['auth.handheldLogin'].authRequired, false);
  assert.equal(endpoints['station.listAll'].authRequired, true);
  assert.equal(endpoints['zone.createNew'].authRequired, true);
  assert.equal(endpoints['alarm.listCurrentWarning'].authRequired, false);
  assert.equal(endpoints['eventLog.downloadErrorLog'].authRequired, false);
});
