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
    // 펫 id 는 숫자다. 다른 값은 img src 와 README 코드에 그대로 들어가므로 버린다
    petId: params.pet && /^\d+$/.test(params.pet) ? params.pet : null,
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

/** 클릭 핸들러가 오래된 값을 쥐고 있어도 덮어쓰지 않도록, 바꾸는 순간의 URL 에서 읽는다 */
export function nextLineQuery(search: string, partial: Partial<LineParams>): string {
  return toLineQuery({ ...readLineParams(new URLSearchParams(search)), ...partial });
}

export function readLineParams(query: Pick<URLSearchParams, 'get'>): LineParams {
  return parseLineParams({
    pet: query.get('pet') ?? undefined,
    w: query.get('w') ?? undefined,
    h: query.get('h') ?? undefined,
  });
}
