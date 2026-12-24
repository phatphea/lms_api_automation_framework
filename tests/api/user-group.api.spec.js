const { randomUUID } = require('node:crypto');
const { test, expect } = require('../fixtures/api.fixture');
const endpoints = require('../../src/api/endpoints.json');
const {
  expectJsonSuccess,
  expectSuccessStatus,
  findRecordId,
  requireLive,
  testIds,
} = require('../helpers/feature-api');

test.describe('User group API', () => {
  const listCases = [
    ['lists all users', 'userGroup.listAllUsers'],
    ['lists user groups', 'userGroup.listAllUserGroup'],
    ['lists the duplicate user-group route', 'userGroup.listAllUserGroup2'],
    ['lists user-group details', 'userGroup.listAllUserGroupDetail'],
    ['lists available permissions', 'userGroup.listAllPermissions'],
  ];

  for (const [title, endpointName] of listCases) {
    test(title, async ({ authenticatedApi }) => {
      requireLive(test);
      const response = await authenticatedApi.send(endpoints[endpointName]);
      await expectJsonSuccess(response, expect);
    });
  }

  test('gets permissions for a configured group', async ({ authenticatedApi }) => {
    requireLive(test, { ids: ['groupId'] });
    const response = await authenticatedApi.send(endpoints['userGroup.getPermissionByGroupId'], {
      params: { userGroupId: testIds.groupId },
    });
    await expectJsonSuccess(response, expect);
  });

  test('creates, reads, updates, and deletes only its generated user group',
    async ({ authenticatedApi }) => {
      requireLive(test, { mutation: true });

      const groupName = `pw-group-${randomUUID().slice(0, 12)}`;
      const createData = {
        ParentID: 0,
        GroupName: groupName,
        Note: 'Created by Playwright API test',
        PermissionIds: [],
      };
      let createAttempted = false;
      let groupId = null;

      async function locateCreatedGroup() {
        const response = await authenticatedApi.send(endpoints['userGroup.listAllUserGroup']);
        const groups = await expectJsonSuccess(response, expect);
        return findRecordId(groups, 'GroupName', groupName);
      }

      try {
        createAttempted = true;
        const createResponse = await authenticatedApi.send(endpoints['userGroup.createNew'], {
          data: createData,
        });
        expectSuccessStatus(createResponse, expect, [200, 201]);
        const body = await createResponse.json();
        groupId = findRecordId(body, 'GroupName', groupName);
        if (groupId === null) groupId = await locateCreatedGroup();
        expect(groupId, 'the created group ID must be discoverable for safe update and cleanup')
          .not.toBeNull();

        const permissionResponse = await authenticatedApi.send(
          endpoints['userGroup.getPermissionByGroupId'],
          { params: { userGroupId: groupId } },
        );
        await expectJsonSuccess(permissionResponse, expect);

        const updateResponse = await authenticatedApi.send(endpoints['userGroup.update'], {
          data: {
            ID: Number(groupId),
            ParentID: 0,
            GroupName: `${groupName}-updated`,
            Note: 'Updated by Playwright API test',
            PermissionIds: [],
          },
        });
        expectSuccessStatus(updateResponse, expect, [200, 204]);
      } finally {
        if (createAttempted) {
          if (groupId === null) groupId = await locateCreatedGroup();
          if (groupId !== null) {
            const deleteResponse = await authenticatedApi.send(
              endpoints['userGroup.deleteUserGroupById'],
              { params: { userGroupId: groupId } },
            );
            expectSuccessStatus(deleteResponse, expect, [200, 204]);
          }
        }
      }
    });
});
