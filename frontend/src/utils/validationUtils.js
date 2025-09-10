/**
 * Validates an email address
 * @param {string} email - The email to validate
 * @returns {boolean} Whether the email is valid
 */
export const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Validates a password meets minimum requirements
 * @param {string} password - The password to validate
 * @returns {object} Object containing validity and any error messages
 */
export const validatePassword = (password) => {
  const result = {
    isValid: true,
    errors: [],
  };

  if (!password || password.length < 6) {
    result.isValid = false;
    result.errors.push('Password must be at least 6 characters');
  }

  return result;
};

/**
 * Validates that two passwords match
 * @param {string} password - The password
 * @param {string} confirmPassword - The confirmation password
 * @returns {boolean} Whether the passwords match
 */
export const passwordsMatch = (password, confirmPassword) => {
  return password === confirmPassword;
};

/**
 * Validates a number is positive
 * @param {number} value - The number to validate
 * @returns {boolean} Whether the number is positive
 */
export const isPositiveNumber = (value) => {
  const num = Number(value);
  return !isNaN(num) && num >= 0;
};

/**
 * Validates required fields in a form
 * @param {object} formData - The form data to validate
 * @param {array} requiredFields - Array of field names that are required
 * @returns {object} Object containing validity and any error messages
 */
export const validateRequiredFields = (formData, requiredFields) => {
  const result = {
    isValid: true,
    errors: {},
  };

  requiredFields.forEach(field => {
    if (!formData[field] || (typeof formData[field] === 'string' && formData[field].trim() === '')) {
      result.isValid = false;
      result.errors[field] = `${field.charAt(0).toUpperCase() + field.slice(1).replace(/([A-Z])/g, ' $1').trim()} is required`;
    }
  });

  return result;
};