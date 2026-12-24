const assert = require('node:assert/strict');
const { test } = require('node:test');
const endpoints = require('../../src/api/endpoints.json');

test('collection endpoints marked not-use remain catalogued but unauthenticated', () => {
  const unusedEndpoints = Object.entries(endpoints)
    .filter(([name]) => name.startsWith('notUse.'));

  assert.equal(unusedEndpoints.length, 6);
  for (const [name, endpoint] of unusedEndpoints) {
    assert.equal(endpoint.method, 'POST', `${name} method differs from the collection`);
    assert.equal(endpoint.authRequired, false, `${name} auth metadata differs from the collection`);
  }
});
