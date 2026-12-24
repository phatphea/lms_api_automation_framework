# Token extractor unit test cases

**Source:** [`tests/unit/token-extractor.test.js`](../../tests/unit/token-extractor.test.js)  
**Execution:** Local unit tests; no API server or credentials required.

| ID | Scenario | Expected result |
|---|---|---|
| TOKEN-01 | Extract a login token from a nested object containing both `Token` and `AccessToken`. | Return the access token. |
| TOKEN-02 | Parse a response with no supported token field. | Throw a clear missing-token error. |
| TOKEN-03 | Search nested arrays/objects containing fallback fields. | Return the first supported fallback token found by the extractor. |
| TOKEN-04 | Place `jwtToken` before a nested `accessToken`. | Prefer `accessToken` independent of traversal position. |
| TOKEN-05 | Provide only blank/null supported token values. | Reject the response with a missing-token error. |
