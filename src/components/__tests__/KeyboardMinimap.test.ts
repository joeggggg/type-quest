import { describe, it, expect } from 'vitest';
import { normalizeKey } from '../../utils/keyboard';

describe('KeyboardMinimap key mapping and normalization', () => {
  it('should map spaces to SPACE', () => {
    expect(normalizeKey(' ')).toBe('SPACE');
    expect(normalizeKey('␣')).toBe('SPACE');
  });

  it('should map exclamation marks to 1', () => {
    expect(normalizeKey('!')).toBe('1');
  });

  it('should map question marks to /', () => {
    expect(normalizeKey('?')).toBe('/');
  });

  it('should map hyphens and underscores to -', () => {
    expect(normalizeKey('-')).toBe('-');
    expect(normalizeKey('_')).toBe('-');
  });

  it('should map semicolons and colons to ;', () => {
    expect(normalizeKey(';')).toBe(';');
    expect(normalizeKey(':')).toBe(';');
  });

  it('should normalize standard lowercase letters to uppercase', () => {
    expect(normalizeKey('a')).toBe('A');
    expect(normalizeKey('z')).toBe('Z');
    expect(normalizeKey('m')).toBe('M');
  });

  it('should normalize Vietnamese diacritics and accented characters to their uppercase base forms', () => {
    // Test some Vietnamese accented vowels
    expect(normalizeKey('á')).toBe('A');
    expect(normalizeKey('ế')).toBe('E');
    expect(normalizeKey('ổ')).toBe('O');
    expect(normalizeKey('ư')).toBe('U');
    expect(normalizeKey('í')).toBe('I');
    expect(normalizeKey('đ')).toBe('D');
    expect(normalizeKey('Đ')).toBe('D');
  });

  it('should return empty string for empty inputs', () => {
    expect(normalizeKey('')).toBe('');
  });
});
