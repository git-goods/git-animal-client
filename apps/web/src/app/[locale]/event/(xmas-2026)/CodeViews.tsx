// 목업 README.md · draw.sh 코드 화면 그대로
const lineNumbers = (n: number) => Array.from({ length: n }, (_, i) => i + 1).join('\n');

export function ReadmeView() {
  return (
    <div className="x26-code">
      <pre className="ln">{lineNumbers(16)}</pre>
      <pre>
        <span className="h1"># gitanimals · xmas-2026</span>
        {'\n\npixel pets that live in your '}
        <span className="p">GitHub README</span>
        {'.\nthey grow as you commit.\n'}
        <span className="canary">5 christmas pets</span>
        {' — free draw, once per account.\n\n'}
        <span className="h1">## drop rates</span>
        {'\n| pet                 | rate |\n| ------------------- | ---- |\n| GINGERBREAD         | '}
        <span className="n">50%</span> <span className="grn">██████████</span>
        {'\n| GINGERBREAD_SMILE   | '}
        <span className="n">30%</span> <span className="grn">██████</span>
        {'\n| GINGERBREAD_DOT     | '}
        <span className="n">15%</span> <span className="grn">███</span>
        {'\n| GINGERBREAD_ICING   | '}
        <span className="n"> 4%</span> <span className="grn">█</span>
        {'\n| '}
        <span className="canary">POLAR_BEAR ★</span>
        {'        | '}
        <span className="canary"> 1%</span> <span className="canary">▏</span>
        {'\n\n'}
        <span className="c">{'<!-- ★ star gitanimals → +1 bonus draw -->'}</span>
      </pre>
    </div>
  );
}

export function DrawShView() {
  return (
    <div className="x26-code">
      <pre className="ln">{lineNumbers(15)}</pre>
      <pre>
        <span className="c">#!/usr/bin/env bash</span>
        {'\n'}
        <span className="c"># xmas-2026 · one free christmas pet per GitHub account</span>
        {'\n'}
        <span className="k">set</span>
        {' -euo pipefail\n\n'}
        <span className="p">EVENT</span>=<span className="s">&quot;XMAS_2026&quot;</span>
        {'\n'}
        <span className="p">ENDS</span>=<span className="s">&quot;2026-12-31&quot;</span>
        {'\n\n'}
        <span className="f">gitanimals</span>
        {' login --github          '}
        <span className="c"># 1. sign in</span>
        {'\n'}
        <span className="f">gitanimals</span>
        {' coupon use '}
        <span className="s">&quot;$EVENT&quot;</span>
        {'       '}
        <span className="c"># 2. draw by drop rate</span>
        {'\n\n'}
        <span className="k">if</span>
        {' starred '}
        <span className="s">&quot;git-goods/gitanimals&quot;</span>; <span className="k">then</span>
        {'\n  '}
        <span className="f">gitanimals</span>
        {' coupon use '}
        <span className="s">&quot;{'${EVENT}'}_STAR_BONUS&quot;</span>
        {'  '}
        <span className="c"># ★ +1</span>
        {'\n'}
        <span className="k">fi</span>
        {'\n\n'}
        <span className="f">echo</span>{' '}
        <span className="s">&quot;your pet is waiting at gitanimals.org/mypage&quot;</span>
      </pre>
    </div>
  );
}
