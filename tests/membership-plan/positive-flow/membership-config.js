const uniqueSuffix = Date.now().toString().slice(-4);
const alphabet = 'abcdefghijklmnopqrstuvwxyz';
const letterSuffix = Array.from({ length: 4 }, () => alphabet[Math.floor(Math.random() * 26)]).join('');

const credentials = require('../../support/credentials');

module.exports = {
  urls: {
    signin: 'https://scorefit-dev.web.app/signin',
    plans: 'https://scorefit-dev.web.app/plans',
  },
  credentials: {
    email: credentials.email,
    password: credentials.password,
  },
  plan: {
    name: `Gym Membership-${letterSuffix.toUpperCase()}-${uniqueSuffix}`,
    durationDays: '90', // 3 months
    price: '4500',
  }
};
