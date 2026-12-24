# Authentication API test cases

**Source:** [`tests/api/auth.api.spec.js`](../../tests/api/auth.api.spec.js)  
**Execution:** Live API. All cases require `RUN_LIVE_API_TESTS=true`; authenticated cases need valid `API_SYSTEM_ID`, `API_USERNAME`, and `API_PASSWORD`.

| ID | Scenario and steps | Expected result | Additional gate/data |
|---|---|---|---|
| AUTH-01 | Submit configured system ID, username, and password to login; parse the returned token. | HTTP 200 and a non-empty supported bearer-token field. | Valid test credentials. |
| AUTH-02 | Submit a generated invalid username, invalid system ID, and invalid password to login. | HTTP client/auth error in the accepted set (400, 401, 403, 404, or 422); no successful login. | None beyond live-test flag. |
| AUTH-03 | Submit the configured account to handheld login; parse the returned token. | HTTP 200 and a non-empty supported bearer-token field. | Valid test credentials. |
| AUTH-04 | Call refresh-token using the authenticated API fixture. | Successful JSON response (200/201/202). | Valid test credentials; fixture logs in first. |
| AUTH-05 | Register a uniquely named user; discover its ID; update that user; attempt password change with an incorrect current password; void only the created user. | Create/update/void return accepted success statuses; invalid current password is rejected; cleanup targets only the generated username/ID. | Mutation gate plus `API_GROUP_ID` and `API_LOCATION_ID`. |

AUTH-05 currently tests the invalid-current-password path, not a successful password change or password-confirmation mismatch.
