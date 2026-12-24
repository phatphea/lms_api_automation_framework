# Abnormal records API test cases

**Source:** [`tests/api/abnormal.api.spec.js`](../../tests/api/abnormal.api.spec.js)  
**Execution:** Live API; requires valid login credentials.

| ID | Scenario and steps | Expected result | Additional gate/data |
|---|---|---|---|
| ABN-01 | Request `abnormal.listAbnormal` with the configured system ID. | Successful JSON response. | `RUN_LIVE_API_TESTS=true`. |
| ABN-02 | Submit a seven-day date range, optional zone/station filters, blank search, and page 1 to `abnormal.listAbnormalEvent`. | Successful JSON response. | `RUN_LIVE_API_TESTS=true`. |

If the deployed endpoint responds with 404, verify the collection path and method with the API owner; do not treat a 404 as a successful query response.
