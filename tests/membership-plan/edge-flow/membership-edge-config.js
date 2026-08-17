module.exports = {
  urls: {
    signin: 'https://scorefit-dev.web.app/signin',
    plans: 'https://scorefit-dev.web.app/plans',
  },
  credentials: {
    email: process.env.SCOREFIT_EMAIL || 'fitzoMaximum@gmail.com',
    password: process.env.SCOREFIT_PASSWORD || '87654321',
  },
  testData: {
    specialCharsPlan: {
      name: 'VIP Gold Plan & Cardio - Promo (2026!) @Special$',
      durationDays: '30',
      price: '500',
    },
    decimalPricePlan: {
      name: 'Decimal Pricing Plan',
      durationDays: '30',
      price: '1250.75',
    },
    minimumBoundaryPlan: {
      name: 'Minimum Boundary Plan',
      durationDays: '1',
      price: '1',
    }
  }
};
