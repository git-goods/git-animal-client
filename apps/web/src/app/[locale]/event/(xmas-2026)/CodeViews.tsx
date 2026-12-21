import { C } from './styles';

const CODE = 'flex min-h-0 flex-1 overflow-hidden pt-[0.2em]';
const LN = 'select-none pl-[0.8em] pr-[1em] text-right text-[#555]';

// 목업 README.md · draw.sh 코드 화면 그대로
const lineNumbers = (n: number) => Array.from({ length: n }, (_, i) => i + 1).join('\n');

export function ReadmeView() {
  return (
    <div className={CODE}>
      <pre className={LN}>{lineNumbers(16)}</pre>
      <pre>
        <span className={C.h1}># gitanimals · xmas-2026</span>
        {'\n\npixel pets that live in your '}
        <span className={C.p}>GitHub README</span>
        {'.\nthey grow as you commit.\n'}
        <span className={C.canary}>5 christmas pets</span>
        {' — free draw, once per account.\n\n'}
        <span className={C.h1}>## drop rates</span>
        {'\n| pet                 | rate |\n| ------------------- | ---- |\n| GINGERBREAD         | '}
        <span className={C.n}>50%</span> <span className={C.grn}>██████████</span>
        {'\n| GINGERBREAD_SMILE   | '}
        <span className={C.n}>30%</span> <span className={C.grn}>██████</span>
        {'\n| GINGERBREAD_DOT     | '}
        <span className={C.n}>15%</span> <span className={C.grn}>███</span>
        {'\n| GINGERBREAD_ICING   | '}
        <span className={C.n}> 4%</span> <span className={C.grn}>█</span>
        {'\n| '}
        <span className={C.canary}>POLAR_BEAR ★</span>
        {'        | '}
        <span className={C.canary}> 1%</span> <span className={C.canary}>▏</span>
        {'\n\n'}
        <span className={C.c}>{'<!-- ★ star gitanimals → +1 bonus draw -->'}</span>
      </pre>
    </div>
  );
}

export function DrawShView() {
  return (
    <div className={CODE}>
      <pre className={LN}>{lineNumbers(15)}</pre>
      <pre>
        <span className={C.c}>#!/usr/bin/env bash</span>
        {'\n'}
        <span className={C.c}># xmas-2026 · one free christmas pet per GitHub account</span>
        {'\n'}
        <span className={C.k}>set</span>
        {' -euo pipefail\n\n'}
        <span className={C.p}>EVENT</span>=<span className={C.s}>&quot;XMAS_2026&quot;</span>
        {'\n'}
        <span className={C.p}>ENDS</span>=<span className={C.s}>&quot;2026-12-31&quot;</span>
        {'\n\n'}
        <span className={C.f}>gitanimals</span>
        {' login --github          '}
        <span className={C.c}># 1. sign in</span>
        {'\n'}
        <span className={C.f}>gitanimals</span>
        {' coupon use '}
        <span className={C.s}>&quot;$EVENT&quot;</span>
        {'       '}
        <span className={C.c}># 2. draw by drop rate</span>
        {'\n\n'}
        <span className={C.k}>if</span>
        {' starred '}
        <span className={C.s}>&quot;git-goods/gitanimals&quot;</span>; <span className={C.k}>then</span>
        {'\n  '}
        <span className={C.f}>gitanimals</span>
        {' coupon use '}
        <span className={C.s}>&quot;{'${EVENT}'}_STAR_BONUS&quot;</span>
        {'  '}
        <span className={C.c}># ★ +1</span>
        {'\n'}
        <span className={C.k}>fi</span>
        {'\n\n'}
        <span className={C.f}>echo</span>{' '}
        <span className={C.s}>&quot;your pet is waiting at gitanimals.org/mypage&quot;</span>
      </pre>
    </div>
  );
}
