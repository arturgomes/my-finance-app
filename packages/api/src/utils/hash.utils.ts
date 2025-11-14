import { createHash } from 'node:crypto';

export const calculateFileHash = (buffer: Buffer): string => {
  return createHash('sha256').update(buffer).digest('hex');
};
