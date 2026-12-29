const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

/**
 * Loads ScoreFit credentials and baseUrl strictly from the root .env.example file.
 * Uses dotenv.parse() so placeholder JIRA_* values never overwrite process.env from .env.
 */
function loadStaffEdgeEnv() {
  const envExamplePath = path.resolve(__dirname, '../../../.env.example');
  if (!fs.existsSync(envExamplePath)) {
    throw new Error(`Missing env file: ${envExamplePath}`);
  }

  const exampleEnv = dotenv.parse(fs.readFileSync(envExamplePath, 'utf8'));
  const baseUrl = (exampleEnv.BASE_URL || 'https://scorefit-dev.web.app').replace(/\/+$/, '');
  const email = exampleEnv.SCOREFIT_EMAIL;
  const password = exampleEnv.SCOREFIT_PASSWORD;

  if (!email || !password) {
    throw new Error(`Missing SCOREFIT_EMAIL or SCOREFIT_PASSWORD in ${envExamplePath}.`);
  }

  return { baseUrl, email, password };
}

const { baseUrl, email, password } = loadStaffEdgeEnv();

module.exports = {
  urls: {
    signin: `${baseUrl}/signin`,
    staff: `${baseUrl}/staff`,
  },
  credentials: {
    email,
    password,
  },
  testData: {
    role: 'Trainer',
    longString: 'A'.repeat(260),
    longEmail: 'A'.repeat(240) + '@example.com',
    whitespaceString: '          ',
    invalidEmail: 'not-an-email',
    complexSearchStr: '🏋️‍♂️💪 "\'; DROP TABLE staff;--',
    nonexistentModuleQuery: 'zzzz-nonexistent-module',
    salaryBoundaries: {
      validMonthlyCtc: '25000',
      invalidLeaveHigh: '366',
      validLeave: '12',
      invalidBasicPercent: '150',
      validBasicPercent: '50',
      invalidPtPay: '-50',
    },
    personalInvalid: {
      pan: '12345',
      email: 'bad-email',
      pin: '12abc',
    },
    paymentInvalid: {
      upi: 'not-upi',
      accountNumber: '123',
      ifsc: 'BAD',
    },
  }
};
