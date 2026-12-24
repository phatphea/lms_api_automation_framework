# Settings API test cases

**Source:** [`tests/api/setting.api.spec.js`](../../tests/api/setting.api.spec.js)  
**Execution:** Live API; requires valid API credentials.

| ID | Scenario and steps | Expected result | Additional gate/data |
|---|---|---|---|
| SET-01 | Request `setting.listAllSetting`. | Successful JSON response. | `RUN_LIVE_API_TESTS=true`. |
| SET-02 | Create a station with a generated VP Start ID; set all alarm flags false and numeric thresholds to zero using `setting.modify`; list settings; delete the generated station. | Settings update succeeds; list returns JSON; cleanup targets the test station only. | Mutation gate and authenticated API credentials. |

The update does not use a configured pre-existing station identifier.
