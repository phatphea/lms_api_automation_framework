const assert = require('node:assert/strict');
const { test } = require('node:test');
const { AuthApi } = require('../../src/api/services/auth.api');
const endpoints = require('../../src/api/endpoints.json');

function captureApi() {
  const calls = [];
  return {
    calls,
    client: {
      send(endpoint, options) {
        calls.push({ endpoint, options });
        return { endpoint, options };
      },
    },
  };
}

test('AuthApi maps every authentication operation to its endpoint', () => {
  const capture = captureApi();
  const api = new AuthApi(capture.client);
  const credentials = { SystemID: 'system', Username: 'user', Password: 'password' };
  const user = { Username: 'new-user' };

  assert.equal(api.login(credentials).endpoint, endpoints['auth.login']);
  assert.equal(api.register(user).endpoint, endpoints['auth.register']);
  assert.equal(api.updateUser(user).endpoint, endpoints['auth.update']);
  assert.equal(api.changePassword({ oldPassword: 'old', newPassword: 'new' }).endpoint,
    endpoints['auth.changePassword']);
  assert.equal(api.refreshToken().endpoint, endpoints['auth.refreshToken']);
  assert.equal(api.handheldLogin(credentials).endpoint, endpoints['auth.handheldLogin']);

  assert.deepEqual(capture.calls[0].options, { data: credentials });
  assert.deepEqual(capture.calls[1].options, { data: user });
  assert.equal(capture.calls[4].options, undefined);
});
