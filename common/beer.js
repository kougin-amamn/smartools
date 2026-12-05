/* Beer CSS(Material Design 3 の部品集。scoped 版)を試しに使うページの入口。data-beer の付いた所だけに Beer CSS を効かせる。
   HTML の head で site.css より前に <link id="beerCss"> を置く(Beer の :root の色より、サイトの色のトークンを勝たせるため)。
   読み込めない時・ブラウザが CSS の入れ子に対応していない時は .beer を付けず、ページ自身の CSS の見た目のまま動く */
(function () {
  'use strict';
  var link = document.getElementById('beerCss'),
    areas = document.querySelectorAll('[data-beer]');
  if (!link || !areas.length) return;

  /* scoped 版は CSS の入れ子(要素名の入れ子)で書かれている。古いブラウザでは効かないので、その時は使わない */
  var nestingOk = window.CSS && CSS.supports && CSS.supports('selector(&)');
  function useBeer() {
    areas.forEach(function (el) {
      el.classList.add('beer');
    });
    document.documentElement.classList.add('beer-ready');
    log('Beer CSS を使って表示しました');
  }
  function skip(reason) {
    log.warn('Beer CSS を使わずに表示しました(' + reason + ')');
  }

  if (!nestingOk) return skip('このブラウザは CSS の入れ子に対応していません');
  /* 読み込めたかは、Beer が :root に置く変数(--font-icon)が見えるかで決める(読み込みに失敗しても link.sheet は残るため) */
  function loaded() {
    return getComputedStyle(document.documentElement).getPropertyValue('--font-icon').trim() !== '';
  }
  if (loaded()) return useBeer();
  var done = false;
  function check() {
    if (done) return;
    done = true;
    if (loaded()) useBeer();
    else skip('Beer CSS を読み込めませんでした');
  }
  link.addEventListener('load', check);
  link.addEventListener('error', check);
  window.addEventListener('load', check); // この script より前に読み込みが終わっていた時
})();
