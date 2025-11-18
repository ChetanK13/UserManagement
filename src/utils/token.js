const crypto = require('crypto');

const generateRandomToken = () => {
  return crypto.randomBytes(32).toString('hex');
};

const generateLoginLinkToken = () => {
  return generateRandomToken();
};

module.exports = {
  generateRandomToken,
  generateLoginLinkToken,
};
