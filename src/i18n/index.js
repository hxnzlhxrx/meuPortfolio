import i18n from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { initReactI18next } from 'react-i18next';

import en from './locales/en.json';
import es from './locales/es.json';
import fr from './locales/fr.json';
import pt from './locales/pt.json';

/** Idiomas soportados, en el orden en que aparecen en el selector. */
export const SUPPORTED_LANGUAGES = ['pt', 'en', 'es', 'fr'];
export const DEFAULT_LANGUAGE = 'pt';

export const resources = {
  pt: { translation: pt },
  en: { translation: en },
  es: { translation: es },
  fr: { translation: fr },
};

/** Etiqueta BCP 47 para <html lang>. */
const HTML_LANG = { pt: 'pt-BR', en: 'en', es: 'es', fr: 'fr' };

/** Mantiene <html lang>, el título y la descripción en sincronía con el idioma activo. */
function syncDocument() {
  if (typeof document === 'undefined') return;
  const lang = i18n.resolvedLanguage ?? DEFAULT_LANGUAGE;
  document.documentElement.lang = HTML_LANG[lang] ?? lang;
  document.title = i18n.t('meta.title');
  document
    .querySelector('meta[name="description"]')
    ?.setAttribute('content', i18n.t('meta.description'));
}

i18n.on('languageChanged', syncDocument);

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: DEFAULT_LANGUAGE,
    supportedLngs: SUPPORTED_LANGUAGES,
    nonExplicitSupportedLngs: true,
    load: 'languageOnly',
    detection: {
      order: ['querystring', 'localStorage', 'navigator'],
      lookupQuerystring: 'lng',
      caches: ['localStorage'],
    },
    interpolation: { escapeValue: false },
    react: { useSuspense: false },
  })
  .then(syncDocument);

export default i18n;
