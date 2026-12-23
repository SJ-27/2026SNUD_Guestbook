/*!
 * 무주소 아트웍 만들기 (SNUD 2026) — 폰용 단순 생성기
 * ---------------------------------------------------------------------------
 * 빌드 도구 없이 쓰는 정적 파일 묶음입니다. 필요한 것:
 *   artwork/muju-renderer.js   무주소 렌더러 (먼저 불러옵니다)
 *   artwork/artwork.js         이 파일
 *   artwork/artwork.css        화면 스타일 (.ma 아래에만 적용)
 *   artwork/fonts/...woff2     캡션의 「無住所」 세 글자용 글꼴 (Noto Sans KR, OFL)
 *
 * 쓰는 법
 *   <div id="artApp"></div>
 *   <script src="artwork/muju-renderer.js"></script>
 *   <script src="artwork/artwork.js"></script>
 *   <script>MujuArtwork.mount('#artApp')</script>
 *
 * 문구와 해시태그는 아래 MujuArtwork.CONFIG 한 곳에서 바꿉니다.
 * 화면: 빈 판에서 시작합니다. 도구 세 개(글자 추가, 글자 잇기, 옮기기)와 「처음부터」,
 *       「저장하고 공유하기」 시트. 글자 모양과 잇기 규칙은 무주소 에디터를 따릅니다.
 */
(function (global) {
  'use strict';

  var scriptSrc = (document.currentScript && document.currentScript.src) || '';

  var CONFIG = {
    // 자료 위치. 비워 두면 이 파일이 있는 폴더를 씁니다.
    base: '',
    // ── 문구 (초안, 사이트 운영팀 확인 필요) ──
    title: '나만의 무주소 아트웍',
    hashtag: '#무주소아트웍',
    account: '@snudesignweek',
    captionLeft: '무주소 無住所',
    captionSub: 'SNU DESIGN WEEK 2026',
    shareText: '#무주소아트웍 #SNUD2026 @snudesignweek',
    fileName: 'mujuso-artwork',
    // 터치할 때마다 이 차례대로 다음 글자가 나타납니다(한글, 한자 짝이 있어야 선으로 이을 수 있어요).
    sequence: [['mu', 'hangul'], ['ju', 'hangul'], ['so', 'hangul'], ['mu', 'hanja'], ['ju', 'hanja'], ['so', 'hanja']],
    // 스타일은 하나로 고정합니다(무주소 에디터 단위, 판 폭 1080 기준).
    style: { colorway: 'mono', boxSize: 100, patternScale: 2.2 },
    text: {
      tools: ['글자 추가', '글자 잇기', '옮기기'],
      hintMore: '글자를 더 누르면 면이 커져요.',
      endFace: '이 면 끝내기',
      hints: ['화면을 눌러 보세요.', '감쌀 글자를 차례로 눌러 보세요.', '글자를 끌어 옮겨 보세요.'],
      restart: '처음부터',
      undo: '뒤로가기',
      done: '저장하고 공유하기',
      format: [],  // 스토리 9:16 한 가지만 남겨서 고르는 버튼을 두지 않습니다
      formatOne: '아트웍 생성 완료!',
      guide: '스토리에 {account} 태그와 {hashtag} 해시태그를 함께 달아 주세요.',
      save: '이미지만 저장하기',
      share: '인스타 스토리에 공유',
      close: '닫기',
      making: '이미지를 만드는 중이에요. 잠시 뒤 다시 눌러 주세요.',
      saved: '이미지를 저장했습니다. 인스타그램에서 스토리를 열고 저장한 이미지를 골라 주세요.',
      copied: '해시태그를 복사했습니다. 스토리에 붙여 넣어 주세요.',
      noShare: '이 기기에서는 바로 공유할 수 없어요. 이미지를 저장한 뒤 인스타그램에서 올려 주세요.'
    }
  };

  // 배색은 렌더러와 같은 네 벌입니다(흰 바탕이 기본).
  var COLORS = [
    { id: 'mono', label: '흰색', bg: '#FFFFFF', ink: '#121212' },
    { id: 'light', label: '밝은 회색', bg: '#D8D8D8', ink: '#121212' },
    { id: 'gray', label: '회색', bg: '#8C8C8C', ink: '#FFFFFF' },
    { id: 'reverse', label: '검정', bg: '#000000', ink: '#FFFFFF' }
  ];

  // 저장 판형. band = 아래 캡션 자리(그래픽은 그 위에만 놓입니다).
  var FORMATS = [
    { id: 'story', w: 1080, h: 1920, band: 300, pad: 72 }
  ];

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function fill(s) {
    return s.replace('{account}', CONFIG.account).replace('{hashtag}', CONFIG.hashtag);
  }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function baseUrl() {
    if (CONFIG.base) return CONFIG.base.replace(/\/?$/, '/');
    return scriptSrc ? scriptSrc.replace(/[^/]*$/, '') : 'artwork/';
  }

  var SYM = new Image();
  SYM.src = baseUrl() + '../../img/symbol.svg';
  var fontsReady = null;
  function loadFonts() {
    if (fontsReady) return fontsReady;
    var jobs = [];
    try {
      var ff = new FontFace('MujuHanja', 'url(' + baseUrl() + 'fonts/noto-sans-kr-700-hanja.woff2)', { weight: '700' });
      jobs.push(SYM.decode ? SYM.decode().catch(function () {}) : Promise.resolve());
      jobs.push(ff.load().then(function (f) { document.fonts.add(f); }).catch(function () {}));
    } catch (e) { /* FontFace 없는 브라우저 */ }
    if (document.fonts && document.fonts.load) {
      jobs.push(document.fonts.load('700 40px Pretendard').catch(function () {}));
      jobs.push(document.fonts.load('500 40px Pretendard').catch(function () {}));
    }
    fontsReady = Promise.all(jobs);
    return fontsReady;
  }

  /* 에디터 시안을 판형에 옮깁니다. 글자 자리만 비율대로 늘리고 줄이며,
     글자 상자는 정사각 그대로 둡니다. 면은 글자 모서리를 잇기 때문에 저절로 따라옵니다. */
  function fitToFormat(src, fmt, from) {
    var d = clone(src);
    var cw = (from && from.w) || (src.canvas && src.canvas.w) || 1080;
    var ch = (from && from.h) || (src.canvas && src.canvas.h) || 1920;
    var artH = fmt.h - fmt.band;
    d.canvas = { w: fmt.w, h: fmt.h };
    d.modules.forEach(function (m) {
      m.x = m.x / cw * fmt.w;
      m.y = m.y / ch * artH;
    });
    return d;
  }

  function clampModule(m, fmt, size) {
    var h = size / 2 + fmt.pad * 0.35;
    m.x = Math.max(h, Math.min(fmt.w - h, m.x));
    m.y = Math.max(h, Math.min(fmt.h - fmt.band - h * 0.6, m.y));
  }

  function drawCaption(ctx, fmt, color, px) {
    var s = px;
    var x = fmt.pad * s;
    var big = (fmt.id === 'story' ? 46 : 38) * s;
    var small = (fmt.id === 'story' ? 28 : 24) * s;
    var yBase = (fmt.h - fmt.band + (fmt.id === 'story' ? 120 : 62)) * s;
    ctx.save();
    ctx.fillStyle = color.ink;
    ctx.textBaseline = 'alphabetic';
    if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
    if (SYM.complete && SYM.naturalWidth) { var sh = 56 * s, sw = sh * 53.4 / 71.5; ctx.drawImage(SYM, x, yBase - big - 14 * s - sh, sw, sh); }
    ctx.font = '700 ' + big + 'px Pretendard, MujuHanja, "Noto Sans KR", sans-serif';
    ctx.fillText(CONFIG.captionLeft, x, yBase);
    ctx.font = '500 ' + small + 'px Pretendard, "Noto Sans KR", sans-serif';
    ctx.fillText(CONFIG.captionSub, x, yBase + small * 1.7);
    ctx.textAlign = 'right';
    ctx.fillText(CONFIG.hashtag, (fmt.w - fmt.pad) * s, yBase);
    ctx.fillText(CONFIG.account, (fmt.w - fmt.pad) * s, yBase + small * 1.7);
    ctx.textAlign = 'left';
    ctx.font = '700 ' + (36 * s) + 'px Pretendard, "Noto Sans KR", sans-serif';
    ctx.fillText(CONFIG.topLabel || '무주소 아트웍', x, (fmt.pad + 36) * s);
    ctx.restore();
  }

  /* 한 장 그리기 — 화면 미리보기와 저장 그림이 모두 이것을 거칩니다 */
  function paint(canvas, data, st, cssW, ratio) {
    var fmt = FORMATS[st.format];
    var color = COLORS[st.color];
    var r = new global.MujuRenderer(canvas, data, {
      width: cssW, pixelRatio: ratio, colorway: color.id,
      boxSize: st.boxSize, patternScale: st.patternScale
    });
    var px = canvas.width / fmt.w;
    drawCaption(canvas.getContext('2d'), fmt, color, px);
    return { renderer: r, px: px };
  }


  /* 여러 글자 상자를 한꺼번에 감싸는 면(볼록 껍질). 꼭짓점은 글자 모서리를 가리키므로
     글자를 옮기면 면도 따라옵니다(에디터의 면과 같은 방식). */
  function bandVerts(list, size) {
    var pts = [];
    list.forEach(function (m) {
      ['tl', 'tr', 'br', 'bl'].forEach(function (c) {
        var h = size / 2;
        pts.push({ x: m.x + (c[1] === 'l' ? -h : h), y: m.y + (c[0] === 't' ? -h : h), moduleId: m.id, corner: c });
      });
    });
    pts.sort(function (p, q) { return p.x - q.x || p.y - q.y; });
    function cross(o, p, q) { return (p.x - o.x) * (q.y - o.y) - (p.y - o.y) * (q.x - o.x); }
    var lo = [], up = [];
    pts.forEach(function (p) {
      while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop();
      lo.push(p);
    });
    pts.slice().reverse().forEach(function (p) {
      while (up.length >= 2 && cross(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop();
      up.push(p);
    });
    var hull = lo.slice(0, -1).concat(up.slice(0, -1));
    return hull.map(function (p) { return { moduleId: p.moduleId, corner: p.corner }; });
  }

  function mount(target, opts) {
    if (opts) Object.keys(opts).forEach(function (k) { CONFIG[k] = opts[k]; });
    var root = typeof target === 'string' ? document.querySelector(target) : target;
    if (!root) throw new Error('MujuArtwork: 넣을 자리를 찾지 못했습니다.');
    if (root.__mujuArtwork) { root.__mujuArtwork.refresh(); return root.__mujuArtwork; }
    if (!global.MujuRenderer) throw new Error('MujuArtwork: muju-renderer.js 를 먼저 불러와 주세요.');

    var T = CONFIG.text;
    var S = CONFIG.style;
    var colorIdx = Math.max(0, COLORS.findIndex(function (c) { return c.id === S.colorway; }));
    var st = {
      tool: 0, format: 0, color: colorIdx,
      boxSize: S.boxSize, patternScale: S.patternScale,
      mods: [],   // 글자 {id, cat, kind, x, y, n(만든 차례)}
      lines: [],  // 선: 같은 글자의 한글, 한자 짝 {a, b}
      faces: [],  // 면: 여러 글자를 감싼 면 {ids: [글자 id…]}
      next: 0, uid: 0, pick: null, sheet: false
    };
    var dpr = Math.min(2, global.devicePixelRatio || 1);
    var drag = null;
    var prepared = null;

    root.classList.add('ma');
    root.setAttribute('aria-label', CONFIG.title);
    root.innerHTML = '';

    // ── 그림 칸 ──
    var stage = el('div', 'ma-stage');
    var topBtns = el('div', 'ma-topbtns');
    var bUndo = el('button', 'ma-text ma-undo', T.undo || '뒤로가기'); bUndo.type = 'button';
    bUndo.onclick = undo;
    var bRestart = el('button', 'ma-text ma-restart', T.restart); bRestart.type = 'button';
    bRestart.onclick = restart;
    topBtns.appendChild(bUndo); topBtns.appendChild(bRestart);
    stage.appendChild(topBtns);
    var hist = [];
    function snap() { hist.push(JSON.stringify({ mods: st.mods, lines: st.lines, faces: st.faces, next: st.next })); if (hist.length > 100) hist.shift(); }
    function undo() {
      if (!hist.length) return;
      var h = JSON.parse(hist.pop());
      st.mods = h.mods; st.lines = h.lines; st.faces = h.faces; st.next = h.next; st.pick = null; st.chain = null;
      if (!st.mods.length) st.tool = 0;
      update();
    }
    var cv = el('canvas', 'ma-canvas');
    cv.setAttribute('aria-label', '아트웍 판');
    stage.appendChild(cv);
    var hint = el('p', 'ma-hint');
    stage.appendChild(hint);
    // 잇는 중에는 안내 옆에 「이 면 끝내기」가 보입니다(빈 곳을 누르는 방법은 알기 어려워서).
    var bEnd = el('button', 'ma-text ma-endface', T.endFace); bEnd.type = 'button';
    bEnd.onclick = function () { st.pick = null; st.chain = null; update(); };
    root.appendChild(stage);

    // ── 아래: 도구 세 개 + 버튼 하나 ──
    var dock = el('div', 'ma-dock');
    var tools = el('div', 'ma-tools');
    T.tools.forEach(function (label, i) {
      var b = el('button', 'ma-tool', label); b.type = 'button';
      b.onclick = function () { st.tool = i; st.pick = null; st.chain = null; update(); };
      tools.appendChild(b);
    });
    dock.appendChild(tools);
    var bDone = el('button', 'ma-btn ma-main', T.done); bDone.type = 'button';
    bDone.onclick = function () { if (st.mods.length) openSheet(true); };
    dock.appendChild(bDone);
    root.appendChild(dock);

    // ── 저장하고 공유하기 시트 ──
    var scrim = el('div', 'ma-scrim');
    var sheet = el('div', 'ma-sheet');
    sheet.setAttribute('role', 'dialog');
    var fmts = el('div', 'ma-formats');
    T.format.forEach(function (label, i) {
      var b = el('button', 'ma-text', label); b.type = 'button';
      b.onclick = function () { setFormat(i); };
      fmts.appendChild(b);
    });
    // 판형이 하나뿐이면 고르는 버튼 대신 저장 크기만 글자로 적어 둡니다(시트 머리 왼쪽이 비지 않게).
    if (!T.format.length) fmts.appendChild(el('span', 'ma-fmt-one', T.formatOne || '스토리 1080×1920'));
    var bClose = el('button', 'ma-text ma-close', T.close); bClose.type = 'button';
    bClose.onclick = function () { openSheet(false); };
    var sheetTop = el('div', 'ma-sheet-top');
    sheetTop.appendChild(fmts); sheetTop.appendChild(bClose);
    sheet.appendChild(sheetTop);
    sheet.appendChild(el('p', 'ma-guide', fill(T.guide)));
    var msg = el('p', 'ma-msg'); msg.setAttribute('aria-live', 'polite');
    sheet.appendChild(msg);
    var bShare = el('button', 'ma-btn ma-main', T.share); bShare.type = 'button';
    var bSave = el('button', 'ma-text ma-save', T.save); bSave.type = 'button';
    bShare.onclick = share;
    bSave.onclick = save;
    var copyRow = el('div', 'ma-copyrow');
    var bLink = el('button', 'ma-btn ma-sub', '링크 복사'); bLink.type = 'button';
    var bTag = el('button', 'ma-btn ma-sub', '태그 복사'); bTag.type = 'button';
    function copyText(btn, text, label) {
      var done = function () { btn.textContent = '복사했어요'; setTimeout(function () { btn.textContent = label; }, 1500); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done).catch(function () { fallbackCopy(text); done(); });
      else { fallbackCopy(text); done(); }
    }
    function fallbackCopy(text) { var t = document.createElement('textarea'); t.value = text; t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); } catch (e) {} t.remove(); }
    bLink.onclick = function () { copyText(bLink, CONFIG.eventUrl || (location.origin + location.pathname), '링크 복사'); };
    bTag.onclick = function () { copyText(bTag, CONFIG.hashtag + ' ' + CONFIG.account, '태그 복사'); };
    copyRow.appendChild(bLink); copyRow.appendChild(bTag);
    sheet.appendChild(bShare); sheet.appendChild(copyRow); sheet.appendChild(bSave);
    scrim.onclick = function () { openSheet(false); }; // 바깥을 누르면 닫힙니다
    root.appendChild(scrim); root.appendChild(sheet);

    function openSheet(on) {
      st.sheet = on; msg.textContent = '';
      if (on && typeof CONFIG.onShare === 'function') {
        try { var th = document.createElement('canvas'); paint(th, buildData(), st, 240, 1); CONFIG.onShare({ img: th.toDataURL('image/jpeg', 0.6), count: st.mods.length }); } catch (e) {}
      }
      if (on) {
        var can = canShareFiles();
        bShare.hidden = false;
        bSave.className = 'ma-text ma-save';
        prepare();
      }
      update();
    }

    // ── 그림 데이터 만들기 (렌더러 형식) ──
    function byId(id) { for (var i = 0; i < st.mods.length; i++) if (st.mods[i].id === id) return st.mods[i]; return null; }
    function lineOf(id) { for (var i = 0; i < st.lines.length; i++) if (st.lines[i].a === id || st.lines[i].b === id) return st.lines[i]; return null; }
    function buildData() {
      var fmt = FORMATS[st.format];
      var layers = [];
      st.lines.forEach(function (l) {
        var a = byId(l.a), b = byId(l.b);
        var hg = a.kind === 'hangul' ? a : b, hj = hg === a ? b : a;
        layers.push({ n: Math.max(a.n, b.n), pair: { id: 'p' + hg.id, cat: hg.cat, hangulId: hg.id, hanjaId: hj.id } });
      });
      st.mods.forEach(function (m) {
        if (lineOf(m.id)) return;
        var p = { id: 's' + m.id, cat: m.cat };
        p[m.kind === 'hangul' ? 'hangulId' : 'hanjaId'] = m.id;
        layers.push({ n: m.n, pair: p });
      });
      layers.sort(function (x, y) { return y.n - x.n; }); // 나중에 만든 것이 위
      return {
        version: 1, canvas: { w: fmt.w, h: fmt.h }, boxSize: st.boxSize, patternScale: st.patternScale,
        colorway: COLORS[st.color].id,
        modules: st.mods.map(function (m) { return { id: m.id, cat: m.cat, kind: m.kind, x: m.x, y: m.y }; }),
        pairs: layers.map(function (l) { return l.pair; }),
        order: layers.map(function (l) { return l.pair.id; }),
        polygons: st.faces.map(function (f, i) {
          return { id: 'poly' + i, verts: bandVerts(f.ids.map(byId), st.boxSize), ordered: true };
        })
      };
    }

    // ── 그리기 ──
    function fitSize() {
      var fmt = FORMATS[st.format];
      // 위 44px은 「처음부터」 자리, 아래 16px은 여백, 안내가 보이면 56px(줄 높이 44 + 간격 12)을 더 비웁니다.
      var bw = stage.clientWidth - 32, bh = stage.clientHeight - 60 - (hint.hidden ? 0 : 56);
      if (bw <= 0 || bh <= 0) return 0;
      return Math.floor(Math.min(bw, bh * fmt.w / fmt.h));
    }
    function draw() {
      var w = fitSize();
      if (!w) return;
      var out = paint(cv, buildData(), st, w, dpr);
      var mark = (drag && drag.m) || (st.pick && byId(st.pick));
      if (mark) {
        var ctx = cv.getContext('2d');
        var size = st.boxSize * out.px * 1.5;
        ctx.save();
        ctx.strokeStyle = COLORS[st.color].ink;
        ctx.lineWidth = 2 * dpr;
        ctx.setLineDash(st.pick ? [6 * dpr, 4 * dpr] : []);
        ctx.strokeRect(mark.x * out.px - size / 2, mark.y * out.px - size / 2, size, size);
        ctx.restore();
      }
    }
    function update() {
      tools.childNodes.forEach(function (b, i) { b.classList.toggle('on', i === st.tool); b.setAttribute('aria-pressed', i === st.tool); });
      fmts.childNodes.forEach(function (b, i) { b.classList.toggle('on', i === st.format); });
      // 처음에는 「화면을 눌러 보세요」 한 줄만 보입니다.
      var empty = !st.mods.length;
      tools.style.visibility = empty ? 'hidden' : '';
      bDone.style.visibility = empty ? 'hidden' : '';
      bRestart.hidden = empty;
      bUndo.hidden = !hist.length;
      topBtns.hidden = empty && !hist.length;
      var picking = !empty && st.tool === 1 && st.pick;
      hint.textContent = empty ? T.hints[0] : (st.tool === 0 ? '' : (picking ? T.hintMore : T.hints[st.tool]));
      if (picking) hint.appendChild(bEnd);
      hint.hidden = !hint.textContent;
      root.classList.toggle('ma-empty', empty);
      root.classList.toggle('ma-sheet-on', st.sheet);
      cv.style.cursor = st.tool === 2 ? 'grab' : 'pointer';
      draw();
    }

    function restart() {
      if (st.mods.length) snap();
      st.mods = []; st.lines = []; st.faces = []; st.next = 0; st.pick = null; st.chain = null; st.tool = 0;
      update();
    }

    function setFormat(i) {
      if (i === st.format) return;
      var from = FORMATS[st.format], to = FORMATS[i];
      var fh = from.h - from.band, th = to.h - to.band;
      st.mods.forEach(function (m) {
        m.x = m.x / from.w * to.w; m.y = m.y / fh * th;
        clampModule(m, to, st.boxSize);
      });
      st.format = i;
      update();
      prepare();
    }

    // ── 손가락 동작 ──
    function toFrame(e) {
      var r = cv.getBoundingClientRect();
      var k = FORMATS[st.format].w / r.width;
      return { x: (e.clientX - r.left) * k, y: (e.clientY - r.top) * k, k: k };
    }
    function hit(p) {
      var reach = Math.max(st.boxSize * 0.75, 26 * p.k);
      var best = null, bd = Infinity;
      st.mods.forEach(function (m) {
        var d = Math.hypot(m.x - p.x, m.y - p.y);
        if (d < bd) { bd = d; best = m; }
      });
      return best && bd <= reach ? best : null;
    }
    function addGlyph(p) {
      var seq = CONFIG.sequence[st.next % CONFIG.sequence.length];
      var m = { id: 'm' + (++st.uid), cat: seq[0], kind: seq[1], x: p.x, y: p.y, n: st.uid };
      clampModule(m, FORMATS[st.format], st.boxSize);
      st.mods.push(m);
      st.next++;
    }
    function link(a, b) {
      // 잇기는 더하기만 합니다. 이미 이어진 것을 다시 눌러도 풀지 않고, 면은 계속 겹쳐 쌓입니다.
      var same = function (l) { return (l.a === a.id && l.b === b.id) || (l.a === b.id && l.b === a.id); };
      if (st.lines.some(same)) return;
      if (st.chain && st.faces.indexOf(st.chain) >= 0 && st.chain.ids.indexOf(b.id) >= 0) return;
      // 이어서 누르는 중이면 같은 글자의 한글과 한자도 선 대신 방금 만든 면을 넓혀 세 글자 이상을 한 면으로 감쌉니다.
      if (st.chain && st.faces.indexOf(st.chain) >= 0 && st.chain.ids.indexOf(a.id) >= 0) { st.chain.ids.push(b.id); return; }
      // 에디터 규칙: 선은 같은 글자의 한글과 한자 짝 사이에만, 글자마다 하나씩.
      if (a.cat === b.cat && a.kind !== b.kind && !lineOf(a.id) && !lineOf(b.id)) { st.lines.push({ a: a.id, b: b.id }); return; }
      st.chain = { ids: [a.id, b.id] }; st.faces.push(st.chain);
    }
    cv.addEventListener('pointerdown', function (e) {
      if (st.sheet) return;
      e.preventDefault();
      var p = toFrame(e);
      if (st.tool === 0) { snap(); addGlyph(p); update(); return; }
      var m = hit(p);
      if (st.tool === 1) {
        if (!m || m.id === st.pick) { st.pick = null; st.chain = null; }
        else if (!st.pick) st.pick = m.id;
        else { var before = JSON.stringify([st.lines, st.faces]); snap(); link(byId(st.pick), m); if (JSON.stringify([st.lines, st.faces]) === before) hist.pop(); st.pick = m.id; } // 방금 누른 글자에서 계속 이어 갑니다
        update(); return;
      }
      if (!m) return;
      cv.setPointerCapture(e.pointerId);
      snap();
      drag = { m: m, dx: m.x - p.x, dy: m.y - p.y, id: e.pointerId, x0: m.x, y0: m.y };
      draw();
    });
    cv.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var p = toFrame(e);
      drag.m.x = p.x + drag.dx; drag.m.y = p.y + drag.dy;
      clampModule(drag.m, FORMATS[st.format], st.boxSize);
      draw();
    });
    function endDrag(e) {
      if (!drag || e.pointerId !== drag.id) return;
      if (drag.m.x === drag.x0 && drag.m.y === drag.y0) hist.pop();
      drag = null; update();
    }
    cv.addEventListener('pointerup', endDrag);
    cv.addEventListener('pointercancel', endDrag);

    // ── 저장과 공유 ──
    function canShareFiles() {
      try {
        var f = new File([new Blob(['x'], { type: 'image/png' })], 'x.png', { type: 'image/png' });
        return !!(navigator.canShare && navigator.share && navigator.canShare({ files: [f] }));
      } catch (e) { return false; }
    }
    function exportBlob() {
      var fmt = FORMATS[st.format];
      var off = document.createElement('canvas');
      paint(off, buildData(), st, fmt.w, 1);
      return new Promise(function (res) { off.toBlob(res, 'image/png'); });
    }
    function fileName() {
      return CONFIG.fileName + '-' + FORMATS[st.format].id + '.png';
    }
    function prepare() {
      prepared = null;
      if (!st.sheet) return;
      exportBlob().then(function (blob) {
        prepared = { file: new File([blob], fileName(), { type: 'image/png' }) };
      });
    }
    function save() {
      var go = function (file) {
        var a = document.createElement('a');
        var url = URL.createObjectURL(file);
        a.href = url; a.download = file.name;
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
        msg.textContent = T.saved;
      };
      if (prepared) go(prepared.file);
      else exportBlob().then(function (b) { go(new File([b], fileName(), { type: 'image/png' })); });
    }
    function share() {
      if (!canShareFiles()) { save(); msg.textContent = T.noShare; return; }
      if (!prepared) { msg.textContent = T.making; prepare(); return; }
      var copied = false;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(CONFIG.shareText).then(function () { copied = true; }).catch(function () {});
      }
      navigator.share({ files: [prepared.file] }).then(function () {
        msg.textContent = copied ? T.copied : '';
      }).catch(function (err) {
        if (err && err.name === 'AbortError') return;
        msg.textContent = T.noShare;
      });
    }

    // ── 확인용으로 바깥에서 부를 수 있는 것 ──
    var api = {
      refresh: function () { draw(); },
      state: st, config: CONFIG,
      tool: function (i) { st.tool = i; st.pick = null; st.chain = null; update(); },
      tap: function (x, y) { // 판 좌표(폭 1080)로 누른 것처럼
        var r = cv.getBoundingClientRect(), k = r.width / FORMATS[st.format].w;
        var ev = { clientX: r.left + x * k, clientY: r.top + y * k, pointerId: 99, preventDefault: function () {} };
        if (st.tool === 0) { addGlyph(toFrame(ev)); update(); return; }
        var m = hit(toFrame(ev));
        if (st.tool === 1) {
          if (!m || m.id === st.pick) { st.pick = null; st.chain = null; }
          else if (!st.pick) st.pick = m.id;
          else { link(byId(st.pick), m); st.pick = m.id; } // 방금 누른 글자에서 계속 이어 갑니다
          update();
        }
      },
      openSheet: openSheet, setFormat: setFormat, restart: restart,
      exportBlob: exportBlob
    };
    root.__mujuArtwork = api;

    if (global.ResizeObserver) new ResizeObserver(function () { draw(); }).observe(stage);
    else global.addEventListener('resize', draw);

    loadFonts().then(function () { draw(); if (api.onready) api.onready(api); });
    update();
    return api;
  }

  global.MujuArtwork = { mount: mount, CONFIG: CONFIG };
})(typeof window !== 'undefined' ? window : this);
