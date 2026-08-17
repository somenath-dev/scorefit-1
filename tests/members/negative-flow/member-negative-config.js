const credentials = require('../../support/credentials');

module.exports = {
  urls: {
    signin: 'https://scorefit-dev.web.app/signin',
    members: 'https://scorefit-dev.web.app/members',
  },
  credentials: {
    email: credentials.email,
    password: credentials.password,
  },
  member: {
    validName: 'Test Negative Member',
    validPhone: '9876543210',
    shortPhone: '987654321',
    longPhone: '98765432100',
    invalidEmail: 'member#domain.com',
  }
};
