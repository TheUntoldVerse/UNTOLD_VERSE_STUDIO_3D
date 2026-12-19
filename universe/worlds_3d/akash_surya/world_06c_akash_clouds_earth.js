/* ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO
 * WORLD #6: ANTARIKSHA SURYA-CHHALANG — REALISTIC SKY, CLOUDS & EARTH
 * FILE 3 OF 5: world_06c_akash_clouds_earth.js (v5.2 — Real-Life Cloud Decks)
 * ----------------------------------------------------------------------------
 * Path: universe/worlds_3d/akash_surya/world_06c_akash_clouds_earth.js
 * Namespace: STUDIO._AkashCloudsEarth
 *
 * FIXES IN v5.2:
 *   • REMOVED all circular broccoli/sponge stamp billboards completely!
 *   • Built realistic continuous multi-layered Storm Overcast Canopies rolling
 *     organically from the upper-left horizon (flat condensed slate bases +
 *     sunlit copper edges + localized internal lightning glow!)
 *   • Multi-altitude wispy Dawn Stratocumulus & Valley Cloud-Sea decks with
 *     gentle horizontal vapor wisps (ZERO cartoonish blobs!)
 *   • 150x120 Curving Snowy Himalayas, Emerald Valleys & Golden Horizon Curve
 * ============================================================================ */
(function (global) {
  'use strict';

  var STUDIO = global.UNTOLD_STUDIO;
  if (!STUDIO) {
    throw new Error('[world_06c_akash_clouds_earth] UNTOLD_STUDIO core not loaded!');
  }
  var M = STUDIO.MathKit;

  function lin3(r, g, b) {
    return [Math.pow(r, 2.2), Math.pow(g, 2.2), Math.pow(b, 2.2)];
  }

  function clamp01(v) {
    return v < 0 ? 0 : (v > 1 ? 1 : v);
  }

  function smoothstep(e0, e1, x) {
    var t = clamp01((x - e0) / (e1 - e0));
    return t * t * (3 - 2 * t);
  }

  /* --------------------------------------------------------------------------
   * 1. ADRENO-SAFE REALISTIC CLOUD & EARTH GLSL SHADERS (ZERO pow()!)
   * -------------------------------------------------------------------------- */
  var CLOUD_VERT = [
    'varying vec2 vUv;',
    'varying vec3 vWorldPos;',
    'void main() {',
    '  vUv = uv;',
    '  vec4 wp = modelMatrix * vec4(position, 1.0);',
    '  vWorldPos = wp.xyz;',
    '  gl_Position = projectionMatrix * viewMatrix * wp;',
    '}'
  ].join('\n');

  // Continuous sweeping storm/dawn sky canopy (no floating circular bush stamps!)
  var SKY_CANOPY_FRAG = [
    'uniform sampler2D uCloudMap;',
    'uniform float uTime;',
    'uniform vec2 uTiling;',
    'uniform vec2 uDrift;',
    'uniform vec3 uLitColor;',
    'uniform vec3 uMidColor;',
    'uniform vec3 uShadowColor;',
    'uniform vec3 uRimColor;',
    'uniform vec3 uFlashColor;',
    'uniform vec3 uFlashCenter;',
    'uniform float uFlashAmount;',
    'uniform vec2 uEdgeRangeX;',
    'uniform vec2 uEdgeRangeZ;',
    'uniform float uDensityCut;',
    'uniform float uOpacity;',
    'varying vec2 vUv;',
    'varying vec3 vWorldPos;',

    'void main() {',
    '  vec2 uvBase = vWorldPos.xz * uTiling + uDrift * uTime;',
    '  vec4 c0 = texture2D(uCloudMap, uvBase);',
    '  vec4 cSun = texture2D(uCloudMap, uvBase + vec2(0.016, -0.020));',
    '  vec4 cFine = texture2D(uCloudMap, uvBase * 2.3 - vec2(uTime * 0.0018, 0.0));',

    '  float h = c0.r * 0.68 + cFine.g * 0.32;',
    '  float hSun = cSun.r * 0.68 + cFine.g * 0.32;',
    '  float slope = clamp((h - hSun) * 6.5 + 0.30, 0.0, 1.0);',

    '  // Soft organic feathered sky borders so storm & dawn decks sweep seamlessly across sky',
    '  float xFade = smoothstep(uEdgeRangeX.x, uEdgeRangeX.y, vWorldPos.x + (c0.r - 0.5) * 48.0);',
    '  float zFade = smoothstep(uEdgeRangeZ.x, uEdgeRangeZ.y, vWorldPos.z + (cFine.g - 0.5) * 38.0);',
    '  float shape = smoothstep(uDensityCut, uDensityCut + 0.34, h) * xFade * zFade;',
    '  if (shape < 0.01) discard;',

    '  vec3 col = mix(uShadowColor, uMidColor, smoothstep(0.22, 0.72, h));',
    '  col = mix(col, uLitColor, smoothstep(0.56, 0.94, h) * slope);',

    '  // Bright warm sunlight rim along broken storm front edges facing Surya',
    '  float frontEdge = smoothstep(0.82, 0.14, shape) * smoothstep(0.35, 0.85, h);',
    '  col += uRimColor * frontEdge * 0.72;',

    '  // Localized thunderhead lightning flash inside storm cloud',
    '  vec2 dFlash = vWorldPos.xz - uFlashCenter.xz;',
    '  float flashProx = exp(-clamp(dot(dFlash, dFlash) * 0.00085, 0.0, 16.0));',
    '  col += uFlashColor * uFlashAmount * flashProx * shape;',

    '  float farMelt = smoothstep(255.0, 195.0, length(vWorldPos.xz));',
    '  float a = clamp(shape * uOpacity * farMelt, 0.0, 0.92);',
    '  gl_FragColor = clamp(vec4(col, a), 0.0, 1.38);',
    '}'
  ].join('\n');

  var VALLEY_CLOUD_FRAG = [
    'uniform sampler2D uCloudMap;',
    'uniform float uTime;',
    'uniform vec2 uTiling;',
    'uniform vec2 uDrift;',
    'uniform vec3 uSunRimColor;',
    'uniform vec3 uMidCloudColor;',
    'uniform vec3 uShadowColor;',
    'uniform vec3 uHorizonFog;',
    'uniform float uOpacity;',
    'varying vec2 vUv;',
    'varying vec3 vWorldPos;',

    'void main() {',
    '  vec2 uvBase = vWorldPos.xz * uTiling + uDrift * uTime;',
    '  vec4 c0 = texture2D(uCloudMap, uvBase);',
    '  vec4 cSun = texture2D(uCloudMap, uvBase + vec2(0.014, -0.020));',
    '  vec4 cSub = texture2D(uCloudMap, uvBase * 2.2 - vec2(uTime * 0.002, 0.0));',

    '  float h = c0.r * 0.70 + cSub.g * 0.30;',
    '  float hSun = cSun.r * 0.70 + cSub.g * 0.30;',
    '  float slopeLit = clamp((h - hSun) * 6.8 + 0.30, 0.0, 1.0);',
    '  float sunCrest = smoothstep(0.52, 0.90, h) * slopeLit;',

    '  vec3 col = mix(uShadowColor, uMidCloudColor, smoothstep(0.24, 0.76, h));',
    '  col = mix(col, uSunRimColor, sunCrest * 0.94);',

    '  vec2 winCenter = vec2((vWorldPos.x - 16.0) / 68.0, (vWorldPos.z + 36.0) / 50.0);',
    '  float winMask = smoothstep(0.46, 1.12, length(winCenter) + (c0.r - 0.5) * 0.42);',

    '  float distH = length(vWorldPos.xz);',
    '  col = mix(col, uHorizonFog, smoothstep(115.0, 205.0, distH) * 0.90);',

    '  float density = smoothstep(0.32, 0.78, h) * winMask * smoothstep(238.0, 178.0, distH);',
    '  float a = clamp(density * uOpacity, 0.0, 0.90);',
    '  if (a < 0.01) discard;',
    '  gl_FragColor = clamp(vec4(col, a), 0.0, 1.38);',
    '}'
  ].join('\n');

  var SOFT_WISP_FRAG = [
    'uniform sampler2D uWispMap;',
    'uniform vec3 uLitColor;',
    'uniform vec3 uShadowColor;',
    'uniform vec3 uHorizonFog;',
    'uniform float uOpacity;',
    'varying vec2 vUv;',
    'varying vec3 vWorldPos;',

    'void main() {',
    '  vec4 tex = texture2D(uWispMap, vUv);',
    '  if (tex.a < 0.02) discard;',
    '  float topLit = tex.r;',
    '  vec3 col = mix(uShadowColor, uLitColor, smoothstep(0.22, 0.86, topLit));',
    '  float distH = length(vWorldPos.xz);',
    '  col = mix(col, uHorizonFog, smoothstep(115.0, 210.0, distH) * 0.82);',
    '  float a = clamp(tex.a * uOpacity * smoothstep(235.0, 175.0, distH), 0.0, 0.65);',
    '  gl_FragColor = clamp(vec4(col, a), 0.0, 1.38);',
    '}'
  ].join('\n');

  var HORIZON_GLOW_FRAG = [
    'uniform vec3 uGlowColor;',
    'uniform float uOpacity;',
    'varying vec2 vUv;',
    'void main() {',
    '  float bell = sin(clamp(vUv.y, 0.0, 1.0) * 3.14159265);',
    '  float bell2 = bell * bell;',
    '  float a = clamp(bell2 * uOpacity, 0.0, 0.60);',
    '  gl_FragColor = clamp(vec4(uGlowColor, a), 0.0, 1.38);',
    '}'
  ].join('\n');

  var EARTH_RIVER_FRAG = [
    'uniform float uTime;',
    'uniform vec3 uDeepColor;',
    'uniform vec3 uSunReflectColor;',
    'uniform vec3 uHorizonGlow;',
    'varying vec2 vUv;',
    'varying vec3 vWorldPos;',

    'float hash21(vec2 p) {',
    '  p = fract(p * vec2(211.3, 157.9));',
    '  p += dot(p, p + 19.7);',
    '  return fract(p.x * p.y);',
    '}',

    'float noise2(vec2 p) {',
    '  vec2 i = floor(p);',
    '  vec2 f = fract(p);',
    '  f = f * f * (3.0 - 2.0 * f);',
    '  return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),',
    '             mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x), f.y);',
    '}',

    'void main() {',
    '  float r1 = noise2(vWorldPos.xz * 0.11 + vec2(0.0, uTime * 0.25));',
    '  float r2 = noise2(vWorldPos.xz * 0.28 - vec2(uTime * 0.12, -uTime * 0.42));',
    '  float shimmer = smoothstep(0.54, 0.88, r1 * 0.6 + r2 * 0.4);',
    '  float bank = smoothstep(0.34, 0.50, abs(vUv.x - 0.5));',
    '  vec3 col = mix(uDeepColor, uSunReflectColor, shimmer * 0.76);',
    '  col = mix(col, uDeepColor * 0.68, bank * 0.58);',
    '  float distH = length(vWorldPos.xz);',
    '  col = mix(col, uHorizonGlow, smoothstep(60.0, 175.0, distH) * 0.78);',
    '  gl_FragColor = clamp(vec4(col, 1.0), 0.0, 1.38);',
    '}'
  ].join('\n');

  /* --------------------------------------------------------------------------
   * 2. TRUE LINEAR-SPACE NATURAL REAL-LIFE ATMOSPHERIC PALETTES
   * -------------------------------------------------------------------------- */
  var ENVIRONMENT_PALETTES = {
    pratah_surya: {
      // Storm overcast deck: genuine steel-charcoal & dark rain slate + copper dawn edges
      stormLit: lin3(0.36, 0.40, 0.52),
      stormMid: lin3(0.16, 0.19, 0.29),
      stormShadow: lin3(0.06, 0.07, 0.13),
      stormRim: lin3(0.94, 0.52, 0.22),
      flashCol: lin3(0.76, 0.84, 1.0),
      // Right/Mid high dawn cirrus & stratus
      dawnLit: lin3(1.0, 0.82, 0.56),
      dawnMid: lin3(0.54, 0.42, 0.42),
      dawnShadow: lin3(0.16, 0.18, 0.28),
      dawnRim: lin3(1.0, 0.86, 0.54),
      // Lower valley cloud sea
      valleyLit: lin3(1.0, 0.86, 0.62),
      valleyMid: lin3(0.54, 0.46, 0.48),
      valleyShadow: lin3(0.16, 0.18, 0.28),
      valleyRim: lin3(1.0, 0.90, 0.66),
      horizonFog: lin3(0.94, 0.58, 0.26),
      riverDeep: lin3(0.10, 0.18, 0.28),
      riverSun: lin3(1.0, 0.72, 0.36)
    },
    swarna_tejas: {
      stormLit: lin3(0.56, 0.56, 0.64),
      stormMid: lin3(0.30, 0.32, 0.44),
      stormShadow: lin3(0.12, 0.14, 0.24),
      stormRim: lin3(1.0, 0.72, 0.34),
      flashCol: lin3(0.86, 0.88, 1.0),
      dawnLit: lin3(1.0, 0.90, 0.66),
      dawnMid: lin3(0.70, 0.56, 0.48),
      dawnShadow: lin3(0.24, 0.25, 0.36),
      dawnRim: lin3(1.0, 0.94, 0.70),
      valleyLit: lin3(1.0, 0.92, 0.70),
      valleyMid: lin3(0.68, 0.60, 0.54),
      valleyShadow: lin3(0.22, 0.24, 0.36),
      valleyRim: lin3(1.0, 0.95, 0.74),
      horizonFog: lin3(1.0, 0.74, 0.36),
      riverDeep: lin3(0.12, 0.22, 0.34),
      riverSun: lin3(1.0, 0.84, 0.46)
    },
    shraap_eclipse: {
      stormLit: lin3(0.24, 0.22, 0.36),
      stormMid: lin3(0.09, 0.10, 0.20),
      stormShadow: lin3(0.03, 0.04, 0.09),
      stormRim: lin3(0.70, 0.28, 0.24),
      flashCol: lin3(0.80, 0.76, 1.0),
      dawnLit: lin3(0.58, 0.32, 0.32),
      dawnMid: lin3(0.24, 0.19, 0.28),
      dawnShadow: lin3(0.06, 0.07, 0.15),
      dawnRim: lin3(0.88, 0.42, 0.28),
      valleyLit: lin3(0.56, 0.36, 0.36),
      valleyMid: lin3(0.20, 0.18, 0.28),
      valleyShadow: lin3(0.06, 0.07, 0.15),
      valleyRim: lin3(0.76, 0.44, 0.36),
      horizonFog: lin3(0.50, 0.24, 0.22),
      riverDeep: lin3(0.04, 0.06, 0.14),
      riverSun: lin3(0.74, 0.34, 0.24)
    }
  };

  /* --------------------------------------------------------------------------
   * 3. HIGH-RES 150x120 CURVING PLANETARY EARTH
   * -------------------------------------------------------------------------- */
  function buildCurvingEarthGeo(THREE, utils) {
    var geo = new THREE.PlaneGeometry(420, 350, 148, 118);
    geo.rotateX(-Math.PI * 0.5);
    var pos = geo.attributes.position;

    for (var i = 0; i < pos.count; i++) {
      var x = pos.getX(i), z = pos.getZ(i);

      var r2 = x * x + (z + 18.0) * (z + 18.0);
      var curveDrop = r2 * 0.00062;

      var riverX = -16.0 + Math.sin(z * 0.030) * 15.0 + Math.cos(z * 0.016) * 7.0;
      var distRiver = Math.abs(x - riverX);
      var riverBed = smoothstep(5.0, 20.0, distRiver);

      var farFlat = smoothstep(-115.0, -45.0, z);
      var rightMassif = smoothstep(14.0, 105.0, x) * smoothstep(-82.0, -18.0, z) * smoothstep(75.0, 10.0, z);
      var leftFoothill = smoothstep(-28.0, -135.0, x) * smoothstep(-90.0, 10.0, z);

      var m1 = utils.ridgedFbm2D(x * 0.032 + 4.1, z * 0.032 + 2.3, 4, 4103);
      var m2 = utils.ridgedFbm2D(x * 0.078 - 1.5, z * 0.078 + 3.8, 3, 4139);
      var f1 = utils.fbm2D(x * 0.022 + 2.2, z * 0.022 - 1.1, 3, 4177);

      var h = (m1 * 12.0 + m2 * 4.0 + f1 * 3.5) * riverBed * (0.28 + farFlat * 0.72);
      h += rightMassif * (m1 * 24.0 + m2 * 9.0);
      h += leftFoothill * (m1 * 10.0 + m2 * 3.5);

      pos.setY(i, -46.0 + h - curveDrop);
    }

    geo.computeVertexNormals();
    var nrm = geo.attributes.normal;
    var col = new Float32Array(pos.count * 3);

    for (var j = 0; j < pos.count; j++) {
      var px = pos.getX(j), py = pos.getY(j), pz = pos.getZ(j);
      var r2b = px * px + (pz + 18.0) * (pz + 18.0);
      var localH = py + 46.0 + r2b * 0.00062;

      var nnx = nrm.getX(j), nny = nrm.getY(j), nnz = nrm.getZ(j);
      var sx = 26.0 - px, sy = 20.0 - py, sz = -155.0 - pz;
      var sLen = Math.sqrt(sx * sx + sy * sy + sz * sz) || 1.0;
      sx /= sLen; sy /= sLen; sz /= sLen;

      var sunDot = clamp01(nnx * sx + nny * sy + nnz * sz);
      var snow = clamp01(smoothstep(14.0, 26.5, localH) * smoothstep(0.46, 0.76, nny + 0.14));
      var rock = smoothstep(7.5, 16.0, localH);

      var valR = 0.11 + sunDot * 0.13, valG = 0.21 + sunDot * 0.15, valB = 0.16 + sunDot * 0.07;
      var rckR = 0.15 + sunDot * 0.28, rckG = 0.15 + sunDot * 0.20, rckB = 0.21 + (1.0 - sunDot) * 0.10 + sunDot * 0.10;
      var snwR = 0.48 + sunDot * 0.52, snwG = 0.50 + sunDot * 0.46, snwB = 0.64 + sunDot * 0.30;

      var r = valR * (1.0 - rock) + rckR * rock;
      var gr = valG * (1.0 - rock) + rckG * rock;
      var b = valB * (1.0 - rock) + rckB * rock;

      r = r * (1.0 - snow) + snwR * snow;
      gr = gr * (1.0 - snow) + snwG * snow;
      b = b * (1.0 - snow) + snwB * snow;

      var horDist = Math.sqrt(px * px + (pz + 18.0) * (pz + 18.0));
      var horMist = smoothstep(82.0, 178.0, horDist);
      r = r * (1.0 - horMist * 0.85) + 0.98 * (horMist * 0.85);
      gr = gr * (1.0 - horMist * 0.85) + 0.72 * (horMist * 0.85);
      b = b * (1.0 - horMist * 0.85) + 0.40 * (horMist * 0.85);

      col[j * 3] = Math.min(1.0, Math.max(0.06, r));
      col[j * 3 + 1] = Math.min(1.0, Math.max(0.06, gr));
      col[j * 3 + 2] = Math.min(1.0, Math.max(0.09, b));
    }

    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    utils.recomputeBoxProjectedUVs(THREE, geo, 0.032);
    return geo;
  }

  /* --------------------------------------------------------------------------
   * 4. MASTER CURVING EARTH & REAL-LIFE CLOUD DECK ASSEMBLY
   * -------------------------------------------------------------------------- */
  function createCloudsAndArchitecture(THREE, texKit) {
    var mats = texKit.mats;
    var tex = texKit.tex;
    var utils = texKit.utils;

    var geos = [];
    var customMats = [];
    var skyCanopies = [];
    var valleyDecks = [];
    var movingWisps = [];

    function regGeo(g) { geos.push(g); return g; }
    function regMat(m) { customMats.push(m); return m; }

    var group = new THREE.Group();
    group.name = 'AkashRealCloudsAndEarth';

    var p0 = ENVIRONMENT_PALETTES.pratah_surya;
    var flashCenterVec = new THREE.Vector3(-48, 30, -112);

    // PART A: CURVING EARTH & HIMALAYAN FOOTHILLS BELOW
    var earthGroup = new THREE.Group();
    earthGroup.name = 'CurvingEarthBelow';
    group.add(earthGroup);

    var earthGeo = regGeo(buildCurvingEarthGeo(THREE, utils));
    var earthMesh = new THREE.Mesh(earthGeo, mats.earthMountainMat);
    earthMesh.position.set(0, 0, -38);
    earthGroup.add(earthMesh);

    var riverMat = regMat(new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uDeepColor: { value: new THREE.Vector3(p0.riverDeep[0], p0.riverDeep[1], p0.riverDeep[2]) },
        uSunReflectColor: { value: new THREE.Vector3(p0.riverSun[0], p0.riverSun[1], p0.riverSun[2]) },
        uHorizonGlow: { value: new THREE.Vector3(p0.horizonFog[0], p0.horizonFog[1], p0.horizonFog[2]) }
      },
      vertexShader: CLOUD_VERT,
      fragmentShader: EARTH_RIVER_FRAG,
      transparent: false,
      depthWrite: true
    }));

    var riverGeo = regGeo(new THREE.PlaneGeometry(12, 260, 6, 56));
    riverGeo.rotateX(-Math.PI * 0.5);
    var rPos = riverGeo.attributes.position;
    for (var ri = 0; ri < rPos.count; ri++) {
      var rxLocal = rPos.getX(ri);
      var rzLocal = rPos.getZ(ri);
      var rxOff = -16.0 + Math.sin(rzLocal * 0.030) * 15.0 + Math.cos(rzLocal * 0.016) * 7.0;
      var xW = rxLocal + rxOff;
      var curveDrop = (xW * xW + (rzLocal + 18.0) * (rzLocal + 18.0)) * 0.00062;
      rPos.setX(ri, xW);
      rPos.setY(ri, -46.30 - curveDrop);
    }
    riverGeo.computeVertexNormals();
    var riverMesh = new THREE.Mesh(riverGeo, riverMat);
    riverMesh.position.set(0, 0, -38);
    earthGroup.add(riverMesh);

    var horizonGlowUni = {
      uGlowColor: { value: new THREE.Vector3(p0.horizonFog[0], p0.horizonFog[1], p0.horizonFog[2]) },
      uOpacity: { value: 0.42 }
    };
    var horizonGlowMat = regMat(new THREE.ShaderMaterial({
      uniforms: horizonGlowUni,
      vertexShader: CLOUD_VERT,
      fragmentShader: HORIZON_GLOW_FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide
    }));
    var horizonBelt = new THREE.Mesh(
      regGeo(new THREE.CylinderGeometry(208, 212, 46, 48, 1, true)),
      horizonGlowMat
    );
    horizonBelt.position.set(0, -38, -38);
    horizonBelt.renderOrder = 0;
    earthGroup.add(horizonBelt);

    // PART B: REAL-LIFE UPPER STORM OVERCAST & HIGH DAWN CLOUD CANOPIES (NO SPONGE BLOBS!)
    function addCanopyLayer(cfg) {
      var uni = {
        uCloudMap: { value: tex.cloudCarpetTex },
        uTime: { value: 0 },
        uTiling: { value: new THREE.Vector2(cfg.tiling[0], cfg.tiling[1]) },
        uDrift: { value: new THREE.Vector2(cfg.drift[0], cfg.drift[1]) },
        uLitColor: { value: new THREE.Vector3(cfg.lit[0], cfg.lit[1], cfg.lit[2]) },
        uMidColor: { value: new THREE.Vector3(cfg.mid[0], cfg.mid[1], cfg.mid[2]) },
        uShadowColor: { value: new THREE.Vector3(cfg.shadow[0], cfg.shadow[1], cfg.shadow[2]) },
        uRimColor: { value: new THREE.Vector3(cfg.rim[0], cfg.rim[1], cfg.rim[2]) },
        uFlashColor: { value: new THREE.Vector3(p0.flashCol[0], p0.flashCol[1], p0.flashCol[2]) },
        uFlashCenter: { value: flashCenterVec.clone() },
        uFlashAmount: { value: 0.0 },
        uEdgeRangeX: { value: new THREE.Vector2(cfg.edgeX[0], cfg.edgeX[1]) },
        uEdgeRangeZ: { value: new THREE.Vector2(cfg.edgeZ[0], cfg.edgeZ[1]) },
        uDensityCut: { value: cfg.densityCut },
        uOpacity: { value: cfg.opacity }
      };
      var mat = regMat(new THREE.ShaderMaterial({
        uniforms: uni,
        vertexShader: CLOUD_VERT,
        fragmentShader: SKY_CANOPY_FRAG,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide
      }));
      var geo = regGeo(new THREE.PlaneGeometry(cfg.w, cfg.d, 36, 28));
      geo.rotateX(-Math.PI * 0.5);
      var gPos = geo.attributes.position;
      for (var i = 0; i < gPos.count; i++) {
        var gx = gPos.getX(i), gz = gPos.getZ(i);
        // Gentle billowing cloud deck undulation + subtle slope curving down toward horizon
        gPos.setY(i, Math.sin(gx * 0.025 + cfg.y) * Math.cos(gz * 0.025) * 4.5);
      }
      var mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(cfg.cx, cfg.y, cfg.cz);
      mesh.rotation.z = cfg.tiltZ || 0;
      mesh.rotation.x = cfg.tiltX || 0;
      mesh.renderOrder = 1;
      group.add(mesh);
      skyCanopies.push({ uni: uni, type: cfg.type });
      return mesh;
    }

    // 2 Multi-Altitude Continuous Storm Overcast Decks rolling in from Upper-Left!
    addCanopyLayer({
      type: 'storm', cx: -115, y: 34, cz: -118, w: 280, d: 240, tiltZ: -0.08, tiltX: 0.06,
      tiling: [0.0052, 0.0064], drift: [0.0012, 0.0007],
      lit: p0.stormLit, mid: p0.stormMid, shadow: p0.stormShadow, rim: p0.stormRim,
      edgeX: [16.0, -44.0], edgeZ: [10.0, -48.0], densityCut: 0.34, opacity: 0.90
    });
    addCanopyLayer({
      type: 'storm', cx: -105, y: 44, cz: -128, w: 280, d: 240, tiltZ: -0.06, tiltX: 0.05,
      tiling: [0.0044, 0.0052], drift: [0.0009, 0.0005],
      lit: p0.stormLit, mid: p0.stormMid, shadow: p0.stormShadow, rim: p0.stormRim,
      edgeX: [8.0, -52.0], edgeZ: [16.0, -42.0], densityCut: 0.38, opacity: 0.84
    });

    // Right-Flank High-Altitude Dawn Stratocumulus Layer (clear of Sun center!)
    addCanopyLayer({
      type: 'dawn', cx: 122, y: 8, cz: -112, w: 220, d: 220, tiltZ: 0.06, tiltX: 0.04,
      tiling: [0.0058, 0.0068], drift: [-0.0010, 0.0006],
      lit: p0.dawnLit, mid: p0.dawnMid, shadow: p0.dawnShadow, rim: p0.dawnRim,
      edgeX: [38.0, 96.0], edgeZ: [24.0, -46.0], densityCut: 0.40, opacity: 0.82
    });

    // PART C: 2-TIER MULTI-ALTITUDE VALLEY CLOUD SEA OVER CURVING EARTH
    function addValleyCloudDeck(yOff, tiling, drift, opacity) {
      var uni = {
        uCloudMap: { value: tex.cloudCarpetTex },
        uTime: { value: 0 },
        uTiling: { value: new THREE.Vector2(tiling, tiling) },
        uDrift: { value: new THREE.Vector2(drift[0], drift[1]) },
        uSunRimColor: { value: new THREE.Vector3(p0.valleyRim[0], p0.valleyRim[1], p0.valleyRim[2]) },
        uMidCloudColor: { value: new THREE.Vector3(p0.valleyMid[0], p0.valleyMid[1], p0.valleyMid[2]) },
        uShadowColor: { value: new THREE.Vector3(p0.valleyShadow[0], p0.valleyShadow[1], p0.valleyShadow[2]) },
        uHorizonFog: { value: new THREE.Vector3(p0.horizonFog[0], p0.horizonFog[1], p0.horizonFog[2]) },
        uOpacity: { value: opacity }
      };
      var mat = regMat(new THREE.ShaderMaterial({
        uniforms: uni,
        vertexShader: CLOUD_VERT,
        fragmentShader: VALLEY_CLOUD_FRAG,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide
      }));

      var geo = regGeo(new THREE.PlaneGeometry(420, 350, 42, 34));
      geo.rotateX(-Math.PI * 0.5);
      var vPos = geo.attributes.position;
      for (var vi = 0; vi < vPos.count; vi++) {
        var vx = vPos.getX(vi), vz = vPos.getZ(vi);
        var drop = (vx * vx + (vz + 18.0) * (vz + 18.0)) * 0.00050;
        vPos.setY(vi, yOff - drop + Math.sin(vx * 0.04 + yOff) * Math.cos(vz * 0.04) * 2.2);
      }
      var deck = new THREE.Mesh(geo, mat);
      deck.position.set(0, 0, -38);
      deck.renderOrder = 0;
      group.add(deck);
      valleyDecks.push(uni);
    }

    addValleyCloudDeck(-27.0, 0.0086, [0.0016, 0.0009], 0.72);
    addValleyCloudDeck(-32.5, 0.0064, [-0.0011, 0.0008], 0.86);

    // PART D: GENTLE HORIZONTAL VAPOR WISPS IN VALLEYS & DISTANT FOOTHILLS (NO SPONGES!)
    var wispMat = regMat(new THREE.ShaderMaterial({
      uniforms: {
        uWispMap: { value: tex.cloudWispTex },
        uLitColor: { value: new THREE.Vector3(p0.valleyLit[0], p0.valleyLit[1], p0.valleyLit[2]) },
        uShadowColor: { value: new THREE.Vector3(p0.valleyShadow[0], p0.valleyShadow[1], p0.valleyShadow[2]) },
        uHorizonFog: { value: new THREE.Vector3(p0.horizonFog[0], p0.horizonFog[1], p0.horizonFog[2]) },
        uOpacity: { value: 0.44 }
      },
      vertexShader: CLOUD_VERT,
      fragmentShader: SOFT_WISP_FRAG,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide
    }));

    var wispGeo = regGeo(new THREE.PlaneGeometry(1.0, 1.0));
    var wPrng = M.mulberry32(6617);
    var wispZones = [
      { cx: -52, cy: -24, cz: -46, count: 14, sx: 68, sz: 54 },
      { cx: -22, cy: -28, cz: -14, count: 10, sx: 48, sz: 38 },
      { cx: 56, cy: -20, cz: -82, count: 12, sx: 58, sz: 46 },
      { cx: 0, cy: -28, cz: 32, count: 12, sx: 76, sz: 44 }
    ];
    for (var wz = 0; wz < wispZones.length; wz++) {
      var zc = wispZones[wz];
      for (var wi = 0; wi < zc.count; wi++) {
        var wm = new THREE.Mesh(wispGeo, wispMat);
        wm.position.set(
          zc.cx + (wPrng() - 0.5) * zc.sx,
          zc.cy + (wPrng() - 0.5) * 4.5,
          zc.cz + (wPrng() - 0.5) * zc.sz
        );
        var ww = 28.0 + wPrng() * 24.0;
        var wd = ww * (0.62 + wPrng() * 0.25);
        wm.scale.set(ww, wd, 1.0);
        wm.rotation.order = 'YXZ';
        wm.rotation.set(-Math.PI * 0.5 + (wPrng() - 0.5) * 0.04, wPrng() * M.TAU, 0);
        wm.renderOrder = 1;
        group.add(wm);
        movingWisps.push({ mesh: wm, baseX: wm.position.x, baseY: wm.position.y, phase: wPrng() * M.TAU });
      }
    }

    var currentMood = 'pratah_surya';

    function setMood(moodKey) {
      var pal = ENVIRONMENT_PALETTES[moodKey] || ENVIRONMENT_PALETTES.pratah_surya;
      currentMood = moodKey || 'pratah_surya';

      for (var i = 0; i < skyCanopies.length; i++) {
        var sc = skyCanopies[i];
        var isStorm = sc.type === 'storm';
        var lit = isStorm ? pal.stormLit : pal.dawnLit;
        var mid = isStorm ? pal.stormMid : pal.dawnMid;
        var shd = isStorm ? pal.stormShadow : pal.dawnShadow;
        var rim = isStorm ? pal.stormRim : pal.dawnRim;

        sc.uni.uLitColor.value.set(lit[0], lit[1], lit[2]);
        sc.uni.uMidColor.value.set(mid[0], mid[1], mid[2]);
        sc.uni.uShadowColor.value.set(shd[0], shd[1], shd[2]);
        sc.uni.uRimColor.value.set(rim[0], rim[1], rim[2]);
        sc.uni.uFlashColor.value.set(pal.flashCol[0], pal.flashCol[1], pal.flashCol[2]);
      }

      for (var v = 0; v < valleyDecks.length; v++) {
        var vd = valleyDecks[v];
        vd.uSunRimColor.value.set(pal.valleyRim[0], pal.valleyRim[1], pal.valleyRim[2]);
        vd.uMidCloudColor.value.set(pal.valleyMid[0], pal.valleyMid[1], pal.valleyMid[2]);
        vd.uShadowColor.value.set(pal.valleyShadow[0], pal.valleyShadow[1], pal.valleyShadow[2]);
        vd.uHorizonFog.value.set(pal.horizonFog[0], pal.horizonFog[1], pal.horizonFog[2]);
      }

      wispMat.uniforms.uLitColor.value.set(pal.valleyLit[0], pal.valleyLit[1], pal.valleyLit[2]);
      wispMat.uniforms.uShadowColor.value.set(pal.valleyShadow[0], pal.valleyShadow[1], pal.valleyShadow[2]);
      wispMat.uniforms.uHorizonFog.value.set(pal.horizonFog[0], pal.horizonFog[1], pal.horizonFog[2]);

      horizonGlowUni.uGlowColor.value.set(pal.horizonFog[0], pal.horizonFog[1], pal.horizonFog[2]);
      riverMat.uniforms.uDeepColor.value.set(pal.riverDeep[0], pal.riverDeep[1], pal.riverDeep[2]);
      riverMat.uniforms.uSunReflectColor.value.set(pal.riverSun[0], pal.riverSun[1], pal.riverSun[2]);
      riverMat.uniforms.uHorizonGlow.value.set(pal.horizonFog[0], pal.horizonFog[1], pal.horizonFog[2]);
    }

    function setStormFlash(amount) {
      var val = Math.max(0.0, Math.min(0.65, (amount || 0.0) * 0.55));
      for (var i = 0; i < skyCanopies.length; i++) {
        if (skyCanopies[i].type === 'storm') {
          skyCanopies[i].uni.uFlashAmount.value = val;
        }
      }
    }

    function update(t) {
      for (var i = 0; i < skyCanopies.length; i++) {
        skyCanopies[i].uni.uTime.value = t;
      }
      for (var v = 0; v < valleyDecks.length; v++) {
        valleyDecks[v].uTime.value = t;
      }
      riverMat.uniforms.uTime.value = t;

      for (var w = 0; w < movingWisps.length; w++) {
        var mw = movingWisps[w];
        mw.mesh.position.x = mw.baseX + Math.sin(t * 0.14 + mw.phase) * 1.2;
        mw.mesh.position.y = mw.baseY + Math.cos(t * 0.18 + mw.phase) * 0.22;
      }
    }

    function dispose() {
      for (var i = 0; i < geos.length; i++) {
        if (geos[i] && typeof geos[i].dispose === 'function') geos[i].dispose();
      }
      for (var j = 0; j < customMats.length; j++) {
        if (customMats[j] && typeof customMats[j].dispose === 'function') customMats[j].dispose();
      }
      geos.length = 0;
      customMats.length = 0;
    }

    setMood('pratah_surya');

    return {
      group: group,
      setMood: setMood,
      setStormFlash: setStormFlash,
      update: update,
      getMood: function () { return currentMood; },
      dispose: dispose
    };
  }

  var api = {
    version: '5.2.0',
    createCloudsAndArchitecture: createCloudsAndArchitecture
  };

  STUDIO._AkashCloudsEarth = api;

  if (typeof STUDIO.registerModule === 'function') {
    STUDIO.registerModule('world_06c_akash_clouds_earth', api);
  } else if (STUDIO.events && typeof STUDIO.events.emit === 'function') {
    STUDIO.events.emit('module:registered', { id: 'world_06c_akash_clouds_earth', module: api });
  }
})(window);