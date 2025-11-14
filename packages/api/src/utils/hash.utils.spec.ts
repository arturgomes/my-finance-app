import { describe, expect, it } from 'vitest';
import { calculateFileHash } from './hash.utils';

describe('calculateFileHash', () => {
  it('should generate consistent hash for same content', () => {
    const content = Buffer.from('test content');
    const hash1 = calculateFileHash(content);
    const hash2 = calculateFileHash(content);

    expect(hash1).toBe(hash2);
  });

  it('should generate different hashes for different content', () => {
    const content1 = Buffer.from('test content 1');
    const content2 = Buffer.from('test content 2');

    const hash1 = calculateFileHash(content1);
    const hash2 = calculateFileHash(content2);

    expect(hash1).not.toBe(hash2);
  });

  it('should generate SHA256 hash (64 hex characters)', () => {
    const content = Buffer.from('test content');
    const hash = calculateFileHash(content);

    expect(hash).toMatch(/^[a-f0-9]{64}$/);
  });

  it('should handle empty buffer', () => {
    const content = Buffer.from('');
    const hash = calculateFileHash(content);

    expect(hash).toMatch(/^[a-f0-9]{64}$/);
  });
});
