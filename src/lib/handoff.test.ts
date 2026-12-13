import { describe, it, expect } from 'vitest';
import { matchesAccept, formatBytes } from './handoff';
import { withHeic } from './heic';

describe('handoff', () => {
  it('matches accept strings by extension, wildcard and exact mime', () => {
    const png = { name: 'cat.PNG', type: 'image/png' };
    expect(matchesAccept(undefined, png)).toBe(true);
    expect(matchesAccept('image/*', png)).toBe(true);
    expect(matchesAccept('.pdf, .png', png)).toBe(true);
    expect(matchesAccept('application/pdf', png)).toBe(false);
    expect(matchesAccept('video/*,.mkv', png)).toBe(false);
  });
  it('formats sizes', () => {
    expect(formatBytes(512)).toBe('512 B');
    expect(formatBytes(1536)).toBe('1.5 KB');
    expect(formatBytes(25 * 1024 * 1024)).toBe('25 MB');
  });
});

it('matches registry-style accept prefixes and adds HEIC', () => {
  expect(matchesAccept('image/', { name: 'a.png', type: 'image/png' })).toBe(true);
  expect(matchesAccept('video/,.mkv', { name: 'a.png', type: 'image/png' })).toBe(false);
  expect(withHeic('image/')).toBe('image/*,.heic,.heif,image/heic,image/heif');
  expect(withHeic('.pdf')).toBe('.pdf');
});
