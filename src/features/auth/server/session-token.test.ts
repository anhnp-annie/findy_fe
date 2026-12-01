/**
 * @jest-environment node
 */
import { decryptSession, encryptSession } from './session-token';

describe('session token', () => {
  it('round-trips the user id', async () => {
    const token = await encryptSession({ userId: 'u-1' });
    await expect(decryptSession(token)).resolves.toEqual({ userId: 'u-1' });
  });

  it('rejects a tampered token', async () => {
    const token = await encryptSession({ userId: 'u-1' });
    await expect(decryptSession(`${token}x`)).resolves.toBeNull();
  });

  it('returns null when there is no cookie', async () => {
    await expect(decryptSession(undefined)).resolves.toBeNull();
  });
});
