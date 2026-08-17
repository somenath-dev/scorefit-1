module.exports = {
  urls: {
    signin: 'https://scorefit-dev.web.app/signin',
    catalog: 'https://scorefit-dev.web.app/products/catalog',
  },
  credentials: {
    email: process.env.SCOREFIT_EMAIL || 'fitzoMaximum@gmail.com',
    password: process.env.SCOREFIT_PASSWORD || '87654321',
  },
  testData: {
    productName: `Test Whey Protein ${Date.now()}`,
    category: 'Supplements',
    updatedCategory: 'Merchandise',
    price: '3500',
    updatedPrice: '3800',
    initialStock: '100',
    addedStock: '50',
    description: 'High quality whey protein isolate for post-workout recovery.',
  }
};
