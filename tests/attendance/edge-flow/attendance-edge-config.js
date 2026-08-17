const credentials = require('../../support/credentials');

module.exports = {
  urls: {
    login: 'https://scorefit-dev.web.app/signin?callbackUrl=%2F',
    attendance: 'https://scorefit-dev.web.app/attendance',
    tracking: 'https://scorefit-dev.web.app/tracking',
    reports: 'https://scorefit-dev.web.app/reports/attendance',
    memberSessions: 'https://scorefit-dev.web.app/member-sessions'
  },
  credentials: {
    email: credentials.email,
    password: credentials.password,
  },
  testData: {
    member: {
      name: 'Testmemberpddg',
      notes: 'Edge Flow Punch Test'
    },
    zeroVisitsMember: {
      name: 'Zero Visit Member'
    }
  }
};
