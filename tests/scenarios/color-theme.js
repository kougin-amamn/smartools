/* カラーテーマの試験。一覧から選ぶと色が変わる、選んだ色が次に開いたページにも付く、標準に戻せる、エラーが出ない。
   使い方: node tests/scenarios/color-theme.js */
const { launch, report, splitErrors } = require('../lib/harness');

/* 主の色(M3 の --primary)。テーマを選ぶと、ライトではテーマの main になる */
const accentOf = (page) =>
  page.evaluate(() =>
    getComputedStyle(document.documentElement).getPropertyValue('--primary').trim(),
  );

(async () => {
  const site = await launch();
  const problems = [];
  try {
    const { page, logs } = await site.open('tools/calculator/calculator.html', { hour: 12 });
    const standard = await accentOf(page);

    /* 一覧から「青」(Beer CSS の blue)を選ぶ */
    await page.click('.bar-handle'); // ツールのページはヘッダが隠れているので、つまみで出す
    await page.click('#colorBtn');
    await page.waitForSelector('.color-item[data-id="blue"]', { timeout: 3000 });
    await page.click('.color-item[data-id="blue"]');
    const blue = await accentOf(page);
    if (blue.toLowerCase() !== '#1976d2')
      problems.push(`青を選んでも色が変わらない(${standard} → ${blue})`);

    /* 次に開いたページにも付く(保存した色を、読み込んだ時に当てる) */
    await page.reload();
    await page.waitForTimeout(300);
    if ((await accentOf(page)).toLowerCase() !== '#1976d2') problems.push('読み込み直すと色が戻る');
    if (!(await page.locator('#colorBtn').count()))
      problems.push('色を保存した後、ヘッダのボタンが出ない');

    /* 標準に戻す */
    await page.click('.bar-handle'); // ツールのページはヘッダが隠れているので、つまみで出す
    await page.click('#colorBtn');
    await page.waitForSelector('.color-item[data-id="standard"]', { timeout: 3000 });
    await page.click('.color-item[data-id="standard"]');
    if ((await accentOf(page)) !== standard) problems.push('標準に戻らない');

    /* 前の一覧で選んで保存した色: 同じ名前があれば新しい色に、無ければ標準に戻る */
    for (const [old, expected] of [
      [{ id: 'blue', name: 'ブルー', main: '#2563EB', sub: '#93C5FD' }, '#1976d2'],
      [{ id: 'magenta', name: 'マゼンタ', main: '#C026D3', sub: '#E879F9' }, standard],
    ]) {
      await page.evaluate((c) => localStorage.setItem('site-color', JSON.stringify(c)), old);
      await page.reload();
      await page.waitForTimeout(500);
      const now = (await accentOf(page)).toLowerCase();
      if (now !== expected.toLowerCase())
        problems.push(`前の「${old.name}」が ${now} になった(${expected} のはず)`);
    }

    const { real } = splitErrors(logs);
    if (real.length) problems.push('エラー: ' + real.join(' / '));
  } finally {
    await site.close();
  }
  process.exit(report('カラーテーマ', problems) ? 0 : 1);
})();
