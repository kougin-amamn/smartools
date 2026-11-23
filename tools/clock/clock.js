/* 時計の表示の切り替え(アナログ・デジタル)と拡大・縮小。描くのは analog-clock.js と digital-clock.js、倍率の計算は
   clock-core.js。?mode=digital で開ける(前のデジタル時計のページからの引き継ぎ)。選んだ表示と大きさは端末に残す */
(function () {
  'use strict';
  var KEY = 'clock-mode',
    MODES = ['analog', 'digital'],
    NAMES = { analog: 'アナログ', digital: 'デジタル' };

  function savedModeOf() {
    var asked = new URLSearchParams(location.search).get('mode');
    if (MODES.indexOf(asked) >= 0) return asked;
    try {
      var saved = localStorage.getItem(KEY);
      if (MODES.indexOf(saved) >= 0) return saved;
    } catch (e) {
      log.warn('表示の切り替えを読み込めませんでした', e);
    }
    return 'analog';
  }

  function showMode(mode) {
    document.querySelectorAll('[data-mode-view]').forEach(function (el) {
      el.hidden = el.dataset.modeView !== mode;
    });
    document.querySelectorAll('#modeSeg .seg-btn').forEach(function (b) {
      var on = b.dataset.mode === mode;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', String(on));
    });
    // デジタルの文字の大きさは画面の幅で決めるので、見えるようにしてから測り直させる
    window.dispatchEvent(new Event('resize'));
  }

  var mode = savedModeOf();
  showMode(mode);
  document.getElementById('modeSeg').addEventListener('click', function (e) {
    var b = e.target.closest('.seg-btn');
    if (!b || b.dataset.mode === mode) return;
    mode = b.dataset.mode;
    showMode(mode);
    try {
      localStorage.setItem(KEY, mode);
    } catch (err) {
      log.warn('表示の切り替えを保存できませんでした', err);
    }
    log('表示を切り替えました(' + NAMES[mode] + ')');
  });

  /* 拡大・縮小(2本指・Ctrl とホイール・設定の「大きさ」。2回たたくと 100% に戻る)。倍率は表示によらず1つで、端末に残す */
  var Z = window.ClockZoomCore,
    ZOOM_KEY = 'clock-zoom',
    content = document.querySelector('.content'),
    zoomRange = document.getElementById('zoomRange'),
    zoomVal = document.getElementById('zoomVal'),
    zoomBadge = document.getElementById('zoomBadge'),
    zoom = 1,
    badgeTimer = null,
    resizeFrame = 0;
  try {
    zoom = Z.clampZoom(localStorage.getItem(ZOOM_KEY) || 1);
  } catch (e) {
    log.warn('大きさを読み込めませんでした', e);
  }

  function percentOf(z) {
    return Math.round(z * 100) + '%';
  }
  /* 倍率を画面に入れる。middle を渡すと、その位置(画面の中の x・y)が指の下に残るようにスクロールする */
  function applyZoom(next, middle, showBadge) {
    next = Z.clampZoom(next);
    var ratio = next / zoom;
    zoom = next;
    document.documentElement.style.setProperty('--clock-zoom', String(zoom));
    zoomRange.value = Math.round(zoom * 100);
    zoomVal.textContent = percentOf(zoom);
    if (middle && ratio !== 1) {
      content.scrollLeft = Z.scrollKeepingOf(content.scrollLeft, middle.x, ratio);
      content.scrollTop = Z.scrollKeepingOf(content.scrollTop, middle.y, ratio);
    }
    // デジタルの文字は枠の幅で決めるので、大きさが変わったら測り直させる(1画面に1回)
    cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(function () {
      window.dispatchEvent(new Event('resize'));
    });
    if (showBadge) {
      zoomBadge.textContent = percentOf(zoom);
      zoomBadge.hidden = false;
      clearTimeout(badgeTimer);
      badgeTimer = setTimeout(function () {
        zoomBadge.hidden = true;
      }, 900);
    }
  }
  function saveZoom() {
    try {
      localStorage.setItem(ZOOM_KEY, String(zoom));
    } catch (e) {
      log.warn('大きさを保存できませんでした', e);
    }
    log('大きさを変えました(' + percentOf(zoom) + ')');
  }

  /* 2本指: 指の間の距離の変わり方で倍率を変える */
  var pointers = new Map(),
    pinch = null,
    lastTap = 0;
  function distanceAndMiddle() {
    var p = Array.from(pointers.values()),
      box = content.getBoundingClientRect();
    return {
      distance: Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y),
      middle: { x: (p[0].x + p[1].x) / 2 - box.left, y: (p[0].y + p[1].y) / 2 - box.top },
    };
  }
  content.addEventListener('pointerdown', function (e) {
    if (e.pointerType !== 'touch') return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 2) pinch = { zoom: zoom, distance: distanceAndMiddle().distance };
  });
  content.addEventListener('pointermove', function (e) {
    if (!pointers.has(e.pointerId)) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (!pinch || pointers.size !== 2) return;
    var now = distanceAndMiddle();
    applyZoom(Z.pinchZoomOf(pinch.zoom, pinch.distance, now.distance), now.middle, true);
  });
  function endPointer(e) {
    if (!pointers.has(e.pointerId)) return;
    pointers.delete(e.pointerId);
    if (pinch && pointers.size < 2) {
      pinch = null;
      saveZoom();
      lastTap = 0;
      return;
    }
    // 1本指で素早く2回たたくと 100% に戻す(ボタンなどを押した時は除く)
    if (
      e.type !== 'pointerup' ||
      pointers.size ||
      e.target.closest('button, a, input, select, label')
    )
      return;
    var now = Date.now();
    if (now - lastTap < 320 && zoom !== 1) {
      applyZoom(1, null, true);
      saveZoom();
      lastTap = 0;
    } else lastTap = now;
  }
  content.addEventListener('pointerup', endPointer);
  content.addEventListener('pointercancel', endPointer);

  /* パソコン: Ctrl(Mac は ⌘ でも)を押しながらホイール。トラックパッドのピンチもこれで来る */
  var wheelSaveTimer = null;
  content.addEventListener(
    'wheel',
    function (e) {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      var box = content.getBoundingClientRect();
      applyZoom(
        zoom * Math.exp(-e.deltaY * 0.01),
        { x: e.clientX - box.left, y: e.clientY - box.top },
        true,
      );
      clearTimeout(wheelSaveTimer);
      wheelSaveTimer = setTimeout(saveZoom, 400);
    },
    { passive: false },
  );

  // iPhone の Safari が独自にページを拡大しないようにする(拡大はこのページで扱う)
  document.addEventListener('gesturestart', function (e) {
    e.preventDefault();
  });

  zoomRange.addEventListener('input', function () {
    applyZoom(Number(zoomRange.value) / 100, null, false);
  });
  zoomRange.addEventListener('change', saveZoom);

  applyZoom(zoom, null, false);
  log.started(NAMES[mode] + ' / 大きさ ' + percentOf(zoom));
})();
