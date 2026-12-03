import { describe, expect, it } from 'vitest';
import { formatDateTime, formatPhone, getInitials } from './format';

describe('format utils', () => {
  it('formats phone numbers for India', () => {
    expect(formatPhone('9876543210')).toBe('+91 98765 43210');
  });

  it('builds initials', () => {
    expect(getInitials('ravi kumar reddy')).toBe('RK');
  });

  it('displays UTC timestamps in IST', () => {
    // 00:00 UTC == 05:30 IST
    expect(formatDateTime('2026-01-01T00:00:00.000Z')).toMatch(/5:30/);
  });

  it('handles empty dates', () => {
    expect(formatDateTime(null)).toBe('—');
  });
});
