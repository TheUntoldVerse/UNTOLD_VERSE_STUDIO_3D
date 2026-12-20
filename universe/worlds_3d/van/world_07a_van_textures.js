/* ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO
 * WORLD #7: PHAL-VAN / ANJANERI-KISHKINDHA SACRED ANCIENT FRUIT FOREST
 * FILE 1 OF 5: world_07a_van_textures.js (v2.1 — GPU Living Wind + Flora PBRs)
 * ----------------------------------------------------------------------------
 * Path: universe/worlds_3d/van/world_07a_van_textures.js
 * Namespace: STUDIO._VanTextures
 *
 * v2.1 LIVING WIND AMBIENCE UPGRADES (ZERO normalMap, 60 FPS GPU!):
 *   • Shared windUniforms (uWindTime, uWindStrength) attached via Adreno-safe
 *     onBeforeCompile + customProgramCacheKey across ALL 11 botanical materials
 *     (supports both Mesh & InstancedMesh!):
 *       - 'ground': swordFernMat, forestGrassMat, wildFlowerMat, riverReedMat
 *                   (roots pinned at uv.y=0; tips ripple in traveling gusts!)
 *       - 'canopy': banyan, mango, sal, palash, ashoka, bambooFoliage
 *                   (all nearby & 190 distant tree crowns sway & rustle!)
 *       - 'liana':  lianaVineMat (top glued to branch; hanging tail sways!)
 *   • NEW petalSpriteTex (64x64 curved blossom petal) for airborne wind-swept
 *     Palash, Ashoka & Champa petal streams!
 * ============================================================================ */
(function (global) {
  'use strict';

  var STUDIO = global.UNTOLD_STUDIO;
  if (!STUDIO) {
    throw new Error('[world_07a_van_textures] UNTOLD_STUDIO core not loaded!');
  }
  var M = STUDIO.MathKit;

  /* --------------------------------------------------------------------------
   * 1. DETERMINISTIC 2D HASH, NOISE, CELLULAR ROCK & COLOR MATH
   * -------------------------------------------------------------------------- */
  function hash2(ix, iy, seed) {
    var h = (ix * 374761393 + iy * 668265263 + (seed || 0) * 1442695041) | 0;
    h = (h ^ (h >>> 13)) * 1274126177;
    h = (h ^ (h >>> 16)) >>> 0;
    return h / 4294967295;
  }

  function smooth5(t) {
    return t * t * t * (t * (t * 6 - 15) + 10);
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function clamp01(v) {
    return v < 0 ? 0 : (v > 1 ? 1 : v);
  }

  function smoothstep(e0, e1, x) {
    var t = clamp01((x - e0) / (e1 - e0));
    return t * t * (3 - 2 * t);
  }

  function lin3(r, g, b) {
    return [
      Math.pow(clamp01(r), 2.2),
      Math.pow(clamp01(g), 2.2),
      Math.pow(clamp01(b), 2.2)
    ];
  }

  function valueNoise2D(x, y, seed) {
    var ix = Math.floor(x);
    var iy = Math.floor(y);
    var fx = smooth5(x - ix);
    var fy = smooth5(y - iy);
    var a = hash2(ix, iy, seed);
    var b = hash2(ix + 1, iy, seed);
    var c = hash2(ix, iy + 1, seed);
    var d = hash2(ix + 1, iy + 1, seed);
    return lerp(lerp(a, b, fx), lerp(c, d, fx), fy);
  }

  function tileNoise2D(x, y, px, py, seed) {
    var ix = Math.floor(x);
    var iy = Math.floor(y);
    var fx = smooth5(x - ix);
    var fy = smooth5(y - iy);
    var x0 = ((ix % px) + px) % px;
    var x1 = (x0 + 1) % px;
    var y0 = ((iy % py) + py) % py;
    var y1 = (y0 + 1) % py;
    var a = hash2(x0, y0, seed);
    var b = hash2(x1, y0, seed);
    var c = hash2(x0, y1, seed);
    var d = hash2(x1, y1, seed);
    return lerp(lerp(a, b, fx), lerp(c, d, fx), fy);
  }

  function fbm2D(x, y, octaves, seed) {
    var sum = 0, amp = 0.5, freq = 1.0, norm = 0;
    for (var o = 0; o < octaves; o++) {
      sum += amp * valueNoise2D(x * freq, y * freq, (seed || 0) + o * 37);
      norm += amp;
      amp *= 0.5;
      freq *= 2.02;
    }
    return sum / (norm || 1);
  }

  function tileFbm2D(u, v, baseFreq, octaves, seed) {
    var sum = 0, amp = 0.5, freq = baseFreq, norm = 0;
    for (var o = 0; o < octaves; o++) {
      sum += amp * tileNoise2D(u * freq, v * freq, freq, freq, (seed || 0) + o * 53);
      norm += amp;
      amp *= 0.5;
      freq *= 2;
    }
    return sum / (norm || 1);
  }

  function ridgedFbm2D(x, y, octaves, seed) {
    var sum = 0, amp = 0.5, freq = 1.0, norm = 0;
    for (var o = 0; o < octaves; o++) {
      var n = valueNoise2D(x * freq, y * freq, (seed || 0) + o * 71);
      var r = 1.0 - Math.abs(n * 2.0 - 1.0);
      r = r * r;
      sum += amp * r;
      norm += amp;
      amp *= 0.5;
      freq *= 2.04;
    }
    return sum / (norm || 1);
  }

  function tileRidged2D(u, v, baseFreq, octaves, seed) {
    var sum = 0, amp = 0.5, freq = baseFreq, norm = 0;
    for (var o = 0; o < octaves; o++) {
      var n = tileNoise2D(u * freq, v * freq, freq, freq, (seed || 0) + o * 89);
      var r = 1.0 - Math.abs(n * 2.0 - 1.0);
      r = r * r;
      sum += amp * r;
      norm += amp;
      amp *= 0.5;
      freq *= 2;
    }
    return sum / (norm || 1);
  }

  function tileCellularRock2D(u, v, freq, seed) {
    var sx = u * freq;
    var sy = v * freq;
    var ix = Math.floor(sx);
    var iy = Math.floor(sy);
    var fx = sx - ix;
    var fy = sy - iy;

    var d1 = 8.0, d2 = 8.0, cellId = 0.5;
    for (var oy = -1; oy <= 1; oy++) {
      var cy = (((iy + oy) % freq) + freq) % freq;
      for (var ox = -1; ox <= 1; ox++) {
        var cx = (((ix + ox) % freq) + freq) % freq;
        var jx = hash2(cx, cy, seed + 11) * 0.82 + 0.09;
        var jy = hash2(cx, cy, seed + 29) * 0.82 + 0.09;
        var dx = ox + jx - fx;
        var dy = oy + jy - fy;
        var dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < d1) {
          d2 = d1; d1 = dist;
          cellId = hash2(cx, cy, seed + 47);
        } else if (dist < d2) {
          d2 = dist;
        }
      }
    }
    return { edge: clamp01((d2 - d1) * 2.5), tone: cellId };
  }

  /* --------------------------------------------------------------------------
   * 2. SAFE VERTEX-WELDING SMOOTH INDEXER + TRIPLANAR BOX-PROJECTED UVs
   * -------------------------------------------------------------------------- */
  function toIndexedSmoothGeometry(THREE, srcGeo, precision) {
    var workGeo = srcGeo.index ? srcGeo.toNonIndexed() : srcGeo;
    var pos = workGeo.attributes.position;
    if (!pos) return srcGeo;

    var scale = precision || 10000;
    var map = new Map();
    var uniquePos = [];
    var indices = [];
    var nextIdx = 0;

    for (var i = 0; i < pos.count; i++) {
      var x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      var key = Math.round(x * scale) + '_' + Math.round(y * scale) + '_' + Math.round(z * scale);
      var found = map.get(key);
      if (found === undefined) {
        found = nextIdx++;
        map.set(key, found);
        uniquePos.push(x, y, z);
      }
      indices.push(found);
    }

    var out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.Float32BufferAttribute(uniquePos, 3));
    out.setIndex(indices);
    out.computeVertexNormals();
    if (workGeo !== srcGeo && workGeo.dispose) workGeo.dispose();
    if (srcGeo.dispose) srcGeo.dispose();
    return out;
  }

  function recomputeBoxProjectedUVs(THREE, geo, uvScale) {
    var scale = uvScale || 0.22;
    geo.computeVertexNormals();
    var pos = geo.attributes.position;
    var nrm = geo.attributes.normal;
    if (!pos || !nrm) return geo;

    var uvs = new Float32Array(pos.count * 2);
    for (var i = 0; i < pos.count; i++) {
      var x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      var ax = Math.abs(nrm.getX(i)), ay = Math.abs(nrm.getY(i)), az = Math.abs(nrm.getZ(i));
      var u, v;
      if (ay >= ax && ay >= az) {
        u = x * scale; v = z * scale;
      } else if (ax >= ay && ax >= az) {
        u = z * scale; v = y * scale;
      } else {
        u = x * scale; v = y * scale;
      }
      uvs[i * 2] = u;
      uvs[i * 2 + 1] = v;
    }
    geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    return geo;
  }

  /* --------------------------------------------------------------------------
   * 3. GPU TRAVELING WIND-GUST SHADER HOOK (ADRENO 650 + INSTANCEDMESH SAFE!)
   * -------------------------------------------------------------------------- */
  function attachForestWindShader(mat, windUniforms, windMode) {
    mat.customProgramCacheKey = function () {
      return 'van_wind_' + windMode;
    };

    mat.onBeforeCompile = function (shader) {
      shader.uniforms.uWindTime = windUniforms.uWindTime;
      shader.uniforms.uWindStrength = windUniforms.uWindStrength;

      shader.vertexShader = shader.vertexShader.replace(
        '#include <common>',
        [
          '#include <common>',
          'uniform float uWindTime;',
          'uniform float uWindStrength;'
        ].join('\n')
      );

      var tipSnippet;
      if (windMode === 'ground') {
        // Roots stay 100% anchored at uv.y=0; tips ripple smoothly in traveling breeze waves!
        tipSnippet = [
          'float vanTip = clamp(uv.y, 0.0, 1.0);',
          'vanTip = vanTip * vanTip;',
          'float vanAmp = 0.24;',
          'float vanFlutter = sin(uWindTime * 5.2 + vanWorldPos.x * 2.1 + vanWorldPos.z * 1.7) * 0.045;'
        ].join('\n');
      } else if (windMode === 'liana') {
        // Hanging vine top anchored at uv.y=1; bottom tail trails organically in breeze!
        tipSnippet = [
          'float vanTip = clamp(1.0 - uv.y, 0.0, 1.0);',
          'vanTip = vanTip * vanTip;',
          'float vanAmp = 0.34;',
          'float vanFlutter = sin(uWindTime * 3.8 + vanWorldPos.x * 1.6 + vanWorldPos.y * 1.4) * 0.055;'
        ].join('\n');
      } else {
        // 'canopy': Bough centers gently flex while outer leaves rustle continuously!
        tipSnippet = [
          'float vanTip = clamp(length(transformed) * 0.44, 0.16, 1.18);',
          'float vanAmp = 0.28;',
          'float vanFlutter = sin(uWindTime * 4.6 + vanWorldPos.x * 1.7 + vanWorldPos.y * 1.3 + vanWorldPos.z * 1.5) * 0.055;'
        ].join('\n');
      }

      var windProjectBlock = [
        'vec4 vanLocalPos = vec4( transformed, 1.0 );',
        '#ifdef USE_INSTANCING',
        '  vanLocalPos = instanceMatrix * vanLocalPos;',
        '#endif',
        'vec4 vanWorldPos = modelMatrix * vanLocalPos;',
        'float vanPhase = vanWorldPos.x * 0.34 + vanWorldPos.z * 0.24 - uWindTime * 2.25;',
        'float vanGust = 0.58 + 0.42 * sin(vanWorldPos.x * 0.13 - vanWorldPos.z * 0.10 - uWindTime * 0.92);',
        tipSnippet,
        'float vanWave = (sin(vanPhase) * 0.65 + sin(vanPhase * 2.35 + 1.1) * 0.35) * vanGust;',
        'float vanShift = (vanWave * vanAmp + vanFlutter) * vanTip * uWindStrength;',
        'vanWorldPos.x += vanShift * 0.86;',
        'vanWorldPos.z += vanShift * 0.51;',
        'vanWorldPos.y += abs(vanShift) * -0.14;',
        'vec4 mvPosition = viewMatrix * vanWorldPos;',
        'gl_Position = projectionMatrix * mvPosition;'
      ].join('\n');

      shader.vertexShader = shader.vertexShader.replace(
        '#include <project_vertex>',
        windProjectBlock
      );
    };

    return mat;
  }

  /* --------------------------------------------------------------------------
   * 4. CANVAS & TEXTURE HELPERS
   * -------------------------------------------------------------------------- */
  function makeCanvas(w, h) {
    var c = global.document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }

  function toTexture(THREE, canvas, opts, registry) {
    opts = opts || {};
    var tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = opts.clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
    tex.wrapT = opts.clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
    if (opts.repeatX || opts.repeatY) {
      tex.repeat.set(opts.repeatX || 1, opts.repeatY || 1);
    }
    if (opts.srgb) tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = opts.anisotropy || 8;
    tex.needsUpdate = true;
    if (registry) registry.push(tex);
    return tex;
  }

  /* --------------------------------------------------------------------------
   * 5. LUSH 1024x1024 FOREST MEADOW FLOOR, MOUNTAIN & GRANITE PBRs
   * -------------------------------------------------------------------------- */
  function buildForestFloorSet(THREE, size, seed, reg) {
    var cCol = makeCanvas(size, size);
    var cBmp = makeCanvas(size, size);
    var cRgh = makeCanvas(size, size);
    var gCol = cCol.getContext('2d');
    var gBmp = cBmp.getContext('2d');
    var gRgh = cRgh.getContext('2d');

    var imgC = gCol.createImageData(size, size);
    var imgB = gBmp.createImageData(size, size);
    var imgR = gRgh.createImageData(size, size);
    var dC = imgC.data, dB = imgB.data, dR = imgR.data;

    for (var y = 0; y < size; y++) {
      var v = y / size;
      for (var x = 0; x < size; x++) {
        var u = x / size;
        var idx = (y * size + x) * 4;

        var warpU = u + (tileFbm2D(u, v, 4, 3, seed + 13) - 0.5) * 0.09;
        var warpV = v + (tileFbm2D(u + 0.37, v + 0.19, 4, 3, seed + 29) - 0.5) * 0.09;

        var mossBed = tileFbm2D(warpU, warpV, 6, 4, seed + 47);
        var clover = tileFbm2D(u, v, 16, 4, seed + 83);
        var fineBlade = tileFbm2D(u * 2.0, v * 2.0, 32, 3, seed + 127);
        var pebble = tileRidged2D(u, v, 16, 2, seed + 173);
        var speck = hash2(x, y, seed + 211);

        var lushMask = smoothstep(0.24, 0.62, mossBed);
        var sunlitClover = smoothstep(0.46, 0.78, clover) * lushMask;
        var soilVein = smoothstep(0.62, 0.88, 1.0 - mossBed);

        var r = lerp(34, 62, clover) + (speck - 0.5) * 14;
        var g = lerp(68, 114, clover) + (speck - 0.5) * 18;
        var b = lerp(26, 44, clover) + (speck - 0.5) * 10;

        r = lerp(r, 78 + fineBlade * 38 + (speck - 0.5) * 14, sunlitClover * 0.78);
        g = lerp(g, 118 + fineBlade * 42 + (speck - 0.5) * 16, sunlitClover * 0.78);
        b = lerp(b, 38 + fineBlade * 18 + (speck - 0.5) * 10, sunlitClover * 0.78);

        r = lerp(r, 78 + fineBlade * 28 + (speck - 0.5) * 14, soilVein * 0.72);
        g = lerp(g, 60 + fineBlade * 20 + (speck - 0.5) * 11, soilVein * 0.72);
        b = lerp(b, 36 + fineBlade * 14 + (speck - 0.5) * 8, soilVein * 0.72);

        var pebSpec = smoothstep(0.78, 0.96, pebble) * 0.25;
        r = lerp(r, 118, pebSpec);
        g = lerp(g, 112, pebSpec);
        b = lerp(b, 96, pebSpec);

        dC[idx] = clamp01(r / 255) * 255;
        dC[idx + 1] = clamp01(g / 255) * 255;
        dC[idx + 2] = clamp01(b / 255) * 255;
        dC[idx + 3] = 255;

        var bVal = 0.44 + fineBlade * 0.28 + sunlitClover * 0.14 + pebSpec * 0.25 + (speck - 0.5) * 0.16;
        var bByte = (clamp01(bVal) * 255) | 0;
        dB[idx] = dB[idx + 1] = dB[idx + 2] = bByte;
        dB[idx + 3] = 255;

        var rByte = (clamp01(0.95 - fineBlade * 0.06) * 255) | 0;
        dR[idx] = dR[idx + 1] = dR[idx + 2] = rByte;
        dR[idx + 3] = 255;
      }
    }
    gCol.putImageData(imgC, 0, 0);
    gBmp.putImageData(imgB, 0, 0);
    gRgh.putImageData(imgR, 0, 0);

    var prng = M.mulberry32(seed + 499);
    for (var f = 0; f < 220; f++) {
      var px = prng() * size, py = prng() * size;
      var roll = prng();
      gCol.fillStyle = roll < 0.36
        ? 'rgba(232, 102, 34, 0.78)'
        : (roll < 0.70 ? 'rgba(246, 214, 96, 0.78)' : 'rgba(232, 134, 152, 0.72)');
      gCol.beginPath();
      gCol.ellipse(px, py, 2.2 + prng() * 2.0, 1.2 + prng() * 1.1, prng() * Math.PI, 0, Math.PI * 2);
      gCol.fill();
    }

    return {
      map: toTexture(THREE, cCol, { srgb: true }, reg),
      bumpMap: toTexture(THREE, cBmp, { srgb: false }, reg),
      roughnessMap: toTexture(THREE, cRgh, { srgb: false }, reg)
    };
  }

  function buildDistantMountainSet(THREE, size, seed, reg) {
    var cCol = makeCanvas(size, size);
    var cBmp = makeCanvas(size, size);
    var cRgh = makeCanvas(size, size);
    var gCol = cCol.getContext('2d');
    var gBmp = cBmp.getContext('2d');
    var gRgh = cRgh.getContext('2d');

    var imgC = gCol.createImageData(size, size);
    var imgB = gBmp.createImageData(size, size);
    var imgR = gRgh.createImageData(size, size);
    var dC = imgC.data, dB = imgB.data, dR = imgR.data;

    for (var y = 0; y < size; y++) {
      var v = y / size;
      for (var x = 0; x < size; x++) {
        var u = x / size, idx = (y * size + x) * 4;

        var warpU = u + (tileFbm2D(u, v, 4, 3, seed + 17) - 0.5) * 0.14;
        var warpV = v + (tileFbm2D(u + 0.29, v + 0.43, 4, 3, seed + 31) - 0.5) * 0.14;
        var strata = tileRidged2D(warpU * 1.5, warpV * 0.9, 6, 4, seed + 61);
        var crags = tileCellularRock2D(warpU, warpV, 7, seed + 109);
        var timber = tileFbm2D(u + 0.41, v + 0.13, 12, 3, seed + 149);
        var speck = hash2(x, y, seed + 193);

        var crack = 1.0 - smoothstep(0.0, 0.24, crags.edge);
        var tone = clamp01(strata * 0.46 + crags.tone * 0.28 + timber * 0.26);

        var r = lerp(64, 124, tone) + (speck - 0.5) * 12;
        var g = lerp(76, 134, tone) + (speck - 0.5) * 12;
        var b = lerp(82, 142, tone) + (speck - 0.5) * 12;

        var treeFleck = smoothstep(0.52, 0.78, timber);
        r = lerp(r, 42, treeFleck * 0.52);
        g = lerp(g, 74, treeFleck * 0.52);
        b = lerp(b, 48, treeFleck * 0.52);

        var ao = 1.0 - crack * 0.55;
        dC[idx] = clamp01((r * ao) / 255) * 255;
        dC[idx + 1] = clamp01((g * ao) / 255) * 255;
        dC[idx + 2] = clamp01((b * ao) / 255) * 255;
        dC[idx + 3] = 255;

        var bB = (clamp01(0.52 + (strata - 0.5) * 0.34 - crack * 0.52 + (speck - 0.5) * 0.10) * 255) | 0;
        dB[idx] = dB[idx + 1] = dB[idx + 2] = bB;
        dB[idx + 3] = 255;

        var rB = (clamp01(0.92 - strata * 0.06) * 255) | 0;
        dR[idx] = dR[idx + 1] = dR[idx + 2] = rB;
        dR[idx + 3] = 255;
      }
    }
    gCol.putImageData(imgC, 0, 0);
    gBmp.putImageData(imgB, 0, 0);
    gRgh.putImageData(imgR, 0, 0);

    return {
      map: toTexture(THREE, cCol, { srgb: true }, reg),
      bumpMap: toTexture(THREE, cBmp, { srgb: false }, reg),
      roughnessMap: toTexture(THREE, cRgh, { srgb: false }, reg)
    };
  }

  function buildMossRockSet(THREE, size, seed, isWetStream, reg) {
    var cCol = makeCanvas(size, size);
    var cBmp = makeCanvas(size, size);
    var cRgh = makeCanvas(size, size);
    var gCol = cCol.getContext('2d');
    var gBmp = cBmp.getContext('2d');
    var gRgh = cRgh.getContext('2d');

    var imgC = gCol.createImageData(size, size);
    var imgB = gBmp.createImageData(size, size);
    var imgR = gRgh.createImageData(size, size);
    var dC = imgC.data, dB = imgB.data, dR = imgR.data;

    for (var y = 0; y < size; y++) {
      var v = y / size;
      for (var x = 0; x < size; x++) {
        var u = x / size, idx = (y * size + x) * 4;

        var warpU = u + (tileFbm2D(u, v, 4, 3, seed + 13) - 0.5) * 0.16;
        var warpV = v + (tileFbm2D(u + 0.41, v + 0.23, 4, 3, seed + 29) - 0.5) * 0.16;

        var cellA = tileCellularRock2D(warpU, warpV, 6, seed + 101);
        var cellB = tileCellularRock2D(warpU * 0.8 + warpV * 0.2, warpV * 0.85 - warpU * 0.15, 12, seed + 157);
        var grit = tileFbm2D(u, v, 28, 3, seed + 211);
        var mossField = tileFbm2D(u + 0.19, v + 0.53, 6, 4, seed + 307);
        var lichenField = tileFbm2D(u + 0.61, v + 0.77, 10, 3, seed + 359);
        var speck = hash2(x, y, seed + 409);

        var crackA = 1.0 - smoothstep(0.0, 0.22, cellA.edge);
        var crackB = 1.0 - smoothstep(0.0, 0.20, cellB.edge);
        var fissure = clamp01(crackA * 0.72 + crackB * 0.45);

        var tone = clamp01(cellA.tone * 0.36 + cellB.tone * 0.28 + grit * 0.36);
        var r, g, b;
        if (isWetStream) {
          r = lerp(34, 78, tone) + (speck - 0.5) * 12;
          g = lerp(40, 82, tone) + (speck - 0.5) * 12;
          b = lerp(38, 76, tone) + (speck - 0.5) * 10;
        } else {
          r = lerp(74, 134, tone) + (speck - 0.5) * 15;
          g = lerp(70, 124, tone) + (speck - 0.5) * 14;
          b = lerp(60, 106, tone) + (speck - 0.5) * 12;
        }

        var lichen = smoothstep(0.64, 0.84, lichenField) * (isWetStream ? 0.15 : 0.45);
        r = lerp(r, 152, lichen);
        g = lerp(g, 158, lichen);
        b = lerp(b, 118, lichen);

        var mossMask = smoothstep(isWetStream ? 0.48 : 0.42, 0.72, mossField);
        r = lerp(r, (isWetStream ? 28 : 40) + grit * 24, mossMask * 0.88);
        g = lerp(g, (isWetStream ? 64 : 84) + grit * 36, mossMask * 0.88);
        b = lerp(b, (isWetStream ? 24 : 30) + grit * 14, mossMask * 0.88);

        var ao = 1.0 - fissure * 0.58;
        dC[idx] = clamp01((r * ao) / 255) * 255;
        dC[idx + 1] = clamp01((g * ao) / 255) * 255;
        dC[idx + 2] = clamp01((b * ao) / 255) * 255;
        dC[idx + 3] = 255;

        var bVal = 0.52 + (tone - 0.5) * 0.28 + (grit - 0.5) * 0.22 + (speck - 0.5) * 0.10 - fissure * 0.56;
        var bByte = (clamp01(bVal) * 255) | 0;
        dB[idx] = dB[idx + 1] = dB[idx + 2] = bByte;
        dB[idx + 3] = 255;

        var baseRgh = isWetStream ? (0.42 - grit * 0.10 + mossMask * 0.30) : (0.93 - grit * 0.05 + fissure * 0.04);
        var rByte = (clamp01(baseRgh) * 255) | 0;
        dR[idx] = dR[idx + 1] = dR[idx + 2] = rByte;
        dR[idx + 3] = 255;
      }
    }
    gCol.putImageData(imgC, 0, 0);
    gBmp.putImageData(imgB, 0, 0);
    gRgh.putImageData(imgR, 0, 0);

    return {
      map: toTexture(THREE, cCol, { srgb: true }, reg),
      bumpMap: toTexture(THREE, cBmp, { srgb: false }, reg),
      roughnessMap: toTexture(THREE, cRgh, { srgb: false }, reg)
    };
  }

  /* --------------------------------------------------------------------------
   * 6. ANCIENT SHRINE STONE & 'THE UNTOLD VERSE' SHILALEKH (ZERO ✦!)
   * -------------------------------------------------------------------------- */
  function buildShrineCarvedStoneSet(THREE, size, reg) {
    var cCol = makeCanvas(size, size);
    var cBmp = makeCanvas(size, size);
    var cRgh = makeCanvas(size, size);
    var gCol = cCol.getContext('2d');
    var gBmp = cBmp.getContext('2d');
    var gRgh = cRgh.getContext('2d');

    var grad = gCol.createLinearGradient(0, 0, 0, size);
    grad.addColorStop(0.0, '#5a5244');
    grad.addColorStop(0.28, '#776c58');
    grad.addColorStop(0.65, '#685e4d');
    grad.addColorStop(1.0, '#474034');
    gCol.fillStyle = grad; gCol.fillRect(0, 0, size, size);
    gBmp.fillStyle = '#808080'; gBmp.fillRect(0, 0, size, size);
    gRgh.fillStyle = '#ececec'; gRgh.fillRect(0, 0, size, size);

    var petals = 12, pw = size / petals;
    [0.14, 0.76].forEach(function (yF) {
      for (var i = 0; i < petals; i++) {
        var px = (i + 0.5) * pw, py = yF * size, ph = size * 0.13;
        [gCol, gBmp].forEach(function (ctx, isBmp) {
          ctx.beginPath();
          ctx.moveTo(px - pw * 0.42, py + ph);
          ctx.quadraticCurveTo(px - pw * 0.36, py + ph * 0.18, px, py);
          ctx.quadraticCurveTo(px + pw * 0.36, py + ph * 0.18, px + pw * 0.42, py + ph);
          ctx.closePath();
          ctx.fillStyle = isBmp ? '#d4d4d4' : '#857964';
          ctx.fill();
          ctx.lineWidth = 1.8;
          ctx.strokeStyle = isBmp ? '#454545' : '#403b31';
          ctx.stroke();
        });
      }
    });

    var prng = M.mulberry32(7411);
    for (var k = 0; k < 5600; k++) {
      var sx = prng() * size, sy = prng() * size;
      var isMoss = prng() < 0.28;
      gCol.fillStyle = isMoss ? 'rgba(48, 86, 34, 0.22)' : (prng() > 0.5 ? 'rgba(230,218,192,0.07)' : 'rgba(24,20,16,0.09)');
      gCol.fillRect(sx, sy, 3.0, 2.5);
    }

    return {
      map: toTexture(THREE, cCol, { srgb: true }, reg),
      bumpMap: toTexture(THREE, cBmp, { srgb: false }, reg),
      roughnessMap: toTexture(THREE, cRgh, { srgb: false }, reg)
    };
  }

  function buildVanBrandSteleSet(THREE, reg) {
    var w = 1024, h = 256;
    var cCol = makeCanvas(w, h);
    var cBmp = makeCanvas(w, h);
    var cRgh = makeCanvas(w, h);
    var gCol = cCol.getContext('2d');
    var gBmp = cBmp.getContext('2d');
    var gRgh = cRgh.getContext('2d');

    var grad = gCol.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0.0, '#544d41');
    grad.addColorStop(0.24, '#706756');
    grad.addColorStop(0.55, '#645b4b');
    grad.addColorStop(0.84, '#6b6150');
    grad.addColorStop(1.0, '#443e33');
    gCol.fillStyle = grad; gCol.fillRect(0, 0, w, h);
    gBmp.fillStyle = '#848484'; gBmp.fillRect(0, 0, w, h);
    gRgh.fillStyle = '#eaeaea'; gRgh.fillRect(0, 0, w, h);

    var prng = M.mulberry32(7517);
    for (var n = 0; n < 5600; n++) {
      var mx = prng() * w, my = prng() * h;
      var edgeMoss = (my < 32 || my > h - 36 || mx < 48 || mx > w - 48) && prng() < 0.42;
      gCol.fillStyle = edgeMoss
        ? 'rgba(50, 92, 34, 0.26)'
        : (prng() > 0.5 ? 'rgba(230,218,195,0.07)' : 'rgba(24,20,16,0.09)');
      gCol.fillRect(mx, my, 3.6, 2.4);
    }

    function hRule(y, thick, col, bmp) {
      gCol.fillStyle = col; gCol.fillRect(0, y, w, thick);
      gBmp.fillStyle = bmp; gBmp.fillRect(0, y, w, thick);
    }
    hRule(0, 14, '#3a352d', '#3e3e3e');
    hRule(14, 5, '#b69758', '#cfcfcf');
    hRule(h - 19, 5, '#b69758', '#cfcfcf');
    hRule(h - 14, 14, '#343028', '#383838');

    gCol.fillStyle = 'rgba(26, 23, 18, 0.34)';
    gCol.fillRect(48, 42, w - 96, h - 84);
    gCol.strokeStyle = '#b49556'; gCol.lineWidth = 2.8;
    gCol.strokeRect(48, 42, w - 96, h - 84);
    gBmp.fillStyle = '#686868'; gBmp.fillRect(48, 42, w - 96, h - 84);

    // STRICTLY PURE CLEAN REGAL SERIF TEXT (ZERO ✦ STAR ICONS!)
    var brand = 'T H E   U N T O L D   V E R S E';
    var fontSpec = '700 42px Georgia, "Times New Roman", serif';

    gCol.font = fontSpec; gCol.textAlign = 'center'; gCol.textBaseline = 'middle';
    gCol.fillStyle = 'rgba(18, 15, 11, 0.88)';
    gCol.fillText(brand, w * 0.5 + 2.0, h * 0.5 + 2.2);
    gCol.fillStyle = 'rgba(235, 220, 185, 0.28)';
    gCol.fillText(brand, w * 0.5 - 1.0, h * 0.5 - 1.0);

    var tGrad = gCol.createLinearGradient(0, h * 0.34, 0, h * 0.68);
    tGrad.addColorStop(0.0, '#edd28e');
    tGrad.addColorStop(0.5, '#d0ab62');
    tGrad.addColorStop(1.0, '#a68246');
    gCol.fillStyle = tGrad;
    gCol.fillText(brand, w * 0.5, h * 0.5);

    gBmp.font = fontSpec; gBmp.textAlign = 'center'; gBmp.textBaseline = 'middle';
    gBmp.fillStyle = '#2d2d2d'; gBmp.fillText(brand, w * 0.5, h * 0.5);

    gRgh.font = fontSpec; gRgh.textAlign = 'center'; gRgh.textBaseline = 'middle';
    gRgh.fillStyle = '#727272'; gRgh.fillText(brand, w * 0.5, h * 0.5);

    return {
      map: toTexture(THREE, cCol, { srgb: true, clamp: true }, reg),
      bumpMap: toTexture(THREE, cBmp, { srgb: false, clamp: true }, reg),
      roughnessMap: toTexture(THREE, cRgh, { srgb: false, clamp: true }, reg)
    };
  }

  /* --------------------------------------------------------------------------
   * 7. GNARLED MOSS-DRAPED TREE BARK & BAMBOO CULM PBR SETS
   * -------------------------------------------------------------------------- */
  function buildTreeBarkSet(THREE, size, seed, isBanyan, reg) {
    var cCol = makeCanvas(size, size);
    var cBmp = makeCanvas(size, size);
    var cRgh = makeCanvas(size, size);
    var gCol = cCol.getContext('2d');
    var gBmp = cBmp.getContext('2d');
    var gRgh = cRgh.getContext('2d');

    var imgC = gCol.createImageData(size, size);
    var imgB = gBmp.createImageData(size, size);
    var imgR = gRgh.createImageData(size, size);
    var dC = imgC.data, dB = imgB.data, dR = imgR.data;

    for (var y = 0; y < size; y++) {
      var v = y / size;
      for (var x = 0; x < size; x++) {
        var u = x / size, idx = (y * size + x) * 4;

        var warpU = u + (tileFbm2D(u, v, 4, 3, seed + 17) - 0.5) * 0.09;
        var furrow = tileRidged2D(warpU * 2.5, v * 0.55, 8, 4, seed + 43);
        var plates = tileFbm2D(warpU * 1.5, v * 0.9, 14, 3, seed + 71);
        var fineGrain = tileFbm2D(u * 2.2, v, 28, 3, seed + 109);
        var mossPatch = tileFbm2D(u + 0.37, v + 0.21, 6, 4, seed + 149);
        var speck = hash2(x, y, seed + 193);

        var crack = clamp01((furrow - 0.70) * 3.8);
        var tone = clamp01(plates * 0.50 + fineGrain * 0.36 + (speck - 0.5) * 0.14);

        var r, g, b;
        if (isBanyan) {
          r = lerp(74, 136, tone) + (speck - 0.5) * 14;
          g = lerp(64, 118, tone) + (speck - 0.5) * 12;
          b = lerp(52, 96, tone) + (speck - 0.5) * 10;
          var lichen = clamp01((plates - 0.64) * 3.6);
          r = lerp(r, 148, lichen * 0.38);
          g = lerp(g, 152, lichen * 0.38);
          b = lerp(b, 126, lichen * 0.38);
        } else {
          r = lerp(54, 108, tone) + (speck - 0.5) * 14;
          g = lerp(42, 82, tone) + (speck - 0.5) * 11;
          b = lerp(30, 58, tone) + (speck - 0.5) * 9;
        }

        var moss = smoothstep(0.48, 0.74, mossPatch) * (0.45 + crack * 0.55);
        r = lerp(r, 40 + fineGrain * 22, moss * 0.84);
        g = lerp(g, 78 + fineGrain * 34, moss * 0.84);
        b = lerp(b, 28 + fineGrain * 14, moss * 0.84);

        var ao = 1.0 - crack * 0.66;
        dC[idx] = clamp01((r * ao) / 255) * 255;
        dC[idx + 1] = clamp01((g * ao) / 255) * 255;
        dC[idx + 2] = clamp01((b * ao) / 255) * 255;
        dC[idx + 3] = 255;

        var bVal = 0.56 + (plates - 0.5) * 0.26 + (fineGrain - 0.5) * 0.18 - crack * 0.64;
        var bByte = (clamp01(bVal) * 255) | 0;
        dB[idx] = dB[idx + 1] = dB[idx + 2] = bByte;
        dB[idx + 3] = 255;

        var rByte = (clamp01(0.92 - fineGrain * 0.04 + crack * 0.06) * 255) | 0;
        dR[idx] = dR[idx + 1] = dR[idx + 2] = rByte;
        dR[idx + 3] = 255;
      }
    }
    gCol.putImageData(imgC, 0, 0);
    gBmp.putImageData(imgB, 0, 0);
    gRgh.putImageData(imgR, 0, 0);

    return {
      map: toTexture(THREE, cCol, { srgb: true }, reg),
      bumpMap: toTexture(THREE, cBmp, { srgb: false }, reg),
      roughnessMap: toTexture(THREE, cRgh, { srgb: false }, reg)
    };
  }

  function buildBambooCulmSet(THREE, size, reg) {
    var cCol = makeCanvas(size, size);
    var cBmp = makeCanvas(size, size);
    var gCol = cCol.getContext('2d');
    var gBmp = cBmp.getContext('2d');

    var grad = gCol.createLinearGradient(0, 0, size, 0);
    grad.addColorStop(0.0, '#4f6b28');
    grad.addColorStop(0.35, '#7c9b3e');
    grad.addColorStop(0.68, '#94ae48');
    grad.addColorStop(1.0, '#4a6424');
    gCol.fillStyle = grad; gCol.fillRect(0, 0, size, size);
    gBmp.fillStyle = '#808080'; gBmp.fillRect(0, 0, size, size);

    var prng = M.mulberry32(7603);
    for (var i = 0; i < 650; i++) {
      var x = prng() * size;
      gCol.fillStyle = prng() > 0.5 ? 'rgba(220, 232, 148, 0.09)' : 'rgba(32, 46, 16, 0.10)';
      gCol.fillRect(x, 0, 1.5, size);
    }

    [0.20, 0.52, 0.84].forEach(function (yF) {
      var ny = yF * size;
      gCol.fillStyle = '#33441a'; gCol.fillRect(0, ny - 5, size, 10);
      gCol.fillStyle = '#b4bd74'; gCol.fillRect(0, ny - 2, size, 4);
      gBmp.fillStyle = '#ececec'; gBmp.fillRect(0, ny - 4, size, 8);
      gBmp.fillStyle = '#363636'; gBmp.fillRect(0, ny + 4, size, 3);
    });

    return {
      map: toTexture(THREE, cCol, { srgb: true }, reg),
      bumpMap: toTexture(THREE, cBmp, { srgb: false }, reg)
    };
  }

  /* --------------------------------------------------------------------------
   * 8. 4x FINER BOTANICAL CANOPY TEXTURES (420–500 CRISP MINI-LEAVES & FLOWERS!)
   * -------------------------------------------------------------------------- */
  function drawFineTwigBranching(g, s, prng, strokeCol) {
    g.strokeStyle = strokeCol || '#3d2e1f';
    g.lineCap = 'round';
    var twigs = [
      [0.50, 0.94, 0.50, 0.34, 5.5],
      [0.50, 0.72, 0.24, 0.44, 3.6],
      [0.50, 0.66, 0.76, 0.42, 3.6],
      [0.50, 0.50, 0.28, 0.22, 2.8],
      [0.50, 0.46, 0.74, 0.20, 2.8],
      [0.24, 0.44, 0.14, 0.28, 1.8],
      [0.76, 0.42, 0.86, 0.26, 1.8]
    ];
    twigs.forEach(function (tw) {
      g.lineWidth = tw[4];
      g.beginPath();
      g.moveTo(tw[0] * s, tw[1] * s);
      g.quadraticCurveTo(
        (tw[0] + tw[2]) * 0.5 * s + (prng() - 0.5) * 20,
        (tw[1] + tw[3]) * 0.5 * s,
        tw[2] * s,
        tw[3] * s
      );
      g.stroke();
    });
  }

  function buildBanyanBoughTexture(THREE, reg) {
    var s = 512;
    var c = makeCanvas(s, s);
    var g = c.getContext('2d');
    var prng = M.mulberry32(7703);

    drawFineTwigBranching(g, s, prng, '#423221');

    for (var i = 0; i < 440; i++) {
      var angleRing = prng() * Math.PI * 2;
      var radDist = Math.pow(prng(), 0.62) * (s * 0.43);
      var lx = s * 0.50 + Math.cos(angleRing) * radDist;
      var ly = s * 0.47 + Math.sin(angleRing) * radDist * 0.88;
      var lSize = 6.5 + prng() * 7.5;
      var rot = angleRing + (prng() - 0.5) * 1.1;
      var depth = i / 440;

      g.save();
      g.translate(lx, ly);
      g.rotate(rot);

      var lGrad = g.createLinearGradient(-lSize, 0, lSize, 0);
      if (depth < 0.34) {
        lGrad.addColorStop(0.0, '#132710');
        lGrad.addColorStop(1.0, '#22411a');
      } else if (depth < 0.72) {
        lGrad.addColorStop(0.0, '#1f4018');
        lGrad.addColorStop(1.0, '#3d6b26');
      } else {
        lGrad.addColorStop(0.0, '#386323');
        lGrad.addColorStop(1.0, '#729936');
      }
      g.fillStyle = lGrad;
      g.beginPath();
      g.moveTo(-lSize * 0.88, 0);
      g.quadraticCurveTo(-lSize * 0.1, -lSize * 0.54, lSize * 0.94, 0);
      g.quadraticCurveTo(-lSize * 0.1, lSize * 0.54, -lSize * 0.88, 0);
      g.closePath();
      g.fill();

      if (depth > 0.55) {
        g.strokeStyle = 'rgba(182, 212, 108, 0.34)';
        g.lineWidth = 0.9;
        g.beginPath();
        g.moveTo(-lSize * 0.65, 0);
        g.lineTo(lSize * 0.76, 0);
        g.stroke();
      }
      g.restore();
    }

    return toTexture(THREE, c, { srgb: true, clamp: true }, reg);
  }

  function buildMangoBoughTexture(THREE, reg) {
    var s = 512;
    var c = makeCanvas(s, s);
    var g = c.getContext('2d');
    var prng = M.mulberry32(7823);

    drawFineTwigBranching(g, s, prng, '#3c2c1d');

    for (var cluster = 0; cluster < 42; cluster++) {
      var angC = prng() * Math.PI * 2;
      var radC = Math.pow(prng(), 0.65) * (s * 0.38);
      var cx = s * 0.50 + Math.cos(angC) * radC;
      var cy = s * 0.46 + Math.sin(angC) * radC * 0.86;
      var leavesInWhorl = 9 + Math.floor(prng() * 4);
      var isNewFlush = cluster > 31;

      for (var k = 0; k < leavesInWhorl; k++) {
        var ang = (k / leavesInWhorl) * Math.PI * 1.55 + 0.12 + (prng() - 0.5) * 0.30;
        var len = 18 + prng() * 14;
        var wid = 3.5 + prng() * 2.2;

        g.save();
        g.translate(cx, cy);
        g.rotate(ang);

        var grad = g.createLinearGradient(0, 0, len, 0);
        if (isNewFlush) {
          grad.addColorStop(0.0, '#5a4419');
          grad.addColorStop(0.55, '#9e6828');
          grad.addColorStop(1.0, '#c67c36');
        } else if (cluster < 14) {
          grad.addColorStop(0.0, '#142d12');
          grad.addColorStop(1.0, '#274d1d');
        } else {
          grad.addColorStop(0.0, '#20451b');
          grad.addColorStop(0.65, '#3b6d28');
          grad.addColorStop(1.0, '#699438');
        }

        g.fillStyle = grad;
        g.beginPath();
        g.moveTo(0, 0);
        g.quadraticCurveTo(len * 0.36, -wid, len, 0);
        g.quadraticCurveTo(len * 0.36, wid, 0, 0);
        g.closePath();
        g.fill();
        g.restore();
      }

      if (cluster > 26 && prng() < 0.42) {
        for (var b = 0; b < 6; b++) {
          g.fillStyle = 'rgba(248, 232, 168, 0.85)';
          g.beginPath();
          g.arc(cx + (prng() - 0.5) * 18, cy + (prng() - 0.5) * 18, 2.0 + prng() * 1.6, 0, Math.PI * 2);
          g.fill();
        }
      }
    }

    return toTexture(THREE, c, { srgb: true, clamp: true }, reg);
  }

  function buildSalCanopyTexture(THREE, reg) {
    var s = 512;
    var c = makeCanvas(s, s);
    var g = c.getContext('2d');
    var prng = M.mulberry32(7937);

    drawFineTwigBranching(g, s, prng, '#34281b');

    for (var i = 0; i < 480; i++) {
      var angle = prng() * Math.PI * 2;
      var rad = Math.pow(prng(), 0.65) * (s * 0.43);
      var lx = s * 0.5 + Math.cos(angle) * rad;
      var ly = s * 0.48 + Math.sin(angle) * rad * 0.85;
      var rx = 5.5 + prng() * 7.5;
      var ry = rx * 0.54;
      var t = i / 480;
      g.save();
      g.translate(lx, ly);
      g.rotate(prng() * Math.PI * 2);
      g.beginPath();
      g.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      g.fillStyle = t > 0.76 ? '#5d8a34' : (t > 0.40 ? '#2e5721' : '#152f13');
      g.fill();
      g.restore();
    }
    return toTexture(THREE, c, { srgb: true, clamp: true }, reg);
  }

  function buildPalashAmaltasBoughTexture(THREE, reg) {
    var s = 512;
    var c = makeCanvas(s, s);
    var g = c.getContext('2d');
    var prng = M.mulberry32(8009);

    drawFineTwigBranching(g, s, prng, '#3e2d1e');

    for (var i = 0; i < 310; i++) {
      var angle = prng() * Math.PI * 2;
      var rad = Math.pow(prng(), 0.64) * (s * 0.42);
      var lx = s * 0.5 + Math.cos(angle) * rad;
      var ly = s * 0.48 + Math.sin(angle) * rad * 0.86;
      var rx = 6 + prng() * 7;
      var t = i / 310;
      g.save();
      g.translate(lx, ly);
      g.rotate(prng() * Math.PI * 2);
      g.beginPath();
      g.ellipse(0, 0, rx, rx * 0.55, 0, 0, Math.PI * 2);
      g.fillStyle = t > 0.62 ? '#426f26' : '#1d3c16';
      g.fill();
      g.restore();
    }

    for (var fl = 0; fl < 190; fl++) {
      var angF = prng() * Math.PI * 2;
      var radF = Math.pow(prng(), 0.68) * (s * 0.41);
      var fx = s * 0.5 + Math.cos(angF) * radF;
      var fy = s * 0.47 + Math.sin(angF) * radF * 0.86;
      var fr = 5.5 + prng() * 5.5;
      var roll = prng();

      g.save();
      g.translate(fx, fy);
      g.rotate(prng() * Math.PI * 2);
      g.fillStyle = roll < 0.42
        ? '#e84c1e'
        : (roll < 0.78 ? '#f29022' : '#f7cf34');
      for (var p = 0; p < 5; p++) {
        g.rotate((Math.PI * 2) / 5);
        g.beginPath();
        g.ellipse(fr * 0.48, 0, fr * 0.52, fr * 0.28, 0, 0, Math.PI * 2);
        g.fill();
      }
      g.fillStyle = '#fde678';
      g.beginPath(); g.arc(0, 0, fr * 0.24, 0, Math.PI * 2); g.fill();
      g.restore();
    }

    return toTexture(THREE, c, { srgb: true, clamp: true }, reg);
  }

  function buildAshokaBlossomBoughTexture(THREE, reg) {
    var s = 512;
    var c = makeCanvas(s, s);
    var g = c.getContext('2d');
    var prng = M.mulberry32(8023);

    drawFineTwigBranching(g, s, prng, '#403021');

    for (var i = 0; i < 320; i++) {
      var angle = prng() * Math.PI * 2;
      var rad = Math.pow(prng(), 0.64) * (s * 0.42);
      var lx = s * 0.5 + Math.cos(angle) * rad;
      var ly = s * 0.48 + Math.sin(angle) * rad * 0.86;
      var rx = 5.5 + prng() * 7;
      var t = i / 320;
      g.save();
      g.translate(lx, ly);
      g.rotate(prng() * Math.PI * 2);
      g.beginPath();
      g.ellipse(0, 0, rx, rx * 0.52, 0, 0, Math.PI * 2);
      g.fillStyle = t > 0.64 ? '#4c7c2c' : '#204218';
      g.fill();
      g.restore();
    }

    for (var fl = 0; fl < 195; fl++) {
      var angF = prng() * Math.PI * 2;
      var radF = Math.pow(prng(), 0.68) * (s * 0.41);
      var fx = s * 0.5 + Math.cos(angF) * radF;
      var fy = s * 0.47 + Math.sin(angF) * radF * 0.86;
      var fr = 5.5 + prng() * 5.2;
      var roll = prng();

      g.save();
      g.translate(fx, fy);
      g.rotate(prng() * Math.PI * 2);
      g.fillStyle = roll < 0.40
        ? '#e86684'
        : (roll < 0.78 ? '#f29ab0' : '#f8d2dc');
      for (var p = 0; p < 5; p++) {
        g.rotate((Math.PI * 2) / 5);
        g.beginPath();
        g.ellipse(fr * 0.46, 0, fr * 0.50, fr * 0.30, 0, 0, Math.PI * 2);
        g.fill();
      }
      g.fillStyle = '#f6c854';
      g.beginPath(); g.arc(0, 0, fr * 0.24, 0, Math.PI * 2); g.fill();
      g.restore();
    }

    return toTexture(THREE, c, { srgb: true, clamp: true }, reg);
  }

  function buildBambooFoliageTexture(THREE, reg) {
    var s = 512;
    var c = makeCanvas(s, s);
    var g = c.getContext('2d');
    var prng = M.mulberry32(8039);

    for (var b = 0; b < 14; b++) {
      var bx = s * (0.14 + (b / 13) * 0.72);
      var by = s * (0.24 + prng() * 0.54);
      var dir = b < 7 ? -1 : 1;
      g.strokeStyle = '#506626'; g.lineWidth = 2.0;
      g.beginPath();
      g.moveTo(s * 0.5, s * 0.90);
      g.quadraticCurveTo(bx, by + 30, bx + dir * 56, by - 42);
      g.stroke();

      for (var l = 0; l < 18; l++) {
        var ang = (l / 17 - 0.5) * 1.45 + dir * 0.35;
        var len = 18 + prng() * 16;
        g.save();
        g.translate(bx + dir * 18 + (prng() - 0.5) * 28, by - prng() * 34);
        g.rotate(ang);
        g.fillStyle = prng() > 0.5 ? '#58822e' : '#7ea53e';
        g.beginPath();
        g.moveTo(0, 0);
        g.quadraticCurveTo(len * 0.4, -3.2, len, 0);
        g.quadraticCurveTo(len * 0.4, 3.2, 0, 0);
        g.fill();
        g.restore();
      }
    }
    return toTexture(THREE, c, { srgb: true, clamp: true }, reg);
  }

  function buildSwordFernTexture(THREE, reg) {
    var s = 512;
    var c = makeCanvas(s, s);
    var g = c.getContext('2d');
    var prng = M.mulberry32(8117);

    for (var f = 0; f < 16; f++) {
      var bx = s * (0.12 + (f / 15) * 0.76);
      var ang = -Math.PI * 0.5 + (f / 15 - 0.5) * 1.40 + (prng() - 0.5) * 0.16;
      var len = s * (0.45 + prng() * 0.40);

      g.save();
      g.translate(bx, s * 0.97);
      g.rotate(ang);
      g.strokeStyle = '#27451b';
      g.lineWidth = 2.4;
      g.beginPath(); g.moveTo(0, 0); g.lineTo(len, 0); g.stroke();

      var pinnae = Math.floor(len / 9);
      for (var k = 2; k < pinnae; k++) {
        var fx = k * 9;
        var taper = Math.sin((k / pinnae) * Math.PI);
        for (var side = -1; side <= 1; side += 2) {
          g.save();
          g.translate(fx, 0);
          g.rotate(side * 1.08);
          g.beginPath();
          g.ellipse(9 * taper, 0, 10 * taper, 3.2 * taper, 0, 0, Math.PI * 2);
          g.fillStyle = k > pinnae * 0.68 ? '#619036' : (k % 2 === 0 ? '#3d6d28' : '#254a1c');
          g.fill();
          g.restore();
        }
      }
      g.restore();
    }
    return toTexture(THREE, c, { srgb: true, clamp: true }, reg);
  }

  function buildLianaVineTexture(THREE, reg) {
    var s = 512;
    var c = makeCanvas(s, s);
    var g = c.getContext('2d');
    var prng = M.mulberry32(8209);

    for (var st = 0; st < 8; st++) {
      var bx = s * (0.10 + (st / 7) * 0.80) + (prng() - 0.5) * 16;
      var len = s * (0.62 + prng() * 0.34);
      var phase = prng() * Math.PI * 2;

      g.strokeStyle = '#3f2f1e';
      g.lineWidth = 3.5;
      g.beginPath();
      g.moveTo(bx, 0);
      for (var y = 0; y <= len; y += 10) {
        g.lineTo(bx + Math.sin(y * 0.024 + phase) * 18, y);
      }
      g.stroke();

      var steps = Math.floor(len / 10);
      for (var k = 1; k < steps; k++) {
        var ly = k * 10;
        var lx = bx + Math.sin(ly * 0.024 + phase) * 18;
        var taper = 1.0 - (k / steps) * 0.32;

        for (var side = -1; side <= 1; side += 2) {
          if (prng() > 0.78) continue;
          g.save();
          g.translate(lx + side * 2, ly);
          g.rotate(side * (0.62 + prng() * 0.45));
          var lw = 10 * taper;
          var lGrad = g.createLinearGradient(0, 0, lw * 1.4, 0);
          lGrad.addColorStop(0.0, '#1d3c18');
          lGrad.addColorStop(0.65, '#3b6a27');
          lGrad.addColorStop(1.0, '#71983d');
          g.fillStyle = lGrad;
          g.beginPath();
          g.moveTo(0, 0);
          g.quadraticCurveTo(lw * 0.6, -lw * 0.62, lw * 1.4, 0);
          g.quadraticCurveTo(lw * 0.6, lw * 0.62, 0, 0);
          g.closePath();
          g.fill();
          g.restore();
        }

        if (prng() < 0.20) {
          var fx = lx + (prng() - 0.5) * 18;
          var fy = ly + (prng() - 0.5) * 10;
          var fr = 5.5 + prng() * 3.5;
          g.fillStyle = prng() > 0.45 ? '#f6ebd2' : '#ee8ca2';
          for (var p = 0; p < 5; p++) {
            var pa = (p / 5) * Math.PI * 2;
            g.beginPath();
            g.arc(fx + Math.cos(pa) * fr * 0.5, fy + Math.sin(pa) * fr * 0.5, fr * 0.46, 0, Math.PI * 2);
            g.fill();
          }
          g.fillStyle = '#e5aa32';
          g.beginPath(); g.arc(fx, fy, fr * 0.28, 0, Math.PI * 2); g.fill();
        }
      }
    }
    return toTexture(THREE, c, { srgb: true, clamp: true }, reg);
  }

  function buildForestGrassTexture(THREE, reg) {
    var s = 512;
    var c = makeCanvas(s, s);
    var g = c.getContext('2d');
    var prng = M.mulberry32(8317);

    for (var i = 0; i < 72; i++) {
      var bx = s * (0.05 + prng() * 0.90);
      var h = s * (0.30 + prng() * 0.58);
      var bend = (prng() - 0.5) * 110;
      var w = 3.0 + prng() * 3.5;
      var gr = g.createLinearGradient(bx, s, bx + bend, s - h);
      gr.addColorStop(0.0, '#193213');
      gr.addColorStop(0.50, '#3a6b24');
      gr.addColorStop(1.0, prng() > 0.30 ? '#79a33d' : '#a8a64a');

      g.fillStyle = gr;
      g.beginPath();
      g.moveTo(bx - w, s);
      g.quadraticCurveTo(bx + bend * 0.35, s - h * 0.55, bx + bend, s - h);
      g.quadraticCurveTo(bx + bend * 0.35 + w * 0.5, s - h * 0.55, bx + w, s);
      g.closePath();
      g.fill();
    }
    return toTexture(THREE, c, { srgb: true, clamp: true }, reg);
  }

  function buildWildFlowerTexture(THREE, reg) {
    var s = 512;
    var c = makeCanvas(s, s);
    var g = c.getContext('2d');
    var prng = M.mulberry32(8429);

    for (var bs = 0; bs < 26; bs++) {
      var bx0 = s * (0.10 + prng() * 0.80);
      var by0 = s * (0.36 + prng() * 0.56);
      var br = 18 + prng() * 22;
      g.fillStyle = bs % 2 === 0 ? '#244a1c' : '#3a6b26';
      g.beginPath(); g.ellipse(bx0, by0, br, br * 0.72, prng() * Math.PI, 0, Math.PI * 2); g.fill();
    }

    for (var st = 0; st < 22; st++) {
      var bx = s * (0.10 + (st / 21) * 0.80);
      var topY = s * (0.14 + prng() * 0.42);
      var topX = bx + (prng() - 0.5) * 60;

      g.strokeStyle = '#315821'; g.lineWidth = 3.0;
      g.beginPath(); g.moveTo(bx, s); g.quadraticCurveTo((bx + topX) * 0.5, (s + topY) * 0.5, topX, topY); g.stroke();

      for (var l = 0; l < 3; l++) {
        var t = 0.35 + l * 0.22;
        var lx = lerp(bx, topX, t), ly = lerp(s, topY, t);
        g.save();
        g.translate(lx, ly);
        g.rotate((l % 2 === 0 ? 1 : -1) * 0.72);
        g.fillStyle = '#3d7028';
        g.beginPath(); g.ellipse(12, 0, 14, 5.5, 0, 0, Math.PI * 2); g.fill();
        g.restore();
      }

      var palRoll = prng();
      var petalCol = palRoll < 0.28
        ? '#e8581c'
        : (palRoll < 0.56 ? '#9a6be2'
        : (palRoll < 0.80 ? '#f07ca0' : '#f6d438'));

      var fr = 10 + prng() * 8;
      for (var pt = 0; pt < 6; pt++) {
        var pa = (pt / 6) * Math.PI * 2 + prng() * 0.2;
        g.beginPath();
        g.arc(topX + Math.cos(pa) * fr * 0.54, topY + Math.sin(pa) * fr * 0.54, fr * 0.48, 0, Math.PI * 2);
        g.fillStyle = petalCol;
        g.fill();
      }
      g.beginPath(); g.arc(topX, topY, fr * 0.32, 0, Math.PI * 2);
      g.fillStyle = palRoll > 0.78 ? '#d16b14' : '#fae078';
      g.fill();
    }
    return toTexture(THREE, c, { srgb: true, clamp: true }, reg);
  }

  function buildRiverReedTexture(THREE, reg) {
    var s = 512;
    var c = makeCanvas(s, s);
    var g = c.getContext('2d');
    var prng = M.mulberry32(8467);

    for (var i = 0; i < 24; i++) {
      var bx = s * (0.12 + (i / 23) * 0.76);
      var h = s * (0.48 + prng() * 0.46);
      var bend = (prng() - 0.5) * 85;
      g.strokeStyle = i % 2 === 0 ? '#2b5220' : '#4a762b';
      g.lineWidth = 4.0;
      g.beginPath();
      g.moveTo(bx, s);
      g.quadraticCurveTo(bx + bend * 0.4, s - h * 0.55, bx + bend, s - h);
      g.stroke();

      if (i % 3 === 0) {
        g.strokeStyle = 'rgba(228, 214, 172, 0.85)';
        g.lineWidth = 1.6;
        for (var pl = 0; pl < 8; pl++) {
          g.beginPath();
          g.moveTo(bx + bend, s - h);
          g.lineTo(bx + bend + (prng() - 0.5) * 28, s - h - 18 - prng() * 24);
          g.stroke();
        }
      }
    }
    return toTexture(THREE, c, { srgb: true, clamp: true }, reg);
  }

  function buildLotusPadTexture(THREE, reg) {
    var s = 512;
    var c = makeCanvas(s, s);
    var g = c.getContext('2d');
    var cx = s * 0.5, cy = s * 0.5, r = s * 0.45;

    var grad = g.createRadialGradient(cx, cy, r * 0.08, cx, cy, r);
    grad.addColorStop(0.0, '#5a8a38');
    grad.addColorStop(0.74, '#2d5c22');
    grad.addColorStop(1.0, '#1e4017');

    g.fillStyle = grad;
    g.beginPath();
    g.moveTo(cx, cy);
    g.arc(cx, cy, r, 0.28, Math.PI * 2 - 0.14);
    g.closePath();
    g.fill();

    g.strokeStyle = 'rgba(146, 192, 92, 0.46)';
    g.lineWidth = 2.0;
    for (var i = 0; i < 16; i++) {
      var a = 0.40 + (i / 16) * (Math.PI * 1.75);
      g.beginPath();
      g.moveTo(cx, cy);
      g.lineTo(cx + Math.cos(a) * r * 0.89, cy + Math.sin(a) * r * 0.89);
      g.stroke();
    }
    return toTexture(THREE, c, { srgb: true, clamp: true }, reg);
  }

  /* --------------------------------------------------------------------------
   * 9. FRUITS & STORYTELLING CRAFT PBRs
   * -------------------------------------------------------------------------- */
  function buildRipeMangoTexture(THREE, reg) {
    var s = 256;
    var c = makeCanvas(s, s);
    var g = c.getContext('2d');
    var grad = g.createLinearGradient(0, 0, 0, s);
    grad.addColorStop(0.0, '#cf3d1e');
    grad.addColorStop(0.38, '#ee8822');
    grad.addColorStop(0.75, '#f2ba30');
    grad.addColorStop(1.0, '#9ba336');
    g.fillStyle = grad; g.fillRect(0, 0, s, s);

    var prng = M.mulberry32(8521);
    for (var i = 0; i < 420; i++) {
      g.fillStyle = prng() > 0.5 ? 'rgba(120, 48, 12, 0.14)' : 'rgba(255, 224, 132, 0.15)';
      g.beginPath();
      g.arc(prng() * s, prng() * s, 1.0 + prng() * 1.5, 0, Math.PI * 2);
      g.fill();
    }
    return toTexture(THREE, c, { srgb: true, clamp: true }, reg);
  }

  function buildWickerBasketSet(THREE, size, reg) {
    var cCol = makeCanvas(size, size);
    var cBmp = makeCanvas(size, size);
    var cRgh = makeCanvas(size, size);
    var gCol = cCol.getContext('2d');
    var gBmp = cBmp.getContext('2d');
    var gRgh = cRgh.getContext('2d');
    var imgC = gCol.createImageData(size, size);
    var imgB = gBmp.createImageData(size, size);
    var imgR = gRgh.createImageData(size, size);
    var dC = imgC.data, dB = imgB.data, dR = imgR.data;

    for (var y = 0; y < size; y++) {
      var v = y / size;
      for (var x = 0; x < size; x++) {
        var u = x / size, idx = (y * size + x) * 4;
        var cellX = Math.floor(u * 14), cellY = Math.floor(v * 9);
        var fx = (u * 14) - cellX, fy = (v * 9) - cellY;
        var isHoriz = (cellX + cellY) % 2 === 0;
        var arch = isHoriz ? Math.sin(fx * Math.PI) : Math.sin(fy * Math.PI);
        var reedGrain = hash2(x, y, 8609) * 0.14;

        dC[idx] = lerp(80, 166, arch * 0.8 + reedGrain) | 0;
        dC[idx + 1] = lerp(56, 122, arch * 0.8 + reedGrain) | 0;
        dC[idx + 2] = lerp(28, 66, arch * 0.8 + reedGrain) | 0;
        dC[idx + 3] = 255;

        var bB = (clamp01(0.25 + arch * 0.65 + reedGrain * 0.4) * 255) | 0;
        dB[idx] = dB[idx + 1] = dB[idx + 2] = bB; dB[idx + 3] = 255;
        var rB = (clamp01(0.90 - arch * 0.08) * 255) | 0;
        dR[idx] = dR[idx + 1] = dR[idx + 2] = rB; dR[idx + 3] = 255;
      }
    }
    gCol.putImageData(imgC, 0, 0);
    gBmp.putImageData(imgB, 0, 0);
    gRgh.putImageData(imgR, 0, 0);
    return {
      map: toTexture(THREE, cCol, { srgb: true }, reg),
      bumpMap: toTexture(THREE, cBmp, { srgb: false }, reg),
      roughnessMap: toTexture(THREE, cRgh, { srgb: false }, reg)
    };
  }

  function buildAgedCopperSet(THREE, size, reg) {
    var cCol = makeCanvas(size, size);
    var cBmp = makeCanvas(size, size);
    var cRgh = makeCanvas(size, size);
    var gCol = cCol.getContext('2d');
    var gBmp = cBmp.getContext('2d');
    var gRgh = cRgh.getContext('2d');
    var imgC = gCol.createImageData(size, size);
    var imgB = gBmp.createImageData(size, size);
    var imgR = gRgh.createImageData(size, size);
    var dC = imgC.data, dB = imgB.data, dR = imgR.data;

    for (var y = 0; y < size; y++) {
      var v = y / size;
      for (var x = 0; x < size; x++) {
        var u = x / size, idx = (y * size + x) * 4;
        var hammer = tileFbm2D(u, v, 14, 3, 8713);
        dC[idx] = lerp(142, 208, hammer) | 0;
        dC[idx + 1] = lerp(78, 124, hammer) | 0;
        dC[idx + 2] = lerp(44, 74, hammer) | 0;
        dC[idx + 3] = 255;
        dB[idx] = dB[idx + 1] = dB[idx + 2] = (hammer * 255) | 0; dB[idx + 3] = 255;
        dR[idx] = dR[idx + 1] = dR[idx + 2] = (lerp(0.34, 0.56, 1.0 - hammer) * 255) | 0; dR[idx + 3] = 255;
      }
    }
    gCol.putImageData(imgC, 0, 0);
    gBmp.putImageData(imgB, 0, 0);
    gRgh.putImageData(imgR, 0, 0);
    return {
      map: toTexture(THREE, cCol, { srgb: true }, reg),
      bumpMap: toTexture(THREE, cBmp, { srgb: false }, reg),
      roughnessMap: toTexture(THREE, cRgh, { srgb: false }, reg)
    };
  }

  /* --------------------------------------------------------------------------
   * 10. ATMOSPHERE: MIST, 64x64 GAUSSIAN, PETAL SPRITE & HIMALAYAN SKIES
   * -------------------------------------------------------------------------- */
  function buildMistPuffTexture(THREE, reg) {
    var s = 512;
    var c = makeCanvas(s, s);
    var g = c.getContext('2d');
    var img = g.createImageData(s, s);
    var d = img.data;

    for (var y = 0; y < s; y++) {
      var v = y / s, dy = (v - 0.5) * 2.0;
      for (var x = 0; x < s; x++) {
        var u = x / s, dx = (u - 0.5) * 2.0;
        var idx = (y * s + x) * 4;
        var rad = Math.sqrt(dx * dx + dy * dy);
        var billow = fbm2D(u * 4.5 + 1.4, v * 4.5 + 2.8, 4, 8807);
        var env = smoothstep(0.92, 0.12, rad + (billow - 0.5) * 0.34);
        var alpha = clamp01(env * (0.34 + billow * 0.40));
        d[idx] = 236; d[idx + 1] = 246; d[idx + 2] = 248;
        d[idx + 3] = (alpha * 255) | 0;
      }
    }
    g.putImageData(img, 0, 0);
    return toTexture(THREE, c, { srgb: true, clamp: true }, reg);
  }

  function buildGaussianSpriteTexture(THREE, reg) {
    var s = 64;
    var c = makeCanvas(s, s);
    var g = c.getContext('2d');
    var grad = g.createRadialGradient(s * 0.5, s * 0.5, 0, s * 0.5, s * 0.5, s * 0.49);
    grad.addColorStop(0.0, 'rgba(255, 255, 255, 1.0)');
    grad.addColorStop(0.32, 'rgba(255, 255, 255, 0.65)');
    grad.addColorStop(0.68, 'rgba(255, 255, 255, 0.18)');
    grad.addColorStop(1.0, 'rgba(255, 255, 255, 0.0)');
    g.fillStyle = grad; g.fillRect(0, 0, s, s);
    return toTexture(THREE, c, { srgb: true, clamp: true }, reg);
  }

  /* NEW: Crisp 64x64 Curved Blossom Petal Sprite (vertex-tinted for Palash/Ashoka/Champa!) */
  function buildPetalSpriteTexture(THREE, reg) {
    var s = 64;
    var c = makeCanvas(s, s);
    var g = c.getContext('2d');
    g.save();
    g.translate(s * 0.5, s * 0.5);
    g.rotate(-0.42);
    var grad = g.createLinearGradient(-18, -10, 18, 10);
    grad.addColorStop(0.0, 'rgba(255, 255, 255, 0.96)');
    grad.addColorStop(0.6, 'rgba(255, 245, 238, 0.94)');
    grad.addColorStop(1.0, 'rgba(230, 210, 200, 0.85)');
    g.fillStyle = grad;
    g.beginPath();
    g.moveTo(-20, 2);
    g.quadraticCurveTo(-4, -18, 22, -2);
    g.quadraticCurveTo(4, 18, -20, 2);
    g.closePath();
    g.fill();
    g.restore();
    return toTexture(THREE, c, { srgb: true, clamp: true }, reg);
  }

  function buildSkyPanoramaTexture(THREE, moodKey, reg) {
    var w = 2048, h = 1024;
    var c = makeCanvas(w, h);
    var g = c.getContext('2d');
    var img = g.createImageData(w, h);
    var d = img.data;

    var pal;
    if (moodKey === 'madhyahna_deep') {
      pal = {
        zenith: [22, 82, 168],
        mid: [78, 152, 214],
        horizon: [194, 228, 240],
        ground: [28, 56, 40],
        cloudLit: [255, 252, 244],
        cloudShadow: [132, 168, 198],
        sunTint: [255, 246, 210],
        sunU: 0.42,
        sunElev: 0.24,
        seed: 9109
      };
    } else if (moodKey === 'shraap_eclipse') {
      pal = {
        zenith: [10, 20, 48],
        mid: [24, 52, 88],
        horizon: [72, 114, 146],
        ground: [12, 24, 24],
        cloudLit: [148, 178, 212],
        cloudShadow: [30, 46, 72],
        sunTint: [176, 214, 244],
        sunU: 0.42,
        sunElev: 0.14,
        seed: 9221
      };
    } else {
      pal = {
        zenith: [24, 72, 148],
        mid: [88, 152, 204],
        horizon: [252, 214, 154],
        ground: [28, 54, 42],
        cloudLit: [255, 236, 192],
        cloudShadow: [118, 146, 184],
        sunTint: [255, 216, 134],
        sunU: 0.42,
        sunElev: 0.13,
        seed: 9011
      };
    }

    for (var y = 0; y < h; y++) {
      var v = y / h;
      var elev = 0.5 - v;

      var baseR, baseG, baseB;
      if (elev >= 0.0) {
        var tSky = elev * 2.0;
        if (tSky < 0.30) {
          var k0 = smoothstep(0.0, 0.30, tSky);
          baseR = lerp(pal.horizon[0], pal.mid[0], k0);
          baseG = lerp(pal.horizon[1], pal.mid[1], k0);
          baseB = lerp(pal.horizon[2], pal.mid[2], k0);
        } else {
          var k1 = smoothstep(0.30, 1.0, tSky);
          baseR = lerp(pal.mid[0], pal.zenith[0], k1);
          baseG = lerp(pal.mid[1], pal.zenith[1], k1);
          baseB = lerp(pal.mid[2], pal.zenith[2], k1);
        }
      } else {
        var tDown = smoothstep(0.0, 0.42, -elev);
        baseR = lerp(pal.horizon[0], pal.ground[0], tDown);
        baseG = lerp(pal.horizon[1], pal.ground[1], tDown);
        baseB = lerp(pal.horizon[2], pal.ground[2], tDown);
      }

      for (var x = 0; x < w; x++) {
        var u = x / w;
        var idx = (y * w + x) * 4;
        var r = baseR, gr = baseG, b = baseB;

        var sunAngDist = Math.abs(((u - pal.sunU + 1.5) % 1.0) - 0.5);
        var sunProx = Math.exp(-sunAngDist * 5.2) * Math.exp(-Math.abs(elev - pal.sunElev) * 5.0);
        r = lerp(r, pal.sunTint[0], sunProx * 0.56);
        gr = lerp(gr, pal.sunTint[1], sunProx * 0.50);
        b = lerp(b, pal.sunTint[2], sunProx * 0.36);

        if (elev > 0.01 && elev < 0.34) {
          var cBand = smoothstep(0.01, 0.06, elev) * (1.0 - smoothstep(0.16, 0.34, elev));
          var cNoise = tileFbm2D(u, clamp01(elev * 3.2), 6, 4, pal.seed);
          var cMask = clamp01((cNoise - 0.48) * 3.2) * cBand;
          var cTopLit = clamp01((elev * 4.0) + (cNoise - 0.4) * 0.5);
          r = lerp(r, lerp(pal.cloudShadow[0], pal.cloudLit[0], cTopLit), cMask * 0.62);
          gr = lerp(gr, lerp(pal.cloudShadow[1], pal.cloudLit[1], cTopLit), cMask * 0.62);
          b = lerp(b, lerp(pal.cloudShadow[2], pal.cloudLit[2], cTopLit), cMask * 0.62);
        }

        var d1 = hash2(x, y, pal.seed + 901) - 0.5;
        var d2 = hash2(x + 17, y + 31, pal.seed + 919) - 0.5;
        var dither = (d1 + d2) * 1.8;

        d[idx] = Math.max(0, Math.min(255, Math.round(r + dither)));
        d[idx + 1] = Math.max(0, Math.min(255, Math.round(gr + dither)));
        d[idx + 2] = Math.max(0, Math.min(255, Math.round(b + dither)));
        d[idx + 3] = 255;
      }
    }

    g.putImageData(img, 0, 0);
    var tex = toTexture(THREE, c, { srgb: true, clamp: false }, reg);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    return tex;
  }

  /* --------------------------------------------------------------------------
   * 11. MASTER PBR MATERIAL & TEXTURE KIT FACTORY
   * -------------------------------------------------------------------------- */
  function createKit(THREE) {
    var textures = [];
    var materials = [];
    var skyCache = {};

    var windUniforms = {
      uWindTime: { value: 0 },
      uWindStrength: { value: 1.0 }
    };

    function regMat(m) {
      materials.push(m);
      return m;
    }

    var floorSet = buildForestFloorSet(THREE, 1024, 7001, textures);
    var mountainSet = buildDistantMountainSet(THREE, 1024, 7089, textures);
    var mossRockSet = buildMossRockSet(THREE, 512, 7307, false, textures);
    var wetRockSet = buildMossRockSet(THREE, 512, 7351, true, textures);
    var shrineSet = buildShrineCarvedStoneSet(THREE, 512, textures);
    var steleSet = buildVanBrandSteleSet(THREE, textures);
    var banyanBarkSet = buildTreeBarkSet(THREE, 512, 7643, true, textures);
    var mangoBarkSet = buildTreeBarkSet(THREE, 512, 7681, false, textures);
    var bambooSet = buildBambooCulmSet(THREE, 256, textures);
    var wickerSet = buildWickerBasketSet(THREE, 256, textures);
    var copperSet = buildAgedCopperSet(THREE, 256, textures);

    var banyanBoughTex = buildBanyanBoughTexture(THREE, textures);
    var mangoBoughTex = buildMangoBoughTexture(THREE, textures);
    var salCanopyTex = buildSalCanopyTexture(THREE, textures);
    var palashAmaltasTex = buildPalashAmaltasBoughTexture(THREE, textures);
    var ashokaBlossomTex = buildAshokaBlossomBoughTexture(THREE, textures);
    var bambooFoliageTex = buildBambooFoliageTexture(THREE, textures);
    var swordFernTex = buildSwordFernTexture(THREE, textures);
    var lianaVineTex = buildLianaVineTexture(THREE, textures);
    var forestGrassTex = buildForestGrassTexture(THREE, textures);
    var wildFlowerTex = buildWildFlowerTexture(THREE, textures);
    var riverReedTex = buildRiverReedTexture(THREE, textures);
    var lotusPadTex = buildLotusPadTexture(THREE, textures);
    var ripeMangoTex = buildRipeMangoTexture(THREE, textures);

    var mistPuffTex = buildMistPuffTexture(THREE, textures);
    var gaussianSpriteTex = buildGaussianSpriteTexture(THREE, textures);
    var petalSpriteTex = buildPetalSpriteTexture(THREE, textures);

    var mats = {
      forestFloorMat: regMat(new THREE.MeshStandardMaterial({
        map: floorSet.map,
        bumpMap: floorSet.bumpMap,
        bumpScale: 0.16,
        roughnessMap: floorSet.roughnessMap,
        roughness: 0.94,
        metalness: 0.0,
        vertexColors: true,
        envMapIntensity: 0.16
      })),

      distantMountainMat: regMat(new THREE.MeshStandardMaterial({
        map: mountainSet.map,
        bumpMap: mountainSet.bumpMap,
        bumpScale: 0.22,
        roughnessMap: mountainSet.roughnessMap,
        roughness: 0.92,
        metalness: 0.02,
        vertexColors: true,
        envMapIntensity: 0.24
      })),

      mossRockMat: regMat(new THREE.MeshStandardMaterial({
        map: mossRockSet.map,
        bumpMap: mossRockSet.bumpMap,
        bumpScale: 0.16,
        roughnessMap: mossRockSet.roughnessMap,
        roughness: 0.92,
        metalness: 0.02,
        vertexColors: true,
        envMapIntensity: 0.18
      })),

      wetStreamRockMat: regMat(new THREE.MeshStandardMaterial({
        map: wetRockSet.map,
        bumpMap: wetRockSet.bumpMap,
        bumpScale: 0.15,
        roughnessMap: wetRockSet.roughnessMap,
        roughness: 0.44,
        metalness: 0.04,
        vertexColors: true,
        envMapIntensity: 0.44
      })),

      shrineCarvedStoneMat: regMat(new THREE.MeshStandardMaterial({
        map: shrineSet.map,
        bumpMap: shrineSet.bumpMap,
        bumpScale: 0.12,
        roughnessMap: shrineSet.roughnessMap,
        roughness: 0.88,
        metalness: 0.02,
        envMapIntensity: 0.20
      })),

      vanBrandSteleMat: regMat(new THREE.MeshStandardMaterial({
        map: steleSet.map,
        bumpMap: steleSet.bumpMap,
        bumpScale: 0.09,
        roughnessMap: steleSet.roughnessMap,
        roughness: 0.86,
        metalness: 0.04,
        envMapIntensity: 0.22
      })),

      banyanBarkMat: regMat(new THREE.MeshStandardMaterial({
        map: banyanBarkSet.map,
        bumpMap: banyanBarkSet.bumpMap,
        bumpScale: 0.18,
        roughnessMap: banyanBarkSet.roughnessMap,
        roughness: 0.94,
        metalness: 0.0,
        envMapIntensity: 0.14
      })),

      mangoBarkMat: regMat(new THREE.MeshStandardMaterial({
        map: mangoBarkSet.map,
        bumpMap: mangoBarkSet.bumpMap,
        bumpScale: 0.16,
        roughnessMap: mangoBarkSet.roughnessMap,
        roughness: 0.93,
        metalness: 0.0,
        envMapIntensity: 0.14
      })),

      aerialRootMat: regMat(new THREE.MeshStandardMaterial({
        color: 0x5d4732,
        bumpMap: banyanBarkSet.bumpMap,
        bumpScale: 0.10,
        roughness: 0.90,
        metalness: 0.0,
        envMapIntensity: 0.14
      })),

      bambooCulmMat: regMat(new THREE.MeshStandardMaterial({
        map: bambooSet.map,
        bumpMap: bambooSet.bumpMap,
        bumpScale: 0.07,
        roughness: 0.62,
        metalness: 0.0,
        envMapIntensity: 0.24
      })),

      banyanBoughMat: regMat(attachForestWindShader(new THREE.MeshStandardMaterial({
        map: banyanBoughTex,
        alphaTest: 0.34,
        transparent: false,
        side: THREE.DoubleSide,
        roughness: 0.72,
        metalness: 0.0,
        envMapIntensity: 0.24
      }), windUniforms, 'canopy')),

      mangoBoughMat: regMat(attachForestWindShader(new THREE.MeshStandardMaterial({
        map: mangoBoughTex,
        alphaTest: 0.34,
        transparent: false,
        side: THREE.DoubleSide,
        roughness: 0.70,
        metalness: 0.0,
        envMapIntensity: 0.24
      }), windUniforms, 'canopy')),

      salCanopyMat: regMat(attachForestWindShader(new THREE.MeshStandardMaterial({
        map: salCanopyTex,
        alphaTest: 0.34,
        transparent: false,
        side: THREE.DoubleSide,
        roughness: 0.76,
        metalness: 0.0,
        envMapIntensity: 0.20
      }), windUniforms, 'canopy')),

      palashAmaltasBoughMat: regMat(attachForestWindShader(new THREE.MeshStandardMaterial({
        map: palashAmaltasTex,
        alphaTest: 0.34,
        transparent: false,
        side: THREE.DoubleSide,
        roughness: 0.68,
        metalness: 0.0,
        envMapIntensity: 0.24
      }), windUniforms, 'canopy')),

      ashokaBlossomBoughMat: regMat(attachForestWindShader(new THREE.MeshStandardMaterial({
        map: ashokaBlossomTex,
        alphaTest: 0.34,
        transparent: false,
        side: THREE.DoubleSide,
        roughness: 0.68,
        metalness: 0.0,
        envMapIntensity: 0.24
      }), windUniforms, 'canopy')),

      bambooFoliageMat: regMat(attachForestWindShader(new THREE.MeshStandardMaterial({
        map: bambooFoliageTex,
        alphaTest: 0.32,
        transparent: false,
        side: THREE.DoubleSide,
        roughness: 0.72,
        metalness: 0.0,
        envMapIntensity: 0.22
      }), windUniforms, 'canopy')),

      swordFernMat: regMat(attachForestWindShader(new THREE.MeshStandardMaterial({
        map: swordFernTex,
        alphaTest: 0.34,
        transparent: false,
        side: THREE.DoubleSide,
        roughness: 0.74,
        metalness: 0.0,
        envMapIntensity: 0.20
      }), windUniforms, 'ground')),

      lianaVineMat: regMat(attachForestWindShader(new THREE.MeshStandardMaterial({
        map: lianaVineTex,
        alphaTest: 0.34,
        transparent: false,
        side: THREE.DoubleSide,
        roughness: 0.72,
        metalness: 0.0,
        envMapIntensity: 0.22
      }), windUniforms, 'liana')),

      forestGrassMat: regMat(attachForestWindShader(new THREE.MeshStandardMaterial({
        map: forestGrassTex,
        alphaTest: 0.32,
        transparent: false,
        side: THREE.DoubleSide,
        roughness: 0.78,
        metalness: 0.0,
        envMapIntensity: 0.18
      }), windUniforms, 'ground')),

      wildFlowerMat: regMat(attachForestWindShader(new THREE.MeshStandardMaterial({
        map: wildFlowerTex,
        alphaTest: 0.32,
        transparent: false,
        side: THREE.DoubleSide,
        roughness: 0.68,
        metalness: 0.0,
        envMapIntensity: 0.22
      }), windUniforms, 'ground')),

      riverReedMat: regMat(attachForestWindShader(new THREE.MeshStandardMaterial({
        map: riverReedTex,
        alphaTest: 0.32,
        transparent: false,
        side: THREE.DoubleSide,
        roughness: 0.76,
        metalness: 0.0,
        envMapIntensity: 0.20
      }), windUniforms, 'ground')),

      lotusPadMat: regMat(new THREE.MeshStandardMaterial({
        map: lotusPadTex,
        alphaTest: 0.35,
        transparent: false,
        side: THREE.DoubleSide,
        roughness: 0.58,
        metalness: 0.0,
        envMapIntensity: 0.28
      })),

      lotusBloomMat: regMat(new THREE.MeshStandardMaterial({
        color: 0xf293aa,
        roughness: 0.52,
        metalness: 0.0,
        envMapIntensity: 0.24
      })),

      ripeMangoMat: regMat(new THREE.MeshStandardMaterial({
        map: ripeMangoTex,
        roughness: 0.42,
        metalness: 0.0,
        envMapIntensity: 0.32
      })),

      kadambaFruitMat: regMat(new THREE.MeshStandardMaterial({
        color: 0xeea428,
        roughness: 0.66,
        metalness: 0.0,
        envMapIntensity: 0.24
      })),

      wovenBasketMat: regMat(new THREE.MeshStandardMaterial({
        map: wickerSet.map,
        bumpMap: wickerSet.bumpMap,
        bumpScale: 0.11,
        roughnessMap: wickerSet.roughnessMap,
        roughness: 0.88,
        metalness: 0.0,
        envMapIntensity: 0.18
      })),

      agedCopperMat: regMat(new THREE.MeshStandardMaterial({
        map: copperSet.map,
        bumpMap: copperSet.bumpMap,
        bumpScale: 0.04,
        roughnessMap: copperSet.roughnessMap,
        roughness: 0.42,
        metalness: 0.74,
        envMapIntensity: 0.56
      })),

      terracottaMat: regMat(new THREE.MeshStandardMaterial({
        color: 0xb45638,
        roughness: 0.84,
        metalness: 0.02,
        envMapIntensity: 0.20
      }))
    };

    function getSkyTexture(moodKey) {
      var key = moodKey || 'pratah_kiran';
      if (!skyCache[key]) {
        skyCache[key] = buildSkyPanoramaTexture(THREE, key, textures);
      }
      return skyCache[key];
    }

    function dispose() {
      for (var i = 0; i < materials.length; i++) {
        if (materials[i] && typeof materials[i].dispose === 'function') materials[i].dispose();
      }
      for (var j = 0; j < textures.length; j++) {
        if (textures[j] && typeof textures[j].dispose === 'function') textures[j].dispose();
      }
      materials.length = 0;
      textures.length = 0;
      skyCache = {};
    }

    return {
      mats: mats,
      windUniforms: windUniforms,
      tex: {
        mistPuffTex: mistPuffTex,
        gaussianSpriteTex: gaussianSpriteTex,
        petalSpriteTex: petalSpriteTex,
        getSkyTexture: getSkyTexture
      },
      utils: {
        fbm2D: fbm2D,
        ridgedFbm2D: ridgedFbm2D,
        toIndexedSmoothGeometry: toIndexedSmoothGeometry,
        recomputeBoxProjectedUVs: recomputeBoxProjectedUVs,
        lin3: lin3,
        hash2: hash2,
        lerp: lerp,
        clamp01: clamp01,
        smoothstep: smoothstep
      },
      dispose: dispose
    };
  }

  /* --------------------------------------------------------------------------
   * 12. REGISTER SUBMODULE (Acode HTTP + MT Manager Auto-Loader Compatible!)
   * -------------------------------------------------------------------------- */
  var api = {
    version: '2.1.0',
    createKit: createKit
  };

  STUDIO._VanTextures = api;

  if (typeof STUDIO.registerModule === 'function') {
    STUDIO.registerModule('world_07a_van_textures', api);
  } else if (STUDIO.events && typeof STUDIO.events.emit === 'function') {
    STUDIO.events.emit('module:registered', { id: 'world_07a_van_textures', module: api });
  }
})(window);