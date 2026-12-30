export type TranslationDictionary<TLocale extends string = string> = Record<
  string,
  Partial<Record<TLocale, string>>
>;

export interface LocaleOption<TLocale extends string = string> {
  code: TLocale;
  label: string;
}
