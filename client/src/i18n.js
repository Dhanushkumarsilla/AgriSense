import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import enTranslation from './locales/en.json';
import teTranslation from './locales/te.json';
import hiTranslation from './locales/hi.json';
import taTranslation from './locales/ta.json';
import knTranslation from './locales/kn.json';

const savedLanguage = typeof window !== 'undefined' 
  ? localStorage.getItem('agrisense_language') || 'en'
  : 'en';

i18n
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: enTranslation },
      te: { translation: teTranslation },
      hi: { translation: hiTranslation },
      ta: { translation: taTranslation },
      kn: { translation: knTranslation }
    },
    lng: savedLanguage,
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false // React already escapes values
    }
  });

export default i18n;
