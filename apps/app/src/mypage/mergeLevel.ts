import type { Persona } from '@gitanimals/api';

// 웹 MergePreview 와 같은 규칙: 재료 레벨의 절반(1 이하면 1)이 더해진다
export const mergedLevel = (target: string, material: string) => {
  const m = Number(material);
  return Number(target) + (m <= 1 ? 1 : Math.floor(m / 2));
};

export type MergeSort = { by: 'level' | 'grade'; asc: boolean };

// 등급은 dropRate 가 낮을수록 높다
const key = (p: Persona, by: MergeSort['by']) => (by === 'level' ? Number(p.level) : -Number(p.dropRate.replace('%', '')));

export const sortPersonas = (list: Persona[], { by, asc }: MergeSort) =>
  [...list].sort((a, b) => (asc ? 1 : -1) * (key(a, by) - key(b, by)));
