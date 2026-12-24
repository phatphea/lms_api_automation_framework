require('dotenv').config();

const apiBaseUrl = process.env.API_BASE_URL || 'http://127.0.0.1:8125/api/v1';

module.exports = {
  apiBaseUrl,
  apiToken: process.env.API_TOKEN,
  liveApiTestsEnabled: process.env.RUN_LIVE_API_TESTS === 'true',
  mutationTestsEnabled: process.env.RUN_MUTATION_TESTS === 'true',
  loginCredentials: {
    systemId: process.env.API_SYSTEM_ID,
    username: process.env.API_USERNAME,
    password: process.env.API_PASSWORD,
  },
  testIds: {
    systemId: process.env.API_SYSTEM_ID,
    zoneId: process.env.API_ZONE_ID,
    stationId: process.env.API_STATION_ID,
    vpStartId: process.env.API_VP_START_ID,
    userId: process.env.API_USER_ID,
    groupId: process.env.API_GROUP_ID,
    locationId: process.env.API_LOCATION_ID,
    machineId: process.env.API_MACHINE_ID,
  },
};
