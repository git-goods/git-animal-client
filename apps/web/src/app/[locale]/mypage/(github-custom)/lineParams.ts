export const LINE_SIZE = { default: { width: 600, height: 120 }, min: 1, max: 1000 } as const;

export interface LineParams {
  petId: string | null;
  width: number;
  height: number;
}

const toSize = (raw: string | undefined, fallback: number) => {
  const n = Number(raw);
  if (!raw || !Number.isFinite(n) || n < LINE_SIZE.min) return fallback;
  return Math.min(Math.floor(n), LINE_SIZE.max);
};

export function parseLineParams(params: { pet?: string; w?: string; h?: string }): LineParams {
  return {
    petId: params.pet || null,
    width: toSize(params.w, LINE_SIZE.default.width),
    height: toSize(params.h, LINE_SIZE.default.height),
  };
}

export function toLineQuery({ petId, width, height }: LineParams): string {
  const q = new URLSearchParams({ type: 'line-type' });
  if (petId) q.set('pet', petId);
  if (width !== LINE_SIZE.default.width) q.set('w', String(width));
  if (height !== LINE_SIZE.default.height) q.set('h', String(height));
  return q.toString();
}
