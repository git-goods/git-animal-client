'use client';

import type { ReactNode } from 'react';
import { useEffect, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { cn } from '@gitanimals/ui-tailwind';

import { addNumberComma } from '@/utils/number';

import { asciiBox } from '../../../landing/(christmas-ascii)/layout';

import { type Brush, loadPet } from './brush';
import { getStreakIndex, getStreakMonths, KIND_PET, type Recap, type SceneId } from './data';
import { Art, C, clamp01, easeOut, Frame, Gauge, padCells, shortName, TEXT_BTN, typed, useHotkey } from './parts';

export type SceneProps = {
  /** 이 장면이 시작된 뒤 흐른 시간(ms). 멈추면 같이 멈춘다. */
  t: number;
  data: Recap;
  /** '03/11' */
  page: string;
  /** 맞히기에서 보기를 고른 시각(t 기준). 고르기 전엔 null */
  answeredAt: number | null;
  /** 맞히기에서 보기를 골랐다 */
  onAnswer: () => void;
  /** 공유 카드 아래 버튼들 */
  actions: ReactNode;
};

const utc = (y: number, m: number, d: number) => new Date(Date.UTC(y, m - 1, d));

function useDateLabel() {
  const locale = useLocale();
  return (date: Date, options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale, { timeZone: 'UTC', ...options }).format(date);
}

function Boot({ t, data, page }: SceneProps) {
  const msg = useTranslations('Recap');
  const cmd = `gitanimals recap ${data.year}`;
  const a = t - typed(cmd);
  const p = clamp01((a - 700) / 1500);
  return (
    <Frame
      t={t}
      cmd={cmd}
      user={data.username}
      page={page}
      draw={(g) => {
        g.snow(34, 112);
        if (a > 2300) {
          g.number(String(data.year), 47, 2.5, '#fcfd9c');
          g.house(113, 1.55, clamp01((a - 2300) / 900));
          if (a > 3000) {
            g.pet('PENGUIN', 10, 114, 14, 15);
            g.pet('LITTLE_CHICK', 63, 114, 12, 10, { flip: true });
          }
        }
        g.text('~^~"~^~~"^~~^"~~^~"~^~~"^~~"~^~~^"', 0, 116.4, 4.2, '#d5e6f5');
        g.text('.  ·    .    ·   .     ·   .    ·', 0, 121, 4.2, '#5d6b7d');
      }}
    >
      <pre>
        connecting to github... <span className={C.grn}>ok</span>
      </pre>
      {a > 350 && (
        <pre>
          {`counting ${data.dayCount} days`.padEnd(23, '.')} <span className={C.grn}>ok</span>
        </pre>
      )}
      {a > 700 && (
        <pre>
          <Gauge value={p} /> {Math.round(p * 100)}% waking pets
        </pre>
      )}
      {a > 2300 && <pre className={C.head}>{msg('boot', { username: shortName(data.username) })}</pre>}
    </Frame>
  );
}

const CROWD = [
  { type: 'CAT', x: 12, w: 22, h: 22 },
  { type: 'PENGUIN', x: 33, w: 16, h: 23 },
  { type: 'RABBIT', x: 50, w: 17, h: 15 },
  { type: 'GOOSE', x: 64, w: 14, h: 12 },
];

function Guess({ t, data, page, answeredAt, onAnswer }: SceneProps) {
  const msg = useTranslations('Recap');
  const cmd = './guess.sh';
  const [pick, setPick] = useState<number | null>(null);
  const ready = t > typed(cmd);

  const choose = (value: number) => {
    setPick(value);
    onAnswer();
  };
  useHotkey((e) => {
    if (!ready || pick !== null) return;
    const value = data.guesses[Number(e.key) - 1];
    if (value !== undefined) choose(value);
  });

  const p = answeredAt === null ? 0 : clamp01((t - answeredAt) / 900);
  const won = pick === data.total;

  return (
    <Frame
      t={t}
      cmd={cmd}
      user={data.username}
      page={page}
      draw={(g, s) => {
        if (pick !== null)
          g.number(addNumberComma(Math.round(data.total * easeOut(p))), 48, 2.3, won ? '#7dff9b' : '#fcfd9c');
        CROWD.forEach(({ type, x, w, h }, i) => {
          const hop =
            pick !== null ? Math.max(0, Math.sin(s * 9 + i)) * 5 : Math.max(0, Math.sin(s * 1.4 + i * 2) - 0.9) * 20;
          g.pet(type, x, 118 - hop, w, h);
        });
        g.text('"\'^"\'"^\'"^"\'"^\'"\'^"\'"^\'"^"\'"^\'"', 0, 121, 4.2, '#2f8f4b');
      }}
    >
      <pre className={C.head}>{msg('guess.question')}</pre>
      {pick === null && (
        <div className="mt-[0.7em] grid justify-items-start gap-[0.35em]">
          {data.guesses.map((value, i) => (
            <button
              key={value}
              type="button"
              className={TEXT_BTN}
              aria-label={msg('guess.option', { count: addNumberComma(value) })}
              onClick={() => choose(value)}
            >
              {asciiBox(`[${i + 1}]  ${msg('guess.option', { count: addNumberComma(value).padStart(7) })}`)}
            </button>
          ))}
        </div>
      )}
      {pick !== null && (
        <pre className={won ? C.grn : C.red}>
          {won
            ? `✔ exit 0: ${msg('guess.right')}`
            : `✘ exit 1: ${msg(pick < data.total ? 'guess.low' : 'guess.high', { count: addNumberComma(pick) })}`}
        </pre>
      )}
      {p >= 1 && <pre className={C.dim}>avg {data.perDay.toFixed(1)} contributions / day</pre>}
    </Frame>
  );
}

function Diff({ t, data, page }: SceneProps) {
  const msg = useTranslations('Recap');
  const cmd = `git diff ${data.year - 1} ${data.year}`;
  const p = clamp01((t - typed(cmd) - 400) / 2200);
  const e = easeOut(p);
  const more = data.total - data.lastYear;
  return (
    <Frame
      t={t}
      cmd={cmd}
      user={data.username}
      page={page}
      draw={(g) => {
        if (t < typed(cmd)) return;
        const max = Math.max(data.total, data.lastYear);
        const column = (value: number, x: number, ch: string, color: string, type: string) => {
          const rows = Math.round((value / max) * 17 * e);
          for (let r = 0; r < rows; r++) g.text(ch.repeat(12), x, 122 - r * 3.1, 4, color);
          g.pet(type, x + 12, 122 - rows * 3.1 - 1, 18, 21);
        };
        column(data.lastYear, 7, '-', '#ff6b6b', 'PENGUIN');
        column(data.total, 41, '+', '#7dff9b', 'QUOKKA');
      }}
    >
      <pre className={C.dim}>
        @@ -{addNumberComma(data.lastYear)} +{addNumberComma(data.total)} @@
      </pre>
      <pre className={C.red}>
        - {data.year - 1} {addNumberComma(Math.round(data.lastYear * e)).padStart(7)} contributions
      </pre>
      <pre className={C.grn}>
        + {data.year} {addNumberComma(Math.round(data.total * e)).padStart(7)} contributions
      </pre>
      {p >= 1 && (
        <pre className={C.head}>
          {msg(more > 0 ? 'diff.more' : more < 0 ? 'diff.less' : 'diff.same', {
            count: addNumberComma(Math.abs(more)),
          })}
        </pre>
      )}
    </Frame>
  );
}

const HILL_COLS = 36;

function Year({ t, data, page }: SceneProps) {
  const msg = useTranslations('Recap');
  const label = useDateLabel();
  const cmd = 'git log --graph';
  const p = clamp01((t - typed(cmd) - 300) / 5200);
  const done = p >= 1;
  const at = p * 12;
  const month = Math.min(11, Math.floor(at));
  const best = data.bestMonth;
  const sum = done
    ? data.total
    : Math.round(data.months.slice(0, month).reduce((a, b) => a + b, 0) + data.months[month] * (at - month));
  const tops = Array.from({ length: HILL_COLS }, (_, i) => {
    const m = clamp01((i - 1) / 33) * 11;
    const from = Math.floor(m);
    const value = data.months[from] * (1 - (m - from)) + (data.months[from + 1] ?? data.months[from]) * (m - from);
    return Math.round((value / data.months[best]) * 15) + 3;
  });
  const shownMonth = done ? best : month;
  return (
    <Frame
      t={t}
      cmd={cmd}
      user={data.username}
      page={page}
      draw={(g) => {
        if (t < typed(cmd)) return;
        g.number(`+${addNumberComma(sum)}`, 35, 2, '#fcfd9c');
        const x = p * (HILL_COLS - 1);
        tops.forEach((top, i) => {
          for (let r = 0; r < top; r++) {
            const tip = r === top - 1;
            const color = i > x ? '#333338' : tip ? '#7dff9b' : r > top - 4 ? '#3fae5e' : '#23683a';
            g.text(tip ? '^' : '.:;+'[(i * 5 + r * 3) % 4], i * 2, 121 - r * 2.9, 3.8, color);
          }
        });
        const col = Math.round(x);
        const bob = done ? 0 : Math.abs(Math.sin(p * 120)) * 0.8;
        g.pet('CAPYBARA', Math.max(9, Math.min(63, col * 2)), 121 - tops[col] * 2.9 + 1.4 - bob, 18, 16);
        if (done) {
          const fx = best * 6 + 4;
          const fy = 121 - tops[best * 3 + 1] * 2.9;
          g.text('|', fx, fy, 4, '#fff');
          g.text('|', fx, fy - 3, 4, '#fff');
          g.text(best === 0 ? '##>' : '<##', best === 0 ? fx + 2 : fx - 6, fy - 5, 4, '#ff6b6b');
        }
        g.text(label(utc(data.year, shownMonth + 1, 1), { month: 'short' }), 4, 126.4, 3.6, '#fff');
        g.text(`${addNumberComma(data.months[shownMonth])} contributions`.padStart(20), 34, 126.4, 3.6, '#8b8b90');
      }}
    >
      <pre className={C.head}>
        {done
          ? msg('year.best', { month: label(utc(data.year, best + 1, 1), { month: 'long' }) })
          : msg('year.progress')}
      </pre>
    </Frame>
  );
}

const BLOCK_COLORS = ['#2f8f4b', '#3fae5e', '#7dff9b', '#23683a'];
const MAX_BLOCKS = 40;

function Busiest({ t, data, page }: SceneProps) {
  const msg = useTranslations('Recap');
  const label = useDateLabel();
  const { date, count } = data.busiest!;
  const cmd = `git log --date=${date.m}-${date.d}`;
  const a = t - typed(cmd) - 300;
  const blocks = Math.min(count, MAX_BLOCKS);
  const fallen = Math.max(0, Math.min(blocks, Math.floor(a / 110)));
  const shown = Math.round((fallen / blocks) * count);
  const rows = Math.ceil(blocks / 8);
  return (
    <Frame
      t={t}
      cmd={cmd}
      user={data.username}
      page={page}
      draw={(g) => {
        if (a < 0) return;
        g.number(addNumberComma(shown), 42, 2.6, '#fcfd9c');
        for (let i = 0; i < blocks; i++) {
          const q = (a - i * 110) / 420;
          if (q < 0) break;
          const y = 118 - Math.floor(i / 8) * 5.6 - Math.max(0, 1 - q) ** 2 * 110;
          g.text('[+]', 6 + (i % 8) * 7.6, y, 5, BLOCK_COLORS[(i * 7 + (i >> 2)) % 4]);
        }
        if (fallen >= blocks) {
          const q = clamp01((a - blocks * 110 - 200) / 400);
          g.pet('SLIME_RED', 36, 118 - rows * 5.6 + 1 - (1 - q) ** 2 * 90, 18, 14);
        }
        g.text('='.repeat(40), 0, 123, 4, '#55555c');
      }}
    >
      <pre className={C.head}>
        {msg('busiest', {
          date: label(utc(date.y, date.m, date.d), { month: 'long', day: 'numeric', weekday: 'long' }),
        })}
      </pre>
      <pre className={C.dim}>
        {addNumberComma(shown)}/{addNumberComma(count)} contributions
      </pre>
    </Frame>
  );
}

function Calendar({ year, month, isOn }: { year: number; month: number; isOn: (day: number) => boolean }) {
  const label = useDateLabel();
  const blanks = utc(year, month, 1).getUTCDay();
  const last = utc(year, month + 1, 0).getUTCDate();
  // 2026-02-01 은 일요일이라 그 주를 요일 머리글로 쓴다
  const weekdays = Array.from({ length: 7 }, (_, i) =>
    padCells(label(utc(2026, 2, 1 + i), { weekday: 'short' }).slice(0, 2), 2),
  );
  return (
    <pre className="!whitespace-pre leading-[1.5]">
      <span className="text-[#8fd8ff]">
        {padCells(`     ${label(utc(year, month, 1), { month: 'short' })} ${year}`, 20)}
      </span>
      {'\n'}
      <span className={C.dim}>{weekdays.join(' ')}</span>
      {Array.from({ length: 42 }, (_, i) => {
        const day = i - blanks + 1;
        const valid = day >= 1 && day <= last;
        return (
          <span key={i}>
            {i % 7 === 0 ? '\n' : ' '}
            <span className={valid && isOn(day) ? 'bg-[#7dff9b] font-bold text-black' : undefined}>
              {valid ? String(day).padStart(2) : '  '}
            </span>
          </span>
        );
      })}
    </pre>
  );
}

function Streak({ t, data, page }: SceneProps) {
  const msg = useTranslations('Recap');
  const label = useDateLabel();
  const streak = data.streak!;
  const months = getStreakMonths(streak);
  const cmd = `cal ${months.join(' ')} ${data.year}`;
  // 길어도 4.4초 안에 다 센다
  const progress = clamp01((t - typed(cmd) - 500) / Math.min(streak.days * 190, 4400));
  const counted = Math.floor(progress * streak.days);
  return (
    <Frame
      t={t}
      cmd={cmd}
      user={data.username}
      page={page}
      draw={(g) => {
        if (t < typed(cmd) + 500) return;
        g.number(String(counted), 73, 2.4, '#7dff9b');
        const steps = Math.min(streak.days, 23);
        const hop = progress < 1 ? Math.abs(Math.sin(progress * steps * Math.PI)) * 7 : 0;
        g.pet('RABBIT', 11 + progress * 50, 121 - hop, 21, 18);
        g.text('_'.repeat(36), 0, 121, 4, '#3b3b42');
        for (let i = 0; i < Math.floor(progress * steps); i++) g.text('x', 1 + i * 3.05, 126, 4, '#3fae5e');
      }}
    >
      <div className="mb-[0.3em] mt-[0.6em] flex gap-[1.2em]">
        {months.map((m) => (
          <Calendar
            key={m}
            year={data.year}
            month={m}
            isOn={(d) => {
              const index = getStreakIndex(streak, m, d);
              return index >= 0 && index < counted;
            }}
          />
        ))}
      </div>
      <pre className={C.head}>
        {progress < 1
          ? msg('streak.progress')
          : msg('streak.done', {
              from: label(utc(streak.from.y, streak.from.m, streak.from.d), { month: 'long', day: 'numeric' }),
              days: streak.days,
            })}
      </pre>
    </Frame>
  );
}

const MAX_LISTED = 18;

function NewPets({ t, data, page }: SceneProps) {
  const msg = useTranslations('Recap');
  const cmd = 'ls pets --new';
  const a = t - typed(cmd) - 200;
  const listed = data.newTypes.slice(0, MAX_LISTED);
  const rest = data.newTypes.length - listed.length;
  const shown = Math.max(1, Math.min(listed.length, Math.floor(a / 230) + 1));
  const done = shown === listed.length;
  return (
    <Frame
      t={t}
      cmd={cmd}
      user={data.username}
      page={page}
      draw={(g) => {
        if (a < 0) return;
        g.pet(listed[shown - 1].type, 36, 121, 54, 38);
        g.text(`+${'-'.repeat(33)}+`, 1, 125, 4, '#55555c');
        g.text(`+${'-'.repeat(33)}+`, 1, 78, 4, '#55555c');
      }}
    >
      <pre className={C.head}>
        {msg('new-pets', {
          count: done ? data.newPetCount : listed.slice(0, shown).reduce((sum, p) => sum + p.count, 0),
        })}
      </pre>
      <div className="mt-[0.4em] columns-2 gap-[1em]">
        {listed.map(({ type, count }, i) => (
          <pre
            key={type}
            className={cn(
              '!overflow-hidden text-ellipsis !whitespace-pre',
              i === shown - 1 && C.canary,
              i >= shown && 'invisible',
            )}
          >
            {i === shown - 1 ? '> ' : '  '}
            {type.toLowerCase()}
            {count > 1 && ` x${count}`}
          </pre>
        ))}
      </div>
      {done && rest > 0 && <pre className={C.dim}>{`  ... ${rest} more types`}</pre>}
    </Frame>
  );
}

function Rarest({ t, data, page }: SceneProps) {
  const msg = useTranslations('Recap');
  const label = useDateLabel();
  const pet = data.rarest!;
  const cmd = './rarest.sh';
  const a = t - typed(cmd);
  const hit = a > 2000;
  const rolling = data.newTypes[Math.max(0, Math.floor(a / 90)) % data.newTypes.length]?.type ?? pet.type;
  const legendary = pet.tier === 'EX' || pet.tier === 'S+';

  // 굴러가는 동안 그림이 비지 않게 미리 받는다
  useEffect(() => {
    data.newTypes.slice(0, MAX_LISTED).forEach(({ type }) => loadPet(type));
    loadPet(pet.type);
  }, [data.newTypes, pet.type]);

  return (
    <Frame
      t={t}
      cmd={cmd}
      user={data.username}
      page={page}
      draw={(g, s) => {
        if (a < 0) return;
        if (!hit) {
          g.pet(rolling, 36, 100, 50, 44, { silhouette: true });
          return;
        }
        const q = (a - 2000) / 1000;
        for (let i = 0; q < 1.6 && i < 40; i++) {
          const angle = i * 2.4;
          const radius = Math.min(60, q * 60) * (0.4 + (i % 7) / 9);
          g.text(
            '*+.x'[i % 4],
            36 + Math.cos(angle) * radius,
            78 + Math.sin(angle) * radius,
            4,
            ['#fcfd9c', '#ff8fb1', '#8fd8ff'][i % 3],
          );
        }
        g.pet(pet.type, 36, 104 - Math.abs(Math.sin(s * 2)) * 2, 60, 46, { show: clamp01((a - 2000) / 600) });
        g.text(`+${'='.repeat(33)}+`, 1, 50, 4, '#fcfd9c');
        g.text(`+${'='.repeat(33)}+`, 1, 110, 4, '#fcfd9c');
      }}
    >
      {!hit && (
        <pre>
          rolling: <span className={C.canary}>{rolling}</span>
        </pre>
      )}
      {hit && (
        <>
          <pre className={C.canary}>{legendary ? '!!! LEGENDARY ★ !!!' : '!!! NEW BEST DROP !!!'}</pre>
          <pre className={C.head}>
            {msg('rarest.title')}
            {'\n'}
            {pet.name}
          </pre>
          <pre className="absolute left-0 top-[calc(100cqw/72*106)]">
            tier <span className={C.canary}>{pet.tier}</span>
            {'  '}drop <span className={C.canary}>{pet.limited ? msg('rarest.limited') : pet.dropRate}</span>
            {'\n'}
            <span className={C.dim}>
              joined {label(utc(pet.joined.y, pet.joined.m, pet.joined.d), { month: 'short', day: 'numeric' })}
            </span>
          </pre>
        </>
      )}
    </Frame>
  );
}

// 1·2·3등 자리: [가운데 x, 계단 수, 색, 등장 시각]
const PODIUM: [number, number, string, number][] = [
  [36, 13, '#b8a93a', 1800],
  [12.2, 9, '#5d6b7d', 1000],
  [59.8, 6, '#8a5a3c', 300],
];

function TopPet({ t, data, page }: SceneProps) {
  const msg = useTranslations('Recap');
  const cmd = 'top -o level';
  const a = t - typed(cmd) - 200;
  const draw = (g: Brush) =>
    [2, 1, 0].forEach((i) => {
      const pet = data.top[i];
      const [x, steps, color, at] = PODIUM[i];
      const q = clamp01((a - at) / 500);
      if (!pet || q <= 0) return;
      const rows = Math.round(steps * q);
      for (let r = 0; r < rows; r++) g.text((r === rows - 1 ? '=' : '#').repeat(11), x - 10.7, 124 - r * 3, 3.9, color);
      g.text(String(i + 1), x - 1.5, 124 - rows * 1.5, 6, '#fff');
      g.pet(pet.type, x, 124 - rows * 3 - 1.4, 21, 21);
    });
  return (
    <Frame t={t} cmd={cmd} user={data.username} page={page} draw={draw}>
      <pre className={C.dim}>RANK PET LEVEL</pre>
      {data.top.map(({ type, level }, i) => (
        <pre key={i} className={cn('!whitespace-pre', i === 0 && C.canary, a <= PODIUM[i][3] && 'invisible')}>
          {`   ${i + 1}  ${type.toLowerCase().slice(0, 13).padEnd(13)} ${String(level).padStart(5)} `}
          {'█'.repeat(Math.round((level / Math.max(1, data.top[0].level)) * 11))}
        </pre>
      ))}
      <pre className={C.head}>{a > 2300 ? `${msg('top.title')}\n${data.top[0].name}` : msg('top.progress')}</pre>
    </Frame>
  );
}

function Whoami({ t, data, page }: SceneProps) {
  const msg = useTranslations('Recap');
  const label = useDateLabel();
  const cmd = 'whoami';
  const a = t - typed(cmd);
  const p = clamp01((a - 900) / 1300);
  const { active, weekday, topDay } = data.rates;
  const dayIndex = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'].indexOf(
    topDay?.dayOfWeek ?? '',
  );
  const bars: [string, number][] = [
    [msg('whoami.active'), active],
    [msg('whoami.weekday'), weekday],
  ];
  if (topDay && dayIndex >= 0) bars.push([label(utc(2026, 2, 1 + dayIndex), { weekday: 'long' }), topDay.rate]);
  return (
    <Frame
      t={t}
      cmd={cmd}
      user={data.username}
      page={page}
      draw={(g) => g.pet(KIND_PET[data.kind], 36, 84, 54, 46, { show: clamp01(a / 700) })}
    >
      <pre className={cn(C.head, C.canary)}>{msg(`kind.${data.kind}.name`)}</pre>
      <pre>{msg(`kind.${data.kind}.description`)}</pre>
      <pre className="absolute left-0 top-[calc(100cqw/72*88)]">
        {bars.map(([name, value]) => (
          <span key={name}>
            {padCells(name, 13)}
            <Gauge value={(value / 100) * p} /> {String(Math.round(value * p)).padStart(3)}%{'\n\n'}
          </span>
        ))}
      </pre>
    </Frame>
  );
}

const LAWN_COLORS = ['#2c2c31', '#23683a', '#3fae5e', '#7dff9b', '#fcfd9c'];

/** 공유 카드 등장이 다 끝나 그림이 더 바뀌지 않는 시각(잔디 366칸 × 4ms + 900ms 이후) */
export const SHARE_CARD_SETTLED_MS = 2400;

function ShareCard({ t, data, actions }: SceneProps) {
  const msg = useTranslations('Recap');
  const more = data.total - data.lastYear;
  const rows: [string, string][] = [
    [
      'contrib',
      `${addNumberComma(data.total)}  (${more >= 0 ? '+' : '-'}${addNumberComma(Math.abs(more))} vs ${data.year - 1})`,
    ],
    ['streak', `${data.streak?.days ?? 0} days`],
    ['pets', `+${data.newPetCount} new`],
  ];
  if (data.top[0]) rows.push(['top', `${data.top[0].name} Lv.${data.top[0].level}`]);
  if (data.rarest) rows.push(['rarest', `${data.rarest.name} ${data.rarest.tier}`]);
  const active = data.total > 0;
  const sidekicks = Array.from(new Set([data.top[0], data.rarest].flatMap((pet) => (pet ? [pet.type] : []))));
  return (
    <>
      <div className="absolute inset-x-[4%] top-[4.5%] h-[84%] border border-solid border-[#4a4a50]">
        <div className="flex items-center gap-[0.4em] border-b border-solid border-[#333] bg-[#1b1b1f] px-[0.7em] py-[0.4em] text-[0.82em] text-[#b5b5ba]">
          {['bg-[#ff5f57]', 'bg-[#febc2e]', 'bg-[#28c840]'].map((color) => (
            <i key={color} className={cn('size-[0.7em] shrink-0 rounded-full', color)} />
          ))}
          <span className="mx-auto truncate pr-[2em]">{data.username}@gitanimals: neofetch</span>
        </div>
      </div>
      <Art
        t={t}
        draw={(g) => {
          g.pet(active ? KIND_PET[data.kind] : 'LITTLE_CHICK', 23, 45, 34, 30, { show: clamp01(t / 700) });
          sidekicks.forEach((type, i) =>
            g.pet(type, 56, 45.6 - i * 16.5, 22, 14, { show: clamp01((t - 300 - i * 200) / 600) }),
          );
          const planted = Math.floor(Math.max(0, t - 900) / 4);
          let i = 0;
          data.lawn.forEach((days, m) => {
            g.text(String(m + 1).padStart(2), 6, 82.8 + m * 2.35, 2.2, '#8b8b90', 400);
            days.forEach((level, d) => {
              if (i++ < planted) g.text('.+*##'[level], 9.6 + d * 1.83, 82.8 + m * 2.35, 2.9, LAWN_COLORS[level]);
            });
          });
        }}
      />
      <p className={cn(C.canary, 'absolute left-[8.6%] top-[37.5%] text-[1.3em] font-bold')}>
        {active ? msg(`kind.${data.kind}.name`) : msg('empty')}
      </p>
      <dl className="absolute inset-x-[8.6%] top-[43.5%] leading-[1.42]">
        {rows.map(([key, value], i) => (
          <div key={key} className={cn('flex gap-[0.6em]', t <= 500 + i * 130 && 'invisible')}>
            <dt className={cn(C.grn, 'w-[4.6em] shrink-0')}>{key}</dt>
            <dd className="truncate">{value}</dd>
          </div>
        ))}
      </dl>
      <p className={cn(C.dim, 'absolute inset-x-[8.6%] top-[85.6%] flex justify-between text-[0.86em]')}>
        <span>gitanimals.org</span>
        <span>{data.year}</span>
      </p>
      <div className="absolute inset-x-[4.5%] top-[90%]">{actions}</div>
    </>
  );
}

export const SCENES: Record<SceneId, { Scene: (props: SceneProps) => ReactNode; ms: number }> = {
  boot: { Scene: Boot, ms: 6500 },
  guess: { Scene: Guess, ms: 4000 }, // 고른 뒤 머무는 시간
  diff: { Scene: Diff, ms: 6500 },
  year: { Scene: Year, ms: 8500 },
  busiest: { Scene: Busiest, ms: 8000 },
  streak: { Scene: Streak, ms: 8000 },
  new_pets: { Scene: NewPets, ms: 7500 },
  rarest: { Scene: Rarest, ms: 7500 },
  top_pet: { Scene: TopPet, ms: 7000 },
  whoami: { Scene: Whoami, ms: 7000 },
  share_card: { Scene: ShareCard, ms: Infinity }, // 마지막 장면은 버튼을 누를 때까지 머문다
};
