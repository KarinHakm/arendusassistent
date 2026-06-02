import { describe, it, expect } from 'vitest';
import { greet } from './index';

describe('greet', () => {
  it('should return greeting with name', () => {
    expect(greet('maailm')).toBe('Tere, maailm!');
  });

  it('should return greeting with empty string', () => {
    expect(greet('')).toBe('Tere, !');
  });
});
