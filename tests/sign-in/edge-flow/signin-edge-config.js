module.exports = {
  urls: {
    signin: 'https://scorefit-dev.web.app/signin',
  },
  credentials: {
    email: process.env.SCOREFIT_EMAIL || 'fitzoMaximum@gmail.com',
    password: process.env.SCOREFIT_PASSWORD || '87654321',
  },
  testData: {
    longString: 'A'.repeat(260),
    whitespaceString: '          ',
  }
};
