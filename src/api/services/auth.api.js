const endpoints = require('../endpoints.json');

class AuthApi {
  constructor(apiClient) {
    this.apiClient = apiClient;
  }

  login(credentials) {
    return this.apiClient.send(endpoints['auth.login'], { data: credentials });
  }

  register(user) {
    return this.apiClient.send(endpoints['auth.register'], { data: user });
  }

  updateUser(user) {
    return this.apiClient.send(endpoints['auth.update'], { data: user });
  }

  changePassword(passwordChange) {
    return this.apiClient.send(endpoints['auth.changePassword'], { data: passwordChange });
  }

  refreshToken() {
    return this.apiClient.send(endpoints['auth.refreshToken']);
  }

  handheldLogin(credentials) {
    return this.apiClient.send(endpoints['auth.handheldLogin'], { data: credentials });
  }
}

module.exports = { AuthApi };
