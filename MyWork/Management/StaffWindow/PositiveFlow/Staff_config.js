const uniqueSuffix = Date.now().toString().slice(-4);
const alphabet = 'abcdefghijklmnopqrstuvwxyz';
const letterSuffix = Array.from({ length: 4 }, () => alphabet[Math.floor(Math.random() * 26)]).join('');
const phoneSuffix = Math.floor(10000 + Math.random() * 90000).toString();

module.exports = {
  urls: {
    signin: 'https://scorefit-dev.web.app/signin',
    staff: 'https://scorefit-dev.web.app/staff',
  },
  credentials: {
    email: 'fitzoMaximum@gmail.com',
    password: '87654321',
  },
  staff: {
    name: `Staff ${letterSuffix.toUpperCase()}`,
    role: 'trainer', // Trainer is standard role
    phone: `98761${phoneSuffix}`,
    email: `staff.${uniqueSuffix}@example.com`,
  }
};
