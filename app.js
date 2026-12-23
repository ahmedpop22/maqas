/* مقاس — تصميم الأوض بالمقاسات. كل حاجة بالمليمتر/السنتيمتر جوه الكود */
(function () {
  'use strict';

  var CM = 1;                 // كل المقاسات بالسنتيمتر
  var WALL = 12;              // سمك الحيطة المرسوم
  var GRID = 25;              // شبكة 25 سم
  var SNAP_WALL = 15;         // لزق في الحيطة
  var MIN_SIZE = 20;

  /* ---------------- مكتبة العفش القياسي ---------------- */
  var CATS = [
    { k: 'bed',     n: 'أوضة نوم' },
    { k: 'living',  n: 'صالة' },
    { k: 'dining',  n: 'سفرة' },
    { k: 'kitchen', n: 'مطبخ' },
    { k: 'bath',    n: 'حمام' },
    { k: 'study',   n: 'مكتب ودراسة' }
  ];

  var LIB = [
    // أوضة نوم
    { k: 'bed160',   n: 'سرير مزدوج',      w: 160, h: 200, cat: 'bed', shape: 'bed' },
    { k: 'bed180',   n: 'سرير كبير',        w: 180, h: 200, cat: 'bed', shape: 'bed' },
    { k: 'bed100',   n: 'سرير فردي',        w: 100, h: 200, cat: 'bed', shape: 'bed' },
    { k: 'bed70',    n: 'سرير أطفال',       w: 70,  h: 140, cat: 'bed', shape: 'bed' },
    { k: 'ward3',    n: 'دولاب 3 ضلف',      w: 180, h: 60,  cat: 'bed' },
    { k: 'ward2',    n: 'دولاب 2 ضلف',      w: 120, h: 60,  cat: 'bed' },
    { k: 'night',    n: 'كومودينو',         w: 50,  h: 40,  cat: 'bed' },
    { k: 'dresser',  n: 'تسريحة',           w: 120, h: 45,  cat: 'bed' },
    { k: 'bench',    n: 'بنش آخر السرير',   w: 120, h: 40,  cat: 'bed' },
    // صالة
    { k: 'sofa3',    n: 'كنبة 3 مقاعد',     w: 220, h: 95,  cat: 'living', shape: 'sofa' },
    { k: 'sofa2',    n: 'كنبة مقعدين',      w: 160, h: 90,  cat: 'living', shape: 'sofa' },
    { k: 'armchair', n: 'فوتيه',            w: 90,  h: 85,  cat: 'living', shape: 'sofa' },
    { k: 'corner',   n: 'ركنة 5 مقاعد',     w: 260, h: 190, cat: 'living', shape: 'l' },
    { k: 'coffee',   n: 'طاولة قهوة',       w: 100, h: 60,  cat: 'living' },
    { k: 'side',     n: 'طاولة جانبية',     w: 45,  h: 45,  cat: 'living' },
    { k: 'tv',       n: 'وحدة تلفزيون',     w: 180, h: 45,  cat: 'living' },
    { k: 'shelf',    n: 'مكتبة',            w: 90,  h: 35,  cat: 'living' },
    { k: 'console',  n: 'كونسول',           w: 120, h: 35,  cat: 'living' },
    { k: 'rug',      n: 'سجادة',            w: 200, h: 150, cat: 'living', shape: 'rug' },
    // سفرة
    { k: 'dtable6',  n: 'طاولة سفرة 6 أفراد', w: 160, h: 90, cat: 'dining' },
    { k: 'dtable4',  n: 'طاولة سفرة 4 أفراد', w: 120, h: 80, cat: 'dining' },
    { k: 'dchair',   n: 'كرسي سفرة',        w: 45,  h: 50,  cat: 'dining' },
    { k: 'buffet',   n: 'بوفيه',            w: 180, h: 45,  cat: 'dining' },
    { k: 'cupboard', n: 'دولاب سفرة',       w: 120, h: 45,  cat: 'dining' },
    // مطبخ
    { k: 'kunit',    n: 'وحدة مطبخ',        w: 60,  h: 60,  cat: 'kitchen' },
    { k: 'counter',  n: 'رخامة مطبخ',       w: 120, h: 60,  cat: 'kitchen' },
    { k: 'sink',     n: 'حوض مطبخ',         w: 80,  h: 60,  cat: 'kitchen' },
    { k: 'stove',    n: 'بوتاجاز',          w: 60,  h: 60,  cat: 'kitchen' },
    { k: 'fridge',   n: 'ثلاجة',            w: 70,  h: 70,  cat: 'kitchen' },
    { k: 'dishwash', n: 'غسالة أطباق',      w: 60,  h: 60,  cat: 'kitchen' },
    // حمام
    { k: 'bath',     n: 'بانيو',            w: 170, h: 75,  cat: 'bath' },
    { k: 'shower',   n: 'دش',               w: 90,  h: 90,  cat: 'bath' },
    { k: 'basin',    n: 'قاعدة حوض',        w: 60,  h: 45,  cat: 'bath' },
    { k: 'wc',       n: 'تواليت',           w: 40,  h: 65,  cat: 'bath' },
    { k: 'washer',   n: 'غسالة',            w: 60,  h: 60,  cat: 'bath' },
    // مكتب ودراسة
    { k: 'desk',     n: 'مكتب',             w: 140, h: 70,  cat: 'study' },
    { k: 'deskchair',n: 'كرسي مكتب',        w: 60,  h: 60,  cat: 'study' },
    { k: 'desksmall',n: 'مكتب طالب',        w: 120, h: 60,  cat: 'study' },
    { k: 'bookcase', n: 'رف كتب',           w: 80,  h: 30,  cat: 'study' },
    { k: 'files',    n: 'درج ملفات',        w: 45,  h: 50,  cat: 'study' }
  ];

  var LIB_BY_KEY = {};
  LIB.forEach(function (f) { LIB_BY_KEY[f.k] = f; });

  var ROOM_PRESETS = [
    { n: 'صالة', w: 5, h: 4 },
    { n: 'أوضة نوم', w: 4, h: 3.5 },
    { n: 'أوضة أطفال', w: 3.5, h: 3 },
    { n: 'سفرة', w: 4, h: 3.5 },
    { n: 'مطبخ', w: 3.5, h: 3 },
    { n: 'حمام', w: 2.2, h: 1.8 },
    { n: 'أوضة ضيوف', w: 4.5, h: 4 },
    { n: 'مكتب', w: 3.5, h: 3 },
    { n: 'بلكونة', w: 3, h: 1.5 },
    { n: 'طرقة', w: 4, h: 1.4 }
  ];

  /* ---------------- الحالة ---------------- */
  var KEY = 'maqas.v1';
  var state = load();
  var ui = { view: 'home', roomId: null, selected: null, cat: 'bed', zoom: 1, panX: 0, panY: 0, dragging: null };

  function uid(p) { return (p || 'id') + Math.random().toString(36).slice(2, 8); }

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var d = JSON.parse(raw);
        if (d && Array.isArray(d.rooms)) return d;
      }
    } catch (e) {}
    return { project: '', rooms: [] };
  }
  var saveTimer = null;
  function save() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () {
      try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
    }, 120);
  }

  function room(id) {
    for (var i = 0; i < state.rooms.length; i++) if (state.rooms[i].id === id) return state.rooms[i];
    return null;
  }
  function area(r) { return (r.w / 100) * (r.h / 100); }
  function fmt(n) { return (Math.round(n * 100) / 100).toString(); }
  function m(cm) { return fmt(cm / 100) + ' م'; }

  var $ = function (id) { return document.getElementById(id); };
  var canvas = $('plan');
  var ctx = canvas.getContext('2d');

  /* ---------------- التنقل بين الشاشات ---------------- */
  function show(view) {
    ui.view = view;
    $('toast').hidden = true;
    $('view-home').hidden = view !== 'home';
    $('view-room').hidden = view !== 'room';
    $('btn-back').hidden = view === 'home';
    $('topbar-sub').textContent = view === 'home' ? 'تصميم الأوض بالمقاسات' : (room(ui.roomId) ? room(ui.roomId).name : '');
    window.scrollTo(0, 0);
  }

  /* ---------------- الشاشة الرئيسية ---------------- */
  function renderHome() {
    var list = $('rooms-list');
    list.innerHTML = '';
    var empty = state.rooms.length === 0;
    $('home-empty').hidden = !empty;
    $('btn-export').disabled = empty;
    $('project-name').value = state.project || '';

    var totalArea = 0;
    state.rooms.forEach(function (r) { totalArea += area(r); });
    $('project-meta').textContent = empty
      ? 'لسه مفيش أوض'
      : state.rooms.length + ' أوضة · ' + fmt(totalArea) + ' م² إجمالي';

    state.rooms.forEach(function (r) {
      var card = document.createElement('button');
      card.className = 'room-card';
      card.type = 'button';
      card.innerHTML =
        '<div class="room-thumb"></div>' +
        '<div class="room-card-body">' +
          '<div class="room-card-name"></div>' +
          '<div class="room-card-meta"></div>' +
        '</div>' +
        '<span class="room-card-go"><svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></span>';
      card.querySelector('.room-card-name').textContent = r.name;
      card.querySelector('.room-card-meta').textContent =
        fmt(r.w / 100) + ' × ' + fmt(r.h / 100) + ' م · ' + fmt(area(r)) + ' م² · ' +
        r.items.length + (r.items.length === 1 ? ' قطعة' : ' قطع');
      card.addEventListener('click', function () { openRoom(r.id); });
      list.appendChild(card);
      drawThumb(card.querySelector('.room-thumb'), r);
    });
  }

  /* صورة صغيرة للأوضة في الكارت */
  function drawThumb(host, r) {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var size = 58;
    var c = document.createElement('canvas');
    c.width = size * dpr; c.height = size * dpr;
    var g = c.getContext('2d');
    g.scale(dpr, dpr);
    g.clearRect(0, 0, size, size);
    var pad = 6;
    var s = Math.min((size - pad * 2) / r.w, (size - pad * 2) / r.h);
    var ox = (size - r.w * s) / 2, oy = (size - r.h * s) / 2;
    g.fillStyle = '#ffffff';
    g.fillRect(ox, oy, r.w * s, r.h * s);
    g.strokeStyle = '#8d938a'; g.lineWidth = 2;
    g.strokeRect(ox, oy, r.w * s, r.h * s);
    g.fillStyle = '#cfd6cc';
    r.items.forEach(function (it) {
      g.fillRect(ox + it.x * s, oy + it.y * s, it.w * s, it.h * s);
    });
    host.appendChild(c);
  }

  /* ---------------- نافذة الأوضة ---------------- */
  var dlgMode = 'new';
  function openRoomDialog(mode) {
    dlgMode = mode;
    var r = mode === 'edit' ? room(ui.roomId) : null;
    $('dialog-title').textContent = mode === 'edit' ? 'تعديل الأوضة' : 'أوضة جديدة';
    $('in-name').value = r ? r.name : '';
    $('in-w').value = r ? fmt(r.w / 100) : '4';
    $('in-h').value = r ? fmt(r.h / 100) : '3.5';
    $('btn-dialog-delete').hidden = mode !== 'edit';
    $('dialog-error').hidden = true;
    renderPresets();
    openOverlay('dialog');
    setTimeout(function () { if (mode === 'new') $('in-name').focus(); }, 60);
  }

  function renderPresets() {
    var box = $('room-presets');
    box.innerHTML = '';
    ROOM_PRESETS.forEach(function (p) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip';
      b.textContent = p.n;
      b.addEventListener('click', function () {
        $('in-name').value = p.n;
        $('in-w').value = fmt(p.w);
        $('in-h').value = fmt(p.h);
        box.querySelectorAll('.chip').forEach(function (c) { c.classList.remove('on'); });
        b.classList.add('on');
      });
      box.appendChild(b);
    });
  }

  function saveRoomDialog() {
    var name = $('in-name').value.trim() || 'أوضة';
    var w = parseFloat($('in-w').value);
    var h = parseFloat($('in-h').value);
    var err = $('dialog-error');
    if (!isFinite(w) || !isFinite(h) || w < 1 || h < 1 || w > 20 || h > 20) {
      err.textContent = 'اكتب المقاس بالمتر بين 1 و 20 (مثال: 4.25)';
      err.hidden = false;
      return;
    }
    var W = Math.round(w * 100), H = Math.round(h * 100);
    if (dlgMode === 'edit') {
      var r = room(ui.roomId);
      r.name = name; r.w = W; r.h = H;
      clampItems(r);
      save(); renderHome(); openRoom(r.id);
    } else {
      var nr = { id: uid('r'), name: name, w: W, h: H, items: [] };
      state.rooms.push(nr);
      save(); renderHome(); closeOverlay(); openRoom(nr.id);
      return;
    }
    closeOverlay();
  }

  /* لو المقاس صغّر، رجّع العفش جوه */
  function clampItems(r) {
    r.items.forEach(function (it) {
      if (it.x + it.w > r.w) it.x = Math.max(0, r.w - it.w);
      if (it.y + it.h > r.h) it.y = Math.max(0, r.h - it.h);
    });
  }

  /* ---------------- الطبقات (شيت / نافذة) ---------------- */
  function openOverlay(which) {
    if (which === 'library') {
      $('library-backdrop').hidden = false;
      $('library-sheet').hidden = false;
    } else {
      $('dialog-backdrop').hidden = false;
      $('room-dialog').hidden = false;
    }
  }
  function closeOverlay() {
    $('library-backdrop').hidden = true;
    $('library-sheet').hidden = true;
    $('dialog-backdrop').hidden = true;
    $('room-dialog').hidden = true;
  }
  var toastTimer = null;
  function toast(msg) {
    var t = $('toast');
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.hidden = true; }, 2200);
  }

  /* ---------------- محرر الأوضة ---------------- */
  function openRoom(id) {
    ui.roomId = id;
    ui.selected = null;
    ui.zoom = 1; ui.panX = 0; ui.panY = 0;
    show('room');
    var r = room(id);
    $('room-title').textContent = r.name;
    $('room-dims').textContent = fmt(r.w / 100) + ' × ' + fmt(r.h / 100) + ' م · ' + fmt(area(r)) + ' م²';
    sizeStage(r);
    updateSelBar();
    requestAnimationFrame(function () { resizeCanvas(); drawPlan(); });
  }

  function currentRoom() { return room(ui.roomId); }

  /* ارتفاع مسرح الرسم على مقاس الأوضة نفسها */
  function sizeStage(r) {
    var stage = $('stage');
    var w = Math.min(window.innerWidth, 640) - 28;
    var h = Math.round(w * (r.h / r.w)) + 100;
    h = Math.max(230, Math.min(h, Math.round(window.innerHeight * 0.58)));
    stage.style.height = h + 'px';
  }

  var dpr = 1, cw = 0, ch = 0;
  function resizeCanvas() {
    var stage = $('stage');
    var rect = stage.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 3);
    cw = Math.round(rect.width);
    ch = Math.round(rect.height);
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);
    canvas.style.width = cw + 'px';
    canvas.style.height = ch + 'px';
  }

  /* تحويل إحداثيات */
  var view = { s: 1, ox: 0, oy: 0 };

  function computeView(zoom, panX, panY) {
    var r = currentRoom();
    if (!r || !cw) return { s: 1, ox: 0, oy: 0 };
    var padX = 34, padY = 34;
    var base = Math.min((cw - padX * 2) / (r.w + WALL * 2), (ch - padY * 2) / (r.h + WALL * 2));
    var s = base * zoom;
    return {
      s: s,
      ox: (cw - (r.w + WALL * 2) * s) / 2 + WALL * s + panX,
      oy: (ch - (r.h + WALL * 2) * s) / 2 + WALL * s + panY
    };
  }

  function fitView() {
    var r = currentRoom();
    if (!r || !cw) return;
    var v0 = computeView(ui.zoom, 0, 0);
    var maxX = Math.max(0, ((r.w + WALL * 2) * v0.s - cw) / 2 + 30);
    var maxY = Math.max(0, ((r.h + WALL * 2) * v0.s - ch) / 2 + 30);
    ui.panX = Math.max(-maxX, Math.min(maxX, ui.panX));
    ui.panY = Math.max(-maxY, Math.min(maxY, ui.panY));
    view = computeView(ui.zoom, ui.panX, ui.panY);
  }
  function toScreenX(x) { return view.ox + x * view.s; }
  function toScreenY(y) { return view.oy + y * view.s; }
  function toWorldX(px) { return (px - view.ox) / view.s; }
  function toWorldY(py) { return (py - view.oy) / view.s; }

  function roundRect(g, x, y, w, h, r) {
    r = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
    g.beginPath();
    g.moveTo(x + r, y);
    g.lineTo(x + w - r, y);
    g.quadraticCurveTo(x + w, y, x + w, y + r);
    g.lineTo(x + w, y + h - r);
    g.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    g.lineTo(x + r, y + h);
    g.quadraticCurveTo(x, y + h, x, y + h - r);
    g.lineTo(x, y + r);
    g.quadraticCurveTo(x, y, x + r, y);
    g.closePath();
  }

  function fitText(g, text, maxW, fs) {
    if (maxW < 10) return '';
    g.font = '600 ' + fs + 'px "Segoe UI",Tahoma,system-ui,sans-serif';
    var w0 = g.measureText(text).width;
    if (w0 <= maxW) return text;
    var f2 = Math.max(7, fs * (maxW / w0));
    if (f2 > 7.1) {
      g.font = '600 ' + f2.toFixed(1) + 'px "Segoe UI",Tahoma,system-ui,sans-serif';
      if (g.measureText(text).width <= maxW) return text;
    }
    var t = text;
    while (t.length > 1 && g.measureText(t + '…').width > maxW) t = t.slice(0, -1);
    return t + '…';
  }

  function isRug(it) { return ((LIB_BY_KEY[it.k] || {}).shape === 'rug'); }
  function drawOrder(items) {
    var rugs = [], rest = [];
    items.forEach(function (it) { (isRug(it) ? rugs : rest).push(it); });
    return rugs.concat(rest);
  }

  function drawPlan() {
    var r = currentRoom();
    if (!r) return;
    fitView();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cw, ch);
    ctx.fillStyle = '#eeece4';
    ctx.fillRect(0, 0, cw, ch);

    var X = toScreenX(0), Y = toScreenY(0), W = r.w * view.s, H = r.h * view.s;
    var wallPx = WALL * view.s;

    // أرضية الأوضة
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(X, Y, W, H);

    // شبكة خفيفة كل 25 سم
    if (view.s * GRID > 9) {
      ctx.strokeStyle = '#eceae2';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (var gx = GRID; gx < r.w; gx += GRID) {
        var px = Math.round(toScreenX(gx)) + .5;
        ctx.moveTo(px, Y); ctx.lineTo(px, Y + H);
      }
      for (var gy = GRID; gy < r.h; gy += GRID) {
        var py = Math.round(toScreenY(gy)) + .5;
        ctx.moveTo(X, py); ctx.lineTo(X + W, py);
      }
      ctx.stroke();
    }

    // الحيطة
    ctx.fillStyle = '#2f322c';
    ctx.fillRect(X - wallPx, Y - wallPx, W + wallPx * 2, H + wallPx * 2);
    ctx.fillStyle = '#fdfcf8';
    ctx.fillRect(X, Y, W, H);

    // العفش (السجادة الأول عشان متغطيش حاجة)
    drawOrder(r.items).forEach(function (it) { drawItem(it, it === ui.selected); });

    // مقاسات الأوضة
    drawRoomDims(r, X, Y, W, H, wallPx);
  }

  function drawItem(it, selected) {
    paintItem(ctx, it, selected, view.s, view.ox, view.oy, 11);
  }

  function drawRoomDims(r, X, Y, W, H, wallPx) {
    ctx.save();
    ctx.strokeStyle = '#9aa093';
    ctx.fillStyle = '#6b7064';
    ctx.lineWidth = 1;
    var off = wallPx + 16;
    var fs = 11.5;
    ctx.font = '600 ' + fs + 'px "Segoe UI",Tahoma,system-ui,sans-serif';

    // العرض تحت
    var yb = Y + H + off;
    line(X, yb, X + W, yb);
    tick(X, yb); tick(X + W, yb);
    var txt = fmt(r.w / 100) + ' م';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.direction = 'rtl';
    var tw = ctx.measureText(txt).width;
    ctx.fillStyle = '#eeece4';
    ctx.fillRect(X + W / 2 - tw / 2 - 4, yb - fs * .8, tw + 8, fs * 1.6);
    ctx.fillStyle = '#5d6358';
    ctx.fillText(txt, X + W / 2, yb);

    // الطول على الشمال
    var xl = X - off;
    line(xl, Y, xl, Y + H);
    tick(xl, Y, true); tick(xl, Y + H, true);
    var txt2 = fmt(r.h / 100) + ' م';
    var tw2 = ctx.measureText(txt2).width;
    ctx.save();
    ctx.translate(xl, Y + H / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = '#eeece4';
    ctx.fillRect(-tw2 / 2 - 4, -fs * .8, tw2 + 8, fs * 1.6);
    ctx.fillStyle = '#5d6358';
    ctx.fillText(txt2, 0, 0);
    ctx.restore();
    ctx.restore();

    function line(a, b, c, d) { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, d); ctx.stroke(); }
    function tick(a, b, vert) {
      ctx.beginPath();
      if (vert) { ctx.moveTo(a - 4, b); ctx.lineTo(a + 4, b); }
      else { ctx.moveTo(a, b - 4); ctx.lineTo(a, b + 4); }
      ctx.stroke();
    }
  }

  /* ---------------- اللمس: سحب / تكبير / تحريك ---------------- */
  var pointers = {};
  var gesture = null;

  function localPoint(e) {
    var rect = canvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  function hitTest(wx, wy) {
    var r = currentRoom();
    if (!r) return null;
    var list = drawOrder(r.items);
    for (var i = list.length - 1; i >= 0; i--) {
      var it = list[i];
      if (wx >= it.x && wx <= it.x + it.w && wy >= it.y && wy <= it.y + it.h) return it;
    }
    return null;
  }

  canvas.addEventListener('pointerdown', function (e) {
    canvas.setPointerCapture(e.pointerId);
    var p = localPoint(e);
    pointers[e.pointerId] = p;

    var ids = Object.keys(pointers);
    if (ids.length === 2) {
      var a = pointers[ids[0]], b = pointers[ids[1]];
      gesture = {
        type: 'pinch',
        d0: Math.hypot(a.x - b.x, a.y - b.y),
        z0: ui.zoom,
        cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2
      };
      return;
    }
    if (ids.length > 2) return;

    var wx = toWorldX(p.x), wy = toWorldY(p.y);
    var hit = hitTest(wx, wy);
    if (hit) {
      select(hit);
      gesture = { type: 'drag', item: hit, dx: wx - hit.x, dy: wy - hit.y, moved: false, sx: p.x, sy: p.y };
    } else {
      gesture = { type: 'pan', x: p.x, y: p.y, moved: false };
    }
  });

  canvas.addEventListener('pointermove', function (e) {
    if (!pointers[e.pointerId]) return;
    pointers[e.pointerId] = localPoint(e);
    var ids = Object.keys(pointers);

    if (gesture && gesture.type === 'pinch' && ids.length >= 2) {
      var a = pointers[ids[0]], b = pointers[ids[1]];
      var d = Math.hypot(a.x - b.x, a.y - b.y);
      if (gesture.d0 > 0) {
        var wx = (gesture.cx - view.ox) / view.s;
        var wy = (gesture.cy - view.oy) / view.s;
        var z = gesture.z0 * (d / gesture.d0);
        ui.zoom = Math.max(0.7, Math.min(4, z));
        var v = computeView(ui.zoom, 0, 0);
        ui.panX = gesture.cx - v.ox - wx * v.s;
        ui.panY = gesture.cy - v.oy - wy * v.s;
        drawPlan();
      }
      return;
    }

    var p = pointers[e.pointerId];
    if (!gesture) return;

    if (gesture.type === 'drag') {
      if (!gesture.moved && Math.hypot(p.x - gesture.sx, p.y - gesture.sy) < 4) return;
      gesture.moved = true;
      var r = currentRoom();
      var it = gesture.item;
      it.x = toWorldX(p.x) - gesture.dx;
      it.y = toWorldY(p.y) - gesture.dy;
      snapToWalls(it, r);
      drawPlan();
    } else if (gesture.type === 'pan') {
      var dx = p.x - gesture.x, dy = p.y - gesture.y;
      if (Math.abs(dx) + Math.abs(dy) > 3) gesture.moved = true;
      ui.panX += dx; ui.panY += dy;
      gesture.x = p.x; gesture.y = p.y;
      drawPlan();
    }
  });

  function endPointer(e) {
    delete pointers[e.pointerId];
    var ids = Object.keys(pointers);
    if (ids.length < 2 && gesture && gesture.type === 'pinch') {
      var rest = ids.length ? pointers[ids[0]] : { x: 0, y: 0 };
      gesture = { type: 'pan', x: rest.x, y: rest.y, moved: true };
      return;
    }
    if (ids.length === 0) {
      if (gesture && gesture.type === 'drag' && gesture.moved) { save(); renderHome(); }
      if (gesture && gesture.type === 'pan' && !gesture.moved) {
        var r = currentRoom();
        if (r) { ui.selected = null; updateSelBar(); drawPlan(); }
      }
      gesture = null;
    }
  }
  canvas.addEventListener('pointerup', endPointer);
  canvas.addEventListener('pointercancel', endPointer);

  canvas.addEventListener('wheel', function (e) {
    e.preventDefault();
    ui.zoom = Math.max(0.7, Math.min(4, ui.zoom * (e.deltaY < 0 ? 1.12 : 0.9)));
    drawPlan();
  }, { passive: false });

  function snapToWalls(it, r) {
    var G = 5;
    if (it.x < SNAP_WALL) it.x = 0;
    else if (it.x + it.w > r.w - SNAP_WALL) it.x = r.w - it.w;
    else it.x = Math.round(it.x / G) * G;

    if (it.y < SNAP_WALL) it.y = 0;
    else if (it.y + it.h > r.h - SNAP_WALL) it.y = r.h - it.h;
    else it.y = Math.round(it.y / G) * G;

    it.x = Math.max(0, Math.min(r.w - it.w, it.x));
    it.y = Math.max(0, Math.min(r.h - it.h, it.y));
    if (it.x + it.w > r.w) it.x = Math.max(0, r.w - it.w);
    if (it.y + it.h > r.h) it.y = Math.max(0, r.h - it.h);
  }

  /* ---------------- الاختيار وأدوات القطعة ---------------- */
  function select(it) {
    ui.selected = it;
    updateSelBar();
    drawPlan();
  }

  function updateSelBar() {
    var it = ui.selected;
    var bar = $('selbar');
    if (!it) {
      bar.hidden = true;
      document.body.classList.remove('has-sel');
      return;
    }
    bar.hidden = false;
    document.body.classList.add('has-sel');
    $('sel-name').textContent = it.name;
    $('sel-dims').textContent = fmt(it.w) + ' × ' + fmt(it.h) + ' سم';
  }

  $('btn-rotate').addEventListener('click', function () {
    var it = ui.selected, r = currentRoom();
    if (!it) return;
    var cx = it.x + it.w / 2, cy = it.y + it.h / 2;
    var t = it.w; it.w = it.h; it.h = t;
    it.x = cx - it.w / 2; it.y = cy - it.h / 2;
    snapToWalls(it, r);
    updateSelBar(); drawPlan(); save(); renderHome();
  });

  function resizeItem(delta) {
    var it = ui.selected, r = currentRoom();
    if (!it) return;
    var nw = Math.max(MIN_SIZE, it.w + delta);
    if (it.x + nw > r.w) nw = Math.max(MIN_SIZE, r.w - it.x);
    it.w = nw;
    snapToWalls(it, r);
    updateSelBar(); drawPlan(); save(); renderHome();
  }
  $('btn-wider').addEventListener('click', function () { resizeItem(10); });
  $('btn-narrower').addEventListener('click', function () { resizeItem(-10); });

  $('btn-delete').addEventListener('click', function () {
    var r = currentRoom(), it = ui.selected;
    if (!it) return;
    r.items = r.items.filter(function (x) { return x !== it; });
    ui.selected = null;
    updateSelBar(); drawPlan(); save(); renderHome();
    toast('اتشالت');
  });

  /* ---------------- مكتبة العفش ---------------- */
  function catForRoom(name) {
    if (/نوم/.test(name)) return 'bed';
    if (/حمام/.test(name)) return 'bath';
    if (/مطبخ/.test(name)) return 'kitchen';
    if (/سفرة/.test(name)) return 'dining';
    if (/مكتب|دراس/.test(name)) return 'study';
    return 'living';
  }

  function openLibrary() {
    var r = currentRoom();
    ui.cat = catForRoom(r ? r.name : '');
    renderLibrary();
    openOverlay('library');
  }

  function renderLibrary() {
    var chips = $('library-chips');
    chips.innerHTML = '';
    CATS.forEach(function (c) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip' + (c.k === ui.cat ? ' on' : '');
      b.textContent = c.n;
      b.addEventListener('click', function () { ui.cat = c.k; renderLibrary(); });
      chips.appendChild(b);
    });

    var grid = $('library-grid');
    grid.innerHTML = '';
    LIB.filter(function (f) { return f.cat === ui.cat; }).forEach(function (f) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'lib-item';
      b.innerHTML = '<span class="lib-icon"><svg viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="12" rx="2"/></svg></span>' +
        '<span class="lib-text"><span class="lib-name"></span><span class="lib-size"></span></span>';
      b.querySelector('.lib-name').textContent = f.n;
      b.querySelector('.lib-size').textContent = f.w + ' × ' + f.h + ' سم';
      b.addEventListener('click', function () { addItem(f); });
      grid.appendChild(b);
    });
  }

  function addItem(f) {
    var r = currentRoom();
    if (!r) return;
    var w = Math.min(f.w, r.w), h = Math.min(f.h, r.h);
    var pos = findSpot(r, w, h);
    var it = { id: uid('i'), k: f.k, name: f.n, x: pos.x, y: pos.y, w: w, h: h };
    r.items.push(it);
    closeOverlay();
    select(it);
    drawPlan(); save(); renderHome();
    toast(f.n + ' اتضاف — اسحبه لمكانه');
    $('stage-hint').classList.add('gone');
  }

  function findSpot(r, w, h) {
    var step = 10;
    for (var y = 0; y + h <= r.h; y += step) {
      for (var x = 0; x + w <= r.w; x += step) {
        if (!overlaps(r, x, y, w, h)) return { x: x, y: y };
      }
    }
    return { x: Math.max(0, Math.round((r.w - w) / 2)), y: Math.max(0, Math.round((r.h - h) / 2)) };
  }
  function overlaps(r, x, y, w, h) {
    return r.items.some(function (it) {
      return !(x + w <= it.x || it.x + it.w <= x || y + h <= it.y || it.y + it.h <= y);
    });
  }

  /* ---------------- رسم عام (للمعاينة والـ PDF) ---------------- */
  function paintItem(g, it, sel, s, ox, oy, fsBase) {
    var x = ox + it.x * s, y = oy + it.y * s, w = it.w * s, h = it.h * s;
    var lib = LIB_BY_KEY[it.k] || {};
    var shape = lib.shape || 'rect';

    g.save();
    if (shape === 'rug') {
      g.setLineDash([6, 5]);
      g.fillStyle = 'rgba(196,184,150,.20)';
      g.strokeStyle = '#b9ac86';
      g.lineWidth = 1.5;
      roundRect(g, x, y, w, h, 4); g.fill(); g.stroke();
      g.restore();
      return;
    }
    g.fillStyle = sel ? '#dcebe2' : '#eef0ea';
    g.strokeStyle = sel ? '#1f6f4a' : '#7d8479';
    g.lineWidth = sel ? 2.2 : 1.4;

    if (shape === 'l') {
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + w, y);
      g.lineTo(x + w, y + h);
      g.lineTo(x + w - h * .45, y + h);
      g.lineTo(x + w - h * .45, y + h * .45);
      g.lineTo(x, y + h * .45);
      g.closePath();
      g.fill(); g.stroke();
    } else {
      roundRect(g, x, y, w, h, Math.min(5, w / 6, h / 6));
      g.fill(); g.stroke();
    }

    if (shape === 'bed' && h > 22) {
      g.fillStyle = sel ? '#c9e0d3' : '#e0e4db';
      var ph = Math.min(h * .22, 26);
      roundRect(g, x + 3, y + 3, w - 6, ph, 3); g.fill();
    } else if (shape === 'sofa' && h > 20) {
      g.fillStyle = sel ? '#c9e0d3' : '#e0e4db';
      var bh = Math.min(h * .2, 14);
      roundRect(g, x + 2, y + 2, w - 4, bh, 3); g.fill();
    }

    var innerW = w - 8, innerH = h - 6;
    var base = fsBase || 11;
    var fs = Math.min(base, Math.max(7, Math.min(w * .19, h * .42)));
    if (innerH >= fs + 4 && innerW > 18) {
      g.fillStyle = sel ? '#12462f' : '#3a3d36';
      var t = fitText(g, it.name, innerW, fs);
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      var cx = x + w / 2, cy = y + h / 2;
      var two = h >= fs * 3.1 && w >= fs * 5.4;
      if (two) {
        g.font = '600 ' + fs + 'px "Segoe UI",Tahoma,system-ui,sans-serif';
        g.direction = 'rtl';
        g.fillText(t, cx, cy - fs * .55);
        g.font = '400 ' + (fs - 1.5) + 'px "Segoe UI",Tahoma,system-ui,sans-serif';
        g.fillStyle = sel ? '#3f7a5d' : '#8b9188';
        g.direction = 'ltr';
        g.fillText(fmt(it.w) + '×' + fmt(it.h), cx, cy + fs * .75);
        g.direction = 'rtl';
      } else {
        g.direction = 'rtl';
        g.fillText(t, cx, cy);
      }
    }
    g.restore();
  }

  /* يرسم الأوضة كاملة جوه مستطيل محدد */
  function drawPlanInto(g, r, box, opt) {
    opt = opt || {};
    var pad = opt.pad || 52;
    var s = Math.min((box.w - pad * 2) / (r.w + WALL * 2), (box.h - pad * 2) / (r.h + WALL * 2));
    var ox = box.x + (box.w - (r.w + WALL * 2) * s) / 2 + WALL * s;
    var oy = box.y + (box.h - (r.h + WALL * 2) * s) / 2 + WALL * s;
    var X = ox, Y = oy, W = r.w * s, H = r.h * s, wallPx = WALL * s;

    g.save();
    g.fillStyle = '#fdfcf8';
    g.fillRect(X, Y, W, H);

    if (s * GRID > 7) {
      g.strokeStyle = '#eeece4';
      g.lineWidth = 1;
      g.beginPath();
      for (var gx = GRID; gx < r.w; gx += GRID) {
        g.moveTo(Math.round(ox + gx * s) + .5, Y);
        g.lineTo(Math.round(ox + gx * s) + .5, Y + H);
      }
      for (var gy = GRID; gy < r.h; gy += GRID) {
        g.moveTo(X, Math.round(oy + gy * s) + .5);
        g.lineTo(X + W, Math.round(oy + gy * s) + .5);
      }
      g.stroke();
    }

    g.fillStyle = '#2f322c';
    g.fillRect(X - wallPx, Y - wallPx, W + wallPx * 2, H + wallPx * 2);
    g.fillStyle = '#fdfcf8';
    g.fillRect(X, Y, W, H);

    var fsF = Math.max(10, Math.min(26, s * 9));
    drawOrder(r.items).forEach(function (it) { paintItem(g, it, false, s, ox, oy, fsF); });

    // مقاسات الأوضة
    var fs = Math.max(14, Math.min(30, s * 15));
    g.font = '600 ' + fs + 'px "Segoe UI",Tahoma,system-ui,sans-serif';
    g.direction = 'rtl';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.strokeStyle = '#9aa093';
    g.lineWidth = 1.2;

    var yb = Y + H + wallPx + fs * 1.5;
    g.beginPath(); g.moveTo(X, yb); g.lineTo(X + W, yb); g.stroke();
    g.beginPath(); g.moveTo(X, yb - 5); g.lineTo(X, yb + 5); g.stroke();
    g.beginPath(); g.moveTo(X + W, yb - 5); g.lineTo(X + W, yb + 5); g.stroke();
    var t1 = fmt(r.w / 100) + ' م';
    var tw1 = g.measureText(t1).width;
    g.fillStyle = '#ffffff';
    g.fillRect(X + W / 2 - tw1 / 2 - 6, yb - fs, tw1 + 12, fs * 2);
    g.fillStyle = '#4b5046';
    g.fillText(t1, X + W / 2, yb);

    var xl = X - wallPx - fs * 1.5;
    g.beginPath(); g.moveTo(xl, Y); g.lineTo(xl, Y + H); g.stroke();
    g.beginPath(); g.moveTo(xl - 5, Y); g.lineTo(xl + 5, Y); g.stroke();
    g.beginPath(); g.moveTo(xl - 5, Y + H); g.lineTo(xl + 5, Y + H); g.stroke();
    var t2 = fmt(r.h / 100) + ' م';
    var tw2 = g.measureText(t2).width;
    g.save();
    g.translate(xl, Y + H / 2);
    g.rotate(-Math.PI / 2);
    g.fillStyle = '#ffffff';
    g.fillRect(-tw2 / 2 - 6, -fs, tw2 + 12, fs * 2);
    g.fillStyle = '#4b5046';
    g.fillText(t2, 0, 0);
    g.restore();
    g.restore();
  }

  /* ---------------- صفحات الـ PDF ---------------- */
  var PW = 1240, PH = 1754; // A4 عند 150 dpi

  function newPage() {
    var c = document.createElement('canvas');
    c.width = PW; c.height = PH;
    var g = c.getContext('2d');
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, PW, PH);
    g.direction = 'rtl';
    g.textBaseline = 'alphabetic';
    return { c: c, g: g };
  }

  function txt(g, s, x, y, o) {
    o = o || {};
    g.font = (o.weight || 400) + ' ' + (o.size || 24) + 'px "Segoe UI",Tahoma,system-ui,sans-serif';
    g.fillStyle = o.color || '#1c1d1a';
    g.textAlign = o.align || 'right';
    g.direction = o.ltr ? 'ltr' : 'rtl';
    g.fillText(s, x, y);
  }

  function brandFooter(g, page, total) {
    g.strokeStyle = '#e3e0d8';
    g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(70, PH - 96); g.lineTo(PW - 70, PH - 96); g.stroke();
    txt(g, 'مقاس — تصميم الأوض بالمقاسات', 70, PH - 58, { size: 20, color: '#8a8f84', align: 'left' });
    txt(g, 'صفحة ' + page + ' من ' + total, PW - 70, PH - 58, { size: 20, color: '#8a8f84' });
  }

  function headerBlock(g, title, sub) {
    g.fillStyle = '#1f6f4a';
    g.fillRect(PW - 70 - 60, 78, 60, 8);
    txt(g, title, PW - 70, 168, { size: 46, weight: 700 });
    if (sub) txt(g, sub, PW - 70, 214, { size: 22, color: '#6b6f68' });
    g.strokeStyle = '#e3e0d8';
    g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(70, 250); g.lineTo(PW - 70, 250); g.stroke();
  }

  function furnitureList(g, r, top) {
    var counts = {};
    var order = [];
    r.items.forEach(function (it) {
      var key = it.k + '|' + it.w + 'x' + it.h;
      if (!counts[key]) { counts[key] = { name: it.name, w: it.w, h: it.h, n: 0 }; order.push(key); }
      counts[key].n++;
    });
    if (!order.length) return top;
    txt(g, 'قائمة العفش', PW - 70, top, { size: 26, weight: 700 });
    var y = top + 46;
    var col = 0, rowsPerCol = 7;
    var shown = order.slice(0, rowsPerCol * 2);
    var hidden = order.length - shown.length;
    if (hidden > 0) {
      var lastY = y + (shown.length % rowsPerCol === 0 ? rowsPerCol - 1 : (shown.length % rowsPerCol) - 1) * 40;
      txt(g, 'و ' + hidden + ' قطعة تانية', 70, lastY + 46, { size: 20, color: '#8a8f84', align: 'left' });
    }
    shown.forEach(function (k, i) {
      var o = counts[k];
      var colX = col === 0 ? PW - 70 : PW / 2 + 10;
      var lineY = y + (i % rowsPerCol) * 40;
      txt(g, '•  ' + o.name + (o.n > 1 ? '  ×' + o.n : ''), colX, lineY, { size: 22, color: '#33362f' });
      txt(g, o.w + '×' + o.h + ' سم', colX - 520, lineY, { size: 20, color: '#8a8f84', ltr: true, align: 'left' });
      if (i % rowsPerCol === rowsPerCol - 1) col++;
    });
    return y + rowsPerCol * 40;
  }

  function renderRoomPage(r, page, total) {
    var p = newPage(), g = p.g;
    var sub = (state.project ? state.project + '  ·  ' : '') +
      'الطول ' + fmt(r.w / 100) + ' م × العرض ' + fmt(r.h / 100) + ' م  ·  المساحة ' + fmt(area(r)) + ' م²';
    headerBlock(g, r.name, sub);
    drawPlanInto(g, r, { x: 70, y: 280, w: PW - 140, h: 980 });
    furnitureList(g, r, 1290);
    brandFooter(g, page, total);
    return p.c;
  }

  function renderSummaryPage(page, total) {
    var p = newPage(), g = p.g;
    headerBlock(g, 'ملخص المشروع', state.project || 'مشروع بدون اسم');
    var d = new Date().toLocaleDateString('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' });
    txt(g, d, 70, 168, { size: 20, color: '#8a8f84', align: 'left' });

    var y = 340;
    txt(g, 'الأوضة', PW - 70, y, { size: 22, weight: 700, color: '#6b6f68' });
    txt(g, 'المقاس', PW - 70 - 430, y, { size: 22, weight: 700, color: '#6b6f68', align: 'center' });
    txt(g, 'المساحة', PW - 70 - 700, y, { size: 22, weight: 700, color: '#6b6f68', align: 'center' });
    txt(g, 'القطع', 70, y, { size: 22, weight: 700, color: '#6b6f68', align: 'left' });
    y += 14;
    g.strokeStyle = '#e3e0d8'; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(70, y); g.lineTo(PW - 70, y); g.stroke();

    var sumArea = 0;
    state.rooms.forEach(function (r) {
      y += 56;
      sumArea += area(r);
      txt(g, r.name, PW - 70, y, { size: 24, color: '#1c1d1a' });
      txt(g, fmt(r.w / 100) + ' × ' + fmt(r.h / 100) + ' م', PW - 70 - 430, y, { size: 22, color: '#33362f', align: 'center' });
      txt(g, fmt(area(r)) + ' م²', PW - 70 - 700, y, { size: 22, color: '#33362f', align: 'center' });
      txt(g, String(r.items.length), 70, y, { size: 22, color: '#33362f', align: 'left' });
      g.strokeStyle = '#f0eee7';
      g.beginPath(); g.moveTo(70, y + 18); g.lineTo(PW - 70, y + 18); g.stroke();
    });

    y += 70;
    g.fillStyle = '#e8f1ec';
    roundRect(g, 70, y - 40, PW - 140, 84, 16); g.fill();
    txt(g, 'إجمالي المساحة', PW - 100, y + 14, { size: 26, weight: 700, color: '#1f6f4a' });
    txt(g, fmt(sumArea) + ' م²', 100, y + 14, { size: 26, weight: 700, color: '#1f6f4a', align: 'left', ltr: true });

    brandFooter(g, page, total);
    return p.c;
  }

  /* ---------------- تكوين ملف PDF من غير مكتبات ---------------- */
  function jpegFromCanvas(c, q) {
    var dataUrl = c.toDataURL('image/jpeg', q || 0.84);
    var b64 = dataUrl.slice(dataUrl.indexOf(',') + 1);
    var bin = atob(b64);
    var arr = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return arr;
  }

  function buildPdf(pages) {
    var enc = new TextEncoder();
    var chunks = [], len = 0;
    function push(p) {
      var b = (typeof p === 'string') ? enc.encode(p) : p;
      chunks.push(b); len += b.length;
    }
    var n = pages.length;
    var numObjs = 2 + n * 3;
    var offsets = new Array(numObjs + 1);

    push('%PDF-1.4\n');
    push(new Uint8Array([0x25, 0xE2, 0xE3, 0xCF, 0xD3, 0x0A]));

    function obj(id, body) {
      offsets[id] = len;
      push(id + ' 0 obj\n');
      if (Array.isArray(body)) body.forEach(push); else push(body);
      push('\nendobj\n');
    }

    var kids = [];
    for (var i = 0; i < n; i++) kids.push((3 + i * 3) + ' 0 R');
    obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
    obj(2, '<< /Type /Pages /Kids [' + kids.join(' ') + '] /Count ' + n + ' >>');

    pages.forEach(function (pg, i) {
      var pid = 3 + i * 3, iid = pid + 1, cid = pid + 2;
      obj(pid, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + pg.w + ' ' + pg.h + '] ' +
        '/Resources << /XObject << /Im0 ' + iid + ' 0 R >> >> /Contents ' + cid + ' 0 R >>');

      offsets[iid] = len;
      push(iid + ' 0 obj\n');
      push('<< /Type /XObject /Subtype /Image /Width ' + pg.pw + ' /Height ' + pg.ph +
        ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + pg.jpeg.length + ' >>\nstream\n');
      push(pg.jpeg);
      push('\nendstream\nendobj\n');

      var cs = 'q ' + pg.w + ' 0 0 ' + pg.h + ' 0 0 cm /Im0 Do Q';
      obj(cid, '<< /Length ' + cs.length + ' >>\nstream\n' + cs + '\nendstream');
    });

    var xrefPos = len;
    push('xref\n0 ' + (numObjs + 1) + '\n0000000000 65535 f \n');
    for (var id = 1; id <= numObjs; id++) {
      push(String(offsets[id]).padStart(10, '0') + ' 00000 n \n');
    }
    push('trailer\n<< /Size ' + (numObjs + 1) + ' /Root 1 0 R >>\nstartxref\n' + xrefPos + '\n%%EOF\n');

    var out = new Uint8Array(len);
    var off = 0;
    chunks.forEach(function (c) { out.set(c, off); off += c.length; });
    return out;
  }

  var exporting = false;
  function exportPdf() {
    if (!state.rooms.length) { toast('ضيف أوضة الأول'); return; }
    if (exporting) return;
    exporting = true;
    toast('بجهّز الـ PDF…');
    setTimeout(function () {
      try {
        var totalPages = state.rooms.length + 1;
        var pages = [];
        var summary = renderSummaryPage(1, totalPages);
        pages.push({ w: 595.28, h: 841.89, pw: PW, ph: PH, jpeg: jpegFromCanvas(summary) });
        state.rooms.forEach(function (r, i) {
          var c = renderRoomPage(r, i + 2, totalPages);
          pages.push({ w: 595.28, h: 841.89, pw: PW, ph: PH, jpeg: jpegFromCanvas(c) });
        });
        var bytes = buildPdf(pages);
        var blob = new Blob([bytes], { type: 'application/pdf' });
        var url = URL.createObjectURL(blob);
        var name = (state.project || 'مقاس').replace(/[\\/:*?"<>|\n]/g, '').trim().slice(0, 40) || 'مقاس';
        var a = document.createElement('a');
        a.href = url;
        a.download = name + '.pdf';
        a.rel = 'noopener';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 90000);
        toast('الـ PDF نزل على جهازك');
      } catch (err) {
        toast('حصلت مشكلة في تكوين الـ PDF');
      } finally {
        exporting = false;
      }
    }, 60);
  }

  /* ---------------- الأزرار ---------------- */
  $('project-name').addEventListener('input', function () {
    state.project = this.value;
    save();
  });

  $('btn-add-room').addEventListener('click', function () { openRoomDialog('new'); });
  $('btn-empty-add').addEventListener('click', function () { openRoomDialog('new'); });
  $('btn-edit-room').addEventListener('click', function () { openRoomDialog('edit'); });
  $('btn-dialog-save').addEventListener('click', saveRoomDialog);
  $('btn-dialog-cancel').addEventListener('click', closeOverlay);
  $('dialog-backdrop').addEventListener('click', closeOverlay);
  $('library-backdrop').addEventListener('click', closeOverlay);
  $('btn-close-library').addEventListener('click', closeOverlay);

  $('btn-dialog-delete').addEventListener('click', function () {
    var r = currentRoom();
    if (!r) return;
    state.rooms = state.rooms.filter(function (x) { return x.id !== r.id; });
    save();
    closeOverlay();
    ui.roomId = null;
    show('home');
    renderHome();
    toast('الأوضة اتشالت');
  });

  $('btn-back').addEventListener('click', function () {
    save();
    ui.selected = null;
    updateSelBar();
    show('home');
    renderHome();
  });

  $('btn-open-library').addEventListener('click', openLibrary);
  $('btn-zoom-in').addEventListener('click', function () {
    ui.zoom = Math.min(4, ui.zoom * 1.35); drawPlan();
  });
  $('btn-zoom-out').addEventListener('click', function () {
    ui.zoom = Math.max(0.7, ui.zoom / 1.35); drawPlan();
  });
  $('btn-fit').addEventListener('click', function () {
    ui.zoom = 1; ui.panX = 0; ui.panY = 0; drawPlan();
  });
  $('btn-export').addEventListener('click', exportPdf);
  $('btn-export-top').addEventListener('click', function () {
    if (ui.view === 'room') {
      var r = currentRoom();
      if (r && !r.items.length) { toast('حط عفش في الأوضة الأول'); return; }
    }
    exportPdf();
  });

  window.addEventListener('resize', function () {
    if (ui.view === 'room') { var rr = currentRoom(); if (rr) sizeStage(rr); resizeCanvas(); drawPlan(); }
  });
  window.addEventListener('orientationchange', function () {
    setTimeout(function () { if (ui.view === 'room') { resizeCanvas(); drawPlan(); } }, 250);
  });

  // مفتاح Enter في النافذة يحفظ
  ['in-name', 'in-w', 'in-h'].forEach(function (id) {
    $(id).addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); saveRoomDialog(); }
    });
  });

  /* ---------------- البداية ---------------- */
  renderHome();
  show('home');

  if (!localStorage.getItem(KEY)) {
    // أول مرة: نوريه إيه اللي يعمله
    setTimeout(function () { toast('ابدأ بأول أوضة واكتب مقاسها بالمتر'); }, 600);
  }

})();
