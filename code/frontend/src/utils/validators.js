const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(email) {
  return typeof email === 'string' && EMAIL_REGEX.test(email.trim());
}

/** FE-BR1 (mirrors BR-U2): minimum 8 characters. */
export function isValidPassword(password) {
  return typeof password === 'string' && password.length >= 8;
}

export function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

/** FE-BR3: required fields on Admin user forms. */
export function isUserFormValid({ name, email }) {
  return isNonEmptyString(name) && isValidEmail(email);
}

/** FE-BR2 (mirrors BR-L1, BR-L2, BR-L4). Overlap is intentionally not checked (BR-L3). */
export function isLeaveRequestFormValid({ startDate, endDate, reason }, today = todayISODate()) {
  if (!isNonEmptyString(startDate) || !isNonEmptyString(endDate) || !isNonEmptyString(reason)) {
    return false;
  }
  if (startDate < today) return false;
  if (endDate < startDate) return false;
  return true;
}

export function todayISODate() {
  return new Date().toISOString().slice(0, 10);
}
