import { normalizeIngredientToken } from './normalizeIngredientToken';

describe('normalizeIngredientToken', () => {
  it('lowercases and trims', () => {
    expect(normalizeIngredientToken('  Sugar  ')).toEqual({
      rawText: 'Sugar',
      normalizedName: 'sugar',
      eNumber: null,
    });
  });

  it('strips a trailing percentage', () => {
    expect(normalizeIngredientToken('Sugar 20%').normalizedName).toBe('sugar');
  });

  it('strips a parenthesized percentage', () => {
    expect(normalizeIngredientToken('Cocoa (20%)').normalizedName).toBe('cocoa');
  });

  it('extracts an E-number', () => {
    expect(normalizeIngredientToken('Emulsifier (Soy Lecithin, E322)').eNumber).toBe('E322');
  });

  it('extracts an E-number with a letter suffix, case-insensitively', () => {
    expect(normalizeIngredientToken('colour (e150d)').eNumber).toBe('E150d');
  });

  it('leaves eNumber null when there is none', () => {
    expect(normalizeIngredientToken('Water').eNumber).toBeNull();
  });

  it('collapses a space-wrapped hyphen from a line-wrapped word', () => {
    expect(normalizeIngredientToken('Monosodium glu - tamate').normalizedName).toBe('monosodium glutamate');
  });

  it('does not collapse a real hyphenated word', () => {
    expect(normalizeIngredientToken('Sugar-free').normalizedName).toBe('sugar-free');
  });
});
