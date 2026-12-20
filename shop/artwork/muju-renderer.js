/*!
 * MujuRenderer v1.1.0
 * ---------------------------------------------------------------------------
 * 「무주소 無住所」(SNU Design Week 2026) 그래픽 데이터(.json)를 어디서든 그대로
 * 그려주는 독립 렌더러.
 *
 *   의존성 없음 — <script> 한 줄이면 된다
 *   Canvas 2D — 에디터의 renderScene() 을 정적 렌더용으로 옮긴 것
 *   라이브 편집 로직(드래그 히스토리·선택 하이라이트·히트테스트)은 뺐다
 *   polygon-clipping 은 SVG 내보내기 전용이라 여기 없다 (캔버스는 스캔라인
 *   depth-buffer 방식이라 필요 없음)
 *
 * 쓰는 법
 * ---------------------------------------------------------------------------
 *   <canvas id="muju"></canvas>
 *   <script src="muju-renderer.js"></script>
 *   <script>
 *     MujuRenderer.load('무주소그래픽데이터.json', '#muju', { width: 480 });
 *   </script>
 *
 * 조립 애니메이션
 * ---------------------------------------------------------------------------
 *   점 → 선 → 면, 세 막으로 조립된다.
 *
 *     점  글자가 하나씩 «홀로» 놓인다 (order 의 끝에서 order[0] 쪽으로)
 *     선  상자의 테두리와 글자 사이의 다리가 함께 그어지고, 면의 외곽선도 그어진다
 *     면  그렇게 생긴 면에 패턴이 차오른다
 *
 *   opts.revealProgress(0~1) 로 직접 몰거나 .playReveal() 로 자동 재생한다.
 *   값을 안 주면 전부 그려진다.
 *
 *   <canvas id="muju"></canvas>
 *   <script src="muju-renderer.js"></script>
 *   <script>
 *     MujuRenderer.load('무주소그래픽데이터.json', '#muju', {
 *       width: 480,
 *     }).then(r => r.playReveal({
 *       duration: 5200,
 *       stagger: 0.45,
 *       faceStagger: 0.12,
 *       faceOrder: 'layer',   // 면이 차오르는 차례
 *                             // 'out' 안에서 밖으로 · 'in' 밖에서 안으로
 *                             // 'down' 위에서 아래로 · 'big' 넓은 데부터 · 'random' 무작위
 *       scale: true,
 *       loop: true,
 *       hold: 800,
 *     }));
 *   </script>
 *
 *   이 값이 곧 기본값이다 — 애니메이터도 같은 값으로 열린다. 인자를 다 지워도
 *   같은 것이 나오지만, 무엇을 만질 수 있는지 보이도록 적어 둔다.
 *
 * ── 글리프 데이터에 대하여 ──────────────────────────────────────────────
 * 아래 GLYPHS 는 에디터의 data.js 와 «같은 값» 이다. 두 벌을 손으로 맞추면
 * 언젠가 한쪽만 고쳐지므로, 이 파일은 빌드 때 data.js 에서 그대로 떠 온다
 * (scripts/build-mujuso.mjs). 여기서 직접 고치지 말 것.
 */
(function (global) {
  'use strict';

  const GLYPHS = {
    mu: { vb:11.906, paths:[
      "M8.492,1.744L3.273,1.744L3.273,3.691L8.492,3.691ZM1.523,0.376L10.242,0.376L10.242,5.066L1.523,5.066ZM6.832,7.517L6.832,12.251L5.083,12.251L5.083,7.517L-0.483,7.517L-0.483,6.080L12.383,6.080L12.383,7.517",
    ]},
    mu_hanja: { vb:11.906, paths:[
      "M4.231,3.180L3.734,3.180L3.734,4.689L4.231,4.689ZM4.231,6.200L3.734,6.200L3.734,7.695L4.231,7.695ZM4.216,11.935C4.156,11.093 4.080,10.397 3.839,9.561L5.468,9.435C5.664,9.878 5.966,11.175 5.950,11.764C5.197,11.846 4.850,11.878 4.216,11.935M6.403,3.180L5.906,3.180L5.906,4.693L6.403,4.693ZM6.403,6.200L5.906,6.200L5.906,7.695L6.403,7.695ZM8.575,3.180L8.077,3.180L8.077,4.689L8.575,4.689ZM8.575,6.200L8.077,6.200L8.077,7.695L8.575,7.695ZM7.247,11.960C6.991,11.011 6.690,10.245 6.388,9.599L8.017,9.422C8.334,9.973 8.801,10.985 8.997,11.631C8.153,11.783 7.851,11.846 7.247,11.960M12.286,6.213L10.249,6.200L10.249,7.694L11.939,7.694L11.939,9.245L10.521,9.232C11.064,9.859 11.697,10.549 12.195,11.315C11.607,11.606 11.184,11.764 10.611,12.030C10.038,11.137 9.419,10.371 8.816,9.751L10.295,9.232L1.787,9.232L3.251,9.643C2.542,11.093 1.516,11.998 1.516,11.998C1.516,11.998 0.898,11.726 -0.128,11.258C-0.128,11.258 1.033,10.384 1.607,9.232C1.607,9.232 0.521,9.245 0.159,9.245L0.159,7.694L2.059,7.694L2.059,6.200L-0.173,6.213L-0.173,4.681L2.059,4.693L2.059,3.744C1.516,4.269 1.003,4.567 1.003,4.567C1.003,4.567 0.521,4.003 -0.159,3.377C-0.159,3.377 1.350,2.566 2.527,0.535C2.527,0.535 3.462,0.648 4.110,0.731C4.653,0.794 4.276,1.054 4.080,1.250C3.929,1.484 3.763,1.687 3.763,1.687C3.763,1.687 7.775,1.756 11.667,1.687L11.667,3.199L10.249,3.180L10.249,4.693L12.286,4.681",
    ]},
    ju: { vb:11.906, paths:[
      "M11.011,5.311C9.726,5.159 8.719,4.940 7.979,4.638C6.966,4.241 6.288,3.788 5.940,3.294C5.636,3.775 4.947,4.282 3.858,4.844C3.244,5.159 2.339,5.407 1.130,5.599L-0.029,4.296C1.402,4.103 2.427,3.857 3.048,3.569C4.086,3.089 4.719,2.499 4.915,1.814L0.946,1.814L0.946,0.374L10.871,0.374L10.871,1.814L6.966,1.814C7.086,2.239 7.327,2.568 7.694,2.815C7.858,2.911 8.175,3.075 8.669,3.281C9.548,3.651 10.631,3.857 11.916,3.925ZM6.833,7.463L6.833,12.249L5.079,12.249L5.079,7.463L-0.485,7.463L-0.485,6.023L12.384,6.023L12.384,7.463",
    ]},
    ju_hanja: { vb:11.906, paths:[
      "M11.865,11.853C11.865,11.853 5.877,11.798 3.161,11.853L3.161,10.276C3.161,10.276 6.554,10.290 6.599,10.290L6.599,7.999C6.573,7.999 3.750,8.027 3.750,8.027L3.750,6.505L6.599,6.519L6.599,4.585L3.554,4.613L3.554,3.076C3.573,3.076 5.440,3.090 6.599,3.103L6.599,0.896L8.276,0.896L8.276,3.103C9.498,3.090 11.701,3.076 11.701,3.076L11.701,4.613L8.276,4.585L8.276,6.519C8.308,6.519 11.384,6.505 11.384,6.505L11.384,8.027C11.365,8.027 8.320,7.999 8.276,7.999L8.276,10.290C8.289,10.290 11.834,10.276 11.865,10.276ZM2.984,3.556L2.997,12.086L1.275,12.086C1.275,12.086 1.294,7.190 1.307,6.477C0.990,6.889 0.478,7.437 0.478,7.437C0.478,7.424 -0.035,6.601 -0.504,5.874C0.269,5.010 1.319,3.364 2.047,0.677C2.060,0.677 3.117,0.855 3.706,0.979C4.054,1.047 4.022,1.143 3.763,1.486C3.510,2.364 2.984,3.543 2.984,3.556",
    ]},
    so: { vb:11.906, paths:[
      "M10.797,6.834C9.907,6.547 8.972,6.026 7.991,5.298C7.072,4.627 6.407,3.982 5.985,3.379C5.699,3.927 5.065,4.571 4.084,5.325C3.104,6.067 2.184,6.574 1.340,6.834L-0.169,5.545C1.385,4.983 2.622,4.311 3.557,3.529C4.658,2.611 5.201,1.637 5.216,0.595L7.177,0.787L7.041,1.706C7.041,2.199 7.554,2.844 8.564,3.639C9.666,4.503 10.872,5.121 12.184,5.518ZM-0.471,10.770L-0.471,9.330L5.080,9.330L5.080,6.245L6.830,6.245L6.830,9.330L12.365,9.330L12.365,10.770",
    ]},
    so_hanja: { vb:11.906, paths:[
      "M3.614,4.776L2.121,4.776L2.121,5.996L3.614,5.996ZM11.804,5.820L10.522,5.820L10.552,11.739L8.757,11.739L8.788,5.820L7.671,5.820C7.460,8.409 7.324,10.359 4.700,11.783C4.684,11.783 4.187,11.277 3.237,10.669C3.886,10.409 5.031,9.878 5.559,8.453C5.952,7.384 6.027,4.503 5.892,1.731C5.756,1.801 5.529,1.826 5.378,1.870C4.293,2.212 3.237,2.446 2.120,2.623L2.135,3.320C2.135,3.320 4.006,3.351 5.364,3.320C5.348,5.269 5.364,7.447 5.364,7.447L2.120,7.447C2.106,8.865 1.773,10.701 0.944,11.713C0.944,11.713 0.100,11.137 -0.519,10.783C0.748,9.150 0.431,3.351 0.401,1.060L2.090,1.294C2.120,1.294 3.478,0.990 4.534,0.319C4.549,0.307 5.092,0.743 5.846,1.376C5.861,1.389 5.876,1.402 5.892,1.414C5.892,1.345 5.876,1.294 5.876,1.237L7.565,1.471C7.596,1.471 8.757,1.168 10.009,0.509C10.024,0.509 10.567,0.921 11.321,1.566C11.773,1.933 11.140,1.965 10.854,2.047C9.767,2.377 8.817,2.636 7.701,2.801L7.701,4.320L11.804,4.307",
    ]},
  };


  /* 패턴 타일과 선 두께 — 에디터와 같은 값 */
  const PATTERN_BASE_SIZE = { A: 10.488, B: 13.04, C: 22.677 };
  const OUTLINE_WIDTH_RATIO = 1.1 / 27.66; /* 에셋 2.0 실측 — 에디터 data.js 와 같은 값 */

  /* 배색 네 벌 — 에디터와 같은 값이다 (editor.js 의 COLORWAYS).
     고르는 순서는 opts.colorway → data.colorway → mono 다. 저장 파일에 이름이
     적혀 있으니 대개 아무것도 안 넘겨도 에디터 화면과 같은 색으로 그려지고,
     임베드한 쪽에서 한 장만 다른 배색으로 쓰고 싶을 때 opts 로 덮는다.
     없는 이름은 조용히 mono 로 떨어진다 — 예전에 배포한 임베드 코드가
     'main'(브라운 바탕, 지금은 없는 벌)을 넘기고 있어서, 막으면 그쪽 페이지가
     깨진다. */
  const COLORWAYS = {
    /* 검정은 브랜드 2.0 의 먹색(K100) #121212 — 에디터와 같은 값 */
    mono:    { bg: '#FFFFFF', point: '#121212', pattern: 'rgba(18,18,18,1)' },
    light:   { bg: '#D8D8D8', point: '#121212', pattern: 'rgba(18,18,18,1)' },
    gray:    { bg: '#8C8C8C', point: '#FFFFFF', pattern: 'rgba(255,255,255,1)' },
    reverse: { bg: '#121212', point: '#FFFFFF', pattern: 'rgba(255,255,255,1)' },
  };
  function pickColors(data, opts) {
    return COLORWAYS[(opts && opts.colorway)] || COLORWAYS[(data && data.colorway)] || COLORWAYS.mono;
  }

  /* 글자마다 고정된 회전과 연결점 방향 — 에디터와 같은 값 */
  const ROT = { mu: 0, mu_hanja: 180, ju: 90, ju_hanja: 270, so: 180, so_hanja: 0 };
  const FLAG_DIR = { 0: 'down', 90: 'left', 180: 'up', 270: 'right' };
  const DIR_ORDER = ['right', 'down', 'left', 'up'];

  /** data.canvas 가 없을 때만 쓰는 비율 (9:16) */
  const RATIO_FALLBACK = { w: 1080, h: 1920 };

  function makePatternTile(kind, color, cell) {
    if (kind === 'A') {
      const c = Math.max(4, Math.round(cell));
      const cv = document.createElement('canvas');
      cv.width = c; cv.height = c;
      const g = cv.getContext('2d');
      g.fillStyle = color;
      g.beginPath();
      g.arc(c / 2, c / 2, Math.max(0.6, c * 0.1081), 0, Math.PI * 2);
      g.fill();
      return cv;
    }
    if (kind === 'B') {
      const w = Math.max(6, Math.round(cell));
      const h = Math.max(3, Math.round(cell * (6.803 / 13.04)));
      const cv = document.createElement('canvas');
      cv.width = w; cv.height = h;
      const g = cv.getContext('2d');
      g.strokeStyle = color;
      g.lineWidth = Math.max(0.6, cell * (0.8 / 13.04));
      g.lineCap = 'butt';
      const mx = w * 0.057, my = h * 0.113;
      g.beginPath();
      g.moveTo(mx, h - my); g.lineTo(w - mx, my);
      g.moveTo(mx, my); g.lineTo(w - mx, h - my);
      g.stroke();
      return cv;
    }
    const w = Math.max(6, Math.round(cell));
    const h = Math.max(6, Math.round(cell * (30.847 / 22.677)));
    const cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    const g = cv.getContext('2d');
    g.fillStyle = color;
    const colW = w / 4, rowH = h / 2;
    for (let i = 0; i < 4; i++) {
      const y = (i % 2 === 0) ? rowH : 0;
      g.fillRect(i * colW, y, colW, rowH);
    }
    return cv;
  }

  /* 무늬 칠 — 칸을 정수 픽셀로 반올림하지 않고, 에셋의 무늬 시작점(data.patternOrigin)에
     맞춰 깐다. 에디터 data.js 의 patternFill 과 같은 것 — 설명은 그쪽에 */
  const PATTERN_ASPECT = { A: 1, B: 6.803 / 13.04, C: 30.847 / 22.677 };
  function patternFill(ctx, kind, color, cell, origin, px, tune) {
    const tile = makePatternTile(kind, color, cell);
    const pat = ctx.createPattern(tile, 'repeat');
    const w = cell * (tune ? tune[0] : 1), h = cell * PATTERN_ASPECT[kind] * (tune ? tune[1] : 1);
    let ox = 0, oy = 0;
    if (origin) {
      ox = origin[0] * px; oy = origin[1] * px;
      if (kind === 'A') { ox += (5.378 / 10.488 - 0.5) * w; oy += (4.735 / 10.488 - 0.5) * w; }
      if (kind === 'B') oy -= h / 2;
    }
    pat.setTransform(new DOMMatrix([w / tile.width, 0, 0, h / tile.height, ox, oy]));
    return pat;
  }

  function sortPointsAroundCentroid(pts) {
    if (pts.length < 3) return pts;
    let cx = 0, cy = 0;
    pts.forEach(p => { cx += p.x; cy += p.y; });
    cx /= pts.length; cy /= pts.length;
    return pts.slice().sort((a, b) =>
      Math.atan2(a.y - cy, a.x - cx) - Math.atan2(b.y - cy, b.x - cx));
  }
  function cornerPoint(m, size, corner) {
    const h = size / 2;
    switch (corner) {
      case 'tl': return { x: m.x - h, y: m.y - h };
      case 'tr': return { x: m.x + h, y: m.y - h };
      case 'br': return { x: m.x + h, y: m.y + h };
      case 'bl': return { x: m.x - h, y: m.y + h };
    }
  }
  function orderPolyPoints(poly, pts) {
    return poly.ordered ? pts : sortPointsAroundCentroid(pts);
  }
  function moduleBoxRing(m, size) {
    const h = size / 2;
    return [
      { x: m.x - h, y: m.y - h }, { x: m.x + h, y: m.y - h },
      { x: m.x + h, y: m.y + h }, { x: m.x - h, y: m.y + h },
    ];
  }
  function flagDirOf(m) {
    const key = m.cat + (m.kind === 'hanja' ? '_hanja' : '');
    return FLAG_DIR[((ROT[key] || 0) % 360 + 360) % 360];
  }
  function rotateDir(dir, steps) {
    const idx = DIR_ORDER.indexOf(dir);
    return DIR_ORDER[(idx + steps + 40) % 4];
  }
  /* 저장된 pair.connMode 를 방향으로 바꾸기만 한다.
     에디터의 히스테리시스/디바운스는 «드래그 중 깜빡임» 을 막으려는 것이라
     정적 렌더러에는 필요 없다 (에디터도 내보내기 때는 이 방식만 쓴다). */
  function pairConnectorDirs(pair, mA, mB) {
    const mode = (pair && pair.connMode) || 0;
    return { dirA: rotateDir(flagDirOf(mA), mode), dirB: rotateDir(flagDirOf(mB), mode) };
  }
  function nearFarCorners(m, size, dirKey) {
    const h = size / 2;
    const ring = [
      { x: m.x - h, y: m.y - h }, { x: m.x + h, y: m.y - h },
      { x: m.x + h, y: m.y + h }, { x: m.x - h, y: m.y + h },
    ];
    const nearIdx = { down: [2, 3], up: [0, 1], left: [3, 0], right: [1, 2] }[dirKey];
    const near = [ring[nearIdx[0]], ring[nearIdx[1]]];
    const k = nearIdx[1];
    const far = [ring[(k + 1) % 4], ring[(k + 2) % 4]];
    return { near: near, far: far };
  }
  function pairFusedShape(mA, mB, size, dirA, dirB) {
    const A = nearFarCorners(mA, size, dirA || flagDirOf(mA));
    const B = nearFarCorners(mB, size, dirB || flagDirOf(mB));
    return [A.near[1], A.far[0], A.far[1], A.near[0],
            B.near[1], B.far[0], B.far[1], B.near[0]];
  }

  function lerpPt(a, b, t) {
    return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
  }
  /**
   * 다리가 자라는 도중의 모양 — A 의 상자에서 혀가 뻗어 B 에 닿는다.
   *
   * 두 상자를 따로 그리고 그 사이에 막대를 하나 더 얹는 방법도 있지만, 그러면
   * A 의 맞닿는 변에 테두리 선이 남아 «붙다 만 자국» 이 보인다. 상자와 혀를
   * 한 고리로 만들면 그 선 자체가 없다.
   *
   * t=0 이면 A 의 상자 그대로고 (혀의 길이가 0), t=1 이면 B 의 맞닿는 변에
   * 정확히 닿는다 — 그 순간 pairFusedShape 로 갈아타도 모양이 안 튄다.
   */
  function pairBridgeShape(mA, mB, size, dirA, dirB, t) {
    const A = nearFarCorners(mA, size, dirA || flagDirOf(mA));
    const B = nearFarCorners(mB, size, dirB || flagDirOf(mB));
    return [A.near[1], A.far[0], A.far[1], A.near[0],
            lerpPt(A.near[0], B.near[1], t), lerpPt(A.near[1], B.near[0], t)];
  }
  function ringPerimeter(ring) {
    let s = 0;
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i], b = ring[(i + 1) % ring.length];
      s += Math.hypot(b.x - a.x, b.y - a.y);
    }
    return s;
  }

  /* ── 면이 차오르는 단위 : 폴리곤이 아니라 «조각» ─────────────────────

     면 하나가 통째로 차오르면, 그 면이 다른 면들과 겹쳐 만든 자리까지 한꺼번에
     밝아진다. 면은 대여섯 장인데 화면에서 «하나로 보이는» 자리는 그보다 훨씬
     잘게 나뉘어 있다 — 무늬가 겹침 수로 갈리니 눈에도 그렇게 나뉘어 보인다.
     그래서 세는 단위를 겹침 조합이 같은 자리, 곧 조각으로 옮긴다. 대여섯이
     스무 개 남짓이 되어 「한꺼번에 뜬다」가 「하나씩 찬다」가 된다.

     조각은 픽셀마다 적어둔 비트로 가른다. 면이 열여섯 장까지는 그 비트를 표의
     색인으로 그대로 쓸 수 있어 픽셀마다 표를 한 번 찾으면 끝난다 — 매 프레임
     도는 자리라 여기서 Map 을 쓰면 값이 비싸다. 그보다 많으면 표가 감당이 안
     되니 예전처럼 폴리곤 단위로 찬다 (스무 장 넘는 조합은 아직 없다). */
  const PIECE_MAX_POLYS = 16;

  /* 면이 차오르는 차례. 이름과 뜻은 애니메이터의 버튼과 같다 (animator.js)

       layer   만든 순서대로 쌓인다 (레이어 순서)
       out     무게중심에서 바깥으로 번진다
       in      바깥에서 무게중심으로 모인다
       down    위에서 아래로 내려온다
       big     넓은 자리부터 좁은 자리로
       random  차례를 섞는다 */
  const FACE_ORDERS = ['layer', 'out', 'in', 'down', 'big', 'random'];

  /** 옵션에서 차례를 고른다. 모르는 이름은 못 본 척하고 기본으로 돌아간다 */
  function faceOrderOf(opts) {
    if (FACE_ORDERS.indexOf(opts.revealFaceOrder) >= 0) return opts.revealFaceOrder;
    /* 예전 이름 — 차례가 「켜고 끄기」 두 갈래뿐이던 때의 것이다. 붙어 있어도 돈다 */
    if (opts.revealFaceOutward === true) return 'out';
    return 'layer';
  }

  /**
   * 조각 번호를 흩는다 — 무작위 차례의 «제비» 다.
   *
   * 매 프레임 다시 뽑으면 차례가 프레임마다 바뀌어 무늬가 부글거린다. 조각
   * 번호에서 값을 만들어내면 같은 조합은 늘 같은 순서로 찬다 — 뽑아둘 자리도,
   * 씨앗을 들고 다닐 자리도 필요 없다.
   */
  function pieceShuffleKey(m) {
    let v = (m ^ 61) ^ (m >>> 16);
    v = (v + (v << 3)) | 0;
    v = v ^ (v >>> 4);
    v = Math.imul(v, 0x27d4eb2d);
    return (v ^ (v >>> 15)) >>> 0;
  }

  /** 부스러기로 보는 크기 — 래스터에서 생기는 실낱만 한 조각은 제 차례를 갖지 않는다 */
  const PIECE_MIN_RATIO = 0.002;

  /**
   * 조각마다 알파(0~255)를 매긴 표. bits 값을 그대로 색인으로 쓴다.
   *
   * 차례는 order 가 정한다 (위 FACE_ORDERS). 기본인 layer 는 «마지막으로 덮은
   * 면» 을 따른다 — 그 면이 와야 조각이 다 갖춰지므로, 전체 흐름은 폴리곤
   * 순서(곧 레이어 순서)와 같은 방향이고 그 안에서만 잘게 나뉜다. 같은 차례
   * 안에서는 겹침이 얕은 쪽부터: 넓게 깔린 바닥이 먼저 차고 촘촘한 자리가 얹힌다.
   *
   * 나머지는 조각의 «자리와 크기» 로 줄을 세운다. 가운데는 캔버스 한복판이
   * 아니라 덮인 자리의 무게중심이다 — 한복판으로 잡으면 조합이 한쪽으로 쏠렸을
   * 때 아무것도 없는 데서 시작한다.
   *
   * 래스터가 만든 실낱 같은 조각에 제 차례를 주면, 아무 일도 안 일어나는 박자가
   * 중간중간 생긴다. 그런 부스러기는 바로 다음 조각에 붙여 같이 차게 한다.
   */
  function pieceAlphaTable(bits, W, H, polyCount, progress, stagger, order) {
    const size = 1 << polyCount;
    const count = new Int32Array(size);
    /* 자리로 줄을 세우는 차례에만 무게중심이 필요하다 — 픽셀마다 더하는 값이라
       안 쓰는 차례에서는 세지 않는다 */
    const needsPos = order === 'out' || order === 'in' || order === 'down';
    const sx = needsPos ? new Float64Array(size) : null;
    const sy = needsPos ? new Float64Array(size) : null;
    for (let y = 0, i = 0; y < H; y++) {
      for (let x = 0; x < W; x++, i++) {
        const m = bits[i];
        if (!m) continue;
        count[m]++;
        if (needsPos) { sx[m] += x; sy[m] += y; }
      }
    }

    let covered = 0, cx = 0, cy = 0;
    for (let m = 1; m < size; m++) {
      covered += count[m];
      if (needsPos) { cx += sx[m]; cy += sy[m]; }
    }
    if (needsPos && covered) { cx /= covered; cy /= covered; }
    const minPx = Math.max(4, covered * PIECE_MIN_RATIO);

    const list = [];
    for (let m = 1; m < size; m++) {
      if (!count[m]) continue;
      let depth = 0, top = 0;
      for (let b = 0; b < polyCount; b++) if (m & (1 << b)) { depth++; top = b; }
      const px_ = needsPos ? sx[m] / count[m] : 0;
      const py_ = needsPos ? sy[m] / count[m] : 0;
      list.push({
        m: m, depth: depth, top: top, n: count[m],
        d: needsPos ? Math.hypot(px_ - cx, py_ - cy) : 0,
        y: py_,
        r: pieceShuffleKey(m),
        big: count[m] >= minPx,
      });
    }
    /* 같은 값이면 조각 번호로 가른다 — 어느 차례든 한 번 정해지면 늘 같아야 한다 */
    switch (order) {
      case 'out': list.sort((a, b) => a.d - b.d || a.m - b.m); break;
      case 'in': list.sort((a, b) => b.d - a.d || a.m - b.m); break;
      case 'down': list.sort((a, b) => a.y - b.y || a.m - b.m); break;
      case 'big': list.sort((a, b) => b.n - a.n || a.m - b.m); break;
      case 'random': list.sort((a, b) => a.r - b.r || a.m - b.m); break;
      default: list.sort((a, b) => a.top - b.top || a.depth - b.depth || a.m - b.m);
    }

    const total = list.reduce((n, p) => n + (p.big ? 1 : 0), 0) || 1;
    const table = new Uint8Array(size);
    const pending = [];
    let seq = 0, alpha = 0;
    for (const p of list) {
      if (!p.big) { pending.push(p.m); continue; }
      alpha = Math.round(clamp01(revealAlphaFor(seq++, total, progress, stagger)) * 255);
      while (pending.length) table[pending.pop()] = alpha;
      table[p.m] = alpha;
    }
    while (pending.length) table[pending.pop()] = alpha;
    return table;
  }

  /* ── 조립 애니메이션 ────────────────────────────────────────────────── */
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }
  function easeOutBack(t) {
    const c1 = 1.70158, c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  }
  /* idx 0 = 가장 먼저(맨 뒤), total-1 = 가장 나중(맨 앞).
     stagger 는 한 쌍이 나타나는 데 걸리는 시간을 전체 대비 비율로 준 것 —
     클수록 서로 겹쳐서 더 부드럽게 이어진다. */
  function revealAlphaFor(idx, total, progress, stagger) {
    if (total <= 1) return easeOutCubic(clamp01(progress / Math.max(stagger, 0.0001)));
    const w = stagger;
    const span = 1 - w;
    const start = span > 0 ? (idx / (total - 1)) * span : 0;
    return easeOutCubic(clamp01((progress - start) / w));
  }
  /* bits·bit 를 주면 겹침 수를 세면서 «어느 면이 덮었는지» 도 같이 적는다.
     따로 한 번 더 돌지 않으려고 한 함수에서 두 가지를 적는다 — 두 판이 같은
     스캔라인에서 나와야 조각(겹침 조합)과 등급(겹침 수)이 어긋나지 않는다. */
  function fillPolygonInto(depth, W, H, poly, bits, bit) {
    let ymin = Infinity, ymax = -Infinity;
    for (const p of poly) { if (p.y < ymin) ymin = p.y; if (p.y > ymax) ymax = p.y; }
    ymin = Math.max(0, Math.floor(ymin)); ymax = Math.min(H - 1, Math.ceil(ymax));
    for (let y = ymin; y <= ymax; y++) {
      const yc = y + 0.5; const xs = [];
      for (let i = 0; i < poly.length; i++) {
        const a = poly[i], b = poly[(i + 1) % poly.length];
        if ((a.y <= yc && b.y > yc) || (b.y <= yc && a.y > yc)) {
          const t = (yc - a.y) / (b.y - a.y); xs.push(a.x + t * (b.x - a.x));
        }
      }
      xs.sort((p, q) => p - q);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x0 = Math.max(0, Math.round(xs[i]));
        const x1 = Math.min(W - 1, Math.round(xs[i + 1]));
        const row = y * W;
        for (let x = x0; x <= x1; x++) {
          depth[row + x]++;
          if (bits) bits[row + x] |= bit;
        }
      }
    }
  }

  /**
   * 같은 스캔라인 채우기인데, 세는 대신 «가장 진한 값» 을 남긴다.
   *
   * 패턴은 겹침 등급(depth)에 따라 세 종류로 갈리는데, 그 등급은 폴리곤 하나가
   * 아니라 화면의 한 점에서 몇 장이 겹쳤는지로 정해진다. 그래서 면을 하나씩
   * 넣었다 뺐다 하면 등급이 계속 바뀌어 이미 채워진 자리의 무늬까지 달라진다.
   * 등급은 «다 놓인 상태» 로 한 번에 정해두고, 어디까지 보일지는 이 알파 판이
   * 따로 정한다. 그러면 면이 차오르는 동안에도 무늬가 흔들리지 않는다.
   */
  function fillPolygonAlphaInto(mask, W, H, poly, alpha) {
    const a = Math.round(clamp01(alpha) * 255);
    if (a <= 0) return;
    let ymin = Infinity, ymax = -Infinity;
    for (const p of poly) { if (p.y < ymin) ymin = p.y; if (p.y > ymax) ymax = p.y; }
    ymin = Math.max(0, Math.floor(ymin)); ymax = Math.min(H - 1, Math.ceil(ymax));
    for (let y = ymin; y <= ymax; y++) {
      const yc = y + 0.5; const xs = [];
      for (let i = 0; i < poly.length; i++) {
        const a2 = poly[i], b = poly[(i + 1) % poly.length];
        if ((a2.y <= yc && b.y > yc) || (b.y <= yc && a2.y > yc)) {
          const t = (yc - a2.y) / (b.y - a2.y); xs.push(a2.x + t * (b.x - a2.x));
        }
      }
      xs.sort((p, q) => p - q);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x0 = Math.max(0, Math.round(xs[i]));
        const x1 = Math.min(W - 1, Math.round(xs[i + 1]));
        const row = y * W;
        for (let x = x0; x <= x1; x++) if (mask[row + x] < a) mask[row + x] = a;
      }
    }
  }

  /* ── 그리기 ─────────────────────────────────────────────────────────
     에디터의 renderScene() 을 정적 렌더용으로 옮긴 것. 선택 하이라이트만 뺐다. */
  function renderToContext(ctx, data, opts, px, W, H) {
    const boxSize = (opts.boxSize != null ? opts.boxSize : data.boxSize) || 27.37;
    const psVal = (opts.patternScale != null ? opts.patternScale : data.patternScale);
    const patternScale = (psVal == null) ? 1 : psVal;
    const colors = pickColors(data, opts);
    const size = boxSize * px;

    /* 박스 속은 바탕색으로 비우고, 외곽선과 글자만 포인트색으로 긋는다.
       어느 배색이든 이 규칙은 같다 — 예전엔 MAIN 만 이 셋을 뒤집어 「도장」처럼
       찍혔는데 그 한 벌은 되살리지 않았다. 에디터와 같다. */
    const boxFillColor = colors.bg;
    const boxOutlineColor = colors.point;

    const showBox = opts.showBox !== false;
    const showGlyph = opts.showGlyph !== false;
    const showOutline = opts.showOutline !== false;
    const showPattern = opts.showPattern !== false;
    const showConnectors = opts.showConnectors !== false;

    /* 「글자만 켜면 글자가 안 보인다」는 예외가 여기 있었다. MAIN 의 글자가
       바탕색이라 생긴 일이었고, 지금 글자는 무엇을 켜고 끄든 포인트색이다. */
    const glyphFillColor = colors.point;

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = opts.background || colors.bg;
    ctx.fillRect(0, 0, W, H);

    const modulesById = {};
    (data.modules || []).forEach(m => { modulesById[m.id] = m; });
    const scaled = {};
    (data.modules || []).forEach(m => { scaled[m.id] = { x: m.x * px, y: m.y * px }; });

    /* ── 조립의 3막 : 점 → 선 → 면 ──────────────────────────────────────

       글자를 놓고, 잇고, 그렇게 생긴 면을 채운다. 조합을 실제로 만들 때의
       순서 그대로다. 예전에는 쌍이 통째로 하나씩 나타났는데, 그러면 «무엇이
       무엇으로 이루어졌는지» 가 안 보이고 조각이 늘어나는 것만 보였다.

       세 막의 경계. 면이 가장 길다 — 차오르는 걸 보는 게 이 그래픽의 전부라. */
    const ACT_DOT = 0.30;
    const ACT_LINE = 0.68;

    /* 면만 겹침을 따로 쓴다.

       한 막에서 «동시에» 몇 개가 뜨는가는 그 막에 든 조각의 수와 겹침이 함께
       정한다. 1막은 글자 하나가 한 박자라 스무 개 남짓, 2막은 쌍 열한 개다 —
       겹침 0.45 로도 하나씩 오는 것으로 보인다.

       3막은 세는 단위를 폴리곤에서 조각으로 옮기면서 (위 PIECE_MAX_POLYS) 스무
       개 남짓으로 늘었다. 그런데 늘어난 만큼 시작 자리가 촘촘해져, 겹침을 그대로
       0.22 로 두면 한 번에 서너 조각이 같이 찬다 — 잘게 쪼갠 값이 도로 없어진다.
       0.12 면 한두 조각이다. 조각이 작아졌으니 한 조각이 차는 시간도 그만큼
       짧아야 «하나씩 또박또박» 으로 보인다.

       opts.revealFaceStagger 로 바꿀 수 있다 — 도로 넓히면 예전처럼 여러 자리가
       한꺼번에 차오른다. */
    const FACE_STAGGER = 0.12;

    const order = data.order || [];
    const revealProgress = opts.revealProgress;
    const useReveal = revealProgress != null && revealProgress < 1;
    const revealStagger = Math.min(1, Math.max(0.05,
      opts.revealStagger != null ? opts.revealStagger : 0.5));
    const revealFaceStagger = Math.min(1, Math.max(0.05,
      opts.revealFaceStagger != null ? opts.revealFaceStagger : FACE_STAGGER));
    const revealScaleOn = opts.revealScale !== false;
    /* 면이 차오르는 차례 (위 FACE_ORDERS) */
    const revealFaceOrder = faceOrderOf(opts);

    /** 0~1 중 [a,b] 구간만 떼어 다시 0~1 로 편다 */
    function span(t, a, b) { return clamp01((t - a) / Math.max(1e-4, b - a)); }
    const tDot = useReveal ? span(revealProgress, 0, ACT_DOT) : 1;
    const tLine = useReveal ? span(revealProgress, ACT_DOT, ACT_LINE) : 1;
    const tFace = useReveal ? span(revealProgress, ACT_LINE, 1) : 1;

    /* 나타나는 차례 — order 의 끝이 맨 뒤(먼저), order[0] 이 맨 앞(나중)이다 */
    const pairsById = {};
    (data.pairs || []).forEach(pr => { pairsById[pr.id] = pr; });
    const seq = [];
    for (let i = order.length - 1; i >= 0; i--) {
      if (pairsById[order[i]]) seq.push(pairsById[order[i]]);
    }

    /* 1막 — 한 박자는 쌍이 아니라 «글자» 하나다.
       쌍 단위로 세면 두 글자가 늘 같이 뜨는데, 그러면 점이 하나씩 생기는 게
       아니라 둘씩 생긴다. 세는 단위가 곧 보이는 리듬이다. */
    const dotSeq = [];
    seq.forEach(pr => {
      if (pr.hangulId) dotSeq.push(pr.hangulId);
      if (pr.hanjaId) dotSeq.push(pr.hanjaId);
    });
    const moduleAlpha = {};
    dotSeq.forEach((id, i) => {
      moduleAlpha[id] = revealAlphaFor(i, dotSeq.length, tDot, revealStagger);
    });

    /* 2막 앞쪽 — 글자와 글자 사이가 이어진다 */
    const bridgeT = {};
    seq.forEach((pr, i) => {
      bridgeT[pr.id] =
        revealAlphaFor(i, seq.length, span(tLine, 0, 0.55), revealStagger);
    });

    /* 면. 2막 뒤쪽에서 외곽선이 그어지고, 3막에서 패턴이 찬다.
       외곽선이 다리보다 조금 늦게 시작해 겹친다 — 이어붙이기가 끝나기를
       기다렸다가 시작하면 2막 가운데가 빈다. */
    const polyDefs = data.polygons || [];
    const polyAll = polyDefs.map((poly, i) => {
      const pts = [];
      for (const v of poly.verts) {
        const sm = scaled[v.moduleId];
        if (!sm) return null;
        pts.push(cornerPoint(sm, size, v.corner));
      }
      if (pts.length < 3) return null;
      return {
        poly: orderPolyPoints(poly, pts),
        /* 외곽선은 2막에서 그어지는 것이라 그쪽 겹침을 그대로 쓴다.
           달라지는 건 3막에서 «차오르는» 패턴뿐이다. */
        draw: revealAlphaFor(i, polyDefs.length, span(tLine, 0.25, 1), revealStagger),
        fill: revealAlphaFor(i, polyDefs.length, tFace, revealFaceStagger),
      };
    }).filter(Boolean);

    const canvasW = (data.canvas && data.canvas.w) || RATIO_FALLBACK.w;
    const canvasH = (data.canvas && data.canvas.h) || RATIO_FALLBACK.h;

    if (showPattern && tFace > 0 && polyAll.length) {
      const scale = px >= 2 ? 1 : 0.65;
      const bw = Math.max(1, Math.round(W * scale)), bh = Math.max(1, Math.round(H * scale));
      /* 겹침 등급은 «다 놓인 상태» 로 정하고, 어디까지 보일지는 알파 판이 정한다 */
      const depth = new Uint16Array(bw * bh);
      const amask = new Uint8Array(bw * bh);
      /* 조각으로 나눠 찰 수 있는가 (위 PIECE_MAX_POLYS). 못 하면 폴리곤 단위 */
      const usePieces = polyAll.length <= PIECE_MAX_POLYS;
      const bits = usePieces ? new Uint32Array(bw * bh) : null;
      polyAll.forEach((q, i) => {
        const sp = q.poly.map(p => ({ x: p.x * scale, y: p.y * scale }));
        fillPolygonInto(depth, bw, bh, sp, bits, usePieces ? (1 << i) : 0);
        if (!usePieces && q.fill > 0) fillPolygonAlphaInto(amask, bw, bh, sp, q.fill);
      });
      if (usePieces) {
        const table = pieceAlphaTable(bits, bw, bh, polyAll.length,
          tFace, revealFaceStagger, revealFaceOrder);
        for (let i = 0; i < bw * bh; i++) {
          const b = bits[i];
          if (b) amask[i] = table[b];
        }
      }

      const cellUnit = (Math.min(canvasW, canvasH) * px * 0.014 / PATTERN_BASE_SIZE.A) * patternScale;
      const PO = data.patternOrigin || {}, PT = data.patternTune || {};
      const cells = [Math.max(4, cellUnit * PATTERN_BASE_SIZE.A), Math.max(6, cellUnit * PATTERN_BASE_SIZE.B), Math.max(5, cellUnit * PATTERN_BASE_SIZE.C)];
      for (let cls = 0; cls < 3; cls++) {
        const maskCanvas = document.createElement('canvas');
        maskCanvas.width = bw; maskCanvas.height = bh;
        const mctx = maskCanvas.getContext('2d');
        const img = mctx.createImageData(bw, bh);
        for (let i = 0; i < bw * bh; i++) {
          const d = depth[i];
          img.data[i * 4 + 3] = (d > 0 && (d - 1) % 3 === cls) ? amask[i] : 0;
        }
        mctx.putImageData(img, 0, 0);
        const layer = document.createElement('canvas');
        layer.width = W; layer.height = H;
        const lctx = layer.getContext('2d');
        const kind = 'ABC'[cls];
        lctx.fillStyle = patternFill(lctx, kind, colors.pattern, cells[cls], PO[kind], px, PT[kind]);
        lctx.fillRect(0, 0, W, H);
        lctx.globalCompositeOperation = 'destination-in';
        lctx.imageSmoothingEnabled = false;
        lctx.drawImage(maskCanvas, 0, 0, W, H);
        ctx.drawImage(layer, 0, 0);
      }
    }

    if (showOutline) {
      ctx.strokeStyle = colors.point;
      ctx.lineWidth = Math.max(1 * px, size * OUTLINE_WIDTH_RATIO);
      polyAll.forEach(q => {
        if (q.draw <= 0) return;
        ctx.beginPath();
        ctx.moveTo(q.poly[0].x, q.poly[0].y);
        for (let i = 1; i < q.poly.length; i++) ctx.lineTo(q.poly[i].x, q.poly[i].y);
        ctx.closePath();
        if (q.draw >= 1) { ctx.stroke(); return; }
        /* 한 번에 뜨는 게 아니라 «그어진다». 면의 테두리를 따라 한 바퀴 돈다 */
        const per = ringPerimeter(q.poly);
        ctx.save();
        ctx.setLineDash([per * q.draw, per]);
        ctx.stroke();
        ctx.restore();
      });
    }

    const glyphSize = size * 0.68;
    /**
     * 상자 한 고리를 그린다. t 는 «테두리가 어디까지 그어졌는가» 다.
     * 안 주면 다 그어진 것으로 본다 — 정적 렌더는 이 길로 온다.
     *
     * 1막에서는 글자만 놓이고 상자는 없다. 테두리는 2막에서 다리와 «함께»
     * 그어진다 — 글자가 먼저 서고, 그 다음에 서로 이어지면서 몸이 생긴다는
     * 순서다. 상자가 글자와 같이 뜨면 1막에서 이미 다 만들어진 것으로 보여
     * 「조립되는 과정」이 두 막밖에 안 남는다.
     *
     * 긋는 방식은 면의 외곽선과 같다 (setLineDash 로 고리를 한 바퀴 돈다).
     * 한 애니메이션 안에서 선이 생기는 방식이 둘이면 따로 노는 것으로 보인다.
     */
    function fillStrokeRing(ring, t) {
      const k = (t == null) ? 1 : clamp01(t);
      if (k <= 0) return;
      ctx.beginPath();
      ctx.moveTo(ring[0].x, ring[0].y);
      for (let i = 1; i < ring.length; i++) ctx.lineTo(ring[i].x, ring[i].y);
      ctx.closePath();
      /* 속도 테두리를 따라 서서히 덮인다. 바탕과 같은 색이라 눈에 잘 안 띄지만,
         다 덮이기 전에는 아래 것이 비쳐야 «아직 상자가 아니다» 로 읽힌다 */
      ctx.save();
      ctx.globalAlpha = k;
      ctx.fillStyle = boxFillColor;
      ctx.fill();
      ctx.restore();
      ctx.strokeStyle = boxOutlineColor;
      ctx.lineWidth = Math.max(1 * px, size * OUTLINE_WIDTH_RATIO);
      if (k >= 1) { ctx.stroke(); return; }
      const per = ringPerimeter(ring);
      ctx.save();
      ctx.setLineDash([per * k, per]);
      ctx.stroke();
      ctx.restore();
    }
    function drawGlyph(m) {
      if (!showGlyph) return;
      const key = m.cat + (m.kind === 'hanja' ? '_hanja' : '');
      const g = GLYPHS[key];
      if (!g) return;
      ctx.save();
      ctx.translate(m.x * px, m.y * px);
      ctx.rotate((ROT[key] || 0) * Math.PI / 180);
      const s = glyphSize / g.vb;
      ctx.translate(-glyphSize / 2, -glyphSize / 2);
      ctx.scale(s, s);
      ctx.fillStyle = glyphFillColor;
      g.paths.forEach(d => ctx.fill(new Path2D(d)));
      ctx.restore();
    }
    /** 옅게 + 작게 시작하는 등장. 다 나타났으면 아무것도 안 씌운다 */
    function pop(alpha, cx, cy, fn) {
      const t = clamp01(alpha);
      if (t <= 0) return;
      if (t >= 1) { fn(); return; }
      ctx.save();
      ctx.globalAlpha = t;
      if (revealScaleOn) {
        const s = Math.max(0.001, easeOutBack(t));
        ctx.translate(cx, cy); ctx.scale(s, s); ctx.translate(-cx, -cy);
      }
      fn();
      ctx.restore();
    }
    /* alpha 는 1막의 글자, boxT 는 2막의 테두리 — 둘의 박자가 다르므로
       따로 받는다. 상자에는 pop 을 씌우지 않는다: 옅게 작게 시작하는 등장은
       글자 몫이고, 상자는 제자리에서 그어지는 쪽이 «이어붙인다» 로 읽힌다. */
    function drawModule(m, alpha, boxT) {
      if (!m) return;
      const p = { x: m.x * px, y: m.y * px };
      if (showBox) fillStrokeRing(moduleBoxRing(p, size), boxT);
      pop(alpha, p.x, p.y, function () {
        drawGlyph(m);
      });
    }
    function drawPair(pair) {
      const mA = modulesById[pair.hangulId];
      const mB = modulesById[pair.hanjaId];
      if (!mA && !mB) return;
      const aA = mA ? (moduleAlpha[mA.id] != null ? moduleAlpha[mA.id] : 1) : 0;
      const aB = mB ? (moduleAlpha[mB.id] != null ? moduleAlpha[mB.id] : 1) : 0;
      const linked = mA && mB && showConnectors;
      const bt = linked ? clamp01(bridgeT[pair.id] != null ? bridgeT[pair.id] : 1) : 0;
      /* 테두리는 다리와 같은 박자로 그어진다. 이어지지 않는 글자도 (짝이
         없거나 연결을 꺼둔 경우) 같은 박자에 제 상자를 얻는다 — 저만 1막에
         상자를 달고 있으면 그 글자만 딴 데서 온 것으로 보인다. */
      const boxT = clamp01(bridgeT[pair.id] != null ? bridgeT[pair.id] : 1);
      const pa = mA ? { x: mA.x * px, y: mA.y * px } : null;
      const pb = mB ? { x: mB.x * px, y: mB.y * px } : null;

      /* 다 이어졌으면 두 글자는 더 이상 둘이 아니라 한 덩어리다 */
      if (linked && bt >= 1 && aA >= 1 && aB >= 1) {
        const dirs = pairConnectorDirs(pair, mA, mB);
        if (showBox) fillStrokeRing(pairFusedShape(pa, pb, size, dirs.dirA, dirs.dirB));
        drawGlyph(mA); drawGlyph(mB);
        return;
      }

      /* 아직 이어지는 중 — A 에서 혀가 뻗어 나간다 */
      if (linked && bt > 0 && aA >= 1) {
        const dirs = pairConnectorDirs(pair, mA, mB);
        if (showBox) {
          fillStrokeRing(pairBridgeShape(pa, pb, size, dirs.dirA, dirs.dirB, bt), bt);
        }
        drawGlyph(mA);
      } else {
        drawModule(mA, aA, boxT);
      }
      drawModule(mB, aB, boxT);
    }

    for (let i = order.length - 1; i >= 0; i--) {
      const pair = pairsById[order[i]];
      if (pair) drawPair(pair);
    }
  }

  /* ── 바깥에서 쓰는 부분 ─────────────────────────────────────────────── */
  function normalizeData(json) {
    const data = (typeof json === 'string') ? JSON.parse(json) : json;
    if (!data || typeof data !== 'object' ||
        !Array.isArray(data.modules) || !Array.isArray(data.pairs) ||
        !Array.isArray(data.order)) {
      throw new Error('MujuRenderer: 무주소 에디터에서 저장한 .json 형식이어야 합니다.');
    }
    return data;
  }

  function resolveTarget(target) {
    let el = target;
    if (typeof target === 'string') {
      el = document.querySelector(target);
      if (!el) throw new Error('MujuRenderer: target 을 찾을 수 없습니다 — ' + target);
    }
    if (!el || !el.nodeType) {
      throw new Error('MujuRenderer: target 은 CSS 선택자이거나 DOM 요소여야 합니다.');
    }
    if (el.tagName === 'CANVAS') return el;
    const cv = document.createElement('canvas');
    el.appendChild(cv);
    return cv;
  }

  /* colorway 를 여기서 null 로 두는 것이 곧 「저장 파일에 적힌 대로」다.
     이름을 박아두면 data.colorway 가 영영 안 읽혀서, 에디터에서 검정 바탕으로
     고른 그림이 임베드에서만 흰 바탕으로 돌아간다 (위 pickColors). */
  const DEFAULT_OPTS = {
    boxSize: null, patternScale: null, colorway: null,
    width: null, height: null, pixelRatio: null, background: null,
    showBox: true, showGlyph: true, showOutline: true,
    showPattern: true, showConnectors: true,
    revealProgress: null, revealStagger: 0.5, revealFaceStagger: null, revealScale: true,
    revealFaceOrder: 'layer',
  };

  function MujuRenderer(target, data, opts) {
    if (!(this instanceof MujuRenderer)) return new MujuRenderer(target, data, opts);
    this.canvas = resolveTarget(target);
    this.data = normalizeData(data);
    this.opts = Object.assign({}, DEFAULT_OPTS, opts || {});
    this.render();
  }

  MujuRenderer.prototype.setData = function (json) {
    this.data = normalizeData(json);
    this.render();
    return this;
  };

  MujuRenderer.prototype.setOptions = function (opts) {
    Object.assign(this.opts, opts || {});
    this.render();
    return this;
  };

  MujuRenderer.prototype.render = function () {
    const data = this.data, opts = this.opts;
    const cw = (data.canvas && data.canvas.w) || RATIO_FALLBACK.w;
    const ch = (data.canvas && data.canvas.h) || RATIO_FALLBACK.h;
    const dpr = opts.pixelRatio ||
      (typeof window !== 'undefined' && window.devicePixelRatio) || 1;

    let targetW, targetH, px;
    if (opts.width && opts.height) {
      targetW = opts.width; targetH = opts.height;
      px = (opts.width / cw) * dpr; // 폭 기준. 비율이 다르면 캔버스가 넘쳐 보일 수 있다
    } else if (opts.width) {
      targetW = opts.width; targetH = Math.round(opts.width * ch / cw);
      px = (opts.width / cw) * dpr;
    } else if (opts.height) {
      targetH = opts.height; targetW = Math.round(opts.height * cw / ch);
      px = (opts.height / ch) * dpr;
    } else {
      targetW = cw; targetH = ch; px = dpr;
    }

    this.canvas.width = Math.max(1, Math.round(cw * px));
    this.canvas.height = Math.max(1, Math.round(ch * px));
    this.canvas.style.width = targetW + 'px';
    this.canvas.style.height = targetH + 'px';

    renderToContext(this.canvas.getContext('2d'), data, opts, px,
      this.canvas.width, this.canvas.height);
    return this;
  };

  MujuRenderer.prototype.toDataURL = function (type, quality) {
    return this.canvas.toDataURL(type, quality);
  };
  MujuRenderer.prototype.toBlob = function (cb, type, quality) {
    return this.canvas.toBlob(cb, type, quality);
  };

  /* 고해상도로 잠깐 다시 그려 PNG 로 내려받고, 화면용 배율로 곧바로 되돌린다 */
  MujuRenderer.prototype.downloadPNG = function (filename, scale) {
    const prev = this.opts.pixelRatio;
    this.opts.pixelRatio = (prev || 1) * (scale || 3);
    this.render();
    const url = this.canvas.toDataURL('image/png');
    this.opts.pixelRatio = prev;
    this.render();
    const a = document.createElement('a');
    a.href = url;
    a.download = filename || '무주소그래픽.png';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    return this;
  };

  /* 조립 애니메이션 자동 재생 — revealProgress 를 0 에서 1 로 몰면서 매 프레임 그린다 */
  MujuRenderer.prototype.playReveal = function (opts) {
    opts = opts || {};
    const duration = opts.duration != null ? opts.duration : 5200;
    const stagger = opts.stagger != null ? opts.stagger : 0.45;
    /* 면(3막)만 따로 받는다. 안 주면 렌더러가 제 기본값(FACE_STAGGER)을 쓴다 */
    const faceStagger = opts.faceStagger != null ? opts.faceStagger : null;
    const scaleOn = opts.scale !== false;
    /* 면이 차오르는 차례 (FACE_ORDERS). 예전 이름 faceOutward 도 받는다 */
    const faceOrder = opts.faceOrder != null ? opts.faceOrder
      : (opts.faceOutward === true ? 'out' : 'layer');
    const hold = opts.hold != null ? opts.hold : 800;
    const loop = !!opts.loop;
    const onComplete = typeof opts.onComplete === 'function' ? opts.onComplete : null;

    this.stopReveal();
    this.opts.revealStagger = stagger;
    this.opts.revealFaceStagger = faceStagger;
    this.opts.revealScale = scaleOn;
    this.opts.revealFaceOrder = faceOrder;

    const self = this;
    let phase = 'reveal';
    let phaseStart = null;

    function frame(ts) {
      if (phaseStart == null) phaseStart = ts;
      const elapsed = ts - phaseStart;
      if (phase === 'reveal') {
        const progress = duration > 0 ? Math.min(1, elapsed / duration) : 1;
        self.opts.revealProgress = progress;
        self.render();
        if (progress >= 1) {
          if (onComplete) onComplete();
          if (loop) { phase = 'hold'; phaseStart = ts; }
          else { self._revealRAF = null; return; }
        }
      } else if (elapsed >= hold) {
        phase = 'reveal';
        phaseStart = ts;
        self.opts.revealProgress = 0;
        self.render();
      }
      self._revealRAF = requestAnimationFrame(frame);
    }
    self._revealRAF = requestAnimationFrame(frame);
    return this;
  };

  MujuRenderer.prototype.stopReveal = function () {
    if (this._revealRAF) {
      cancelAnimationFrame(this._revealRAF);
      this._revealRAF = null;
    }
    return this;
  };

  MujuRenderer.VERSION = '1.2.0';

  MujuRenderer.load = function (url, target, opts) {
    return fetch(url)
      .then(function (res) {
        if (!res.ok) throw new Error('MujuRenderer.load: 받아오지 못했습니다 (' + res.status + ') ' + url);
        return res.json();
      })
      .then(function (data) { return new MujuRenderer(target, data, opts); });
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = MujuRenderer;
  else global.MujuRenderer = MujuRenderer;

})(typeof window !== 'undefined' ? window : this);
