const assert = require('node:assert/strict');
const { test } = require('node:test');
const { extractBearerToken } = require('../../src/api/token-extractor');

test('extracts an access token from a nested login response', () => {
  const response = {
    success: true,
    data: {
      Token: 'fallback-token',
      AccessToken: 'access-token',
    },
  };

  assert.equal(extractBearerToken(response), 'access-token');
});

test('fails clearly when a login response has no supported token field', () => {
  assert.throws(
    () => extractBearerToken({ success: true, data: { message: 'ok' } }),
    /did not contain an accessToken, token, or jwtToken field/,
  );
});

test('searches arrays and nested objects for access and fallback tokens', () => {
  assert.equal(
    extractBearerToken([
      { data: [{ Token: 'array-fallback' }, { jwtToken: 'array-jwt' }] },
    ]),
    'array-fallback',
  );
});

test('prefers accessToken over fallback fields regardless of object position', () => {
  assert.equal(
    extractBearerToken({
      jwtToken: 'jwt-token',
      nested: {
        token: 'fallback-token',
        accessToken: 'preferred-token',
      },
    }),
    'preferred-token',
  );
});

test('rejects blank supported token values', () => {
  assert.throws(
    () => extractBearerToken({
      AccessToken: '  ',
      Token: '',
      jwtToken: null,
    }),
    /did not contain an accessToken/,
  );
});
