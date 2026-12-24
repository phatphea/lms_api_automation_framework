class ApiClient {
  constructor(requestContext, { baseURL, token } = {}) {
    if (!requestContext || typeof requestContext.fetch !== 'function') {
      throw new TypeError('An APIRequestContext is required');
    }
    if (!baseURL) {
      throw new TypeError('A baseURL is required');
    }

    const parsedBaseURL = new URL(baseURL.endsWith('/') ? baseURL : `${baseURL}/`);
    if (!['http:', 'https:'].includes(parsedBaseURL.protocol)) {
      throw new TypeError('The API baseURL must use HTTP or HTTPS');
    }

    this.requestContext = requestContext;
    this.baseURL = parsedBaseURL;
    this.token = typeof token === 'string' ? token.trim() : '';
  }

  send(endpoint, options = {}) {
    if (!endpoint || !endpoint.method || !endpoint.path) {
      throw new TypeError('A valid endpoint definition is required');
    }

    const { auth = endpoint.authRequired, ...requestOptions } = options;
    const path = endpoint.path.replace(/^\/+/, '');
    const url = new URL(path, this.baseURL);
    const headers = { ...requestOptions.headers };

    if (auth) {
      if (!this.token) {
        throw new Error(`API_TOKEN is required for ${endpoint.method} ${endpoint.path}`);
      }

      for (const headerName of Object.keys(headers)) {
        if (headerName.toLowerCase() === 'authorization') {
          delete headers[headerName];
        }
      }
      headers.Authorization = `Bearer ${this.token}`;
    }

    return this.requestContext.fetch(url.toString(), {
      ...requestOptions,
      method: endpoint.method,
      headers,
    });
  }
}

module.exports = { ApiClient };
