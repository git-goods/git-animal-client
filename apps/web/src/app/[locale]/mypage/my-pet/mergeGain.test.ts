import { describe, expect, it } from 'vitest';

import { getMergeGain } from './mergeGain';

describe('getMergeGain', () => {
  it('재료마다 레벨의 절반을 더하고, 0·1 레벨도 1을 더한다', () => {
    expect(getMergeGain([{ level: '0' }, { level: '1' }, { level: '5' }, { level: '10' }])).toBe(1 + 1 + 2 + 5);
  });
});
