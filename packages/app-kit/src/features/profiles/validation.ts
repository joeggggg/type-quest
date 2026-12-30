import type { ProfileValidationOptions, ProfileValidationResult } from './types';

export function validateProfileInput(
  name: string,
  currentProfileCount: number,
  options: ProfileValidationOptions = {}
): ProfileValidationResult {
  const { maxNameLength = 16, maxProfiles = 5 } = options;
  const trimmed = name.trim();

  if (!trimmed) {
    return { valid: false, error: 'nameRequired' };
  }
  if (trimmed.length > maxNameLength) {
    return { valid: false, error: 'nameTooLong' };
  }
  if (currentProfileCount >= maxProfiles) {
    return { valid: false, error: 'maxProfiles' };
  }
  return { valid: true };
}

export function generateProfileId(prefix: string = 'prof'): string {
  const randomPart =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : Math.random().toString(36).slice(2, 11);
  return `${prefix}_${randomPart}`;
}
