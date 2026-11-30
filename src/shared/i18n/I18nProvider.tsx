'use client';

import React, { useEffect } from 'react';
import { I18nextProvider, initReactI18next } from 'react-i18next';
import i18n from './i18n';
import { saveLanguage, savedLanguage } from './savedLanguage';

initReactI18next.init(i18n);

export default function I18nProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const saved = savedLanguage();
    saveLanguage(saved);
    if (i18n.language !== saved) void i18n.changeLanguage(saved);

    i18n.on('languageChanged', saveLanguage);
    return () => i18n.off('languageChanged', saveLanguage);
  }, []);

  return <I18nextProvider i18n={i18n}>{children}</I18nextProvider>;
}
