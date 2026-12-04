const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const VALID_ROLES = ['Admin', 'Manager', 'Employee'];

function isValidEmail(email) {
  return typeof email === 'string' && EMAIL_REGEX.test(email.trim());
}

function isValidPassword(password) {
  // BR-U2: minimum 8 characters, no additional complexity rule.
  return typeof password === 'string' && password.length >= 8;
}

function isNonEmptyString(value, maxLength = Infinity) {
  return typeof value === 'string' && value.trim().length > 0 && value.length <= maxLength;
}

function isValidDateString(value) {
  if (typeof value !== 'string' || !DATE_REGEX.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime());
}

function todayISODate() {
  return new Date().toISOString().slice(0, 10);
}

function isValidRole(role) {
  return VALID_ROLES.includes(role);
}

module.exports = {
  isValidEmail,
  isValidPassword,
  isNonEmptyString,
  isValidDateString,
  todayISODate,
  isValidRole,
  VALID_ROLES,
};
