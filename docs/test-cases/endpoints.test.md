# Endpoint catalog unit test cases

**Source:** [`tests/unit/endpoints.test.js`](../../tests/unit/endpoints.test.js)  
**Execution:** Local unit tests; no API server required.

| ID | Scenario | Expected result |
|---|---|---|
| ENDPOINT-01 | Inspect every catalog entry. | Exactly 71 entries; each has an allowed HTTP method, non-empty normalized route, and boolean auth metadata. |
| ENDPOINT-02 | Collect the endpoint key prefixes. | All expected feature groups are present: abnormal, alarm, auth, eventLog, mcu, measure, notUse, setting, station, subSystem, userGroup, and zone. |
| ENDPOINT-03 | Check representative public and protected route auth flags. | Login/handheld login/current warnings/error-log download are public; station list and zone create are protected as asserted. |
