module.exports = {
  urls: {
    signin: 'https://scorefit-dev.web.app/signin',
    staff: 'https://scorefit-dev.web.app/staff',
  },
  credentials: {
    email: process.env.SCOREFIT_EMAIL || 'fitzoMaximum@gmail.com',
    password: process.env.SCOREFIT_PASSWORD || '87654321',
  },
  testData: {
    longString: 'A'.repeat(260),
    longEmail: 'A'.repeat(240) + '@example.com',
    whitespaceString: '          ',
    complexSearchStr: '🏋️‍♂️💪 "\'; DROP TABLE staff;--',
  }
};
