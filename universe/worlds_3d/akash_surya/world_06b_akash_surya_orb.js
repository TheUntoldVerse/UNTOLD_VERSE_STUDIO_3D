/* ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO
 * WORLD #6: ANTARIKSHA SURYA-CHHALANG — REALISTIC SKY, CLOUDS & EARTH
 * FILE 2 OF 5: world_06b_akash_surya_orb.js (v5.2 — Deep Fiery Sun & Rahu)
 * ----------------------------------------------------------------------------
 * Path: universe/worlds_3d/akash_surya/world_06b_akash_surya_orb.js
 * Namespace: STUDIO._AkashSuryaOrb
 *
 * FIXES IN v5.2:
 *   • Placed coronaPlane behind Sun & Rahu spheres (billboard z = -28.0) so
 *     AdditiveBlending rays burst cleanly around the limb without washing out
 *     the dark Rahu shadow or white-bleaching Surya's photosphere!
 *   • Calibrated richer deep fiery crimson-amber photosphere (intensity 1.06)
 *   • ZERO pow(), ZERO atan(0,0), clamped [0.0, 1.38], renderOrder = 0
 * ============================================================================ */
(function (global) {
  'use strict';

  var STUDIO = global.UNTOLD_STUDIO;
  if (!STUDIO) {
    throw new Error('[world_06b_akash_surya_orb] UNTOLD_STUDIO core not loaded!');
  }
  var M = STUDIO.MathKit;

  function lin3(r, g, b) {
    return [Math.pow(r, 2.2), Math.pow(g, 2.2), Math.pow(b, 2.2)];
  }

  /* --------------------------------------------------------------------------
   * 1. ADRENO-SAFE GLSL SHADERS
   * -------------------------------------------------------------------------- */
  var PHOTOSPHERE_VERT = [
    'varying vec3 vNormalW;',
    'varying vec3 vWorldPos;',
    'varying vec3 vLocalPos;',
    'void main() {',
    '  vLocalPos = normalize(position);',
    '  vec4 wp = modelMatrix * vec4(position, 1.0);',
    '  vWorldPos = wp.xyz;',
    '  vNormalW = normalize(mat3(modelMatrix) * normal);',
    '  gl_Position = projectionMatrix * viewMatrix * wp;',
    '}'
  ].join('\n');

  var PHOTOSPHERE_FRAG = [
    'uniform float uTime;',
    'uniform vec3 uFlareHot;',
    'uniform vec3 uCoreColor;',
    'uniform vec3 uMidColor;',
    'uniform vec3 uDarkLane;',
    'uniform float uIntensity;',
    'uniform float uEclipseDim;',
    'varying vec3 vNormalW;',
    'varying vec3 vWorldPos;',
    'varying vec3 vLocalPos;',

    'float hash31(vec3 p) {',
    '  p = fract(p * 0.1031);',
    '  p += dot(p, p.yzx + 33.33);',
    '  return fract((p.x + p.y) * p.z);',
    '}',

    'float noise3(vec3 x) {',
    '  vec3 i = floor(x);',
    '  vec3 f = fract(x);',
    '  f = f * f * (3.0 - 2.0 * f);',
    '  float n000 = hash31(i + vec3(0.0, 0.0, 0.0));',
    '  float n100 = hash31(i + vec3(1.0, 0.0, 0.0));',
    '  float n010 = hash31(i + vec3(0.0, 1.0, 0.0));',
    '  float n110 = hash31(i + vec3(1.0, 1.0, 0.0));',
    '  float n001 = hash31(i + vec3(0.0, 0.0, 1.0));',
    '  float n101 = hash31(i + vec3(1.0, 0.0, 1.0));',
    '  float n011 = hash31(i + vec3(0.0, 1.0, 1.0));',
    '  float n111 = hash31(i + vec3(1.0, 1.0, 1.0));',
    '  float nx00 = mix(n000, n100, f.x);',
    '  float nx10 = mix(n010, n110, f.x);',
    '  float nx01 = mix(n001, n101, f.x);',
    '  float nx11 = mix(n011, n111, f.x);',
    '  float nxy0 = mix(nx00, nx10, f.y);',
    '  float nxy1 = mix(nx01, nx11, f.y);',
    '  return mix(nxy0, nxy1, f.z);',
    '}',

    'float solarFbm(vec3 p) {',
    '  float s = 0.0;',
    '  float a = 0.5;',
    '  for (int i = 0; i < 4; i++) {',
    '    s += a * noise3(p);',
    '    p = p * 2.13 + vec3(1.7, 9.2, 4.1);',
    '    a *= 0.5;',
    '  }',
    '  return s;',
    '}',

    'void main() {',
    '  vec3 N = normalize(vNormalW);',
    '  vec3 V = normalize(cameraPosition - vWorldPos);',
    '  float mu = clamp(dot(N, V), 0.0, 1.0);',
    '  float mu2 = mu * mu;',

    '  float drift = uTime * 0.04;',
    '  vec3 pBase = vLocalPos * 5.2 + vec3(drift, -drift * 0.25, drift * 0.35);',
    '  float wx = solarFbm(pBase + vec3(0.0, uTime * 0.03, 0.0));',
    '  float wy = solarFbm(pBase + vec3(5.2, 1.3, -uTime * 0.025));',
    '  vec3 twisted = pBase * 1.9 + vec3(wx - 0.5, wy - 0.5, (wx - wy) * 0.8) * 3.4;',
    '  float plasma = solarFbm(twisted);',
    '  float microGran = noise3(vLocalPos * 68.0 + vec3(uTime * 0.14));',

    '  float ridge = 1.0 - abs(plasma * 2.0 - 1.0);',
    '  float ridge2 = ridge * ridge;',
    '  float flareCore = smoothstep(0.64, 0.95, ridge2 * 0.70 + wx * 0.32);',
    '  float fineVeins = smoothstep(0.72, 0.97, ridge) * 0.34;',

    '  vec3 col = mix(uDarkLane, uMidColor, smoothstep(0.16, 0.66, plasma * 0.65 + mu * 0.35));',
    '  col = mix(col, uCoreColor, smoothstep(0.35, 0.90, mu2 * 0.55 + plasma * 0.45));',
    '  col = mix(col, uFlareHot, clamp(flareCore * 0.88 + fineVeins, 0.0, 0.92));',
    '  col *= (0.84 + microGran * 0.22);',

    '  float edge = 1.0 - mu;',
    '  float edge2 = edge * edge;',
    '  float edge4 = edge2 * edge2;',
    '  col += mix(uMidColor, uCoreColor, 0.55) * (edge4 * 0.56 + edge2 * 0.12);',

    '  col *= uIntensity * uEclipseDim;',
    '  gl_FragColor = clamp(vec4(col, 1.0), 0.0, 1.38);',
    '}'
  ].join('\n');

  var LIMB_VEIL_FRAG = [
    'uniform vec3 uColor;',
    'uniform float uOpacity;',
    'varying vec3 vNormalW;',
    'varying vec3 vWorldPos;',
    'void main() {',
    '  vec3 N = normalize(vNormalW);',
    '  vec3 V = normalize(cameraPosition - vWorldPos);',
    '  float mu = clamp(dot(N, V), 0.0, 1.0);',
    '  float veil = smoothstep(0.02, 0.40, mu) * smoothstep(0.95, 0.28, mu);',
    '  gl_FragColor = clamp(vec4(uColor, clamp(veil * uOpacity, 0.0, 0.72)), 0.0, 1.38);',
    '}'
  ].join('\n');

  var CORONA_DISC_VERT = [
    'varying vec2 vUv;',
    'void main() {',
    '  vUv = uv;',
    '  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);',
    '}'
  ].join('\n');

  var CORONA_DISC_FRAG = [
    'uniform float uTime;',
    'uniform vec3 uInnerColor;',
    'uniform vec3 uOuterColor;',
    'uniform float uAlpha;',
    'uniform float uDiamondBoost;',
    'varying vec2 vUv;',

    'float hash21(vec2 p) {',
    '  p = fract(p * vec2(123.34, 456.21));',
    '  p += dot(p, p + 45.32);',
    '  return fract(p.x * p.y);',
    '}',

    'float noise2(vec2 p) {',
    '  vec2 i = floor(p);',
    '  vec2 f = fract(p);',
    '  f = f * f * (3.0 - 2.0 * f);',
    '  float a = hash21(i);',
    '  float b = hash21(i + vec2(1.0, 0.0));',
    '  float c = hash21(i + vec2(0.0, 1.0));',
    '  float d = hash21(i + vec2(1.0, 1.0));',
    '  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);',
    '}',

    'void main() {',
    '  vec2 p = (vUv - 0.5) * 2.0;',
    '  float r = length(p);',
    '  if (r > 1.0) discard;',

    '  vec2 dir = p / max(r, 0.0005);',
    '  float ray1 = noise2(dir * 7.5 + vec2(uTime * 0.08, -uTime * 0.06));',
    '  float ray2 = noise2(dir * 16.0 - vec2(uTime * 0.12, 1.7));',
    '  float ray3 = noise2(dir * 28.0 + vec2(3.1, uTime * 0.10));',
    '  float rayShafts = smoothstep(0.32, 0.88, ray1 * 0.52 + ray2 * 0.34 + ray3 * 0.22);',

    '  float inv = clamp(1.0 - r, 0.0, 1.0);',
    '  float inv2 = inv * inv;',
    '  float inv4 = inv2 * inv2;',

    '  float ringD = (r - 0.28) * 4.4;',
    '  float chromo = exp(-clamp(ringD * ringD, 0.0, 18.0));',
    '  float radialRays = inv2 * (0.32 + rayShafts * 0.90);',

    '  vec2 diaDir = normalize(vec2(0.76, 0.65));',
    '  float diaDist = length(p - diaDir * 0.28) * 5.0;',
    '  float diamond = uDiamondBoost * exp(-clamp(diaDist * diaDist, 0.0, 16.0));',

    '  float glow = inv4 * 0.50 + chromo * 0.62 + radialRays * 0.48 + diamond * 1.18;',
    '  vec3 col = mix(uOuterColor, uInnerColor, clamp(inv2 * 0.7 + chromo * 0.6, 0.0, 1.0));',
    '  col += vec3(1.10, 0.78, 0.40) * (diamond + chromo * rayShafts * 0.22);',

    '  float a = clamp(glow * uAlpha * smoothstep(1.0, 0.48, r), 0.0, 0.92);',
    '  gl_FragColor = clamp(vec4(col, a), 0.0, 1.38);',
    '}'
  ].join('\n');

  var PROMINENCE_FRAG = [
    'uniform float uTime;',
    'uniform vec3 uColorHot;',
    'uniform vec3 uColorEdge;',
    'uniform float uOpacity;',
    'uniform float uSeed;',
    'varying vec2 vUv;',

    'void main() {',
    '  float along = sin(clamp(vUv.x, 0.0, 1.0) * 3.14159265);',
    '  float cross = sin(clamp(vUv.y, 0.0, 1.0) * 3.14159265);',
    '  float cross2 = cross * cross;',
    '  float pulse1 = 0.5 + 0.5 * sin(vUv.x * 16.0 - uTime * 1.4 + uSeed);',
    '  float pulse2 = 0.5 + 0.5 * sin(vUv.x * 28.0 + uTime * 1.9 - uSeed * 1.5);',
    '  float plasma = 0.45 + 0.35 * pulse1 + 0.20 * pulse2;',
    '  float mask = along * along * cross2 * plasma;',
    '  vec3 col = mix(uColorEdge, uColorHot, cross2 * pulse1);',
    '  float a = clamp(mask * uOpacity, 0.0, 0.85);',
    '  gl_FragColor = clamp(vec4(col, a), 0.0, 1.38);',
    '}'
  ].join('\n');

  var RAHU_ECLIPSE_FRAG = [
    'uniform float uTime;',
    'uniform vec3 uRimColor;',
    'uniform float uCrescentBoost;',
    'uniform float uBaseRim;',
    'varying vec3 vNormalW;',
    'varying vec3 vWorldPos;',
    'varying vec3 vLocalPos;',

    'float hash31(vec3 p) {',
    '  p = fract(p * 0.1031);',
    '  p += dot(p, p.yzx + 33.33);',
    '  return fract((p.x + p.y) * p.z);',
    '}',

    'float noise3(vec3 x) {',
    '  vec3 i = floor(x);',
    '  vec3 f = fract(x);',
    '  f = f * f * (3.0 - 2.0 * f);',
    '  return mix(',
    '    mix(mix(hash31(i), hash31(i + vec3(1.0, 0.0, 0.0)), f.x),',
    '        mix(hash31(i + vec3(0.0, 1.0, 0.0)), hash31(i + vec3(1.0, 1.0, 0.0)), f.x), f.y),',
    '    mix(mix(hash31(i + vec3(0.0, 0.0, 1.0)), hash31(i + vec3(1.0, 0.0, 1.0)), f.x),',
    '        mix(hash31(i + vec3(0.0, 1.0, 1.0)), hash31(i + vec3(1.0, 1.0, 1.0)), f.x), f.y),',
    '    f.z',
    '  );',
    '}',

    'void main() {',
    '  vec3 N = normalize(vNormalW);',
    '  vec3 V = normalize(cameraPosition - vWorldPos);',
    '  float mu = clamp(dot(N, V), 0.0, 1.0);',
    '  float rim = 1.0 - mu;',
    '  float rim4 = rim * rim * rim * rim;',
    '  float craters = noise3(vLocalPos * 8.0) * 0.65 + noise3(vLocalPos * 20.0) * 0.35;',
    '  vec3 darkBody = vec3(0.004, 0.002, 0.007) * (0.65 + craters * 0.7);',
    '  float outerArc = smoothstep(0.28, 0.90, dot(N, normalize(vec3(0.62, 0.66, 0.25))));',
    '  vec3 rimGlow = uRimColor * rim4 * (uBaseRim + outerArc * uCrescentBoost);',
    '  gl_FragColor = clamp(vec4(darkBody + rimGlow, 1.0), 0.0, 1.38);',
    '}'
  ].join('\n');

  /* --------------------------------------------------------------------------
   * 2. TRUE LINEAR-SPACE SOLAR PALETTES (RICHER DEEP RED-GOLD!)
   * -------------------------------------------------------------------------- */
  var SURYA_PALETTES = {
    pratah_surya: {
      flareHot: lin3(1.0, 0.88, 0.48),
      core: lin3(1.0, 0.44, 0.07),
      mid: lin3(0.88, 0.18, 0.025),
      darkLane: lin3(0.46, 0.06, 0.01),
      veil: lin3(0.96, 0.32, 0.06),
      veilOp: 0.28,
      intensity: 1.06,
      eclipseDim: 1.0,
      coronaInner: lin3(1.0, 0.50, 0.12),
      coronaOuter: lin3(0.74, 0.18, 0.04),
      coronaAlpha: 0.78,
      diamondBoost: 0.0,
      promHot: lin3(1.0, 0.70, 0.20),
      promEdge: lin3(0.88, 0.14, 0.02),
      promAlpha: 0.60,
      rahuMode: 'peek',
      rahuRim: lin3(1.0, 0.60, 0.18)
    },
    swarna_tejas: {
      flareHot: lin3(1.0, 0.96, 0.72),
      core: lin3(1.0, 0.70, 0.22),
      mid: lin3(0.96, 0.34, 0.06),
      darkLane: lin3(0.60, 0.14, 0.02),
      veil: lin3(1.0, 0.58, 0.16),
      veilOp: 0.34,
      intensity: 1.12,
      eclipseDim: 1.0,
      coronaInner: lin3(1.0, 0.68, 0.22),
      coronaOuter: lin3(0.86, 0.32, 0.08),
      coronaAlpha: 0.82,
      diamondBoost: 0.0,
      promHot: lin3(1.0, 0.82, 0.36),
      promEdge: lin3(0.92, 0.24, 0.04),
      promAlpha: 0.66,
      rahuMode: 'peek',
      rahuRim: lin3(1.0, 0.70, 0.28)
    },
    shraap_eclipse: {
      flareHot: lin3(1.0, 0.80, 0.38),
      core: lin3(0.94, 0.34, 0.10),
      mid: lin3(0.74, 0.12, 0.05),
      darkLane: lin3(0.38, 0.04, 0.04),
      veil: lin3(0.88, 0.22, 0.12),
      veilOp: 0.30,
      intensity: 1.04,
      eclipseDim: 0.86,
      coronaInner: lin3(1.0, 0.44, 0.20),
      coronaOuter: lin3(0.52, 0.14, 0.26),
      coronaAlpha: 0.90,
      diamondBoost: 1.18,
      promHot: lin3(1.0, 0.48, 0.18),
      promEdge: lin3(0.80, 0.10, 0.12),
      promAlpha: 0.82,
      rahuMode: 'eclipse',
      rahuRim: lin3(1.0, 0.38, 0.18)
    }
  };

  /* --------------------------------------------------------------------------
   * 3. BUILD SOLAR INFERNO, CORONA (z = -28m), PROMINENCES & RAHU
   * -------------------------------------------------------------------------- */
  function createSuryaSystem(THREE, texKit, opts) {
    opts = opts || {};
    var sunCenter = opts.position || [26, 20, -155];
    var sunRadius = opts.radius || 27.0;

    var geos = [];
    var mats = [];
    function regGeo(g) { geos.push(g); return g; }
    function regMat(m) { mats.push(m); return m; }

    var group = new THREE.Group();
    group.name = 'PratahSuryaSystem';
    group.position.set(sunCenter[0], sunCenter[1], sunCenter[2]);

    var pInit = SURYA_PALETTES.pratah_surya;

    var photoUniforms = {
      uTime: { value: 0 },
      uFlareHot: { value: new THREE.Vector3(pInit.flareHot[0], pInit.flareHot[1], pInit.flareHot[2]) },
      uCoreColor: { value: new THREE.Vector3(pInit.core[0], pInit.core[1], pInit.core[2]) },
      uMidColor: { value: new THREE.Vector3(pInit.mid[0], pInit.mid[1], pInit.mid[2]) },
      uDarkLane: { value: new THREE.Vector3(pInit.darkLane[0], pInit.darkLane[1], pInit.darkLane[2]) },
      uIntensity: { value: pInit.intensity },
      uEclipseDim: { value: pInit.eclipseDim }
    };
    var photoMat = regMat(new THREE.ShaderMaterial({
      uniforms: photoUniforms,
      vertexShader: PHOTOSPHERE_VERT,
      fragmentShader: PHOTOSPHERE_FRAG
    }));
    var photoMesh = new THREE.Mesh(regGeo(new THREE.SphereGeometry(sunRadius, 60, 44)), photoMat);
    photoMesh.name = 'SuryaPhotosphere';
    photoMesh.renderOrder = 0;
    group.add(photoMesh);

    var veilUniforms = {
      uColor: { value: new THREE.Vector3(pInit.veil[0], pInit.veil[1], pInit.veil[2]) },
      uOpacity: { value: pInit.veilOp }
    };
    var veilMat = regMat(new THREE.ShaderMaterial({
      uniforms: veilUniforms,
      vertexShader: PHOTOSPHERE_VERT,
      fragmentShader: LIMB_VEIL_FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    }));
    var veilMesh = new THREE.Mesh(regGeo(new THREE.SphereGeometry(sunRadius * 1.08, 42, 32)), veilMat);
    veilMesh.renderOrder = 0;
    group.add(veilMesh);

    var billboardGroup = new THREE.Group();
    billboardGroup.name = 'SuryaCoronaBillboards';
    group.add(billboardGroup);

    var coronaUniforms = {
      uTime: { value: 0 },
      uInnerColor: { value: new THREE.Vector3(pInit.coronaInner[0], pInit.coronaInner[1], pInit.coronaInner[2]) },
      uOuterColor: { value: new THREE.Vector3(pInit.coronaOuter[0], pInit.coronaOuter[1], pInit.coronaOuter[2]) },
      uAlpha: { value: pInit.coronaAlpha },
      uDiamondBoost: { value: pInit.diamondBoost }
    };
    var coronaMat = regMat(new THREE.ShaderMaterial({
      uniforms: coronaUniforms,
      vertexShader: CORONA_DISC_VERT,
      fragmentShader: CORONA_DISC_FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide
    }));
    // Placed at z = -28m behind Sun & Rahu so corona rays burst cleanly around limbs without washing front faces!
    var coronaPlane = new THREE.Mesh(regGeo(new THREE.PlaneGeometry(sunRadius * 7.4, sunRadius * 7.4)), coronaMat);
    coronaPlane.position.z = -28.0;
    coronaPlane.renderOrder = 0;
    billboardGroup.add(coronaPlane);

    var prominenceGroup = new THREE.Group();
    prominenceGroup.name = 'SuryaProminences';
    group.add(prominenceGroup);

    var promUniformsList = [];
    var prng = M.mulberry32(9601);
    for (var i = 0; i < 14; i++) {
      var ang = (i / 14) * M.TAU + (prng() - 0.5) * 0.25;
      var loopRad = 2.2 + prng() * 2.4;
      var tubeRad = 0.22 + prng() * 0.24;
      var arcSpan = Math.PI * (0.88 + prng() * 0.26);

      var pGeo = regGeo(new THREE.TorusGeometry(loopRad, tubeRad, 8, 22, arcSpan));
      var pUni = {
        uTime: { value: 0 },
        uColorHot: { value: new THREE.Vector3(pInit.promHot[0], pInit.promHot[1], pInit.promHot[2]) },
        uColorEdge: { value: new THREE.Vector3(pInit.promEdge[0], pInit.promEdge[1], pInit.promEdge[2]) },
        uOpacity: { value: pInit.promAlpha },
        uSeed: { value: prng() * 14.0 }
      };
      promUniformsList.push(pUni);
      var pMat = regMat(new THREE.ShaderMaterial({
        uniforms: pUni,
        vertexShader: CORONA_DISC_VERT,
        fragmentShader: PROMINENCE_FRAG,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide
      }));
      var pMesh = new THREE.Mesh(pGeo, pMat);
      var rimDist = sunRadius - 0.9;
      pMesh.position.set(Math.cos(ang) * rimDist, Math.sin(ang) * rimDist, (prng() - 0.5) * 4.0);
      pMesh.rotation.z = ang - Math.PI * 0.5;
      pMesh.rotation.x = (prng() - 0.5) * 0.45;
      pMesh.rotation.y = (prng() - 0.5) * 0.45;
      pMesh.renderOrder = 0;
      pMesh.userData = { baseRotZ: pMesh.rotation.z, swayPhase: prng() * M.TAU };
      prominenceGroup.add(pMesh);
    }

    var rahuUniforms = {
      uTime: { value: 0 },
      uRimColor: { value: new THREE.Vector3(pInit.rahuRim[0], pInit.rahuRim[1], pInit.rahuRim[2]) },
      uCrescentBoost: { value: 1.85 },
      uBaseRim: { value: 0.01 }
    };
    var rahuMat = regMat(new THREE.ShaderMaterial({
      uniforms: rahuUniforms,
      vertexShader: PHOTOSPHERE_VERT,
      fragmentShader: RAHU_ECLIPSE_FRAG
    }));
    var rahuMesh = new THREE.Mesh(regGeo(new THREE.SphereGeometry(24.0, 44, 34)), rahuMat);
    rahuMesh.name = 'RahuChhayaGrah';
    rahuMesh.renderOrder = 0;
    group.add(rahuMesh);

    var currentMood = 'pratah_surya';
    var currentRahuMode = 'peek';
    var defaultTarget = new THREE.Vector3(0, 4, 24);

    function setMood(moodKey) {
      var p = SURYA_PALETTES[moodKey] || SURYA_PALETTES.pratah_surya;
      currentMood = moodKey || 'pratah_surya';
      currentRahuMode = p.rahuMode || 'peek';

      photoUniforms.uFlareHot.value.set(p.flareHot[0], p.flareHot[1], p.flareHot[2]);
      photoUniforms.uCoreColor.value.set(p.core[0], p.core[1], p.core[2]);
      photoUniforms.uMidColor.value.set(p.mid[0], p.mid[1], p.mid[2]);
      photoUniforms.uDarkLane.value.set(p.darkLane[0], p.darkLane[1], p.darkLane[2]);
      photoUniforms.uIntensity.value = p.intensity;
      photoUniforms.uEclipseDim.value = p.eclipseDim;

      veilUniforms.uColor.value.set(p.veil[0], p.veil[1], p.veil[2]);
      veilUniforms.uOpacity.value = p.veilOp;

      coronaUniforms.uInnerColor.value.set(p.coronaInner[0], p.coronaInner[1], p.coronaInner[2]);
      coronaUniforms.uOuterColor.value.set(p.coronaOuter[0], p.coronaOuter[1], p.coronaOuter[2]);
      coronaUniforms.uAlpha.value = p.coronaAlpha;
      coronaUniforms.uDiamondBoost.value = p.diamondBoost;

      for (var i = 0; i < promUniformsList.length; i++) {
        promUniformsList[i].uColorHot.value.set(p.promHot[0], p.promHot[1], p.promHot[2]);
        promUniformsList[i].uColorEdge.value.set(p.promEdge[0], p.promEdge[1], p.promEdge[2]);
        promUniformsList[i].uOpacity.value = p.promAlpha;
      }

      rahuUniforms.uRimColor.value.set(p.rahuRim[0], p.rahuRim[1], p.rahuRim[2]);
      if (currentRahuMode === 'eclipse') {
        rahuMesh.scale.setScalar(1.0);
        rahuMesh.position.set(-2.0, -2.2, 26.5);
        coronaPlane.position.z = 1.0;
        rahuUniforms.uCrescentBoost.value = 1.05;
        rahuUniforms.uBaseRim.value = 0.25;
      } else {
        rahuMesh.scale.setScalar(0.60);
        rahuMesh.position.set(20.6, 14.6, -9.0);
        coronaPlane.position.z = -28.0;
        rahuUniforms.uCrescentBoost.value = 1.85;
        rahuUniforms.uBaseRim.value = 0.01;
      }
    }

    function update(t, camera) {
      photoUniforms.uTime.value = t;
      coronaUniforms.uTime.value = t;
      rahuUniforms.uTime.value = t;

      for (var i = 0; i < promUniformsList.length; i++) {
        promUniformsList[i].uTime.value = t;
      }

      for (var j = 0; j < prominenceGroup.children.length; j++) {
        var pm = prominenceGroup.children[j];
        pm.rotation.z = pm.userData.baseRotZ + Math.sin(t * 0.48 + pm.userData.swayPhase) * 0.06;
      }

      if (currentRahuMode === 'eclipse') {
        rahuMesh.position.x = -2.0 + Math.sin(t * 0.14) * 1.1;
        rahuMesh.position.y = -2.2 + Math.cos(t * 0.11) * 0.65;
      } else {
        rahuMesh.position.x = 20.6 + Math.sin(t * 0.12) * 0.5;
        rahuMesh.position.y = 14.6 + Math.cos(t * 0.10) * 0.35;
      }

      if (camera && camera.position) {
        billboardGroup.lookAt(camera.position);
      } else {
        billboardGroup.lookAt(defaultTarget);
      }
    }

    function dispose() {
      for (var i = 0; i < geos.length; i++) {
        if (geos[i] && typeof geos[i].dispose === 'function') geos[i].dispose();
      }
      for (var j = 0; j < mats.length; j++) {
        if (mats[j] && typeof mats[j].dispose === 'function') mats[j].dispose();
      }
      geos.length = 0;
      mats.length = 0;
    }

    setMood('pratah_surya');

    return {
      group: group,
      setMood: setMood,
      update: update,
      getMood: function () { return currentMood; },
      dispose: dispose
    };
  }

  var api = {
    version: '5.2.0',
    createSuryaSystem: createSuryaSystem
  };

  STUDIO._AkashSuryaOrb = api;

  if (typeof STUDIO.registerModule === 'function') {
    STUDIO.registerModule('world_06b_akash_surya_orb', api);
  } else if (STUDIO.events && typeof STUDIO.events.emit === 'function') {
    STUDIO.events.emit('module:registered', { id: 'world_06b_akash_surya_orb', module: api });
  }
})(window);