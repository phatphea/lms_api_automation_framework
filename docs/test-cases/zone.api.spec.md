# Zone API test cases

**Source:** [`tests/api/zone.api.spec.js`](../../tests/api/zone.api.spec.js)  
**Execution:** Live API; authenticated cases require `RUN_LIVE_API_TESTS=true` and valid credentials.

| ID | Scenario and steps | Expected result | Additional gate/data |
|---|---|---|---|
| ZONE-01 | Request `zone.listZones`. | Successful JSON response. | None. |
| ZONE-02 | Request `zone.listStationInZone` with system and zone IDs. | Successful JSON response. | Requires `API_ZONE_ID`. |
| ZONE-03 | Request `zone.listStationNotInZone` with system ID. | Successful JSON response. | Uses configured system ID. |
| ZONE-04 | Request `zone.listUserInZone` with zone ID. | Successful JSON response. | Requires `API_ZONE_ID`. |
| ZONE-05 | Request `zone.listUserNotInZone` with zone ID. | Successful JSON response. | Requires `API_ZONE_ID`. |
| ZONE-06 | Create a uniquely named zone and user; associate the generated user to the generated zone; confirm membership; remove the generated user and zone. | Membership appears in the zone's user list; cleanup targets only generated test data. | Mutation gate, `API_GROUP_ID`, and `API_LOCATION_ID`. |
| ZONE-07 | Create a unique zone; discover its ID; update its name; verify the ID is unchanged; delete it; confirm it is absent. | Create/update/delete succeed and final lookup confirms absence. | Mutation gate. |

ZONE-06 creates an account and uses `zone.manageZoneUser`; it does not modify membership for existing users or zones.
