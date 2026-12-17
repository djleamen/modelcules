import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { parseMolecule } from './moleculeParser';

// With PubChem unreachable, parseMolecule falls back to its small built-in
// set. These pin down which inputs may use it.
describe('parseMolecule offline fallback', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  const formula = (m: { atoms: { element: string }[] }) =>
    m.atoms.map((a) => a.element).sort().join('');

  it('matches SMILES exactly', async () => {
    expect(formula(await parseMolecule('smiles', 'CCO'))).toBe('CCHHHHHHO');
    expect(formula(await parseMolecule('smiles', 'c1ccccc1'))).toBe('CCCCCCHHHHHH');
  });

  it('does not treat aliphatic SMILES as aromatic (cyclohexane is not benzene)', async () => {
    await expect(parseMolecule('smiles', 'C1CCCCC1')).rejects.toThrow(/Unable to parse molecule/);
  });

  it('falls back by IUPAC name, case-insensitively', async () => {
    expect(formula(await parseMolecule('iupacName', 'Water'))).toBe('HHO');
    expect(formula(await parseMolecule('iupacName', 'benzene'))).toBe('CCCCCCHHHHHH');
  });

  it('falls back by CAS number', async () => {
    expect(formula(await parseMolecule('casNumber', '64-17-5'))).toBe('CCHHHHHHO');
  });

  it('still fails clearly for molecules outside the fallback set', async () => {
    await expect(parseMolecule('iupacName', 'caffeine')).rejects.toThrow(/Unable to parse molecule/);
  });
});

describe('parseMolecule with a PubChem record', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('keeps isotope labels', async () => {
    const record = {
      PC_Compounds: [{
        atoms: { aid: [1, 2, 3], element: [8, 1, 1], isotope: [{ aid: 2, value: 2 }, { aid: 3, value: 2 }] },
        bonds: { aid1: [1, 1], aid2: [2, 3], order: [1, 1] },
        coords: [{ aid: [1, 2, 3], conformers: [{ x: [0, 0.8, -0.8], y: [0, 0.6, 0.6], z: [0, 0, 0] }] }],
      }],
    };
    vi.stubGlobal('fetch', vi.fn(async (url: string) => ({
      ok: true,
      json: async () => (url.includes('/cids/') ? { IdentifierList: { CID: [24602] } } : record),
    })));

    const molecule = await parseMolecule('iupacName', 'deuterium oxide');
    expect(molecule.atoms.map(({ element, isotope }) => ({ element, isotope }))).toEqual([
      { element: 'O', isotope: undefined },
      { element: 'H', isotope: 2 },
      { element: 'H', isotope: 2 },
    ]);
    expect(molecule.bonds).toHaveLength(2);
  });
});
