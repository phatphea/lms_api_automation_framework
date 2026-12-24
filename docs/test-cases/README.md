# LMS API test case documents

This folder documents every test source file under `tests/api` and `tests/unit`. One document corresponds to one source test file. Case IDs are local to the document and map to the test titles in that source file.

## Shared execution rules

- **Unit** cases use local fakes/data only; run with `npm.cmd run test:unit`.
- **Live** API cases call the configured API. Set `RUN_LIVE_API_TESTS=true`, `API_BASE_URL`, `API_SYSTEM_ID`, `API_USERNAME`, and `API_PASSWORD` as required.
- **ID-dependent** cases also require the named `API_*_ID` variable. If not configured, the test skips rather than using an example collection ID against an environment.
- **Mutation-gated** cases additionally require `RUN_MUTATION_TESTS=true`. Use only an approved, disposable/non-production environment.
- The collection provides request examples but not response schemas. Unless otherwise stated, success expects a documented accepted HTTP status and JSON content/object response; it does not assert undocumented response fields.

## Test-file documents

### API suites

- [Authentication API](auth.api.spec.md) — `tests/api/auth.api.spec.js`
- [Authorization API](authorization.api.spec.md) — `tests/api/authorization.api.spec.js`
- [User group API](user-group.api.spec.md) — `tests/api/user-group.api.spec.js`
- [Subsystem API](sub-system.api.spec.md) — `tests/api/sub-system.api.spec.js`
- [Zone API](zone.api.spec.md) — `tests/api/zone.api.spec.js`
- [Station API](station.api.spec.md) — `tests/api/station.api.spec.js`
- [MCU API](mcu.api.spec.md) — `tests/api/mcu.api.spec.js`
- [Settings API](setting.api.spec.md) — `tests/api/setting.api.spec.js`
- [Alarm API](alarm.api.spec.md) — `tests/api/alarm.api.spec.js`
- [Measurement API](measure.api.spec.md) — `tests/api/measure.api.spec.js`
- [Event log API](event-log.api.spec.md) — `tests/api/event-log.api.spec.js`
- [Abnormal records API](abnormal.api.spec.md) — `tests/api/abnormal.api.spec.js`

### Unit suites

- [API client unit cases](api-client.test.md) — `tests/unit/api-client.test.js`
- [Auth service unit case](auth-service.test.md) — `tests/unit/auth.api.test.js`
- [Endpoint catalog unit cases](endpoints.test.md) — `tests/unit/endpoints.test.js`
- [Not-use endpoint unit case](not-use-endpoints.test.md) — `tests/unit/not-use-endpoints.test.js`
- [Token extractor unit cases](token-extractor.test.md) — `tests/unit/token-extractor.test.js`

## Run a specific suite

```powershell
npm.cmd run test:api -- tests/api/auth.api.spec.js
npm.cmd run test:api -- tests/api/zone.api.spec.js
npm.cmd run test:unit
```

For prerequisites and environment configuration, see the project [setup guide](../../README.md).
