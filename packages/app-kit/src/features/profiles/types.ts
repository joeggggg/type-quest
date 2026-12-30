export type ConsentStatus = 'granted' | 'denied' | 'undecided';

export interface BaseProfile {
  id: string;
  name: string;
  avatarId: string;
  preferredLanguage: string;
  createdAt: string;
}

export interface ProfileValidationResult {
  valid: boolean;
  error?: 'nameRequired' | 'nameTooLong' | 'maxProfiles';
}

export interface ProfileValidationOptions {
  maxNameLength?: number;
  maxProfiles?: number;
}
