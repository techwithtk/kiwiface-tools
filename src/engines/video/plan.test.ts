import { describe, expect, it } from 'vitest';
import { clampCrop, containerFromName, fitHeight, fitWidth, formatTime, frameTimes, outputName, parseTime, validateTrim } from './plan';

describe('video plan', () => {
  it('parses times', () => {
    expect(parseTime('75')).toBe(75);
    expect(parseTime('1:15')).toBe(75);
    expect(parseTime('1:01:15')).toBe(3675);
    expect(parseTime('0:02.5')).toBe(2.5);
    expect(parseTime('abc')).toBeNaN();
    expect(parseTime('1:-2')).toBeNaN();
    expect(parseTime('')).toBeNaN();
  });
  it('formats times', () => {
    expect(formatTime(75)).toBe('1:15');
    expect(formatTime(2.5)).toBe('0:02.5');
    expect(formatTime(3675)).toBe('1:01:15');
    expect(formatTime(59.96)).toBe('1:00');
  });
  it('names outputs', () => {
    expect(outputName('clip.mov', 'mp4')).toBe('clip.mp4');
    expect(outputName('my.clip.webm', 'gif', '-small')).toBe('my.clip-small.gif');
    expect(outputName('noext', 'mp3')).toBe('noext.mp3');
    expect(containerFromName('A.MOV')).toBe('mov');
    expect(containerFromName('a.avi')).toBeNull();
  });
  it('fits sizes with even sides and never upscales', () => {
    expect(fitHeight(1920, 1080, 720)).toEqual({ width: 1280, height: 720 });
    expect(fitHeight(640, 360, 720)).toEqual({ width: 640, height: 360 });
    expect(fitHeight(1081, 1921, 480)).toEqual({ width: 270, height: 480 });
    expect(fitWidth(1920, 1080, 480)).toEqual({ width: 480, height: 270 });
  });
  it('clamps crops', () => {
    expect(clampCrop({ left: 10, top: 10, width: 5000, height: 5000 }, 640, 360)).toEqual({ left: 10, top: 10, width: 630, height: 350 });
    expect(clampCrop({ left: -5, top: 0, width: 101, height: 99 }, 640, 360)).toEqual({ left: 0, top: 0, width: 100, height: 98 });
  });
  it('lists frame times', () => {
    expect(frameTimes(0, 3, 1)).toEqual([0, 1, 2]);
    expect(frameTimes(1, 2, 0.5)).toEqual([1, 1.5]);
    expect(frameTimes(0, 100, 0.1, 5)).toHaveLength(5);
    expect(frameTimes(5, 5, 1)).toEqual([]);
  });
  it('validates trims', () => {
    expect(validateTrim(0, 10, 20)).toBe('');
    expect(validateTrim(10, 5, 20)).toMatch(/after start/);
    expect(validateTrim(30, 40, 20)).toMatch(/past the end/);
    expect(validateTrim(NaN, 5, 20)).toMatch(/1:05/);
  });
});

import { targetPlan } from './plan';
describe('targetPlan', () => {
  it('fits a 60 s clip into 10 MB at a low height', () => {
    const p = targetPlan(10, 60, 1080);
    expect(((p.video + p.audio) * 60) / 8 / 1e6).toBeLessThanOrEqual(10);
    expect(p.height).toBe(480);
  });
  it('keeps the source height when the budget is large', () => {
    expect(targetPlan(100, 10, 720).height).toBe(720);
  });
  it('never goes below a usable floor', () => {
    expect(targetPlan(1, 600, 1080).video).toBe(80_000);
  });
});
