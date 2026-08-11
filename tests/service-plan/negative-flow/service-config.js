module.exports = {
  urls: {
    signin: 'https://scorefit-dev.web.app/signin',
    servicePlans: 'https://scorefit-dev.web.app/session-plans',
  },
  credentials: {
    email: 'fitzoMaximum@gmail.com',
    password: '87654321',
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
