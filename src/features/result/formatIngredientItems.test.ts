import { formatIngredientItems } from './formatIngredientItems';

describe('formatIngredientItems', () => {
  it('splits on commas, respecting parentheses and brackets', () => {
    expect(formatIngredientItems('Sugars [sugar, glucose (sulphites)], Salt')).toEqual([
      'Sugars [sugar, glucose (sulphites)]',
      'Salt',
    ]);
  });

  it('fixes a line-wrapped word in an item', () => {
    expect(formatIngredientItems('Salt, Monosodium glu - tamate')).toEqual(['Salt', 'Monosodium glutamate']);
  });
});
