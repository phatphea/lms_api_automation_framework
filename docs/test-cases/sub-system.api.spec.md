# Subsystem API test cases

**Source:** [`tests/api/sub-system.api.spec.js`](../../tests/api/sub-system.api.spec.js)  
**Execution:** Live API; authenticated cases require `RUN_LIVE_API_TESTS=true` and API credentials. Activation-status reads use the public API fixture.

| ID | Scenario and steps | Expected result | Additional gate/data |
|---|---|---|---|
| SUB-01 | Request `subSystem.listAllSubSystem`. | Successful JSON response. | None. |
| SUB-02 | Request `subSystem.listStationInSubSystem` for configured system ID. | Successful JSON response. | Authenticated. |
| SUB-03 | Request `subSystem.listStationNotInSubSystem` for configured system ID. | Successful JSON response. | Authenticated. |
| SUB-04 | Request `subSystem.checkActivate` with configured system and machine IDs. | Successful JSON response. | Requires `API_MACHINE_ID`; public route. |
| SUB-05 | Create a uniquely named subsystem; discover its ID; update it; call void; delete the same record; verify its name is absent. | Each mutation succeeds and final lookup confirms removal. | Mutation gate and `API_LOCATION_ID`. |
| SUB-06 | Create a uniquely named subsystem and call `deleteManageSubSystem` with its ID; use direct delete as cleanup if it remains. | Managed delete succeeds; cleanup never selects a pre-existing subsystem. | Mutation gate and `API_LOCATION_ID`. |
| SUB-07 | Submit system activation with deliberately invalid system/machine/account fields. | A client/auth/not-found error is returned; activation is not successful. | Live flag; public route. |
