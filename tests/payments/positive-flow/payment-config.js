const credentials = require('../../support/credentials');

module.exports = {
  urls: {
    signin: 'https://scorefit-dev.web.app/signin',
    payments: 'https://scorefit-dev.web.app/payments',
  },
  credentials: {
    email: credentials.email,
    password: credentials.password,
  },
  search: {
    customerName: 'Mem Ee Avur',
    customerPhone: '9876492238',
    orderNumber: '00017',
  }
};
