export interface LanguageOption {
  code: string;
  name: string;
  flag: string;
}

export const AVAILABLE_LANGUAGES: Record<string, LanguageOption> = {
  pl: { code: 'pl', name: 'Polish', flag: '/images/flag-polish.png' },
  en: { code: 'en', name: 'English', flag: '/images/flag-english.png' },
  de: { code: 'de', name: 'German', flag: '/images/flag-german.png' },
  fr: { code: 'fr', name: 'French', flag: '/images/flag-french.png' },
  es: { code: 'es', name: 'Spanish', flag: '/images/flag-spanish.png' },
  it: { code: 'it', name: 'Italian', flag: '/images/flag-italian.png' },
  ru: { code: 'ru', name: 'Russian', flag: '/images/flag-russian.png' },
};

export function getDisplayLanguage(langFrom: string, langTo: string): LanguageOption {
  const code = langTo === 'pl' ? langFrom : langTo;
  return AVAILABLE_LANGUAGES[code] ?? AVAILABLE_LANGUAGES.en!;
}
