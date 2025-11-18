const bcrypt = require('bcryptjs');

const hashPassword = async (password, rounds = 12) => {
  return bcrypt.hash(password, rounds);
};

const comparePassword = async (password, hash) => {
  return bcrypt.compare(password, hash);
};

const validatePassword = (password) => {
  const minLength = parseInt(process.env.PASSWORD_MIN_LENGTH) || 8;
  const requireUppercase = process.env.PASSWORD_REQUIRE_UPPERCASE === 'true';
  const requireLowercase = process.env.PASSWORD_REQUIRE_LOWERCASE === 'true';
  const requireNumbers = process.env.PASSWORD_REQUIRE_NUMBERS === 'true';
  const requireSpecial = process.env.PASSWORD_REQUIRE_SPECIAL === 'true';

  const errors = [];

  if (password.length < minLength) {
    errors.push(`Password must be at least ${minLength} characters`);
  }
  if (requireUppercase && !/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  }
  if (requireLowercase && !/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  }
  if (requireNumbers && !/\d/.test(password)) {
    errors.push('Password must contain at least one number');
  }
  if (requireSpecial && !/[!@#$%^&*]/.test(password)) {
    errors.push('Password must contain at least one special character');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

module.exports = {
  hashPassword,
  comparePassword,
  validatePassword,
};
