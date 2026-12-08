import { collapseLineWrapHyphens } from './collapseLineWrapHyphens';

describe('collapseLineWrapHyphens', () => {
  it('collapses a space-wrapped hyphen from a line-wrapped word', () => {
    expect(collapseLineWrapHyphens('Monosodium glu - tamate')).toBe('Monosodium glutamate');
  });

  it('does not collapse a real hyphenated word', () => {
    expect(collapseLineWrapHyphens('Sugar-free')).toBe('Sugar-free');
  });

  it('leaves text with no hyphen unchanged', () => {
    expect(collapseLineWrapHyphens('Water')).toBe('Water');
  });
});
