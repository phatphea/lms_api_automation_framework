# Alarm API test cases

**Source:** [`tests/api/alarm.api.spec.js`](../../tests/api/alarm.api.spec.js)  
**Execution:** Live API; authenticated scenarios require valid login credentials. Public current-warning listing uses the API fixture without bearer auth.

| ID | Scenario and steps | Expected result | Additional gate/data |
|---|---|---|---|
| ALM-01 | Request `alarm.listAlarm` with configured system ID. | Successful JSON response. | Authenticated. |
| ALM-02 | Request public `alarm.listCurrentWarning` with configured system ID. | Successful JSON response. | `API_SYSTEM_ID`; public route. |
| ALM-03 | Submit a seven-day date range and page/filter fields to `alarm.listAlarmEventFromToDate`. | Successful JSON response. | Authenticated. |
| ALM-04 | Submit a seven-day date range and filters to `alarm.overCurrentReport`. | Successful JSON response. | Authenticated. |
| ALM-05 | Submit a seven-day date range and filters to `alarm.listCurrentWarningEventFromToDate`. | Successful JSON response. | Authenticated. |
| ALM-06 | Submit the station-report body to `alarm.stationReport`. | Successful JSON response. | Authenticated. |
| ALM-07 | Call `alarm.deleteById` with sentinel `alarmId=-1`. | Client error/not-found response; no real alarm ID is selected or deleted. | Mutation gate. |

The collection has no alarm-create operation, so ALM-07 is a negative invalid-ID case, not a delete lifecycle.
