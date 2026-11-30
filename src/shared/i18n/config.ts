const supportedLngs = ['en', 'pt'];

export const DEFAULT_LANGUAGE = 'en';

export const LANGUAGE_STORAGE_KEY = 'locale_lang';

export const LANGUAGE_COOKIE = 'locale_lang';

export const LANGUAGE_COOKIE_MAX_AGE_SECONDS = 365 * 24 * 60 * 60;

export const toSupportedLanguage = (language: string | null | undefined): string | null => {
  const base = language?.toLowerCase().split(/[-_]/)[0];
  return base && supportedLngs.includes(base) ? base : null;
};

export const i18nConfig = {
  fallbackLng: supportedLngs,
  supportedLngs,
  ns: [
    'translation',
    'landing',
    'home',
    'about',
    'sidebar',
    'settings',
    'releases',
    'repositories',
    'overview',
    'header',
    'latest_value_table',
    'graphic_chart'
  ],
  react: {
    useSuspense: false
  }
};
