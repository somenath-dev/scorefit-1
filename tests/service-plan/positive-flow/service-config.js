const uniqueSuffix = Date.now().toString().slice(-4);
const alphabet = 'abcdefghijklmnopqrstuvwxyz';
const letterSuffix = Array.from({ length: 4 }, () => alphabet[Math.floor(Math.random() * 26)]).join('');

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
  servicePlan1: {
    name: `SrvPlan-Val-${letterSuffix.toUpperCase()}-${uniqueSuffix}`,
    durationDays: '30',
    price: '1500',
    membershipRequired: 'Not Required',
    gymAccess: 'Grant access during service',
  },
  servicePlan2: {
    name: `SrvPlan-Sess-${letterSuffix.toUpperCase()}-${uniqueSuffix}`,
    durationDays: '45',
    price: '2500',
    membershipRequired: 'Required',
    gymAccess: 'No gym access',
    sessions: '12',
  }
};
