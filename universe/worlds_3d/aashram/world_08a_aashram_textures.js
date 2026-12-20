/* ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO
 * WORLD #8: VEDIC RISHI TAPOVAN AASHRAM
 * FILE 1 OF 5: world_08a_aashram_textures.js (v2.0 — Real-Life Detailed PBRs)
 * ----------------------------------------------------------------------------
 * Path: universe/worlds_3d/aashram/world_08a_aashram_textures.js
 * Namespace: STUDIO._AashramTextures
 *
 * v2.0 REALISTIC DETAIL UPGRADES (STRICTLY ZERO normalMap!):
 *   • Lush Deep Emerald & Vibrant Green Foliage (banyanBoughMat, woodlandCanopyMat,
 *     bananaLeafMat) -> ZERO pale white/cream or dead brown leaves!
 *   • Flowing Golden Pual Straw Thatch (thatchRoofMat) -> Continuous fine hair-like
 *     bundled straw fibers (ZERO dark chocolate brick-tile stripes!)
 *   • Real Hand-Thrown Mitti-ke-Matka Texture (terracottaMat) -> Kiln-smoked base,
 *     warm earthen clay belly & subtle traditional white Khadiya rim dots!
 *   • Natural Shaded Gau-Mata Cow Coat Textures (cowWhiteMat & cowBrownMat) ->
 *     Warm cream-ivory & rich Gir-chestnut coats w/ soft fur grain (NO flat plastic!)
 *   • Fibrous Banana Pseudostem Bark (bananaStemMat) -> Layered dark green-brown
 *     sheath fibers (NO green PVC pipe!)
 *   • Rustic Warm Weathered Fieldstone Masonry (stoneMasonryMat) -> Mossy aged
 *     earthy stone blocks (NO bright grey cement ring!)
 *   • Clean Boundary Shilalekh: 'T H E   U N T O L D   V E R S E' (ZERO ✦!)
 * ============================================================================ */
(function (global) {
  'use strict';

  var STUDIO = global.UNTOLD_STUDIO;
  if (!STUDIO) {
    throw new Error('[world_08a_aashram_textures] UNTOLD_STUDIO core not loaded!');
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
    var sx = u * freq, sy = v * freq;
    var ix = Math.floor(sx), iy = Math.floor(sy);
    var fx = sx - ix, fy = sy - iy;
    var d1 = 8.0, d2 = 8.0, cellId = 0.5;
    for (var oy = -1; oy <= 1; oy++) {
      var cy = (((iy + oy) % freq) + freq) % freq;
      for (var ox = -1; ox <= 1; ox++) {
        var cx = (((ix + ox) % freq) + freq) % freq;
        var jx = hash2(cx, cy, seed + 11) * 0.82 + 0.09;
        var jy = hash2(cx, cy, seed + 29) * 0.82 + 0.09;
        var dx = ox + jx - fx, dy = oy + jy - fy;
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
  function attachAashramWindShader(mat, windUniforms, windMode) {
    mat.customProgramCacheKey = function () {
      return 'aashram_wind_' + windMode;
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
        tipSnippet = [
          'float ashTip = clamp(uv.y, 0.0, 1.0);',
          'ashTip = ashTip * ashTip;',
          'float ashAmp = 0.20;',
          'float ashFlutter = sin(uWindTime * 5.0 + ashWorldPos.x * 2.0 + ashWorldPos.z * 1.6) * 0.036;'
        ].join('\n');
      } else if (windMode === 'garland') {
        tipSnippet = [
          'float ashTip = clamp(1.0 - uv.y, 0.0, 1.0);',
          'ashTip = ashTip * ashTip;',
          'float ashAmp = 0.11;',
          'float ashFlutter = sin(uWindTime * 3.6 + ashWorldPos.x * 2.4 + ashWorldPos.z * 2.0) * 0.022;'
        ].join('\n');
      } else {
        tipSnippet = [
          'float ashTip = clamp(length(transformed) * 0.44, 0.16, 1.15);',
          'float ashAmp = 0.25;',
          'float ashFlutter = sin(uWindTime * 4.4 + ashWorldPos.x * 1.6 + ashWorldPos.y * 1.3) * 0.048;'
        ].join('\n');
      }

      var windProjectBlock = [
        'vec4 ashLocalPos = vec4( transformed, 1.0 );',
        '#ifdef USE_INSTANCING',
        '  ashLocalPos = instanceMatrix * ashLocalPos;',
        '#endif',
        'vec4 ashWorldPos = modelMatrix * ashLocalPos;',
        'float ashPhase = ashWorldPos.x * 0.30 + ashWorldPos.z * 0.22 - uWindTime * 2.10;',
        'float ashGust = 0.58 + 0.42 * sin(ashWorldPos.x * 0.12 - ashWorldPos.z * 0.09 - uWindTime * 0.88);',
        tipSnippet,
        'float ashWave = (sin(ashPhase) * 0.65 + sin(ashPhase * 2.3 + 1.0) * 0.35) * ashGust;',
        'float ashShift = (ashWave * ashAmp + ashFlutter) * ashTip * uWindStrength;',
        'ashWorldPos.x += ashShift * 0.85;',
        'ashWorldPos.z += ashShift * 0.52;',
        'ashWorldPos.y += abs(ashShift) * -0.10;',
        'vec4 mvPosition = viewMatrix * ashWorldPos;',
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
   * 5. COURTYARD EARTH/MEADOW, HIMALAYAN PEAKS, MUD WALLS & REAL STRAW THATCH
   * -------------------------------------------------------------------------- */
  function buildCourtyardEarthSet(THREE, size, seed, reg) {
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

        var loam = tileFbm2D(u, v, 6, 4, seed + 17);
        var fine = tileFbm2D(u, v, 24, 3, seed + 53);
        var pebble = tileRidged2D(u, v, 16, 2, seed + 89);
        var mossHint = tileFbm2D(u + 0.31, v + 0.43, 8, 3, seed + 131);
        var speck = hash2(x, y, seed + 179);

        var tone = clamp01(loam * 0.56 + fine * 0.30 + (speck - 0.5) * 0.14);
        var r = lerp(124, 174, tone) + (speck - 0.5) * 14;
        var g = lerp(102, 142, tone) + (speck - 0.5) * 12;
        var b = lerp(68, 96, tone) + (speck - 0.5) * 9;

        var grassMask = smoothstep(0.48, 0.78, mossHint) * 0.58;
        r = lerp(r, 56 + fine * 24, grassMask);
        g = lerp(g, 98 + fine * 34, grassMask);
        b = lerp(b, 34 + fine * 14, grassMask);

        var peb = smoothstep(0.78, 0.96, pebble) * 0.22;
        r = lerp(r, 152, peb);
        g = lerp(g, 142, peb);
        b = lerp(b, 120, peb);

        dC[idx] = clamp01(r / 255) * 255;
        dC[idx + 1] = clamp01(g / 255) * 255;
        dC[idx + 2] = clamp01(b / 255) * 255;
        dC[idx + 3] = 255;

        var bByte = (clamp01(0.48 + fine * 0.24 + peb * 0.26 + (speck - 0.5) * 0.16) * 255) | 0;
        dB[idx] = dB[idx + 1] = dB[idx + 2] = bByte; dB[idx + 3] = 255;
        dR[idx] = dR[idx + 1] = dR[idx + 2] = (clamp01(0.94 - fine * 0.05) * 255) | 0; dR[idx + 3] = 255;
      }
    }
    gCol.putImageData(imgC, 0, 0);
    gBmp.putImageData(imgB, 0, 0);
    gRgh.putImageData(imgR, 0, 0);

    var prng = M.mulberry32(seed + 411);
    for (var lf = 0; lf < 140; lf++) {
      gCol.fillStyle = prng() > 0.4 ? 'rgba(128, 92, 46, 0.50)' : 'rgba(158, 122, 62, 0.48)';
      gCol.beginPath();
      gCol.ellipse(prng() * size, prng() * size, 2.2 + prng() * 2.2, 1.2 + prng() * 1.1, prng() * Math.PI, 0, Math.PI * 2);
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

        var r = lerp(84, 152, tone) + (speck - 0.5) * 12;
        var g = lerp(84, 146, tone) + (speck - 0.5) * 12;
        var b = lerp(80, 138, tone) + (speck - 0.5) * 12;

        var treeFleck = smoothstep(0.48, 0.76, timber);
        r = lerp(r, 38, treeFleck * 0.58);
        g = lerp(g, 76, treeFleck * 0.58);
        b = lerp(b, 38, treeFleck * 0.58);

        var ao = 1.0 - crack * 0.52;
        dC[idx] = clamp01((r * ao) / 255) * 255;
        dC[idx + 1] = clamp01((g * ao) / 255) * 255;
        dC[idx + 2] = clamp01((b * ao) / 255) * 255;
        dC[idx + 3] = 255;

        var bByte = (clamp01(0.52 + (strata - 0.5) * 0.34 - crack * 0.52 + (speck - 0.5) * 0.10) * 255) | 0;
        dB[idx] = dB[idx + 1] = dB[idx + 2] = bByte; dB[idx + 3] = 255;
        dR[idx] = dR[idx + 1] = dR[idx + 2] = 232; dR[idx + 3] = 255;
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

  /* Mud-Plaster Walls (Separate Clean Gable Mud Material + Mandana Dado Wall Material!) */
  function buildMudPlasterWallSet(THREE, w, h, mode, reg) {
    // mode: 'wall_mandana' | 'plinth' | 'plain_mud' (for gables!)
    var cCol = makeCanvas(w, h);
    var cBmp = makeCanvas(w, h);
    var cRgh = makeCanvas(w, h);
    var gCol = cCol.getContext('2d');
    var gBmp = cBmp.getContext('2d');
    var gRgh = cRgh.getContext('2d');

    var imgC = gCol.createImageData(w, h);
    var imgB = gBmp.createImageData(w, h);
    var imgR = gRgh.createImageData(w, h);
    var dC = imgC.data, dB = imgB.data, dR = imgR.data;

    var seed = mode === 'plinth' ? 8111 : 8011;
    for (var y = 0; y < h; y++) {
      var v = y / h;
      for (var x = 0; x < w; x++) {
        var u = x / w, idx = (y * w + x) * 4;
        var plaster = tileFbm2D(u * 2.0, v, 8, 4, seed);
        var fine = tileFbm2D(u * 2.0, v, 24, 2, seed + 37);
        var speck = hash2(x, y, seed + 79);

        var r, g, b;
        var isGeru = mode === 'plinth' || (mode === 'wall_mandana' && v > 0.72);
        if (isGeru) {
          var toneG = clamp01(plaster * 0.65 + fine * 0.25 + (speck - 0.5) * 0.12);
          r = lerp(136, 178, toneG);
          g = lerp(74, 102, toneG);
          b = lerp(52, 70, toneG);
        } else {
          var toneW = clamp01(plaster * 0.65 + fine * 0.25 + (speck - 0.5) * 0.12);
          r = lerp(164, 206, toneW);
          g = lerp(136, 174, toneW);
          b = lerp(102, 134, toneW);
        }

        dC[idx] = clamp01(r / 255) * 255;
        dC[idx + 1] = clamp01(g / 255) * 255;
        dC[idx + 2] = clamp01(b / 255) * 255;
        dC[idx + 3] = 255;

        var bVal = (clamp01(0.45 + plaster * 0.26 + fine * 0.16 + (speck - 0.5) * 0.14) * 255) | 0;
        dB[idx] = dB[idx + 1] = dB[idx + 2] = bVal; dB[idx + 3] = 255;
        dR[idx] = dR[idx + 1] = dR[idx + 2] = 236; dR[idx + 3] = 255;
      }
    }
    gCol.putImageData(imgC, 0, 0);
    gBmp.putImageData(imgB, 0, 0);
    gRgh.putImageData(imgR, 0, 0);

    var prng = M.mulberry32(seed + 199);
    gCol.strokeStyle = 'rgba(214, 188, 128, 0.36)';
    gCol.lineWidth = 1.4;
    for (var st = 0; st < 260; st++) {
      var sx = prng() * w, sy = prng() * h, ang = prng() * Math.PI;
      gCol.beginPath(); gCol.moveTo(sx, sy); gCol.lineTo(sx + Math.cos(ang) * 9, sy + Math.sin(ang) * 9); gCol.stroke();
    }

    function drawMandanaBand(bandY, bandH, triCount) {
      var step = w / triCount;
      gCol.strokeStyle = 'rgba(244, 236, 222, 0.88)';
      gCol.fillStyle = 'rgba(244, 236, 222, 0.88)';
      gCol.lineWidth = 3.0;
      gCol.beginPath();
      gCol.moveTo(0, bandY); gCol.lineTo(w, bandY);
      gCol.moveTo(0, bandY + bandH); gCol.lineTo(w, bandY + bandH);
      gCol.stroke();
      for (var i = 0; i < triCount; i++) {
        var x0 = i * step, xm = x0 + step * 0.5, x1 = x0 + step;
        gCol.beginPath(); gCol.moveTo(x0, bandY + bandH); gCol.lineTo(xm, bandY + 4); gCol.lineTo(x1, bandY + bandH); gCol.stroke();
        gCol.beginPath(); gCol.arc(xm, bandY + bandH * 0.62, 2.6, 0, Math.PI * 2); gCol.fill();
        gCol.beginPath(); gCol.arc(x0, bandY + bandH * 0.28, 2.2, 0, Math.PI * 2); gCol.fill();
      }
    }

    if (mode === 'plinth') {
      drawMandanaBand(h * 0.24, h * 0.36, 16);
    } else if (mode === 'wall_mandana') {
      drawMandanaBand(h * 0.67, h * 0.08, 32);
    }

    return {
      map: toTexture(THREE, cCol, { srgb: true }, reg),
      bumpMap: toTexture(THREE, cBmp, { srgb: false }, reg),
      roughnessMap: toTexture(THREE, cRgh, { srgb: false }, reg)
    };
  }

  /* REAL Flowing Golden-Straw Thatch Roof (Continuous Organic Stalks — ZERO Brick Blocks!) */
  function buildStrawThatchSet(THREE, size, reg) {
    var cCol = makeCanvas(size, size);
    var cBmp = makeCanvas(size, size);
    var cRgh = makeCanvas(size, size);
    var gCol = cCol.getContext('2d');
    var gBmp = cBmp.getContext('2d');
    var gRgh = cRgh.getContext('2d');

    var baseGrad = gCol.createLinearGradient(0, 0, 0, size);
    baseGrad.addColorStop(0.0, '#785e34');
    baseGrad.addColorStop(0.5, '#8c6f3e');
    baseGrad.addColorStop(1.0, '#6a522d');
    gCol.fillStyle = baseGrad; gCol.fillRect(0, 0, size, size);
    gBmp.fillStyle = '#686868'; gBmp.fillRect(0, 0, size, size);
    gRgh.fillStyle = '#eaeaea'; gRgh.fillRect(0, 0, size, size);

    var prng = M.mulberry32(8209);
    // Dense overlapping long vertical straw fibers spanning across tiers organically (no square bricks!)
    for (var st = 0; st < 7200; st++) {
      var sx = prng() * size;
      var sy = prng() * size;
      var len = 42 + prng() * 115;
      var sway = (prng() - 0.5) * 14;
      var tone = prng();
      var col = tone < 0.22
        ? '#4e3b1f'
        : (tone < 0.58 ? '#9c7d48' : (tone < 0.86 ? '#bfa05e' : '#d8ba72'));
      var bmp = tone < 0.25 ? '#484848' : (tone < 0.65 ? '#9c9c9c' : '#e4e4e4');

      gCol.strokeStyle = col;
      gCol.lineWidth = 1.4 + prng() * 1.6;
      gCol.beginPath();
      gCol.moveTo(sx, sy);
      gCol.lineTo(sx + sway, sy + len);
      gCol.stroke();

      gBmp.strokeStyle = bmp;
      gBmp.lineWidth = 1.5;
      gBmp.beginPath();
      gBmp.moveTo(sx, sy);
      gBmp.lineTo(sx + sway, sy + len);
      gBmp.stroke();
    }

    // Subtle soft organic horizontal bundle shadow undulations
    for (var b = 0; b < 5; b++) {
      var by = ((b + 1) / 6) * size;
      var sg = gCol.createLinearGradient(0, by - 14, 0, by + 24);
      sg.addColorStop(0.0, 'rgba(38, 28, 14, 0.0)');
      sg.addColorStop(0.35, 'rgba(38, 28, 14, 0.24)');
      sg.addColorStop(1.0, 'rgba(38, 28, 14, 0.0)');
      gCol.fillStyle = sg;
      gCol.fillRect(0, by - 14, size, 38);
    }

    return {
      map: toTexture(THREE, cCol, { srgb: true }, reg),
      bumpMap: toTexture(THREE, cBmp, { srgb: false }, reg),
      roughnessMap: toTexture(THREE, cRgh, { srgb: false }, reg)
    };
  }

  /* Tapered Feathered Straw Eave Edge (Natural Irregular Straw Tips, NOT Paper Strip!) */
  function buildThatchFringeTexture(THREE, reg) {
    var w = 512, h = 128;
    var c = makeCanvas(w, h);
    var g = c.getContext('2d');
    var prng = M.mulberry32(8263);

    // Solid straw root top 25% transitioning into thousands of fine tapered individual straw wisps!
    g.fillStyle = '#8b6d3c';
    g.fillRect(0, 0, w, h * 0.28);

    for (var i = 0; i < 1100; i++) {
      var x = prng() * w;
      var len = h * (0.28 + prng() * 0.64);
      var sway = (prng() - 0.5) * 10;
      g.strokeStyle = prng() < 0.28 ? '#584124' : (prng() < 0.72 ? '#a2824b' : '#cfb06c');
      g.lineWidth = 1.4 + prng() * 1.4;
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x + sway, len);
      g.stroke();
    }
    return toTexture(THREE, c, { srgb: true }, reg);
  }

  /* --------------------------------------------------------------------------
   * 6. WEATHERED RUSTIC FIELDSTONE MASONRY, MATKA CLAY, COW SKINS & SHILALEKH
   * -------------------------------------------------------------------------- */
  function buildStoneMasonrySet(THREE, size, seed, reg) {
    var cCol = makeCanvas(size, size);
    var cBmp = makeCanvas(size, size);
    var cRgh = makeCanvas(size, size);
    var gCol = cCol.getContext('2d');
    var gBmp = cBmp.getContext('2d');
    var gRgh = cRgh.getContext('2d');

    gCol.fillStyle = '#332f28'; gCol.fillRect(0, 0, size, size);
    gBmp.fillStyle = '#282828'; gBmp.fillRect(0, 0, size, size);
    gRgh.fillStyle = '#ececec'; gRgh.fillRect(0, 0, size, size);

    var prng = M.mulberry32(seed || 8311);
    var rows = 6, rowH = size / rows;

    for (var r = 0; r < rows; r++) {
      var cols = 4 + (r % 2);
      var curX = -(r % 2) * (size * 0.14);
      for (var c = 0; c <= cols + 1; c++) {
        var bw = (size / cols) * (0.82 + prng() * 0.34);
        var y = r * rowH + 3;
        var bh = rowH - 6;
        // Warm weathered sandstone-taupe-umber fieldstones (NO bright flat concrete grey!)
        var base = 74 + Math.floor(prng() * 44);
        var rCol = base + 18 + Math.floor(prng() * 16);
        var gColV = base + 10 + Math.floor(prng() * 12);
        var bCol = base - 2 + Math.floor(prng() * 10);

        gCol.fillStyle = 'rgb(' + rCol + ',' + gColV + ',' + bCol + ')';
        gCol.fillRect(curX + 3, y, bw - 6, bh);
        gCol.strokeStyle = 'rgba(218, 204, 178, 0.16)';
        gCol.lineWidth = 2;
        gCol.strokeRect(curX + 4, y + 1, bw - 8, bh - 2);

        var bmpV = 148 + Math.floor(prng() * 72);
        gBmp.fillStyle = 'rgb(' + bmpV + ',' + bmpV + ',' + bmpV + ')';
        gBmp.fillRect(curX + 3, y, bw - 6, bh);

        curX += bw;
      }
    }

    for (var k = 0; k < 4800; k++) {
      var sx = prng() * size, sy = prng() * size;
      gCol.fillStyle = prng() < 0.28 ? 'rgba(46, 82, 32, 0.26)' : (prng() > 0.5 ? 'rgba(230,220,198,0.06)' : 'rgba(22,18,14,0.10)');
      gCol.fillRect(sx, sy, 3.2, 2.6);
    }

    return {
      map: toTexture(THREE, cCol, { srgb: true }, reg),
      bumpMap: toTexture(THREE, cBmp, { srgb: false }, reg),
      roughnessMap: toTexture(THREE, cRgh, { srgb: false }, reg)
    };
  }

  function buildMossRockSet(THREE, size, seed, isWetGhat, reg) {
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
        var grit = tileFbm2D(u, v, 24, 3, seed + 211);
        var mossField = tileFbm2D(u + 0.19, v + 0.53, 6, 4, seed + 307);
        var speck = hash2(x, y, seed + 409);

        var fissure = 1.0 - smoothstep(0.0, 0.22, cellA.edge);
        var tone = clamp01(cellA.tone * 0.52 + grit * 0.48);

        var r = lerp(isWetGhat ? 46 : 78, isWetGhat ? 88 : 134, tone) + (speck - 0.5) * 14;
        var g = lerp(isWetGhat ? 48 : 74, isWetGhat ? 90 : 126, tone) + (speck - 0.5) * 13;
        var b = lerp(isWetGhat ? 44 : 64, isWetGhat ? 80 : 108, tone) + (speck - 0.5) * 11;

        var mossMask = smoothstep(isWetGhat ? 0.50 : 0.44, 0.72, mossField);
        r = lerp(r, 38 + grit * 20, mossMask * 0.84);
        g = lerp(g, 74 + grit * 28, mossMask * 0.84);
        b = lerp(b, 26 + grit * 14, mossMask * 0.84);

        var ao = 1.0 - fissure * 0.55;
        dC[idx] = clamp01((r * ao) / 255) * 255;
        dC[idx + 1] = clamp01((g * ao) / 255) * 255;
        dC[idx + 2] = clamp01((b * ao) / 255) * 255;
        dC[idx + 3] = 255;

        var bByte = (clamp01(0.52 + (tone - 0.5) * 0.28 - fissure * 0.54 + (speck - 0.5) * 0.12) * 255) | 0;
        dB[idx] = dB[idx + 1] = dB[idx + 2] = bByte; dB[idx + 3] = 255;
        dR[idx] = dR[idx + 1] = dR[idx + 2] = (clamp01(isWetGhat ? 0.46 : 0.92) * 255) | 0; dR[idx + 3] = 255;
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

  /* Earthen Hand-Thrown Mitti-ka-Matka Clay Texture (Kiln-Smoked Base + Folk Dots!) */
  function buildMittiMatkaSet(THREE, size, reg) {
    var cCol = makeCanvas(size, size);
    var cBmp = makeCanvas(size, size);
    var gCol = cCol.getContext('2d');
    var gBmp = cBmp.getContext('2d');

    var grad = gCol.createLinearGradient(0, 0, 0, size);
    grad.addColorStop(0.0, '#b55634');
    grad.addColorStop(0.35, '#a64b2c');
    grad.addColorStop(0.72, '#863a20');
    grad.addColorStop(1.0, '#4e2316'); // Natural kiln-smoked bottom!
    gCol.fillStyle = grad; gCol.fillRect(0, 0, size, size);
    gBmp.fillStyle = '#808080'; gBmp.fillRect(0, 0, size, size);

    var prng = M.mulberry32(8477);
    for (var i = 0; i < 1800; i++) {
      gCol.fillStyle = prng() > 0.5 ? 'rgba(240, 184, 142, 0.08)' : 'rgba(24, 12, 8, 0.10)';
      gCol.fillRect(prng() * size, prng() * size, 3, 1.5);
    }

    // Traditional white Khadiya folk decorative shoulder dots & band!
    gCol.fillStyle = 'rgba(242, 232, 212, 0.78)';
    gCol.fillRect(0, size * 0.24, size, 3);
    for (var d = 0; d < 16; d++) {
      gCol.beginPath();
      gCol.arc((d + 0.5) * (size / 16), size * 0.29, 3.2, 0, Math.PI * 2);
      gCol.fill();
    }
    return {
      map: toTexture(THREE, cCol, { srgb: true }, reg),
      bumpMap: toTexture(THREE, cBmp, { srgb: false }, reg)
    };
  }

  /* Shaded Realistic Gau-Mata Coat Textures (NO Flat White Plastic!) */
  function buildCowCoatTexture(THREE, isWhite, reg) {
    var s = 256, c = makeCanvas(s, s), g = c.getContext('2d');
    var grad = g.createLinearGradient(0, 0, 0, s);
    if (isWhite) {
      grad.addColorStop(0.0, '#e2d8c4'); // Warm sunlit ivory-cream back
      grad.addColorStop(0.55, '#cfc3aa');
      grad.addColorStop(1.0, '#a69882'); // Natural warm belly shadow
    } else {
      grad.addColorStop(0.0, '#96512c'); // Rich Gir-chestnut back
      grad.addColorStop(0.55, '#7e4022');
      grad.addColorStop(1.0, '#5a2d18');
    }
    g.fillStyle = grad; g.fillRect(0, 0, s, s);

    var prng = M.mulberry32(isWhite ? 8491 : 8497);
    for (var i = 0; i < 1200; i++) {
      g.fillStyle = prng() > 0.5 ? 'rgba(255, 245, 224, 0.06)' : 'rgba(32, 20, 12, 0.07)';
      g.fillRect(prng() * s, prng() * s, 3, 2);
    }
    return toTexture(THREE, c, { srgb: true }, reg);
  }

  function buildAashramBrandSteleSet(THREE, reg) {
    var w = 1024, h = 256;
    var cCol = makeCanvas(w, h);
    var cBmp = makeCanvas(w, h);
    var cRgh = makeCanvas(w, h);
    var gCol = cCol.getContext('2d');
    var gBmp = cBmp.getContext('2d');
    var gRgh = cRgh.getContext('2d');

    var grad = gCol.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0.0, '#625645');
    grad.addColorStop(0.24, '#7d6e5a');
    grad.addColorStop(0.55, '#70624f');
    grad.addColorStop(0.84, '#776854');
    grad.addColorStop(1.0, '#4d4437');
    gCol.fillStyle = grad; gCol.fillRect(0, 0, w, h);
    gBmp.fillStyle = '#848484'; gBmp.fillRect(0, 0, w, h);
    gRgh.fillStyle = '#eaeaea'; gRgh.fillRect(0, 0, w, h);

    var prng = M.mulberry32(8419);
    for (var n = 0; n < 5200; n++) {
      var mx = prng() * w, my = prng() * h;
      var edgeMoss = (my < 30 || my > h - 34 || mx < 46 || mx > w - 46) && prng() < 0.38;
      gCol.fillStyle = edgeMoss
        ? 'rgba(54, 92, 36, 0.24)'
        : (prng() > 0.5 ? 'rgba(232,220,196,0.07)' : 'rgba(24,20,16,0.09)');
      gCol.fillRect(mx, my, 3.4, 2.4);
    }

    gCol.fillStyle = '#40382d'; gCol.fillRect(0, 0, w, 14); gCol.fillRect(0, h - 14, w, 14);
    gCol.fillStyle = '#b89858'; gCol.fillRect(0, 14, w, 5); gCol.fillRect(0, h - 19, w, 5);
    gCol.fillStyle = 'rgba(26, 23, 18, 0.32)'; gCol.fillRect(48, 42, w - 96, h - 84);
    gCol.strokeStyle = '#b49556'; gCol.lineWidth = 2.8; gCol.strokeRect(48, 42, w - 96, h - 84);
    gBmp.fillStyle = '#686868'; gBmp.fillRect(48, 42, w - 96, h - 84);

    // STRICTLY PURE CLEAN REGAL SERIF TEXT (ZERO ✦ STAR ICONS!)
    var brand = 'T H E   U N T O L D   V E R S E';
    var fontSpec = '700 42px Georgia, "Times New Roman", serif';

    gCol.font = fontSpec; gCol.textAlign = 'center'; gCol.textBaseline = 'middle';
    gCol.fillStyle = 'rgba(18, 15, 11, 0.88)';
    gCol.fillText(brand, w * 0.5 + 2.0, h * 0.5 + 2.2);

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

  function buildTimberWoodSet(THREE, size, reg) {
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
        var grain = tileFbm2D(u * 4.5, v * 0.6, 8, 4, 8501);
        var ring = Math.sin(u * 48.0 + grain * 10.0) * 0.5 + 0.5;
        var tone = clamp01(grain * 0.55 + ring * 0.45);
        dC[idx] = lerp(62, 118, tone) | 0;
        dC[idx + 1] = lerp(42, 82, tone) | 0;
        dC[idx + 2] = lerp(26, 52, tone) | 0;
        dC[idx + 3] = 255;
        dB[idx] = dB[idx + 1] = dB[idx + 2] = (clamp01(0.42 + tone * 0.42) * 255) | 0; dB[idx + 3] = 255;
        dR[idx] = dR[idx + 1] = dR[idx + 2] = 216; dR[idx + 3] = 255;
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
        var fineGrain = tileFbm2D(u * 2.2, v, 24, 3, seed + 109);
        var mossPatch = tileFbm2D(u + 0.37, v + 0.21, 6, 4, seed + 149);
        var speck = hash2(x, y, seed + 193);

        var crack = clamp01((furrow - 0.70) * 3.8);
        var tone = clamp01(plates * 0.50 + fineGrain * 0.36 + (speck - 0.5) * 0.14);

        var r = isBanyan ? lerp(76, 134, tone) : lerp(56, 106, tone);
        var g = isBanyan ? lerp(66, 116, tone) : lerp(44, 82, tone);
        var b = isBanyan ? lerp(54, 94, tone) : lerp(32, 58, tone);

        var moss = smoothstep(0.50, 0.74, mossPatch) * (0.45 + crack * 0.55);
        r = lerp(r, 42 + fineGrain * 20, moss * 0.78);
        g = lerp(g, 76 + fineGrain * 30, moss * 0.78);
        b = lerp(b, 30 + fineGrain * 14, moss * 0.78);

        var ao = 1.0 - crack * 0.65;
        dC[idx] = clamp01((r * ao) / 255) * 255;
        dC[idx + 1] = clamp01((g * ao) / 255) * 255;
        dC[idx + 2] = clamp01((b * ao) / 255) * 255;
        dC[idx + 3] = 255;

        var bByte = (clamp01(0.56 + (plates - 0.5) * 0.26 - crack * 0.64) * 255) | 0;
        dB[idx] = dB[idx + 1] = dB[idx + 2] = bByte; dB[idx + 3] = 255;
        dR[idx] = dR[idx + 1] = dR[idx + 2] = 236; dR[idx + 3] = 255;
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

  /* Fibrous Banana Pseudostem Bark (Layered Dark Olive-Umber Leaf Sheaths!) */
  function buildBananaStemTexture(THREE, reg) {
    var s = 256, c = makeCanvas(s, s), g = c.getContext('2d');
    var grad = g.createLinearGradient(0, 0, s, 0);
    grad.addColorStop(0.0, '#2e4418');
    grad.addColorStop(0.45, '#4c6626');
    grad.addColorStop(1.0, '#2a3c15');
    g.fillStyle = grad; g.fillRect(0, 0, s, s);

    var prng = M.mulberry32(8551);
    for (var i = 0; i < 480; i++) {
      var x = prng() * s, y = prng() * s;
      g.strokeStyle = prng() < 0.35 ? 'rgba(62, 46, 26, 0.45)' : 'rgba(130, 162, 72, 0.22)';
      g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + (prng() - 0.5) * 8, y + 36); g.stroke();
    }
    // Dried brownish overlapping sheath rings at lower stem
    for (var r = 0; r < 6; r++) {
      g.strokeStyle = 'rgba(72, 54, 30, 0.55)';
      g.lineWidth = 4;
      g.beginPath(); g.moveTo(0, s * (0.35 + r * 0.11)); g.lineTo(s, s * (0.40 + r * 0.11)); g.stroke();
    }
    return toTexture(THREE, c, { srgb: true }, reg);
  }

  /* --------------------------------------------------------------------------
   * 7. CRAFTS, KUSHA MAT, GRANTH SCROLLS & BRASS
   * -------------------------------------------------------------------------- */
  function buildKushaMatTexture(THREE, reg) {
    var s = 256, c = makeCanvas(s, s), g = c.getContext('2d');
    g.fillStyle = '#9a8446'; g.fillRect(0, 0, s, s);
    var prng = M.mulberry32(8611);
    for (var y = 0; y < s; y += 6) {
      g.fillStyle = y % 12 === 0 ? '#b29b58' : '#857038';
      g.fillRect(0, y, s, 4);
    }
    for (var x = 0; x < s; x += 18) {
      g.fillStyle = 'rgba(58, 44, 20, 0.35)';
      g.fillRect(x, 0, 2, s);
    }
    g.fillStyle = '#9c3624'; g.fillRect(0, 0, s, 14); g.fillRect(0, s - 14, s, 14);
    for (var i = 0; i < 400; i++) {
      g.fillStyle = 'rgba(255, 240, 190, 0.08)';
      g.fillRect(prng() * s, prng() * s, 6, 2);
    }
    return toTexture(THREE, c, { srgb: true, clamp: true }, reg);
  }

  function buildGranthScrollTexture(THREE, reg) {
    var s = 256, c = makeCanvas(s, s), g = c.getContext('2d');
    var grad = g.createLinearGradient(0, 0, s, 0);
    grad.addColorStop(0.0, '#cdb278');
    grad.addColorStop(0.5, '#e3ca92');
    grad.addColorStop(1.0, '#c2a46a');
    g.fillStyle = grad; g.fillRect(0, 0, s, s);
    g.fillStyle = 'rgba(66, 46, 28, 0.45)';
    for (var y = 26; y < s - 26; y += 14) {
      g.fillRect(18, y, s - 36, 2.2);
    }
    g.fillStyle = '#a83424'; g.fillRect(s * 0.46, 0, 16, s);
    return toTexture(THREE, c, { srgb: true, clamp: true }, reg);
  }

  function buildAgedBrassSet(THREE, size, reg) {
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
        dC[idx] = lerp(176, 232, hammer) | 0;
        dC[idx + 1] = lerp(128, 184, hammer) | 0;
        dC[idx + 2] = lerp(52, 88, hammer) | 0;
        dC[idx + 3] = 255;
        dB[idx] = dB[idx + 1] = dB[idx + 2] = (hammer * 255) | 0; dB[idx + 3] = 255;
        dR[idx] = dR[idx + 1] = dR[idx + 2] = (lerp(0.28, 0.48, 1.0 - hammer) * 255) | 0; dR[idx + 3] = 255;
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
   * 8. LUSH DEEP-GREEN BOTANICAL FOLIAGE (ZERO WHITE/BROWN LEAVES!)
   * -------------------------------------------------------------------------- */
  function drawFineTwigBranching(g, s, prng) {
    g.strokeStyle = '#382a1a'; g.lineCap = 'round';
    [
      [0.50, 0.94, 0.50, 0.34, 5.2],
      [0.50, 0.70, 0.24, 0.42, 3.4],
      [0.50, 0.66, 0.76, 0.40, 3.4],
      [0.50, 0.48, 0.30, 0.20, 2.6],
      [0.50, 0.44, 0.74, 0.20, 2.6]
    ].forEach(function (tw) {
      g.lineWidth = tw[4];
      g.beginPath();
      g.moveTo(tw[0] * s, tw[1] * s);
      g.quadraticCurveTo((tw[0] + tw[2]) * 0.5 * s + (prng() - 0.5) * 18, (tw[1] + tw[3]) * 0.5 * s, tw[2] * s, tw[3] * s);
      g.stroke();
    });
  }

  /* Deep Vibrant Emerald & Forest-Jade Leaves (NO white/cream or brown spots!) */
  function buildRichGreenCanopyTexture(THREE, seed, isBanyan, reg) {
    var s = 512, c = makeCanvas(s, s), g = c.getContext('2d');
    var prng = M.mulberry32(seed);
    drawFineTwigBranching(g, s, prng);

    for (var i = 0; i < 480; i++) {
      var ang = prng() * Math.PI * 2;
      var rad = Math.pow(prng(), 0.62) * (s * 0.43);
      var lx = s * 0.50 + Math.cos(ang) * rad;
      var ly = s * 0.47 + Math.sin(ang) * rad * 0.88;
      var lSize = isBanyan ? (7.0 + prng() * 8.0) : (6.0 + prng() * 7.5);
      var depth = i / 480;

      g.save();
      g.translate(lx, ly);
      g.rotate(ang + (prng() - 0.5) * 1.1);
      // Pure deep pine -> rich lush emerald -> vibrant sunlit leaf green!
      g.fillStyle = depth > 0.78
        ? '#458328'
        : (depth > 0.44 ? '#275c1d' : (depth > 0.18 ? '#184214' : '#0f2b0d'));
      g.beginPath();
      g.ellipse(0, 0, lSize, lSize * 0.54, 0, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }
    return toTexture(THREE, c, { srgb: true, clamp: true }, reg);
  }

  function buildBananaLeafTexture(THREE, reg) {
    var s = 512, c = makeCanvas(s, s), g = c.getContext('2d');
    var cx = s * 0.5;
    g.strokeStyle = '#5a7e2e'; g.lineWidth = 10; g.lineCap = 'round';
    g.beginPath(); g.moveTo(cx, s * 0.98); g.lineTo(cx, s * 0.08); g.stroke();

    var leafGrad = g.createLinearGradient(cx - 120, 0, cx + 120, 0);
    leafGrad.addColorStop(0.0, '#2c5c1c');
    leafGrad.addColorStop(0.35, '#427c24');
    leafGrad.addColorStop(0.50, '#55942e');
    leafGrad.addColorStop(0.65, '#3b7220');
    leafGrad.addColorStop(1.0, '#224a14');

    g.fillStyle = leafGrad;
    g.beginPath();
    g.moveTo(cx, s * 0.88);
    g.bezierCurveTo(cx - 150, s * 0.72, cx - 155, s * 0.24, cx, s * 0.04);
    g.bezierCurveTo(cx + 155, s * 0.24, cx + 150, s * 0.72, cx, s * 0.88);
    g.closePath();
    g.fill();

    g.strokeStyle = 'rgba(128, 178, 66, 0.34)';
    g.lineWidth = 2.0;
    for (var y = s * 0.14; y < s * 0.80; y += 16) {
      var span = Math.sin(((y - s * 0.04) / (s * 0.84)) * Math.PI) * 116;
      g.beginPath(); g.moveTo(cx - span, y - 10); g.lineTo(cx, y); g.lineTo(cx + span, y - 10); g.stroke();
    }
    g.strokeStyle = '#7ba242'; g.lineWidth = 6;
    g.beginPath(); g.moveTo(cx, s * 0.90); g.lineTo(cx, s * 0.06); g.stroke();
    return toTexture(THREE, c, { srgb: true, clamp: true }, reg);
  }

  function buildMarigoldGarlandTexture(THREE, reg) {
    var w = 512, h = 256, c = makeCanvas(w, h), g = c.getContext('2d');
    var prng = M.mulberry32(8777);

    for (var ml = 0; ml < 22; ml++) {
      var lx = (ml + 0.5) * (w / 22);
      g.save(); g.translate(lx, 12); g.rotate((ml % 2 === 0 ? 1 : -1) * 0.12);
      g.fillStyle = ml % 2 === 0 ? '#2b5e1c' : '#407c26';
      g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-13, 36, 0, 74); g.quadraticCurveTo(13, 36, 0, 0); g.fill();
      g.restore();
    }

    function drawMarigoldCluster(cx, cy, rad) {
      g.fillStyle = prng() < 0.45 ? '#f26212' : (prng() < 0.82 ? '#ff9618' : '#ffc222');
      g.beginPath(); g.arc(cx, cy, rad, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(255, 232, 130, 0.58)';
      g.beginPath(); g.arc(cx - rad * 0.2, cy - rad * 0.2, rad * 0.52, 0, Math.PI * 2); g.fill();
    }

    for (var s = 0; s < 3; s++) {
      var x0 = s * (w / 3), x1 = (s + 1) * (w / 3);
      for (var k = 0; k <= 14; k++) {
        var t = k / 14;
        drawMarigoldCluster(lerp(x0 + 12, x1 - 12, t), 24 + Math.sin(t * Math.PI) * 86, 13 + prng() * 3);
      }
    }
    [22, w * 0.5, w - 22].forEach(function (vx) {
      for (var y = 24; y < h - 18; y += 19) {
        drawMarigoldCluster(vx + (prng() - 0.5) * 4, y, 12 + prng() * 2.5);
      }
    });

    return toTexture(THREE, c, { srgb: true, clamp: true }, reg);
  }

  function buildMeadowGrassTexture(THREE, reg) {
    var s = 512, c = makeCanvas(s, s), g = c.getContext('2d'), prng = M.mulberry32(8811);
    for (var i = 0; i < 74; i++) {
      var bx = s * (0.05 + prng() * 0.90), h = s * (0.30 + prng() * 0.58), bend = (prng() - 0.5) * 110;
      var w = 3.0 + prng() * 3.5;
      var gr = g.createLinearGradient(bx, s, bx + bend, s - h);
      gr.addColorStop(0.0, '#163410');
      gr.addColorStop(0.50, '#326820');
      gr.addColorStop(1.0, '#689c34');
      g.fillStyle = gr;
      g.beginPath(); g.moveTo(bx - w, s);
      g.quadraticCurveTo(bx + bend * 0.35, s - h * 0.55, bx + bend, s - h);
      g.quadraticCurveTo(bx + bend * 0.35 + w * 0.5, s - h * 0.55, bx + w, s);
      g.closePath(); g.fill();
    }
    return toTexture(THREE, c, { srgb: true, clamp: true }, reg);
  }

  function buildSwordFernTexture(THREE, reg) {
    var s = 512, c = makeCanvas(s, s), g = c.getContext('2d'), prng = M.mulberry32(8839);
    for (var f = 0; f < 16; f++) {
      var bx = s * (0.12 + (f / 15) * 0.76);
      var ang = -Math.PI * 0.5 + (f / 15 - 0.5) * 1.40 + (prng() - 0.5) * 0.16;
      var len = s * (0.45 + prng() * 0.40);
      g.save(); g.translate(bx, s * 0.97); g.rotate(ang);
      g.strokeStyle = '#1f4216'; g.lineWidth = 2.4;
      g.beginPath(); g.moveTo(0, 0); g.lineTo(len, 0); g.stroke();
      var pinnae = Math.floor(len / 9);
      for (var k = 2; k < pinnae; k++) {
        var fx = k * 9, taper = Math.sin((k / pinnae) * Math.PI);
        for (var side = -1; side <= 1; side += 2) {
          g.save(); g.translate(fx, 0); g.rotate(side * 1.08);
          g.beginPath(); g.ellipse(9 * taper, 0, 10 * taper, 3.2 * taper, 0, 0, Math.PI * 2);
          g.fillStyle = k > pinnae * 0.68 ? '#4e842c' : (k % 2 === 0 ? '#2f601f' : '#1d4414');
          g.fill(); g.restore();
        }
      }
      g.restore();
    }
    return toTexture(THREE, c, { srgb: true, clamp: true }, reg);
  }

  function buildWildFlowerTexture(THREE, reg) {
    var s = 512, c = makeCanvas(s, s), g = c.getContext('2d'), prng = M.mulberry32(8861);
    for (var bs = 0; bs < 24; bs++) {
      g.fillStyle = bs % 2 === 0 ? '#1f4818' : '#326822';
      g.beginPath(); g.ellipse(s * (0.12 + prng() * 0.76), s * (0.38 + prng() * 0.54), 20 + prng() * 20, 16, prng() * Math.PI, 0, Math.PI * 2); g.fill();
    }
    for (var st = 0; st < 20; st++) {
      var bx = s * (0.10 + (st / 19) * 0.80), topY = s * (0.16 + prng() * 0.40), topX = bx + (prng() - 0.5) * 58;
      g.strokeStyle = '#29541c'; g.lineWidth = 3.0;
      g.beginPath(); g.moveTo(bx, s); g.quadraticCurveTo((bx + topX) * 0.5, (s + topY) * 0.5, topX, topY); g.stroke();
      var roll = prng();
      var petalCol = roll < 0.34 ? '#f29222' : (roll < 0.68 ? '#e86694' : (roll < 0.86 ? '#f4e6b4' : '#966ee0'));
      var fr = 10 + prng() * 7;
      for (var pt = 0; pt < 6; pt++) {
        var pa = (pt / 6) * Math.PI * 2;
        g.beginPath(); g.arc(topX + Math.cos(pa) * fr * 0.54, topY + Math.sin(pa) * fr * 0.54, fr * 0.48, 0, Math.PI * 2);
        g.fillStyle = petalCol; g.fill();
      }
      g.beginPath(); g.arc(topX, topY, fr * 0.30, 0, Math.PI * 2); g.fillStyle = '#fae078'; g.fill();
    }
    return toTexture(THREE, c, { srgb: true, clamp: true }, reg);
  }

  function buildLotusPadTexture(THREE, reg) {
    var s = 512, c = makeCanvas(s, s), g = c.getContext('2d');
    var cx = s * 0.5, cy = s * 0.5, r = s * 0.45;
    var grad = g.createRadialGradient(cx, cy, r * 0.08, cx, cy, r);
    grad.addColorStop(0.0, '#5a8e36'); grad.addColorStop(0.74, '#2a5a1e'); grad.addColorStop(1.0, '#1a3c14');
    g.fillStyle = grad; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, r, 0.28, Math.PI * 2 - 0.14); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(146, 192, 92, 0.46)'; g.lineWidth = 2.0;
    for (var i = 0; i < 16; i++) {
      var a = 0.40 + (i / 16) * (Math.PI * 1.75);
      g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * r * 0.89, cy + Math.sin(a) * r * 0.89); g.stroke();
    }
    return toTexture(THREE, c, { srgb: true, clamp: true }, reg);
  }

  function buildPeacockTrainTexture(THREE, reg) {
    var s = 512, c = makeCanvas(s, s), g = c.getContext('2d');
    var prng = M.mulberry32(8923);
    for (var f = 0; f < 44; f++) {
      var spread = ((f % 15) / 14 - 0.5) * 0.82 + (prng() - 0.5) * 0.08;
      var len = s * (0.40 + (Math.floor(f / 15) * 0.24) + prng() * 0.12);
      var ex = s * 0.5 + Math.sin(spread) * len * 0.72;
      var ey = 18 + Math.cos(spread) * len;

      g.strokeStyle = f % 2 === 0 ? '#2b6a3c' : '#3d8848'; g.lineWidth = 4.0;
      g.beginPath(); g.moveTo(s * 0.5, 18); g.quadraticCurveTo((s * 0.5 + ex) * 0.52, ey * 0.5, ex, ey); g.stroke();

      g.strokeStyle = 'rgba(84, 178, 92, 0.55)'; g.lineWidth = 1.4;
      for (var b = 0.2; b < 0.95; b += 0.10) {
        var bx = lerp(s * 0.5, ex, b), by = lerp(18, ey, b);
        g.beginPath(); g.moveTo(bx - 12, by - 6); g.lineTo(bx, by); g.lineTo(bx + 12, by - 6); g.stroke();
      }
      var er = 14 + prng() * 4;
      g.fillStyle = '#5c8c2c'; g.beginPath(); g.ellipse(ex, ey, er * 0.95, er * 1.15, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#e8a62a'; g.beginPath(); g.ellipse(ex, ey, er * 0.68, er * 0.85, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#24b4c4'; g.beginPath(); g.ellipse(ex, ey, er * 0.44, er * 0.56, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#0e1e58'; g.beginPath(); g.ellipse(ex, ey, er * 0.25, er * 0.34, 0, 0, Math.PI * 2); g.fill();
    }
    return toTexture(THREE, c, { srgb: true, clamp: true }, reg);
  }

  function buildSpottedDeerCoatTexture(THREE, reg) {
    var s = 256, c = makeCanvas(s, s), g = c.getContext('2d');
    var grad = g.createLinearGradient(0, 0, 0, s);
    grad.addColorStop(0.0, '#b56e34'); grad.addColorStop(0.65, '#c88446'); grad.addColorStop(1.0, '#e8d8be');
    g.fillStyle = grad; g.fillRect(0, 0, s, s);
    var prng = M.mulberry32(8963);
    g.fillStyle = 'rgba(248, 240, 224, 0.88)';
    for (var i = 0; i < 65; i++) {
      g.beginPath();
      g.ellipse(prng() * s, prng() * (s * 0.72), 3 + prng() * 4, 2.5 + prng() * 3, prng() * Math.PI, 0, Math.PI * 2);
      g.fill();
    }
    return toTexture(THREE, c, { srgb: true }, reg);
  }

  /* --------------------------------------------------------------------------
   * 9. ATMOSPHERE: MIST, 64x64 GAUSSIAN & 2048x1024 MICRO-DITHERED SKIES
   * -------------------------------------------------------------------------- */
  function buildMistPuffTexture(THREE, reg) {
    var s = 512, c = makeCanvas(s, s), g = c.getContext('2d');
    var img = g.createImageData(s, s), d = img.data;
    for (var y = 0; y < s; y++) {
      var v = y / s, dy = (v - 0.5) * 2.0;
      for (var x = 0; x < s; x++) {
        var u = x / s, dx = (u - 0.5) * 2.0, idx = (y * s + x) * 4;
        var rad = Math.sqrt(dx * dx + dy * dy);
        var billow = fbm2D(u * 4.5 + 1.4, v * 4.5 + 2.8, 4, 8807);
        var env = smoothstep(0.92, 0.12, rad + (billow - 0.5) * 0.34);
        d[idx] = 240; d[idx + 1] = 246; d[idx + 2] = 248;
        d[idx + 3] = (clamp01(env * (0.34 + billow * 0.40)) * 255) | 0;
      }
    }
    g.putImageData(img, 0, 0);
    return toTexture(THREE, c, { srgb: true, clamp: true }, reg);
  }

  function buildGaussianSpriteTexture(THREE, reg) {
    var s = 64, c = makeCanvas(s, s), g = c.getContext('2d');
    var grad = g.createRadialGradient(s * 0.5, s * 0.5, 0, s * 0.5, s * 0.5, s * 0.49);
    grad.addColorStop(0.0, 'rgba(255, 255, 255, 1.0)');
    grad.addColorStop(0.32, 'rgba(255, 255, 255, 0.65)');
    grad.addColorStop(0.68, 'rgba(255, 255, 255, 0.18)');
    grad.addColorStop(1.0, 'rgba(255, 255, 255, 0.0)');
    g.fillStyle = grad; g.fillRect(0, 0, s, s);
    return toTexture(THREE, c, { srgb: true, clamp: true }, reg);
  }

  function buildSkyPanoramaTexture(THREE, moodKey, reg) {
    var w = 2048, h = 1024, c = makeCanvas(w, h), g = c.getContext('2d');
    var img = g.createImageData(w, h), d = img.data;

    var pal;
    if (moodKey === 'madhyahna_tapovan') {
      pal = {
        zenith: [26, 86, 174], mid: [82, 156, 218], horizon: [198, 228, 240],
        ground: [34, 58, 38], cloudLit: [255, 252, 244], cloudShadow: [134, 168, 198],
        sunTint: [255, 246, 210], sunU: 0.44, sunElev: 0.25, seed: 9109
      };
    } else if (moodKey === 'sandhya_aarti') {
      pal = {
        zenith: [14, 22, 54], mid: [44, 52, 102], horizon: [188, 108, 76],
        ground: [18, 24, 24], cloudLit: [228, 138, 96], cloudShadow: [46, 48, 82],
        sunTint: [255, 164, 88], sunU: 0.44, sunElev: 0.09, seed: 9221
      };
    } else {
      pal = {
        zenith: [44, 96, 156], mid: [134, 174, 206], horizon: [252, 228, 182],
        ground: [42, 60, 40], cloudLit: [255, 244, 214], cloudShadow: [148, 166, 192],
        sunTint: [255, 228, 158], sunU: 0.44, sunElev: 0.14, seed: 9011
      };
    }

    for (var y = 0; y < h; y++) {
      var v = y / h, elev = 0.5 - v;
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
        var u = x / w, idx = (y * w + x) * 4;
        var r = baseR, gr = baseG, b = baseB;

        var sunAngDist = Math.abs(((u - pal.sunU + 1.5) % 1.0) - 0.5);
        var sunProx = Math.exp(-sunAngDist * 5.0) * Math.exp(-Math.abs(elev - pal.sunElev) * 4.8);
        r = lerp(r, pal.sunTint[0], sunProx * 0.58);
        gr = lerp(gr, pal.sunTint[1], sunProx * 0.52);
        b = lerp(b, pal.sunTint[2], sunProx * 0.38);

        if (elev > 0.01 && elev < 0.34) {
          var cBand = smoothstep(0.01, 0.06, elev) * (1.0 - smoothstep(0.16, 0.34, elev));
          var cNoise = tileFbm2D(u, clamp01(elev * 3.2), 6, 4, pal.seed);
          var cMask = clamp01((cNoise - 0.48) * 3.2) * cBand;
          var cTopLit = clamp01((elev * 4.0) + (cNoise - 0.4) * 0.5);
          r = lerp(r, lerp(pal.cloudShadow[0], pal.cloudLit[0], cTopLit), cMask * 0.56);
          gr = lerp(gr, lerp(pal.cloudShadow[1], pal.cloudLit[1], cTopLit), cMask * 0.56);
          b = lerp(b, lerp(pal.cloudShadow[2], pal.cloudLit[2], cTopLit), cMask * 0.56);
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
   * 10. MASTER PBR MATERIAL & TEXTURE KIT FACTORY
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

    var earthSet = buildCourtyardEarthSet(THREE, 1024, 8001, textures);
    var mountainSet = buildDistantMountainSet(THREE, 1024, 8089, textures);
    var wallSet = buildMudPlasterWallSet(THREE, 1024, 512, 'wall_mandana', textures);
    var plainMudSet = buildMudPlasterWallSet(THREE, 512, 512, 'plain_mud', textures);
    var plinthSet = buildMudPlasterWallSet(THREE, 512, 256, 'plinth', textures);
    var thatchSet = buildStrawThatchSet(THREE, 1024, textures);
    var masonrySet = buildStoneMasonrySet(THREE, 512, 8311, textures);
    var mossRockSet = buildMossRockSet(THREE, 512, 8347, false, textures);
    var wetRockSet = buildMossRockSet(THREE, 512, 8377, true, textures);
    var matkaSet = buildMittiMatkaSet(THREE, 256, textures);
    var steleSet = buildAashramBrandSteleSet(THREE, textures);
    var timberSet = buildTimberWoodSet(THREE, 512, textures);
    var banyanBarkSet = buildTreeBarkSet(THREE, 512, 8543, true, textures);
    var woodlandBarkSet = buildTreeBarkSet(THREE, 512, 8581, false, textures);
    var brassSet = buildAgedBrassSet(THREE, 256, textures);

    var thatchFringeTex = buildThatchFringeTexture(THREE, textures);
    var kushaMatTex = buildKushaMatTexture(THREE, textures);
    var granthTex = buildGranthScrollTexture(THREE, textures);
    var banyanBoughTex = buildRichGreenCanopyTexture(THREE, 8601, true, textures);
    var woodlandBoughTex = buildRichGreenCanopyTexture(THREE, 8639, false, textures);
    var bananaLeafTex = buildBananaLeafTexture(THREE, textures);
    var bananaStemTex = buildBananaStemTexture(THREE, textures);
    var marigoldTex = buildMarigoldGarlandTexture(THREE, textures);
    var grassTex = buildMeadowGrassTexture(THREE, textures);
    var fernTex = buildSwordFernTexture(THREE, textures);
    var flowerTex = buildWildFlowerTexture(THREE, textures);
    var lotusPadTex = buildLotusPadTexture(THREE, textures);
    var peacockTrainTex = buildPeacockTrainTexture(THREE, textures);
    var deerCoatTex = buildSpottedDeerCoatTexture(THREE, textures);
    var cowWhiteTex = buildCowCoatTexture(THREE, true, textures);
    var cowBrownTex = buildCowCoatTexture(THREE, false, textures);

    var mistPuffTex = buildMistPuffTexture(THREE, textures);
    var gaussianSpriteTex = buildGaussianSpriteTexture(THREE, textures);

    var mats = {
      courtyardEarthMat: regMat(new THREE.MeshStandardMaterial({
        map: earthSet.map,
        bumpMap: earthSet.bumpMap,
        bumpScale: 0.14,
        roughnessMap: earthSet.roughnessMap,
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

      hutWallMat: regMat(new THREE.MeshStandardMaterial({
        map: wallSet.map,
        bumpMap: wallSet.bumpMap,
        bumpScale: 0.12,
        roughnessMap: wallSet.roughnessMap,
        roughness: 0.93,
        metalness: 0.0,
        envMapIntensity: 0.16
      })),

      hutGableMudMat: regMat(new THREE.MeshStandardMaterial({
        map: plainMudSet.map,
        bumpMap: plainMudSet.bumpMap,
        bumpScale: 0.12,
        roughnessMap: plainMudSet.roughnessMap,
        roughness: 0.93,
        metalness: 0.0,
        envMapIntensity: 0.16
      })),

      hutPlinthMat: regMat(new THREE.MeshStandardMaterial({
        map: plinthSet.map,
        bumpMap: plinthSet.bumpMap,
        bumpScale: 0.12,
        roughnessMap: plinthSet.roughnessMap,
        roughness: 0.92,
        metalness: 0.0,
        envMapIntensity: 0.16
      })),

      thatchRoofMat: regMat(new THREE.MeshStandardMaterial({
        map: thatchSet.map,
        bumpMap: thatchSet.bumpMap,
        bumpScale: 0.22,
        roughnessMap: thatchSet.roughnessMap,
        roughness: 0.94,
        metalness: 0.0,
        side: THREE.DoubleSide,
        envMapIntensity: 0.14
      })),

      thatchFringeMat: regMat(new THREE.MeshStandardMaterial({
        map: thatchFringeTex,
        alphaTest: 0.34,
        transparent: false,
        side: THREE.DoubleSide,
        roughness: 0.92,
        metalness: 0.0,
        envMapIntensity: 0.14
      })),

      stoneMasonryMat: regMat(new THREE.MeshStandardMaterial({
        map: masonrySet.map,
        bumpMap: masonrySet.bumpMap,
        bumpScale: 0.16,
        roughnessMap: masonrySet.roughnessMap,
        roughness: 0.90,
        metalness: 0.02,
        envMapIntensity: 0.18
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

      wetGhatStoneMat: regMat(new THREE.MeshStandardMaterial({
        map: wetRockSet.map,
        bumpMap: wetRockSet.bumpMap,
        bumpScale: 0.14,
        roughnessMap: wetRockSet.roughnessMap,
        roughness: 0.46,
        metalness: 0.03,
        vertexColors: true,
        envMapIntensity: 0.40
      })),

      aashramBrandSteleMat: regMat(new THREE.MeshStandardMaterial({
        map: steleSet.map,
        bumpMap: steleSet.bumpMap,
        bumpScale: 0.09,
        roughnessMap: steleSet.roughnessMap,
        roughness: 0.86,
        metalness: 0.04,
        envMapIntensity: 0.22
      })),

      carvedTimberMat: regMat(new THREE.MeshStandardMaterial({
        map: timberSet.map,
        bumpMap: timberSet.bumpMap,
        bumpScale: 0.12,
        roughnessMap: timberSet.roughnessMap,
        roughness: 0.84,
        metalness: 0.02,
        envMapIntensity: 0.18
      })),

      darkWindowShutterMat: regMat(new THREE.MeshStandardMaterial({
        color: 0x3b2a1b,
        bumpMap: timberSet.bumpMap,
        bumpScale: 0.08,
        roughness: 0.88,
        metalness: 0.0,
        envMapIntensity: 0.14
      })),

      woodCutEndMat: regMat(new THREE.MeshStandardMaterial({
        color: 0xc8a472,
        roughness: 0.86,
        metalness: 0.0,
        envMapIntensity: 0.14
      })),

      splitBambooMat: regMat(new THREE.MeshStandardMaterial({
        color: 0x8d7648,
        bumpMap: timberSet.bumpMap,
        bumpScale: 0.06,
        roughness: 0.80,
        metalness: 0.0,
        envMapIntensity: 0.16
      })),

      kushaMat: regMat(new THREE.MeshStandardMaterial({
        map: kushaMatTex,
        roughness: 0.90,
        metalness: 0.0,
        envMapIntensity: 0.14
      })),

      granthScrollMat: regMat(new THREE.MeshStandardMaterial({
        map: granthTex,
        roughness: 0.82,
        metalness: 0.0,
        envMapIntensity: 0.16
      })),

      terracottaMat: regMat(new THREE.MeshStandardMaterial({
        map: matkaSet.map,
        bumpMap: matkaSet.bumpMap,
        bumpScale: 0.05,
        roughness: 0.78,
        metalness: 0.02,
        envMapIntensity: 0.22
      })),

      agedBrassMat: regMat(new THREE.MeshStandardMaterial({
        map: brassSet.map,
        bumpMap: brassSet.bumpMap,
        bumpScale: 0.04,
        roughnessMap: brassSet.roughnessMap,
        roughness: 0.36,
        metalness: 0.78,
        envMapIntensity: 0.62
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

      woodlandBarkMat: regMat(new THREE.MeshStandardMaterial({
        map: woodlandBarkSet.map,
        bumpMap: woodlandBarkSet.bumpMap,
        bumpScale: 0.16,
        roughnessMap: woodlandBarkSet.roughnessMap,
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

      bananaStemMat: regMat(new THREE.MeshStandardMaterial({
        map: bananaStemTex,
        roughness: 0.88,
        metalness: 0.0,
        envMapIntensity: 0.14
      })),

      banyanBoughMat: regMat(attachAashramWindShader(new THREE.MeshStandardMaterial({
        map: banyanBoughTex,
        alphaTest: 0.34,
        transparent: false,
        side: THREE.DoubleSide,
        roughness: 0.74,
        metalness: 0.0,
        envMapIntensity: 0.20
      }), windUniforms, 'canopy')),

      woodlandCanopyMat: regMat(attachAashramWindShader(new THREE.MeshStandardMaterial({
        map: woodlandBoughTex,
        alphaTest: 0.34,
        transparent: false,
        side: THREE.DoubleSide,
        roughness: 0.76,
        metalness: 0.0,
        envMapIntensity: 0.18
      }), windUniforms, 'canopy')),

      bananaLeafMat: regMat(attachAashramWindShader(new THREE.MeshStandardMaterial({
        map: bananaLeafTex,
        alphaTest: 0.34,
        transparent: false,
        side: THREE.DoubleSide,
        roughness: 0.66,
        metalness: 0.0,
        envMapIntensity: 0.22
      }), windUniforms, 'canopy')),

      marigoldGarlandMat: regMat(attachAashramWindShader(new THREE.MeshStandardMaterial({
        map: marigoldTex,
        alphaTest: 0.34,
        transparent: false,
        side: THREE.DoubleSide,
        roughness: 0.68,
        metalness: 0.0,
        envMapIntensity: 0.22
      }), windUniforms, 'garland')),

      meadowGrassMat: regMat(attachAashramWindShader(new THREE.MeshStandardMaterial({
        map: grassTex,
        alphaTest: 0.32,
        transparent: false,
        side: THREE.DoubleSide,
        roughness: 0.78,
        metalness: 0.0,
        envMapIntensity: 0.18
      }), windUniforms, 'ground')),

      swordFernMat: regMat(attachAashramWindShader(new THREE.MeshStandardMaterial({
        map: fernTex,
        alphaTest: 0.34,
        transparent: false,
        side: THREE.DoubleSide,
        roughness: 0.74,
        metalness: 0.0,
        envMapIntensity: 0.20
      }), windUniforms, 'ground')),

      wildFlowerMat: regMat(attachAashramWindShader(new THREE.MeshStandardMaterial({
        map: flowerTex,
        alphaTest: 0.32,
        transparent: false,
        side: THREE.DoubleSide,
        roughness: 0.68,
        metalness: 0.0,
        envMapIntensity: 0.22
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
        color: 0xf8eff2,
        roughness: 0.52,
        metalness: 0.0,
        envMapIntensity: 0.24
      })),

      marigoldPetalMat: regMat(new THREE.MeshStandardMaterial({
        color: 0xf28c1c,
        roughness: 0.68,
        metalness: 0.0,
        envMapIntensity: 0.20
      })),

      peacockTrainMat: regMat(new THREE.MeshStandardMaterial({
        map: peacockTrainTex,
        alphaTest: 0.36,
        transparent: false,
        side: THREE.DoubleSide,
        roughness: 0.46,
        metalness: 0.18,
        envMapIntensity: 0.38
      })),

      peacockBlueMat: regMat(new THREE.MeshStandardMaterial({
        color: 0x164a96,
        roughness: 0.42,
        metalness: 0.24,
        envMapIntensity: 0.46
      })),

      deerCoatMat: regMat(new THREE.MeshStandardMaterial({
        map: deerCoatTex,
        roughness: 0.80,
        metalness: 0.0,
        envMapIntensity: 0.16
      })),

      cowWhiteMat: regMat(new THREE.MeshStandardMaterial({
        map: cowWhiteTex,
        roughness: 0.84,
        metalness: 0.0,
        envMapIntensity: 0.14
      })),

      cowBrownMat: regMat(new THREE.MeshStandardMaterial({
        map: cowBrownTex,
        roughness: 0.84,
        metalness: 0.0,
        envMapIntensity: 0.14
      }))
    };

    function getSkyTexture(moodKey) {
      var key = moodKey || 'pratah_yajna';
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
   * 11. REGISTER SUBMODULE (Acode HTTP + MT Manager Auto-Loader Compatible!)
   * -------------------------------------------------------------------------- */
  var api = {
    version: '2.0.0',
    createKit: createKit
  };

  STUDIO._AashramTextures = api;

  if (typeof STUDIO.registerModule === 'function') {
    STUDIO.registerModule('world_08a_aashram_textures', api);
  } else if (STUDIO.events && typeof STUDIO.events.emit === 'function') {
    STUDIO.events.emit('module:registered', { id: 'world_08a_aashram_textures', module: api });
  }
})(window);