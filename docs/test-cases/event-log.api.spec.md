# Event log API test cases

**Source:** [`tests/api/event-log.api.spec.js`](../../tests/api/event-log.api.spec.js)  
**Execution:** Live API. Search cases require login; log creation/upload cases are mutation-gated.

| ID | Scenario and steps | Expected result | Additional gate/data |
|---|---|---|---|
| LOG-01 | Search event logs with a seven-day date range, blank text search, and page 1. | Successful JSON response. | `RUN_LIVE_API_TESTS=true`. |
| LOG-02 | Search station logs with a seven-day date range, blank text search, and page 1. | Successful JSON response. | `RUN_LIVE_API_TESTS=true`. |
| LOG-03 | Create an event log entry with a unique marker and configured actor metadata. | Accepted create status. | Mutation gate and `API_USER_ID`. |
| LOG-04 | Create a station log entry with a unique marker and configured VP Start ID. | Accepted create status. | Mutation gate and `API_VP_START_ID`. |
| LOG-05 | Upload a uniquely named temporary error-log file, then download the exported error log. | Upload returns accepted status; download returns HTTP 200 and content-type. | Mutation gate; upload is append-only because the API collection has no cleanup endpoint. |

LOG-03/04 create audit records and are not deletable through the collection. Run only where test audit data is acceptable.
