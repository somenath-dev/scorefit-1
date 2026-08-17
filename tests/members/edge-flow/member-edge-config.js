const credentials = require('../../support/credentials');

module.exports = {
  urls: {
    signin: 'https://scorefit-dev.web.app/signin',
    members: 'https://scorefit-dev.web.app/members',
    settings: 'https://scorefit-dev.web.app/settings',
  },
  credentials: {
    email: credentials.email,
    password: credentials.password,
  },
  member: {
    baseMemberPhone: '9800000011',
    memberSessionName: 'Edge Test PT Pack',
    edgeMemberName: 'Edge Flow Member',
    suspensionReason: 'Suspended for testing',
  }
};
