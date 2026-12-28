const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

const uniqueSuffix = Date.now().toString().slice(-4);
const alphabet = 'abcdefghijklmnopqrstuvwxyz';
const letterSuffix = Array.from({ length: 4 }, () => alphabet[Math.floor(Math.random() * 26)]).join('');
const phoneSuffix = Math.floor(10000 + Math.random() * 90000).toString();

/**
 * Loads ScoreFit credentials and baseUrl strictly from the root .env.example file.
 * Uses dotenv.parse() so placeholder JIRA_* values never overwrite process.env from .env.
 */
function loadStaffNegativeEnv() {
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

const { baseUrl, email, password } = loadStaffNegativeEnv();

module.exports = {
  urls: {
    signin: `${baseUrl}/signin`,
    staff: `${baseUrl}/staff`,
  },
  credentials: {
    email,
    password,
  },
  staff: {
    validName: `staff${letterSuffix.toUpperCase()}`,
    role: 'trainer',
    validPhone: `98761${phoneSuffix}`,
    shortPhone: '123456789',      // 9 digits
    longPhone: '12345678901',    // 11 digits
    invalidEmail: 'staff#domain.com',
    validEmail: `staff.neg.${uniqueSuffix}@example.com`,
  }
};
