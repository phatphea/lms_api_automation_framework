# MCU API test cases

**Source:** [`tests/api/mcu.api.spec.js`](../../tests/api/mcu.api.spec.js)  
**Execution:** Live API. The station lookup is public; the telemetry lifecycle requires valid API login and mutation opt-in.

| ID | Scenario and steps | Expected result | Additional gate/data |
|---|---|---|---|
| MCU-01 | Call `mcu.getStationByVpStartId` with `API_VP_START_ID`. | Successful JSON response. | `RUN_LIVE_API_TESTS=true` and `API_VP_START_ID`. |
| MCU-02 | Create a uniquely identified station; discover it; submit zero-valued telemetry through `mcu.mcuModify`; read it back; delete only that generated station. | Telemetry update succeeds, readback returns JSON, and station cleanup targets only its generated VP Start ID. | Mutation gate and authenticated API credentials. |

The telemetry body follows the collection's outer array/object shape and uses zero values so the scenario does not send operational-looking measurements.
