(function (global) {
  'use strict';

  var scriptSrc = (document.currentScript && document.currentScript.src) || '';

  var CONFIG = {
    title: '무주소 3행시',
    hashtag: '#무주소3행시',
    account: '@snudesignweek',
    captionLeft: '무주소 無住所',
    captionSub: 'SNU DESIGN WEEK 2026',
    shareText: '#무주소3행시 #SNUD2026 @snudesignweek',
    fileName: 'mujuso-3haengsi.png',
    heads: [['mu', '무'], ['ju', '주'], ['so', '소']],
    text: {
      hint: '무, 주, 소로 시작하는 세 줄을 채워 보세요.',
      placeholder: ['무', '주', '소'],
      restart: '처음부터',
      done: '저장하고 공유하기',
      formatOne: '3행시 완료!',
      guide: '스토리에 {account} 태그와 {hashtag} 해시태그를 함께 달아 주세요.',
      save: '이미지만 저장하기',
      share: '인스타 스토리에 공유',
      close: '닫기',
      need: '세 줄을 모두 채워 주세요.',
      making: '이미지를 만드는 중이에요. 잠시 뒤 다시 눌러 주세요.',
      saved: '이미지를 저장했습니다. 인스타그램에서 스토리를 열고 저장한 이미지를 골라 주세요.',
      copied: '해시태그를 복사했습니다. 스토리에 붙여 넣어 주세요.',
      noShare: '이 기기에서는 바로 공유할 수 없어요. 이미지를 저장한 뒤 인스타그램에서 올려 주세요.'
    }
  };

  var FMT = { w: 1080, h: 1440, band: 250, pad: 72 };
  var INK = '#121212', BG = '#FFFFFF';
  var BOX = 150, FONT = 60, LH = 1.42, GAP = 96, MAXLEN = 40;

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function fill(s) { return s.replace('{account}', CONFIG.account).replace('{hashtag}', CONFIG.hashtag); }
  function baseUrl() { return scriptSrc ? scriptSrc.replace(/[^/]*$/, '') : 'artwork/'; }

  var SYM = new Image();
  SYM.src = baseUrl() + '../../img/symbol.svg';
  var fontsReady = null;
  function loadFonts() {
    if (fontsReady) return fontsReady;
    var jobs = [SYM.decode ? SYM.decode().catch(function () {}) : Promise.resolve()];
    try {
      var ff = new FontFace('MujuHanja', 'url(' + baseUrl() + 'fonts/noto-sans-kr-700-hanja.woff2)', { weight: '700' });
      jobs.push(ff.load().then(function (f) { document.fonts.add(f); }).catch(function () {}));
    } catch (e) {}
    if (document.fonts && document.fonts.load) {
      jobs.push(document.fonts.load('700 40px Pretendard').catch(function () {}));
      jobs.push(document.fonts.load('500 40px Pretendard').catch(function () {}));
    }
    fontsReady = Promise.all(jobs);
    return fontsReady;
  }

  function wrap(ctx, text, maxW) {
    var out = [], line = '';
    var fit = function (t) { return ctx.measureText(t).width <= maxW; };
    text.split(/\s+/).filter(Boolean).forEach(function (tok) {
      var cand = line ? line + ' ' + tok : tok;
      if (fit(cand)) { line = cand; return; }
      if (line) out.push(line);
      line = tok;
      while (!fit(line)) {
        var cut = line.length - 1;
        while (cut > 1 && !fit(line.slice(0, cut))) cut--;
        out.push(line.slice(0, cut)); line = line.slice(cut);
      }
    });
    if (line) out.push(line);
    return out.length ? out : [''];
  }

  function paint(canvas, lines, cssW, ratio) {
    var px = (cssW / FMT.w) * ratio;
    canvas.width = Math.round(FMT.w * px);
    canvas.height = Math.round(FMT.h * px);
    if (cssW) { canvas.style.width = cssW + 'px'; canvas.style.height = (cssW * FMT.h / FMT.w) + 'px'; }
    var ctx = canvas.getContext('2d');
    ctx.setTransform(px, 0, 0, px, 0, 0);
    ctx.fillStyle = BG; ctx.fillRect(0, 0, FMT.w, FMT.h);
    if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';

    var tx = FMT.pad + BOX + 44, maxW = FMT.w - FMT.pad - tx;
    ctx.font = '700 ' + FONT + 'px Pretendard, "Noto Sans KR", sans-serif';
    var blocks = lines.map(function (t) { return wrap(ctx, t || '', maxW); });
    var heights = blocks.map(function (b) { return Math.max(BOX, b.length * FONT * LH); });
    var total = heights.reduce(function (a, b) { return a + b; }, 0) + GAP * 2;
    var y = Math.max(FMT.pad + 20, (FMT.h - FMT.band - total) / 2 + 20);

    blocks.forEach(function (b, i) {
      var h = heights[i], x = FMT.pad;
      ctx.fillStyle = INK; ctx.fillRect(x, y, BOX, BOX);
      ctx.fillStyle = BG;
      ctx.font = '700 ' + Math.round(BOX * 0.62) + 'px Pretendard, "Noto Sans KR", sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(CONFIG.heads[i][1], x + BOX / 2, y + BOX / 2 + BOX * 0.03);
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillStyle = INK;
      ctx.font = '700 ' + FONT + 'px Pretendard, "Noto Sans KR", sans-serif';
      var lh = FONT * LH, ty = y + (b.length === 1 ? BOX / 2 : lh / 2);
      b.forEach(function (ln, k) {
        ctx.globalAlpha = lines[i] ? 1 : 0.18;
        ctx.fillText(lines[i] ? ln : CONFIG.heads[i][1] + '…', tx, ty + k * lh);
      });
      ctx.globalAlpha = 1;
      y += h + GAP;
    });

    var big = 46, small = 28, yBase = FMT.h - FMT.band + 110;
    ctx.fillStyle = INK; ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
    if (SYM.complete && SYM.naturalWidth) { var sh = 56, sw = sh * 53.4 / 71.5; ctx.drawImage(SYM, FMT.pad, yBase - big - 14 - sh, sw, sh); }
    ctx.font = '700 ' + big + 'px Pretendard, MujuHanja, "Noto Sans KR", sans-serif';
    ctx.fillText(CONFIG.captionLeft, FMT.pad, yBase);
    ctx.font = '500 ' + small + 'px Pretendard, "Noto Sans KR", sans-serif';
    ctx.fillText(CONFIG.captionSub, FMT.pad, yBase + small * 1.7);
    ctx.textAlign = 'right';
    ctx.fillText(CONFIG.hashtag, FMT.w - FMT.pad, yBase);
    ctx.fillText(CONFIG.account, FMT.w - FMT.pad, yBase + small * 1.7);
    ctx.textAlign = 'left';
    ctx.font = '700 36px Pretendard, "Noto Sans KR", sans-serif';
    ctx.fillText('무주소 3행시', FMT.pad, FMT.pad + 36);
  }

  function mount(target, opts) {
    if (opts) Object.keys(opts).forEach(function (k) { CONFIG[k] = opts[k]; });
    var root = typeof target === 'string' ? document.querySelector(target) : target;
    if (!root) return null;
    if (root.__mujuPoem) { root.__mujuPoem.refresh(); return root.__mujuPoem; }

    var T = CONFIG.text;
    var st = { lines: ['', '', ''], sheet: false };
    var dpr = Math.min(2, global.devicePixelRatio || 1);
    var prepared = null;

    root.classList.add('ma', 'mp');
    root.innerHTML = '';

    var stage = el('div', 'ma-stage');
    var topBtns = el('div', 'ma-topbtns');
    var bRestart = el('button', 'ma-text ma-restart', T.restart); bRestart.type = 'button';
    bRestart.onclick = function () { st.lines = ['', '', '']; inputs.forEach(function (i) { i.value = ''; }); update(); };
    topBtns.appendChild(bRestart);
    stage.appendChild(topBtns);
    var cv = el('canvas', 'ma-canvas');
    cv.setAttribute('aria-label', '3행시 미리보기');
    stage.appendChild(cv);
    var hint = el('p', 'ma-hint', T.hint);
    stage.appendChild(hint);
    root.appendChild(stage);

    var dock = el('div', 'ma-dock');
    var form = el('div', 'mp-lines');
    var inputs = CONFIG.heads.map(function (h, i) {
      var row = el('label', 'mp-line');
      row.appendChild(el('b', 'mp-head', h[1]));
      var inp = el('input', 'mp-in');
      inp.maxLength = MAXLEN; inp.placeholder = T.placeholder[i] + '로 시작하는 한 줄';
      inp.enterKeyHint = i < 2 ? 'next' : 'done';
      inp.addEventListener('input', function () { st.lines[i] = inp.value.trim(); update(); });
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); if (i < 2) inputs[i + 1].focus(); else inp.blur(); } });
      row.appendChild(inp);
      form.appendChild(row);
      return inp;
    });
    dock.appendChild(form);
    var bDone = el('button', 'ma-btn ma-main', T.done); bDone.type = 'button';
    bDone.onclick = function () { if (ready()) openSheet(true); else { hint.textContent = T.need; hint.hidden = false; } };
    dock.appendChild(bDone);
    root.appendChild(dock);

    var scrim = el('div', 'ma-scrim');
    var sheet = el('div', 'ma-sheet');
    sheet.setAttribute('role', 'dialog');
    var sheetTop = el('div', 'ma-sheet-top');
    var fmts = el('div', 'ma-formats');
    fmts.appendChild(el('span', 'ma-fmt-one', T.formatOne));
    var bClose = el('button', 'ma-text ma-close', T.close); bClose.type = 'button';
    bClose.onclick = function () { openSheet(false); };
    sheetTop.appendChild(fmts); sheetTop.appendChild(bClose);
    sheet.appendChild(sheetTop);
    sheet.appendChild(el('p', 'ma-guide', fill(T.guide)));
    var msg = el('p', 'ma-msg'); msg.setAttribute('aria-live', 'polite');
    sheet.appendChild(msg);
    var bShare = el('button', 'ma-btn ma-main', T.share); bShare.type = 'button';
    var bSave = el('button', 'ma-text ma-save', T.save); bSave.type = 'button';
    bShare.onclick = share; bSave.onclick = save;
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
    scrim.onclick = function () { openSheet(false); };
    root.appendChild(scrim); root.appendChild(sheet);

    function ready() { return st.lines.every(function (l) { return l.length > 0; }); }

    function draw() {
      var r = stage.getBoundingClientRect();
      var cs = getComputedStyle(stage);
      var aw = r.width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      var ah = r.height - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - (hint.hidden ? 0 : 56);
      if (aw <= 0 || ah <= 0) return;
      var w = Math.floor(Math.min(aw, ah * FMT.w / FMT.h));
      paint(cv, st.lines, w, dpr);
    }
    function update() {
      var any = st.lines.some(function (l) { return l; });
      bRestart.hidden = !any; topBtns.hidden = !any;
      hint.textContent = T.hint; hint.hidden = any;
      root.classList.toggle('ma-sheet-on', st.sheet);
      bDone.classList.toggle('mp-off', !ready());
      draw();
    }

    function canShareFiles() {
      try {
        var f = new File([new Blob(['x'], { type: 'image/png' })], 'x.png', { type: 'image/png' });
        return !!(navigator.canShare && navigator.share && navigator.canShare({ files: [f] }));
      } catch (e) { return false; }
    }
    function exportBlob() {
      var off = document.createElement('canvas');
      paint(off, st.lines, FMT.w, 1);
      return new Promise(function (res) { off.toBlob(res, 'image/png'); });
    }
    function prepare() {
      prepared = null;
      if (!st.sheet) return;
      loadFonts().then(exportBlob).then(function (blob) {
        prepared = { file: new File([blob], CONFIG.fileName, { type: 'image/png' }) };
      });
    }
    function openSheet(on) {
      st.sheet = on; msg.textContent = '';
      if (on && typeof CONFIG.onShare === 'function') { try { CONFIG.onShare({ lines: st.lines.slice() }); } catch (e) {} }
      if (on) {
        inputs.forEach(function (i) { i.blur(); });
        var can = canShareFiles();
        bShare.hidden = false;
        bSave.className = 'ma-text ma-save';
        prepare();
      }
      update();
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
      else exportBlob().then(function (b) { go(new File([b], CONFIG.fileName, { type: 'image/png' })); });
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

    var api = { refresh: draw, state: st, config: CONFIG, openSheet: openSheet, exportBlob: exportBlob };
    root.__mujuPoem = api;
    if (global.ResizeObserver) new ResizeObserver(function () { draw(); }).observe(stage);
    else global.addEventListener('resize', draw);
    loadFonts().then(draw);
    update();
    return api;
  }

  global.MujuPoem = { mount: mount, CONFIG: CONFIG };
})(window);
