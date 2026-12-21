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
        { text: `error: already drawn (${drawnPets.join(', ')})`, tone: 'red' },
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
