module.exports = {
  urls: {
    login: 'https://scorefit-dev.web.app/signin?callbackUrl=%2F',
    attendance: 'https://scorefit-dev.web.app/attendance',
    tracking: 'https://scorefit-dev.web.app/tracking',
    reports: 'https://scorefit-dev.web.app/reports/attendance'
  },
  credentials: {
    email: process.env.SCOREFIT_ATTENDANCE_EMAIL || 'som.live2023@gmail.com',
    password: process.env.SCOREFIT_ATTENDANCE_PASSWORD || '87654321'
  },
  testData: {
    member: {
      name: 'Rupali Mondal',
      notes: 'Member Check-In Test'
    },
    staff: {
      name: 'Bubai Ghosh',
      notes: 'Staff Check-In Test'
    }
  }
};
