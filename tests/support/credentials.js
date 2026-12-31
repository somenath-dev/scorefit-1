const path = require('path');
const dotenv = require('dotenv');

// Existing environment variables (e.g. from CI) take priority over .env.
dotenv.config({ path: path.resolve(__dirname, '../../.env'), quiet: true });

const email = process.env.SCOREFIT_EMAIL;
const password = process.env.SCOREFIT_PASSWORD;

if (!email || !password) {
  // Warn instead of throwing: a load error here would stop every other spec in the run.
  console.warn('[credentials] Missing SCOREFIT_EMAIL or SCOREFIT_PASSWORD. Tests that sign in will fail. Set both in .env (see .env.example).');
}

module.exports = { email, password };
