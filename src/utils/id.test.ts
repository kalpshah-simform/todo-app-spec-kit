import { describe, it, expect } from 'vitest';
import { generateId } from './id';

describe('generateId', () => {
  it('returns a string', () => {
    const id = generateId();
    expect(typeof id).toBe('string');
  });

  it('returns a valid UUID v4 format', () => {
    const id = generateId();
    // UUID v4 format: xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    expect(id).toMatch(uuidRegex);
  });

  it('generates unique IDs on each call', () => {
    const ids = new Set<string>();
    const iterations = 1000;

    for (let i = 0; i < iterations; i++) {
      ids.add(generateId());
    }

    expect(ids.size).toBe(iterations);
  });

  it('returns non-empty strings', () => {
    const id = generateId();
    expect(id.length).toBeGreaterThan(0);
  });
});
