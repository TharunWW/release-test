const { hash, verify } = require('../../src/utils/passwordHasher');

describe('passwordHasher', () => {
  it('hashes a password to a value different from the plaintext', async () => {
    const plain = 'mySecret123';
    const hashed = await hash(plain);
    expect(typeof hashed).toBe('string');
    expect(hashed).not.toBe(plain);
  });

  it('verifies a correct password against its own hash', async () => {
    const plain = 'mySecret123';
    const hashed = await hash(plain);
    await expect(verify(plain, hashed)).resolves.toBe(true);
  });

  it('rejects an incorrect password against a hash', async () => {
    const hashed = await hash('mySecret123');
    await expect(verify('wrongPassword', hashed)).resolves.toBe(false);
  });

  it('produces different hashes for the same password on repeated calls (salted)', async () => {
    const plain = 'mySecret123';
    const hash1 = await hash(plain);
    const hash2 = await hash(plain);
    expect(hash1).not.toBe(hash2);
  });
});
