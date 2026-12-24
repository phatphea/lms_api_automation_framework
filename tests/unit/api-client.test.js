const assert = require('node:assert/strict');
const { test } = require('node:test');
const { ApiClient } = require('../../src/api/api-client');
const endpoints = require('../../src/api/endpoints.json');

test('builds a URL beneath the configured API base path and adds bearer auth', async () => {
  let captured;
  const requestContext = {
    fetch: async (url, options) => {
      captured = { url, options };
      return { status: 200 };
    },
  };
  const client = new ApiClient(requestContext, {
    baseURL: 'https://example.test/api/v1',
    token: 'test-token',
  });

  await client.send(endpoints['measure.monitoring'], { params: { zoneId: 16 } });

  assert.equal(captured.url, 'https://example.test/api/v1/station/monitoring');
  assert.equal(captured.options.method, 'GET');
  assert.deepEqual(captured.options.params, { zoneId: 16 });
  assert.equal(captured.options.headers.Authorization, 'Bearer test-token');
});

test('sends public endpoints without an authorization header', async () => {
  let captured;
  const requestContext = {
    fetch: async (url, options) => {
      captured = { url, options };
      return { status: 200 };
    },
  };
  const client = new ApiClient(requestContext, {
    baseURL: 'https://example.test/api/v1',
  });

  await client.send(endpoints['auth.login'], {
    data: { SystemID: 'system', Username: 'user', Password: 'password' },
  });

  assert.equal(captured.url, 'https://example.test/api/v1/auth/login');
  assert.equal(captured.options.headers.Authorization, undefined);
});

test('fails before sending a protected request when no token is configured', () => {
  let sent = false;
  const client = new ApiClient(
    { fetch: async () => { sent = true; } },
    { baseURL: 'https://example.test/api/v1' },
  );

  assert.throws(() => client.send(endpoints['measure.monitoring']), /API_TOKEN is required/);
  assert.equal(sent, false);
});

test('allows an explicit unauthenticated request for negative auth checks', async () => {
  let captured;
  const client = new ApiClient({
    fetch: async (url, options) => {
      captured = { url, options };
      return { status: 401 };
    },
  }, { baseURL: 'https://example.test/api/v1' });

  await client.send(endpoints['station.listAll'], { auth: false });

  assert.equal(captured.options.headers.Authorization, undefined);
});

test('removes lowercase authorization headers before applying bearer authentication', async () => {
  let captured;
  const client = new ApiClient({
    fetch: async (url, options) => {
      captured = { url, options };
      return { status: 200 };
    },
  }, {
    baseURL: 'https://example.test/api/v1',
    token: 'new-token',
  });

  await client.send(endpoints['measure.monitoring'], {
    headers: {
      authorization: 'Bearer stale-token',
      Accept: 'application/json',
    },
  });

  assert.equal(captured.options.headers.Authorization, 'Bearer new-token');
  assert.equal(captured.options.headers.authorization, undefined);
  assert.equal(captured.options.headers.Accept, 'application/json');
});

test('preserves query params and request bodies while sending endpoint methods', async () => {
  let captured;
  const client = new ApiClient({
    fetch: async (url, options) => {
      captured = { url, options };
      return { status: 200 };
    },
  }, {
    baseURL: 'https://example.test/api/v1',
    token: 'test-token',
  });

  await client.send(endpoints['zone.update'], {
    params: { zoneId: 42 },
    data: { ZoneName: 'Updated zone' },
  });

  assert.equal(captured.url, 'https://example.test/api/v1/zone/update');
  assert.equal(captured.options.method, 'PUT');
  assert.deepEqual(captured.options.params, { zoneId: 42 });
  assert.deepEqual(captured.options.data, { ZoneName: 'Updated zone' });
});

test('catalog sends every endpoint with the correct HTTP method and auth policy', async () => {
  const endpointCatalog = require('../../src/api/endpoints.json');

  for (const endpoint of Object.values(endpointCatalog)) {
    let captured;
    const client = new ApiClient({
      fetch: async (url, options) => {
        captured = { url, options };
        return { status: 200 };
      },
    }, {
      baseURL: 'https://example.test/api/v1',
      token: 'catalog-token',
    });

    await client.send(endpoint);

    assert.equal(captured.options.method, endpoint.method);
    assert.equal(
      captured.url,
      `https://example.test/api/v1/${endpoint.path}`,
    );
    assert.equal(
      captured.options.headers.Authorization,
      endpoint.authRequired ? 'Bearer catalog-token' : undefined,
    );
  }
});

test('rejects missing request contexts, base URLs, and non-HTTP base URLs', () => {
  assert.throws(
    () => new ApiClient(null, { baseURL: 'https://example.test/api/v1' }),
    /APIRequestContext is required/,
  );
  assert.throws(
    () => new ApiClient({ fetch: async () => ({}) }),
    /baseURL is required/,
  );
  assert.throws(
    () => new ApiClient(
      { fetch: async () => ({}) },
      { baseURL: 'ftp://example.test/api/v1' },
    ),
    /must use HTTP or HTTPS/,
  );
});

test('rejects missing endpoint definitions and malformed endpoint fields', () => {
  const client = new ApiClient(
    { fetch: async () => ({ status: 200 }) },
    { baseURL: 'https://example.test/api/v1' },
  );

  assert.throws(() => client.send(null), /valid endpoint definition/);
  assert.throws(
    () => client.send({ method: 'GET' }),
    /valid endpoint definition/,
  );
  assert.throws(
    () => client.send({ method: 'GET', path: '' }),
    /valid endpoint definition/,
  );
});
