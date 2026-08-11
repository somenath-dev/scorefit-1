const uniqueSuffix = Date.now().toString().slice(-4);
const alphabet = 'abcdefghijklmnopqrstuvwxyz';
const letterSuffix = Array.from({ length: 4 }, () => alphabet[Math.floor(Math.random() * 26)]).join('');
const phoneSuffix = Math.floor(10000 + Math.random() * 90000).toString();

const credentials = require('../../support/credentials');

module.exports = {
  urls: {
    signin: 'https://scorefit-dev.web.app/signin',
    staff: 'https://scorefit-dev.web.app/staff',
    servicePlans: 'https://scorefit-dev.web.app/session-plans',
    members: 'https://scorefit-dev.web.app/members',
  },
  credentials: {
    email: credentials.email,
    password: credentials.password,
  },
  staff: {
    name: `Trainer-${letterSuffix.toUpperCase()}-${uniqueSuffix}`,
    role: 'trainer',
    phone: `98762${phoneSuffix}`,
    email: `trainer.${uniqueSuffix}@example.com`,
  },
  servicePlan: {
    name: `PT Plan Inactive Trainer-${letterSuffix.toUpperCase()}-${uniqueSuffix}`,
    durationDays: '30',
    price: '1500',
    membershipRequired: 'Not Required',
    gymAccess: 'Grant access during service',
  },
  member: {
    name: 'ANINDYA MAHATO',
  }
};
