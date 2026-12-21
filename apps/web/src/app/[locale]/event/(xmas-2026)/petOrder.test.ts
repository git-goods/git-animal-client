import { expect, test } from 'vitest';

import { nextIndex } from './petOrder';

test('마지막 다음은 처음', () => expect(nextIndex(4, 5)).toBe(0));
test('하나씩 넘어간다', () => expect(nextIndex(1, 5)).toBe(2));
