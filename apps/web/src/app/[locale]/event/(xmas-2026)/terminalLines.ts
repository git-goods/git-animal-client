import type { DrawPhase } from './event';
import { XMAS_2026, XMAS_PETS } from './event';

export type Tone = 'dim' | 'red' | 'grn' | 'canary' | 'plain';
export type Line = { text: string; tone: Tone };

export function phaseLines(phase: DrawPhase, drawnPets: string[] = []): Line[] {
  switch (phase) {
    case 'guest':
      return [{ text: 'error: login required', tone: 'red' }];
    case 'ready':
      return [
        { text: '✔ signed in with github', tone: 'grn' },
        { text: '1 free christmas pet is waiting for you.', tone: 'plain' },
      ];
    case 'bonus':
      return [
        { text: `✔ already drawn (${drawnPets.join(', ')})`, tone: 'grn' },
        { text: '★ star git-goods/gitanimals → +1 bonus draw', tone: 'canary' },
      ];
    case 'done':
      return [
        { text: `✔ all draws used. you got ${drawnPets.length} christmas pets`, tone: 'grn' },
        ...drawnPets.map(
          (pet): Line => ({
            text: `  · ${pet}${pet === 'POLAR_BEAR' ? ' ★' : ''}`,
            tone: pet === 'POLAR_BEAR' ? 'canary' : 'plain',
          }),
        ),
        { text: 'your pets are waiting at gitanimals.org/mypage', tone: 'dim' },
      ];
    case 'ended':
      return [
        { text: `error: event ${XMAS_2026.code} has ended.`, tone: 'red' },
        { text: 'thanks for playing. see you next christmas.', tone: 'dim' },
      ];
  }
}

export function drawCode(phase: DrawPhase): string | null {
  if (phase === 'ready') return XMAS_2026.code;
  if (phase === 'bonus') return XMAS_2026.bonusCode;
  return null;
}

export function resultLabel(pet: string): string {
  const info = XMAS_PETS.find((p) => p.type === pet);
  if (!info) return '';
  return `${info.rarity === 'legendary' ? 'legendary ★' : info.rarity} · ${info.rate}%`;
}

export function ctaLabel(phase: DrawPhase, starred: boolean): string | null {
  if (phase === 'guest') return 'LOGIN WITH GITHUB TO DRAW';
  if (phase === 'ready') return 'DRAW MY CHRISTMAS PET';
  if (phase === 'bonus') return starred ? 'DRAW BONUS PET' : 'STAR GITANIMALS & DRAW AGAIN';
  return null;
}

export type TerminalState = DrawPhase | 'loading' | 'error';

// 조회가 끝나기 전·실패했을 때 phase 를 그대로 믿으면 이미 뽑은 사람에게도 뽑기 버튼이 보인다
export function terminalState(input: {
  phase: DrawPhase;
  sessionLoading: boolean;
  couponsLoading: boolean;
  couponsError: boolean;
  starLoading: boolean;
}): TerminalState {
  const { phase } = input;
  if (phase === 'ended' || phase === 'guest') return input.sessionLoading ? 'loading' : phase;
  if (input.sessionLoading || input.couponsLoading) return 'loading';
  if (input.couponsError) return 'error';
  if (phase === 'bonus' && input.starLoading) return 'loading';
  return phase;
}

// 무료 뽑기를 다 쓴 뒤의 포인트 뽑기(POST /gotchas?type=XMAS_2026). 가격은 서버 GotchaType.XMAS_2026 과 같다.
export const POINT_PRICE = 2000;
export function pointsOffer(points: number | undefined): { canDraw: boolean; text: string } | null {
  if (points === undefined) return null;
  const fmt = (n: number) => `${n.toLocaleString('en-US')}P`;
  return points >= POINT_PRICE
    ? { canDraw: true, text: `$ ./draw.sh --points   # ${fmt(POINT_PRICE)} · you have ${fmt(points)}` }
    : { canDraw: false, text: `need ${fmt(POINT_PRICE)} to draw again · you have ${fmt(points)}` };
}

// 터미널 입력칸 명령. 뽑기·지우기는 화면이 처리하고(action), 나머지는 출력 줄을 돌려준다.
export type CommandResult = { action: 'draw' | 'points' | 'clear' } | { lines: Line[] };

const plain = (...texts: string[]): CommandResult => ({ lines: texts.map((text): Line => ({ text, tone: 'plain' })) });

// ponytail: 명령 몇 개만 switch 로. 인자 파싱·파이프는 없다
export function runCommand(input: string, ctx: { username: string | null }): CommandResult {
  const cmd = input.trim().replace(/\s+/g, ' ');
  switch (cmd) {
    case '':
      return { lines: [] };
    case './draw.sh':
    case 'draw':
      return { action: 'draw' };
    case './draw.sh --points':
      return { action: 'points' };
    case 'clear':
      return { action: 'clear' };
    case 'help':
      return plain(
        'commands:',
        '  ./draw.sh     draw a christmas pet',
        '  ./draw.sh --points   draw again with 2,000P',
        '  ls · whoami · clear · help',
      );
    case 'ls':
      return plain('README.md  draw.sh  pets/  tree.ascii');
    case 'ls pets':
    case 'ls pets/':
      return plain(XMAS_PETS.map((p) => `${p.type.toLowerCase()}.svg`).join('  '));
    case 'whoami':
      return plain(ctx.username ?? 'guest');
    case 'git commit':
      return { lines: [{ text: '[main 1225] +1 grass. your pet grew a little.', tone: 'grn' }] };
    case 'sudo ./draw.sh':
      return { lines: [{ text: 'nice try. santa is watching. 🎅', tone: 'canary' }] };
    case 'ho ho ho':
      return { lines: [{ text: '🎄 merry christmas!', tone: 'canary' }] };
    default:
      return { lines: [{ text: `zsh: command not found: ${cmd.split(' ')[0]}`, tone: 'plain' }] };
  }
}
