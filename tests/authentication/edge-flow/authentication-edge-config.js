module.exports = {
  urls: {
    base: 'https://scorefit-dev.web.app',
    signin: '/signin',
    signup: '/signup',
    pricing: '/pricing',
    settings: '/settings',
    acceptInvite: '/accept-invite',
  },
  testData: {
    staleTokenUser: {
      email: 'stale.token@scorefit.test',
      password: 'Password123!',
    },
    noTenantUser: {
      email: 'no.tenant@scorefit.test',
      password: 'Password123!',
    },
    invite: {
      id: 'rate-limit-test-invite',
      token: 'some-very-long-token-string-here',
      email: 'rate.limit@scorefit.test',
    },
    accountDeletionUser: {
      email: 'delete.tenant@scorefit.test',
      password: 'Password123!',
    }
  }
};
