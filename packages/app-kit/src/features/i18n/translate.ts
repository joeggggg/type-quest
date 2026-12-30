import type { TranslationDictionary } from './types';

export const COMMON_STRINGS: TranslationDictionary<'en' | 'vi'> = {
  light: { en: 'Light', vi: 'Sáng' },
  dark: { en: 'Dark', vi: 'Tối' },
  system: { en: 'Auto', vi: 'Tự động' },
  cancel: { en: 'Cancel', vi: 'Hủy' },
  close: { en: 'Close', vi: 'Đóng' },
  gotIt: { en: 'Got it!', vi: 'Tớ đã hiểu!' },
  language: { en: 'Language', vi: 'Ngôn ngữ' },
  theme: { en: 'Theme', vi: 'Giao diện' },
  sound: { en: 'Sound Effects', vi: 'Âm thanh' },
  music: { en: 'Background Music', vi: 'Nhạc nền' },
};

export function createTranslator<TLocale extends string>(
  dictionaries: TranslationDictionary<TLocale>[],
  fallbackLocale: TLocale
) {
  const merged: TranslationDictionary<TLocale> = {};
  for (const dict of dictionaries) {
    for (const [key, entry] of Object.entries(dict)) {
      merged[key] = { ...merged[key], ...entry };
    }
  }

  return function t(
    key: string,
    locale: TLocale,
    params?: Record<string, string | number>
  ): string {
    const translations = merged[key];
    let text = translations?.[locale] ?? translations?.[fallbackLocale] ?? key;

    if (params) {
      for (const [paramKey, value] of Object.entries(params)) {
        text = text.replace(new RegExp(`\\{${paramKey}\\}`, 'g'), String(value));
      }
    }
    return text;
  };
}
