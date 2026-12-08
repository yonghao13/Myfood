import { extractIngredientsSection } from './extractIngredientsSection';

describe('extractIngredientsSection', () => {
  it('takes the text after "Ingredients:"', () => {
    expect(extractIngredientsSection('Nutrition facts. Ingredients: Sugar, Salt.')).toBe('Sugar, Salt.');
  });

  it('stops at "Contains:"', () => {
    expect(extractIngredientsSection('Ingredients: Sugar, Salt. Contains: Milk.')).toBe('Sugar, Salt.');
  });

  it('stops at "May contain:"', () => {
    expect(extractIngredientsSection('Ingredients: Sugar, Salt. May contain: Nuts.')).toBe('Sugar, Salt.');
  });

  it('stops at a nutrition block', () => {
    expect(extractIngredientsSection('Ingredients: Sugar, Salt. Nutrition Facts: 100kcal.')).toBe('Sugar, Salt.');
  });

  it('uses the whole text when there is no "Ingredients:" label', () => {
    expect(extractIngredientsSection('Sugar, Salt.')).toBe('Sugar, Salt.');
  });

  it('is case-insensitive', () => {
    expect(extractIngredientsSection('INGREDIENTS: Sugar, Salt. CONTAINS: Milk.')).toBe('Sugar, Salt.');
  });
});
