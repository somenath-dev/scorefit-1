const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

const uniqueSuffix = Date.now().toString().slice(-4);
const alphabet = 'abcdefghijklmnopqrstuvwxyz';
const letterSuffix = Array.from({ length: 4 }, () => alphabet[Math.floor(Math.random() * 26)]).join('');

/**
 * Loads ScoreFit credentials and baseUrl strictly from the root .env.example file.
 * Uses dotenv.parse() so placeholder JIRA_* values never overwrite process.env from .env.
 */
function loadServiceEnv() {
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

const { baseUrl, email, password } = loadServiceEnv();

module.exports = {
  urls: {
    signin: `${baseUrl}/signin`,
    servicePlans: `${baseUrl}/session-plans`,
  },
  credentials: {
    email,
    password,
  },
  servicePlan1: {
    name: `SrvPlan-Val-${letterSuffix.toUpperCase()}-${uniqueSuffix}`,
    durationDays: '30',
    price: '1500',
    membershipRequired: 'Not Required',
    gymAccess: 'Grant access during service',
  },
  servicePlan2: {
    name: `SrvPlan-Sess-${letterSuffix.toUpperCase()}-${uniqueSuffix}`,
    durationDays: '45',
    price: '2500',
    membershipRequired: 'Required',
    gymAccess: 'No gym access',
    sessions: '12',
  }
};
