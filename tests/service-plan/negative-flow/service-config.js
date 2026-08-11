const credentials = require('../../support/credentials');

module.exports = {
  urls: {
    signin: 'https://scorefit-dev.web.app/signin',
    servicePlans: 'https://scorefit-dev.web.app/session-plans',
  },
  credentials: {
    email: credentials.email,
    password: credentials.password,
  },
  servicePlan: {
    validName: 'Valid Service Plan',
    validValidity: '30',
    validPrice: '1000',
    invalidZeroValidity: '0',
    invalidNegativeValidity: '-5',
    invalidNegativePrice: '-100',
    invalidSessionsCount: '0',
  }
};
