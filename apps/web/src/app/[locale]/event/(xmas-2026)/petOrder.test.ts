import { expect, test } from 'vitest';

import { nextIndex, prevIndex } from './petOrder';

test('마지막 다음은 처음', () => expect(nextIndex(4, 5)).toBe(0));
test('하나씩 넘어간다', () => expect(nextIndex(1, 5)).toBe(2));
test('처음의 이전은 마지막', () => expect(prevIndex(0, 5)).toBe(4));
test('하나씩 돌아간다', () => expect(prevIndex(2, 5)).toBe(1));
