const { test, expect } = require('../fixtures/api.fixture');
const endpoints = require('../../src/api/endpoints.json');
const {
  liveApiTestsEnabled,
  loginCredentials,
} = require('../../src/config/env');
const { reportDateRange, testIds } = require('../helpers/feature-api');

test.describe('API authorization', () => {
  test.describe.configure({ mode: 'parallel' });

  const safeProtectedCases = [
    ['userGroup.listAllUsers', {}],
    ['userGroup.listAllUserGroup', {}],
    ['userGroup.listAllPermissions', {}],
    ['subSystem.listAllSubSystem', {}],
    ['zone.listZones', {}],
    ['zone.listStationNotInZone', { params: { systemId: loginCredentials.systemId } }],
    ['zone.listStationInZone', {
      params: { systemId: loginCredentials.systemId, zoneId: testIds.zoneId },
      required: ['systemId', 'zoneId'],
    }],
    ['zone.listUserInZone', {
      params: { zoneId: testIds.zoneId },
      required: ['zoneId'],
    }],
    ['zone.listUserNotInZone', {
      params: { zoneId: testIds.zoneId },
      required: ['zoneId'],
    }],
    ['station.listAll', {}],
    ['station.getStationDetailById', {
      params: { stationId: testIds.stationId },
      required: ['stationId'],
    }],
    ['station.getImageById', {
      params: { stationId: testIds.stationId },
      required: ['stationId'],
    }],
    ['setting.listAllSetting', {}],
    ['alarm.listAlarm', {
      params: { systemId: loginCredentials.systemId },
      required: ['systemId'],
    }],
    ['alarm.listAlarmEventFromToDate', {
      data: { ...reportDateRange(), ZoneId: null, TextSearch: '', VpStartID: '', Page: 1 },
    }],
    ['alarm.overCurrentReport', {
      data: { ...reportDateRange(), ZoneId: null, TextSearch: '', Page: 1 },
    }],
    ['alarm.listCurrentWarningEventFromToDate', {
      data: { ...reportDateRange(), ZoneId: null, TextSearch: '', VpStartID: '', Page: 1 },
    }],
    ['alarm.stationReport', {
      data: { ZoneId: testIds.zoneId ? Number(testIds.zoneId) : 0, TextSearch: '', FromDate: null, ToDate: null },
    }],
    ['measure.monitoring', {
      params: { zoneId: testIds.zoneId },
      required: ['zoneId'],
    }],
    ['measure.load', {
      params: { vpStartId: testIds.vpStartId, filterDate: reportDateRange().ToDate },
      required: ['vpStartId'],
    }],
    ['measure.analysis', {
      params: {
        vpStartId: testIds.vpStartId,
        fromDate: reportDateRange().FromDate,
        toDate: reportDateRange().ToDate,
      },
      required: ['vpStartId'],
    }],
    ['measure.mapView', { params: { zoneId: testIds.zoneId || 0 } }],
    ['measure.stationReport', {
      data: {
        ...reportDateRange(),
        ZoneId: testIds.zoneId ? Number(testIds.zoneId) : null,
        TextSearch: '',
        VpStartID: testIds.vpStartId || '',
        Page: 1,
      },
    }],
    ['eventLog.listEventLog', {
      data: { ...reportDateRange(), TextSearch: '', Page: 1 },
    }],
    ['eventLog.listStationLog', {
      data: { ...reportDateRange(), TextSearch: '', Page: 1 },
    }],
    ['abnormal.listAbnormal', {
      params: { systemId: loginCredentials.systemId },
      required: ['systemId'],
    }],
    ['abnormal.listAbnormalEvent', {
      data: { ...reportDateRange(), ZoneId: null, TextSearch: '', VpStartID: '', Page: 1 },
    }],
  ];

  for (const [endpointName, options] of safeProtectedCases) {
    test(`rejects unauthenticated ${endpointName}`, async ({ api }) => {
      test.skip(!liveApiTestsEnabled, 'Set RUN_LIVE_API_TESTS=true to run live API tests');
      test.skip(
        (options.required || []).some((id) => !testIds[id] && !loginCredentials[id]),
        'Configure the IDs required by this read-only authorization scenario',
      );
      const { required, ...requestOptions } = options;
      const response = await api.send(endpoints[endpointName], { ...requestOptions, auth: false });
      expect([401, 403]).toContain(response.status());
    });
  }
});
