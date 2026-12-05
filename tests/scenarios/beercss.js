/* Beer CSS の試し(common/beer.js、docs/design/beercss.md)。読み込めた時は data-beer の所に .beer が付き、
   読み込めない時は付かずに前の見た目のまま動く。どちらもキッチンタイマーが操作できる。使い方: node tests/scenarios/beercss.js */
const { launch, report, splitErrors } = require('../lib/harness');

(async () => {
  const site = await launch();
  const problems = [];
  try {
    for (const [name, stubs, expected] of [
      ['読み込めた時', { 'beer.scoped.min.css': 'beer-scoped.css' }, true],
      ['読み込めない時', {}, false],
    ]) {
      const { page, logs, context } = await site.open('tools/kitchen-timer/kitchen-timer.html', {
        stubs,
      });
      await page.waitForTimeout(300);
      /* 時間の調整とボタンの列の両方に付く */
      const marked = await page.$$eval('.adjust-wrap, .controls', (els) =>
        els.map((e) => e.hasAttribute('data-beer') && e.classList.contains('beer')),
      );
      if (marked.length !== 2 || marked.some((m) => m !== expected))
        problems.push(`${name}: .beer の付き方が違う(${marked.join(',')})`);
      const said = logs.some((l) =>
        (expected ? /Beer CSS を使って表示しました/ : /Beer CSS を使わずに表示しました/).test(l),
      );
      if (!said) problems.push(`${name}: ログが無い`);
      /* 輪(SVG)は Beer の外にあり、形が消えていない */
      const r = await page.$eval('#progressCircle', (c) => getComputedStyle(c).r);
      if (r !== '96px') problems.push(`${name}: 時間の輪の半径が ${r}`);
      await page.click('[data-adjust="60"]');
      if ((await page.textContent('#timeText')) !== '04:00')
        problems.push(`${name}: +1分が効かない`);
      await page.click('#startPauseBtn');
      await page.waitForTimeout(200);
      if ((await page.textContent('#stateText')) !== '実行中')
        problems.push(`${name}: 開始できない`);
      const { real } = splitErrors(logs);
      if (real.length) problems.push(`${name}: エラー ` + real.join(' / '));
      await context.close();
    }
  } finally {
    await site.close();
  }
  process.exit(report('Beer CSS の試し(キッチンタイマー)', problems) ? 0 : 1);
})();
