let credentials = {};
try {
  credentials = require('../../../../tests/support/credentials');
} catch {
  try {
    credentials = require('../../../tests/support/credentials');
  } catch {
    credentials = {
      email: process.env.SCOREFIT_EMAIL || 'fitzomaximum@gmail.com',
      password: process.env.SCOREFIT_PASSWORD || '87654321',
    };
  }
}

const baseUrl = process.env.BASE_URL || 'https://scorefit-dev.web.app';
const timestamp = Date.now();
const randomId = Math.floor(1000 + Math.random() * 9000);

module.exports = {
  baseUrl,
  urls: {
    base: baseUrl,
    signin: `${baseUrl}/signin`,
    signup: `${baseUrl}/signup`,
    pricing: `${baseUrl}/pricing`,
    createBusiness: `${baseUrl}/create-business`,
    acceptInvite: `${baseUrl}/accept-invite`,
    settings: `${baseUrl}/settings`,
    attendance: `${baseUrl}/attendance`,
    members: `${baseUrl}/members`,
  },
  credentials: {
    validEmail: credentials.email || 'fitzomaximum@gmail.com',
    validPassword: credentials.password || '87654321',
    attendanceEmail: process.env.SCOREFIT_ATTENDANCE_EMAIL || 'fitzomaximum@gmail.com',
    attendancePassword: process.env.SCOREFIT_ATTENDANCE_PASSWORD || '87654321',
  },
  newUser: {
    email: `test.auth.${timestamp}.${randomId}@example.com`,
    password: `P@ssw0rd_${randomId}`,
  },
  invalidData: {
    wrongPassword: 'IncorrectPassword!999',
    unregisteredEmail: `unregistered.${timestamp}@nonexistentfitzo.com`,
    invalidEmailFormat: 'invalid-email-format-without-at',
    shortPassword: '123',
    mismatchedPassword: 'MismatchedPassword123!',
  },
  inviteData: {
    validInvite: {
      inviteId: `inv_${timestamp}`,
      token: `tok_${timestamp}_valid_token_string_20_chars_min`,
      email: `invited.staff.${timestamp}@example.com`,
      password: `StaffP@ss_${randomId}`,
    },
    expiredInvite: {
      inviteId: 'inv_expired_sample_id_9999',
      token: 'tok_expired_sample_token_min_20_chars',
      email: 'expired.invite@example.com',
      password: 'SamplePassword123!',
    },
  },
  errorMessages: {
    invalidCredentials: 'Invalid email or password.',
    accountExists: 'An account with this email already exists.',
    userDisabled: 'User account disabled',
    tenantDisabled: 'Tenant account disabled',
    passwordMinLength: 'Password must be at least 6 characters.',
    invalidInvite: 'INVALID_INVITE',
    roleMismatch: 'Role mismatch. Please sign in again.',
  },
};
