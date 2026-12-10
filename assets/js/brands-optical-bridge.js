/**
 * MEDIQ — BRANDS & PARTNERS 3D INFINITY OPTICAL GLASS BRIDGE (Three.js r160)
 * ============================================================================
 * Mobile-only (< 1024px) sculptural 3D Möbius / Infinity optical glass ribbon
 * connecting a dotted Asia-Pacific global map (left loop) with a geographically
 * accurate dotted Philippine archipelago map (right loop).
 *
 * Visual Craft:
 *   - Parametric thick bevelled twisted-ribbon infinity mesh (continuous glass)
 *   - Multi-pass optical crystal rendering: deep navy refractive body + crisp
 *     Fresnel edge highlights + dynamic travelling specular light pulse (10s)
 *   - Accurate embedded dotted maps using `window.MEDIQ_WORLD_DOTS` (Asia-Pacific
 *     crop) and `window.MEDIQ_PH_ISLANDS` (Luzon, Visayas, Mindanao, Palawan)
 *   - Subtle dark studio floor reflection beneath both loops (no glowing platform)
 *   - Gentle 12s float (3-5px) + slow +/-6 deg perspective oscillation
 *   - Zero CPU on desktop (>= 1024px), off-screen, or inactive slide; reduced-motion aware
 */
(function initMediqBrandsInfinityBridge() {
  'use strict';

  var SECTION_ID = 'brands';
  var STAGE_ID = 'brands-optical-bridge-stage';
  var CANVAS_ID = 'brands-optical-bridge-canvas';
  var MOBILE_MAX_W = 1023;

  // Exact Philippines bounding box matching about-purpose-mobile.js
  var PH_LON_MIN = 116.85, PH_LON_MAX = 126.75;
  var PH_LAT_MIN = 4.90, PH_LAT_MAX = 19.05;

  function pointInRing(x, y, ring) {
    var inside = false;
    for (var i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      var xi = ring[i][0], yi = ring[i][1];
      var xj = ring[j][0], yj = ring[j][1];
      var hit = ((yi > y) !== (yj > y)) && (x < ((xj - xi) * (y - yi)) / ((yj - yi) || 1e-9) + xi);
      if (hit) inside = !inside;
    }
    return inside;
  }

  function pointInIslands(lon, lat, islands) {
    for (var k = 0; k < islands.length; k++) {
      if (pointInRing(lon, lat, islands[k])) return true;
    }
    return false;
  }

  function createStudioEnv(THREE, renderer) {
    var pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    var c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    var ctx = c.getContext('2d');

    var g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0.0, '#142b49');
    g.addColorStop(0.32, '#274b78');
    g.addColorStop(0.55, '#081225');
    g.addColorStop(0.82, '#0c1a30');
    g.addColorStop(1.0, '#040914');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 256);

    // Wide architectural studio softboxes for refined silver-blue glass specular lines
    var boxes = [
      { x: 110, y: 42, rx: 140, ry: 26, c0: 'rgba(220,238,255,0.88)', c1: 'rgba(141,182,228,0)' },
      { x: 390, y: 48, rx: 135, ry: 24, c0: 'rgba(200,228,252,0.82)', c1: 'rgba(99,149,210,0)' },
      { x: 256, y: 215, rx: 170, ry: 28, c0: 'rgba(141,182,228,0.52)', c1: 'rgba(20,43,73,0)' },
      { x: 40, y: 128, rx: 56, ry: 80, c0: 'rgba(180,214,246,0.44)', c1: 'rgba(20,43,73,0)' },
      { x: 472, y: 128, rx: 56, ry: 80, c0: 'rgba(180,214,246,0.44)', c1: 'rgba(20,43,73,0)' }
    ];
    for (var i = 0; i < boxes.length; i++) {
      var b = boxes[i];
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.scale(1, b.ry / b.rx);
      var rg = ctx.createRadialGradient(0, 0, 2, 0, 0, b.rx);
      rg.addColorStop(0, b.c0);
      rg.addColorStop(1, b.c1);
      ctx.fillStyle = rg;
      ctx.fillRect(-b.rx, -b.rx, b.rx * 2, b.rx * 2);
      ctx.restore();
    }

    var eq = new THREE.CanvasTexture(c);
    eq.mapping = THREE.EquirectangularReflectionMapping;
    eq.colorSpace = THREE.SRGBColorSpace;
    var rt = pmrem.fromEquirectangular(eq);
    eq.dispose();
    pmrem.dispose();
    return rt;
  }

  /**
   * Build parametric sculptural thick bevelled infinity optical glass ribbon:
   * Horizontal figure-8 lemniscate with graceful 3D crossing & smooth twist
   * so left and right elliptical loops frame the two embedded dotted maps.
   */
  function createInfinityRibbonGeometry(THREE, segU, segV, rx, ry, width, thickness) {
    // Bevelled stadium cross-section around perimeter (segV segments)
    var profile = [];
    for (var j = 0; j <= segV; j++) {
      var phi = (j / segV) * Math.PI * 2;
      var cp = Math.cos(phi);
      var sp = Math.sin(phi);
      // Rounded rectangular optical-glass prism cross-section (flat polished faces, curved chamfers)
      var sx = Math.sign(cp) * Math.pow(Math.abs(cp), 0.58) * (width * 0.5);
      var sy = Math.sign(sp) * Math.pow(Math.abs(sp), 0.58) * (thickness * 0.5);
      profile.push([sx, sy]);
    }

    function evalCenter(t) {
      // Gerono-blended lemniscate with fuller elliptical open loops matching reference proportions
      var s = Math.sin(t);
      var c = Math.cos(t);
      var denom = 1 + 0.42 * s * s;
      var x = (rx * c) / denom;
      var y = (ry * s * c * 1.48) / denom;
      // Smooth 3D depth separation at central crossing so front & rear ribbons pass cleanly
      var z = 0.52 * Math.sin(t) * (0.45 + 0.55 * Math.cos(t) * Math.cos(t)) - 0.16 * Math.sin(2 * t);
      return new THREE.Vector3(x, y, z);
    }

    var positions = [];
    var uvs = [];
    var indices = [];

    var pPrev = new THREE.Vector3();
    var pCur = new THREE.Vector3();
    var pNext = new THREE.Vector3();
    var tang = new THREE.Vector3();
    var upRef = new THREE.Vector3(0, 0, 1);
    var sideVec = new THREE.Vector3();
    var normVec = new THREE.Vector3();

    var eps = 0.002;
    for (var i = 0; i <= segU; i++) {
      var uFrac = i / segU;
      var t = uFrac * Math.PI * 2;
      pCur.copy(evalCenter(t));
      pPrev.copy(evalCenter(t - eps));
      pNext.copy(evalCenter(t + eps));
      tang.subVectors(pNext, pPrev).normalize();

      // Continuous sculptural twist (1 full smooth turn across loop for Mobius-inspired optical flow)
      var twist = Math.sin(t) * 0.62 + Math.cos(2 * t) * 0.28 + 0.34;
      upRef.set(0, 0, 1);
      sideVec.crossVectors(tang, upRef);
      if (sideVec.lengthSq() < 1e-4) sideVec.set(0, 1, 0);
      sideVec.normalize();
      normVec.crossVectors(sideVec, tang).normalize();

      var ct = Math.cos(twist);
      var st = Math.sin(twist);
      var bx = sideVec.x * ct + normVec.x * st;
      var by = sideVec.y * ct + normVec.y * st;
      var bz = sideVec.z * ct + normVec.z * st;

      var nx = -sideVec.x * st + normVec.x * ct;
      var ny = -sideVec.y * st + normVec.y * ct;
      var nz = -sideVec.z * st + normVec.z * ct;

      for (var v = 0; v <= segV; v++) {
        var px = profile[v][0];
        var py = profile[v][1];
        positions.push(
          pCur.x + bx * px + nx * py,
          pCur.y + by * px + ny * py,
          pCur.z + bz * px + nz * py
        );
        uvs.push(uFrac, v / segV);
      }
    }

    var rowStride = segV + 1;
    for (var i2 = 0; i2 < segU; i2++) {
      for (var j2 = 0; j2 < segV; j2++) {
        var a = i2 * rowStride + j2;
        var b = (i2 + 1) * rowStride + j2;
        var c2 = (i2 + 1) * rowStride + (j2 + 1);
        var d = i2 * rowStride + (j2 + 1);
        indices.push(a, b, d);
        indices.push(b, c2, d);
      }
    }

    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }

  /**
   * Two-pass crystal optical glass shader (BackSide internal refraction + FrontSide
   * polished bevel Fresnel & travelling studio light reflection) so the sculpture
   * blends seamlessly into the #050B1B background with zero dark opaque shadow bands.
   */
  function createCrystalRibbonShader(THREE, isFront) {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: isFront ? THREE.FrontSide : THREE.BackSide,
      blending: isFront ? THREE.NormalBlending : THREE.NormalBlending,
      uniforms: {
        uPulsePos: { value: 0 },
        uIsFront: { value: isFront ? 1.0 : 0.0 },
        uDeepColor: { value: new THREE.Color(0x061024) },
        uMidColor: { value: new THREE.Color(0x16315c) },
        uEdgeColor: { value: new THREE.Color(0x88b4e4) },
        uSpecColor: { value: new THREE.Color(0xdcecff) }
      },
      vertexShader: [
        'varying vec3 vNormalV;',
        'varying vec3 vViewV;',
        'varying vec2 vUv;',
        'varying vec3 vPosL;',
        'void main() {',
        '  vUv = uv;',
        '  vPosL = position;',
        '  vec4 mv = modelViewMatrix * vec4(position, 1.0);',
        '  vNormalV = normalize(normalMatrix * normal);',
        '  vViewV = normalize(-mv.xyz);',
        '  gl_Position = projectionMatrix * mv;',
        '}'
      ].join('\n'),
      fragmentShader: [
        'uniform float uPulsePos;',
        'uniform float uIsFront;',
        'uniform vec3 uDeepColor;',
        'uniform vec3 uMidColor;',
        'uniform vec3 uEdgeColor;',
        'uniform vec3 uSpecColor;',
        'varying vec3 vNormalV;',
        'varying vec3 vViewV;',
        'varying vec2 vUv;',
        'varying vec3 vPosL;',
        'void main() {',
        '  vec3 N = normalize(vNormalV) * (uIsFront > 0.5 ? 1.0 : -1.0);',
        '  vec3 V = normalize(vViewV);',
        '  float ndv = clamp(dot(N, V), 0.0, 1.0);',
        '  float fres = pow(1.0 - ndv, 2.05);',
        '  float thinEdge = smoothstep(0.30, 0.02, ndv);',
        '',
        '  // Dual architectural studio softboxes (top-left + top-right + crisp bottom caustic bounce)',
        '  vec3 keyL = normalize(vec3(-0.34, 0.72, 0.60));',
        '  vec3 keyR = normalize(vec3(0.46, 0.64, 0.61));',
        '  vec3 bounce = normalize(vec3(0.0, -0.78, 0.62));',
        '  float specL = pow(max(0.0, dot(N, keyL)), 14.0);',
        '  float specR = pow(max(0.0, dot(N, keyR)), 11.0);',
        '  float softBounce = pow(max(0.0, dot(N, bounce)), 2.8) * 0.55;',
        '',
        '  // Luminous refractive emphasis at the central infinity intersection (|x| near 0)',
        '  float crossFocus = exp(-vPosL.x * vPosL.x * 0.72) * 0.44;',
        '',
        '  // Continuous travelling light reflection along ribbon U (left -> center -> right)',
        '  float du = abs(fract(vUv.x - uPulsePos + 0.5) - 0.5);',
        '  float pulse = exp(-du * du * 34.0) * (0.32 + fres * 0.78);',
        '',
        '  if (uIsFront < 0.5) {',
        '    // Back-wall internal optical glass thickness & refracted sheen',
        '    vec3 bCol = mix(uDeepColor, uMidColor, fres * 0.88 + softBounce * 0.55)',
        '              + uEdgeColor * (thinEdge * 0.58 + crossFocus * 0.52 + pulse * 0.34);',
        '    float bAlpha = clamp(0.18 + fres * 0.44 + thinEdge * 0.38 + crossFocus * 0.18, 0.0, 0.76);',
        '    gl_FragColor = vec4(bCol, bAlpha);',
        '  } else {',
        '    // Front crystal surface: high transparency center, gleaming polished bevel rims',
        '    vec3 fCol = mix(uDeepColor * 0.9, uMidColor * 1.2, fres * 0.84 + crossFocus)',
        '              + uEdgeColor * (fres * 1.05 + thinEdge * 1.02 + softBounce * 0.68 + crossFocus * 0.62)',
        '              + uSpecColor * (specL * 1.15 + specR * 0.92 + pulse * 0.95);',
        '    float fAlpha = clamp(0.11 + fres * 0.62 + thinEdge * 0.50 + specL * 0.72 + specR * 0.54 + pulse * 0.42, 0.0, 0.96);',
        '    gl_FragColor = vec4(fCol, fAlpha);',
        '  }',
        '}'
      ].join('\n')
    });
  }

  function createFloorGlowTexture(THREE) {
    var c = document.createElement('canvas');
    c.width = 256;
    c.height = 128;
    var ctx = c.getContext('2d');
    var g = ctx.createRadialGradient(128, 64, 4, 128, 64, 120);
    g.addColorStop(0.0, 'rgba(130, 178, 228, 0.38)');
    g.addColorStop(0.35, 'rgba(71, 128, 194, 0.16)');
    g.addColorStop(0.75, 'rgba(20, 43, 73, 0.04)');
    g.addColorStop(1.0, 'rgba(5, 11, 27, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 128);
    var tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  /**
   * Build embedded Asia-Pacific dotted World Map texture (Left Loop)
   * using real geographic coordinates from `window.MEDIQ_WORLD_DOTS`.
   */
  function createWorldLoopMapTexture(THREE, worldDots) {
    var size = 384;
    var c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    var ctx = c.getContext('2d');

    function redraw(glowLevel) {
      ctx.clearRect(0, 0, size, size);

      // Subtle circular glass recess tint inside loop
      var bg = ctx.createRadialGradient(size * 0.5, size * 0.5, 12, size * 0.5, size * 0.5, size * 0.46);
      bg.addColorStop(0, 'rgba(20, 43, 73, 0.24)');
      bg.addColorStop(0.78, 'rgba(8, 18, 37, 0.10)');
      bg.addColorStop(1, 'rgba(5, 11, 27, 0)');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(size * 0.5, size * 0.5, size * 0.46, 0, Math.PI * 2);
      ctx.fill();

      // Clip cleanly inside elliptical glass aperture
      ctx.save();
      ctx.beginPath();
      ctx.arc(size * 0.5, size * 0.5, size * 0.44, 0, Math.PI * 2);
      ctx.clip();

      // Asia-Pacific / Eastern Hemisphere emphasis (normalized world U in [0.46..0.95], V in [0.10..0.88])
      var uMin = 0.46, uMax = 0.96;
      var vMin = 0.12, vMax = 0.88;
      var pad = size * 0.08;
      var span = size - pad * 2;

      for (var i = 0; i < worldDots.length; i++) {
        var pt = worldDots[i];
        var wu = pt[0];
        var wv = pt[1];
        if (wu < uMin || wu > uMax || wv < vMin || wv > vMax) continue;
        var nx = (wu - uMin) / (uMax - uMin);
        var ny = (wv - vMin) / (vMax - vMin);
        var px = pad + nx * span;
        var py = pad + ny * span * 0.86 + size * 0.06;

        // Soft edge vignette so dots fade gracefully into curved glass walls
        var dx = (px - size * 0.5) / (size * 0.43);
        var dy = (py - size * 0.5) / (size * 0.43);
        var rad = Math.sqrt(dx * dx + dy * dy);
        if (rad > 0.98) continue;
        var edgeFade = Math.max(0, 1 - Math.pow(rad, 3.2));

        // Emphasize East / Southeast Asia slightly brighter
        var asiaBoost = (wu > 0.72 && wu < 0.92 && wv > 0.25 && wv < 0.65) ? 0.22 : 0;
        var alpha = Math.min(0.92, (0.48 + asiaBoost + glowLevel * 0.22) * edgeFade);
        ctx.fillStyle = 'rgba(136, 182, 232, ' + alpha.toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(px, py, 1.55, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    redraw(0);
    var tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return { tex: tex, redraw: redraw };
  }

  /**
   * Build embedded geographically accurate dotted Philippine Archipelago texture (Right Loop)
   * using real polygon coordinates from `window.MEDIQ_PH_ISLANDS`.
   */
  function createPhLoopMapTexture(THREE, islands) {
    var size = 384;
    var c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    var ctx = c.getContext('2d');

    // Rasterize crisp dot matrix once
    var dots = [];
    var step = 0.165;
    var idx = 0;
    for (var lat = PH_LAT_MIN; lat <= PH_LAT_MAX; lat += step) {
      for (var lon = PH_LON_MIN; lon <= PH_LON_MAX; lon += step) {
        if (pointInIslands(lon, lat, islands)) {
          var u = (lon - PH_LON_MIN) / (PH_LON_MAX - PH_LON_MIN);
          var v = 1 - (lat - PH_LAT_MIN) / (PH_LAT_MAX - PH_LAT_MIN);
          var h = Math.sin(idx * 12.9898 + lon * 78.233) * 43758.5453;
          var rnd = h - Math.floor(h);
          dots.push({ u: u, v: v, a: 0.50 + rnd * 0.42 });
          idx++;
        }
      }
    }

    function redraw(glowLevel) {
      ctx.clearRect(0, 0, size, size);

      var bg = ctx.createRadialGradient(size * 0.5, size * 0.5, 12, size * 0.5, size * 0.5, size * 0.46);
      bg.addColorStop(0, 'rgba(20, 43, 73, 0.24)');
      bg.addColorStop(0.78, 'rgba(8, 18, 37, 0.10)');
      bg.addColorStop(1, 'rgba(5, 11, 27, 0)');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(size * 0.5, size * 0.5, size * 0.46, 0, Math.PI * 2);
      ctx.fill();

      var mapH = size * 0.72;
      var mapW = mapH * 0.67;
      var ox = (size - mapW) * 0.5;
      var oy = (size - mapH) * 0.5;

      for (var i = 0; i < dots.length; i++) {
        var d = dots[i];
        var px = ox + d.u * mapW;
        var py = oy + d.v * mapH;
        var alpha = Math.min(0.95, d.a + glowLevel * 0.24);
        ctx.fillStyle = 'rgba(154, 196, 240, ' + alpha.toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(px, py, 1.55, 0, Math.PI * 2);
        ctx.fill();
      }

      // Subtle glowing key healthcare hub nodes (Manila, Cebu, Davao)
      var hubs = [
        [120.98, 14.60],
        [123.89, 10.31],
        [125.61, 7.07]
      ];
      for (var h2 = 0; h2 < hubs.length; h2++) {
        var hu = (hubs[h2][0] - PH_LON_MIN) / (PH_LON_MAX - PH_LON_MIN);
        var hv = 1 - (hubs[h2][1] - PH_LAT_MIN) / (PH_LAT_MAX - PH_LAT_MIN);
        var hx = ox + hu * mapW;
        var hy = oy + hv * mapH;
        ctx.fillStyle = 'rgba(220, 238, 255, ' + (0.65 + glowLevel * 0.30).toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(hx, hy, 2.35, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    redraw(0);
    var tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return { tex: tex, redraw: redraw };
  }

  function boot() {
    var section = document.getElementById(SECTION_ID);
    var stage = document.getElementById(STAGE_ID);
    var canvas = document.getElementById(CANVAS_ID);
    var showcase = document.getElementById('brands-mobile-showcase');
    if (!section || !stage || !canvas) return;
    if (stage.dataset.infinityBooted === '1') return;
    stage.dataset.infinityBooted = '1';

    var THREE = window.THREE;
    if (!THREE) {
      stage.classList.add('is-webgl-fallback');
      return;
    }

    var reduced =
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance'
      });
    } catch (_) {
      stage.classList.add('is-webgl-fallback');
      return;
    }

    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(28, 2.0, 0.1, 100);
    camera.position.set(0, 0.22, 11.4);

    var envTarget = createStudioEnv(THREE, renderer);
    scene.environment = envTarget.texture;

    // Restrained dark luxury studio lighting (upper white key + muted steel-blue rim)
    scene.add(new THREE.AmbientLight(0x5278a8, 0.72));

    var keyLight = new THREE.DirectionalLight(0xeef6ff, 2.2);
    keyLight.position.set(-4.2, 6.4, 7.2);
    scene.add(keyLight);

    var rimRight = new THREE.DirectionalLight(0x8db6e4, 1.85);
    rimRight.position.set(5.4, 3.8, 4.5);
    scene.add(rimRight);

    var backRim = new THREE.DirectionalLight(0x6395d2, 1.55);
    backRim.position.set(0, -3.5, -5.0);
    scene.add(backRim);

    // Root sculpture group (slightly 3/4 angled matching reference perspective)
    var rootGroup = new THREE.Group();
    rootGroup.rotation.set(0.16, -0.10, 0.01);
    scene.add(rootGroup);

    // 1. Thick Bevelled Sculptural Infinity Optical Glass Ribbon (Two-Pass Crystal Glass)
    var ribbonGeo = createInfinityRibbonGeometry(THREE, 176, 24, 2.72, 1.32, 0.70, 0.16);

    var backGlassMat = createCrystalRibbonShader(THREE, false);
    var backMesh = new THREE.Mesh(ribbonGeo, backGlassMat);
    backMesh.renderOrder = 2;
    rootGroup.add(backMesh);

    var frontGlassMat = createCrystalRibbonShader(THREE, true);
    var frontMesh = new THREE.Mesh(ribbonGeo, frontGlassMat);
    frontMesh.renderOrder = 4;
    rootGroup.add(frontMesh);

    // 2. Embedded Dotted Maps Suspended Cleanly Inside Left & Right Glass Loops
    var worldDots = window.MEDIQ_WORLD_DOTS || [];
    var phIslands = window.MEDIQ_PH_ISLANDS || [];

    var worldMap = createWorldLoopMapTexture(THREE, worldDots);
    var phMap = createPhLoopMapTexture(THREE, phIslands);

    var leftMapMat = new THREE.MeshBasicMaterial({
      map: worldMap.tex,
      transparent: true,
      opacity: 0.90,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    var leftMapPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.66, 1.66), leftMapMat);
    leftMapPlane.position.set(-1.56, 0.01, -0.04);
    leftMapPlane.rotation.y = 0.14;
    leftMapPlane.renderOrder = 3;
    rootGroup.add(leftMapPlane);

    var rightMapMat = new THREE.MeshBasicMaterial({
      map: phMap.tex,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    var rightMapPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 1.36), rightMapMat);
    rightMapPlane.position.set(1.54, 0.01, -0.04);
    rightMapPlane.rotation.y = -0.12;
    rightMapPlane.renderOrder = 3;
    rootGroup.add(rightMapPlane);

    // 3. Soft Studio Caustic Floor Reflections Beneath Both Loops (seamlessly blended into #050B1B)
    var floorTex = createFloorGlowTexture(THREE);
    var floorMatL = new THREE.MeshBasicMaterial({
      map: floorTex,
      transparent: true,
      opacity: 0.76,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    var floorL = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 0.76), floorMatL);
    floorL.position.set(-1.50, -1.42, -0.10);
    floorL.renderOrder = 1;
    rootGroup.add(floorL);

    var floorMatR = floorMatL.clone();
    var floorR = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 0.76), floorMatR);
    floorR.position.set(1.50, -1.42, -0.10);
    floorR.renderOrder = 1;
    rootGroup.add(floorR);

    function resize() {
      var r = stage.getBoundingClientRect();
      if (r.width < 10 || r.height < 10) return;
      var dpr = Math.min(window.devicePixelRatio || 1, 2.0);
      renderer.setPixelRatio(dpr);
      renderer.setSize(r.width, r.height, false);

      var aspect = r.width / r.height;
      camera.aspect = aspect;
      var fovRad = THREE.MathUtils.degToRad(camera.fov);
      var tanHalf = Math.tan(fovRad * 0.5);
      // Fit full infinity horizontal span [-3.35, +3.35] & vertical [-1.70, +1.55] cleanly
      var distW = 3.50 / (tanHalf * Math.max(0.65, aspect));
      var distH = 1.72 / tanHalf;
      camera.position.z = Math.max(distW, distH);
      camera.updateProjectionMatrix();
    }

    var slide0 = section.querySelector('.deck-slide[data-slide-index="0"]');
    var inView = false;
    var rafId = 0;
    var lastTs = 0;
    var elapsed = 0;
    var didReveal = false;

    function markRevealedOnce() {
      if (didReveal) return;
      didReveal = true;
      if (showcase && !showcase.classList.contains('bmob-revealed')) {
        showcase.classList.add('bmob-revealed');
      }
    }

    function isActive() {
      if (window.innerWidth > MOBILE_MAX_W) return false;
      if (!inView || document.hidden) return false;
      if (slide0 && slide0.classList.contains('opacity-0')) return false;
      var r = stage.getBoundingClientRect();
      return r.width > 10 && r.height > 10;
    }

    function renderFrame(dt) {
      if (!reduced) elapsed += dt;

      // 12s gentle vertical float (3-5px world ~ 0.055) + slow +/-6 deg perspective oscillation
      var floatOmega = (Math.PI * 2) / 12.0;
      var floatY = reduced ? 0 : Math.sin(elapsed * floatOmega) * 0.055;
      var oscY = reduced ? 0 : Math.sin(elapsed * floatOmega * 0.92) * THREE.MathUtils.degToRad(6.2);
      var oscX = reduced ? 0 : Math.cos(elapsed * floatOmega * 0.78) * THREE.MathUtils.degToRad(3.8);

      rootGroup.position.y = floatY;
      rootGroup.rotation.set(0.16 + oscX, -0.10 + oscY, 0.01);

      // 10s continuous optical light wave travelling Left Loop -> Crossing -> Right Loop
      var pulsePhase = reduced ? 0.25 : ((elapsed / 10.0) % 1 + 1) % 1;
      backGlassMat.uniforms.uPulsePos.value = pulsePhase;
      frontGlassMat.uniforms.uPulsePos.value = pulsePhase;

      // Gentle synchronized illumination progressing from left loop -> right loop
      var leftGlow = 0.5 + 0.5 * Math.cos((pulsePhase - 0.52) * Math.PI * 2);
      var rightGlow = 0.5 + 0.5 * Math.cos((pulsePhase - 0.02) * Math.PI * 2);
      leftMapMat.opacity = 0.76 + leftGlow * 0.20;
      rightMapMat.opacity = 0.78 + rightGlow * 0.20;
      floorMatL.opacity = 0.42 + leftGlow * 0.20;
      floorMatR.opacity = 0.42 + rightGlow * 0.20;

      renderer.render(scene, camera);
    }

    function loop(ts) {
      rafId = 0;
      if (!isActive()) return;
      var dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
      lastTs = ts;
      renderFrame(dt);
      if (!reduced) {
        rafId = requestAnimationFrame(loop);
      }
    }

    function sync() {
      if (isActive()) {
        markRevealedOnce();
        resize();
        if (reduced) {
          renderFrame(0);
        } else if (!rafId) {
          lastTs = 0;
          rafId = requestAnimationFrame(loop);
        }
      } else if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    }

    if (typeof IntersectionObserver !== 'undefined') {
      new IntersectionObserver(
        function (entries) {
          inView = entries.some(function (en) { return en.isIntersecting; });
          sync();
        },
        { rootMargin: '0px', threshold: 0.05 }
      ).observe(section);
    } else {
      inView = true;
    }

    var lastSlideHidden = slide0 ? slide0.classList.contains('opacity-0') : false;
    if (slide0 && typeof MutationObserver !== 'undefined') {
      new MutationObserver(function () {
        var nowHidden = slide0.classList.contains('opacity-0');
        if (nowHidden !== lastSlideHidden) {
          lastSlideHidden = nowHidden;
          sync();
        }
      }).observe(slide0, { attributes: true, attributeFilter: ['class'] });
    }

    window.addEventListener('resize', function () {
      resize();
      sync();
    }, { passive: true });
    document.addEventListener('visibilitychange', sync);

    var r0 = section.getBoundingClientRect();
    inView = r0.bottom > 0 && r0.top < (window.innerHeight || 900);
    if (isActive()) {
      markRevealedOnce();
      resize();
      renderFrame(0);
    }
    sync();
  }

  var deferredBootBound = false;
  function whenReady(tries) {
    // Strictly mobile-only (< 1024px): skip Three.js WebGL/PMREM/map setup completely on desktop
    if (window.innerWidth > MOBILE_MAX_W) {
      if (!deferredBootBound) {
        deferredBootBound = true;
        window.addEventListener('resize', function onResizeCheck() {
          if (window.innerWidth <= MOBILE_MAX_W) {
            window.removeEventListener('resize', onResizeCheck);
            whenReady(0);
          }
        }, { passive: true });
      }
      return;
    }
    if (window.THREE && window.MEDIQ_PH_ISLANDS && window.MEDIQ_WORLD_DOTS) {
      boot();
      return;
    }
    if (tries > 50) {
      boot();
      return;
    }
    setTimeout(function () { whenReady(tries + 1); }, 80);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { whenReady(0); });
  } else {
    whenReady(0);
  }
})();
