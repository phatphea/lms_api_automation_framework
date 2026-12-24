# User group API test cases

**Source:** [`tests/api/user-group.api.spec.js`](../../tests/api/user-group.api.spec.js)  
**Execution:** Live API; requires `RUN_LIVE_API_TESTS=true` and valid login credentials.

| ID | Scenario and steps | Expected result | Additional gate/data |
|---|---|---|---|
| UG-01 | Request `userGroup.listAllUsers`. | Successful JSON response. | None. |
| UG-02 | Request `userGroup.listAllUserGroup`. | Successful JSON response. | None. |
| UG-03 | Request the duplicate catalog key `userGroup.listAllUserGroup2`. | Successful JSON response for its catalog route. | None. |
| UG-04 | Request `userGroup.listAllUserGroupDetail`. | Successful JSON response. | None. |
| UG-05 | Request `userGroup.listAllPermissions`. | Successful JSON response. | None. |
| UG-06 | Request `userGroup.getPermissionByGroupId` using `API_GROUP_ID`. | Successful JSON response. | Requires `API_GROUP_ID`. |
| UG-07 | Create a uniquely named group with an empty permission list; discover its ID; read its permissions; rename/update it; delete it. | Create/update/delete succeed; read returns JSON; cleanup uses only the discovered generated group ID. | Mutation gate. |

Permission IDs are intentionally empty for the generated-group lifecycle so the test does not grant application permissions.
