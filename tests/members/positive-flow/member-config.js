const uniqueSuffix = Date.now().toString().slice(-4);
const alphabet = 'abcdefghijklmnopqrstuvwxyz';
const letterSuffix = Array.from({ length: 4 }, () => alphabet[Math.floor(Math.random() * 26)]).join('');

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
    name: `TestMember${letterSuffix.toUpperCase()}`,
    phone: `999000${uniqueSuffix}`,
    email: `test.member.${uniqueSuffix}@example.com`,
    dob: '15/05/1995',
    dobISO: '1995-05-15',
    gender: 'male',
    address: '123 Test St',
    city: 'New York',
  }
};
