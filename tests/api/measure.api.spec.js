const { test, expect } = require("../fixtures/api.fixture");
const endpoints = require("../../src/api/endpoints.json");
const {
  expectJsonSuccess,
  loginCredentials,
  reportDateRange,
  requireLive,
  testIds,
} = require("../helpers/feature-api");

test.describe("Measurement and reporting API", () => {
  test("gets monitoring data", async ({ authenticatedApi }) => {
    requireLive(test, { ids: ["zoneId"] });
    const response = await authenticatedApi.send(
      endpoints["measure.monitoring"],
      {
        params: { zoneId: testIds.zoneId },
      },
    );
    await expectJsonSuccess(response, expect);
  });

  test("gets load data for a station and date", async ({
    authenticatedApi,
  }) => {
    requireLive(test, { ids: ["vpStartId"] });
    const response = await authenticatedApi.send(endpoints["measure.load"], {
      params: {
        vpStartId: testIds.vpStartId,
        filterDate: reportDateRange().ToDate,
      },
    });
    await expectJsonSuccess(response, expect);
  });

  test("gets analysis data for a station and date range", async ({
    authenticatedApi,
  }) => {
    requireLive(test, { ids: ["vpStartId"] });
    const response = await authenticatedApi.send(
      endpoints["measure.analysis"],
      {
        params: {
          vpStartId: testIds.vpStartId,
          ...{
            fromDate: reportDateRange().FromDate,
            toDate: reportDateRange().ToDate,
          },
        },
      },
    );
    await expectJsonSuccess(response, expect);
  });

  test("gets map data for a configured zone", async ({ authenticatedApi }) => {
    requireLive(test);
    const response = await authenticatedApi.send(endpoints["measure.mapView"], {
      params: { zoneId: testIds.zoneId || 0 },
    });
    await expectJsonSuccess(response, expect);
  });

  test("generates the measurement station report", async ({
    authenticatedApi,
  }) => {
    requireLive(test);
    const range = reportDateRange();
    const response = await authenticatedApi.send(
      endpoints["measure.stationReport"],
      {
        data: {
          ...range,
          ZoneId: testIds.zoneId ? Number(testIds.zoneId) : null,
          TextSearch: "",
          VpStartID: testIds.vpStartId || "",
          Page: 1,
        },
      },
    );
    await expectJsonSuccess(response, expect);
  });
});
