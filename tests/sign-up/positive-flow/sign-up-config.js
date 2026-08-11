const uniqueSuffix = Date.now().toString().slice(-4);
const alphabet = 'abcdefghijklmnopqrstuvwxyz';
const letterSuffix = Array.from({ length: 4 }, () => alphabet[Math.floor(Math.random() * 26)]).join('');
const phoneSuffix = Math.floor(10000 + Math.random() * 90000).toString();

module.exports = {
  baseUrl: 'https://scorefit-dev.web.app',
  uniqueSuffix,
  signup: {
    email: `FitGym${uniqueSuffix}@scorefit.com`,
    password: 'Password123!',
  },
  business: {
    name: `kiliyan Mbappe${uniqueSuffix}`,
    id: `kiliyan-Mbappe${uniqueSuffix}`,
    contactPerson: 'Automation Owner',
    phone: '9876543210',
    address: '123 Siger Way, Bangalore',
  },
  plan: {
    name: `GoldPlan${letterSuffix.toUpperCase()}`,
    durationDays: '3365',
    price: '7000'
  },
  member: {
    name: `Member${letterSuffix.toUpperCase()}`,
    phone: `98765${phoneSuffix}`,
    email: `member.${uniqueSuffix}@example.com`,
    dob: '15/05/1995',
    gender: 'Male',
    address: '123 Test St',
    city: 'New York'
  }
};
