module.exports = {
  urls: {
    signin: 'https://scorefit-dev.web.app/signin',
    payments: 'https://scorefit-dev.web.app/payments',
  },
  credentials: {
    email: process.env.SCOREFIT_EMAIL || 'fitzoMaximum@gmail.com',
    password: process.env.SCOREFIT_PASSWORD || '87654321',
  },
  search: {
    nonExistentCustomer: 'XYZNonExistent123',
    specialCharacters: '!@#$%^&*()',
  }
};
