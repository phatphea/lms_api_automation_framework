# Measurement and reporting API test cases

**Source:** [`tests/api/measure.api.spec.js`](../../tests/api/measure.api.spec.js)  
**Execution:** Live API; requires valid credentials. Existing identifiers are used only for read/report requests.

| ID | Scenario and steps | Expected result | Additional gate/data |
|---|---|---|---|
| MEAS-01 | Request `measure.monitoring` for `API_ZONE_ID`. | Successful JSON response. | Requires `API_ZONE_ID`. |
| MEAS-02 | Request `measure.load` for `API_VP_START_ID` and the current date. | Successful JSON response. | Requires `API_VP_START_ID`. |
| MEAS-03 | Request `measure.analysis` for `API_VP_START_ID` and a seven-day date range. | Successful JSON response. | Requires `API_VP_START_ID`. |
| MEAS-04 | Request `measure.mapView` for configured zone, or zone ID 0 when unset. | Successful JSON response. | No optional ID required by the test. |
| MEAS-05 | Submit date range, optional zone/station filter, and page to `measure.stationReport`. | Successful JSON response. | Authenticated. |

These are read/report requests; they do not update station measurements.
