const credentials = require('../../support/credentials');

module.exports = {
  urls: {
    signin: 'https://scorefit-dev.web.app/signin',
    orders: 'https://scorefit-dev.web.app/orders',
  },
  credentials: {
    email: credentials.email,
    password: credentials.password,
  }
};
