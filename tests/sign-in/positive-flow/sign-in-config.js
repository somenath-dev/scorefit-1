const uniqueSuffix = Date.now().toString().slice(-4);
const alphabet = 'abcdefghijklmnopqrstuvwxyz';
const letterSuffix = Array.from({ length: 4 }, () => alphabet[Math.floor(Math.random() * 26)]).join('');
const phoneSuffix = Math.floor(10000 + Math.random() * 90000).toString();

const credentials = require('../../support/credentials');

module.exports = {
  urls: {
    signin: 'https://scorefit-dev.web.app/signin',
    departments: 'https://scorefit-dev.web.app/departments',
    staff: 'https://scorefit-dev.web.app/staff',
    servicePlans: 'https://scorefit-dev.web.app/session-plans',
    members: 'https://scorefit-dev.web.app/members',
  },
  credentials: {
    email: credentials.email,
    password: credentials.password,
  },
  department: {
    name: `Dept ${letterSuffix.toUpperCase()} ${uniqueSuffix}`,
  },
  staff: {
    name: `Staff ${letterSuffix.toUpperCase()}`,
    role: 'trainer', // Static requirement
    phone: `98761${phoneSuffix}`,
    email: `staff.${uniqueSuffix}@example.com`,
  },
  servicePlan: {
    name: `SrvPlan ${letterSuffix.toUpperCase()}`,
    durationDays: '30',
    price: '1500',
    membershipRequired: 'Not Required', // Static requirement
    gymAccess: 'Grant access during service', // Static requirement
  },
  member: {
    name: `Member ${letterSuffix.toUpperCase()}`,
    phone: `98762${phoneSuffix}`,
    email: `member.${uniqueSuffix}@example.com`,
    dob: '10/10/2000',
    gender: 'Male',
    address: '456 Flow St',
    city: 'San Francisco',
  }
};
