module.exports = {
  urls: {
    signin: 'https://scorefit-dev.web.app/signin',
    members: 'https://scorefit-dev.web.app/members',
    orders: 'https://scorefit-dev.web.app/orders',
  },
  credentials: {
    email: process.env.SCOREFIT_EMAIL || 'fitzoMaximum@gmail.com',
    password: process.env.SCOREFIT_PASSWORD || '87654321',
  },
  testData: {
    targetPlanName: 'Unisex Gym Plan',
    decimalDiscount: '10.9999',
    longString: 'A'.repeat(260),
    whitespaceString: '                    ',
  }
};
