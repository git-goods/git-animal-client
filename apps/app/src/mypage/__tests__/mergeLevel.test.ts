import type { Persona } from '@gitanimals/api';
import { mergedLevel, sortPersonas } from '../mergeLevel';

const p = (id: string, level: string, dropRate: string) => ({ id, level, dropRate }) as Persona;

test('재료 레벨의 절반, 1 이하면 1 을 더한다', () => {
  expect(mergedLevel('1', '0')).toBe(2);
  expect(mergedLevel('1', '1')).toBe(2);
  expect(mergedLevel('1', '3')).toBe(2);
  expect(mergedLevel('10', '8')).toBe(14);
});

test('레벨·등급으로 정렬한다', () => {
  const list = [p('a', '5', '10%'), p('b', '1', '0.01%'), p('c', '3', '1%')];
  expect(sortPersonas(list, { by: 'level', asc: true }).map((x) => x.id)).toEqual(['b', 'c', 'a']);
  expect(sortPersonas(list, { by: 'grade', asc: false }).map((x) => x.id)).toEqual(['b', 'c', 'a']);
});
