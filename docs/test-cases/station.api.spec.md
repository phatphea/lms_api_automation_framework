# Station API test cases

**Source:** [`tests/api/station.api.spec.js`](../../tests/api/station.api.spec.js)  
**Execution:** Live API; authenticated cases require `RUN_LIVE_API_TESTS=true` and API credentials.

| ID | Scenario and steps | Expected result | Additional gate/data |
|---|---|---|---|
| STA-01 | Request `station.listAll`. | Successful JSON response. | None. |
| STA-02 | Request `station.getStationDetailById` for configured station ID. | Successful JSON response. | Requires `API_STATION_ID`. |
| STA-03 | Request `station.getImageById` for configured station ID. | HTTP 200 and a non-empty content-type header. | Requires `API_STATION_ID`; response may be binary, not JSON. |
| STA-04 | Create a unique station using `station.manageDevice`; discover its generated ID; update station metadata; delete by its unique VP Start ID; verify it is absent. | Create/update/delete succeed; cleanup only targets the generated station identifier. | Mutation gate and `API_LOCATION_ID`. |

STA-04 uses generated `PW...` VP Start IDs; it never chooses an existing station ID for update/delete.
