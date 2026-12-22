import { expect, test } from 'vitest';

import { formatRemaining } from './useCountdown';

test('일·시·분·초로 표시한다', () =>
  expect(formatRemaining(10 * 864e5 + 3 * 36e5 + 12 * 6e4 + 44e3)).toBe('10d 03:12:44'));
test('0 이하면 ended', () => {
  expect(formatRemaining(0)).toBe('ended');
  expect(formatRemaining(-1)).toBe('ended');
});
