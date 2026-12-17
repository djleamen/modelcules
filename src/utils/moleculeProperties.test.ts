import { describe, expect, it } from 'vitest';
import { molecularFormula, molecularWeight } from './moleculeProperties';
import { Atom } from '../types/molecule';

const atoms = (...elements: string[]): Atom[] =>
  elements.map((element, id) => ({ id, element, x: 0, y: 0, z: 0 }));

const repeat = (element: string, n: number) => Array<string>(n).fill(element);

// Caffeine, C8H10N4O2, in an arbitrary atom order (PubChem lists heavy atoms first).
const caffeine = atoms(...repeat('O', 2), ...repeat('N', 4), ...repeat('C', 8), ...repeat('H', 10));

describe('molecularFormula', () => {
  it('uses Hill order when carbon is present: C, H, then alphabetical', () => {
    expect(molecularFormula(caffeine)).toBe('C8H10N4O2');
    expect(molecularFormula(atoms('Cl', 'H', 'C', 'H', 'H'))).toBe('CH3Cl');
  });

  it('is fully alphabetical without carbon', () => {
    expect(molecularFormula(atoms('O', 'H', 'H'))).toBe('H2O');
    expect(molecularFormula(atoms('N', 'H', 'H', 'H'))).toBe('H3N');
    expect(molecularFormula(atoms('Cl', 'Na'))).toBe('ClNa');
  });

  it('returns null for an empty structure or an unidentified atom', () => {
    expect(molecularFormula([])).toBeNull();
    expect(molecularFormula(atoms('C', 'X'))).toBeNull();
  });
});

describe('molecularWeight', () => {
  it('sums standard atomic weights', () => {
    // PubChem lists 194.19 g/mol for caffeine and 18.015 for water.
    expect(molecularWeight(caffeine)).toBeCloseTo(194.19, 2);
    expect(molecularWeight(atoms('O', 'H', 'H'))).toBeCloseTo(18.015, 3);
  });

  it('returns null rather than a wrong number for elements without a standard weight', () => {
    expect(molecularWeight(atoms('Tc', 'O', 'O', 'O', 'O'))).toBeNull();
    expect(molecularWeight(atoms('C', 'X'))).toBeNull();
    expect(molecularWeight([])).toBeNull();
  });
});
