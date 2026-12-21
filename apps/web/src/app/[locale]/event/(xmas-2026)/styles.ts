// 목업(VS Code 다크 테마) 색. 디자인 토큰에 없는 값은 목업 값 그대로, canary 만 brand 토큰을 쓴다.
export const C = {
  dim: 'text-[rgba(255,255,255,0.42)]',
  grn: 'text-[#7dff9b]',
  red: 'text-[#ff6b6b]',
  canary: 'text-brand-canary [text-shadow:0_0_8px_rgba(252,253,156,0.5)]',
  gold: 'font-bold text-brand-canary [text-shadow:0_0_10px_#fcfd9c]',
  hint: 'text-[#8fd8ff]',
  blink: 'animate-[blink_1s_steps(1)_infinite]',
  // 코드 하이라이트
  k: 'text-[#c586c0]',
  s: 'text-[#ce9178]',
  n: 'text-[#b5cea8]',
  c: 'text-[#6a9955]',
  p: 'text-[#9cdcfe]',
  f: 'text-[#dcdcaa]',
  h1: 'font-bold text-[#569cd6]',
} as const;

export const ICON = 'mr-[0.3em] inline-block w-[1.2em] text-center';

// 터미널 텍스트 버튼([ share on X ] 등)
export const TEXT_BTN =
  'cursor-pointer text-brand-canary hover:bg-brand-canary hover:text-black focus-visible:bg-brand-canary focus-visible:text-black';

// 북극곰이 나오면 트리·진열대가 반짝인다(keyframes 는 xmas.css)
export const FLASH = 'animate-[x26-flash_0.25s_steps(2)_6]';
