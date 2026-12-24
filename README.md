# LMS API Automation Framework

Playwright API tests for the LMS service. The suite sends HTTP requests directly; it does not launch a browser or modify the LMS application code.

## 1. Prerequisites

On each team member's computer, install:

- Git, to obtain the project.
- Node.js LTS and its bundled npm. Use the same Node major version as the team's CI agent where possible.
- Network/VPN access to the selected LMS API environment.
- An API test account and a non-production environment for live and mutation testing.

Confirm the tools are available:

```powershell
node --version
npm --version
git --version
```

## 2. Get the project and install dependencies

Open PowerShell in the cloned project folder:

```powershell
git clone <team-repository-url>
Set-Location <cloned-project-folder>
npm.cmd ci
Copy-Item .env.example .env
```

`npm ci` installs the versions pinned in `package-lock.json`. Use `npm install` only when intentionally changing dependencies. The `.env` file is local and ignored by Git; never commit credentials.

## 3. Configure the target environment

Edit `.env` using values provided by the LMS/API environment owner:

| Variable | Required for | Meaning |
| --- | --- | --- |
| `API_BASE_URL` | All requests | Root API URL ending in `/api/v1`, for example `https://<test-host>/api/v1`. It must be reachable from this computer. |
| `API_TOKEN` | Direct requests using the `api` fixture | Optional bearer token. Authenticated feature tests log in with the credentials below instead. |
| `API_SYSTEM_ID` | Login and system-scoped calls | Test system identifier. |
| `API_USERNAME` | Authenticated live tests | LMS API test account username. |
| `API_PASSWORD` | Authenticated live tests | LMS API test account password. |
| `RUN_LIVE_API_TESTS` | Live tests | Set to `true` to enable requests to the configured LMS API. Defaults to `false`. |
| `RUN_MUTATION_TESTS` | Mutation cases | Set to `true` only for an approved, isolated test environment. Defaults to `false`. |
| `API_ZONE_ID` | Zone-specific reads | Existing test zone ID; read-only use. |
| `API_STATION_ID` | Station detail/image reads | Existing test station ID; read-only use. |
| `API_VP_START_ID` | Measurement and MCU reads | Existing test station's VP Start ID; read-only use. |
| `API_GROUP_ID` | Generated-user lifecycle | Existing test user-group ID used to create a disposable test user. |
| `API_LOCATION_ID` | Generated-user/subsystem tests | Existing test location ID used when creating isolated records. |
| `API_MACHINE_ID` | Activation status read | Test machine ID. |
| `API_USER_ID` | Event log create | User ID used as the actor for a test event. |

Use the API owner-provided test values; do not copy production credentials or personal data into `.env`. Prefer HTTPS. A missing optional ID skips only the tests that require it.

## 4. Run tests

### Local checks (no LMS network calls)

```powershell
npm.cmd run test:unit
```

This runs deterministic checks for API client behavior, token extraction, auth-service mappings, and endpoint catalog metadata.

### Safe default

```powershell
npm.cmd test
```

Unit tests run first. Playwright test cases are collected, but live scenarios skip unless `RUN_LIVE_API_TESTS=true`. This is safe for a fresh checkout with the example `.env`.

### Enable live read and negative scenarios

After entering valid test API credentials and ensuring the host is reachable:

```powershell
$env:RUN_LIVE_API_TESTS = 'true'
$env:RUN_MUTATION_TESTS = 'false'
npm.cmd run test:api
```

Or set those values in `.env`, then run `npm run test:api`. If environment variables were set only in the current PowerShell session, close that shell or clear them when finished:

```powershell
Remove-Item Env:RUN_LIVE_API_TESTS -ErrorAction SilentlyContinue
Remove-Item Env:RUN_MUTATION_TESTS -ErrorAction SilentlyContinue
```

Run one feature file when diagnosing:

```powershell
npm.cmd run test:api -- tests/api/auth.api.spec.js
```

### Enable isolated mutation scenarios

Only proceed after the API owner confirms the target is a disposable/non-production environment and the test account can create and remove test data:

```powershell
$env:RUN_LIVE_API_TESTS = 'true'
$env:RUN_MUTATION_TESTS = 'true'
npm.cmd run test:api
```

Set the optional IDs required by the particular test in `.env`. Mutating tests use generated names/IDs; lifecycle tests update and delete the record they create and attempt cleanup after failures. Some API operations are inherently append-only (event logs/error-log upload) or lack a safe paired create route (alarm deletion); their tests are gated and use unique data or invalid sentinel IDs instead of deleting existing application data. Do not run mutation tests against production or an unapproved shared system.

## 5. Read the results

Playwright prints each test as passed, failed, or skipped and writes an HTML report:

```powershell
npx.cmd playwright show-report
```

To re-run after fixing a failure:

```powershell
npm.cmd run test:api
```

- **Skipped** means the test was disabled by `RUN_LIVE_API_TESTS`, `RUN_MUTATION_TESTS`, or a missing optional ID. It was not exercised; a skip is not a pass.
- **Failed with connection/DNS/timeout errors** usually means the API host, VPN, network, or service is unavailable.
- **Failed during authentication setup** means the credentials/system ID are invalid or the login response contract changed.
- **HTTP 400/404/405** can indicate required query/body fields are missing, or that the deployed API route/method differs from the collection.
- **Authorization test returns 200** means the route is accepting unauthenticated access although the catalog marks it protected; confirm intended policy with the API owner.
- **Mutation failure or cleanup failure** requires checking the test environment for an orphaned record using its unique `pw-`/`PW` identifier before retrying.

Do not make a failing test pass by widening accepted status codes or weakening assertions without confirming the API's intended contract. The Postman collection has request examples but no response examples, so most response checks currently validate HTTP status and JSON shape rather than full response schemas.

## 6. Feature coverage

API specs are split by collection area:

- `auth.api.spec.js`
- `authorization.api.spec.js`
- `user-group.api.spec.js`
- `sub-system.api.spec.js`
- `zone.api.spec.js`
- `station.api.spec.js`
- `mcu.api.spec.js`
- `setting.api.spec.js`
- `alarm.api.spec.js`
- `measure.api.spec.js`
- `event-log.api.spec.js`
- `abnormal.api.spec.js`

Collection entries explicitly marked “not use” are not sent to the live service. The endpoint catalog and its contract checks are in `src/api/endpoints.json` and `tests/unit`.

Detailed test-case documents are maintained separately for each API and unit test file in [docs/test-cases/README.md](docs/test-cases/README.md).

## 7. Add or update a test

1. Confirm the endpoint path, method, parameters, body field names, and auth requirement with the Postman collection or API owner.
2. Add/update the sanitized method/path/auth entry in `src/api/endpoints.json`. Do not copy collection credentials, host variables, or production record IDs.
3. Put the test in the corresponding `tests/api/<feature>.api.spec.js` file and reuse `api` or `authenticatedApi` from `tests/fixtures/api.fixture.js`.
4. Cover success and relevant invalid-input/auth cases. Use required query/body fields to avoid confusing validation errors with authentication results.
5. Gate live requests with `RUN_LIVE_API_TESTS`; gate state changes with `RUN_MUTATION_TESTS`.
6. For update/delete coverage, create a unique record in that same test, operate only on its discovered ID, verify the result, and clean it up in `finally`.
7. Run `npm.cmd run test:unit`, then the specific spec. Run all live tests only against an approved test environment.

Example read test:

```js
const { test, expect } = require('../fixtures/api.fixture');
const endpoints = require('../../src/api/endpoints.json');
const { expectJsonSuccess, requireLive } = require('../helpers/feature-api');

test('lists stations', async ({ authenticatedApi }) => {
  requireLive(test);
  const response = await authenticatedApi.send(endpoints['station.listAll']);
  await expectJsonSuccess(response, expect);
});
```

## 8. Project layout

- `src/config/env.js` — dotenv and runtime configuration
- `src/api/endpoints.json` — sanitized endpoint catalog
- `src/api/api-client.js` — URL, request, and bearer-auth handling
- `src/api/services/` — API service helpers
- `tests/fixtures/` — Playwright request fixtures
- `tests/helpers/` — reusable assertions, gates, and test utilities
- `tests/api/` — feature-specific live API tests
- `tests/unit/` — local, deterministic tests
