# Auth API service unit test case

**Source:** [`tests/unit/auth.api.test.js`](../../tests/unit/auth.api.test.js)  
**Execution:** Local unit test using a fake API client; no network or credentials required.

| ID | Scenario | Expected result |
|---|---|---|
| AUTH-SVC-01 | Invoke login, register, update user, change password, refresh token, and handheld login through `AuthApi`. | Each method calls the matching catalog endpoint; body-bearing methods forward the supplied data; refresh sends no options/body. |
