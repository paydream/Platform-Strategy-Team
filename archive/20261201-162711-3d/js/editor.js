/* 3D 그래픽 편집기 — SVG 를 두께 있는 입체로 바꾸고 색감 · 질감 · 각도 · 움직임을 슬라이더로 다듬음
   · 그리는 순서: three.js 로 배지를 그림 → 화면 캔버스에 [배경 → 배지] 순서로 합침
     (그래서 PNG · 영상 저장도 화면과 똑같이 나옴)
   · 앞면 그림은 SVG 도형을 캔버스에 직접 그려서 붙임 → PC 에서 파일로 열어도 막히지 않음
   · 값은 이 브라우저에 자동 저장 (다른 PC 로 옮길 때는 [설정 저장] 파일로) */
(function () {
  'use strict';

  var T = window.THREE;
  var APP = '3d-editor', VERSION = 2, KEY = 'yesform3dEditor';
  var NORM = 100;               // 입체는 긴 변 100 으로 맞춰 만듦 (아주 작은 SVG 도 면을 매끈하게 계산하려고)
  var VIEW_H = 2.8;              // 카메라에 보이는 세로 길이 (3D 단위) — 크기 1 = 화면 꽉 참
  var D2R = Math.PI / 180;

  function $(s) { return document.querySelector(s); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  var view = $('[data-view]'), vctx = view.getContext('2d');
  var stage = $('[data-stage]'), msg = $('[data-msg]'), dropHint = $('[data-drop]');
  var statusEl = $('[data-status]'), fileSvg = $('[data-file-svg]'), fileJson = $('[data-file-json]');

  /* ---------- 질감 프리셋 ---------- */
  var PRESETS = {
    gloss:  { label: '유광 아크릴',  roughness: 0.42, metalness: 0,    clearcoat: 1,   clearcoatRough: 0.14, iridescence: 0, envLight: 1 },
    enamel: { label: '에나멜 핀',    roughness: 0.3,  metalness: 0.15, clearcoat: 1,   clearcoatRough: 0.05, iridescence: 0, envLight: 1.1 },
    matte:  { label: '무광 플라스틱', roughness: 0.8,  metalness: 0,    clearcoat: 0,   clearcoatRough: 0.5,  iridescence: 0, envLight: 0.8 },
    metal:  { label: '금속',        roughness: 0.28, metalness: 1,    clearcoat: 0.3, clearcoatRough: 0.2,  iridescence: 0, envLight: 1.2 },
    holo:   { label: '홀로그램',    roughness: 0.2,  metalness: 0.3,  clearcoat: 1,   clearcoatRough: 0.06, iridescence: 0.9, envLight: 1.2 },
    rubber: { label: '고무',        roughness: 0.92, metalness: 0,    clearcoat: 0,   clearcoatRough: 0.6,  iridescence: 0, envLight: 0.7 }
  };
  var TONES = { neutral: T.NeutralToneMapping, aces: T.ACESFilmicToneMapping, agx: T.AgXToneMapping, none: T.NoToneMapping };

  /* ---------- 기본값 ---------- */
  var DEFAULTS = {
    // 형태 (배지 긴 변 = 1 기준)
    thickness: 0.11, bevel: 0.035, bevelSteps: 12, smooth: 48, crease: 40, raise: 0.025,
    // 질감
    preset: 'gloss', roughness: 0.42, metalness: 0, clearcoat: 1, clearcoatRough: 0.14, iridescence: 0,
    // 색감 · 빛
    trueColor: 0.75, sideShade: 0.82, sideColorOn: false, sideColor: '#8E1D29',
    exposure: 1, tone: 'neutral', envLight: 1, keyLight: 1.4, keyColor: '#FFFFFF', keyX: -0.6, keyY: 0.8,
    bgTop: '#F6F6F8', bgBottom: '#D6D7DB', bgTransparent: false,
    // 각도
    rotX: 0, rotY: 0, rotZ: 0, fov: 26, size: 0.6,
    // 움직임
    autoplay: true, axis: 'y', interval: 1.2, stiffness: 150, damping: 15, swayDeg: 4, swayPeriod: 2.4, speed: 1,
    // 내보내기
    exportSize: 1024, exportClear: true, recordSec: 4, apngSize: 512, apngFps: 30, apngColors: 0
  };

  var P = Object.assign({}, DEFAULTS);
  var svgText = window.DEFAULT_SVG;
  var savedLayers = null;
  var saved = restore();
  function pick(o) { var r = {}; Object.keys(DEFAULTS).forEach(function (k) { if (o && o[k] !== undefined) r[k] = o[k]; }); return r; }   // 예전 설정에 남은 값(색종이 등)은 버림
  if (saved && (saved.version || 1) < 2 && saved.params) { delete saved.params.bevelSteps; delete saved.params.smooth; }   // 2026-12-01 매끈함 기본값을 올려서 예전 값은 버림
  if (saved) { Object.assign(P, pick(saved.params)); if (saved.svg) svgText = saved.svg; savedLayers = saved.layers; }

  /* ---------- 3D 준비 ---------- */
  var renderer = null;
  try { renderer = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { renderer = null; }
  if (!renderer) {
    msg.hidden = false;
    msg.textContent = '이 브라우저에서는 3D를 그릴 수 없어요. 크롬 최신 버전으로 열어 주세요.';
    return;
  }
  var gl = renderer.domElement;
  renderer.setPixelRatio(1);
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);

  var scene = new T.Scene();
  var pmrem = new T.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new T.RoomEnvironment(), 0.04).texture;
  var keyLight = new T.DirectionalLight(0xffffff, 1);
  scene.add(keyLight);
  var camera = new T.PerspectiveCamera(26, 1, 0.1, 200);

  // pivot: 각도 + 회전 · holder: 90° 를 넘으면 앞면이 다시 보이게 바꿔 끼움 · root: SVG 좌표(아래로 +) 를 뒤집어 맞춤
  var pivot = new T.Group(), holder = new T.Group(), root = new T.Group();
  scene.add(pivot); pivot.add(holder); holder.add(root);

  // 앞면 그림
  var faceCanvas = document.createElement('canvas');
  faceCanvas.width = faceCanvas.height = 2048;
  var fctx = faceCanvas.getContext('2d');
  var faceTex = new T.CanvasTexture(faceCanvas);
  faceTex.colorSpace = T.SRGBColorSpace;
  faceTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  var faceMat = new T.MeshPhysicalMaterial({ map: faceTex, emissiveMap: faceTex });   // 빛 받는 색 + 원래 색(emissive) 을 섞어 씀
  var sideMat = new T.MeshPhysicalMaterial({ color: 0xffffff });

  var layers = [], warns = [];
  var bodyMesh = null, raised = [];
  var uvBox = { x: 0, y: 0, s: 1 }, unit = 1;

  // 앞 · 뒷면은 배지 긴 변을 감싸는 정사각형 기준으로 그림을 붙임 / 옆면은 단색
  var UV = {
    generateTopUV: function (g, v, a, b, c) {
      return [a, b, c].map(function (i) {
        return new T.Vector2((v[i * 3] - uvBox.x) / uvBox.s, 1 - (v[i * 3 + 1] - uvBox.y) / uvBox.s);
      });
    },
    generateSideWallUV: function () { return [new T.Vector2(), new T.Vector2(), new T.Vector2(), new T.Vector2()]; }
  };

  /* ---------- SVG 읽기 ----------
     · 레이어 = SVG 안 색이 칠해진 도형 하나하나 (선만 있는 건 빠짐)
     · Figma 프레임의 clip-path(둥근 프레임 · 잘라내기)는 도형을 실제로 잘라서 반영
     · 바탕(두께가 생기는 모양)은 기본으로 '전체 바깥선' = 보이는 레이어를 모두 합친 바깥 모양 */
  var PC = window.polygonClipping;
  var bodySel = 'all';             // 'all' 또는 레이어 번호(0부터)
  var SKIP_PARENT = /^(clipPath|mask|pattern|marker|symbol|defs)$/i;

  function gradientColor(node, fill) {
    var id = (/url\(\s*['"]?#([^'")\s]+)/.exec(fill) || [])[1];
    var doc = node && node.ownerDocument, g = id && doc && doc.getElementById(id);
    var stop = g && g.querySelector('stop');
    if (!stop) return null;
    var c = stop.getAttribute('stop-color') || (/stop-color\s*:\s*([^;]+)/.exec(stop.getAttribute('style') || '') || [])[1];
    try { return ('#' + new T.Color().setStyle(c || '#000', T.SRGBColorSpace).getHexString(T.SRGBColorSpace)).toUpperCase(); } catch (e) { return null; }
  }
  function insideSkipped(node) {
    for (var e = node && node.parentNode; e && e.nodeType === 1; e = e.parentNode) if (SKIP_PARENT.test(e.nodeName)) return true;
    return false;
  }
  function attrOrStyle(el, name) {
    var v = el.getAttribute && el.getAttribute(name);
    if (v) return v;
    var m = new RegExp(name + '\\s*:\\s*([^;]+)').exec((el.getAttribute && el.getAttribute('style')) || '');
    return m ? m[1].trim() : null;
  }
  // clip-path 안 도형을, 그걸 쓰는 요소의 좌표계(자기 · 조상 transform 포함)로 읽음
  function clipShapes(cpEl, refEl, rootAttrs) {
    var inner = [].filter.call(cpEl.childNodes, function (n) { return n.nodeType === 1; })
      .map(function (n) { return new XMLSerializer().serializeToString(n); }).join('');
    if (!inner) return null;
    if (cpEl.getAttribute('transform')) inner = '<g transform="' + cpEl.getAttribute('transform') + '">' + inner + '</g>';
    for (var e = refEl; e && e.nodeType === 1 && e.nodeName.toLowerCase() !== 'svg'; e = e.parentNode) {
      var t = e.getAttribute('transform');
      if (t) inner = '<g transform="' + t + '">' + inner + '</g>';
    }
    var data = new T.SVGLoader().parse('<svg xmlns="http://www.w3.org/2000/svg"' + rootAttrs + '>' + inner + '</svg>');
    var out = [];
    data.paths.forEach(function (p) { out.push.apply(out, T.SVGLoader.createShapes(p)); });
    return out.length ? out : null;
  }
  function clipChain(node, rootAttrs) {
    var out = [], doc = node.ownerDocument;
    for (var e = node; e && e.nodeType === 1; e = e.parentNode) {
      var cp = attrOrStyle(e, 'clip-path'), id = cp && (/url\(\s*['"]?#([^'")\s]+)/.exec(cp) || [])[1];
      var cpEl = id && doc.getElementById(id);
      if (cpEl) { var sh = clipShapes(cpEl, e, rootAttrs); if (sh) out.push(sh); }
    }
    return out;
  }

  function parseSvg(text) {
    var data = new T.SVGLoader().parse(text);
    var out = [], skipped = 0, rootAttrs = '';
    var rootEl = data.paths[0] && data.paths[0].userData.node.ownerDocument.documentElement;
    if (rootEl) ['viewBox', 'width', 'height', 'preserveAspectRatio'].forEach(function (a) {
      if (rootEl.getAttribute(a)) rootAttrs += ' ' + a + '="' + rootEl.getAttribute(a) + '"';
    });
    data.paths.forEach(function (p) {
      var st = (p.userData && p.userData.style) || {}, node = p.userData && p.userData.node;
      if (node && insideSkipped(node)) return;                       // clipPath · mask 안 도형은 그림이 아님
      if (st.fill === 'none' || st.fillOpacity === 0 || st.opacity === 0 || st.visibility === 'hidden') { skipped++; return; }
      var shapes = T.SVGLoader.createShapes(p);
      if (!shapes.length) { skipped++; return; }
      var color = /^url\(/.test(st.fill || '') ? gradientColor(node, st.fill) : null;
      out.push({
        shapes: shapes, clips: node ? clipChain(node, rootAttrs) : [], polys: {},
        color: color || ('#' + p.color.getHexString(T.SRGBColorSpace)).toUpperCase(),
        mode: 'print'
      });
    });
    var w = [];
    if (skipped) w.push('선만 있거나 빈 레이어 ' + skipped + '개는 빠졌어요 (Figma 에서 Outline stroke)');
    if (/<(linear|radial)Gradient/i.test(text)) w.push('그라데이션은 첫 색 하나로 바뀌어요');
    if (/<mask|\bmask=/i.test(text)) w.push('마스크는 적용되지 않아요');
    if (/<filter|\bfilter=/i.test(text)) w.push('그림자 · 흐림 효과는 빠져요 (대신 레이어를 도드라지게 해 보세요)');
    if (/<image/i.test(text)) w.push('SVG 안 사진은 빠져요');
    if (/<text/i.test(text)) w.push('글자는 Figma 에서 Outline text 로 내보내 주세요');
    return { layers: out, warns: w };
  }

  /* ---------- 다각형 계산 (잘라내기 · 합치기) ----------
     곡선을 div 개 점으로 나눠 다각형으로 바꾼 뒤 계산. 결과는 [다각형][바깥선, 구멍...][점][x, y] */
  function ring(pts) {
    var r = [];
    pts.forEach(function (p) {
      var q = r[r.length - 1];
      if (!q || Math.abs(q[0] - p.x) > 1e-9 || Math.abs(q[1] - p.y) > 1e-9) r.push([p.x, p.y]);
    });
    if (r.length && (r[0][0] !== r[r.length - 1][0] || r[0][1] !== r[r.length - 1][1])) r.push([r[0][0], r[0][1]]);
    return r;
  }
  function toPoly(shapes, div) {
    return shapes.map(function (s) {
      return [ring(s.getPoints(div))].concat(s.holes.map(function (h) { return ring(h.getPoints(div)); }));
    }).filter(function (poly) { return poly[0].length > 3; });
  }
  function layerPoly(l, div) {
    if (l.polys[div]) return l.polys[div];
    var mp = toPoly(l.shapes, div);
    try {
      if (PC) {
        mp = PC.union(mp);                                        // 한 레이어 안에서 겹친 도형 정리
        l.clips.forEach(function (c) { mp = PC.intersection(mp, toPoly(c, div)); });
      }
    } catch (e) { /* 계산이 안 되면 자르지 않은 모양 그대로 */ }
    l.polys[div] = mp;
    return mp;
  }
  function polyArea(mp) {
    var a = 0;
    mp.forEach(function (poly) {
      poly.forEach(function (r, ri) {
        var s = 0;
        for (var i = 0; i < r.length - 1; i++) s += r[i][0] * r[i + 1][1] - r[i + 1][0] * r[i][1];
        a += (ri ? -1 : 1) * Math.abs(s) / 2;
      });
    });
    return a;
  }
  function polyBox(mp) {
    var b = new T.Box2();
    mp.forEach(function (poly) { poly[0].forEach(function (p) { b.expandByPoint(new T.Vector2(p[0], p[1])); }); });
    return b;
  }
  function polyShapes(mp) {
    function pts(r) { return r.slice(0, -1).map(function (p) { return new T.Vector2(p[0], p[1]); }); }
    return mp.map(function (poly) {
      var sh = new T.Shape(pts(poly[0]));
      sh.holes = poly.slice(1).map(function (r) { return new T.Path(pts(r)); });
      return sh;
    });
  }
  function visible() { return layers.filter(function (l) { return l.mode !== 'hide'; }); }
  function bodyPoly(div) {
    if (bodySel !== 'all' && layers[bodySel]) return layerPoly(layers[bodySel], div);
    var vis = visible().map(function (l) { return layerPoly(l, div); }).filter(function (mp) { return mp.length; });
    if (!vis.length) return [];
    try { return PC ? PC.union.apply(null, vis) : vis[0]; } catch (e) { return vis[0]; }
  }
  // 옆면 · 바탕에 쓸 색: 바탕을 레이어로 골랐으면 그 색, 전체 바깥선이면 가장 넓게 보이는 레이어 색
  function bodyColor() {
    if (bodySel !== 'all' && layers[bodySel]) return layers[bodySel].color;
    var best = null, bestA = -1;
    visible().forEach(function (l) { var a = polyArea(layerPoly(l, 16)); if (a > bestA) { bestA = a; best = l; } });
    return best ? best.color : '#FFFFFF';
  }

  function setSvg(text, keep, keepBody) {
    var r = null;
    try { r = parseSvg(text); } catch (e) { r = null; }
    if (!r || !r.layers.length) { say('SVG 에서 그릴 도형을 찾지 못했어요'); return false; }
    svgText = text; layers = r.layers; warns = r.warns; bodySel = 'all';
    if (keep && keep.length === layers.length) {
      keep.forEach(function (s, i) {
        if (s.color) layers[i].color = s.color;
        if (s.mode === 'body') { layers[i].mode = 'print'; bodySel = i; }      // 예전 설정: 바탕으로 고른 레이어
        else if (s.mode) layers[i].mode = s.mode;
      });
      if (keepBody !== undefined && keepBody !== null) bodySel = keepBody === 'all' || !layers[keepBody] ? 'all' : +keepBody;
    }
    layers.forEach(function (l, i) { l.label = '레이어 ' + (i + 1); });
    build(); buildLayerGui(); updateStatus(); persist();
    return true;
  }

  /* ---------- 입체 만들기 ---------- */
  function fixBackUV(g, mid) {
    // 뒷면 그림이 거울처럼 뒤집혀 보이지 않게 가로로 다시 뒤집음
    var pos = g.attributes.position, uv = g.attributes.uv, grp = g.groups[0];
    if (!grp) return;
    for (var i = grp.start; i < grp.start + grp.count; i++) {
      if (pos.getZ(i) < mid) uv.setX(i, 1 - uv.getX(i));
    }
    uv.needsUpdate = true;
  }

  function clearMeshes() {
    if (bodyMesh) { root.remove(bodyMesh); bodyMesh.geometry.dispose(); bodyMesh = null; }
    raised.forEach(function (r) { root.remove(r.mesh); r.mesh.geometry.dispose(); r.mat.dispose(); });
    raised = [];
  }

  function build() {
    clearMeshes();
    var div = Math.round(P.smooth), bp = bodyPoly(div);
    if (!bp.length) { paintFace(); return; }
    var b = polyBox(bp), m = Math.max(b.max.x - b.min.x, b.max.y - b.min.y) || 1;
    var cx = (b.min.x + b.max.x) / 2, cy = (b.min.y + b.max.y) / 2;
    var n = NORM / m;
    unit = NORM;
    uvBox = { x: cx - m / 2, y: cy - m / 2, s: m };

    var bev = Math.min(P.bevel * m, P.thickness * m * 0.45);
    var depth = Math.max(m * 0.002, P.thickness * m - 2 * bev);
    var g = new T.ExtrudeGeometry(cleanShapes(polyShapes(bp), m), {
      depth: depth, bevelEnabled: bev > 0, bevelThickness: bev, bevelSize: bev,
      bevelSegments: Math.round(P.bevelSteps), curveSegments: 1, UVGenerator: UV
    });
    fixBackUV(g, depth / 2);
    g.translate(-cx, -cy, -depth / 2);
    g.scale(n, n, n);
    g = smoothNormals(g);
    bodyMesh = new T.Mesh(g, [faceMat, sideMat]);
    root.add(bodyMesh);

    var front = depth / 2 + bev, order = 0;
    layers.forEach(function (l) {
      if (l.mode !== 'raise') return;
      var lift = order++ * m * 0.002;                       // 뒤에 오는 레이어일수록 조금 더 위 (겹친 면이 깜빡이지 않게)
      var lp = layerPoly(l, div);
      if (!lp.length) return;
      var rd = Math.max(m * 0.001, P.raise * m), rb = Math.min(rd * 0.4, m * 0.006);
      var rg = new T.ExtrudeGeometry(cleanShapes(polyShapes(lp), m), {
        depth: rd, bevelEnabled: rb > 0, bevelThickness: rb, bevelSize: rb,
        bevelSegments: 4, curveSegments: 1, UVGenerator: UV
      });
      rg.translate(-cx, -cy, front + rb - m * 0.001 + lift);
      rg.scale(n, n, n);
      rg = smoothNormals(rg);
      var mat = new T.MeshPhysicalMaterial({ color: 0xffffff });
      var mesh = new T.Mesh(rg, mat);
      root.add(mesh);
      raised.push({ mesh: mesh, mat: mat, layer: l });
    });
    paintFace(); applyLook(true); setScale();
  }

  /* 면을 매끈하게: 이웃한 면끼리 꺾인 각이 '매끈하게 이을 각도'보다 작으면 빛을 부드럽게 이어 줌
     (three.js 기본은 면마다 따로 계산해서 둥근 모서리에 줄무늬처럼 각이 보임) — 0 이면 예전처럼 각진 면 */
  /* 곡선을 '곡선 매끈함' 만큼 점으로 나눈 뒤, 거의 같은 자리에 겹친 점은 지움
     (Figma SVG 는 도형 끝에 아주 짧은 선을 남길 때가 있는데, 그 자리에 옆면에 가는 줄이 생김) */
  function cleanShapes(shapes, m) {
    var eps = m * 0.0002, div = Math.round(P.smooth);
    function clean(pts) {
      var out = [];
      pts.forEach(function (p) { if (!out.length || out[out.length - 1].distanceTo(p) > eps) out.push(p); });
      while (out.length > 3 && out[0].distanceTo(out[out.length - 1]) <= eps) out.pop();
      return out;
    }
    return shapes.map(function (s) {
      var sh = new T.Shape(clean(s.getPoints(div)));
      sh.holes = s.holes.map(function (h) { return new T.Path(clean(h.getPoints(div))); });
      return sh;
    });
  }

  function smoothNormals(g) {
    return P.crease > 0 ? T.toCreasedNormals(g, P.crease * D2R) : g;
  }

  function setScale() {
    var k = VIEW_H * P.size / unit;
    root.scale.set(k, -k, k);
  }

  /* ---------- 앞면 그림 ----------
     잘라낸 다각형을 SVG 순서대로 칠함. 바깥으로 살짝(2px) 번지게 칠해서 가장자리에 다른 색이 비치지 않게 함 */
  function fillPoly(mp, color, k) {
    fctx.fillStyle = fctx.strokeStyle = color;
    fctx.lineWidth = 2 / k; fctx.lineJoin = 'round';
    mp.forEach(function (poly) {
      fctx.beginPath();
      poly.forEach(function (r) {
        r.forEach(function (p, i) { i ? fctx.lineTo(p[0], p[1]) : fctx.moveTo(p[0], p[1]); });
        fctx.closePath();
      });
      fctx.fill('evenodd');
      fctx.stroke();
    });
  }
  function paintFace() {
    var S = faceCanvas.width;
    fctx.setTransform(1, 0, 0, 1, 0, 0);
    fctx.clearRect(0, 0, S, S);
    if (!layers.length) return;
    var k = S / uvBox.s;
    fctx.setTransform(k, 0, 0, k, -uvBox.x * k, -uvBox.y * k);
    fctx.fillStyle = bodyColor();
    fctx.fillRect(uvBox.x, uvBox.y, uvBox.s, uvBox.s);       // 바탕 색을 먼저 깔아 둠
    layers.forEach(function (l) {
      if (l.mode === 'print') fillPoly(layerPoly(l, 64), l.color, k);
    });
    faceTex.needsUpdate = true;
  }

  /* ---------- 재질 · 빛 · 카메라 ---------- */
  var lastTone = null, lastIri = null;
  function applyLook(force) {
    var mats = [faceMat, sideMat].concat(raised.map(function (r) { return r.mat; }));
    var recompile = force || lastTone !== P.tone || lastIri !== (P.iridescence > 0);
    lastTone = P.tone; lastIri = P.iridescence > 0;
    mats.forEach(function (m) {
      m.roughness = P.roughness; m.metalness = P.metalness;
      m.clearcoat = P.clearcoat; m.clearcoatRoughness = P.clearcoatRough;
      m.iridescence = P.iridescence; m.iridescenceIOR = 1.6; m.iridescenceThicknessRange = [120, 680];
      if (recompile) m.needsUpdate = true;
    });
    // 원본 색 살리기: 0 이면 빛만 받은 색, 1 이면 Figma 색 그대로(반짝임만 위에 얹힘)
    var a = P.trueColor, c = new T.Color();
    function mix(mat, col) { mat.color.copy(col).multiplyScalar(1 - a); mat.emissive.copy(col).multiplyScalar(a); }
    faceMat.color.setScalar(1 - a); faceMat.emissive.setScalar(a);
    if (P.sideColorOn) c.set(P.sideColor); else c.set(bodyColor()).multiplyScalar(P.sideShade);
    mix(sideMat, c);
    raised.forEach(function (r) { mix(r.mat, c.set(r.layer.color)); });

    renderer.toneMapping = TONES[P.tone] || T.NeutralToneMapping;
    renderer.toneMappingExposure = P.exposure;
    scene.environmentIntensity = P.envLight;
    keyLight.intensity = P.keyLight;
    keyLight.color.set(P.keyColor);
    keyLight.position.set(P.keyX * 5, P.keyY * 5, 4);

    camera.fov = P.fov;
    camera.position.set(0, 0, (VIEW_H / 2) / Math.tan(P.fov * D2R / 2));   // 원근감을 바꿔도 크기는 그대로
    camera.updateProjectionMatrix();
  }

  /* ---------- 화면 크기 ---------- */
  var S = 480, dpr = 1;
  function resize() {
    var r = stage.getBoundingClientRect();
    S = Math.max(240, Math.floor(Math.min(r.width - 48, r.height - 48, 800) / 4) * 4);
    dpr = Math.min(Math.max(window.devicePixelRatio || 1, 2), 3);   // 최소 2배로 그려서 줄여 보여 줌 → 가장자리 계단 줄임
    view.style.width = view.style.height = S + 'px';
    view.width = view.height = Math.round(S * dpr);
  }
  if (window.ResizeObserver) new ResizeObserver(resize).observe(stage);
  else window.addEventListener('resize', resize);
  resize();

  /* ---------- 합치기 (화면 · PNG · 영상 공통) ---------- */
  var checker = (function () {
    var c = document.createElement('canvas'); c.width = c.height = 16;
    var x = c.getContext('2d');
    x.fillStyle = '#FFFFFF'; x.fillRect(0, 0, 16, 16);
    x.fillStyle = '#EBEDEF'; x.fillRect(0, 0, 8, 8); x.fillRect(8, 8, 8, 8);
    return vctx.createPattern(c, 'repeat');
  })();

  function compose(ctx, px, scale, forView, src) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, px, px);
    var clear = P.bgTransparent || (!forView && P.exportClear);   // PNG · APNG 는 '배경 투명하게'가 켜져 있으면 배경 없이
    if (!clear) {
      var g = ctx.createLinearGradient(0, 0, 0, px);
      g.addColorStop(0, P.bgTop); g.addColorStop(1, P.bgBottom);
      ctx.fillStyle = g; ctx.fillRect(0, 0, px, px);
    } else if (forView) {
      ctx.fillStyle = checker; ctx.fillRect(0, 0, px, px);
    }
    ctx.drawImage(src || gl, 0, 0, px, px);
  }

  /* ---------- 움직임 ---------- */
  // 움직임 상태 — 화면용(live) 하나, APNG 만들 때는 새로 하나 만들어 씀
  function newMotion() { return { th: 0, vel: 0, target: 0, clock: 0, lastFlip: 0 }; }
  var live = newMotion(), prev = performance.now();
  var dirty = {}, saveTimer = 0, rec = null, playing = true, busy = false;

  function stepMotion(m, d) {
    m.clock += d;
    if (P.autoplay && m.clock - m.lastFlip >= P.interval - 1e-6) { m.target += Math.PI; m.lastFlip = m.clock; }
    for (var i = 0, h = d / 8; i < 8; i++) {                    // 스프링 (잘게 나눠 계산해야 튀지 않음)
      var acc = P.stiffness * (m.target - m.th) - P.damping * m.vel;
      m.vel += acc * h; m.th += m.vel * h;
    }
  }
  // loopLen 을 주면 살랑임이 그 길이 안에 딱 맞게 돌도록 주기를 살짝 맞춤 → APNG 끝과 처음이 이어짐
  function applyPose(m, loopLen) {
    var k = Math.round(m.th / Math.PI), sway = P.swayDeg * D2R, wx, wy;
    if (loopLen) {
      var cy = Math.max(1, Math.round(loopLen / P.swayPeriod)), cx = Math.max(1, Math.round(cy * 1.3));
      wy = Math.sin(m.clock * 2 * Math.PI * cy / loopLen);
      wx = Math.sin(m.clock * 2 * Math.PI * cx / loopLen);
    } else {
      var ph = m.clock * 2 * Math.PI / P.swayPeriod;
      wy = Math.sin(ph); wx = Math.sin(ph * 1.3);
    }
    holder.rotation.set(P.axis === 'x' ? -k * Math.PI : 0, P.axis === 'y' ? -k * Math.PI : 0, 0);
    pivot.rotation.set(
      P.rotX * D2R + (P.axis === 'x' ? m.th : 0) + sway * 0.6 * wx,
      P.rotY * D2R + (P.axis === 'y' ? m.th : 0) + sway * wy,
      P.rotZ * D2R
    );
  }

  function spinOnce() { if (!playing) setPlaying(true); live.target += Math.PI; live.lastFlip = live.clock; }

  /* 위 도구 줄의 재생 · 멈춤 — 멈추면 시간이 멈춰서 그 순간 그대로 (끌어서 각도 바꾸기 · PNG 저장은 됨) */
  var playBtn = $('[data-act="play"]'), playIc = $('[data-play-ic]');
  function setPlaying(v) {
    playing = v;
    playIc.src = v ? 'images/ic-pause-16.svg' : 'images/ic-play-16.svg';
    playBtn.setAttribute('aria-label', v ? '멈춤' : '재생');
    playBtn.setAttribute('aria-pressed', v ? 'false' : 'true');
  }

  function frame(now) {
    var dt = Math.min(0.05, (now - prev) / 1000);
    prev = now;
    if (busy) { requestAnimationFrame(frame); return; }          // APNG 만드는 동안은 화면 그리기를 쉼

    if (dirty.build) build();
    else {
      if (dirty.face) paintFace();
      if (dirty.look) applyLook();
      if (dirty.scale) setScale();
    }
    if (dirty.save) { clearTimeout(saveTimer); saveTimer = setTimeout(persist, 400); }
    dirty = {};

    stepMotion(live, playing ? dt * P.speed : 0);
    applyPose(live);

    var px = view.width;
    if (gl.width !== px) renderer.setSize(px, px, false);
    renderer.render(scene, camera);
    compose(vctx, px, px / S, true);

    if (rec) {
      var left = Math.ceil((rec.end - now) / 1000);
      if (left !== rec.left) { rec.left = left; recBtn.textContent = '녹화 중 ' + Math.max(0, left) + '초'; }
      if (now >= rec.end && rec.mr.state === 'recording') rec.mr.stop();
    }
    requestAnimationFrame(frame);
  }

  /* ---------- 조절 패널 ---------- */
  var gui = new window.lil.GUI({ container: $('[data-panel]'), title: '조절', injectStyles: true });
  function on() {
    var keys = [].slice.call(arguments);
    return function () { keys.forEach(function (k) { dirty[k] = true; }); dirty.save = true; };
  }

  var fLayer = gui.addFolder('레이어');

  var fShape = gui.addFolder('형태');
  fShape.add(P, 'thickness', 0.02, 0.4, 0.005).name('두께').onChange(on('build'));
  fShape.add(P, 'bevel', 0, 0.1, 0.001).name('모서리 둥글기').onChange(on('build'));
  fShape.add(P, 'bevelSteps', 1, 24, 1).name('모서리 단계').onChange(on('build'));
  fShape.add(P, 'smooth', 6, 128, 1).name('곡선 매끈함').onChange(on('build'));
  fShape.add(P, 'crease', 0, 90, 1).name('매끈하게 이을 각도').onChange(on('build'));
  fShape.add(P, 'raise', 0.003, 0.12, 0.001).name('도드라짐 높이').onChange(on('build'));

  var fMat = gui.addFolder('질감');
  var presetOpts = {};
  Object.keys(PRESETS).forEach(function (k) { presetOpts[PRESETS[k].label] = k; });
  presetOpts['직접 조정'] = 'custom';
  var cPreset = fMat.add(P, 'preset', presetOpts).name('프리셋').onChange(function (k) {
    var p = PRESETS[k]; if (!p) return;
    ['roughness', 'metalness', 'clearcoat', 'clearcoatRough', 'iridescence', 'envLight'].forEach(function (n) { P[n] = p[n]; });
    gui.controllersRecursive().forEach(function (c) { c.updateDisplay(); });
    on('look')();
  });
  function custom() { if (P.preset !== 'custom') { P.preset = 'custom'; cPreset.updateDisplay(); } on('look')(); }   // 슬라이더를 직접 만지면 '직접 조정'
  fMat.add(P, 'roughness', 0, 1, 0.01).name('거칠기').onChange(custom);
  fMat.add(P, 'metalness', 0, 1, 0.01).name('금속감').onChange(custom);
  fMat.add(P, 'clearcoat', 0, 1, 0.01).name('코팅').onChange(custom);
  fMat.add(P, 'clearcoatRough', 0, 1, 0.01).name('코팅 거칠기').onChange(custom);
  fMat.add(P, 'iridescence', 0, 1, 0.01).name('무지개빛').onChange(custom);

  var fColor = gui.addFolder('색감 · 빛');
  fColor.add(P, 'trueColor', 0, 1, 0.01).name('원본 색 살리기').onChange(on('look'));
  var cShade = fColor.add(P, 'sideShade', 0.2, 1.4, 0.01).name('옆면 밝기').onChange(on('look'));
  fColor.add(P, 'sideColorOn').name('옆면 색 따로').onChange(function () { syncSide(); on('look')(); });
  var cSide = fColor.addColor(P, 'sideColor').name('옆면 색').onChange(on('look'));
  function syncSide() { cShade.enable(!P.sideColorOn); cSide.enable(P.sideColorOn); }   // 따로 쓸 때만 옆면 색, 아니면 바탕 색 밝기로
  fColor.add(P, 'exposure', 0.3, 2.5, 0.01).name('밝기(노출)').onChange(on('look'));
  fColor.add(P, 'tone', { '자연스럽게': 'neutral', '진하게 (ACES)': 'aces', '부드럽게 (AgX)': 'agx', '보정 없음': 'none' }).name('색 보정').onChange(on('look'));
  fColor.add(P, 'envLight', 0, 3, 0.01).name('주변 반사').onChange(on('look'));
  fColor.add(P, 'keyLight', 0, 6, 0.05).name('조명 세기').onChange(on('look'));
  fColor.addColor(P, 'keyColor').name('조명 색').onChange(on('look'));
  fColor.add(P, 'keyX', -1, 1, 0.01).name('조명 좌우').onChange(on('look'));
  fColor.add(P, 'keyY', -1, 1, 0.01).name('조명 위아래').onChange(on('look'));
  fColor.addColor(P, 'bgTop').name('배경 위').onChange(on());
  fColor.addColor(P, 'bgBottom').name('배경 아래').onChange(on());
  fColor.add(P, 'bgTransparent').name('투명 배경').onChange(on());

  var fAngle = gui.addFolder('각도');
  var cRotX = fAngle.add(P, 'rotX', -60, 60, 0.5).name('위아래 기울기').onChange(on());
  var cRotY = fAngle.add(P, 'rotY', -180, 180, 0.5).name('좌우 돌림').onChange(on());
  fAngle.add(P, 'rotZ', -180, 180, 0.5).name('평면 회전').onChange(on());
  fAngle.add(P, 'fov', 10, 70, 1).name('원근감').onChange(on('look'));
  fAngle.add(P, 'size', 0.15, 0.95, 0.01).name('크기').onChange(on('scale'));
  fAngle.add({ go: function () { P.rotX = P.rotY = P.rotZ = 0; refreshDisplay(); on()(); } }, 'go').name('정면으로');

  var fMove = gui.addFolder('움직임');
  fMove.add(P, 'autoplay').name('자동으로 돌기').onChange(function (v) { if (v) live.lastFlip = live.clock; on()(); });
  fMove.add(P, 'axis', { '좌우로 돌기': 'y', '위아래로 돌기': 'x' }).name('도는 방향').onChange(on());
  fMove.add(P, 'interval', 0.4, 6, 0.1).name('도는 간격(초)').onChange(on());
  fMove.add(P, 'stiffness', 30, 400, 1).name('스프링 세기').onChange(on());
  fMove.add(P, 'damping', 4, 40, 0.5).name('스프링 멈춤').onChange(on());
  fMove.add(P, 'swayDeg', 0, 20, 0.5).name('살랑임 크기').onChange(on());
  fMove.add(P, 'swayPeriod', 0.8, 8, 0.1).name('살랑임 속도(초)').onChange(on());
  fMove.add(P, 'speed', 0.1, 2, 0.05).name('재생 속도').onChange(on());
  fMove.add({ go: spinOnce }, 'go').name('한 번 돌리기');

  var fOut = gui.addFolder('내보내기');
  fOut.add(P, 'exportClear').name('배경 투명하게 (PNG · APNG)').onChange(on());
  fOut.add(P, 'exportSize', { '512 × 512': 512, '1024 × 1024': 1024, '2048 × 2048': 2048 }).name('PNG 크기').onChange(on());
  fOut.add(P, 'recordSec', 1, 15, 1).name('영상 길이(초)').onChange(on());
  fOut.add(P, 'apngSize', { '256 × 256': 256, '512 × 512': 512, '768 × 768': 768, '1024 × 1024': 1024 }).name('APNG 크기').onChange(on());
  fOut.add(P, 'apngFps', { '20장': 20, '24장': 24, '30장': 30 }).name('APNG 초당 장수').onChange(on());
  fOut.add(P, 'apngColors', { '원본 그대로': 0, '256색 (용량 ↓)': 256, '128색 (용량 ↓↓)': 128 }).name('APNG 색').onChange(on());

  function refreshDisplay() { gui.controllersRecursive().forEach(function (c) { c.updateDisplay(); }); syncSide(); }
  syncSide();

  var MODES = { '그림으로 붙임': 'print', '도드라지게': 'raise', '숨김': 'hide' };
  var layerState = { body: 'all' };
  function buildLayerGui() {
    fLayer.folders.slice().forEach(function (f) { f.destroy(); });
    fLayer.controllers.slice().forEach(function (c) { c.destroy(); });
    var opts = { '전체 바깥선 (레이어 합침)': 'all' };
    layers.forEach(function (l, i) { opts[l.label + ' 모양'] = String(i); });
    layerState.body = String(bodySel);
    fLayer.add(layerState, 'body', opts).name('바탕 모양').onChange(function (v) {
      bodySel = v === 'all' ? 'all' : +v;
      buildLayerGui(); updateStatus(); on('build')();
    });
    layers.forEach(function (l, i) {
      var f = fLayer.addFolder(l.label + (bodySel === i ? ' · 바탕' : '') + (l.clips.length ? ' · 잘림' : ''));
      f.addColor(l, 'color').name('색').onChange(on('face', 'look'));
      f.add(l, 'mode', MODES).name('표현').onChange(function () {
        updateStatus();
        on('build')();
      });
      if (layers.length > 6) f.close();
    });
  }

  /* ---------- 저장 · 불러오기 ---------- */
  function snapshot() {
    return { app: APP, version: VERSION, params: P, layers: layers.map(function (l) { return { color: l.color, mode: l.mode }; }), body: bodySel, svg: svgText };
  }
  function persist() { try { localStorage.setItem(KEY, JSON.stringify(snapshot())); } catch (e) {} }
  function restore() {
    try { var o = JSON.parse(localStorage.getItem(KEY) || 'null'); if (o && o.app === APP) return o; } catch (e) {}
    return null;
  }
  function stamp() {
    var d = new Date(), z = function (n) { return (n < 10 ? '0' : '') + n; };
    return String(d.getFullYear()).slice(2) + z(d.getMonth() + 1) + z(d.getDate()) + '_' + z(d.getHours()) + z(d.getMinutes()) + z(d.getSeconds());
  }
  function download(blob, name) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
  }
  function loadSettings(o) {
    if (!o || o.app !== APP) { say('이 편집기에서 저장한 설정 파일이 아니에요'); return; }
    Object.keys(P).forEach(function (k) { P[k] = DEFAULTS[k]; });
    Object.assign(P, pick(o.params));
    refreshDisplay();
    setSvg(o.svg || svgText, o.layers, o.body);
    on('build')();
    say('설정을 불러왔어요');
  }
  function readFile(f) {
    var r = new FileReader();
    r.onload = function () {
      var t = String(r.result || '');
      if (/\.json$/i.test(f.name) || /^\s*\{/.test(t)) {
        try { loadSettings(JSON.parse(t)); } catch (e) { say('설정 파일을 읽지 못했어요'); }
      } else if (setSvg(t)) say(f.name + ' 을 불러왔어요');
    };
    r.readAsText(f);
  }

  /* ---------- 저장 위치 ----------
     [저장 위치]에서 폴더를 한 번 고르면 PNG · APNG · 영상 · 설정이 모두 그 폴더로 바로 저장됨 (크롬)
     · 고른 폴더는 이 브라우저에 기억 — 브라우저를 다시 열면 첫 저장 때 '파일 수정 허용' 창이 한 번 뜸
     · 폴더를 안 골랐거나, 못 쓰는 브라우저면 다운로드 폴더로 저장 */
  var dirHandle = null, dirBtn = $('[data-act="dir"]'), dirName = $('[data-dir-name]');
  function idb(mode, fn) {
    return new Promise(function (resolve, reject) {
      try {
        var open = indexedDB.open('yesform3dEditor', 1);
        open.onupgradeneeded = function () { open.result.createObjectStore('kv'); };
        open.onerror = function () { reject(open.error); };
        open.onsuccess = function () {
          var db = open.result, tx = db.transaction('kv', mode), req = fn(tx.objectStore('kv'));
          tx.oncomplete = function () { db.close(); resolve(req && req.result); };
          tx.onerror = function () { db.close(); reject(tx.error); };
        };
      } catch (e) { reject(e); }
    });
  }
  function showDir() { dirName.textContent = '저장 위치: ' + (dirHandle ? dirHandle.name : '다운로드'); }
  function pickDir() {
    if (!window.showDirectoryPicker) { say('이 브라우저는 저장 위치를 고를 수 없어요. 다운로드 폴더로 저장돼요'); return; }
    window.showDirectoryPicker({ id: 'yesform3d', mode: 'readwrite' }).then(function (h) {
      dirHandle = h; showDir();
      idb('readwrite', function (st) { return st.put(h, 'dir'); }).catch(function () {});
      say('이제 ' + h.name + ' 폴더로 저장해요');
    }).catch(function (e) {
      var m = (e && (e.message || e.name)) || '';
      if (/Intercepted/i.test(m)) say('이 창은 자동 조작 창이라 폴더를 고를 수 없어요. 폴더에서 index.html 을 더블클릭해 평소 크롬으로 열어 주세요');
      else if (!e || e.name !== 'AbortError') say('저장 위치를 고르지 못했어요 (' + m + ')');   // 창을 그냥 닫은 경우(AbortError)는 조용히 넘김
    });
  }
  // 저장 버튼을 누른 그 자리에서 불러야 함 (권한 창은 클릭 직후에만 뜰 수 있음)
  function ensureDir() {
    if (!dirHandle || !dirHandle.queryPermission) return Promise.resolve(false);
    var o = { mode: 'readwrite' };
    return dirHandle.queryPermission(o).then(function (p) {
      return p === 'granted' ? true : dirHandle.requestPermission(o).then(function (q) { return q === 'granted'; });
    }).catch(function () { return false; });
  }
  function saveFile(blob, name, ok) {
    if (ok && dirHandle) {
      return dirHandle.getFileHandle(name, { create: true })
        .then(function (fh) { return fh.createWritable(); })
        .then(function (w) { return w.write(blob).then(function () { return w.close(); }); })
        .then(function () { return dirHandle.name + ' 폴더'; })
        .catch(function () { download(blob, name); return '다운로드 폴더'; });
    }
    download(blob, name);
    return Promise.resolve('다운로드 폴더');
  }
  function sizeText(n) { return n > 1048576 ? (n / 1048576).toFixed(1) + 'MB' : Math.max(1, Math.round(n / 1024)) + 'KB'; }

  /* PNG: 지금 화면을 고른 크기로 다시 그려서 저장 */
  function savePng() {
    var allow = ensureDir();
    var E = +P.exportSize, R = Math.min(E * 2, 4096);      // 2배로 그린 뒤 줄여서 저장 → 가장자리가 부드러움
    renderer.setSize(R, R, false);
    renderer.render(scene, camera);
    var tmp = document.createElement('canvas'); tmp.width = tmp.height = R;
    tmp.getContext('2d').putImageData(grabGL(R), 0, 0);
    var c = document.createElement('canvas'); c.width = c.height = E;
    var cx2 = c.getContext('2d'); cx2.imageSmoothingQuality = 'high';
    compose(cx2, E, E / S, false, tmp);
    renderer.setSize(view.width, view.width, false);
    c.toBlob(function (b) {
      if (!b) return;
      var name = '3d_' + stamp() + '.png';
      allow.then(function (ok) { return saveFile(b, name, ok); })
        .then(function (where) { say('PNG 를 저장했어요 → ' + where + ' · ' + name + ' (' + E + ' × ' + E + ')'); });
    }, 'image/png');
  }

  /* APNG: 한 바퀴를 정해진 간격으로 한 장씩 그려서 움직이는 PNG 로 저장 (끝없이 반복)
     · 화면 녹화가 아니라 한 장씩 계산해서 그림 → 컴퓨터가 느려도 끊김 없이 일정한 속도
     · 미리 세 바퀴를 돌려 둔 뒤 한 바퀴를 담아서, 마지막 장 다음에 첫 장이 와도 튀지 않음 */
  var apngBtn = $('[data-act="apng"]'), APNG_LIMIT = 48e6;     // 장수 × 가로 × 세로 상한 (메모리 보호)
  function apngPlan() {
    var fps = +P.apngFps, L = P.autoplay ? P.interval : (P.swayDeg > 0 ? P.swayPeriod : 0);
    var n = L ? Math.max(2, Math.round(L * fps)) : 1;
    return { fps: fps, L: L, n: n, step: L ? L / n : 0, size: +P.apngSize };
  }
  function buildFrames(plan, extra, progress) {
    var E = plan.size, R = Math.min(E * 2, 4096), total = plan.n + (extra || 0);
    var c = document.createElement('canvas'); c.width = c.height = E;
    var ctx = c.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    var m = newMotion(), frames = [], i = 0;
    for (var w = 0; w < plan.n * 3; w++) stepMotion(m, plan.step);
    renderer.setSize(R, R, false);
    var tmp = document.createElement('canvas'); tmp.width = tmp.height = R;
    var tctx = tmp.getContext('2d');
    // 3D 화면을 그림처럼 옮기면(drawImage) 브라우저가 한 번에 여러 장일 때 첫 장만 돌려줌 → 그린 직후 픽셀을 바로 읽어서 씀
    return new Promise(function (resolve) {
      (function chunk() {
        var t0 = performance.now();
        while (i < total && performance.now() - t0 < 40) {
          applyPose(m, plan.L);
          renderer.render(scene, camera);
          tctx.putImageData(grabGL(R), 0, 0);
          compose(ctx, E, E / S, false, tmp);
          frames.push(ctx.getImageData(0, 0, E, E).data.buffer);
          stepMotion(m, plan.step);
          i++;
        }
        if (progress) progress(i, total);
        if (i < total) setTimeout(chunk, 0); else resolve(frames);
      })();
    });
  }
  // 방금 그린 3D 화면 픽셀을 바로 읽음 — 위아래가 뒤집혀 있고, 반투명 부분은 색에 투명도가 곱해져 있어서 풀어 줌
  function grabGL(R) {
    var g = renderer.getContext(), px = new Uint8Array(R * R * 4);
    g.readPixels(0, 0, R, R, g.RGBA, g.UNSIGNED_BYTE, px);
    var out = new ImageData(R, R), d = out.data, row = R * 4;
    for (var y = 0; y < R; y++) {
      var sp = (R - 1 - y) * row, dp = y * row;
      for (var x = 0; x < row; x += 4) {
        var a = px[sp + x + 3];
        if (!a) continue;
        var k = 255 / a;
        d[dp + x] = Math.min(255, px[sp + x] * k + 0.5);
        d[dp + x + 1] = Math.min(255, px[sp + x + 1] * k + 0.5);
        d[dp + x + 2] = Math.min(255, px[sp + x + 2] * k + 0.5);
        d[dp + x + 3] = a;
      }
    }
    return out;
  }
  function saveApng() {
    if (busy) return;
    if (!window.UPNG) { say('APNG 만드는 도구를 불러오지 못했어요'); return; }
    var plan = apngPlan();
    if (plan.n * plan.size * plan.size > APNG_LIMIT) {
      say('APNG 가 너무 커요 — APNG 크기 · 초당 장수를 줄이거나 도는 간격을 짧게 해 주세요');
      return;
    }
    var allow = ensureDir(), label = apngBtn.textContent;
    busy = true; apngBtn.disabled = true;
    buildFrames(plan, 0, function (i, t) { apngBtn.textContent = '그리는 중 ' + Math.round(i / t * 100) + '%'; })
      .then(function (frames) {
        apngBtn.textContent = '압축하는 중';
        return new Promise(function (r) { setTimeout(function () { r(frames); }, 30); });
      })
      .then(function (frames) {
        var dels = frames.map(function () { return Math.round(1000 / plan.fps); });
        var buf = window.UPNG.encode(frames, plan.size, plan.size, +P.apngColors, dels);
        var blob = new Blob([buf], { type: 'image/png' }), name = '3d_' + stamp() + '_apng.png';
        return allow.then(function (ok) { return saveFile(blob, name, ok); }).then(function (where) {
          say('APNG 를 저장했어요 → ' + where + ' · ' + name + ' (' + plan.size + ' × ' + plan.size + ' · ' + plan.n + '장 · ' +
            (P.bgTransparent || P.exportClear ? '투명 배경 · ' : '') +
            (plan.L ? plan.L.toFixed(1) + '초 반복' : '움직임 없음') + ' · ' + sizeText(blob.size) + ')');
        });
      })
      .catch(function (e) { say('APNG 를 만들지 못했어요' + (e && e.message ? ' (' + e.message + ')' : '')); if (window.console) console.error(e); })
      .then(function () {
        renderer.setSize(view.width, view.width, false);
        busy = false; apngBtn.disabled = false; apngBtn.textContent = label;
      });
  }
  // 반복 이음새 확인용: 첫 장과 '한 바퀴 뒤' 장의 평균 차이 (0 에 가까우면 매끈하게 이어짐)
  function loopCheck(size) {
    var plan = apngPlan(); plan.size = size || 128;
    busy = true;
    return buildFrames(plan, 1).then(function (f) {
      renderer.setSize(view.width, view.width, false); busy = false;
      var a = new Uint8Array(f[0]), b = new Uint8Array(f[f.length - 1]), sum = 0;
      for (var i = 0; i < a.length; i++) sum += Math.abs(a[i] - b[i]);
      return { frames: plan.n, diff: sum / a.length };
    });
  }

  /* 영상: 화면을 그대로 녹화 (크롬은 MP4, 안 되면 WebM) */
  var recBtn = $('[data-act="rec"]');
  function record() {
    if (rec) return;
    if (!view.captureStream || !window.MediaRecorder) { say('이 브라우저는 영상 저장을 지원하지 않아요'); return; }
    var types = ['video/mp4;codecs=avc1.640028', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'];
    var type = types.filter(function (t) { return MediaRecorder.isTypeSupported(t); })[0];
    if (!type) { say('이 브라우저는 영상 저장을 지원하지 않아요'); return; }
    var chunks = [], mr = new MediaRecorder(view.captureStream(60), { mimeType: type, videoBitsPerSecond: 16e6 });
    mr.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
    var allow = ensureDir();
    mr.onstop = function () {
      var ext = /mp4/.test(type) ? 'mp4' : 'webm', name = '3d_' + stamp() + '.' + ext;
      var blob = new Blob(chunks, { type: type.split(';')[0] });
      rec = null; recBtn.textContent = '영상 저장'; recBtn.classList.remove('is-rec');
      allow.then(function (ok) { return saveFile(blob, name, ok); })
        .then(function (where) { say('영상을 저장했어요 → ' + where + ' · ' + name); });
    };
    mr.start(250);
    rec = { mr: mr, end: performance.now() + P.recordSec * 1000, left: -1 };
    recBtn.classList.add('is-rec');
  }

  var resetArmed = 0, resetBtn = $('[data-act="reset"]');
  function resetValues() {
    if (!resetArmed) {
      resetArmed = setTimeout(function () { resetArmed = 0; resetBtn.textContent = '값 초기화'; }, 3000);
      resetBtn.textContent = '한 번 더 누르면 초기화';
      return;
    }
    clearTimeout(resetArmed); resetArmed = 0; resetBtn.textContent = '값 초기화';
    Object.keys(P).forEach(function (k) { P[k] = DEFAULTS[k]; });
    refreshDisplay();
    setSvg(svgText);               // 레이어 색 · 표현도 SVG 처음 값으로
    say('값을 처음으로 되돌렸어요 (SVG 는 그대로)');
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-act]');
    if (!b) return;
    var act = b.getAttribute('data-act');
    if (act === 'play') setPlaying(!playing);
    else if ((act === 'open' || act === 'load' || act === 'dir') && AUTOMATED) say(AUTO_MSG);
    else if (act === 'open') fileSvg.click();
    else if (act === 'png') savePng();
    else if (act === 'apng') saveApng();
    else if (act === 'rec') record();
    else if (act === 'dir') pickDir();
    else if (act === 'save') {
      var allow = ensureDir(), name = '3d_settings_' + stamp() + '.json';
      var blob = new Blob([JSON.stringify(snapshot(), null, 2)], { type: 'application/json' });
      allow.then(function (ok) { return saveFile(blob, name, ok); })
        .then(function (where) { say('설정 파일을 저장했어요 → ' + where + ' · ' + name); });
    }
    else if (act === 'load') fileJson.click();
    else if (act === 'reset') resetValues();
  });
  fileSvg.addEventListener('change', function () { if (fileSvg.files[0]) readFile(fileSvg.files[0]); fileSvg.value = ''; });
  fileJson.addEventListener('change', function () { if (fileJson.files[0]) readFile(fileJson.files[0]); fileJson.value = ''; });

  // Figma 에서 Copy as SVG 후 Ctrl+V
  document.addEventListener('paste', function (e) {
    if (e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
    var t = e.clipboardData && e.clipboardData.getData('text/plain');
    if (!t || t.indexOf('<svg') < 0) return;
    e.preventDefault();
    if (setSvg(t)) say('붙여넣은 SVG 로 바꿨어요');
  });

  // 끌어다 놓기 (SVG 또는 설정 파일)
  stage.addEventListener('dragover', function (e) { e.preventDefault(); dropHint.hidden = false; });
  stage.addEventListener('dragleave', function (e) { if (!stage.contains(e.relatedTarget)) dropHint.hidden = true; });
  stage.addEventListener('drop', function (e) {
    e.preventDefault(); dropHint.hidden = true;
    var f = e.dataTransfer && e.dataTransfer.files[0];
    if (f) readFile(f);
  });

  // 화면을 끌면 각도가 바뀜 (패널 값도 같이 바뀜)
  var drag = null;
  view.addEventListener('pointerdown', function (e) {
    drag = { x: e.clientX, y: e.clientY, rx: P.rotX, ry: P.rotY };
    view.setPointerCapture(e.pointerId);
    view.classList.add('is-drag');
  });
  view.addEventListener('pointermove', function (e) {
    if (!drag) return;
    P.rotY = Math.round(clamp(drag.ry + (e.clientX - drag.x) * 0.4, -180, 180) * 2) / 2;
    P.rotX = Math.round(clamp(drag.rx + (e.clientY - drag.y) * 0.4, -60, 60) * 2) / 2;
    cRotX.updateDisplay(); cRotY.updateDisplay();
    dirty.save = true;
  });
  function endDrag() { drag = null; view.classList.remove('is-drag'); }
  view.addEventListener('pointerup', endDrag);
  view.addEventListener('pointercancel', endDrag);

  /* ---------- 아래 안내 줄 ---------- */
  // Claude 가 확인용으로 띄운 자동 조작 창에서는 파일 고르기 창이 막혀 있음 → 바로 알려 줌
  var AUTOMATED = navigator.webdriver === true;
  var AUTO_MSG = '지금 창은 자동 조작 창이라 SVG 열기 · 설정 불러오기 · 저장 위치가 막혀 있어요. 폴더에서 index.html 을 더블클릭해 평소 크롬으로 열어 주세요';
  var sayTimer = 0;
  function updateStatus() {
    if (sayTimer) return;
    var c = { print: 0, raise: 0, hide: 0 };
    layers.forEach(function (l) { c[l.mode]++; });
    var text = '레이어 ' + layers.length + '개 · 그림 ' + c.print + ' · 도드라짐 ' + c.raise + (c.hide ? ' · 숨김 ' + c.hide : '') +
      ' · 바탕: ' + (bodySel === 'all' ? '전체 바깥선' : layers[bodySel].label) +
      '  |  화면을 끌면 각도가 바뀌어요 · Figma 에서 Copy as SVG 후 Ctrl+V 로 바꿀 수 있어요';
    statusEl.textContent = text;
    if (AUTOMATED) {
      var am = document.createElement('span');
      am.className = 'status__warn';
      am.textContent = '  ·  ' + AUTO_MSG;
      statusEl.appendChild(am);
    }
    if (warns.length) {
      var w = document.createElement('span');
      w.className = 'status__warn';
      w.textContent = '  ·  ' + warns.join(' · ');
      statusEl.appendChild(w);
    }
  }
  function say(text) {
    clearTimeout(sayTimer);
    statusEl.textContent = text;
    sayTimer = setTimeout(function () { sayTimer = 0; updateStatus(); }, 3000);
  }

  /* ---------- 시작 ---------- */
  if (!setSvg(svgText, savedLayers, saved && saved.body)) setSvg(window.DEFAULT_SVG);
  showDir();
  idb('readonly', function (st) { return st.get('dir'); }).then(function (h) { if (h) { dirHandle = h; showDir(); } }).catch(function () {});
  requestAnimationFrame(frame);

  // 브라우저 콘솔에서 값을 직접 볼 때 쓰는 손잡이
  window.editor3d = {
    params: P, layers: function () { return layers; }, setSvg: setSvg, spin: spinOnce, play: setPlaying, loopCheck: loopCheck,
    mark: function (k) { dirty[k || 'build'] = true; dirty.save = true; }, refresh: refreshDisplay
  };
})();
