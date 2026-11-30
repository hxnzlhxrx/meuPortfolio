// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { resources, SUPPORTED_LANGUAGES } from './index.js';

/** Aplana un objeto anidado a la lista ordenada de rutas de clave. */
function keyPaths(obj, prefix = '') {
  return Object.entries(obj)
    .flatMap(([key, value]) =>
      value && typeof value === 'object'
        ? keyPaths(value, `${prefix}${key}.`)
        : [`${prefix}${key}`],
    )
    .sort();
}

/** Devuelve todos los valores hoja de un objeto anidado. */
function leafValues(obj) {
  return Object.values(obj).flatMap((value) =>
    value && typeof value === 'object' ? leafValues(value) : [value],
  );
}

describe('paridad de locales', () => {
  const reference = keyPaths(resources.pt.translation);

  it.each(SUPPORTED_LANGUAGES)('%s tiene exactamente las mismas claves que pt', (lng) => {
    expect(keyPaths(resources[lng].translation)).toEqual(reference);
  });

  it.each(SUPPORTED_LANGUAGES)('%s no tiene valores vacíos', (lng) => {
    for (const value of leafValues(resources[lng].translation)) {
      expect(typeof value).toBe('string');
      expect(value.trim()).not.toBe('');
    }
  });
});
