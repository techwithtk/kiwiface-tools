import { describe, it, expect } from 'vitest';
import { tidy } from './Ui';

describe('ocr tidy', () => {
  it('joins CJK and Thai characters but keeps spaces elsewhere', () => {
    expect(tidy('今日 は 天気 が 良い 。')).toBe('今日は天気が良い。');
    expect(tidy('สวัสดี ครับ')).toBe('สวัสดีครับ');
    expect(tidy('Hello world 東京 Tokyo')).toBe('Hello world 東京 Tokyo');
    expect(tidy('안녕 하세요')).toBe('안녕 하세요');
  });
});
