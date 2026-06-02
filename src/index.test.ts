import { describe, it, expect } from 'vitest';
import { greet, farewell } from './index';

describe('greet', () => {
  it('should return greeting with name', () => {
    expect(greet('maailm')).toBe('Tere, maailm!');
  });

  it('should return greeting with empty string', () => {
    expect(greet('')).toBe('Tere, !');
  });
});

describe('farewell', () => {
  it('should return farewell with name', () => {
    expect(farewell('maailm')).toBe('Head aega, maailm!');
  });

  it('should return farewell with empty string', () => {
    expect(farewell('')).toBe('Head aega, !');
  });
});
