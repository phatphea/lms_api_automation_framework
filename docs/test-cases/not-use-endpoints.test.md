# Not-use endpoint unit test case

**Source:** [`tests/unit/not-use-endpoints.test.js`](../../tests/unit/not-use-endpoints.test.js)  
**Execution:** Local unit test only. These endpoints are not called against the live API.

| ID | Scenario | Expected result |
|---|---|---|
| UNUSED-01 | Select catalog keys prefixed `notUse.` and inspect method/auth metadata. | Six entries exist; each is POST and marked unauthenticated. This preserves collection metadata without invoking the routes. |
