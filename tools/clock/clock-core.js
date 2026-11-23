/* 時計の拡大・縮小の計算(画面に依存しない)。Node でテストできる */
(function (root) {
  'use strict';
  var ZOOM_MIN = 0.5,
    ZOOM_MAX = 3,
    ZOOM_STEP = 0.05;

  /* 倍率を範囲に収め、5% 刻みにする。数でない時は 1 */
  function clampZoom(z) {
    var n = Number(z);
    if (!isFinite(n) || n <= 0) return 1;
    n = Math.round(n / ZOOM_STEP) * ZOOM_STEP;
    return Math.round(Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, n)) * 100) / 100;
  }
  /* 2本指を広げた・狭めた割合から、新しい倍率を出す */
  function pinchZoomOf(startZoom, startDistance, distance) {
    if (!(startDistance > 0)) return clampZoom(startZoom);
    return clampZoom(startZoom * (distance / startDistance));
  }
  /* 倍率を変えた時、指の真ん中(画面の中の位置 middle)が同じ所に残るような、新しいスクロール位置 */
  function scrollKeepingOf(scroll, middle, ratio) {
    return Math.max(0, (scroll + middle) * ratio - middle);
  }

  var api = {
    ZOOM_MIN: ZOOM_MIN,
    ZOOM_MAX: ZOOM_MAX,
    clampZoom: clampZoom,
    pinchZoomOf: pinchZoomOf,
    scrollKeepingOf: scrollKeepingOf,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof window !== 'undefined') root.ClockZoomCore = api;
})(typeof window !== 'undefined' ? window : this);
