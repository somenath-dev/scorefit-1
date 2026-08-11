const uniqueSuffix = Date.now().toString().slice(-4);
const alphabet = 'abcdefghijklmnopqrstuvwxyz';
const letterSuffix = Array.from({ length: 4 }, () => alphabet[Math.floor(Math.random() * 26)]).join('');
const phoneSuffix = Math.floor(10000 + Math.random() * 90000).toString();

module.exports = {
  baseUrl: 'https://scorefit-dev.web.app',
  uniqueSuffix,
  signup: {
    validEmail: `FitGymNeg${uniqueSuffix}@scorefit.com`,
    validPassword: 'Password123!',
    duplicateEmail: 'existing@scorefit.com',
    invalidEmail: 'user#domain.com',
    weakPassword: '123'
  },
  business: {
    validName: `GymBizNeg${uniqueSuffix}`,
    validId: `gym-biz-neg-${uniqueSuffix}`,
    duplicateId: 'existing-gym-id',
    invalidPhone: '12345',
    validPhone: '9876543210',
    address: '123 Error Lane, Bangalore'
  },
  plan: {
    validName: `GoldPlanNeg${letterSuffix.toUpperCase()}`,
    negativePrice: '-50',
    zeroPrice: '0',
    negativeDuration: '-5',
    zeroDuration: '0',
    validDurationDays: '365',
    validPrice: '5000'
  },
  member: {
    name: `MemberNeg${letterSuffix.toUpperCase()}`,
    shortPhone: '123456789',      // 9 digits
    longPhone: '12345678901',    // 11 digits
    validPhone: `98765${phoneSuffix}`,
    email: `member.neg.${uniqueSuffix}@example.com`,
    invalidDob: '15/05/1880',
    validDob: '15/05/1995',
    gender: 'Male',
    address: '456 Warning St',
    city: 'San Francisco'
  },
  pos: {
    invalidCoupon: 'EXPIRED100'
  }
};
