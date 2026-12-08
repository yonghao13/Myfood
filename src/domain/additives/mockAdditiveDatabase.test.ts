import { mockAdditiveDatabase } from './mockAdditiveDatabase';

describe('mockAdditiveDatabase', () => {
  it('matches by E-number', async () => {
    const match = await mockAdditiveDatabase.lookup({ normalizedName: 'anything', eNumber: 'E951' });
    expect(match?.canonicalName).toBe('Aspartame');
  });

  it('matches by exact alias name', async () => {
    const match = await mockAdditiveDatabase.lookup({ normalizedName: 'msg', eNumber: null });
    expect(match?.canonicalName).toBe('Monosodium glutamate');
  });

  it('matches when the alias appears inside a longer descriptive token', async () => {
    const match = await mockAdditiveDatabase.lookup({
      normalizedName: 'colour: titanium dioxide',
      eNumber: null,
    });
    expect(match?.canonicalName).toBe('Titanium dioxide');
  });

  it('returns undefined for an unknown ingredient', async () => {
    const match = await mockAdditiveDatabase.lookup({ normalizedName: 'water', eNumber: null });
    expect(match).toBeUndefined();
  });
});
