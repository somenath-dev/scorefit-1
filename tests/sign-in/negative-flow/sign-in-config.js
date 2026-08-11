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
    validEmail: credentials.email,
    validPassword: credentials.password,
    incorrectPassword: 'wrongpassword',
    unregisteredEmail: 'notfound@gmail.com',
    invalidEmailFormat: 'wrongemail.com',
  },
  department: {
    name: `DeptNeg ${letterSuffix.toUpperCase()} ${uniqueSuffix}`,
  },
  staff: {
    validName: `StaffNeg ${letterSuffix.toUpperCase()}`,
    role: 'trainer',
    validPhone: `98761${phoneSuffix}`,
    shortPhone: '123456789',      // 9 digits
    longPhone: '12345678901',    // 11 digits
    invalidEmail: 'staff#domain.com',
    validEmail: `staff.neg.${uniqueSuffix}@example.com`,
  },
  servicePlan: {
    validName: `SrvPlanNeg ${letterSuffix.toUpperCase()}`,
    validDurationDays: '30',
    validPrice: '1500',
    negativePrice: '-100',
    zeroPrice: '0',
    negativeDuration: '-5',
    zeroDuration: '0',
    membershipRequired: 'Not Required',
    gymAccess: 'Grant access during service',
  },
  member: {
    validName: `MemberNeg ${letterSuffix.toUpperCase()}`,
    shortPhone: '987654321',      // 9 digits
    longPhone: '98765432101',    // 11 digits
    validPhone: `98762${phoneSuffix}`,
    validEmail: `member.neg.${uniqueSuffix}@example.com`,
    invalidEmail: 'member#domain.com',
    validDob: '10/10/2000',
    futureDob: '12/12/2030',
    gender: 'Male',
    address: '456 Warning St',
    city: 'San Francisco',
  }
};
