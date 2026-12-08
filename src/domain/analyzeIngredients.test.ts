import { analyzeIngredients } from './analyzeIngredients';
import { mockAdditiveDatabase } from './additives/mockAdditiveDatabase';

describe('analyzeIngredients', () => {
  it('parses, matches, and scores a realistic label end to end', async () => {
    const label =
      'Ingredients: Water, Sugar 20%, Emulsifier (Soy Lecithin, E322), Aspartame, Colour (Titanium Dioxide), Salt. Contains: Soy.';

    const result = await analyzeIngredients(label, mockAdditiveDatabase);

    expect(result.flagged.map((entry) => entry.canonicalName).sort()).toEqual(['Aspartame', 'Titanium dioxide']);
    // 100 - 15 (aspartame, moderate) - 30 (titanium dioxide, high) = 55
    expect(result.score).toBe(55);
    expect(result.band).toBe('caution');
    // Water, Sugar, "Emulsifier (Soy Lecithin, E322)" (lecithin isn't in the mock DB), and Salt = 4 unmatched
    expect(result.unmatched).toHaveLength(4);
  });

  it('counts a repeated additive once even when it appears twice in the label', async () => {
    const label = 'Ingredients: Aspartame, Water, Aspartame';

    const result = await analyzeIngredients(label, mockAdditiveDatabase);

    expect(result.flagged).toHaveLength(1);
    expect(result.score).toBe(85);
  });

  it('flags MSG even when a line-wrap breaks the word, real-world label case', async () => {
    const label =
      'Rice Palm oil (contains TBHQ) • Sugars [sugar, glucose (sulphites)] • Salt Monosodium glu - tamate. • • Contains: Soybean Wheat Sulphites. May Contain: Egg Milk. Ingrédients: Riz Huile de palme.';

    const result = await analyzeIngredients(label, mockAdditiveDatabase);

    expect(result.flagged.map((entry) => entry.canonicalName)).toEqual(['Monosodium glutamate']);
    expect(result.score).toBe(95);
  });

  it('scores 100 / good when nothing in the label matches the database', async () => {
    const result = await analyzeIngredients('Ingredients: Water, Salt, Sugar', mockAdditiveDatabase);

    expect(result.flagged).toEqual([]);
    expect(result.score).toBe(100);
    expect(result.band).toBe('good');
    expect(result.unmatched).toHaveLength(3);
  });
});
