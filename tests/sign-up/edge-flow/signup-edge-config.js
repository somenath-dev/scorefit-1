module.exports = {
  urls: {
    signup: 'https://scorefit-dev.web.app/signup',
  },
  testData: {
    validGymName: 'Edge Test Gym',
    validFullName: 'Edge Tester',
    validEmail: `edge.tester.${Date.now()}@example.com`,
    validPassword: 'SecurePassword123!',
    longString: 'A'.repeat(260),
    complexGymName: 'Gym 🏋️‍♂️ & Fitness\' <script>alert(1)</script>',
  }
};
