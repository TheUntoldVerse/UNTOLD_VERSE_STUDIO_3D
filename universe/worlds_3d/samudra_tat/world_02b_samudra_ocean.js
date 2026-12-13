/**
 * ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO (v8.1 — Final Cinema Photoreal Polish)
 * WORLD #2 (MODULE 2 OF 5):
 *   universe/worlds_3d/samudra_tat/world_02b_samudra_ocean.js
 * ----------------------------------------------------------------------------
 * 100% Opaque 180° Photorealistic Twilight Deep-Navy Ocean Engine, Organic
 * Cross-Swell 3D Waves, Broken-Ladder Sun Glint, Frothy Cellular Swash Wash,
 * Sea-Rock Foam Collars & Luminous Mirror Tidal Pool Water Shader:
 *
 *  v8.1 FINAL POLISH UPGRADES:
 *   1. Eliminates straight horizontal wave stripes: Multi-angle oblique cross-
 *      swells (`±18°`, `±32°`, `±45°`) + 2-Step Domain-Warped 2D sea-chop break
 *      wave crests into natural, organic glittering 3D ocean swells!
 *   2. Richer Frothy Cellular Worley Shoreline Surf & Wet Capillary Swash Band
 *      (ONLY the wave-lapped water edge gleams wet; dry beach soil stays matte!).
 *   3. Synced Clean Framing Coordinates: `SUN_HORIZON_X = -5.5m` (left-center)
 *      & `LANKA_HORIZON_X = +34.0m, LANKA_HORIZON_Z = -118.0m` (zero overlap
 *      with center hero's crown!).
 *   4. Brighter, crisper Sunset-Mirror Tidal Pool Shader (`createTidalPoolMirrorShader`).
 *   5. 100% Opaque (`transparent: false, depthWrite: true`) & 100% Adreno
 *      `Bloom ON`-Safe (ZERO `pow(0.0, float)`, ZERO `normalMap`!).
 *
 * 100% Deterministic (`timeSec` + `Mulberry32` — ZERO Math.random()!).
 * ============================================================================
 */
(function (global) {
  'use strict';

  var STUDIO = global.UNTOLD_STUDIO;
  if (!STUDIO || !STUDIO.MathKit) {
    throw new Error('UNTOLD_STUDIO: core/engine_3d.js must be loaded before world_02b_samudra_ocean.js');
  }
  var M = STUDIO.MathKit;

  // Calibrated v8.1 Framing Coordinates (Zero Overlap Between Sun, Hero Crown & Distant Lanka!)
  var SUN_HORIZON_X = -5.5;
  var LANKA_HORIZON_X = 34.0;
  var LANKA_HORIZON_Z = -118.0;
  var WATERLINE_Y = -0.22;

  var GLSL_SAFE = 'vec3 safeNorm(vec3 v) { float l = length(v); return l > 0.0001 ? (v / l) : vec3(0.0, 1.0, 0.0); }';

  // ==========================================================================
  // SECTION 1: MULTI-ANGLE 8-WAVE GERSTNER SPECTRUM (ORGANIC CROSS-SWELLS!)
  // ==========================================================================
  var WAVE_SPECTRUM_8 = [
    // Balanced directional energy prevents uniform horizontal ruler-stripes!
    { dirX:  0.08, dirZ:  0.9968, k: 0.38, amp: 0.24, steepness: 0.42, omega: 1.82, phase: 0.00 },
    { dirX: -0.32, dirZ:  0.9474, k: 0.54, amp: 0.19, steepness: 0.38, omega: 2.24, phase: 1.45 },
    { dirX:  0.34, dirZ:  0.9404, k: 0.68, amp: 0.17, steepness: 0.36, omega: 2.52, phase: 2.92 },
    { dirX: -0.52, dirZ:  0.8542, k: 0.96, amp: 0.12, steepness: 0.34, omega: 3.04, phase: 4.18 },
    { dirX:  0.50, dirZ:  0.8660, k: 1.32, amp: 0.09, steepness: 0.30, omega: 3.58, phase: 0.85 },
    { dirX: -0.22, dirZ:  0.9755, k: 1.88, amp: 0.06, steepness: 0.28, omega: 4.24, phase: 5.10 },
    { dirX:  0.66, dirZ:  0.7513, k: 2.55, amp: 0.04, steepness: 0.24, omega: 4.88, phase: 2.15 },
    { dirX: -0.64, dirZ:  0.7684, k: 3.45, amp: 0.026, steepness: 0.20, omega: 5.72, phase: 3.74 }
  ];

  var HYDRO_MOODS = {
    twilight_sunset: {
      sunDir: [-0.045, 0.092, -0.994],
      deepNavyCol: 0x0a1a33,          // Deep rich twilight royal-navy wave troughs
      midSteelBlue: 0x163961,         // Rich marine steel-sapphire mid-swells
      shallowAquaCol: 0x245578,       // Dusky coastal teal-blue nearshore
      waveCrestRim: 0x6ba2c7,         // Subtle broken silvery-blue sea-facet sheen
      horizonVioletBand: 0x5c2c4f,    // Twilight plum-crimson horizon water blend
      sunLadderGold: 0xffd97d,        // Molten 24K golden solar reflection ladder
      sunLadderAmber: 0xf58e42,       // Saffron-amber reflection edges
      foamColor: 0xf2f7fb,            // Crisp pure-white foamy surf
      glintIntensity: 1.52
    },

    coastal_daylight: {
      sunDir: [-0.045, 0.24, -0.97],
      deepNavyCol: 0x0c3959,
      midSteelBlue: 0x176482,
      shallowAquaCol: 0x2f999e,
      waveCrestRim: 0x96dce3,
      horizonVioletBand: 0x8bb6cf,
      sunLadderGold: 0xfff2bf,
      sunLadderAmber: 0xffd98a,
      foamColor: 0xf6fbff,
      glintIntensity: 1.24
    },

    storm_eclipse: {
      sunDir: [-0.045, 0.14, -0.99],
      deepNavyCol: 0x060b1a,
      midSteelBlue: 0x0f223d,
      shallowAquaCol: 0x1a3e54,
      waveCrestRim: 0x529fb2,
      horizonVioletBand: 0x2b1a3b,
      sunLadderGold: 0xff8c52,
      sunLadderAmber: 0xd94e34,
      foamColor: 0xcfe2ef,
      glintIntensity: 1.15
    }
  };

  function computeShorelineZ(x) {
    var xc = M.clamp(x, -92.0, 92.0);
    return -3.40 - 0.0008 * xc * xc;
  }

  function computeOceanBathymetry(x, z) {
    var zShore = computeShorelineZ(x);
    var distFromShore = Math.max(0.0, zShore - z);

    var shoreRamp = M.smoothstep(0.0, 4.2, distFromShore);
    var breakerBoost = 1.0 + 0.34 * Math.exp(-Math.pow((distFromShore - 6.5) / 4.2, 2.0));

    // Distant Trikuta Island (`x = +34m, z = -118m`) shoaling ring
    var dxL = (x - LANKA_HORIZON_X) / 13.5;
    var dzL = (z - LANKA_HORIZON_Z) / 6.2;
    var dLanka = Math.sqrt(dxL * dxL + dzL * dzL);
    var lankaDamp = M.smoothstep(0.70, 1.35, dLanka);
    var lankaFoam = Math.exp(-Math.pow((dLanka - 1.02) / 0.18, 2.0));

    return {
      ampMult: shoreRamp * breakerBoost * lankaDamp,
      distFromShore: distFromShore,
      lankaFoam: lankaFoam
    };
  }

  // ==========================================================================
  // SECTION 2: NON-UNIFORM GRADED 180° HORIZON OCEAN MESH (`140x108`)
  // ==========================================================================
  function createOpaqueOceanMeshGeo(THREE) {
    var SEGS_X = 140, SEGS_Z = 108;
    var vertCount = (SEGS_X + 1) * (SEGS_Z + 1);
    var positions = new Float32Array(vertCount * 3);
    var normals = new Float32Array(vertCount * 3);
    var uvs = new Float32Array(vertCount * 2);
    var bathAttr = new Float32Array(vertCount * 4);
    var indices = new Uint32Array(SEGS_X * SEGS_Z * 6);
    var vp = 0, up = 0, bp = 0;

    for (var iz = 0; iz <= SEGS_Z; iz++) {
      var v = iz / SEGS_Z;
      var gradedV = 0.34 * v + 0.66 * Math.pow(v, 2.05);
      var halfWidth = M.lerp(72.0, 148.0, Math.pow(v, 0.72));

      for (var ix = 0; ix <= SEGS_X; ix++) {
        var sX = (ix / SEGS_X - 0.5) * 2.0;
        var gradedSX = sX * (0.64 + 0.36 * sX * sX);
        var worldX = gradedSX * halfWidth;

        var zStart = computeShorelineZ(worldX) + 1.45;
        var zEnd = -140.0;
        var worldZ = M.lerp(zStart, zEnd, gradedV);

        var bath = computeOceanBathymetry(worldX, worldZ);
        var horizonFlat = 1.0 - M.smoothstep(96.0, 135.0, bath.distFromShore);

        positions[vp + 0] = worldX; positions[vp + 1] = WATERLINE_Y; positions[vp + 2] = worldZ;
        normals[vp + 0] = 0; normals[vp + 1] = 1; normals[vp + 2] = 0; vp += 3;
        uvs[up + 0] = worldX * 0.08; uvs[up + 1] = worldZ * 0.08; up += 2;
        bathAttr[bp + 0] = bath.ampMult * horizonFlat;
        bathAttr[bp + 1] = bath.distFromShore;
        bathAttr[bp + 2] = bath.lankaFoam;
        bathAttr[bp + 3] = horizonFlat;
        bp += 4;
      }
    }

    var ptr = 0, st = SEGS_X + 1;
    for (var rz = 0; rz < SEGS_Z; rz++) for (var rx = 0; rx < SEGS_X; rx++) {
      var a = rz * st + rx, b = (rz + 1) * st + rx;
      indices[ptr++] = a; indices[ptr++] = b; indices[ptr++] = a + 1;
      indices[ptr++] = b; indices[ptr++] = b + 1; indices[ptr++] = a + 1;
    }

    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    geo.setAttribute('aBathymetry', new THREE.BufferAttribute(bathAttr, 4));
    geo.setIndex(new THREE.BufferAttribute(indices, 1));
    return geo;
  }

  // ==========================================================================
  // SECTION 3: 100% OPAQUE ORGANIC CROSS-CHOP OCEAN & SUN-LADDER GLSL SHADER
  // ==========================================================================
  function createOpaque100YojanOceanShader(THREE, foamLaceTex) {
    var prof = HYDRO_MOODS.twilight_sunset;
    var dirKArr = [], ampQArr = [];
    for (var i = 0; i < 8; i++) {
      var w = WAVE_SPECTRUM_8[i];
      dirKArr.push(new THREE.Vector4(w.dirX, w.dirZ, w.k, 0.0));
      ampQArr.push(new THREE.Vector4(w.amp, w.steepness, w.omega, w.phase));
    }

    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0.0 },
        uSunX: { value: SUN_HORIZON_X },
        uWaveDirK: { value: dirKArr },
        uWaveAmpQ: { value: ampQArr },
        uFoamLaceMap: { value: foamLaceTex },
        uSunDir: { value: new THREE.Vector3(prof.sunDir[0], prof.sunDir[1], prof.sunDir[2]).normalize() },
        uDeepNavy: { value: new THREE.Color(prof.deepNavyCol) },
        uMidSteel: { value: new THREE.Color(prof.midSteelBlue) },
        uShallowAqua: { value: new THREE.Color(prof.shallowAquaCol) },
        uWaveRim: { value: new THREE.Color(prof.waveCrestRim) },
        uHorizonViolet: { value: new THREE.Color(prof.horizonVioletBand) },
        uSunGold: { value: new THREE.Color(prof.sunLadderGold) },
        uSunAmber: { value: new THREE.Color(prof.sunLadderAmber) },
        uFoamCol: { value: new THREE.Color(prof.foamColor) },
        uGlintIntensity: { value: prof.glintIntensity }
      },
      vertexShader: [
        GLSL_SAFE,
        'attribute vec4 aBathymetry;',
        'varying vec3 vWorldPos; varying vec3 vWaveNorm; varying vec4 vBath; varying float vCrest; varying float vWaveH;',
        'uniform float uTime; uniform vec4 uWaveDirK[8]; uniform vec4 uWaveAmpQ[8];',
        'void main() {',
        '  vBath = aBathymetry; float ampM = aBathymetry.x; float sDist = max(0.0, aBathymetry.y);',
        '  float shoalF = 1.0 + 0.42 * exp(-sDist * 0.10);',
        '  vec3 pos = position; vec3 dPos = vec3(0.0); vec2 slope = vec2(0.0); float jac = 1.0;',
        '  for (int i = 0; i < 8; i++) {',
        '    vec2 dir = uWaveDirK[i].xy; float k = uWaveDirK[i].z * shoalF;',
        '    float amp = uWaveAmpQ[i].x * ampM; float Q = uWaveAmpQ[i].y; float om = uWaveAmpQ[i].z; float ph = uWaveAmpQ[i].w;',
        '    float th = dot(dir, pos.xz) * k - om * uTime + ph;',
        '    float s = sin(th); float c = cos(th);',
        '    dPos.x -= dir.x * Q * amp * s; dPos.z -= dir.y * Q * amp * s; dPos.y += amp * c;',
        '    float wa = k * amp; slope += dir * (wa * s); jac -= Q * wa * c;',
        '  }',
        '  pos += dPos; vec4 wp = modelMatrix * vec4(pos, 1.0);',
        '  vWorldPos = wp.xyz; vWaveH = dPos.y;',
        '  vWaveNorm = safeNorm(vec3(slope.x, 1.0, slope.y));',
        '  vCrest = clamp(1.0 - jac, 0.0, 1.0);',
        '  gl_Position = projectionMatrix * viewMatrix * wp;',
        '}'
      ].join('\n'),
      fragmentShader: [
        GLSL_SAFE,
        'varying vec3 vWorldPos; varying vec3 vWaveNorm; varying vec4 vBath; varying float vCrest; varying float vWaveH;',
        'uniform float uTime; uniform float uSunX; uniform sampler2D uFoamLaceMap; uniform vec3 uSunDir;',
        'uniform vec3 uDeepNavy; uniform vec3 uMidSteel; uniform vec3 uShallowAqua;',
        'uniform vec3 uWaveRim; uniform vec3 uHorizonViolet; uniform vec3 uSunGold; uniform vec3 uSunAmber;',
        'uniform vec3 uFoamCol; uniform float uGlintIntensity;',
        '',
        '// 2-Step Domain-Warped 5-Direction Organic Sea-Chop Evaluator (Eliminates Straight Horizontal Stripes!)',
        'vec3 evalOrganicSeaChop(vec2 p, float t) {',
        '  vec2 w1 = vec2(sin(p.x * 0.42 + p.y * 0.34 + t * 0.88), cos(p.x * 0.38 - p.y * 0.48 - t * 0.80)) * 0.62;',
        '  vec2 q = p + w1;',
        '  vec2 w2 = vec2(cos(q.y * 0.72 + t * 1.12), sin(q.x * 0.66 - t * 1.04)) * 0.32;',
        '  q += w2;',
        '  float h = 0.0; vec2 grad = vec2(0.0);',
        '  float ang = 0.58; float freq = 1.28; float amp = 0.34;',
        '  for (int i = 0; i < 5; i++) {',
        '    vec2 d = vec2(cos(ang), sin(ang));',
        '    float ph = dot(q, d) * freq + t * (1.68 + float(i) * 0.38);',
        '    h += sin(ph) * amp; grad += d * (cos(ph) * amp * freq);',
        '    ang += 2.3999632; freq *= 1.54; amp *= 0.62;',
        '  }',
        '  return vec3(h, grad.x, grad.y);',
        '}',
        '',
        'void main() {',
        '  float sDist = max(0.0, vBath.y);',
        '  float lankaFoam = vBath.z;',
        '',
        '  vec3 chop = evalOrganicSeaChop(vWorldPos.xz * 0.72, uTime);',
        '  float nearFade = 1.0 - smoothstep(16.0, 96.0, sDist);',
        '  vec3 N = safeNorm(vWaveNorm + vec3(-chop.y * 0.28, 0.0, -chop.z * 0.34) * (0.36 + 0.64 * nearFade));',
        '  vec3 V = safeNorm(cameraPosition - vWorldPos);',
        '',
        '  // 1. Organic 2D Deep Royal-Navy -> Steel-Blue Swell Modulation (NO flat straight stripes!)',
        '  float organicSwell = clamp((vWaveH + 0.20) * 1.65 + chop.x * 0.35, 0.0, 1.0);',
        '  float shoreBlend = smoothstep(2.0, 16.0, sDist);',
        '  vec3 baseSea = mix(uShallowAqua, uDeepNavy, shoreBlend);',
        '  vec3 waterCol = mix(baseSea, uMidSteel, smoothstep(0.22, 0.80, organicSwell));',
        '',
        '  // 2. Broken Natural Sea-Facet Wave-Crest Rim Highlights (modulated in X & Z by 2D chop!)',
        '  float crestSlope = clamp(-N.z * 0.68 + organicSwell * 0.55 + chop.x * 0.32, 0.0, 1.0);',
        '  float facetPatch = smoothstep(0.54, 0.92, crestSlope) * (0.55 + 0.45 * sin(vWorldPos.x * 0.55 + chop.x * 2.4));',
        '  waterCol = mix(waterCol, uWaveRim, clamp(facetPatch * 0.38 * (1.0 - smoothstep(55.0, 118.0, sDist)), 0.0, 0.42));',
        '',
        '  // 3. Twilight Horizon Violet-Crimson Sea Reflection Band',
        '  float omc = 1.0 - clamp(dot(N, V), 0.0, 1.0);',
        '  float omc2 = omc * omc;',
        '  float fresnel = 0.04 + 0.96 * (omc2 * omc2);',
        '  float farBand = smoothstep(38.0, 118.0, sDist);',
        '  waterCol = mix(waterCol, uHorizonViolet, clamp(farBand * 0.66 + fresnel * 0.32, 0.0, 0.76));',
        '',
        '  // 4. Shimmering Broken-Ladder Molten-Gold Sun Reflection Path (`x = uSunX`)!',
        '  float dxSun = vWorldPos.x - uSunX;',
        '  float ladderHalfW = mix(5.2, 2.4, smoothstep(0.0, 115.0, sDist)) + chop.x * 1.45;',
        '  float corridor = exp(-(dxSun * dxSun) / max(1.0, ladderHalfW * ladderHalfW));',
        '  float rungA = sin(vWorldPos.z * 2.25 - uTime * 2.35 + chop.x * 2.1) * 0.5 + 0.5;',
        '  float rungB = cos(vWorldPos.z * 5.40 - uTime * 3.85 + vWorldPos.x * 0.95) * 0.5 + 0.5;',
        '  float brokenRungs = smoothstep(0.44, 0.90, rungA * 0.62 + rungB * 0.38 + organicSwell * 0.24);',
        '',
        '  vec3 H = safeNorm(uSunDir + V);',
        '  float ndh = clamp(dot(N, H), 0.0, 1.0);',
        '  float n2 = ndh * ndh; float n4 = n2 * n2; float n8 = n4 * n4; float n16 = n8 * n8;',
        '  float ggxTight = n16 * n16 * n16;',
        '  float ladderAmt = corridor * brokenRungs * (0.68 + 0.32 * farBand);',
        '  vec3 ladderTint = mix(uSunAmber, uSunGold, smoothstep(0.35, 0.92, corridor * brokenRungs + ggxTight));',
        '  float rawGlint = (ladderAmt * 1.02 + ggxTight * 1.25 * corridor) * uGlintIntensity;',
        '  waterCol += ladderTint * (rawGlint / (1.0 + rawGlint * 0.80));',
        '',
        '  // 5. Rich Organic Cellular Worley Lace Surf Foam & Multi-Row Shoreline Breakers!',
        '  vec3 laceA = texture2D(uFoamLaceMap, vWorldPos.xz * 0.38 + vec2(chop.x * 0.12, uTime * 0.14)).rgb;',
        '  vec3 laceB = texture2D(uFoamLaceMap, vWorldPos.xz * 0.96 - vec2(uTime * 0.08, chop.y * 0.08)).rgb;',
        '  float foamWeb = mix(laceA.r, laceB.g, 0.50) * (0.65 + 0.35 * laceA.b);',
        '',
        '  // Irregular S-curved breaker lines rolling onto the shore (NO straight bands!)',
        '  float bPh = sDist * 1.12 - uTime * 2.15 + sin(vWorldPos.x * 0.28 + 0.7) * 1.25 + chop.x * 0.85;',
        '  float bn = clamp(sin(bPh) * 0.5 + 0.5, 0.0, 1.0);',
        '  float breaker = (bn * bn) * (bn * bn);',
        '  float nearSurf = smoothstep(20.0, 2.2, sDist);',
        '  float shoreEdgeFoam = (1.0 - smoothstep(0.0, 3.2, sDist)) * (0.55 + 0.45 * sin(sDist * 3.8 - uTime * 2.15 + chop.x));',
        '',
        '  float foamDemand = clamp(vCrest * 0.52 + breaker * nearSurf * 0.86 + shoreEdgeFoam * 0.92 + lankaFoam * 0.70, 0.0, 1.0);',
        '  float lacyFoam = smoothstep(1.0 - foamDemand * 0.92, 1.02 - foamDemand * 0.28, foamWeb + foamDemand * 0.44) * foamDemand;',
        '  vec3 finalCol = mix(waterCol, uFoamCol, clamp(lacyFoam * 0.90, 0.0, 0.90));',
        '',
        '  gl_FragColor = vec4(clamp(finalCol, 0.0, 1.95), 1.0);',
        '}'
      ].join('\n'),
      transparent: false,
      depthWrite: true
    });
  }

  // ==========================================================================
  // SECTION 4: FROTHY CELLULAR SHORELINE SWASH & WET CAPILLARY MARGIN RIBBON
  // ==========================================================================
  function createShorelineSwashRibbon(THREE, foamLaceTex) {
    var SEGS_X = 104, SEGS_Z = 18;
    var pos = new Float32Array((SEGS_X + 1) * (SEGS_Z + 1) * 3);
    var uvs = new Float32Array((SEGS_X + 1) * (SEGS_Z + 1) * 2);
    var idx = new Uint32Array(SEGS_X * SEGS_Z * 6);
    var vp = 0, up = 0;

    for (var iz = 0; iz <= SEGS_Z; iz++) {
      var v = iz / SEGS_Z;
      for (var ix = 0; ix <= SEGS_X; ix++) {
        var u = ix / SEGS_X;
        var worldX = (u - 0.5) * 90.0;
        var zShore = computeShorelineZ(worldX);
        var worldZ = zShore + 1.55 - v * 3.85;
        var slopeT = M.clamp((zShore + 1.75 - worldZ) / 4.4, 0.0, 1.0);
        var worldY = M.lerp(0.016, WATERLINE_Y + 0.035, Math.pow(slopeT, 1.25));

        pos[vp + 0] = worldX; pos[vp + 1] = worldY; pos[vp + 2] = worldZ; vp += 3;
        uvs[up + 0] = u; uvs[up + 1] = v; up += 2;
      }
    }

    var ptr = 0, st = SEGS_X + 1;
    for (var rz = 0; rz < SEGS_Z; rz++) for (var rx = 0; rx < SEGS_X; rx++) {
      var a = rz * st + rx, b = (rz + 1) * st + rx;
      idx[ptr++] = a; idx[ptr++] = b; idx[ptr++] = a + 1;
      idx[ptr++] = b; idx[ptr++] = b + 1; idx[ptr++] = a + 1;
    }

    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    geo.setIndex(new THREE.BufferAttribute(idx, 1));
    geo.computeVertexNormals();

    var mat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0.0 },
        uSunX: { value: SUN_HORIZON_X },
        uFoamMap: { value: foamLaceTex },
        uFoamCol: { value: new THREE.Color(0xf4f9fc) },
        uWetSandTint: { value: new THREE.Color(0x3a2a2d) },
        uGoldReflect: { value: new THREE.Color(0xffcc70) }
      },
      vertexShader: 'varying vec2 vUv; varying vec3 vWp; void main() { vUv = uv; vec4 wp = modelMatrix * vec4(position, 1.0); vWp = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }',
      fragmentShader: [
        'varying vec2 vUv; varying vec3 vWp;',
        'uniform float uTime; uniform float uSunX; uniform sampler2D uFoamMap;',
        'uniform vec3 uFoamCol; uniform vec3 uWetSandTint; uniform vec3 uGoldReflect;',
        'void main() {',
        '  float runup = sin(uTime * 2.15 + sin(vWp.x * 0.30) * 1.25 + cos(vWp.x * 0.72) * 0.45) * 0.5 + 0.5;',
        '  float lipV = mix(0.14, 0.54, runup);',
        '  float sheet = smoothstep(lipV - 0.03, lipV + 0.08, vUv.y);',
        '  float wetStrip = smoothstep(0.02, 0.28, vUv.y) * (1.0 - smoothstep(0.86, 1.0, vUv.y));',
        '',
        '  // Two delicate lacy bubble fronts (leading wave lip + secondary trailing lace)',
        '  float lipD1 = abs(vUv.y - lipV);',
        '  float lipD2 = abs(vUv.y - min(0.88, lipV + 0.24));',
        '  float band1 = exp(-(lipD1 * lipD1) / 0.0085);',
        '  float band2 = exp(-(lipD2 * lipD2) / 0.011) * 0.65;',
        '  vec3 lace = texture2D(uFoamMap, vWp.xz * 0.78 + vec2(0.0, uTime * 0.16)).rgb;',
        '  float foam = smoothstep(0.24, 0.68, lace.r * 0.62 + lace.g * 0.38 + (band1 + band2) * 0.42) * clamp(band1 + band2, 0.0, 1.0);',
        '',
        '  float dxS = vWp.x - uSunX;',
        '  float sunRef = exp(-(dxS * dxS) / 30.0) * 0.52;',
        '  vec3 wetCol = mix(uWetSandTint, uGoldReflect, sunRef * sheet);',
        '  vec3 col = mix(wetCol, uFoamCol, clamp(foam * 0.94, 0.0, 0.94));',
        '  float alpha = clamp((wetStrip * 0.34 + sheet * 0.36 + foam * 0.82) * max(0.0, sin(clamp(vUv.x, 0.0, 1.0) * 3.14159)), 0.0, 0.88);',
        '  gl_FragColor = vec4(clamp(col, 0.0, 1.8), alpha);',
        '}'
      ].join('\n'),
      transparent: true,
      depthWrite: false
    });

    var mesh = new THREE.Mesh(geo, mat);
    mesh.name = 'SHORELINE_SWASH_WASH_RIBBON';
    mesh.renderOrder = 2;
    return { mesh: mesh, material: mat };
  }

  // ==========================================================================
  // SECTION 5: SEA-ROCK FOAM COLLARS & SPARKLING IMPACT SPRAY DROPLETS
  // ==========================================================================
  function createSoftSprayTex(THREE) {
    var c = document.createElement('canvas'); c.width = 64; c.height = 64;
    var ctx = c.getContext('2d');
    var g = ctx.createRadialGradient(32, 32, 1, 32, 32, 30);
    g.addColorStop(0.00, 'rgba(255, 252, 244, 1.0)');
    g.addColorStop(0.35, 'rgba(230, 240, 250, 0.72)');
    g.addColorStop(0.75, 'rgba(210, 226, 242, 0.18)');
    g.addColorStop(1.00, 'rgba(200, 220, 240, 0.0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 64);
    var tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.__studioShared = true;
    return tex;
  }

  function createRockFoamCollarMesh(THREE, foamTex, rxIn, rzIn, width, seed) {
    var SA = 40, SR = 5;
    var pos = new Float32Array((SA + 1) * (SR + 1) * 3), uv = new Float32Array((SA + 1) * (SR + 1) * 2), idx = new Uint32Array(SA * SR * 6);
    var vp = 0, up = 0;
    for (var ir = 0; ir <= SR; ir++) {
      var v = ir / SR, rx = rxIn + v * width, rz = rzIn + v * width;
      for (var ia = 0; ia <= SA; ia++) {
        var u = ia / SA, th = u * M.TAU, wob = 1.0 + 0.08 * Math.sin(th * 5.0 + (seed || 0));
        pos[vp + 0] = Math.cos(th) * rx * wob;
        pos[vp + 1] = WATERLINE_Y + 0.05 + (1.0 - v) * 0.06;
        pos[vp + 2] = Math.sin(th) * rz * wob;
        vp += 3; uv[up + 0] = u; uv[up + 1] = v; up += 2;
      }
    }
    var ptr = 0, st = SA + 1;
    for (var r = 0; r < SR; r++) for (var a = 0; a < SA; a++) {
      var i0 = r * st + a, i1 = (r + 1) * st + a;
      idx[ptr++] = i0; idx[ptr++] = i1; idx[ptr++] = i0 + 1;
      idx[ptr++] = i1; idx[ptr++] = i1 + 1; idx[ptr++] = i0 + 1;
    }
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    geo.setIndex(new THREE.BufferAttribute(idx, 1));
    geo.computeVertexNormals();

    var mat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0.0 }, uPhase: { value: seed || 0.0 }, uFoamMap: { value: foamTex },
        uFoamCol: { value: new THREE.Color(0xf4f9fc) }, uSeaCol: { value: new THREE.Color(0x3a6485) }
      },
      vertexShader: 'varying vec2 vUv; uniform float uTime; uniform float uPhase; void main() { vUv = uv; vec3 p = position; p.y += sin(uv.x * 18.8495 + uTime * 2.3 + uPhase) * 0.05 * (1.0 - uv.y); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }',
      fragmentShader: [
        'varying vec2 vUv; uniform float uTime; uniform float uPhase; uniform sampler2D uFoamMap; uniform vec3 uFoamCol; uniform vec3 uSeaCol;',
        'void main() {',
        '  vec3 lace = texture2D(uFoamMap, vec2(vUv.x * 6.0, vUv.y * 2.0 + uTime * 0.28 + uPhase)).rgb;',
        '  float rw = sin(vUv.y * 14.0 - uTime * 2.6 + uPhase) * 0.5 + 0.5;',
        '  float fade = (1.0 - smoothstep(0.32, 1.0, vUv.y)) * smoothstep(0.0, 0.12, vUv.y);',
        '  float lMask = smoothstep(0.22, 0.66, lace.r * 0.65 + rw * 0.45);',
        '  vec3 col = mix(uSeaCol, uFoamCol, lMask);',
        '  gl_FragColor = vec4(clamp(col, 0.0, 1.8), clamp(fade * (0.30 + 0.68 * lMask), 0.0, 0.90));',
        '}'
      ].join('\n'),
      transparent: true, depthWrite: false
    });

    var mesh = new THREE.Mesh(geo, mat); mesh.renderOrder = 3;
    return { mesh: mesh, material: mat };
  }

  // ==========================================================================
  // SECTION 6: LUMINOUS SUNSET-SKY MIRROR TIDAL POOL WATER SHADER
  // ==========================================================================
  function createTidalPoolMirrorShader(THREE) {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0.0 },
        uTopPlum: { value: new THREE.Color(0x5e2b5c) },
        uMidRose: { value: new THREE.Color(0xd96b52) },
        uBotGold: { value: new THREE.Color(0xffd675) }
      },
      vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: [
        'varying vec2 vUv; uniform float uTime; uniform vec3 uTopPlum; uniform vec3 uMidRose; uniform vec3 uBotGold;',
        'void main() {',
        '  vec2 p = vUv * 2.0 - 1.0;',
        '  float r = length(p);',
        '  if (r > 1.0) discard;',
        '  float rip = sin(p.y * 22.0 + uTime * 2.4 + sin(p.x * 8.0) * 1.2) * 0.05;',
        '  float gradV = clamp(vUv.y + rip, 0.0, 1.0);',
        '  vec3 col = mix(uTopPlum, uMidRose, smoothstep(0.04, 0.56, gradV));',
        '  col = mix(col, uBotGold, smoothstep(0.46, 0.96, gradV));',
        '  float rim = smoothstep(0.74, 0.95, r) * (1.0 - smoothstep(0.95, 1.0, r));',
        '  col += uBotGold * rim * 0.52;',
        '  float alpha = smoothstep(1.0, 0.80, r) * 0.95;',
        '  gl_FragColor = vec4(clamp(col, 0.0, 1.85), alpha);',
        '}'
      ].join('\n'),
      transparent: true,
      depthWrite: false
    });
  }

  // ==========================================================================
  // SECTION 7: MASTER 100-YOJAN OCEAN SYSTEM BUILDER
  // ==========================================================================
  function build100YojanTwilightOcean(THREE, mats) {
    var grp = new THREE.Group();
    grp.name = 'SAMUDRA_100_YOJAN_OPAQUE_TWILIGHT_OCEAN_V81';

    var foamTex = mats.textures.foamLace;
    var sprayTex = createSoftSprayTex(THREE);

    var oceanMat = createOpaque100YojanOceanShader(THREE, foamTex);
    var oceanMesh = new THREE.Mesh(createOpaqueOceanMeshGeo(THREE), oceanMat);
    oceanMesh.name = 'MAHASAGAR_OPAQUE_3D_WAVES';
    grp.add(oceanMesh);

    var swash = createShorelineSwashRibbon(THREE, foamTex);
    grp.add(swash.mesh);

    var collars = [];
    var sprayBursts = [];
    var sprayMat = new THREE.PointsMaterial({
      map: sprayTex, color: 0xfff2dc, size: 0.16, sizeAttenuation: true,
      transparent: true, opacity: 0.76, blending: THREE.AdditiveBlending, depthWrite: false
    });

    // Distant Trikuta Island (`x = +34m, z = -118m`) subtle horizon surf collar
    var lankaCollar = createRockFoamCollarMesh(THREE, foamTex, 9.6, 3.8, 2.6, 1.2);
    lankaCollar.mesh.position.set(LANKA_HORIZON_X, 0.0, LANKA_HORIZON_Z);
    grp.add(lankaCollar.mesh);
    collars.push(lankaCollar);

    var tmpC = new THREE.Color();

    return {
      group: grp,
      oceanMat: oceanMat,
      swash: swash,

      addRockFoamCollar: function (x, z, rx, rz, width, seed, withSpray) {
        var col = createRockFoamCollarMesh(THREE, foamTex, rx, rz, width, seed);
        col.mesh.position.set(x, 0.0, z);
        grp.add(col.mesh);
        collars.push(col);

        if (withSpray) {
          var COUNT = 24;
          var sGeo = new THREE.BufferGeometry();
          var sPos = new Float32Array(COUNT * 3);
          var sData = [];
          var rng = M.mulberry32((seed | 0) + 505);
          for (var i = 0; i < COUNT; i++) {
            sData.push({
              ang: rng() * M.TAU, rad: rx * (0.68 + rng() * 0.55),
              maxH: 0.36 + rng() * 0.78, phase: rng(), speed: 0.45 + rng() * 0.40
            });
          }
          sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
          var pts = new THREE.Points(sGeo, sprayMat);
          pts.position.set(x, WATERLINE_Y + 0.08, z);
          pts.renderOrder = 4;
          grp.add(pts);
          sprayBursts.push({ geo: sGeo, data: sData, count: COUNT });
        }
        return col;
      },

      setMood: function (moodKey, alpha) {
        var prof = HYDRO_MOODS[moodKey] || HYDRO_MOODS.twilight_sunset;
        var a = alpha !== undefined ? M.clamp(alpha, 0.0, 1.0) : 1.0;
        var u = oceanMat.uniforms;

        u.uDeepNavy.value.lerp(tmpC.setHex(prof.deepNavyCol), a);
        u.uMidSteel.value.lerp(tmpC.setHex(prof.midSteelBlue), a);
        u.uShallowAqua.value.lerp(tmpC.setHex(prof.shallowAquaCol), a);
        u.uWaveRim.value.lerp(tmpC.setHex(prof.waveCrestRim), a);
        u.uHorizonViolet.value.lerp(tmpC.setHex(prof.horizonVioletBand), a);
        u.uSunGold.value.lerp(tmpC.setHex(prof.sunLadderGold), a);
        u.uSunAmber.value.lerp(tmpC.setHex(prof.sunLadderAmber), a);
        u.uFoamCol.value.lerp(tmpC.setHex(prof.foamColor), a);
        u.uGlintIntensity.value = M.lerp(u.uGlintIntensity.value, prof.glintIntensity, a);
      },

      update: function (timeSec) {
        var t = Math.max(0, timeSec || 0);
        oceanMat.uniforms.uTime.value = t;
        swash.material.uniforms.uTime.value = t;
        for (var i = 0; i < collars.length; i++) collars[i].material.uniforms.uTime.value = t;

        for (var b = 0; b < sprayBursts.length; b++) {
          var sb = sprayBursts[b], arr = sb.geo.attributes.position.array;
          for (var j = 0; j < sb.count; j++) {
            var d = sb.data[j], uLife = (t * d.speed + d.phase) % 1.0;
            var spread = d.rad + uLife * 0.44;
            arr[j * 3 + 0] = Math.cos(d.ang) * spread;
            arr[j * 3 + 1] = Math.sin(uLife * Math.PI) * d.maxH;
            arr[j * 3 + 2] = Math.sin(d.ang) * spread;
          }
          sb.geo.attributes.position.needsUpdate = true;
        }
      }
    };
  }

  // ==========================================================================
  // REGISTER MODULE ON `window.UNTOLD_STUDIO`
  // ==========================================================================
  var API = {
    SUN_HORIZON_X: SUN_HORIZON_X,
    LANKA_HORIZON_X: LANKA_HORIZON_X,
    LANKA_HORIZON_Z: LANKA_HORIZON_Z,
    WATERLINE_Y: WATERLINE_Y,
    HYDRO_MOODS: HYDRO_MOODS,
    computeShorelineZ: computeShorelineZ,
    createTidalPoolMirrorShader: createTidalPoolMirrorShader,
    build100YojanTwilightOcean: build100YojanTwilightOcean
  };

  STUDIO._SamudraOcean = API;
  STUDIO.registerModule('world_02b_samudra_ocean', API, { version: '8.1.0', phase: 3 });
})(window);