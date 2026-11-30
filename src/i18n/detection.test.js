import { act } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import i18n, { CHOICE_KEY, chooseLanguage, DEFAULT_LANGUAGE } from './index.js';

describe('detección de idioma', () => {
  afterEach(async () => {
    window.localStorage.removeItem(CHOICE_KEY);
    await act(() => i18n.changeLanguage(DEFAULT_LANGUAGE));
  });

  it('orden: ?lng= → elección guardada → idiomas del navegador; nada se guarda solo', () => {
    const { detection } = i18n.options;
    expect(detection.order).toEqual(['querystring', 'localStorage', 'navigator']);
    expect(detection.lookupLocalStorage).toBe(CHOICE_KEY);
    expect(detection.caches).toEqual([]);
  });

  it('un idioma regional del navegador cae en su idioma base (es-AR → es, pt-BR → pt)', async () => {
    await act(() => i18n.changeLanguage('es-AR'));
    expect(i18n.resolvedLanguage).toBe('es');
    await act(() => i18n.changeLanguage('pt-BR'));
    expect(i18n.resolvedLanguage).toBe('pt');
  });

  it('un idioma no soportado cae en PT', async () => {
    await act(() => i18n.changeLanguage('de-DE'));
    expect(i18n.resolvedLanguage).toBe('pt');
  });

  it('un cambio que no viene del visitante no se guarda; chooseLanguage sí', async () => {
    await act(() => i18n.changeLanguage('fr'));
    expect(window.localStorage.getItem(CHOICE_KEY)).toBeNull();

    await act(() => chooseLanguage('en'));
    expect(i18n.resolvedLanguage).toBe('en');
    expect(window.localStorage.getItem(CHOICE_KEY)).toBe('en');
  });
});
