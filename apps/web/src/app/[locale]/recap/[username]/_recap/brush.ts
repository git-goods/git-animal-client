import { getPersonaImage } from '@/utils/image';

import house from './house.json';
import petBox from './petBox.json';

// 무대는 가로 72칸 × 세로 128칸(9:16). 모든 좌표·크기는 이 칸(u) 단위다.
export const STAGE_W = 72;

const INK = '@#%&$';
const DIGIT_INK = '#%@&#';
const KEY = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

// 5×7 도트 숫자
const FONT: Record<string, string> = {
  0: '01110100011001110101110011000101110',
  1: '00100011000010000100001000010001110',
  2: '01110100010000100010001000100011111',
  3: '11111000100010000010000011000101110',
  4: '00010001100101010010111110001000010',
  5: '11111100001111000001000011000101110',
  6: '00110010001000011110100011000101110',
  7: '11111000010001000100010000100001000',
  8: '01110100011000101110100011000101110',
  9: '01110100011000101111000010001001100',
  ',': '00000000000000000000001000010001000',
  '+': '00000001000010011111001000010000000',
};

const HOUSE_COLORS = house.p.map((hex) => {
  const rgb = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const light = rgb[0] * 0.3 + rgb[1] * 0.6 + rgb[2] * 0.1;
  // 어두운 칸이 검은 배경에 묻히지 않게 밝힌다
  const lifted =
    light < 70
      ? rgb.map((v) => Math.round(v * 0.6 + 74))
      : light < 190
        ? rgb.map((v) => Math.min(255, Math.round(v * 1.1 + 8)))
        : rgb;
  return `rgb(${lifted})`;
});

// 펫 PNG 마다 다른 여백(옅은 바닥 그림자 포함)을 [왼쪽, 위, 오른쪽, 아래] 비율로 재 둔 표(2026-12-22 서버 PersonaType 전체).
// ponytail: 표에 없는 새 펫은 가운데쯤으로 어림한다. 어긋나 보이면 표에 한 줄 추가.
const PET_BOX = petBox as unknown as Record<string, [number, number, number, number]>;
const DEFAULT_BOX: [number, number, number, number] = [0.2, 0.2, 0.75, 0.75];

const images = new Map<string, HTMLImageElement>();

export function loadPet(type: string, onLoad?: () => void): HTMLImageElement {
  let img = images.get(type);
  if (!img) {
    img = new Image();
    img.src = getPersonaImage(type);
    images.set(type, img);
  }
  if (onLoad && !img.complete) img.addEventListener('load', onLoad, { once: true });
  return img;
}

let shadeCanvas: HTMLCanvasElement | null = null;

type PetOption = { flip?: boolean; show?: number; silhouette?: boolean };

export function createBrush(
  ctx: CanvasRenderingContext2D,
  u: number,
  time: number,
  family: string,
  redraw: () => void,
) {
  const setFont = (size: number, weight = 700) => {
    ctx.font = `${weight} ${size * u}px ${family}`;
  };

  // 도트 한 칸 = 옅은 네모 + 일렁이는 글자 두 개
  const cell = (x: number, y: number, c: number, color: string, seed: number, glyphs: string) => {
    ctx.fillStyle = color;
    ctx.globalAlpha = c < 1.15 ? 0.55 : 0.36;
    ctx.fillRect(x * u, y * u, c * u + 0.5, c * u + 0.5);
    ctx.globalAlpha = 1;
    for (let k = 0; k < 2; k++) {
      const wave = Math.sin(time * 1.6 + seed * 0.5 + k * 1.7) * 0.5 + 0.5;
      ctx.fillText(glyphs[Math.floor(wave * glyphs.length * 0.999)], (x + (c * k) / 2) * u, (y + c * 0.82) * u);
    }
  };

  const text = (str: string, x: number, y: number, size: number, color: string, weight = 700) => {
    setFont(size, weight);
    ctx.fillStyle = color;
    ctx.fillText(str, x * u, y * u);
  };

  /** 발끝이 (cx, bottom) 에 오게, w×h 칸 안에 꽉 차게 그린다. 실제로 그린 높이를 돌려준다. */
  const pet = (type: string, cx: number, bottom: number, w: number, h: number, option: PetOption = {}) => {
    const { flip = false, show = 1, silhouette = false } = option;
    const img = loadPet(type, redraw);
    if (!img.complete || !img.naturalWidth || show <= 0) return;

    const [l, t, r, b] = PET_BOX[type] ?? DEFAULT_BOX;
    const sw = (r - l) * img.naturalWidth;
    const sh = (b - t) * img.naturalHeight;
    const scale = Math.min((w * u) / sw, (h * u) / sh);
    const dw = sw * scale;
    const dh = sh * scale;

    let source: CanvasImageSource = img;
    if (silhouette) {
      shadeCanvas ??= document.createElement('canvas');
      shadeCanvas.width = img.naturalWidth;
      shadeCanvas.height = img.naturalHeight;
      const shade = shadeCanvas.getContext('2d')!;
      shade.drawImage(img, 0, 0);
      shade.globalCompositeOperation = 'source-in';
      shade.fillStyle = '#525252';
      shade.fillRect(0, 0, shadeCanvas.width, shadeCanvas.height);
      source = shadeCanvas;
    }

    // 등장: 위에서부터 12단으로 끊어 드러난다
    const shown = Math.min(1, Math.round(show * 12) / 12);
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.translate(cx * u, bottom * u - dh);
    if (flip) ctx.scale(-1, 1);
    ctx.drawImage(
      source,
      l * img.naturalWidth,
      t * img.naturalHeight,
      sw,
      sh * shown || 1,
      -dw / 2,
      0,
      dw,
      dh * shown || 1,
    );
    ctx.restore();
  };

  /** 도트 숫자를 가운데 정렬로. 자리가 모자라면 줄인다. */
  const number = (value: string, y: number, size: number, color: string) => {
    const cols = Array.from(value).reduce((sum, ch) => sum + (ch === ',' ? 4 : 6), 0) - 1;
    const c = Math.min(size, (STAGE_W - 6) / cols);
    setFont(c * 1.04);
    let x = STAGE_W / 2 - (cols * c) / 2;
    for (const ch of Array.from(value)) {
      const comma = ch === ',';
      Array.from(FONT[ch] ?? '').forEach((on, i) => {
        if (on === '1')
          cell(x + ((i % 5) - (comma ? 1 : 0)) * c, y + Math.floor(i / 5) * c, c, color, i + x, DIGIT_INK);
      });
      x += (comma ? 4 : 6) * c;
    }
  };

  const drawHouse = (bottom: number, c: number, show: number) => {
    setFont(c * 1.04);
    const left = STAGE_W / 2 - (house.r[0].length * c) / 2;
    house.r.forEach((row, r) =>
      Array.from(row).forEach((ch, i) => {
        // 글자가 흩어졌다 모이는 등장
        if (ch === '.' || ((i * 7 + r * 13) % 29) / 29 >= show) return;
        cell(left + i * c, bottom - (house.r.length - r) * c, c, HOUSE_COLORS[KEY.indexOf(ch)], i + r * 1.8, INK);
      }),
    );
  };

  const snow = (count: number, floor: number) => {
    for (let i = 0; i < count; i++) {
      const y = (i * 17.3 + time * (3 + (i % 4))) % floor;
      const x = (((i * 23.7 + Math.sin(time + i) * 1.5) % STAGE_W) + STAGE_W) % STAGE_W;
      text('*.·+'[i % 4], x, y, 2.6, i % 3 ? '#5d6b7d' : '#a9bdd3');
    }
  };

  return { text, pet, number, house: drawHouse, snow };
}

export type Brush = ReturnType<typeof createBrush>;
