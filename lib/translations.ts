// Persian versions of the programs data (titles, faculties, campuses ...).
// Filled by the translation step; until a value has a translation the original text is shown.
// Keys are the ORIGINAL values from the programs data, so nothing in the database is changed.
import data from './translations.json';

type Kind = 'title' | 'faculty' | 'institution' | 'campus' | 'info' | 'remarks';
const DICT = data as Record<Kind, Record<string, string>>;

export const tr = (kind: Kind, value: string | null | undefined): string => {
  const v = value ?? '';
  return DICT[kind]?.[v] ?? v;
};

/** Faculty values look like "Economics.and.Administrative.Sciences": translated by the original value, else shown with spaces. */
export const trFaculty = (value: string | null | undefined): string =>
  DICT.faculty[value ?? ''] ?? (value ?? '').replace(/\./g, ' ').trim();
