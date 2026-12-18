/* ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO
 * WORLD #5: ANJANI PARVATIYA GUFA — SACRED DAWN CAVERN & JANM-VEDI
 * FILE 1 OF 5: world_05a_gufa_textures.js (v1.0 — Cave Geology & Dawn PBR)
 * ----------------------------------------------------------------------------
 * Path: universe/worlds_3d/gufa/world_05a_gufa_textures.js
 * Namespace: STUDIO._GufaTextures
 *
 * PHOTOREALISTIC SACRED CAVERN & DAWN PBR SUITE:
 *   • caveRockMat: Stratified Anjaneri warm sandstone-umber & charcoal-basalt
 *     cavern walls (Domain-Warped Cellular Rock Facets -> ZERO Zebra Stripes!)
 *   • stalactiteMat: Damp mineral-stained flowstone & ceiling rock ribs
 *   • janmVediFloorMat: Flush y=0.000m ancient basalt floor inlaid with woven
 *     golden Kusha-grass & crimson-saffron silk Royal Janm-Aasan!
 *   • caveBrandSteleMat: Rock-cut Shilalekh lintel engraved cleanly with
 *     'T H E   U N T O L D   V E R S E' (ZERO ✦ star icons!)
 *   • Storytelling PBRs: Woven bamboo Phal-Tokri basket, Terracotta Diyas,
 *     Hammered Antique Brass Kamandalu & Glowing Amber-Quartz Crystal!
 *   • Hanging Cave Vines, Dawn Ferns, Exterior Forest Boughs, 1:1 Mist Puff,
 *     64x64 Gaussian Dust Sprite & 2048x1024 Micro-Dithered Dawn Skies!
 *
 * STRICT ADRENO 650 + UNREALBLOOMPASS SAFETY:
 *   • ZERO normalMap anywhere (strictly bumpMap + roughnessMap + Baked AO)
 *   • ZERO Math.random() (100% deterministic hash + STUDIO.MathKit)
 * ============================================================================ */
(function (global) {
  'use strict';

  var STUDIO = global.UNTOLD_STUDIO;
  if (!STUDIO) {
    throw new Error('[world_05a_gufa_textures] UNTOLD_STUDIO core not loaded!');
  }
  var M = STUDIO.MathKit;

  /* --------------------------------------------------------------------------
   * 1. DETERMINISTIC 2D HASH, NOISE, CELLULAR VORONOI & RIDGED GEOLOGY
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
   * 2. VERTEX-WELDING SMOOTH INDEXER + TRIPLANAR BOX-PROJECTED UVs
   * -------------------------------------------------------------------------- */
  function toIndexedSmoothGeometry(THREE, srcGeo, precision) {
    var pos = srcGeo.attributes.position;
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
      if (ay >= ax && ay >= az) { u = x * scale; v = z * scale; }
      else if (ax >= ay && ax >= az) { u = z * scale; v = y * scale; }
      else { u = x * scale; v = y * scale; }
      uvs[i * 2] = u;
      uvs[i * 2 + 1] = v;
    }
    geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    return geo;
  }

  /* --------------------------------------------------------------------------
   * 3. CANVAS & TEXTURE HELPERS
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
    if (opts.repeatX || opts.repeatY) tex.repeat.set(opts.repeatX || 1, opts.repeatY || 1);
    if (opts.srgb) tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = opts.anisotropy || 4;
    tex.needsUpdate = true;
    if (registry) registry.push(tex);
    return tex;
  }

  /* --------------------------------------------------------------------------
   * 4. CAVE GEOLOGY PBR SETS: WARM ANJANERI SANDSTONE-BASALT + FLOWSTONE
   *    (Domain-Warped Cellular Cleavage + Calcite Mineral Grit -> ZERO Worms!)
   * -------------------------------------------------------------------------- */
  function buildCaveRockSet(THREE, size, seed, isDampFlowstone, reg) {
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

        var warpU = u + (tileFbm2D(u, v, 4, 3, seed + 13) - 0.5) * 0.17;
        var warpV = v + (tileFbm2D(u + 0.43, v + 0.19, 4, 3, seed + 29) - 0.5) * 0.15;

        var cellA = tileCellularRock2D(warpU, warpV, 5, seed + 101);
        var cellB = tileCellularRock2D(warpU * 0.8 + warpV * 0.2, warpV * 0.85 - warpU * 0.15, 10, seed + 157);
        var strataWarm = tileFbm2D(u * 0.8, v * 1.4, 4, 4, seed + 223);
        var grit = tileFbm2D(u, v, 24, 3, seed + 307);
        var speck = hash2(x, y, seed + 409);

        var crackA = 1.0 - smoothstep(0.0, 0.22, cellA.edge);
        var crackB = 1.0 - smoothstep(0.0, 0.20, cellB.edge);
        var ridgeCrack = clamp01((tileRidged2D(warpU, warpV, 12, 3, seed + 503) - 0.80) * 5.0);
        var fissure = clamp01(crackA * 0.72 + crackB * 0.46 + ridgeCrack * 0.54);

        // Warm ochre-umber sandstone veins interleaved with cool dark basalt mineral
        var warmBand = smoothstep(0.42, 0.74, strataWarm);
        var calciteSpec = clamp01((grit - 0.68) * 3.8) * (speck > 0.72 ? 1.0 : 0.2);

        var tone = clamp01(cellA.tone * 0.34 + cellB.tone * 0.24 + strataWarm * 0.28 + grit * 0.14);
        var r, g, b;
        if (isDampFlowstone) {
          // Mineral-rich dark stalactite dripstone (natural damp matte-stone, NOT shiny!)
          r = lerp(52, 104, tone) + warmBand * 22 + (speck - 0.5) * 12;
          g = lerp(46, 88, tone) + warmBand * 12 + (speck - 0.5) * 11;
          b = lerp(44, 78, tone) + (speck - 0.5) * 11;
        } else {
          // Warm Anjaneri Sandstone-Basalt Cavern Wall
          r = lerp(66, 134, tone) + warmBand * 24 + (speck - 0.5) * 14;
          g = lerp(56, 108, tone) + warmBand * 14 + (speck - 0.5) * 13;
          b = lerp(50, 90, tone) + (speck - 0.5) * 12;
        }

        // Subtle pale lime/calcite mineral seepage streaks on damp cave stone
        var mineralSeep = clamp01((tileFbm2D(u * 1.8, v * 0.5, 8, 3, seed + 701) - 0.68) * 4.5) * (isDampFlowstone ? 0.55 : 0.22);
        r = lerp(r, 158, mineralSeep * 0.38);
        g = lerp(g, 146, mineralSeep * 0.38);
        b = lerp(b, 126, mineralSeep * 0.38);

        var ao = 1.0 - fissure * 0.62;
        dC[idx] = clamp01((r * ao) / 255) * 255;
        dC[idx + 1] = clamp01((g * ao) / 255) * 255;
        dC[idx + 2] = clamp01((b * ao) / 255) * 255;
        dC[idx + 3] = 255;

        var bVal = 0.54 + (tone - 0.5) * 0.26 + (grit - 0.5) * 0.18 + (speck - 0.5) * 0.10 - fissure * 0.62;
        var bByte = (clamp01(bVal) * 255) | 0;
        dB[idx] = dB[idx + 1] = dB[idx + 2] = bByte;
        dB[idx + 3] = 255;

        var rVal = isDampFlowstone
          ? (0.80 - grit * 0.08 - calciteSpec * 0.09 + fissure * 0.10)
          : (0.94 - grit * 0.04 - calciteSpec * 0.08 + fissure * 0.04);
        var rByte = (clamp01(rVal) * 255) | 0;
        dR[idx] = dR[idx + 1] = dR[idx + 2] = rByte;
        dR[idx + 3] = 255;
      }
    }

    gCol.putImageData(imgC, 0, 0); gBmp.putImageData(imgB, 0, 0); gRgh.putImageData(imgR, 0, 0);
    return {
      map: toTexture(THREE, cCol, { srgb: true }, reg),
      bumpMap: toTexture(THREE, cBmp, { srgb: false }, reg),
      roughnessMap: toTexture(THREE, cRgh, { srgb: false }, reg)
    };
  }

  /* Organic Cave Entrance Moss, Forest Soil & Dawn Earth (ZERO Wavy Stripes!) */
  function buildCaveMossEarthSet(THREE, size, seed, reg) {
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
        var macro = tileFbm2D(u, v, 4, 4, seed + 19);
        var clump = tileFbm2D(u + 0.27, v + 0.63, 12, 3, seed + 43);
        var fine = tileFbm2D(u, v, 32, 3, seed + 79);
        var grain = hash2(x, y, seed + 109);

        var soilPatch = clamp01((0.40 - macro) * 4.2);
        var tone = clump * 0.54 + fine * 0.34 + macro * 0.12;
        var r = lerp(34, 68, tone) + (grain - 0.5) * 14;
        var g = lerp(52, 92, tone) + (grain - 0.5) * 15;
        var b = lerp(26, 44, tone) + (grain - 0.5) * 10;

        // Warm dark forest humus soil & sandstone pebbles
        r = lerp(r, 68 + fine * 22 + (grain - 0.5) * 14, soilPatch);
        g = lerp(g, 54 + fine * 18 + (grain - 0.5) * 12, soilPatch);
        b = lerp(b, 42 + fine * 14 + (grain - 0.5) * 10, soilPatch);

        dC[idx] = clamp01(r / 255) * 255;
        dC[idx + 1] = clamp01(g / 255) * 255;
        dC[idx + 2] = clamp01(b / 255) * 255;
        dC[idx + 3] = 255;

        var bByte = (clamp01(0.45 + clump * 0.28 + fine * 0.22 + (grain - 0.5) * 0.16 - soilPatch * 0.18) * 255) | 0;
        dB[idx] = dB[idx + 1] = dB[idx + 2] = bByte; dB[idx + 3] = 255;
        var rByte = (clamp01(0.95 - fine * 0.04) * 255) | 0;
        dR[idx] = dR[idx + 1] = dR[idx + 2] = rByte; dR[idx + 3] = 255;
      }
    }
    gCol.putImageData(imgC, 0, 0); gBmp.putImageData(imgB, 0, 0); gRgh.putImageData(imgR, 0, 0);
    return {
      map: toTexture(THREE, cCol, { srgb: true }, reg),
      bumpMap: toTexture(THREE, cBmp, { srgb: false }, reg),
      roughnessMap: toTexture(THREE, cRgh, { srgb: false }, reg)
    };
  }

  /* --------------------------------------------------------------------------
   * 5. FLUSH y=0.000m SACRED JANM-VEDI FLOOR + KUSHA-SILK MAT & ROCK CARVINGS
   * -------------------------------------------------------------------------- */
  function buildJanmVediFloorSet(THREE, size, reg) {
    var cCol = makeCanvas(size, size);
    var cBmp = makeCanvas(size, size);
    var cRgh = makeCanvas(size, size);
    var gCol = cCol.getContext('2d');
    var gBmp = cBmp.getContext('2d');
    var gRgh = cRgh.getContext('2d');

    var cx = size * 0.5, cy = size * 0.5, maxR = size * 0.49;
    var imgC = gCol.createImageData(size, size);
    var imgB = gBmp.createImageData(size, size);
    var imgR = gRgh.createImageData(size, size);
    var dC = imgC.data, dB = imgB.data, dR = imgR.data;

    for (var y = 0; y < size; y++) {
      var dy = (y - cy) / maxR;
      for (var x = 0; x < size; x++) {
        var dx = (x - cx) / maxR;
        var rDist = Math.sqrt(dx * dx + dy * dy);
        var ang = Math.atan2(dy, dx);
        var idx = (y * size + x) * 4;

        // Irregular hand-dressed sandstone-basalt cave slabs around central woven Kusha-silk mat!
        var ringIdx = Math.floor(rDist * 6.0);
        var ringFrac = (rDist * 6.0) - ringIdx;
        var segCount = Math.max(8, (ringIdx + 1) * 7);
        var angNorm = (ang + Math.PI) / (Math.PI * 2);
        var segVal = angNorm * segCount + (ringIdx % 2) * 0.45;
        var segIdx = Math.floor(segVal);
        var segFrac = segVal - segIdx;

        var slabRand = hash2(ringIdx * 19 + 3, segIdx * 31 + 7, 2409);
        var grain = fbm2D(x * 0.044, y * 0.044, 4, 2423);
        var dust = fbm2D(x * 0.015 + 2.3, y * 0.015 + 1.1, 3, 2447);
        var pit = hash2(x, y, 2467);

        var jointR = (ringFrac < 0.020 || ringFrac > 0.980) ? 1.0 : 0.0;
        var jointA = (segFrac < 0.015 || segFrac > 0.985) ? 1.0 : 0.0;
        var mortar = rDist > 0.36 ? Math.max(jointR, jointA) : 0.0;

        // Moss creeping gently inward along outer cave-edge stones
        var outerMossN = fbm2D(x * 0.030 + 1.2, y * 0.030 + 4.5, 3, 2477);
        var rimMoss = clamp01((rDist - 0.72) * 3.8) * smoothstep(0.35, 0.70, outerMossN);

        var tone = clamp01(0.24 + slabRand * 0.22 + grain * 0.34 + (dust - 0.5) * 0.16 + (pit - 0.5) * 0.08);
        var R = lerp(56, 98, tone);
        var G = lerp(49, 86, tone);
        var B = lerp(44, 74, tone);

        R = lerp(R, 34, mortar * 0.65);
        G = lerp(G, 30, mortar * 0.65);
        B = lerp(B, 28, mortar * 0.65);

        R = lerp(R, 40 + grain * 18, rimMoss * 0.80);
        G = lerp(G, 62 + grain * 24, rimMoss * 0.80);
        B = lerp(B, 32 + grain * 12, rimMoss * 0.80);

        // Central Woven Golden Kusha-Grass & Crimson-Bordered Sacred Janm-Aasan (rDist <= 0.36!)
        var matAlpha = 1.0 - smoothstep(0.345, 0.362, rDist);
        if (matAlpha > 0.001) {
          var weaveX = Math.sin(x * 0.75) * 0.5 + 0.5;
          var weaveY = Math.sin(y * 0.75) * 0.5 + 0.5;
          var kushaWeave = (Math.floor(x / 5 + y / 5) % 2 === 0) ? weaveX : weaveY;

          // Rich warm golden Kusha-reed body
          var mR = lerp(142, 188, kushaWeave * 0.7 + grain * 0.3);
          var mG = lerp(110, 152, kushaWeave * 0.7 + grain * 0.3);
          var mB = lerp(52, 76, kushaWeave * 0.7 + grain * 0.3);

          // Royal Crimson-Saffron Woven Border Band (rDist 0.28..0.345)
          var borderBand = smoothstep(0.275, 0.288, rDist) * (1.0 - smoothstep(0.338, 0.352, rDist));
          var goldThread = smoothstep(0.286, 0.292, rDist) * (1.0 - smoothstep(0.296, 0.302, rDist)) +
                           smoothstep(0.326, 0.332, rDist) * (1.0 - smoothstep(0.336, 0.342, rDist));
          mR = lerp(mR, 148, borderBand);
          mG = lerp(mG, 36, borderBand);
          mB = lerp(mB, 28, borderBand);
          mR = lerp(mR, 204, clamp01(goldThread));
          mG = lerp(mG, 168, clamp01(goldThread));
          mB = lerp(mB, 78, clamp01(goldThread));

          R = lerp(R, mR, matAlpha);
          G = lerp(G, mG, matAlpha);
          B = lerp(B, mB, matAlpha);
        }

        dC[idx] = clamp01(R / 255) * 255;
        dC[idx + 1] = clamp01(G / 255) * 255;
        dC[idx + 2] = clamp01(B / 255) * 255;
        dC[idx + 3] = 255;

        var matBump = matAlpha > 0.5 ? (0.58 + Math.sin(x * 0.75) * 0.14) : (0.54 + (grain - 0.5) * 0.28 - mortar * 0.46);
        var bB = (clamp01(matBump) * 255) | 0;
        dB[idx] = dB[idx + 1] = dB[idx + 2] = bB; dB[idx + 3] = 255;

        var rB = (clamp01(0.92 + (0.5 - grain) * 0.05) * 255) | 0;
        dR[idx] = dR[idx + 1] = dR[idx + 2] = rB; dR[idx + 3] = 255;
      }
    }
    gCol.putImageData(imgC, 0, 0); gBmp.putImageData(imgB, 0, 0); gRgh.putImageData(imgR, 0, 0);

    // Subtle carved saffron-kumkum lotus mandala emblem at very center of Kusha-silk mat
    gCol.save();
    gCol.translate(cx, cy);
    for (var i = 0; i < 8; i++) {
      gCol.save();
      gCol.rotate((i / 8) * Math.PI * 2);
      gCol.beginPath();
      gCol.moveTo(0, -maxR * 0.04);
      gCol.quadraticCurveTo(maxR * 0.045, -maxR * 0.11, 0, -maxR * 0.16);
      gCol.quadraticCurveTo(-maxR * 0.045, -maxR * 0.11, 0, -maxR * 0.04);
      gCol.fillStyle = 'rgba(166, 48, 32, 0.34)';
      gCol.fill();
      gCol.strokeStyle = 'rgba(202, 162, 76, 0.65)';
      gCol.lineWidth = 1.6;
      gCol.stroke();
      gCol.restore();
    }
    gCol.beginPath(); gCol.arc(0, 0, maxR * 0.045, 0, Math.PI * 2);
    gCol.fillStyle = 'rgba(182, 54, 34, 0.55)'; gCol.fill();
    gCol.strokeStyle = 'rgba(214, 174, 84, 0.85)'; gCol.lineWidth = 2; gCol.stroke();
    gCol.restore();

    return {
      map: toTexture(THREE, cCol, { srgb: true, clamp: true }, reg),
      bumpMap: toTexture(THREE, cBmp, { srgb: false, clamp: true }, reg),
      roughnessMap: toTexture(THREE, cRgh, { srgb: false, clamp: true }, reg)
    };
  }

  /* Ajanta-Inspired Rock-Cut Sandstone-Basalt Temple Relief */
  function buildRockCutFriezeSet(THREE, size, reg) {
    var cCol = makeCanvas(size, size);
    var cBmp = makeCanvas(size, size);
    var cRgh = makeCanvas(size, size);
    var gCol = cCol.getContext('2d');
    var gBmp = cBmp.getContext('2d');
    var gRgh = cRgh.getContext('2d');

    var grad = gCol.createLinearGradient(0, 0, 0, size);
    grad.addColorStop(0.0, '#45382e');
    grad.addColorStop(0.24, '#635042');
    grad.addColorStop(0.52, '#57463a');
    grad.addColorStop(0.82, '#645142');
    grad.addColorStop(1.0, '#3d3128');
    gCol.fillStyle = grad; gCol.fillRect(0, 0, size, size);
    gBmp.fillStyle = '#808080'; gBmp.fillRect(0, 0, size, size);
    gRgh.fillStyle = '#e8e8e8'; gRgh.fillRect(0, 0, size, size);

    function drawBand(yF, hF, col, bmp) {
      gCol.fillStyle = col; gCol.fillRect(0, yF * size, size, hF * size);
      gBmp.fillStyle = bmp; gBmp.fillRect(0, yF * size, size, hF * size);
    }
    drawBand(0.0, 0.05, '#382d25', '#424242');
    drawBand(0.05, 0.045, '#76614f', '#d4d4d4');
    drawBand(0.28, 0.03, '#3c3027', '#484848');
    drawBand(0.72, 0.03, '#3c3027', '#484848');
    drawBand(0.905, 0.045, '#725d4c', '#d0d0d0');
    drawBand(0.95, 0.05, '#342a22', '#3c3c3c');

    var petals = 14, pw = size / petals;
    [0.135, 0.765].forEach(function (baseY) {
      for (var i = 0; i < petals; i++) {
        var px = (i + 0.5) * pw, py = baseY * size, ph = size * 0.125;
        [gCol, gBmp].forEach(function (ctx, isBmp) {
          ctx.beginPath();
          ctx.moveTo(px - pw * 0.43, py + ph);
          ctx.quadraticCurveTo(px - pw * 0.40, py + ph * 0.18, px, py);
          ctx.quadraticCurveTo(px + pw * 0.40, py + ph * 0.18, px + pw * 0.43, py + ph);
          ctx.closePath();
          ctx.fillStyle = isBmp ? '#cacaca' : '#6c5848'; ctx.fill();
          ctx.lineWidth = 1.6; ctx.strokeStyle = isBmp ? '#4e4e4e' : '#45382e'; ctx.stroke();
        });
      }
    });

    var niches = 5, nw = size / niches;
    for (var n = 0; n < niches; n++) {
      var nx = (n + 0.5) * nw, topY = size * 0.34, botY = size * 0.69;
      gCol.fillStyle = '#40342b'; gCol.fillRect(nx - nw * 0.34, topY, nw * 0.68, botY - topY);
      gBmp.fillStyle = '#4a4a4a'; gBmp.fillRect(nx - nw * 0.34, topY, nw * 0.68, botY - topY);
      [gCol, gBmp].forEach(function (ctx, isBmp) {
        ctx.beginPath();
        ctx.moveTo(nx - nw * 0.32, botY);
        ctx.lineTo(nx - nw * 0.32, topY + nw * 0.22);
        ctx.quadraticCurveTo(nx, topY - nw * 0.03, nx + nw * 0.32, topY + nw * 0.22);
        ctx.lineTo(nx + nw * 0.32, botY);
        ctx.lineWidth = 4; ctx.strokeStyle = isBmp ? '#d2d2d2' : '#786250'; ctx.stroke();
      });
    }

    var prng = M.mulberry32(4211);
    for (var k = 0; k < 5000; k++) {
      gCol.fillStyle = prng() > 0.5 ? 'rgba(220,196,170,0.06)' : 'rgba(26,18,14,0.09)';
      gCol.fillRect(prng() * size, prng() * size, 2.8, 2.2);
    }

    return {
      map: toTexture(THREE, cCol, { srgb: true }, reg),
      bumpMap: toTexture(THREE, cBmp, { srgb: false }, reg),
      roughnessMap: toTexture(THREE, cRgh, { srgb: false }, reg)
    };
  }

  /* Rock-Cut Shilalekh Tablet: 'T H E   U N T O L D   V E R S E' (ZERO ✦!) */
  function buildCaveBrandSteleSet(THREE, reg) {
    var w = 1024, h = 256;
    var cCol = makeCanvas(w, h);
    var cBmp = makeCanvas(w, h);
    var cRgh = makeCanvas(w, h);
    var gCol = cCol.getContext('2d');
    var gBmp = cBmp.getContext('2d');
    var gRgh = cRgh.getContext('2d');

    var grad = gCol.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0.0, '#44372d');
    grad.addColorStop(0.22, '#5c4b3d');
    grad.addColorStop(0.52, '#524236');
    grad.addColorStop(0.84, '#5c4b3d');
    grad.addColorStop(1.0, '#382d24');
    gCol.fillStyle = grad; gCol.fillRect(0, 0, w, h);
    gBmp.fillStyle = '#848484'; gBmp.fillRect(0, 0, w, h);
    gRgh.fillStyle = '#e6e6e6'; gRgh.fillRect(0, 0, w, h);

    var prng = M.mulberry32(4519);
    for (var n = 0; n < 4400; n++) {
      gCol.fillStyle = prng() > 0.5 ? 'rgba(225,204,178,0.06)' : 'rgba(24,18,14,0.10)';
      gCol.fillRect(prng() * w, prng() * h, 3.2, 2.2);
    }

    function hRule(y, thick, col, bmp) {
      gCol.fillStyle = col; gCol.fillRect(0, y, w, thick);
      gBmp.fillStyle = bmp; gBmp.fillRect(0, y, w, thick);
    }
    hRule(0, 14, '#342921', '#3c3c3c');
    hRule(14, 6, '#967844', '#d8d8d8');
    hRule(h - 20, 6, '#967844', '#d8d8d8');
    hRule(h - 14, 14, '#2f251d', '#383838');

    gCol.fillStyle = 'rgba(28, 22, 18, 0.34)';
    gCol.fillRect(48, 42, w - 96, h - 84);
    gCol.strokeStyle = '#927442'; gCol.lineWidth = 2.6;
    gCol.strokeRect(48, 42, w - 96, h - 84);
    gBmp.fillStyle = '#686868'; gBmp.fillRect(48, 42, w - 96, h - 84);

    // STRICTLY PURE CLEAN REGAL SERIF TEXT (ZERO ✦ STAR ICONS!)
    var brand = 'T H E   U N T O L D   V E R S E';
    var fontSpec = '700 42px Georgia, "Times New Roman", serif';

    gCol.font = fontSpec; gCol.textAlign = 'center'; gCol.textBaseline = 'middle';
    gCol.fillStyle = 'rgba(20, 14, 10, 0.86)';
    gCol.fillText(brand, w * 0.5 + 2.0, h * 0.5 + 2.2);
    gCol.fillStyle = 'rgba(232, 210, 178, 0.24)';
    gCol.fillText(brand, w * 0.5 - 1.0, h * 0.5 - 1.0);

    var tGrad = gCol.createLinearGradient(0, h * 0.34, 0, h * 0.68);
    tGrad.addColorStop(0.0, '#dcc184');
    tGrad.addColorStop(0.5, '#c4a262');
    tGrad.addColorStop(1.0, '#9a7b44');
    gCol.fillStyle = tGrad;
    gCol.fillText(brand, w * 0.5, h * 0.5);

    gBmp.font = fontSpec; gBmp.textAlign = 'center'; gBmp.textBaseline = 'middle';
    gBmp.fillStyle = '#2c2c2c'; gBmp.fillText(brand, w * 0.5, h * 0.5);

    gRgh.font = fontSpec; gRgh.textAlign = 'center'; gRgh.textBaseline = 'middle';
    gRgh.fillStyle = '#6e6e6e'; gRgh.fillText(brand, w * 0.5, h * 0.5);

    return {
      map: toTexture(THREE, cCol, { srgb: true, clamp: true }, reg),
      bumpMap: toTexture(THREE, cBmp, { srgb: false, clamp: true }, reg),
      roughnessMap: toTexture(THREE, cRgh, { srgb: false, clamp: true }, reg)
    };
  }

  /* --------------------------------------------------------------------------
   * 6. STORYTELLING CRAFT PBRs (WOVEN BASKET, TERRACOTTA, ANTIQUE BRASS)
   * -------------------------------------------------------------------------- */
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
        var cellX = Math.floor(u * 12), cellY = Math.floor(v * 8);
        var fx = (u * 12) - cellX, fy = (v * 8) - cellY;
        var isHoriz = (cellX + cellY) % 2 === 0;
        var arch = isHoriz ? Math.sin(fx * Math.PI) : Math.sin(fy * Math.PI);
        var reedGrain = hash2(x, y, 5201) * 0.14;

        var r = lerp(74, 152, arch * 0.8 + reedGrain);
        var g = lerp(52, 114, arch * 0.8 + reedGrain);
        var b = lerp(26, 62, arch * 0.8 + reedGrain);

        dC[idx] = r | 0; dC[idx + 1] = g | 0; dC[idx + 2] = b | 0; dC[idx + 3] = 255;
        var bB = (clamp01(0.25 + arch * 0.65 + reedGrain * 0.4) * 255) | 0;
        dB[idx] = dB[idx + 1] = dB[idx + 2] = bB; dB[idx + 3] = 255;
        var rB = (clamp01(0.90 - arch * 0.08) * 255) | 0;
        dR[idx] = dR[idx + 1] = dR[idx + 2] = rB; dR[idx + 3] = 255;
      }
    }
    gCol.putImageData(imgC, 0, 0); gBmp.putImageData(imgB, 0, 0); gRgh.putImageData(imgR, 0, 0);
    return {
      map: toTexture(THREE, cCol, { srgb: true }, reg),
      bumpMap: toTexture(THREE, cBmp, { srgb: false }, reg),
      roughnessMap: toTexture(THREE, cRgh, { srgb: false }, reg)
    };
  }

  function buildHammeredBrassSet(THREE, size, reg) {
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
        var hammer = tileFbm2D(u, v, 14, 3, 5303);
        dC[idx] = lerp(138, 208, hammer) | 0;
        dC[idx + 1] = lerp(104, 166, hammer) | 0;
        dC[idx + 2] = lerp(42, 76, hammer) | 0;
        dC[idx + 3] = 255;
        dB[idx] = dB[idx + 1] = dB[idx + 2] = (hammer * 255) | 0; dB[idx + 3] = 255;
        dR[idx] = dR[idx + 1] = dR[idx + 2] = (lerp(0.32, 0.50, 1.0 - hammer) * 255) | 0; dR[idx + 3] = 255;
      }
    }
    gCol.putImageData(imgC, 0, 0); gBmp.putImageData(imgB, 0, 0); gRgh.putImageData(imgR, 0, 0);
    return {
      map: toTexture(THREE, cCol, { srgb: true }, reg),
      bumpMap: toTexture(THREE, cBmp, { srgb: false }, reg),
      roughnessMap: toTexture(THREE, cRgh, { srgb: false }, reg)
    };
  }

  /* --------------------------------------------------------------------------
   * 7. BOTANICAL CUTOUTS: HANGING GUFA DWAR VINES, DAWN FERNS & FOREST BOUGHS
   * -------------------------------------------------------------------------- */
  function buildHangingVineTexture(THREE, reg) {
    var s = 512;
    var c = makeCanvas(s, s);
    var g = c.getContext('2d');
    var prng = M.mulberry32(6109);

    for (var st = 0; st < 7; st++) {
      var bx = s * (0.10 + (st / 6) * 0.80) + (prng() - 0.5) * 18;
      var len = s * (0.58 + prng() * 0.38);
      var phase = prng() * Math.PI * 2;

      g.strokeStyle = '#3b2e1f';
      g.lineWidth = 3.6;
      g.beginPath();
      g.moveTo(bx, 0);
      for (var y = 0; y <= len; y += 12) {
        g.lineTo(bx + Math.sin(y * 0.020 + phase) * 18, y);
      }
      g.stroke();

      var steps = Math.floor(len / 14);
      for (var k = 1; k < steps; k++) {
        var ly = k * 14;
        var lx = bx + Math.sin(ly * 0.020 + phase) * 18;
        var taper = 1.0 - (k / steps) * 0.38;

        for (var side = -1; side <= 1; side += 2) {
          if (prng() > 0.82) continue;
          g.save();
          g.translate(lx + side * 3, ly);
          g.rotate(side * (0.65 + prng() * 0.45));
          // Heart-shaped sunlit mountain creeper leaves
          var lw = 15 * taper;
          var lGrad = g.createLinearGradient(0, 0, lw * 1.4, 0);
          lGrad.addColorStop(0.0, '#1e3a1a');
          lGrad.addColorStop(0.6, '#365e28');
          lGrad.addColorStop(1.0, '#6a8238'); // Warm dawn-lit leaf rim!
          g.fillStyle = lGrad;
          g.beginPath();
          g.moveTo(0, 0);
          g.quadraticCurveTo(lw * 0.6, -lw * 0.65, lw * 1.45, 0);
          g.quadraticCurveTo(lw * 0.6, lw * 0.65, 0, 0);
          g.closePath();
          g.fill();
          g.restore();
        }
      }
    }

    return toTexture(THREE, c, { srgb: true, clamp: true }, reg);
  }

  function buildDawnFernTexture(THREE, reg) {
    var s = 512;
    var c = makeCanvas(s, s);
    var g = c.getContext('2d');
    var prng = M.mulberry32(6301);

    for (var f = 0; f < 9; f++) {
      var bx = s * (0.14 + (f / 8) * 0.72);
      var ang = -Math.PI * 0.5 + (f / 8 - 0.5) * 1.25 + (prng() - 0.5) * 0.2;
      var len = s * (0.48 + prng() * 0.36);

      g.save();
      g.translate(bx, s * 0.96);
      g.rotate(ang);
      g.strokeStyle = '#2d4720';
      g.lineWidth = 3.2;
      g.beginPath(); g.moveTo(0, 0); g.lineTo(len, 0); g.stroke();

      var fronds = Math.floor(len / 14);
      for (var k = 2; k < fronds; k++) {
        var fx = k * 14;
        var taper = Math.sin((k / fronds) * Math.PI);
        for (var side = -1; side <= 1; side += 2) {
          g.save();
          g.translate(fx, 0);
          g.rotate(side * 1.05);
          g.beginPath();
          g.ellipse(13 * taper, 0, 15 * taper, 4.5 * taper, 0, 0, Math.PI * 2);
          g.fillStyle = k % 2 === 0 ? '#2c4f24' : '#466e30';
          g.fill();
          g.restore();
        }
      }
      g.restore();
    }

    return toTexture(THREE, c, { srgb: true, clamp: true }, reg);
  }

  function buildForestBoughTexture(THREE, reg) {
    var s = 512;
    var c = makeCanvas(s, s);
    var g = c.getContext('2d');
    var prng = M.mulberry32(6481);

    g.strokeStyle = '#3d2d20'; g.lineWidth = 7; g.lineCap = 'round';
    g.beginPath(); g.moveTo(s * 0.5, s * 0.96); g.quadraticCurveTo(s * 0.48, s * 0.55, s * 0.5, s * 0.16); g.stroke();

    for (var i = 0; i < 160; i++) {
      var lx = s * (0.14 + prng() * 0.72);
      var ly = s * (0.14 + prng() * 0.72);
      var r = 14 + prng() * 20;
      var ang = prng() * Math.PI * 2;
      var shade = prng();
      g.save();
      g.translate(lx, ly);
      g.rotate(ang);
      g.beginPath();
      g.ellipse(0, 0, r, r * 0.56, 0, 0, Math.PI * 2);
      g.fillStyle = shade > 0.65 ? '#557534' : (shade > 0.3 ? '#345826' : '#1f3c1b');
      g.fill();
      g.restore();
    }

    return toTexture(THREE, c, { srgb: true, clamp: true }, reg);
  }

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
        var billow = fbm2D(u * 4.5 + 1.2, v * 4.5 + 2.4, 4, 7103);
        var env = smoothstep(0.95, 0.14, rad + (billow - 0.5) * 0.34);
        var alpha = clamp01(env * (0.38 + billow * 0.44));
        d[idx] = 250; d[idx + 1] = 236; d[idx + 2] = 212;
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

  /* 2048x1024 MICRO-DITHERED PRATAH-SURYA DAWN SKY PANORAMAS (ZERO Banding!) */
  function buildSkyPanoramaTexture(THREE, moodKey, reg) {
    var w = 2048, h = 1024;
    var c = makeCanvas(w, h);
    var g = c.getContext('2d');
    var img = g.createImageData(w, h);
    var d = img.data;

    var pal;
    if (moodKey === 'divya_janm') {
      pal = {
        zenith: [34, 58, 114],
        mid: [148, 112, 134],
        horizon: [255, 198, 112],
        ground: [64, 48, 42],
        cloudLit: [255, 238, 196],
        cloudShadow: [134, 104, 126],
        sunTint: [255, 214, 128],
        seed: 8119
      };
    } else if (moodKey === 'shraap_eclipse') {
      pal = {
        zenith: [10, 16, 36],
        mid: [28, 42, 74],
        horizon: [68, 88, 126],
        ground: [18, 22, 34],
        cloudLit: [136, 158, 194],
        cloudShadow: [34, 46, 70],
        sunTint: [144, 176, 220],
        seed: 8227
      };
    } else {
      // 'pratah_surya' (Default Part 7): Glowing Dawn Saffron-Crimson Sunrise Sky!
      pal = {
        zenith: [24, 48, 104],
        mid: [142, 98, 126],
        horizon: [250, 164, 88],
        ground: [54, 42, 38],
        cloudLit: [255, 222, 172],
        cloudShadow: [122, 94, 118],
        sunTint: [255, 182, 94],
        seed: 8011
      };
    }

    for (var y = 0; y < h; y++) {
      var v = y / h;
      var elev = 0.5 - v;

      var baseR, baseG, baseB;
      if (elev >= 0.0) {
        var tSky = elev * 2.0;
        if (tSky < 0.34) {
          var k0 = smoothstep(0.0, 0.34, tSky);
          baseR = lerp(pal.horizon[0], pal.mid[0], k0);
          baseG = lerp(pal.horizon[1], pal.mid[1], k0);
          baseB = lerp(pal.horizon[2], pal.mid[2], k0);
        } else {
          var k1 = smoothstep(0.34, 1.0, tSky);
          baseR = lerp(pal.mid[0], pal.zenith[0], k1);
          baseG = lerp(pal.mid[1], pal.zenith[1], k1);
          baseB = lerp(pal.mid[2], pal.zenith[2], k1);
        }
      } else {
        var tDown = smoothstep(0.0, 0.45, -elev);
        baseR = lerp(pal.horizon[0], pal.ground[0], tDown);
        baseG = lerp(pal.horizon[1], pal.ground[1], tDown);
        baseB = lerp(pal.horizon[2], pal.ground[2], tDown);
      }

      for (var x = 0; x < w; x++) {
        var u = x / w;
        var idx = (y * w + x) * 4;
        var r = baseR, gr = baseG, b = baseB;

        // Rising Morning Sun atmospheric glow aligned directly outside -Z cave arch (u ≈ 0.50)!
        var sunAngDist = Math.abs(((u - 0.50 + 1.5) % 1.0) - 0.5);
        var sunProx = Math.exp(-sunAngDist * 5.8) * Math.exp(-Math.abs(elev - 0.08) * 5.6);
        r = lerp(r, pal.sunTint[0], sunProx * 0.52);
        gr = lerp(gr, pal.sunTint[1], sunProx * 0.48);
        b = lerp(b, pal.sunTint[2], sunProx * 0.36);

        if (elev > -0.02 && elev < 0.28) {
          var cBand = smoothstep(-0.02, 0.05, elev) * (1.0 - smoothstep(0.11, 0.28, elev));
          var cNoise = tileFbm2D(u, clamp01(elev * 3.5), 6, 4, pal.seed);
          var cMask = clamp01((cNoise - 0.48) * 3.4) * cBand;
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
   * 8. MASTER PBR MATERIAL & TEXTURE KIT FACTORY
   * -------------------------------------------------------------------------- */
  function createKit(THREE) {
    var textures = [];
    var materials = [];
    var skyCache = {};

    function regMat(m) { materials.push(m); return m; }

    var caveRockSet = buildCaveRockSet(THREE, 512, 1009, false, textures);
    var stalactiteSet = buildCaveRockSet(THREE, 512, 1061, true, textures);
    var mossEarthSet = buildCaveMossEarthSet(THREE, 512, 1123, textures);
    var janmFloorSet = buildJanmVediFloorSet(THREE, 1024, textures);
    var friezeSet = buildRockCutFriezeSet(THREE, 512, textures);
    var brandSteleSet = buildCaveBrandSteleSet(THREE, textures);
    var wickerSet = buildWickerBasketSet(THREE, 256, textures);
    var brassSet = buildHammeredBrassSet(THREE, 256, textures);

    var vineTex = buildHangingVineTexture(THREE, textures);
    var fernTex = buildDawnFernTexture(THREE, textures);
    var forestTex = buildForestBoughTexture(THREE, textures);
    var mistPuffTex = buildMistPuffTexture(THREE, textures);
    var gaussianSpriteTex = buildGaussianSpriteTexture(THREE, textures);

    [caveRockSet, stalactiteSet, mossEarthSet, wickerSet].forEach(function (set) {
      [set.map, set.bumpMap, set.roughnessMap].forEach(function (t) {
        t.repeat.set(1, 1);
      });
    });

    var mats = {
      caveRockMat: regMat(new THREE.MeshStandardMaterial({
        map: caveRockSet.map,
        bumpMap: caveRockSet.bumpMap,
        bumpScale: 0.16,
        roughnessMap: caveRockSet.roughnessMap,
        roughness: 0.94,
        metalness: 0.02,
        vertexColors: true,
        envMapIntensity: 0.16
      })),

      stalactiteMat: regMat(new THREE.MeshStandardMaterial({
        map: stalactiteSet.map,
        bumpMap: stalactiteSet.bumpMap,
        bumpScale: 0.15,
        roughnessMap: stalactiteSet.roughnessMap,
        roughness: 0.80,
        metalness: 0.03,
        envMapIntensity: 0.22
      })),

      caveMossEarthMat: regMat(new THREE.MeshStandardMaterial({
        map: mossEarthSet.map,
        bumpMap: mossEarthSet.bumpMap,
        bumpScale: 0.13,
        roughnessMap: mossEarthSet.roughnessMap,
        roughness: 0.95,
        metalness: 0.0,
        vertexColors: true,
        envMapIntensity: 0.12
      })),

      janmVediFloorMat: regMat(new THREE.MeshStandardMaterial({
        map: janmFloorSet.map,
        bumpMap: janmFloorSet.bumpMap,
        bumpScale: 0.08,
        roughnessMap: janmFloorSet.roughnessMap,
        roughness: 0.91,
        metalness: 0.02,
        envMapIntensity: 0.18
      })),

      rockCutFriezeMat: regMat(new THREE.MeshStandardMaterial({
        map: friezeSet.map,
        bumpMap: friezeSet.bumpMap,
        bumpScale: 0.10,
        roughnessMap: friezeSet.roughnessMap,
        roughness: 0.89,
        metalness: 0.03,
        envMapIntensity: 0.18
      })),

      caveBrandSteleMat: regMat(new THREE.MeshStandardMaterial({
        map: brandSteleSet.map,
        bumpMap: brandSteleSet.bumpMap,
        bumpScale: 0.08,
        roughnessMap: brandSteleSet.roughnessMap,
        roughness: 0.86,
        metalness: 0.06,
        envMapIntensity: 0.22
      })),

      wickerBasketMat: regMat(new THREE.MeshStandardMaterial({
        map: wickerSet.map,
        bumpMap: wickerSet.bumpMap,
        bumpScale: 0.10,
        roughnessMap: wickerSet.roughnessMap,
        roughness: 0.88,
        metalness: 0.0,
        envMapIntensity: 0.16
      })),

      terracottaMat: regMat(new THREE.MeshStandardMaterial({
        color: 0xa65034,
        roughness: 0.86,
        metalness: 0.02,
        envMapIntensity: 0.18
      })),

      agedBrassMat: regMat(new THREE.MeshStandardMaterial({
        map: brassSet.map,
        bumpMap: brassSet.bumpMap,
        bumpScale: 0.04,
        roughnessMap: brassSet.roughnessMap,
        roughness: 0.42,
        metalness: 0.72,
        envMapIntensity: 0.54
      })),

      amberCrystalMat: regMat(new THREE.MeshStandardMaterial({
        color: 0xe69f42,
        emissive: 0xb86614,
        emissiveIntensity: 0.65,
        roughness: 0.26,
        metalness: 0.12,
        envMapIntensity: 0.65
      })),

      hangingVineMat: regMat(new THREE.MeshStandardMaterial({
        map: vineTex,
        alphaTest: 0.35,
        transparent: false,
        side: THREE.DoubleSide,
        roughness: 0.76,
        metalness: 0.0,
        envMapIntensity: 0.20
      })),

      dawnFernMat: regMat(new THREE.MeshStandardMaterial({
        map: fernTex,
        alphaTest: 0.34,
        transparent: false,
        side: THREE.DoubleSide,
        roughness: 0.76,
        metalness: 0.0,
        envMapIntensity: 0.18
      })),

      forestBoughMat: regMat(new THREE.MeshStandardMaterial({
        map: forestTex,
        alphaTest: 0.35,
        transparent: false,
        side: THREE.DoubleSide,
        roughness: 0.78,
        metalness: 0.0,
        envMapIntensity: 0.18
      }))
    };

    function getSkyTexture(moodKey) {
      var key = moodKey || 'pratah_surya';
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
      tex: {
        mistPuffTex: mistPuffTex,
        gaussianSpriteTex: gaussianSpriteTex,
        getSkyTexture: getSkyTexture
      },
      utils: {
        fbm2D: fbm2D,
        ridgedFbm2D: ridgedFbm2D,
        toIndexedSmoothGeometry: toIndexedSmoothGeometry,
        recomputeBoxProjectedUVs: recomputeBoxProjectedUVs
      },
      dispose: dispose
    };
  }

  /* --------------------------------------------------------------------------
   * 9. REGISTER SUBMODULE (Acode HTTP + MT Manager Auto-Loader Compatible!)
   * -------------------------------------------------------------------------- */
  var api = {
    version: '1.0.0',
    createKit: createKit
  };

  STUDIO._GufaTextures = api;

  if (typeof STUDIO.registerModule === 'function') {
    STUDIO.registerModule('world_05a_gufa_textures', api);
  } else if (STUDIO.events && typeof STUDIO.events.emit === 'function') {
    STUDIO.events.emit('module:registered', { id: 'world_05a_gufa_textures', module: api });
  }
})(window);