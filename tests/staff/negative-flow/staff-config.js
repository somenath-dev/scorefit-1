const uniqueSuffix = Date.now().toString().slice(-4);
const alphabet = 'abcdefghijklmnopqrstuvwxyz';
const letterSuffix = Array.from({ length: 4 }, () => alphabet[Math.floor(Math.random() * 26)]).join('');
const phoneSuffix = Math.floor(10000 + Math.random() * 90000).toString();

const credentials = require('../../support/credentials');

module.exports = {
  urls: {
    signin: 'https://scorefit-dev.web.app/signin',
    staff: 'https://scorefit-dev.web.app/staff',
  },
  credentials: {
    email: credentials.email,
    password: credentials.password,
  },
  staff: {
    validName: `StaffNeg ${letterSuffix.toUpperCase()}`,
    role: 'trainer',
    validPhone: `98761${phoneSuffix}`,
    shortPhone: '123456789',      // 9 digits
    longPhone: '12345678901',    // 11 digits
    invalidEmail: 'staff#domain.com',
    validEmail: `staff.neg.${uniqueSuffix}@example.com`,
  }
};
