async function expectSuccessfulJson(response, expect) {
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toMatch(/application\/json/i);

  const responseBody = await response.json();
  expect(responseBody).not.toBeNull();
  expect(typeof responseBody).toBe('object');
  return responseBody;
}

module.exports = { expectSuccessfulJson };
