/* 時計の拡大・縮小(docs/design/clock.md) */
const a = require('assert');
const C = require('../../tools/clock/clock-core.js');

/* T-04: 倍率は 50%〜300%、5% 刻み */
a.equal(C.clampZoom(1), 1);
a.equal(C.clampZoom(1.23), 1.25);
a.equal(C.clampZoom(0.1), 0.5);
a.equal(C.clampZoom(9), 3);
a.equal(C.clampZoom('x'), 1);
a.equal(C.clampZoom(null), 1);

/* T-05: 2本指の開き方で倍率が変わる */
a.equal(C.pinchZoomOf(1, 100, 200), 2);
a.equal(C.pinchZoomOf(2, 200, 100), 1);
a.equal(C.pinchZoomOf(1.5, 0, 100), 1.5);

/* 指の真ん中を保つスクロール */
a.equal(C.scrollKeepingOf(0, 100, 2), 100);
a.equal(C.scrollKeepingOf(50, 100, 0.5), 0);
