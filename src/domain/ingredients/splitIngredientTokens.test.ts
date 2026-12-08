import { splitIngredientTokens } from './splitIngredientTokens';

describe('splitIngredientTokens', () => {
  it('splits on commas', () => {
    expect(splitIngredientTokens('Sugar, Salt, Water')).toEqual(['Sugar', 'Salt', 'Water']);
  });

  it('does not split inside parentheses', () => {
    expect(splitIngredientTokens('Emulsifier (Soy Lecithin, E322), Sugar, Salt')).toEqual([
      'Emulsifier (Soy Lecithin, E322)',
      'Sugar',
      'Salt',
    ]);
  });

  it('drops empty tokens from stray commas', () => {
    expect(splitIngredientTokens('Sugar,, Salt,')).toEqual(['Sugar', 'Salt']);
  });

  it('does not split inside square brackets', () => {
    expect(splitIngredientTokens('Sugars [sugar, glucose (sulphites)], Salt')).toEqual([
      'Sugars [sugar, glucose (sulphites)]',
      'Salt',
    ]);
  });
});
