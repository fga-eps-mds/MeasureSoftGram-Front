import type { TOptions } from 'i18next';
import i18n from './i18n';
import {
  DEFAULT_LANGUAGE,
  LANGUAGE_COOKIE,
  LANGUAGE_COOKIE_MAX_AGE_SECONDS,
  LANGUAGE_STORAGE_KEY,
  toSupportedLanguage
} from './config';

const readCookie = (name: string): string | null => {
  const entry = document.cookie.split('; ').find((cookie) => cookie.startsWith(`${name}=`));
  return entry ? decodeURIComponent(entry.slice(name.length + 1)) : null;
};

export const savedLanguage = () =>
  toSupportedLanguage(readCookie(LANGUAGE_COOKIE)) ??
  toSupportedLanguage(window.localStorage.getItem(LANGUAGE_STORAGE_KEY)) ??
  DEFAULT_LANGUAGE;

export function saveLanguage(language: string) {
  const supported = toSupportedLanguage(language);
  if (!supported) return;
  window.localStorage.setItem(LANGUAGE_STORAGE_KEY, supported);
  const secure = window.location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${LANGUAGE_COOKIE}=${supported}; Path=/; Max-Age=${LANGUAGE_COOKIE_MAX_AGE_SECONDS}; SameSite=Lax${secure}`;
  document.documentElement.lang = supported;
}

export async function translateInSavedLanguage(key: string, options?: TOptions): Promise<string> {
  const language = savedLanguage();
  await i18n.loadLanguages(language).catch(() => undefined);
  return i18n.getFixedT(language)(key, options ?? {});
}
