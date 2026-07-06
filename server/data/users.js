// Mock users for prototype user isolation and access control
module.exports = {
  'demo-user': {
    id: 'demo-user',
    name: 'Demo User',
    email: 'demo@loanadvisor.app',
    history: []
  },
  'biz-user': {
    id: 'biz-user',
    name: 'Business User',
    email: 'biz@loanadvisor.app',
    history: []
  }
};
