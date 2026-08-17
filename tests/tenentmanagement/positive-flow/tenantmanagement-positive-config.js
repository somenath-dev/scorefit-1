module.exports = {
  urls: {
    base: 'https://scorefit-dev.web.app',
    createBusiness: '/create-business',
    branches: '/branches',
    departments: '/departments',
    tenantSettings: '/tenant-settings'
  },
  testData: {
    newTenant: {
      name: 'Fitzo Downtown',
      type: 'gym',
      contactPerson: 'Jane Doe',
      email: 'jane@fitzodowntown.test',
      phone: '9876543210',
      address: '123 Main St'
    },
    newBranch: {
      name: 'Fitzo Uptown',
      address: '456 Uptown Ave',
      city: 'Metropolis',
      state: 'NY',
      phone: '9876543211'
    },
    newDepartment: {
      name: 'Personal Training',
      description: 'PT staff department'
    }
  }
};
