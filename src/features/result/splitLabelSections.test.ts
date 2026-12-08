import { splitLabelSections } from './splitLabelSections';

describe('splitLabelSections', () => {
  it('returns the whole text as one section when there are no markers', () => {
    expect(splitLabelSections('Water, Sugar, Salt')).toEqual(['Water, Sugar, Salt']);
  });

  it('separates main ingredients, Contains, and May Contain', () => {
    const text = 'Sugar, Salt. Contains: Milk. May Contain: Nuts.';
    expect(splitLabelSections(text)).toEqual(['Sugar, Salt.', 'Contains: Milk.', 'May Contain: Nuts.']);
  });

  it('separates a bilingual label into English and French sections', () => {
    const text =
      'Rice Palm oil, Sugar. Contains: Soybean Wheat. May Contain: Egg Milk. ' +
      'Ingrédients: Riz Huile de palme, Sucre. Contient: Soja. Peut contenir: Oeuf.';

    expect(splitLabelSections(text)).toEqual([
      'Rice Palm oil, Sugar.',
      'Contains: Soybean Wheat.',
      'May Contain: Egg Milk.',
      'Ingrédients: Riz Huile de palme, Sucre.',
      'Contient: Soja.',
      'Peut contenir: Oeuf.',
    ]);
  });

  it('drops empty sections', () => {
    expect(splitLabelSections('Contains: Milk.')).toEqual(['Contains: Milk.']);
  });
});
