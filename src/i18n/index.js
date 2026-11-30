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
/** Clave de localStorage con el idioma elegido a mano por el visitante. */
export const CHOICE_KEY = 'hh-lang';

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
    // 1) ?lng= en la URL · 2) idioma elegido a mano antes · 3) idiomas del navegador
    // (navigator.languages, en orden de preferencia: es-AR → es) · 4) PT.
    // Solo se guarda una elección explícita (chooseLanguage): lo detectado no se
    // persiste, así un visitante que cambie el idioma del navegador lo verá reflejado.
    // Clave nueva (CHOICE_KEY): ignora el `i18nextLng` que la versión anterior guardaba
    // también para idiomas detectados.
    detection: {
      order: ['querystring', 'localStorage', 'navigator'],
      lookupQuerystring: 'lng',
      lookupLocalStorage: CHOICE_KEY,
      caches: [],
    },
    interpolation: { escapeValue: false },
    react: { useSuspense: false },
  })
  .then(syncDocument);

/**
 * Cambia el idioma por elección del visitante y la recuerda en este navegador.
 * Sin almacenamiento (modo privado, bloqueado) el cambio se aplica igual.
 *
 * @param {string} lng Uno de SUPPORTED_LANGUAGES.
 */
export function chooseLanguage(lng) {
  try {
    window.localStorage.setItem(CHOICE_KEY, lng);
  } catch {
    // Sin persistencia: el idioma vale solo para esta visita
  }
  return i18n.changeLanguage(lng);
}

export default i18n;
