import { describe, test, expect } from 'vitest';
import { isValidEmail, isValidPassword, isLeaveRequestFormValid, isUserFormValid } from '../../src/utils/validators.js';

describe('validators', () => {
  test('isValidEmail accepts a well-formed email', () => {
    expect(isValidEmail('a@example.com')).toBe(true);
  });

  test('isValidEmail rejects a malformed email', () => {
    expect(isValidEmail('not-an-email')).toBe(false);
  });

  test('isValidPassword requires at least 8 characters (FE-BR1)', () => {
    expect(isValidPassword('short')).toBe(false);
    expect(isValidPassword('password1')).toBe(true);
  });

  test('isUserFormValid requires name and a valid email (FE-BR3)', () => {
    expect(isUserFormValid({ name: '', email: 'a@example.com' })).toBe(false);
    expect(isUserFormValid({ name: 'Alice', email: 'not-an-email' })).toBe(false);
    expect(isUserFormValid({ name: 'Alice', email: 'a@example.com' })).toBe(true);
  });

  test('isLeaveRequestFormValid rejects missing fields (FE-BR2)', () => {
    expect(isLeaveRequestFormValid({ startDate: '', endDate: '', reason: '' }, '2026-12-04')).toBe(false);
  });

  test('isLeaveRequestFormValid rejects a startDate before today', () => {
    expect(
      isLeaveRequestFormValid({ startDate: '2020-01-01', endDate: '2026-12-12', reason: 'Trip' }, '2026-12-04')
    ).toBe(false);
  });

  test('isLeaveRequestFormValid rejects endDate before startDate', () => {
    expect(
      isLeaveRequestFormValid({ startDate: '2026-12-12', endDate: '2026-12-10', reason: 'Trip' }, '2026-12-04')
    ).toBe(false);
  });

  test('isLeaveRequestFormValid accepts a valid future range', () => {
    expect(
      isLeaveRequestFormValid({ startDate: '2026-12-10', endDate: '2026-12-12', reason: 'Trip' }, '2026-12-04')
    ).toBe(true);
  });
});
