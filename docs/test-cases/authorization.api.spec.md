# API authorization test cases

**Source:** [`tests/api/authorization.api.spec.js`](../../tests/api/authorization.api.spec.js)  
**Execution:** Live API only; requires `RUN_LIVE_API_TESTS=true`. Calls protected read/report endpoints without sending bearer authentication. Tests requiring existing record IDs skip if the relevant ID is unset.

Each case sends a valid-shaped request (including query/body parameters where the route needs them) with `auth: false`.

| ID range | Endpoints exercised | Expected result |
|---|---|---|
| AUTHZ-01–03 | `userGroup.listAllUsers`, `userGroup.listAllUserGroup`, `userGroup.listAllPermissions` | HTTP 401 or 403. |
| AUTHZ-04 | `subSystem.listAllSubSystem` | HTTP 401 or 403. |
| AUTHZ-05–09 | `zone.listZones`, `zone.listStationNotInZone`, `zone.listStationInZone`, `zone.listUserInZone`, `zone.listUserNotInZone` | HTTP 401 or 403; zone-specific cases require `API_ZONE_ID`. |
| AUTHZ-10–12 | `station.listAll`, `station.getStationDetailById`, `station.getImageById` | HTTP 401 or 403; detail/image require `API_STATION_ID`. |
| AUTHZ-13 | `setting.listAllSetting` | HTTP 401 or 403. |
| AUTHZ-14 | `alarm.listAlarm` | HTTP 401 or 403. |
| AUTHZ-15–18 | `alarm.listAlarmEventFromToDate`, `alarm.overCurrentReport`, `alarm.listCurrentWarningEventFromToDate`, `alarm.stationReport` | HTTP 401 or 403 using date/report-shaped inputs. |
| AUTHZ-19–23 | `measure.monitoring`, `measure.load`, `measure.analysis`, `measure.mapView`, `measure.stationReport` | HTTP 401 or 403; monitoring requires `API_ZONE_ID`; load/analysis require `API_VP_START_ID`. |
| AUTHZ-24–25 | `eventLog.listEventLog`, `eventLog.listStationLog` | HTTP 401 or 403 using date/page body fields. |
| AUTHZ-26–27 | `abnormal.listAbnormal`, `abnormal.listAbnormalEvent` | HTTP 401 or 403. |

A 200 response is a test failure: it means the route accepted an unauthenticated request despite the endpoint catalog marking it protected. Confirm the intended policy with the API owner rather than weakening the assertion.
