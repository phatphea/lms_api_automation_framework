# API client unit test cases

**Source:** [`tests/unit/api-client.test.js`](../../tests/unit/api-client.test.js)  
**Execution:** Local unit tests; no API server or credentials required.

| ID | Scenario | Expected result |
|---|---|---|
| CLIENT-01 | Send a protected GET endpoint under a base URL containing `/api/v1` with query parameters. | URL retains the base path; GET method and params pass through; bearer header is added. |
| CLIENT-02 | Send a public login endpoint with body data. | Correct URL is built and no Authorization header is added. |
| CLIENT-03 | Send a protected endpoint without a token. | Client throws before the request context is called. |
| CLIENT-04 | Explicitly send a request with `auth:false`. | No Authorization header is sent. |
| CLIENT-05 | Supply lowercase stale authorization and an Accept header to a protected endpoint. | Stale auth is removed, configured bearer token is used, and Accept is preserved. |
| CLIENT-06 | Send a PUT with params and body. | Endpoint method, params, and data are preserved in request options. |
| CLIENT-07 | Send every endpoint catalog entry through a fake request context. | For each entry, method, normalized URL, and auth-header policy match the catalog. |
| CLIENT-08 | Construct client without request context/base URL or with non-HTTP(S) URL. | TypeError is thrown with the corresponding configuration error. |
| CLIENT-09 | Send null or malformed endpoint definition. | TypeError is thrown before attempting a network request. |
