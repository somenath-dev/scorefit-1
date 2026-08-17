const credentials = require('../../support/credentials'); // <-- Add this import

module.exports = {


  urls: {
    login: 'https://scorefit-dev.web.app/signin?callbackUrl=%2F',
    attendance: 'https://scorefit-dev.web.app/attendance',
    tracking: 'https://scorefit-dev.web.app/tracking',
    reports: 'https://scorefit-dev.web.app/reports/attendance'
  },
  credentials: {
    email: credentials.email,
    password: credentials.password,
  },
  testData: {
    member: {
      name: 'Testmemberpddg',
      notes: 'Member Check-In Test'
    },
    staff: {
      name: 'Staff JFKL',
      notes: 'Staff Check-In Test'
    }
  }
};
