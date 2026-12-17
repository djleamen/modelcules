/**
 * Molecular properties derived from a parsed structure's atoms.
 *
 * PubChem records list every atom, hydrogens included, so the formula and
 * weight can be worked out from the structure the viewer already has.
 *
 * Like PubChem, the formula ignores isotope labels (heavy water is H2O),
 * while the weight uses the labelled isotope's mass (20.03 g/mol, not 18.02).
 */

import { Atom } from '../types/molecule';

// IUPAC standard atomic weights (abridged/conventional values). Elements with
// no standard atomic weight (no stable isotopes, e.g. Tc, Pm, Po) are left out,
// so a molecule containing one gets no weight rather than a wrong one.
const ATOMIC_WEIGHTS: Record<string, number> = {
  H: 1.008, He: 4.0026, Li: 6.94, Be: 9.0122, B: 10.81, C: 12.011, N: 14.007,
  O: 15.999, F: 18.998, Ne: 20.180, Na: 22.990, Mg: 24.305, Al: 26.982,
  Si: 28.085, P: 30.974, S: 32.06, Cl: 35.45, Ar: 39.95, K: 39.098,
  Ca: 40.078, Sc: 44.956, Ti: 47.867, V: 50.942, Cr: 51.996, Mn: 54.938,
  Fe: 55.845, Co: 58.933, Ni: 58.693, Cu: 63.546, Zn: 65.38, Ga: 69.723,
  Ge: 72.630, As: 74.922, Se: 78.971, Br: 79.904, Kr: 83.798, Rb: 85.468,
  Sr: 87.62, Y: 88.906, Zr: 91.224, Nb: 92.906, Mo: 95.95, Ru: 101.07,
  Rh: 102.91, Pd: 106.42, Ag: 107.87, Cd: 112.41, In: 114.82, Sn: 118.71,
  Sb: 121.76, Te: 127.60, I: 126.90, Xe: 131.29, Cs: 132.91, Ba: 137.33,
  La: 138.91, Ce: 140.12, Pr: 140.91, Nd: 144.24, Sm: 150.36, Eu: 151.96,
  Gd: 157.25, Tb: 158.93, Dy: 162.50, Ho: 164.93, Er: 167.26, Tm: 168.93,
  Yb: 173.05, Lu: 174.97, Hf: 178.49, Ta: 180.95, W: 183.84, Re: 186.21,
  Os: 190.23, Ir: 192.22, Pt: 195.08, Au: 196.97, Hg: 200.59, Tl: 204.38,
  Pb: 207.2, Bi: 208.98, Th: 232.04, Pa: 231.04, U: 238.03,
};

// Atomic masses (Da) of isotopes that labelled compounds commonly use, by
// element and mass number. A labelled isotope missing here gives no weight
// rather than a wrong one.
const ISOTOPE_MASSES: Record<string, Record<number, number>> = {
  H: { 1: 1.007825, 2: 2.014102, 3: 3.016049 },
  Li: { 6: 6.015123, 7: 7.016003 },
  B: { 10: 10.012937, 11: 11.009305 },
  C: { 11: 11.011434, 12: 12, 13: 13.003355, 14: 14.003242 },
  N: { 13: 13.005739, 14: 14.003074, 15: 15.000109 },
  O: { 16: 15.994915, 17: 16.999132, 18: 17.999160 },
  F: { 18: 18.000938, 19: 18.998403 },
  P: { 31: 30.973762, 32: 31.973908 },
  S: { 32: 31.972071, 34: 33.967867, 35: 34.969032 },
  Cl: { 35: 34.968853, 37: 36.965903 },
  Br: { 79: 78.918338, 81: 80.916291 },
  I: { 123: 122.905589, 125: 124.904630, 127: 126.904473, 131: 130.906125 },
};

// 'X' marks an atom the parser could not identify.
const UNKNOWN_ELEMENT = 'X';

function countElements(atoms: Atom[]): Map<string, number> | null {
  const counts = new Map<string, number>();
  for (const { element } of atoms) {
    if (element === UNKNOWN_ELEMENT) return null;
    counts.set(element, (counts.get(element) ?? 0) + 1);
  }
  return counts;
}

/**
 * Molecular formula in Hill notation: C first, then H, then the rest
 * alphabetically; with no carbon, every element alphabetically.
 * Returns null when the structure is empty or has an unidentified atom.
 */
export function molecularFormula(atoms: Atom[]): string | null {
  const counts = countElements(atoms);
  if (!counts || counts.size === 0) return null;

  const hasCarbon = counts.has('C');
  const order = [...counts.keys()].sort((a, b) => {
    if (hasCarbon) {
      const rank = (el: string) => (el === 'C' ? 0 : el === 'H' ? 1 : 2);
      const diff = rank(a) - rank(b);
      if (diff !== 0) return diff;
    }
    // Code-point order, not localeCompare: Hill order must not depend on the
    // browser's locale (Hungarian collation puts Cs after Cu).
    return a < b ? -1 : a > b ? 1 : 0;
  });

  return order
    .map((el) => {
      const n = counts.get(el) ?? 0;
      return n === 1 ? el : `${el}${n}`;
    })
    .join('');
}

/**
 * Molecular weight in g/mol. Atoms labelled with an isotope count at that
 * isotope's mass. Returns null when the structure is empty, or has an atom
 * with no standard atomic weight or an isotope missing from the table.
 */
export function molecularWeight(atoms: Atom[]): number | null {
  if (atoms.length === 0) return null;

  let total = 0;
  for (const { element, isotope } of atoms) {
    const weight = isotope === undefined
      ? ATOMIC_WEIGHTS[element]
      : ISOTOPE_MASSES[element]?.[isotope];
    if (weight === undefined) return null;
    total += weight;
  }
  return total;
}
