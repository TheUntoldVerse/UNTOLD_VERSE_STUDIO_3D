/* ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO
 * WORLD #3: SWARNA SUMERU PARVAT & MAHARAJA KESARI GRAND RAJMAHAL
 * FILE 4 OF 5: world_03d_sumeru_water_flora.js (v3.0 — Grand Water & Gardens)
 * ----------------------------------------------------------------------------
 * Path: universe/worlds_3d/sumeru/world_03d_sumeru_water_flora.js
 * Namespace: STUDIO._SumeruWaterFlora
 *
 * v3.0 GRAND IMPERIAL ALIGNMENT:
 *   • Roaring 20m Twin Waterfalls (x ≈ ±22m) flanking the 38m-wide 3-Story
 *     Rajmahal with turbulent foam, glacial turquoise depth & V-cleft spouts!
 *   • 100% OPAQUE Flowing Side Mountain Rivers curving smoothly forward past
 *     BOTH Courtyard flanks with 18 floating pink-gold alpine lotuses!
 *   • Rich Royal Gardens: 14 Dense 10-Tier Deodars & Flowering Champa Trees,
 *     Cascading Blooming Cliffside Vines, & ~270 Instanced Grass/Wildflowers!
 *   • Sunlit Valley Cloud Sea + Canyon Mist Ribbons + High-Orbit Golden Eagles!
 *
 * STRICT ADRENO 650 + BLOOM-ON SAFETY:
 *   • ZERO pow(0.0, float) in ALL GLSL shaders (pure algebraic x*x + clamp!)
 *   • 100% OPAQUE Pools & Flowing Rivers (transparent:false, depthWrite:true)
 *   • ZERO Math.random() — 100% deterministic M.mulberry32 + pure timeSec!
 * ============================================================================ */
(function (global) {
  'use strict';

  var STUDIO = global.UNTOLD_STUDIO;
  if (!STUDIO) {
    throw new Error('[world_03d_sumeru_water_flora] UNTOLD_STUDIO core not loaded!');
  }
  var M = STUDIO.MathKit;

  /* --------------------------------------------------------------------------
   * 1. ADRENO-SAFE TURBULENT MOUNTAIN WATERFALL SHADER (ZERO pow(0, y)!)
   * -------------------------------------------------------------------------- */
  function createWaterfallMaterial(THREE, isOuterVeil, customMats) {
    var mat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0.0 },
        uWaterDeep: { value: new THREE.Color(0x135a63) },
        uFoamColor: { value: new THREE.Color(0xf2f7fa) },
        uSunTint: { value: new THREE.Color(0xffe1a6) },
        uOpacity: { value: isOuterVeil ? 0.56 : 0.90 },
        uSpeed: { value: isOuterVeil ? 1.62 : 1.24 }
      },
      vertexShader: [
        'uniform float uTime;',
        'varying vec2 vUv;',
        'varying vec3 vWorldPos;',
        'void main() {',
        '  vUv = uv;',
        '  vec3 p = position;',
        '  float fallFrac = 1.0 - uv.y;',
        '  float ripple = sin(uv.y * 15.0 + uTime * 7.8 + uv.x * 8.0) * 0.12 * fallFrac;',
        '  float billow = cos(uv.y * 8.0 + uTime * 4.5 - uv.x * 6.0) * 0.08 * fallFrac;',
        '  p.z += ripple + billow;',
        '  vec4 wp = modelMatrix * vec4(p, 1.0);',
        '  vWorldPos = wp.xyz;',
        '  gl_Position = projectionMatrix * viewMatrix * wp;',
        '}'
      ].join('\n'),
      fragmentShader: [
        'uniform float uTime;',
        'uniform vec3 uWaterDeep;',
        'uniform vec3 uFoamColor;',
        'uniform vec3 uSunTint;',
        'uniform float uOpacity;',
        'uniform float uSpeed;',
        'varying vec2 vUv;',
        'varying vec3 vWorldPos;',
        '',
        'float h21(vec2 p) {',
        '  p = fract(p * vec2(123.34, 456.21));',
        '  p += dot(p, p + 45.32);',
        '  return fract(p.x * p.y);',
        '}',
        '',
        'float vnoise(vec2 p) {',
        '  vec2 i = floor(p);',
        '  vec2 f = fract(p);',
        '  f = f * f * (3.0 - 2.0 * f);',
        '  float a = h21(i);',
        '  float b = h21(i + vec2(1.0, 0.0));',
        '  float c = h21(i + vec2(0.0, 1.0));',
        '  float d = h21(i + vec2(1.0, 1.0));',
        '  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);',
        '}',
        '',
        'void main() {',
        '  float warp = (vnoise(vec2(vUv.x * 5.0, vUv.y * 3.5 + uTime * uSpeed * 1.4)) - 0.5) * 0.14;',
        '  float ux = vUv.x + warp;',
        '  float flow1 = vnoise(vec2(ux * 9.5, vUv.y * 4.2 + uTime * uSpeed * 2.1));',
        '  float flow2 = vnoise(vec2(ux * 18.0 + 3.7, vUv.y * 8.5 + uTime * uSpeed * 3.5));',
        '  float billow = vnoise(vec2(ux * 6.5 - 1.4, vUv.y * 5.5 + uTime * uSpeed * 2.7));',
        '  float foamField = clamp(flow1 * 0.42 + flow2 * 0.34 + billow * 0.38, 0.0, 1.0);',
        '',
        '  float topRagged = (flow1 - 0.5) * 0.10;',
        '  float topLip = smoothstep(0.80, 0.98, vUv.y + topRagged);',
        '  float plungeZone = 1.0 - smoothstep(0.0, 0.25, vUv.y);',
        '  float foamMask = clamp(smoothstep(0.38, 0.78, foamField) + topLip * 0.55 + plungeZone * 0.65, 0.0, 1.0);',
        '',
        '  float glintRaw = clamp(billow * flow2 * 1.45 - 0.56, 0.0, 1.0);',
        '  float glint = glintRaw * glintRaw * glintRaw * 2.1;',
        '',
        '  vec3 col = mix(uWaterDeep, uFoamColor, foamMask);',
        '  col += uSunTint * (glint * 0.50 + foamMask * 0.12);',
        '',
        '  float edgeX = smoothstep(0.0, 0.19, vUv.x + warp * 0.45) * (1.0 - smoothstep(0.81, 1.0, vUv.x + warp * 0.45));',
        '  float edgeY = smoothstep(0.0, 0.06, vUv.y) * (1.0 - smoothstep(0.88, 1.0, vUv.y + topRagged));',
        '  float curtainMask = clamp(edgeX * edgeY * (0.50 + foamMask * 0.56), 0.0, 1.0);',
        '  float alpha = clamp(curtainMask * uOpacity, 0.0, 0.95);',
        '  if (alpha < 0.025) discard;',
        '  gl_FragColor = vec4(clamp(col, 0.0, 1.32), alpha);',
        '}'
      ].join('\n'),
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    customMats.push(mat);
    return mat;
  }

  /* --------------------------------------------------------------------------
   * 2. 100% OPAQUE FLOWING MOUNTAIN RIVER SHADER (ZERO pow(0, y)!)
   * -------------------------------------------------------------------------- */
  function createOpaqueRiverMaterial(THREE, customMats) {
    var mat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0.0 },
        uDeepColor: { value: new THREE.Color(0x0b4852) },
        uShallowColor: { value: new THREE.Color(0x227f80) },
        uSkyReflect: { value: new THREE.Color(0x8bc2dc) },
        uSunReflect: { value: new THREE.Color(0xffe0a4) },
        uFoamColor: { value: new THREE.Color(0xf2f7fa) }
      },
      vertexShader: [
        'varying vec2 vUv;',
        'varying vec3 vWorldPos;',
        'void main() {',
        '  vUv = uv;',
        '  vec4 wp = modelMatrix * vec4(position, 1.0);',
        '  vWorldPos = wp.xyz;',
        '  gl_Position = projectionMatrix * viewMatrix * wp;',
        '}'
      ].join('\n'),
      fragmentShader: [
        'uniform float uTime;',
        'uniform vec3 uDeepColor;',
        'uniform vec3 uShallowColor;',
        'uniform vec3 uSkyReflect;',
        'uniform vec3 uSunReflect;',
        'uniform vec3 uFoamColor;',
        'varying vec2 vUv;',
        'varying vec3 vWorldPos;',
        '',
        'float h21(vec2 p) {',
        '  p = fract(p * vec2(127.1, 311.7));',
        '  p += dot(p, p + 34.5);',
        '  return fract(p.x * p.y);',
        '}',
        '',
        'float vnoise(vec2 p) {',
        '  vec2 i = floor(p);',
        '  vec2 f = fract(p);',
        '  f = f * f * (3.0 - 2.0 * f);',
        '  return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x),',
        '             mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y);',
        '}',
        '',
        'vec3 safeNorm(vec3 v) {',
        '  float l = length(v);',
        '  return l > 0.0001 ? (v / l) : vec3(0.0, 1.0, 0.0);',
        '}',
        '',
        'void main() {',
        '  float flowDist = vUv.y * 11.0;',
        '  float bankDist = abs(vUv.x - 0.5) * 2.0;',
        '  float centerSpeed = 1.48 - bankDist * 0.45;',
        '  float n1 = vnoise(vec2(vUv.x * 6.5, flowDist * 1.4 - uTime * centerSpeed * 1.9));',
        '  float n2 = vnoise(vec2(vUv.x * 13.0 + n1 * 0.9, flowDist * 2.8 - uTime * centerSpeed * 2.8));',
        '  float waveX = sin(vUv.x * 18.0 + flowDist * 2.6 - uTime * 3.8) * 0.045;',
        '  float waveZ = (n1 - 0.5) * 0.14 + (n2 - 0.5) * 0.09;',
        '',
        '  vec3 N = safeNorm(vec3(waveX + (n2 - 0.5) * 0.10, 1.0, waveZ));',
        '  vec3 V = safeNorm(cameraPosition - vWorldPos);',
        '  float ndv = clamp(dot(N, V), 0.0, 1.0);',
        '  float invNdv = 1.0 - ndv;',
        '  float inv2 = invNdv * invNdv;',
        '  float fresnel = clamp(0.05 + 0.95 * inv2 * inv2 * invNdv, 0.0, 0.90);',
        '',
        '  float shallowMask = smoothstep(0.32, 0.92, bankDist);',
        '  vec3 waterBody = mix(uDeepColor, uShallowColor, shallowMask * 0.78);',
        '',
        '  vec3 sunDir = safeNorm(vec3(-0.22, 0.54, -0.80));',
        '  vec3 H = safeNorm(sunDir + V);',
        '  float ndh = clamp(dot(N, H), 0.0, 1.0);',
        '  float s2 = ndh * ndh;',
        '  float s4 = s2 * s2;',
        '  float s16 = s4 * s4 * s4 * s4;',
        '  float spec = s16 * s16 * 0.95;',
        '',
        '  vec3 col = mix(waterBody, uSkyReflect, fresnel * 0.64);',
        '  col += uSunReflect * (spec + fresnel * 0.14);',
        '',
        '  float plungeChurn = (1.0 - smoothstep(0.0, 0.16, vUv.y)) * (0.55 + 0.45 * n2);',
        '  float cliffAccelerate = smoothstep(0.84, 1.0, vUv.y) * (0.48 + 0.52 * n2);',
        '  float bankFroth = smoothstep(0.72, 0.98, bankDist) * smoothstep(0.36, 0.74, n1 * 0.6 + n2 * 0.4);',
        '  float rapidStreaks = smoothstep(0.64, 0.88, n1 * 0.45 + n2 * 0.65) * 0.52;',
        '  float foam = clamp(plungeChurn * 0.80 + cliffAccelerate * 0.75 + bankFroth * 0.68 + rapidStreaks, 0.0, 0.90);',
        '',
        '  col = mix(col, uFoamColor, foam);',
        '  gl_FragColor = vec4(clamp(col, 0.0, 1.32), 1.0);',
        '}'
      ].join('\n'),
      transparent: false,
      depthWrite: true,
      side: THREE.FrontSide
    });
    customMats.push(mat);
    return mat;
  }

  /* --------------------------------------------------------------------------
   * 3. 100% OPAQUE SHILA-KUND UPPER PLUNGE POOL SHADER (ZERO pow(0, y)!)
   * -------------------------------------------------------------------------- */
  function createOpaquePoolMaterial(THREE, plungeLocalUV, customMats) {
    var mat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0.0 },
        uDeepColor: { value: new THREE.Color(0x0b434c) },
        uShallowColor: { value: new THREE.Color(0x1f7679) },
        uSkyReflect: { value: new THREE.Color(0x8bc2dc) },
        uSunReflect: { value: new THREE.Color(0xffe0a4) },
        uFoamColor: { value: new THREE.Color(0xf2f7fa) },
        uPlungeUV: { value: new THREE.Vector2(plungeLocalUV.x, plungeLocalUV.y) }
      },
      vertexShader: [
        'varying vec2 vUv;',
        'varying vec3 vWorldPos;',
        'void main() {',
        '  vUv = uv;',
        '  vec4 wp = modelMatrix * vec4(position, 1.0);',
        '  vWorldPos = wp.xyz;',
        '  gl_Position = projectionMatrix * viewMatrix * wp;',
        '}'
      ].join('\n'),
      fragmentShader: [
        'uniform float uTime;',
        'uniform vec3 uDeepColor;',
        'uniform vec3 uShallowColor;',
        'uniform vec3 uSkyReflect;',
        'uniform vec3 uSunReflect;',
        'uniform vec3 uFoamColor;',
        'uniform vec2 uPlungeUV;',
        'varying vec2 vUv;',
        'varying vec3 vWorldPos;',
        '',
        'vec3 safeNorm(vec3 v) {',
        '  float l = length(v);',
        '  return l > 0.0001 ? (v / l) : vec3(0.0, 1.0, 0.0);',
        '}',
        '',
        'void main() {',
        '  vec2 centered = (vUv - 0.5) * 2.0;',
        '  float rad = length(centered);',
        '  float dPlunge = length(vUv - uPlungeUV);',
        '',
        '  float ringWave = sin(dPlunge * 34.0 - uTime * 5.2) * exp(-dPlunge * 2.6);',
        '  float windWaveA = sin(vWorldPos.x * 2.4 + vWorldPos.z * 1.9 + uTime * 2.1);',
        '  float windWaveB = cos(vWorldPos.x * 3.7 - vWorldPos.z * 2.8 - uTime * 2.6);',
        '  float microRip = (windWaveA * 0.5 + windWaveB * 0.5) * 0.035 + ringWave * 0.065;',
        '',
        '  vec3 N = safeNorm(vec3(microRip * 1.6, 1.0, (windWaveB * 0.04 + ringWave * 0.06)));',
        '  vec3 V = safeNorm(cameraPosition - vWorldPos);',
        '  float ndv = clamp(dot(N, V), 0.0, 1.0);',
        '  float invNdv = 1.0 - ndv;',
        '  float inv2 = invNdv * invNdv;',
        '  float fresnel = clamp(0.04 + 0.96 * inv2 * inv2 * invNdv, 0.0, 0.90);',
        '',
        '  float edgeShallow = smoothstep(0.42, 0.95, rad);',
        '  vec3 waterBody = mix(uDeepColor, uShallowColor, edgeShallow * 0.74);',
        '',
        '  vec3 sunDir = safeNorm(vec3(-0.22, 0.54, -0.80));',
        '  vec3 H = safeNorm(sunDir + V);',
        '  float ndh = clamp(dot(N, H), 0.0, 1.0);',
        '  float s2 = ndh * ndh;',
        '  float s4 = s2 * s2;',
        '  float s16 = s4 * s4 * s4 * s4;',
        '  float spec = s16 * s16 * 0.92;',
        '',
        '  vec3 col = mix(waterBody, uSkyReflect, fresnel * 0.65);',
        '  col += uSunReflect * (spec + fresnel * 0.14);',
        '',
        '  float plungeFoam = clamp((1.0 - smoothstep(0.05, 0.36, dPlunge)) * (0.68 + 0.32 * sin(dPlunge * 28.0 - uTime * 6.0)), 0.0, 1.0);',
        '  float rimFoam = smoothstep(0.84, 0.99, rad) * (0.45 + 0.35 * windWaveA);',
        '  float totalFoam = clamp(plungeFoam * 0.85 + rimFoam * 0.42, 0.0, 0.92);',
        '  col = mix(col, uFoamColor, totalFoam);',
        '',
        '  gl_FragColor = vec4(clamp(col, 0.0, 1.32), 1.0);',
        '}'
      ].join('\n'),
      transparent: false,
      depthWrite: true,
      side: THREE.FrontSide
    });
    customMats.push(mat);
    return mat;
  }

  /* --------------------------------------------------------------------------
   * 4. GEOMETRY BUILDERS: PARABOLIC WATERFALL + CURVED FLOWING MOUNTAIN RIVER
   * -------------------------------------------------------------------------- */
  function buildWaterfallRibbonGeo(THREE, spec, forwardOffset, bulgeScale) {
    var segX = 12, segY = 24;
    var geo = new THREE.PlaneGeometry(1.0, 1.0, segX, segY);
    var pos = geo.attributes.position;

    var top = new THREE.Vector3(spec.top.x, spec.top.y, spec.top.z);
    var bot = new THREE.Vector3(spec.bottom.x, spec.bottom.y, spec.bottom.z);

    var dirHoriz = new THREE.Vector3(bot.x - top.x, 0, bot.z - top.z);
    if (dirHoriz.lengthSq() < 0.001) dirHoriz.set(0, 0, 1);
    dirHoriz.normalize();
    var rightVec = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), dirHoriz).normalize();

    var dropH = Math.abs(top.y - bot.y);
    var arcBulge = Math.min(2.5, dropH * 0.11) * (bulgeScale || 1.0);

    for (var i = 0; i < pos.count; i++) {
      var u = pos.getX(i) + 0.5;
      var v = pos.getY(i) + 0.5;
      var fallT = 1.0 - v;

      var horizEase = Math.sin(fallT * Math.PI * 0.5);
      var cx = top.x + (bot.x - top.x) * horizEase;
      var cz = top.z + (bot.z - top.z) * horizEase;
      var cy = top.y + (bot.y - top.y) * Math.pow(fallT, 1.26);

      var outArc = Math.sin(fallT * Math.PI) * arcBulge + (forwardOffset || 0);
      var crossCurve = Math.cos((u - 0.5) * Math.PI) * 0.38;
      var wHere = spec.widthTop + (spec.widthBottom - spec.widthTop) * Math.pow(fallT, 0.85);
      var sideOff = (u - 0.5) * wHere;

      pos.setXYZ(
        i,
        cx + rightVec.x * sideOff + dirHoriz.x * (outArc + crossCurve),
        cy,
        cz + rightVec.z * sideOff + dirHoriz.z * (outArc + crossCurve)
      );
    }

    geo.computeVertexNormals();
    return geo;
  }

  function buildFlowingRiverGeometry(THREE, ctrlPoints) {
    var pts3 = [], widths = [];
    for (var i = 0; i < ctrlPoints.length; i++) {
      pts3.push(new THREE.Vector3(ctrlPoints[i].x, ctrlPoints[i].y, ctrlPoints[i].z));
      widths.push(ctrlPoints[i].w || 4.0);
    }

    var curve = new THREE.CatmullRomCurve3(pts3);
    var lenSegs = 40, widSegs = 8;
    var positions = [], uvs = [], indices = [];
    var up = new THREE.Vector3(0, 1, 0);

    for (var r = 0; r <= lenSegs; r++) {
      var t = r / lenSegs;
      var center = curve.getPoint(t);
      var tangent = curve.getTangent(t).normalize();
      var side = new THREE.Vector3().crossVectors(up, tangent).normalize();

      var wFloat = t * (widths.length - 1);
      var wIdx = Math.min(widths.length - 2, Math.floor(wFloat));
      var wFrac = wFloat - wIdx;
      var wHere = widths[wIdx] + (widths[wIdx + 1] - widths[wIdx]) * wFrac;

      for (var c = 0; c <= widSegs; c++) {
        var u = c / widSegs;
        var offset = (u - 0.5) * wHere;
        var edgeTuck = (u === 0 || u === 1) ? -0.10 : 0.0;
        positions.push(center.x + side.x * offset, center.y + edgeTuck, center.z + side.z * offset);
        uvs.push(u, t);
      }
    }

    var stride = widSegs + 1;
    for (var row = 0; row < lenSegs; row++) {
      for (var col = 0; col < widSegs; col++) {
        var a = row * stride + col, b = a + 1;
        var cIdx = (row + 1) * stride + col, d = cIdx + 1;
        indices.push(a, cIdx, b, b, cIdx, d);
      }
    }

    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }

  /* --------------------------------------------------------------------------
   * 5. WATER SYSTEM: 4 WATERFALLS + 2 SHILA-KUND POOLS + 2 FLOWING SIDE RIVERS!
   * -------------------------------------------------------------------------- */
  function buildWaterSystem(THREE, texKit, anchors, geos, customMats, animRefs) {
    var group = new THREE.Group();
    group.name = 'Sumeru_Waterfalls_Pools_And_Side_Rivers';

    var wfCoreMat = createWaterfallMaterial(THREE, false, customMats);
    var wfVeilMat = createWaterfallMaterial(THREE, true, customMats);
    animRefs.wfMats.push(wfCoreMat, wfVeilMat);

    var plungeFoamMat = new THREE.MeshBasicMaterial({
      map: texKit.tex.foamNoiseTex,
      color: new THREE.Color(0xf4f8fc),
      transparent: true,
      opacity: 0.78,
      depthWrite: false
    });
    customMats.push(plungeFoamMat);

    var spoutFoamGeo = new THREE.CircleGeometry(1.85, 22);
    geos.push(spoutFoamGeo);

    // A. 4 Parabolic Waterfalls (Roaring 20m Upper Falls + Front Cliff Valley Overflows!)
    ['leftUpper', 'rightUpper', 'leftOverflow', 'rightOverflow'].forEach(function (key, idx) {
      var spec = anchors.waterfalls[key];
      if (!spec) return;

      var coreGeo = buildWaterfallRibbonGeo(THREE, spec, 0.0, 1.0);
      geos.push(coreGeo);
      var coreMesh = new THREE.Mesh(coreGeo, wfCoreMat);
      coreMesh.renderOrder = 2;
      group.add(coreMesh);

      if (idx < 2) {
        var veilGeo = buildWaterfallRibbonGeo(THREE, spec, 0.40, 1.18);
        geos.push(veilGeo);
        var veilMesh = new THREE.Mesh(veilGeo, wfVeilMat);
        veilMesh.renderOrder = 3;
        group.add(veilMesh);

        // Frothy whitewater spout cushion tucked inside mossy V-cleft rocks
        var spout = new THREE.Mesh(spoutFoamGeo, plungeFoamMat);
        spout.position.set(spec.top.x, spec.top.y - 0.16, spec.top.z + 0.62);
        spout.rotation.x = -0.35;
        spout.scale.set(1.28, 0.75, 1.0);
        spout.renderOrder = 4;
        group.add(spout);
        animRefs.foamRings.push({
          mesh: spout,
          baseScale: 1.08,
          phase: idx * 2.5,
          speed: idx === 0 ? 0.45 : -0.45,
          flatSpout: true
        });
      }
    });

    // B. Twin 100% OPAQUE Shila-Kund Upper Plunge Pools
    var poolDiscGeo = new THREE.CircleGeometry(1.0, 40);
    poolDiscGeo.rotateX(-Math.PI * 0.5);
    geos.push(poolDiscGeo);

    var foamDiscGeo = new THREE.CircleGeometry(2.60, 26);
    foamDiscGeo.rotateX(-Math.PI * 0.5);
    geos.push(foamDiscGeo);

    [
      { key: 'leftPool', plungeUV: { x: 0.40, y: 0.78 }, impact: anchors.waterfalls.leftUpper.bottom },
      { key: 'rightPool', plungeUV: { x: 0.60, y: 0.78 }, impact: anchors.waterfalls.rightUpper.bottom }
    ].forEach(function (pd, pIdx) {
      var p = anchors.pools[pd.key];
      if (!p) return;

      var poolMat = createOpaquePoolMaterial(THREE, pd.plungeUV, customMats);
      animRefs.poolMats.push(poolMat);

      var poolMesh = new THREE.Mesh(poolDiscGeo, poolMat);
      poolMesh.position.set(p.x, p.y, p.z);
      poolMesh.scale.set(p.rx, 1.0, p.rz);
      poolMesh.receiveShadow = true;
      group.add(poolMesh);

      for (var f = 0; f < 2; f++) {
        var fm = new THREE.Mesh(foamDiscGeo, plungeFoamMat);
        fm.position.set(pd.impact.x, p.y + 0.03 + f * 0.012, pd.impact.z + 0.40);
        fm.rotation.y = f * 1.6;
        fm.renderOrder = 4;
        group.add(fm);
        animRefs.foamRings.push({
          mesh: fm,
          baseScale: 0.92 + f * 0.40,
          phase: pIdx * 2.1 + f * 1.5,
          speed: f === 0 ? 0.55 : -0.42,
          flatSpout: false
        });
      }
    });

    // C. 100% OPAQUE FLOWING SIDE MOUNTAIN RIVERS (Waterfall -> Forward Beside Courtyard!)
    var riverMat = createOpaqueRiverMaterial(THREE, customMats);
    animRefs.riverMats.push(riverMat);

    var streamPaths = anchors.streamPaths || {};
    ['leftStream', 'rightStream'].forEach(function (sKey, sIdx) {
      var pts = streamPaths[sKey];
      if (!pts || pts.length < 2) return;
      var riverGeo = buildFlowingRiverGeometry(THREE, pts);
      geos.push(riverGeo);
      var riverMesh = new THREE.Mesh(riverGeo, riverMat);
      riverMesh.receiveShadow = true;
      group.add(riverMesh);

      var lipPt = pts[pts.length - 1];
      var lipFoam = new THREE.Mesh(foamDiscGeo, plungeFoamMat);
      lipFoam.position.set(lipPt.x, lipPt.y + 0.03, lipPt.z - 0.15);
      lipFoam.scale.set(0.75, 1.0, 0.45);
      lipFoam.renderOrder = 4;
      group.add(lipFoam);
      animRefs.foamRings.push({
        mesh: lipFoam,
        baseScale: 0.65,
        phase: 4.2 + sIdx * 1.9,
        speed: sIdx === 0 ? 0.35 : -0.35,
        flatSpout: false
      });
    });

    // D. 18 FLOATING PINK-GOLD SACRED ALPINE LOTUSES ALONG BOTH FLOWING SIDE RIVERS!
    var padGeo = new THREE.CircleGeometry(0.42, 16, 0.18, Math.PI * 1.88);
    padGeo.rotateX(-Math.PI * 0.5);
    geos.push(padGeo);

    var padMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(0x285c2a),
      roughness: 0.74,
      metalness: 0.0,
      envMapIntensity: 0.22
    });
    customMats.push(padMat);

    var petalGeo = new THREE.ConeGeometry(0.11, 0.28, 5);
    petalGeo.translate(0, 0.14, 0);
    geos.push(petalGeo);

    var stamenGeo = new THREE.SphereGeometry(0.075, 10, 8);
    geos.push(stamenGeo);

    var prng = M.mulberry32(9203);

    // Exact v3.0 flowing stream coordinates so every lotus sits authentically on sparkling water!
    var lotusSpots = [
      // Left side river eddies (from bend down alongside courtyard!)
      { x: -14.2, y: -0.61, z: -9.8, bloom: true },
      { x: -13.0, y: -0.63, z: -8.2, bloom: true },
      { x: -11.4, y: -0.65, z: -6.2, bloom: false },
      { x: -10.8, y: -0.67, z: -3.6, bloom: true },
      { x: -9.6,  y: -0.69, z: -1.8, bloom: true },
      { x: -10.6, y: -0.70, z: -0.4, bloom: false },
      { x: -9.5,  y: -0.72, z:  1.4, bloom: true },
      { x: -10.4, y: -0.74, z:  2.6, bloom: true },
      { x: -11.0, y: -0.75, z:  3.8, bloom: false },
      // Right side river eddies
      { x: 14.6,  y: -0.61, z: -9.6, bloom: true },
      { x: 13.3,  y: -0.63, z: -8.0, bloom: true },
      { x: 11.8,  y: -0.65, z: -6.0, bloom: false },
      { x: 11.0,  y: -0.67, z: -3.4, bloom: true },
      { x: 9.8,   y: -0.69, z: -1.6, bloom: true },
      { x: 10.9,  y: -0.70, z: -0.2, bloom: false },
      { x: 9.8,   y: -0.72, z:  1.6, bloom: true },
      { x: 10.7,  y: -0.74, z:  2.8, bloom: true },
      { x: 11.2,  y: -0.75, z:  4.0, bloom: false }
    ];

    lotusSpots.forEach(function (ls) {
      var lg = new THREE.Group();
      lg.position.set(ls.x, ls.y + 0.03, ls.z);
      var sc = 0.80 + prng() * 0.44;

      var pad = new THREE.Mesh(padGeo, padMat);
      pad.rotation.y = prng() * Math.PI * 2;
      pad.scale.setScalar(sc);
      lg.add(pad);

      if (ls.bloom) {
        var flower = new THREE.Group();
        flower.position.y = 0.02;
        for (var pt = 0; pt < 8; pt++) {
          var pMesh = new THREE.Mesh(petalGeo, texKit.mats.lotusPetalMat);
          pMesh.rotation.y = (pt / 8) * Math.PI * 2;
          pMesh.rotation.z = pt % 2 === 0 ? 0.82 : 0.48;
          pMesh.scale.setScalar(sc * 0.90);
          flower.add(pMesh);
        }
        var core = new THREE.Mesh(stamenGeo, texKit.mats.royalGoldMat);
        core.position.y = 0.08 * sc;
        core.scale.setScalar(sc);
        flower.add(core);
        lg.add(flower);
      }

      group.add(lg);
      animRefs.lotuses.push({
        group: lg,
        baseY: ls.y + 0.03,
        phase: prng() * Math.PI * 2
      });
    });

    return group;
  }

  /* --------------------------------------------------------------------------
   * 6. ULTRA-LUSH 10-TIER HIMALAYAN DEODARS, GOLDEN CHAMPA & CLIFFSIDE VINES!
   * -------------------------------------------------------------------------- */
  function buildMountainTree(THREE, mats, spot, shared, geos, animRefs) {
    var treeGroup = new THREE.Group();
    treeGroup.position.set(spot.x, spot.y, spot.z);
    var prng = M.mulberry32(spot.seed || 8101);
    var s = spot.scale || 1.0;

    var isDeodar = spot.type === 'deodar';
    var trunkH = (isDeodar ? 6.8 : 4.3) * s;
    var baseRad = (isDeodar ? 0.34 : 0.32) * s;

    var trunkGeo = new THREE.CylinderGeometry(baseRad * 0.22, baseRad * 1.24, trunkH + 0.72, 9, 8);
    var tPos = trunkGeo.attributes.position;
    var leanX = (prng() - 0.5) * 0.65 * s;
    var leanZ = (prng() - 0.5) * 0.65 * s;
    for (var i = 0; i < tPos.count; i++) {
      var x = tPos.getX(i), y = tPos.getY(i), z = tPos.getZ(i);
      var hF = (y + (trunkH + 0.72) * 0.5) / (trunkH + 0.72);
      var bend = hF * hF;
      var gnarl = Math.sin(hF * Math.PI * 2.2 + spot.seed) * 0.12 * s * hF;
      var rootFlare = hF < 0.16 ? 1.0 + (0.16 - hF) * 2.1 : 1.0;
      tPos.setXYZ(i, x * rootFlare + leanX * bend + gnarl, y, z * rootFlare + leanZ * bend - gnarl * 0.6);
    }
    trunkGeo.computeVertexNormals();
    geos.push(trunkGeo);

    var trunk = new THREE.Mesh(trunkGeo, mats.mountainBarkMat);
    trunk.position.y = (trunkH - 0.72) * 0.5;
    trunk.castShadow = true; trunk.receiveShadow = true;
    treeGroup.add(trunk);

    var canopy = new THREE.Group();
    canopy.position.set(leanX * 0.45, trunkH * 0.24, leanZ * 0.45);
    treeGroup.add(canopy);

    if (isDeodar) {
      var tiers = 10;
      for (var t = 0; t < tiers; t++) {
        var frac = t / (tiers - 1);
        var tierY = frac * (trunkH * 0.80);
        var tierRad = (2.85 * Math.pow(1.0 - frac * 0.80, 0.82)) * s;
        var boughsInTier = Math.max(5, 8 - Math.floor(frac * 3));

        for (var b = 0; b < boughsInTier; b++) {
          var ang = (b / boughsInTier) * Math.PI * 2 + t * 0.78 + (prng() - 0.5) * 0.30;
          var boughSize = tierRad * (0.98 + prng() * 0.28);

          var card = new THREE.Mesh(shared.foliageCardGeo, mats.deodarFoliageMat);
          card.scale.set(boughSize * 1.24, boughSize * 0.96, 1.0);
          card.position.set(
            Math.cos(ang) * tierRad * 0.34,
            tierY + (prng() - 0.5) * 0.22 * s,
            Math.sin(ang) * tierRad * 0.34
          );
          card.rotation.order = 'YXZ';
          card.rotation.y = -ang + Math.PI * 0.5;
          card.rotation.x = 0.86 + frac * 0.22 + (prng() - 0.5) * 0.18;
          card.castShadow = true; card.receiveShadow = true;
          canopy.add(card);
        }

        if (t < tiers - 1) {
          var filler = new THREE.Mesh(shared.foliageCardGeo, mats.deodarFoliageMat);
          var fS = tierRad * 1.12;
          filler.scale.set(fS, fS * 0.82, 1.0);
          filler.position.set(0, tierY + 0.28 * s, 0);
          filler.rotation.y = t * 1.15;
          filler.rotation.x = 0.32;
          filler.castShadow = true;
          canopy.add(filler);
        }
      }

      for (var c = 0; c < 4; c++) {
        var apex = new THREE.Mesh(shared.foliageCardGeo, mats.deodarFoliageMat);
        apex.scale.set(1.15 * s, 1.65 * s, 1.0);
        apex.position.set(leanX * 0.25, trunkH * 0.80, leanZ * 0.25);
        apex.rotation.y = (c / 4) * Math.PI;
        apex.rotation.x = 0.16;
        canopy.add(apex);
      }
    } else {
      var limbs = 4;
      for (var l = 0; l < limbs; l++) {
        var lang = (l / limbs) * Math.PI * 2 + prng() * 0.5;
        var limbLen = (1.6 + prng() * 0.7) * s;

        var br = new THREE.Mesh(shared.branchCylGeo, mats.mountainBarkMat);
        br.scale.set(baseRad * 0.42, limbLen, baseRad * 0.42);
        br.position.set(
          Math.cos(lang) * limbLen * 0.38,
          trunkH * 0.46 + limbLen * 0.26,
          Math.sin(lang) * limbLen * 0.38
        );
        br.rotation.order = 'YXZ';
        br.rotation.y = -lang;
        br.rotation.z = -0.68 - prng() * 0.22;
        br.castShadow = true;
        canopy.add(br);

        var tipX = Math.cos(lang) * limbLen * 0.78;
        var tipY = trunkH * 0.54 + limbLen * 0.55;
        var tipZ = Math.sin(lang) * limbLen * 0.78;

        for (var p = 0; p < 4; p++) {
          var cl = new THREE.Mesh(shared.foliageCardGeo, mats.champaFoliageMat);
          var cSize = (1.95 + prng() * 0.75) * s;
          cl.scale.set(cSize, cSize * 0.88, 1.0);
          cl.position.set(
            tipX + (prng() - 0.5) * 0.75 * s,
            tipY + (prng() - 0.5) * 0.55 * s,
            tipZ + (prng() - 0.5) * 0.75 * s
          );
          cl.rotation.set((prng() - 0.5) * 0.95 + 0.45, prng() * Math.PI * 2, (prng() - 0.5) * 0.45);
          cl.castShadow = true; cl.receiveShadow = true;
          canopy.add(cl);
        }
      }

      for (var top = 0; top < 4; top++) {
        var crown = new THREE.Mesh(shared.foliageCardGeo, mats.champaFoliageMat);
        var crS = (2.22 + prng() * 0.55) * s;
        crown.scale.set(crS, crS * 0.88, 1.0);
        crown.position.set(
          (prng() - 0.5) * 0.65 * s,
          trunkH * 0.82 + (prng() - 0.5) * 0.45 * s,
          (prng() - 0.5) * 0.65 * s
        );
        crown.rotation.set(0.55 + (prng() - 0.5) * 0.5, (top / 4) * Math.PI, 0);
        crown.castShadow = true;
        canopy.add(crown);
      }
    }

    animRefs.treeCanopies.push({
      canopy: canopy,
      phase: (spot.seed % 100) * 0.13,
      swayAmp: isDeodar ? 0.016 : 0.025
    });

    return treeGroup;
  }

  /* NEW v3.0: Cascading Blooming Himalayan Flower Vines draping over Waterfall Gorges & Cliffs! */
  function buildCliffsideFloweringVines(THREE, mats, shared) {
    var group = new THREE.Group();
    group.name = 'Sumeru_Cliffside_Flowering_Vines';

    var vineSpecs = [
      // Left Waterfall V-Cleft overhanging bloom vines
      { x: -24.0, y: 16.5, z: -18.2, w: 3.4, h: 4.6, ry: 0.32 },
      { x: -20.2, y: 15.8, z: -19.2, w: 3.0, h: 4.2, ry: -0.18 },
      // Right Waterfall V-Cleft overhanging bloom vines
      { x:  24.6, y: 17.2, z: -18.6, w: 3.5, h: 4.8, ry: -0.32 },
      { x:  20.8, y: 16.4, z: -19.6, w: 3.1, h: 4.4, ry: 0.18 },
      // Foreground mossy riverbank cliff rim flower drapes
      { x: -14.8, y: -0.8, z: 3.8,   w: 2.8, h: 3.0, ry: 0.52 },
      { x:  15.0, y: -0.8, z: 4.0,   w: 2.8, h: 3.0, ry: -0.52 }
    ];

    vineSpecs.forEach(function (vs) {
      var m = new THREE.Mesh(shared.foliageCardGeo, mats.floweringVineMat);
      m.position.set(vs.x, vs.y, vs.z);
      m.scale.set(vs.w, vs.h, 1.0);
      m.rotation.y = vs.ry;
      group.add(m);
    });

    return group;
  }

  /* --------------------------------------------------------------------------
   * 7. INSTANCED ALPINE GRASS & VIBRANT HIMALAYAN WILDFLOWER MEADOWS (2 Draws!)
   * -------------------------------------------------------------------------- */
  function buildStarTuftGeometry(THREE, width, height) {
    var positions = [], normals = [], uvs = [], indices = [], hw = width * 0.5;
    for (var p = 0; p < 3; p++) {
      var ang = (p / 3) * Math.PI, ca = Math.cos(ang), sa = Math.sin(ang), baseIdx = p * 4;
      positions.push(-hw * ca, 0, -hw * sa, hw * ca, 0, hw * sa, hw * ca, height, hw * sa, -hw * ca, height, -hw * sa);
      for (var k = 0; k < 4; k++) normals.push(0, 1, 0);
      uvs.push(0, 0, 1, 0, 1, 1, 0, 1);
      indices.push(baseIdx, baseIdx + 1, baseIdx + 2, baseIdx, baseIdx + 2, baseIdx + 3);
    }
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    return geo;
  }

  function buildAlpineGrassAndWildflowers(THREE, mats, geos) {
    var group = new THREE.Group();
    group.name = 'Sumeru_Royal_Flower_Meadows';
    var prng = M.mulberry32(9511);

    // Curated v3.0 mossy riverbank garden knolls & cliff flower shelves (ZERO overlap with rivers or stage!)
    var grassZones = [
      // Lush outer left & right riverbank flower gardens
      { cx: -16.6, cy: -0.14, cz: -2.4,  rx: 2.4, rz: 4.5, count: 52 },
      { cx:  16.8, cy: -0.12, cz: -2.2,  rx: 2.4, rz: 4.5, count: 52 },
      { cx: -15.4, cy: -0.32, cz:  3.6,  rx: 2.1, rz: 2.6, count: 32 },
      { cx:  15.6, cy: -0.30, cz:  3.8,  rx: 2.1, rz: 2.6, count: 32 },
      // Mid-gorge mossy terraces overlooking the wide Shila-Kund river bends
      { cx: -20.2, cy:  1.15, cz: -16.5, rx: 2.4, rz: 3.4, count: 34 },
      { cx:  20.6, cy:  1.18, cz: -16.8, rx: 2.4, rz: 3.4, count: 34 },
      // Delicate foreground mossy flower pockets flanking courtyard front boulders!
      { cx: -7.5,  cy: -0.12, cz:  4.2,  rx: 1.1, rz: 1.1, count: 16 },
      { cx:  7.7,  cy: -0.10, cz:  4.0,  rx: 1.1, rz: 1.1, count: 16 }
    ];

    var grassPoints = [];
    var flowerPoints = [];

    grassZones.forEach(function (z) {
      for (var i = 0; i < z.count; i++) {
        var ang = prng() * Math.PI * 2;
        var r = Math.sqrt(prng());
        var px = z.cx + Math.cos(ang) * z.rx * r;
        var pz = z.cz + Math.sin(ang) * z.rz * r;

        var distStage = Math.sqrt(px * px + pz * pz);
        if (distStage < 7.05) continue;

        var pt = {
          x: px,
          y: z.cy + (prng() - 0.5) * 0.20,
          z: pz,
          rotY: prng() * Math.PI * 2,
          scale: 0.76 + prng() * 0.72
        };

        // Rich 44% blooming saffron-marigold, rose-pink & ivory Himalayan wildflower ratio!
        if (prng() < 0.44) flowerPoints.push(pt);
        else grassPoints.push(pt);
      }
    });

    var dummy = new THREE.Object3D();

    var grassGeo = buildStarTuftGeometry(THREE, 0.58, 0.54);
    geos.push(grassGeo);
    var grassInst = new THREE.InstancedMesh(grassGeo, mats.alpineGrassMat, grassPoints.length);
    for (var g = 0; g < grassPoints.length; g++) {
      var gp = grassPoints[g];
      dummy.position.set(gp.x, gp.y, gp.z);
      dummy.rotation.set(0, gp.rotY, 0);
      dummy.scale.setScalar(gp.scale);
      dummy.updateMatrix();
      grassInst.setMatrixAt(g, dummy.matrix);
    }
    grassInst.instanceMatrix.needsUpdate = true;
    grassInst.receiveShadow = true;
    group.add(grassInst);

    var flowerGeo = buildStarTuftGeometry(THREE, 0.54, 0.50);
    geos.push(flowerGeo);
    var flowerInst = new THREE.InstancedMesh(flowerGeo, mats.wildflowerMat, flowerPoints.length);
    for (var f = 0; f < flowerPoints.length; f++) {
      var fp = flowerPoints[f];
      dummy.position.set(fp.x, fp.y, fp.z);
      dummy.rotation.set(0, fp.rotY, 0);
      dummy.scale.setScalar(fp.scale * 0.98);
      dummy.updateMatrix();
      flowerInst.setMatrixAt(f, dummy.matrix);
    }
    flowerInst.instanceMatrix.needsUpdate = true;
    flowerInst.receiveShadow = true;
    group.add(flowerInst);

    return group;
  }

  /* --------------------------------------------------------------------------
   * 8. VALLEY CLOUD SEA + CANYON MIST RIBBONS + HIGH-ORBIT GOLDEN EAGLES
   * -------------------------------------------------------------------------- */
  function buildValleyCloudsAndEagles(THREE, texKit, geos, customMats, animRefs) {
    var group = new THREE.Group();
    group.name = 'Sumeru_Valley_Clouds_And_Eagles';
    var prng = M.mulberry32(9733);

    var cloudGeo = new THREE.PlaneGeometry(1.0, 0.52);
    geos.push(cloudGeo);

    var cloudMat = new THREE.MeshBasicMaterial({
      map: texKit.tex.cloudBankTex,
      color: new THREE.Color(0xfff4e2),
      transparent: true,
      opacity: 0.56,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    customMats.push(cloudMat);
    animRefs.cloudMat = cloudMat;

    // A. Deep Valley Cloud Sea (28 cloud banks below y = -11m)
    for (var i = 0; i < 28; i++) {
      var ang = (i / 28) * Math.PI * 2 + (prng() - 0.5) * 0.35;
      var rad = 28.0 + prng() * 90.0;
      var cx = Math.cos(ang) * rad, cz = Math.sin(ang) * rad - 10.0;
      var cy = -10.5 - prng() * 9.5, cw = 28.0 + prng() * 34.0;

      var cm = new THREE.Mesh(cloudGeo, cloudMat);
      cm.position.set(cx, cy, cz);
      cm.scale.set(cw, cw * 0.85, 1.0);
      cm.rotation.x = -Math.PI * 0.45 + (prng() - 0.5) * 0.14;
      cm.rotation.z = prng() * Math.PI * 2;
      cm.renderOrder = 1;
      group.add(cm);

      animRefs.clouds.push({
        mesh: cm, baseX: cx, baseZ: cz,
        speed: 0.32 + prng() * 0.42, span: 14.0 + prng() * 12.0, phase: prng() * Math.PI * 2
      });
    }

    // B. 8 Visible Canyon-Cleft Golden Cloud Ribbons framing Left & Right Gorges
    [
      { x: -42, y: -4.2, z: -32, w: 36, ry: 0.22 },
      { x:  44, y: -3.8, z: -34, w: 38, ry: -0.24 },
      { x: -28, y: -6.2, z: -52, w: 40, ry: 0.12 },
      { x:  30, y: -5.8, z: -54, w: 42, ry: -0.14 },
      { x: -30, y: -5.2, z:  12, w: 32, ry: 0.35 },
      { x:  32, y: -5.0, z:  14, w: 32, ry: -0.35 },
      { x: -48, y:  6.0, z: -66, w: 46, ry: 0.18 },
      { x:  50, y:  7.0, z: -68, w: 48, ry: -0.18 }
    ].forEach(function (cc, ci) {
      var m = new THREE.Mesh(cloudGeo, cloudMat);
      m.position.set(cc.x, cc.y, cc.z);
      m.scale.set(cc.w, cc.w * 0.65, 1.0);
      m.rotation.y = cc.ry;
      m.renderOrder = 1;
      group.add(m);
      animRefs.clouds.push({
        mesh: m, baseX: cc.x, baseZ: cc.z,
        speed: 0.22 + (ci % 3) * 0.08, span: 8.5, phase: ci * 1.3
      });
    });

    // C. 5 Graceful Soaring Swept-Wing Himalayan Golden Eagles (Orbiting high above Palace Crown!)
    var eagleMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(0x4a301c), roughness: 0.84, metalness: 0.04
    });
    customMats.push(eagleMat);

    var bodyGeo = new THREE.ConeGeometry(0.11, 0.88, 6);
    bodyGeo.rotateX(Math.PI * 0.5);
    geos.push(bodyGeo);

    var tailShape = new THREE.Shape();
    tailShape.moveTo(0, 0); tailShape.lineTo(-0.22, -0.44);
    tailShape.lineTo(0, -0.34); tailShape.lineTo(0.22, -0.44); tailShape.closePath();
    var tailGeo = new THREE.ShapeGeometry(tailShape, 4);
    tailGeo.rotateX(-Math.PI * 0.5);
    geos.push(tailGeo);

    var wingShape = new THREE.Shape();
    wingShape.moveTo(0, 0.16);
    wingShape.quadraticCurveTo(0.68, 0.30, 1.48, 0.04);
    wingShape.lineTo(1.36, -0.14);
    wingShape.quadraticCurveTo(0.60, -0.26, 0, -0.18);
    wingShape.closePath();
    var wingGeo = new THREE.ShapeGeometry(wingShape, 8);
    wingGeo.rotateX(-Math.PI * 0.5);
    geos.push(wingGeo);

    [
      { cx: -26, cy: 29.0, cz: -46, rx: 20, rz: 12, spd:  0.15, phase: 0.5, sc: 1.25 },
      { cx:  28, cy: 31.5, cz: -50, rx: 24, rz: 14, spd: -0.13, phase: 2.1, sc: 1.32 },
      { cx: -10, cy: 35.0, cz: -58, rx: 26, rz: 15, spd:  0.12, phase: 3.9, sc: 1.38 },
      { cx:  32, cy: 26.5, cz: -32, rx: 15, rz: 10, spd:  0.18, phase: 4.8, sc: 1.15 },
      { cx: -34, cy: 28.0, cz: -36, rx: 16, rz: 11, spd: -0.16, phase: 2.7, sc: 1.20 }
    ].forEach(function (eo) {
      var eg = new THREE.Group();
      eg.scale.setScalar(eo.sc);
      eg.add(new THREE.Mesh(bodyGeo, eagleMat));
      var tail = new THREE.Mesh(tailGeo, eagleMat);
      tail.position.z = -0.35;
      eg.add(tail);
      var rightWing = new THREE.Mesh(wingGeo, eagleMat);
      eg.add(rightWing);
      var leftWing = new THREE.Mesh(wingGeo, eagleMat);
      leftWing.scale.x = -1;
      eg.add(leftWing);
      group.add(eg);
      animRefs.eagles.push({ group: eg, leftWing: leftWing, rightWing: rightWing, orbit: eo });
    });

    return group;
  }

  /* --------------------------------------------------------------------------
   * 9. MASTER BUILDER + MOOD SYNC + DETERMINISTIC UPDATE / DISPOSE
   * -------------------------------------------------------------------------- */
  function build(THREE, texKit, anchors) {
    var root = new THREE.Group();
    root.name = 'Sumeru_Water_And_Gardens_V30';

    var geos = [], customMats = [];
    var animRefs = {
      wfMats: [], poolMats: [], riverMats: [], foamRings: [],
      lotuses: [], treeCanopies: [], clouds: [], cloudMat: null, eagles: []
    };

    var shared = {
      foliageCardGeo: new THREE.PlaneGeometry(1.0, 1.0),
      branchCylGeo: new THREE.CylinderGeometry(0.42, 0.95, 1.0, 6)
    };
    geos.push(shared.foliageCardGeo, shared.branchCylGeo);

    root.add(buildWaterSystem(THREE, texKit, anchors, geos, customMats, animRefs));

    var treesGroup = new THREE.Group();
    treesGroup.name = 'Sumeru_Himalayan_Groves';
    var spots = (anchors && anchors.treeSpots) ? anchors.treeSpots : [];
    for (var i = 0; i < spots.length; i++) {
      treesGroup.add(buildMountainTree(THREE, texKit.mats, spots[i], shared, geos, animRefs));
    }
    root.add(treesGroup);

    root.add(buildCliffsideFloweringVines(THREE, texKit.mats, shared));
    root.add(buildAlpineGrassAndWildflowers(THREE, texKit.mats, geos));
    root.add(buildValleyCloudsAndEagles(THREE, texKit, geos, customMats, animRefs));

    function setMood(moodKey) {
      var sunTint, skyRef, deepCol, cloudCol, cloudOp;
      if (moodKey === 'sandhya_gold') {
        sunTint = 0xffa85c; skyRef = 0xd98a5e; deepCol = 0x16323d; cloudCol = 0xffcfa0; cloudOp = 0.60;
      } else if (moodKey === 'shraap_eclipse') {
        sunTint = 0x9ab0cc; skyRef = 0x5c708a; deepCol = 0x0b2430; cloudCol = 0xaebbc9; cloudOp = 0.66;
      } else {
        sunTint = 0xffe1a6; skyRef = 0x8bc2dc; deepCol = 0x0b4852; cloudCol = 0xfff4e2; cloudOp = 0.56;
      }

      for (var w = 0; w < animRefs.wfMats.length; w++) animRefs.wfMats[w].uniforms.uSunTint.value.setHex(sunTint);
      for (var p = 0; p < animRefs.poolMats.length; p++) {
        animRefs.poolMats[p].uniforms.uSunReflect.value.setHex(sunTint);
        animRefs.poolMats[p].uniforms.uSkyReflect.value.setHex(skyRef);
        animRefs.poolMats[p].uniforms.uDeepColor.value.setHex(deepCol);
      }
      for (var r = 0; r < animRefs.riverMats.length; r++) {
        animRefs.riverMats[r].uniforms.uSunReflect.value.setHex(sunTint);
        animRefs.riverMats[r].uniforms.uSkyReflect.value.setHex(skyRef);
        animRefs.riverMats[r].uniforms.uDeepColor.value.setHex(deepCol);
      }
      if (animRefs.cloudMat) {
        animRefs.cloudMat.color.setHex(cloudCol);
        animRefs.cloudMat.opacity = cloudOp;
      }
    }

    function update(timeSec) {
      var t = timeSec || 0;
      for (var w = 0; w < animRefs.wfMats.length; w++) animRefs.wfMats[w].uniforms.uTime.value = t;
      for (var p = 0; p < animRefs.poolMats.length; p++) animRefs.poolMats[p].uniforms.uTime.value = t;
      for (var r = 0; r < animRefs.riverMats.length; r++) animRefs.riverMats[r].uniforms.uTime.value = t;

      for (var f = 0; f < animRefs.foamRings.length; f++) {
        var fr = animRefs.foamRings[f];
        if (fr.flatSpout) {
          fr.mesh.rotation.z = t * fr.speed + fr.phase;
          var spPulse = fr.baseScale * (0.94 + 0.08 * Math.sin(t * 4.2 + fr.phase));
          fr.mesh.scale.set(spPulse * 1.28, spPulse * 0.75, 1.0);
        } else {
          fr.mesh.rotation.y = t * fr.speed + fr.phase;
          var pulse = fr.baseScale * (0.92 + 0.11 * Math.sin(t * 3.1 + fr.phase));
          fr.mesh.scale.set(pulse, 1.0, pulse * 0.88);
        }
      }

      for (var l = 0; l < animRefs.lotuses.length; l++) {
        var lt = animRefs.lotuses[l];
        lt.group.position.y = lt.baseY + Math.sin(t * 2.2 + lt.phase) * 0.018;
        lt.group.rotation.z = Math.sin(t * 1.5 + lt.phase) * 0.04;
      }

      for (var c = 0; c < animRefs.treeCanopies.length; c++) {
        var tc = animRefs.treeCanopies[c];
        tc.canopy.rotation.z = Math.sin(t * 1.15 + tc.phase) * tc.swayAmp;
        tc.canopy.rotation.x = Math.cos(t * 0.85 + tc.phase * 1.3) * tc.swayAmp * 0.7;
      }

      for (var k = 0; k < animRefs.clouds.length; k++) {
        var cl = animRefs.clouds[k];
        cl.mesh.position.x = cl.baseX + Math.sin(t * 0.06 * cl.speed + cl.phase) * cl.span;
        cl.mesh.position.z = cl.baseZ + Math.cos(t * 0.045 * cl.speed + cl.phase) * cl.span * 0.55;
      }

      for (var e = 0; e < animRefs.eagles.length; e++) {
        var eg = animRefs.eagles[e];
        var ob = eg.orbit;
        var ang = t * ob.spd + ob.phase;
        var nx = ob.cx + Math.cos(ang) * ob.rx;
        var nz = ob.cz + Math.sin(ang) * ob.rz;
        var ny = ob.cy + Math.sin(t * 0.45 + ob.phase) * 1.4;
        var dx = -Math.sin(ang) * ob.rx * ob.spd;
        var dz = Math.cos(ang) * ob.rz * ob.spd;
        eg.group.position.set(nx, ny, nz);
        eg.group.rotation.y = Math.atan2(dx, dz);
        eg.group.rotation.z = (ob.spd > 0 ? 0.22 : -0.22) + Math.sin(t * 0.8 + ob.phase) * 0.08;
        var beatCycle = Math.sin(t * 0.65 + ob.phase);
        var flapAmp = beatCycle > 0.42 ? (beatCycle - 0.42) * 0.68 : 0.05;
        var flap = Math.sin(t * 5.6 + ob.phase * 2.0) * flapAmp + 0.08;
        eg.rightWing.rotation.z = flap;
        eg.leftWing.rotation.z = -flap;
      }
    }

    function dispose() {
      for (var i = 0; i < geos.length; i++) if (geos[i] && geos[i].dispose) geos[i].dispose();
      for (var j = 0; j < customMats.length; j++) if (customMats[j] && customMats[j].dispose) customMats[j].dispose();
      geos.length = 0; customMats.length = 0;
      animRefs.wfMats.length = 0; animRefs.poolMats.length = 0; animRefs.riverMats.length = 0;
      animRefs.foamRings.length = 0; animRefs.lotuses.length = 0; animRefs.treeCanopies.length = 0;
      animRefs.clouds.length = 0; animRefs.eagles.length = 0;
    }

    return { group: root, setMood: setMood, update: update, dispose: dispose };
  }

  /* --------------------------------------------------------------------------
   * 10. REGISTER SUBMODULE (Acode HTTP + MT Manager Auto-Loader Compatible!)
   * -------------------------------------------------------------------------- */
  var api = {
    version: '3.0.0',
    build: build
  };

  STUDIO._SumeruWaterFlora = api;

  if (typeof STUDIO.registerModule === 'function') {
    STUDIO.registerModule('world_03d_sumeru_water_flora', api);
  } else if (STUDIO.events && typeof STUDIO.events.emit === 'function') {
    STUDIO.events.emit('module:registered', { id: 'world_03d_sumeru_water_flora', module: api });
  }
})(window);