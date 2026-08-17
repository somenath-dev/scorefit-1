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
    invalidPin: '999999',
    emptyPersonError: 'Please select a person',
    expiredMember: 'Expired Member',
    completedMember: 'Completed Member',
    upcomingMember: 'Upcoming Member',
  }
};
