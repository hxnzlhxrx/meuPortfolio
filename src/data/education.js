/**
 * Hitos de formación, del más reciente al más antiguo (fuente: CV del autor, 2026-11-25,
 * y certificado de Análise de Dados de TOTI). Título traducible en `education.items.<id>`.
 * `period` sustituye al año cuando la formación duró varios años.
 *
 * @typedef {{ id: string, year: number, period?: string, institution: string }} EducationItem
 */

/** @type {EducationItem[]} */
export const education = [
  { id: 'dataAnalysis', year: 2026, institution: 'TOTI · Rio de Janeiro' },
  { id: 'frontendToti', year: 2026, institution: 'TOTI · Rio de Janeiro' },
  { id: 'reactNative', year: 2025, institution: 'SENAI RJ · Rio de Janeiro' },
  { id: 'frontendSenai', year: 2025, institution: 'SENAI RJ · Rio de Janeiro' },
  { id: 'uxui', year: 2025, institution: 'TOTI · Rio de Janeiro' },
  { id: 'android', year: 2024, institution: 'TOTI · Rio de Janeiro' },
  { id: 'fullstack', year: 2024, institution: 'TOTI · Rio de Janeiro' },
  { id: 'electronicsAndroid', year: 2017, institution: 'CENDITEC · Venezuela' },
  { id: 'electronicsIos', year: 2017, institution: 'ServiCell C.A. · Venezuela' },
  {
    id: 'electronicsComputers',
    year: 2017,
    institution: 'Centro Educativo Logros C.A. · Venezuela',
  },
  {
    id: 'engineering',
    year: 2013,
    period: '2009–2013',
    institution: 'IUTM · Maracaibo, Venezuela',
  },
];
