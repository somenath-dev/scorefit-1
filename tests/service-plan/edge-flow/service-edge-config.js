module.exports = {
  urls: {
    signin: 'https://scorefit-dev.web.app/signin',
    members: 'https://scorefit-dev.web.app/members',
    sessionPlans: 'https://scorefit-dev.web.app/session-plans',
  },
  credentials: {
    email: process.env.SCOREFIT_EMAIL || 'fitzoMaximum@gmail.com',
    password: process.env.SCOREFIT_PASSWORD || '87654321',
  },
  testData: {
    lifecyclePlan: {
      name: 'E2E-PT-Plan',
      durationDays: '30',
      initialPrice: '1500',
      updatedPrice: '2000'
    },
    defaultTrainerPlan: {
      name: 'E2E-Trainer-Plan',
      durationDays: '30',
      price: '2000',
      trainerName: 'Staff Trainer'
    },
    inactivePlan: {
      name: 'E2E-Inactive-Plan',
      durationDays: '30',
      price: '1000'
    },
    sessionCountPlan: {
      name: 'E2E-Session-Plan',
      durationDays: '30',
      price: '3000',
      sessions: '10'
    },
    testMemberName: 'Test E2E Member'
  }
};
