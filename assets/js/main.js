/* ==========================================================================
   Thiệp cưới Sỹ Đức & Ánh Dương — behaviour
   Vuốt ngang / lăn chuột / kéo chuột / phím mũi tên + form xác nhận tham dự
   ========================================================================== */
(function () {
  'use strict';

  var doc = document;
  var cfg = window.WEDDING_CONFIG || {};

  doc.documentElement.classList.remove('no-js');
  doc.documentElement.classList.add('js');

  var ribbon = doc.getElementById('ribbon');
  if (!ribbon) return;

  var pages = Array.prototype.slice.call(doc.querySelectorAll('.page'));
  var frames = Array.prototype.slice.call(doc.querySelectorAll('.frame'));
  /* Desktop: 4 frame là 4 điểm dừng. Mobile / màn hình dọc: 7 nửa (6 page + S4). */
  var MOBILE = window.matchMedia('(max-width: 559px), (max-width: 1023px) and (orientation: portrait)');
  var screens = MOBILE.matches ? pages : frames;

  function syncScreens() {
    var next = MOBILE.matches ? pages : frames;
    var changed = next !== screens;
    screens = next;
    return changed;
  }

  function onModeChange() {
    syncScreens();
    syncMode();
    go(index(), true);
  }
  if (MOBILE.addEventListener) MOBILE.addEventListener('change', onModeChange);
  else if (MOBILE.addListener) MOBILE.addListener(onModeChange);

  var bar = doc.getElementById('progressBar');
  var hint = doc.getElementById('swipeHint');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  var IOS = /iP(hone|ad|od)/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  /* ----------------------------------------------------------------------
     Vị trí & điều hướng
     ---------------------------------------------------------------------- */
  function leftOf(el) {
    return el.getBoundingClientRect().left - ribbon.getBoundingClientRect().left + ribbon.scrollLeft;
  }

  function widthOf(el) {
    return el.getBoundingClientRect().width;
  }

  /* Mỗi màn có bề rộng cố định theo tỉ lệ thiết kế. Trên màn hẹp, một màn rộng
     hơn viewport ⇒ không thể "dừng đúng đầu màn" (chữ sẽ bị cắt), nên ta dừng ở
     điểm "trọng tâm" của màn (thuộc tính data-focus, tính theo % bề rộng) để
     khách thấy ngay phần quan trọng; nếu không khai báo thì canh giữa. */
  function targetFor(i) {
    var el = screens[i];
    var extra = widthOf(el) - ribbon.clientWidth;
    if (extra <= 0) return leftOf(el);
    var focus = parseFloat(el.getAttribute('data-focus'));
    var offset = isNaN(focus) ? extra / 2 : widthOf(el) * focus;
    return leftOf(el) + Math.max(0, Math.min(extra, offset));
  }

  /* Chỉ màn ĐANG xem mới cần vuốt tự do bên trong nó (khi nó rộng hơn viewport).
     Các màn khác vẫn giữ scroll-snap để mỗi lần vuốt dừng đúng một trang. */
  function isPannable(i) {
    var cur = screens[typeof i === 'number' ? i : (lastInView < 0 ? 0 : lastInView)];
    if (!cur) return false;
    return widthOf(cur) > ribbon.clientWidth * 1.02;
  }

  function syncMode(i) {
    doc.documentElement.classList.toggle('is-pan', isPannable(i));
  }

  function centerX() {
    return ribbon.scrollLeft + ribbon.clientWidth / 2;
  }

  /* Màn hiện tại:
     - chế độ "pan" (màn rộng hơn viewport): màn nào có TÂM gần tâm viewport nhất
     - chế độ thường: màn nào có ĐIỂM BẮT ĐẦU gần mép trái nhất
       (nếu dùng tâm, khi màn hẹp hơn viewport trang 1 và 2 cùng nằm trong khung
        nhìn ⇒ không bao giờ lùi được về trang 1) */
  function index() {
    var pan = doc.documentElement.classList.contains('is-pan');
    var x = pan ? centerX() : ribbon.scrollLeft + 1;
    var best = 0;
    var bestD = Infinity;
    for (var i = 0; i < screens.length; i++) {
      var anchor = pan
        ? leftOf(screens[i]) + widthOf(screens[i]) / 2
        : leftOf(screens[i]);
      var d = Math.abs(anchor - x);
      if (d < bestD) { bestD = d; best = i; }
    }
    return best;
  }

  function currentIndex() { return index(); }

  /* Màn đang xem: đánh dấu .in-view (animation vào trang) + tông màu/nút nổi */
  var lastInView = -1;
  function markInView(i) {
    var page = screens[i];
    if (!page) return;
    page.classList.add('in-view');
    if (i !== lastInView) {
      lastInView = i;
      doc.body.setAttribute('data-at-start', i === 0 ? '1' : '0');
      syncMode(i);
    }
  }

  function go(i, immediate) {
    i = Math.max(0, Math.min(screens.length - 1, i));
    markInView(i);
    var behavior = (immediate || reduceMotion.matches) ? 'auto' : 'smooth';
    var max = ribbon.scrollWidth - ribbon.clientWidth;
    var target = Math.max(0, Math.min(max, targetFor(i)));
    try {
      ribbon.scrollTo({ left: target, behavior: behavior });
    } catch (err) {
      ribbon.scrollLeft = target;
    }
    setTimeout(onScroll, 90);
    setTimeout(onScroll, 520);
  }

  /* ----------------------------------------------------------------------
     Thanh tiến trình + tông màu thanh
     ---------------------------------------------------------------------- */
  var lastTick = 0;
  var tickTimer = 0;
  function onScroll() {
    var now = Date.now();
    if (now - lastTick < 16) {
      clearTimeout(tickTimer);
      tickTimer = setTimeout(onScroll, 20);
      return;
    }
    lastTick = now;

    var max = ribbon.scrollWidth - ribbon.clientWidth;
    var p = max > 0 ? ribbon.scrollLeft / max : 0;
    if (bar) bar.style.width = (p * 100).toFixed(2) + '%';

    var i = index();
    markInView(i);
    var tone = screens[i].getAttribute('data-tone') || 'cream';
    if (doc.body.getAttribute('data-tone') !== tone) doc.body.setAttribute('data-tone', tone);

    if (hint && i > 0) hint.classList.add('is-hidden');
  }
  ribbon.addEventListener('scroll', onScroll, { passive: true });

  /* ----------------------------------------------------------------------
     Hiện nội dung khi màn vào khung hình
     Ngưỡng 0.35: trên desktop hai màn cùng nằm trong khung nên cả hai đều
     hiện ra; trên điện thoại (màn rộng hơn viewport) vẫn đạt khi canh giữa.
     .in-view chỉ thêm một lần (animation vào trang chạy đúng lúc thấy).
     ---------------------------------------------------------------------- */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting && en.intersectionRatio >= 0.35) en.target.classList.add('in-view');
      });
    }, { root: ribbon, threshold: [0.35] });
    pages.forEach(function (s) { io.observe(s); });
    /* Trình duyệt không có IO: hiện hết ngay, không animation */
  } else {
    pages.forEach(function (s) { s.classList.add('in-view'); });
  }

  /* ----------------------------------------------------------------------
     Lăn chuột dọc -> chuyển màn (desktop)
     ---------------------------------------------------------------------- */
  var wheelLock = 0;
  ribbon.addEventListener('wheel', function (e) {
    if (e.ctrlKey) return;
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.15) return; // trackpad ngang: để native
    if (Math.abs(e.deltaY) < 6) return;
    e.preventDefault();
    var now = Date.now();
    if (now < wheelLock) return;
    wheelLock = now + 560;
    go(index() + (e.deltaY > 0 ? 1 : -1));
  }, { passive: false });

  /* ----------------------------------------------------------------------
     Kéo bằng chuột
     ---------------------------------------------------------------------- */
  var drag = { active: false, moved: false, x: 0, left: 0 };
  var suppressClick = false;

  ribbon.addEventListener('pointerdown', function (e) {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    drag.active = true; drag.moved = false; drag.x = e.clientX; drag.left = ribbon.scrollLeft;
  });

  window.addEventListener('pointermove', function (e) {
    if (!drag.active) return;
    var dx = e.clientX - drag.x;
    if (!drag.moved && Math.abs(dx) > 7) {
      drag.moved = true;
      doc.documentElement.classList.add('is-dragging');
    }
    if (drag.moved) {
      ribbon.scrollLeft = drag.left - dx;
      if (e.cancelable) e.preventDefault();
    }
  }, { passive: false });

  function endDrag() {
    if (!drag.active) return;
    var moved = drag.moved;
    drag.active = false; drag.moved = false;
    doc.documentElement.classList.remove('is-dragging');
    if (moved) {
      suppressClick = true;
      setTimeout(function () { suppressClick = false; }, 80);
      go(index());
    }
  }
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);

  doc.addEventListener('click', function (e) {
    if (suppressClick) { e.preventDefault(); e.stopPropagation(); }
  }, true);

  /* ----------------------------------------------------------------------
     Bàn phím
     ---------------------------------------------------------------------- */
  doc.addEventListener('keydown', function (e) {
    var t = e.target;
    var typing = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable);
    if (e.key === 'Escape') { closeQr(); return; }
    if (typing) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); go(index() + 1); }
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); go(index() - 1); }
    else if (e.key === 'Home') { e.preventDefault(); go(0); }
    else if (e.key === 'End') { e.preventDefault(); go(screens.length - 1); }
  });

  /* ----------------------------------------------------------------------
     Giữ đúng màn khi xoay máy / đổi kích thước
     ---------------------------------------------------------------------- */
  var resizeTimer = 0;
  var lastW = ribbon.clientWidth;
  window.addEventListener('resize', function () {
    if (ribbon.clientWidth === lastW) return;
    lastW = ribbon.clientWidth;
    clearTimeout(resizeTimer);
    syncScreens();
    syncMode();
    var i = index();
    resizeTimer = setTimeout(function () { go(i, true); }, 160);
  });
  window.addEventListener('orientationchange', function () {
    setTimeout(function () { syncScreens(); syncMode(); go(index(), true); }, 250);
  });

  /* ----------------------------------------------------------------------
     Nút "Chỉ đường"
     ---------------------------------------------------------------------- */
  Array.prototype.forEach.call(doc.querySelectorAll('[data-maps]'), function (a) {
    var key = a.getAttribute('data-maps');
    var url = cfg.maps && cfg.maps[key];
    if (!url) return;
    a.setAttribute('href', url);
  });

  /* ----------------------------------------------------------------------
     "Xem lại từ đầu"
     ---------------------------------------------------------------------- */
  var restart = doc.getElementById('restart');
  if (restart) restart.addEventListener('click', function () {
    go(0);
    if (hint) hint.classList.remove('is-hidden');
    /* Lần tới S4 sau khi Xem lại: chạy lại chuỗi hiệu ứng ảnh → chữ → trái tim */
    var s4 = doc.getElementById('mung-cuoi');
    if (s4) setTimeout(function () { s4.classList.remove('in-view'); }, 700);
  });

  /* ----------------------------------------------------------------------
     Nhạc nền
     - Trình duyệt chặn autoplay có tiếng ⇒ chỉ play() sau cử chỉ đầu tiên.
     - Trạng thái lưu ở localStorage: người dùng đã tắt thì không tự phát lại.
     ---------------------------------------------------------------------- */
  var bgm = doc.getElementById('bgm');
  var musicBtn = doc.getElementById('musicBtn');
  var musicLabel = doc.getElementById('musicLabel');
  var MUSIC_KEY = 'wedding.music';
  var musicOn = false;

  var saved = null;
  try { saved = localStorage.getItem(MUSIC_KEY); } catch (err) { saved = null; }
  /* Mặc định BẬT (sau cử chỉ đầu tiên), trừ khi người dùng đã tắt */
  var wantPlay = saved !== 'off';

  function setMusicUI(on) {
    musicOn = on;
    if (musicBtn) {
      musicBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
      musicBtn.setAttribute('aria-label', on ? 'Tắt nhạc nền' : 'Bật nhạc nền');
    }
    if (musicLabel) musicLabel.textContent = on ? 'Tắt nhạc' : 'Nhạc';
  }

  function playMusic() {
    if (!bgm) return;
    /* Cập nhật UI ngay (lạc quan) rồi mới chờ promise của play() */
    setMusicUI(true);
    var p;
    try { p = bgm.play(); } catch (err) { setMusicUI(false); return; }
    if (p && typeof p.then === 'function') {
      p.catch(function () { setMusicUI(false); });
    }
  }

  function pauseMusic() {
    if (bgm) { try { bgm.pause(); } catch (err) {} }
    setMusicUI(false);
  }

  setMusicUI(false);

  if (bgm) bgm.addEventListener('error', function () { setMusicUI(false); });

  if (musicBtn) {
    musicBtn.addEventListener('click', function () {
      if (musicOn) {
        pauseMusic();
        try { localStorage.setItem(MUSIC_KEY, 'off'); } catch (err) {}
      } else {
        wantPlay = true;
        playMusic();
        try { localStorage.setItem(MUSIC_KEY, 'on'); } catch (err) {}
      }
    });
  }

  /* Cử chỉ đầu tiên (không phải nút nhạc) ⇒ phát nhạc nếu người dùng chưa tắt */
  function firstGesture(e) {
    if (e && e.target && e.target.closest && e.target.closest('#musicBtn')) return;
    doc.removeEventListener('pointerdown', firstGesture, true);
    doc.removeEventListener('touchstart', firstGesture, true);
    doc.removeEventListener('keydown', firstGesture, true);
    if (wantPlay && !musicOn) playMusic();
  }
  doc.addEventListener('pointerdown', firstGesture, true);
  doc.addEventListener('touchstart', firstGesture, { capture: true, passive: true });
  doc.addEventListener('keydown', firstGesture, true);

  /* ----------------------------------------------------------------------
     Lưu ảnh QR
     ---------------------------------------------------------------------- */
  var qrViewer = null;

  function showQrViewer(src) {
    if (!qrViewer) {
      qrViewer = doc.createElement('div');
      qrViewer.className = 'modal qr-viewer';
      qrViewer.innerHTML =
        '<div class="modal__backdrop" data-close-qr></div>' +
        '<div class="modal__panel qr-viewer__panel" role="dialog" aria-modal="true" aria-label="Ảnh mã QR">' +
        '<button class="modal__close" type="button" data-close-qr aria-label="Đóng">×</button>' +
        '<img class="qr-viewer__img" alt="Mã QR mừng cưới">' +
        '<p class="qr-viewer__tip">Giữ ngón tay vào ảnh rồi chọn <b>“Lưu vào Ảnh”</b> (hoặc <b>“Tải ảnh xuống”</b>). Sau đó mở app ngân hàng và quét mã từ thư viện ảnh.</p>' +
        '</div>';
      doc.body.appendChild(qrViewer);
      qrViewer.addEventListener('click', function (e) {
        if (e.target.hasAttribute('data-close-qr')) qrViewer.hidden = true;
      });
    }
    qrViewer.querySelector('.qr-viewer__img').src = src;
    qrViewer.hidden = false;
  }

  /* ----------------------------------------------------------------------
     Modal QR mừng cưới — mở từ 2 nút trong khung 1.4
     ---------------------------------------------------------------------- */
  var qrModal = doc.getElementById('qrModal');
  var qrImg = doc.getElementById('qrImg');
  var qrNameEl = doc.getElementById('qrName');
  var qrTitleEl = doc.getElementById('qrTitle');
  var qrSaveBtn = doc.getElementById('qrSave');
  var qrLastFocus = null;
  var qrCurrent = 'groom';
  var QR_META = {
    groom: { role: 'Chú rể', name: 'Sỹ Đức', file: 'mung-nha-trai', size: 830 },
    bride: { role: 'Cô dâu', name: 'Ánh Dương', file: 'mung-nha-gai', size: 664 }
  };

  function qrSrc(key) {
    return (cfg.qr && cfg.qr[key]) || ('assets/qr/' + QR_META[key].file + '.png');
  }

  function openQr(key) {
    if (!qrModal) return;
    qrCurrent = QR_META[key] ? key : 'groom';
    var meta = QR_META[qrCurrent];
    qrLastFocus = doc.activeElement;
    if (qrTitleEl) qrTitleEl.textContent = meta.role;
    if (qrNameEl) qrNameEl.textContent = meta.name;
    if (qrImg) {
      qrImg.src = qrSrc(qrCurrent);
      qrImg.alt = 'Mã QR chuyển khoản mừng cưới — ' + meta.name;
      // Hai ảnh QR có kích thước gốc khác nhau (nhà trai 830, nhà gái 664)
      qrImg.width = meta.size || 830;
      qrImg.height = meta.size || 830;
    }
    qrModal.hidden = false;
    doc.body.classList.add('modal-open');
    if (qrSaveBtn) setTimeout(function () { qrSaveBtn.focus(); }, 80);
  }

  function closeQr() {
    if (!qrModal || qrModal.hidden) return;
    qrModal.hidden = true;
    doc.body.classList.remove('modal-open');
    if (qrLastFocus && qrLastFocus.focus) qrLastFocus.focus();
  }

  Array.prototype.forEach.call(doc.querySelectorAll('[data-qr]'), function (btn) {
    btn.addEventListener('click', function () {
      openQr(btn.getAttribute('data-qr'));
    });
  });
  Array.prototype.forEach.call(doc.querySelectorAll('[data-close-qr]'), function (el) {
    el.addEventListener('click', closeQr);
  });

  function saveQr(src, name) {
    if (IOS || typeof fetch !== 'function') {
      showQrViewer(src);
      return;
    }
    fetch(src).then(function (r) { return r.blob(); }).then(function (blob) {
      var url = URL.createObjectURL(blob);
      var a = doc.createElement('a');
      a.href = url; a.download = name;
      doc.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 6000);
    }).catch(function () {
      showQrViewer(src);
    });
  }

  if (qrSaveBtn) {
    qrSaveBtn.addEventListener('click', function () {
      var meta = QR_META[qrCurrent];
      qrSaveBtn.disabled = true;
      saveQr(qrSrc(qrCurrent), meta.file + '.png');
      setTimeout(function () { qrSaveBtn.disabled = false; }, 600);
    });
  }

  /* ----------------------------------------------------------------------
     Form xác nhận tham dự (nằm ngay trong khung 1.4)
     ---------------------------------------------------------------------- */
  var form = doc.getElementById('rsvpForm');
  var statusEl = doc.getElementById('rsvpStatus');
  var submitBtn = doc.getElementById('rsvpSubmit');
  var nameInput = doc.getElementById('rsvpName');
  var guestsInput = doc.getElementById('rsvpGuests');
  var sending = false;
  var submitted = false;

  function setStatus(kind, text) {
    if (!statusEl) return;
    statusEl.textContent = text || '';
    if (kind) statusEl.setAttribute('data-kind', kind);
    else statusEl.removeAttribute('data-kind');
  }

  function clearErrors() {
    Array.prototype.forEach.call(form.querySelectorAll('.end-error'), function (el) {
      el.textContent = '';
    });
    Array.prototype.forEach.call(form.querySelectorAll('.end-input'), function (el) {
      el.removeAttribute('aria-invalid');
    });
  }

  function fieldError(field, message) {
    var slot = form.querySelector('[data-error-for="' + field + '"]');
    if (slot) slot.textContent = message;
  }

  // Các ngày khách đã tick (0, 1 hoặc 2) — dùng chung cho validate / payload / tóm tắt
  function chosenCeremonies() {
    return Array.prototype.slice.call(form.querySelectorAll('input[name="ceremony"]:checked'));
  }

  function validate() {
    clearErrors();
    var ok = true;
    var v = (nameInput.value || '').trim();
    if (v.length < 2) {
      fieldError('name', v.length ? 'Tên hơi ngắn, bạn kiểm tra lại giúp mình nhé.' : 'Bạn cho mình biết tên nhé.');
      nameInput.setAttribute('aria-invalid', 'true');
      ok = false;
    }
    if (!chosenCeremonies().length) {
      fieldError('ceremony', 'Bạn chọn giúp mình ngày sẽ tham dự nhé (có thể chọn cả hai).');
      ok = false;
    }
    var g = guestsInput.value;
    if (g !== '' && (isNaN(Number(g)) || Number(g) < 0 || Number(g) > 5)) {
      fieldError('guests', 'Số người đi cùng trong khoảng 0–5.');
      ok = false;
    }
    if (!ok) {
      var firstBad = form.querySelector('.end-error:not(:empty)');
      if (firstBad) {
        var input = firstBad.parentNode.querySelector('input');
        if (!input) input = form.querySelector('.end-input[aria-invalid="true"]');
        if (input && input.focus) input.focus();
      }
    }
    return ok;
  }

  function setSending(on) {
    sending = on;
    if (!submitBtn) return;
    submitBtn.disabled = on;
    submitBtn.textContent = on
      ? 'Đang gửi…'
      : (submitted ? 'Đã gửi' : (statusEl && statusEl.getAttribute('data-kind') === 'error' ? 'Gửi lại' : 'Xác nhận'));
  }

  function payload() {
    var chosen = chosenCeremonies();
    var days = chosen.map(function (el) { return el.getAttribute('data-day') || el.value; });
    var wishEl = doc.getElementById('rsvpWish');
    return {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
      name: (nameInput.value || '').trim(),
      // giữ 1 cột "Tham dự lễ" trong Google Sheet: 1 ngày hoặc "… · …" khi chọn cả hai
      ceremony: chosen.map(function (el) { return el.value; }).join(' · '),
      ceremonyDays: days.join(', '),
      ceremonyCount: chosen.length,
      guests: guestsInput.value === '' ? 0 : Number(guestsInput.value),
      wish: wishEl ? (wishEl.value || '').trim() : '',
      sentAt: new Date().toISOString(),
      page: location.href
    };
  }

  function succeed() {
    var days = chosenCeremonies().map(function (el) { return el.getAttribute('data-day') || el.value; });
    submitted = true;
    setSending(false);
    setStatus('ok', 'Đã gửi xác nhận: ' + days.join(' · ') + '. Cảm ơn bạn!');
    if (form) form.reset();
    setTimeout(function () { setStatus('', ''); }, 6000);
  }

  function fail() {
    setStatus('error', 'Chưa gửi được. Kiểm tra kết nối mạng rồi bấm Gửi lại.');
    setSending(false);
  }

  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (sending || submitted) return;
    setStatus('', '');
    if (!validate()) return;
    if (navigator.onLine === false) { fail(); return; }
    if (!cfg.rsvpEndpoint) {
      if (window.console) console.warn('[RSVP] Chưa cấu hình rsvpEndpoint trong assets/js/config.js');
      fail();
      return;
    }
    setSending(true);
    setStatus('', '');
    var data = JSON.stringify(payload());
    fetch(cfg.rsvpEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: data,
      redirect: 'follow'
    }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.text();
    }).then(function (text) {
      var res = null;
      try { res = JSON.parse(text); } catch (err) { /* Apps Script trả về text thuần */ }
      if (res && res.ok === false) throw new Error(res.error || 'server');
      succeed();
    }).catch(function (err) {
      if (window.console) console.error('[RSVP]', err);
      fail();
    });
  });

  /* Gợi ý chọn được cả hai ngày — hiện ngay dưới form, không đổi bố cục */
  if (form) {
    Array.prototype.forEach.call(form.querySelectorAll('input[name="ceremony"]'), function (box) {
      box.addEventListener('change', function () {
        var n = chosenCeremonies().length;
        if (n === 2) setStatus('', 'Bạn sẽ tham dự cả hai ngày: 1/1 và 5/1.');
        else if (n === 1 && statusEl && statusEl.getAttribute('data-kind') === 'ok') return;
        else if (n === 1) setStatus('', 'Cần dự cả hai lễ thì bạn tick thêm ô còn lại nhé.');
        else setStatus('', '');
      });
    });
  }

  /* Mất mạng: nhắc ngay tại chỗ, dữ liệu đã nhập vẫn còn nguyên */
  window.addEventListener('offline', function () {
    if (statusEl && statusEl.textContent) {
      setStatus('error', 'Mất kết nối mạng. Bạn kiểm tra lại rồi bấm Gửi lại nhé.');
    }
  });

  /* ----------------------------------------------------------------------
     Màn chờ: tải trước toàn bộ ảnh + font rồi mới mở thiệp
     ---------------------------------------------------------------------- */
  var loader = doc.getElementById('loader');
  var loaderFill = doc.getElementById('loaderFill');
  var loaderPct = doc.getElementById('loaderPct');
  var loaderDone = false;

  function setProgress(done, total) {
    var p = total ? Math.min(1, done / total) : 1;
    if (loaderFill) loaderFill.style.width = (p * 100).toFixed(1) + '%';
    if (loaderPct) loaderPct.textContent = p < 1 ? 'Đang mở thiệp… ' + Math.round(p * 100) + '%' : 'Mời bạn xem thiệp';
  }

  function finishLoad() {
    if (loaderDone) return;
    loaderDone = true;
    setProgress(1, 1);
    doc.documentElement.classList.add('booting-done');
    doc.documentElement.classList.remove('booting');
    setTimeout(function () {
      if (loader && loader.parentNode) loader.parentNode.removeChild(loader);
    }, 520);
    onScroll();
    markInView(startAt >= 0 ? startAt : 0);
  }

  function startPreload() {
    var srcs = [];
    var seen = {};
    frames.forEach(function (page) {
      var imgs = page.querySelectorAll('img');
      for (var k = 0; k < imgs.length; k++) {
        var s = imgs[k].getAttribute('src');
        if (s && !seen[s]) { seen[s] = 1; srcs.push(s); }
      }
    });
    var qr = doc.querySelectorAll('#qrImg');
    for (var q = 0; q < qr.length; q++) {
      var qs = qr[q].getAttribute('src');
      if (qs && !seen[qs]) { seen[qs] = 1; srcs.push(qs); }
    }

    var total = srcs.length + 1; /* +1 cho font */
    var done = 0;
    setProgress(0, total);

    function step() {
      done++;
      setProgress(done, total);
      if (done >= total) finishLoad();
    }

    srcs.forEach(function (src) {
      var im = new Image();
      im.onload = step;
      im.onerror = step;
      im.src = src;
    });

    /* Font: chờ document.fonts.ready (nếu trình duyệt không hỗ trợ thì tính luôn) */
    if (doc.fonts && doc.fonts.ready && typeof doc.fonts.ready.then === 'function') {
      doc.fonts.ready.then(step).catch(step);
    } else {
      setTimeout(step, 60);
    }

    /* Chốt an toàn: mạng chậm/ảnh lỗi vẫn phải mở thiệp */
    setTimeout(finishLoad, 12000);
  }


  /* ----------------------------------------------------------------------
     Khởi động: màn xuất phát + bắt đầu tải trước
     ---------------------------------------------------------------------- */
  onScroll();
  syncMode();
  var startAt = -1;
  try {
    var m = /[?&]man=(\d+)/.exec(location.search);
    if (m) startAt = parseInt(m[1], 10) - 1;
  } catch (err) { /* ignore */ }
  if (startAt < 0 && location.hash) {
    for (var k = 0; k < screens.length; k++) {
      if ('#' + screens[k].id === location.hash) { startAt = k; break; }
    }
  }
  if (startAt >= 0) go(startAt, true);
  else if (ribbon.scrollLeft > 0) go(0, true);
  /* Bảo đảm màn xuất phát có .in-view (go() đã đặt, nhưng gọi lại cho chắc
     khi bắt đầu ở màn 1 mà không cần cuộn) */
  markInView(startAt >= 0 ? startAt : 0);

  startPreload();
})();

/* ==========================================================================
   S4 — trái tim bay lên rải khắp màn hình, mỗi ~2s một đợt
   - Bắt đầu sau chuỗi ảnh (máy tính ~2.1s, điện thoại ~2.4s kể từ lúc S4 hiện ra).
   - Mỗi đợt 8 tim ở vị trí ngẫu nhiên, chia lưới để không dồn cục và không lặp
     lại đúng ô của đợt trước. Mỗi tim sống ~4.6s nên luôn có khoảng 18 tim trên màn.
   - Dừng và xoá hết khi rời S4 hoặc tab bị ẩn; tắt hẳn khi bật "giảm chuyển động".
   ========================================================================== */
(function () {
  var page = document.getElementById('mung-cuoi');
  var layer = page && page.querySelector('.end-scatter');
  if (!page || !layer || !('IntersectionObserver' in window)) return;

  var reduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var phone = window.matchMedia
    ? window.matchMedia('(max-width: 559px), (max-width: 1023px) and (orientation: portrait)') : null;
  var WAVE_MS = 2000, PER_WAVE = 8, on = false, startTimer = 0, loopTimer = 0, prev = {};

  function rnd(a, b) { return a + Math.random() * (b - a); }

  function pickCells(cols, rows) {
    var all = [], i, j;
    for (i = 0; i < cols; i++) for (j = 0; j < rows; j++) all.push([i, j]);
    for (i = all.length - 1; i > 0; i--) {            // xáo trộn
      j = Math.floor(Math.random() * (i + 1));
      var t = all[i]; all[i] = all[j]; all[j] = t;
    }
    var chosen = [], k, ok;
    function far(c, minD) {
      for (var n = 0; n < chosen.length; n++) {
        if (Math.max(Math.abs(c[0] - chosen[n][0]), Math.abs(c[1] - chosen[n][1])) < minD) return false;
      }
      return true;
    }
    [2, 1, 0].forEach(function (minD) {                 // nới dần khoảng cách tối thiểu
      for (k = 0; k < all.length && chosen.length < PER_WAVE; k++) {
        var c = all[k];
        if (chosen.indexOf(c) < 0 && !prev[c[0] + ',' + c[1]] && far(c, minD)) chosen.push(c);
      }
    });
    return chosen;
  }

  function wave() {
    if (document.hidden) return;
    var w = window.innerWidth, h = window.innerHeight;
    var cols = Math.max(3, Math.round(Math.sqrt(40 * w / h)));
    var rows = Math.max(3, Math.round(40 / cols));
    var cells = pickCells(cols, rows);
    prev = {};
    cells.forEach(function (c) {
      prev[c[0] + ',' + c[1]] = 1;
      var el = document.createElement('span');
      el.className = 's4-heart';
      el.style.left = ((c[0] + rnd(.18, .82)) / cols * 100) + '%';
      el.style.top = ((c[1] + rnd(.18, .82)) / rows * 100) + '%';
      el.style.setProperty('--s', rnd(.72, 1.35).toFixed(2));
      el.style.setProperty('--r', rnd(-26, 26).toFixed(1) + 'deg');
      el.style.setProperty('--dxu', rnd(-22, 22).toFixed(1));
      el.style.setProperty('--rise', rnd(80, 190).toFixed(0));
      el.style.setProperty('--dur', rnd(4.1, 5.2).toFixed(2) + 's');
      el.style.setProperty('--delay', rnd(0, 1.4).toFixed(2) + 's');
      el.addEventListener('animationend', function () {
        if (el.parentNode) el.parentNode.removeChild(el);
      });
      layer.appendChild(el);
    });
  }

  function begin() {
    if (on || (reduce && reduce.matches)) return;
    on = true;
    startTimer = setTimeout(function () {
      wave();
      loopTimer = setInterval(wave, WAVE_MS);
    }, phone && phone.matches ? 2400 : 2100);
  }
  function end() {
    on = false; prev = {};
    clearTimeout(startTimer); clearInterval(loopTimer);
    while (layer.firstChild) layer.removeChild(layer.firstChild);
  }

  new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting && e.intersectionRatio >= 0.35) begin(); else end();
    });
  }, { threshold: [0, 0.35] }).observe(page);
})();
