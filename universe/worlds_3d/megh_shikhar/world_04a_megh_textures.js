/* ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO
 * WORLD #4: MEGH-SHIKHAR PARVAT — SHANT HIMALAYAN MONSOON-CLOUD PEAK
 * FILE 1 OF 5: world_04a_megh_textures.js (v2.0 — Extreme IMAX PBR Overhaul)
 * ----------------------------------------------------------------------------
 * Path: universe/worlds_3d/megh_shikhar/world_04a_megh_textures.js
 * Namespace: STUDIO._MeghTextures
 *
 * EXTREME PHOTOREALISM UPGRADES OVER v1.0:
 *   • ZERO Zebra Stripes! Replaced sin() bands with Domain-Warped Tileable
 *     Voronoi/Cellular Rock Cleavage + Sharp Tectonic Fissures + Mineral Grit
 *   • Damp Wet Slate Calibration (roughness:0.74 -> ZERO shiny black plastic!)
 *   • Dedicated alpineTurfMat for lush forested valleys & mossy ledges
 *   • Aged Dark Monsoon-Slate Sanctuary Dais with creeping moss & bronze chakra
 *   • Delicate Himalayan Burans Blossoms (NO big red polka dots!) + Woven
 *     Tapered Silk Vayu-Pataka Prayer Banner texture (patakaBannerMat)
 *   • Streak-Free 1:1 Volumetric Cloud Puff + 1024x1024 Valley Cloud Carpet
 *
 * STRICT ADRENO 650 + UNREALBLOOMPASS SAFETY:
 *   • ZERO normalMap anywhere (strictly bumpMap + roughnessMap + Baked AO)
 *   • ZERO Math.random() (100% deterministic hash + STUDIO.MathKit)
 * ============================================================================ */
(function (global) {
  'use strict';

  var STUDIO = global.UNTOLD_STUDIO;
  if (!STUDIO) {
    throw new Error('[world_04a_megh_textures] UNTOLD_STUDIO core not loaded!');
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

  /* Tileable Cellular/Voronoi Rock Facet & Edge Detector (ZERO sine stripes!) */
  function tileCellularRock2D(u, v, freq, seed) {
    var sx = u * freq;
    var sy = v * freq;
    var ix = Math.floor(sx);
    var iy = Math.floor(sy);
    var fx = sx - ix;
    var fy = sy - iy;

    var d1 = 8.0;
    var d2 = 8.0;
    var cellId = 0.5;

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
          d2 = d1;
          d1 = dist;
          cellId = hash2(cx, cy, seed + 47);
        } else if (dist < d2) {
          d2 = dist;
        }
      }
    }
    // edge = 0 along sharp fracture boundary between rock blocks, 1 inside facet!
    var edge = clamp01((d2 - d1) * 2.6);
    return { edge: edge, tone: cellId, dist: clamp01(d1) };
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
      var x = pos.getX(i);
      var y = pos.getY(i);
      var z = pos.getZ(i);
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
      var x = pos.getX(i);
      var y = pos.getY(i);
      var z = pos.getZ(i);
      var ax = Math.abs(nrm.getX(i));
      var ay = Math.abs(nrm.getY(i));
      var az = Math.abs(nrm.getZ(i));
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
    if (opts.repeatX || opts.repeatY) {
      tex.repeat.set(opts.repeatX || 1, opts.repeatY || 1);
    }
    if (opts.srgb) tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = opts.anisotropy || 4;
    tex.needsUpdate = true;
    if (registry) registry.push(tex);
    return tex;
  }

  /* --------------------------------------------------------------------------
   * 4. PHOTOREALISTIC HIMALAYAN MONSOON-SLATE, WET BASALT & ALPINE TURF PBR
   *    (Domain-Warped Cellular Facets + Crisp Mineral Grit — ZERO Zebra Worms!)
   * -------------------------------------------------------------------------- */
  function buildMonsoonSlateSet(THREE, size, seed, mossAmount, isWet, reg) {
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

        // Multi-scale domain warp breaks up ALL periodicity & repeating patterns!
        var warpU = u + (tileFbm2D(u, v, 4, 3, seed + 13) - 0.5) * 0.16;
        var warpV = v + (tileFbm2D(u + 0.37, v + 0.61, 4, 3, seed + 31) - 0.5) * 0.16;

        // Macro & meso angular tectonic rock block cleavage (NO sine stripes!)
        var blockA = tileCellularRock2D(warpU, warpV, 5, seed + 101);
        var blockB = tileCellularRock2D(warpU * 0.7 + warpV * 0.3, warpV * 0.8 - warpU * 0.2, 10, seed + 157);
        var macroTone = tileFbm2D(u, v, 4, 4, seed + 211);
        var microGrit = tileFbm2D(u, v, 24, 3, seed + 313);
        var pixelNoise = hash2(x, y, seed + 409);

        // Deep tectonic fissure shadows & hairline vertical water-drainage streaks
        var crackLarge = 1.0 - smoothstep(0.0, 0.22, blockA.edge);
        var crackMed = 1.0 - smoothstep(0.0, 0.20, blockB.edge);
        var ridgeCrack = clamp01((tileRidged2D(warpU, warpV, 12, 3, seed + 503) - 0.80) * 5.0);
        var fissure = clamp01(crackLarge * 0.75 + crackMed * 0.45 + ridgeCrack * 0.55);

        // Subtle anisotropic slate foliation grain (high-frequency fine grit, NOT giant worms!)
        var slateGrain = tileFbm2D(u * 2.0, v * 0.65 + (microGrit - 0.5) * 0.08, 16, 3, seed + 607);
        var facetVar = blockA.tone * 0.35 + blockB.tone * 0.25 + macroTone * 0.40;

        // Subtle silver-quartz micro-flecks & weathering lichen
        var lichenN = tileFbm2D(u + 0.53, v + 0.19, 10, 3, seed + 709);
        var lichenMask = clamp01((lichenN - 0.68) * 5.5) * (1.0 - fissure) * (isWet ? 0.12 : 0.55);
        var micaGlint = clamp01((microGrit - 0.66) * 4.0) * (pixelNoise > 0.68 ? 1.0 : 0.18);

        // Authentic Himalayan Dark Monsoon-Cloud Basalt/Slate Albedo
        var tone = clamp01(facetVar * 0.55 + slateGrain * 0.30 + microGrit * 0.15);
        var r, g, b;
        if (isWet) {
          // Damp rain-soaked charcoal-slate (matte damp sheen, NOT shiny black plastic!)
          r = lerp(42, 78, tone) + (pixelNoise - 0.5) * 11;
          g = lerp(48, 86, tone) + (pixelNoise - 0.5) * 11;
          b = lerp(58, 98, tone) + (pixelNoise - 0.5) * 12;
        } else {
          r = lerp(60, 120, tone) + (pixelNoise - 0.5) * 13;
          g = lerp(66, 126, tone) + (pixelNoise - 0.5) * 13;
          b = lerp(76, 138, tone) + (pixelNoise - 0.5) * 14;
        }

        // Subtle natural dusty warm-ochre rock oxidation & sage lichen patina
        r = lerp(r, 114 + microGrit * 18, lichenMask * 0.40);
        g = lerp(g, 122 + microGrit * 20, lichenMask * 0.40);
        b = lerp(b, 106 + microGrit * 14, lichenMask * 0.40);

        // Organic deep mountain moss clinging along damp rock crevices
        if (mossAmount > 0.01) {
          var mField = tileFbm2D(warpU + 0.17, warpV + 0.63, 8, 3, seed + 823);
          var mMask = clamp01((mField - (0.64 - mossAmount * 0.18)) * 4.4) * mossAmount;
          r = lerp(r, isWet ? 30 : 40 + microGrit * 20, mMask);
          g = lerp(g, isWet ? 54 : 66 + microGrit * 26, mMask);
          b = lerp(b, isWet ? 30 : 34 + microGrit * 14, mMask);
        }

        // Deep baked Ambient Occlusion inside rock fissures
        var ao = 1.0 - fissure * 0.62;
        dC[idx] = clamp01((r * ao) / 255) * 255;
        dC[idx + 1] = clamp01((g * ao) / 255) * 255;
        dC[idx + 2] = clamp01((b * ao) / 255) * 255;
        dC[idx + 3] = 255;

        var bVal = 0.54 + (facetVar - 0.5) * 0.24 + (slateGrain - 0.5) * 0.18 + (microGrit - 0.5) * 0.16 + (pixelNoise - 0.5) * 0.10 - fissure * 0.62;
        var bByte = (clamp01(bVal) * 255) | 0;
        dB[idx] = dB[idx + 1] = dB[idx + 2] = bByte;
        dB[idx + 3] = 255;

        // Wet stone stays natural matte-damp (0.70..0.82), dry stone matte (0.88..0.97)
        var baseRough = isWet
          ? (0.72 - microGrit * 0.08 - micaGlint * 0.08 + fissure * 0.12)
          : (0.94 - microGrit * 0.04 - micaGlint * 0.10 + fissure * 0.04);
        var rByte = (clamp01(baseRough) * 255) | 0;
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

  /* Organic Himalayan Alpine Forest Turf & Mossy Crag Soil (ZERO Wavy Worms!) */
  function buildAlpineTurfSet(THREE, size, seed, isValleyFloor, reg) {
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

        var macro = tileFbm2D(u, v, 4, 4, seed + 17);
        var clump = tileFbm2D(u + 0.23, v + 0.71, 12, 3, seed + 41);
        var fine = tileFbm2D(u, v, 32, 3, seed + 79);
        var grain = hash2(x, y, seed + 113);

        // Exposed dark mountain earth & small stone scree patches
        var screeMask = clamp01((0.36 - macro) * 4.8);
        var canopyShadow = isValleyFloor ? clamp01((macro - 0.56) * 2.6) : 0.0;

        var turfTone = clump * 0.52 + fine * 0.34 + macro * 0.14;
        var r = lerp(isValleyFloor ? 26 : 36, isValleyFloor ? 58 : 70, turfTone) + (grain - 0.5) * 14;
        var g = lerp(isValleyFloor ? 44 : 54, isValleyFloor ? 84 : 96, turfTone) + (grain - 0.5) * 16;
        var b = lerp(isValleyFloor ? 24 : 30, isValleyFloor ? 42 : 48, turfTone) + (grain - 0.5) * 10;

        // Forest pine-canopy mottling on distant valley floor
        r = lerp(r, 20, canopyShadow * 0.45);
        g = lerp(g, 38, canopyShadow * 0.45);
        b = lerp(b, 22, canopyShadow * 0.45);

        // Natural exposed dark slate soil & rock pebbles
        r = lerp(r, 56 + fine * 22 + (grain - 0.5) * 14, screeMask);
        g = lerp(g, 58 + fine * 22 + (grain - 0.5) * 14, screeMask);
        b = lerp(b, 64 + fine * 24 + (grain - 0.5) * 14, screeMask);

        dC[idx] = clamp01(r / 255) * 255;
        dC[idx + 1] = clamp01(g / 255) * 255;
        dC[idx + 2] = clamp01(b / 255) * 255;
        dC[idx + 3] = 255;

        var bByte = (clamp01(0.45 + clump * 0.28 + fine * 0.22 + (grain - 0.5) * 0.16 - screeMask * 0.20) * 255) | 0;
        dB[idx] = dB[idx + 1] = dB[idx + 2] = bByte;
        dB[idx + 3] = 255;

        var rByte = (clamp01(0.94 + (0.5 - fine) * 0.04) * 255) | 0;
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
   * 5. ANCIENT WEATHERED PAHADI SANCTUARY STAGE & MONUMENT STONE PBR SETS
   * -------------------------------------------------------------------------- */

  /* A. AGED DARK CHARCOAL-SLATE SUMMIT MANDALA (Flush y=0.000m, Mossy Rim!) */
  function buildSummitMandalaSet(THREE, size, reg) {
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

        var ringIdx = Math.floor(rDist * 7.0);
        var ringFrac = (rDist * 7.0) - ringIdx;
        var segCount = Math.max(8, (ringIdx + 1) * 8);
        var angNorm = (ang + Math.PI) / (Math.PI * 2);
        var segVal = angNorm * segCount + (ringIdx % 2) * 0.5;
        var segIdx = Math.floor(segVal);
        var segFrac = segVal - segIdx;

        var slabRand = hash2(ringIdx * 17 + 5, segIdx * 29 + 11, 1409);
        var grain = fbm2D(x * 0.042, y * 0.042, 4, 1423);
        var stain = fbm2D(x * 0.012 + 4.3, y * 0.012 + 2.1, 3, 1481);
        var pit = hash2(x, y, 1439);

        var jointR = (ringFrac < 0.018 || ringFrac > 0.982) ? 1.0 : 0.0;
        var jointA = (segFrac < 0.014 || segFrac > 0.986) ? 1.0 : 0.0;
        var mortar = rDist > 0.14 ? Math.max(jointR, jointA) : 0.0;

        // Dense weathered alpine moss creeping into outer flagstones & mortar joints
        var outerMossNoise = fbm2D(x * 0.028 + 3.1, y * 0.028 + 1.7, 3, 1453);
        var rimMoss = clamp01((rDist - 0.64) * 3.6) * smoothstep(0.32, 0.68, outerMossNoise);
        var jointMoss = mortar * clamp01((rDist - 0.32) * 1.4) * smoothstep(0.42, 0.72, outerMossNoise);
        var mossBlend = clamp01(rimMoss * 0.85 + jointMoss * 0.70);

        // Deep Aged Himalayan Monsoon-Slate Flagstones (warmer neutral dark stone!)
        var tone = clamp01(0.24 + slabRand * 0.24 + grain * 0.34 + (stain - 0.5) * 0.16 + (pit - 0.5) * 0.08);
        var R = lerp(48, 92, tone);
        var G = lerp(52, 98, tone);
        var B = lerp(60, 108, tone);

        R = lerp(R, 30, mortar * 0.68);
        G = lerp(G, 34, mortar * 0.68);
        B = lerp(B, 40, mortar * 0.68);

        R = lerp(R, 38 + grain * 20, mossBlend);
        G = lerp(G, 62 + grain * 26, mossBlend);
        B = lerp(B, 34 + grain * 14, mossBlend);

        dC[idx] = clamp01(R / 255) * 255;
        dC[idx + 1] = clamp01(G / 255) * 255;
        dC[idx + 2] = clamp01(B / 255) * 255;
        dC[idx + 3] = 255;

        var bB = (clamp01(0.56 + (grain - 0.5) * 0.28 + (pit - 0.5) * 0.12 - mortar * 0.48) * 255) | 0;
        dB[idx] = dB[idx + 1] = dB[idx + 2] = bB;
        dB[idx + 3] = 255;

        var rB = (clamp01(0.91 + (0.5 - grain) * 0.06 + mortar * 0.05) * 255) | 0;
        dR[idx] = dR[idx + 1] = dR[idx + 2] = rB;
        dR[idx + 3] = 255;
      }
    }
    gCol.putImageData(imgC, 0, 0);
    gBmp.putImageData(imgB, 0, 0);
    gRgh.putImageData(imgR, 0, 0);

    function drawOnAll(fnCol, fnBmp, fnRgh) {
      gCol.save(); fnCol(gCol); gCol.restore();
      gBmp.save(); fnBmp(gBmp); gBmp.restore();
      gRgh.save(); fnRgh(gRgh); gRgh.restore();
    }

    // Subtle recessed antique-patina bronze & carved stone mandala rings
    var rings = [
      { r: 0.145, w: 4.5, bronze: true },
      { r: 0.285, w: 3.5, bronze: true },
      { r: 0.57, w: 4.0, bronze: true },
      { r: 0.78, w: 4.5, bronze: false },
      { r: 0.895, w: 5.0, bronze: false }
    ];
    rings.forEach(function (rg) {
      drawOnAll(
        function (ctx) {
          ctx.beginPath(); ctx.arc(cx, cy, maxR * rg.r, 0, Math.PI * 2);
          ctx.lineWidth = rg.w + 3; ctx.strokeStyle = 'rgba(18, 22, 28, 0.62)'; ctx.stroke();
          ctx.lineWidth = rg.w; ctx.strokeStyle = rg.bronze ? '#8c7240' : '#4b5360'; ctx.stroke();
        },
        function (ctx) {
          ctx.beginPath(); ctx.arc(cx, cy, maxR * rg.r, 0, Math.PI * 2);
          ctx.lineWidth = rg.w + 3; ctx.strokeStyle = '#323232'; ctx.stroke();
          ctx.lineWidth = rg.w; ctx.strokeStyle = rg.bronze ? '#c0c0c0' : '#6c6c6c'; ctx.stroke();
        },
        function (ctx) {
          ctx.beginPath(); ctx.arc(cx, cy, maxR * rg.r, 0, Math.PI * 2);
          ctx.lineWidth = rg.w; ctx.strokeStyle = rg.bronze ? '#7a7a7a' : '#dcdcdc'; ctx.stroke();
        }
      );
    });

    // Subtle Carved Wind-Swirl Lotus & 16-Direction Vedic Compass (NO stretched floor text!)
    drawOnAll(
      function (ctx) {
        ctx.translate(cx, cy);
        for (var i = 0; i < 8; i++) {
          ctx.save();
          ctx.rotate((i / 8) * Math.PI * 2);
          ctx.beginPath();
          ctx.moveTo(0, -maxR * 0.148);
          ctx.bezierCurveTo(maxR * 0.08, -maxR * 0.18, maxR * 0.06, -maxR * 0.25, 0, -maxR * 0.278);
          ctx.bezierCurveTo(-maxR * 0.03, -maxR * 0.22, -maxR * 0.04, -maxR * 0.18, 0, -maxR * 0.148);
          ctx.fillStyle = 'rgba(132, 108, 64, 0.24)';
          ctx.fill();
          ctx.lineWidth = 2.0;
          ctx.strokeStyle = '#856d3d';
          ctx.stroke();
          ctx.restore();
        }
        for (var j = 0; j < 16; j++) {
          ctx.save();
          ctx.rotate((j / 16) * Math.PI * 2);
          ctx.beginPath();
          ctx.moveTo(-2.2, -maxR * 0.295);
          ctx.lineTo(0, -maxR * (j % 2 === 0 ? 0.53 : 0.43));
          ctx.lineTo(2.2, -maxR * 0.295);
          ctx.closePath();
          ctx.fillStyle = j % 2 === 0 ? 'rgba(138, 114, 68, 0.30)' : 'rgba(98, 106, 118, 0.26)';
          ctx.fill();
          ctx.restore();
        }
        // Subtle 24-petal outer stone ring accent
        for (var p = 0; p < 24; p++) {
          ctx.save();
          ctx.rotate((p / 24) * Math.PI * 2);
          ctx.beginPath();
          ctx.arc(0, -maxR * 0.835, maxR * 0.022, 0, Math.PI * 2);
          ctx.fillStyle = p % 3 === 0 ? 'rgba(138, 114, 68, 0.42)' : 'rgba(84, 92, 104, 0.35)';
          ctx.fill();
          ctx.restore();
        }
        var cGrad = ctx.createRadialGradient(0, 0, 4, 0, 0, maxR * 0.138);
        cGrad.addColorStop(0, '#856c3b');
        cGrad.addColorStop(0.65, '#5f5032');
        cGrad.addColorStop(1, '#3d3932');
        ctx.beginPath(); ctx.arc(0, 0, maxR * 0.136, 0, Math.PI * 2);
        ctx.fillStyle = cGrad; ctx.fill();
      },
      function (ctx) {
        ctx.translate(cx, cy);
        for (var i = 0; i < 8; i++) {
          ctx.save();
          ctx.rotate((i / 8) * Math.PI * 2);
          ctx.beginPath();
          ctx.moveTo(0, -maxR * 0.148);
          ctx.bezierCurveTo(maxR * 0.08, -maxR * 0.18, maxR * 0.06, -maxR * 0.25, 0, -maxR * 0.278);
          ctx.lineWidth = 3; ctx.strokeStyle = '#bcbcbc'; ctx.stroke();
          ctx.restore();
        }
      },
      function (ctx) {
        ctx.translate(cx, cy);
        ctx.beginPath(); ctx.arc(0, 0, maxR * 0.136, 0, Math.PI * 2);
        ctx.fillStyle = '#7e7e7e'; ctx.fill();
      }
    );

    return {
      map: toTexture(THREE, cCol, { srgb: true, clamp: true }, reg),
      bumpMap: toTexture(THREE, cBmp, { srgb: false, clamp: true }, reg),
      roughnessMap: toTexture(THREE, cRgh, { srgb: false, clamp: true }, reg)
    };
  }

  /* B. AGED WEATHERED MONSOON-BASALT ASHLAR MASONRY (Steps, Roof Tiles, Cairns) */
  function buildBasaltAshlarSet(THREE, size, seed, reg) {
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

    var rows = 6, cols = 3;
    for (var y = 0; y < size; y++) {
      var v = y / size;
      var rPos = v * rows;
      var rowI = Math.floor(rPos);
      var rowF = rPos - rowI;
      var shift = (rowI % 2) * 0.5;

      for (var x = 0; x < size; x++) {
        var u = x / size;
        var cPos = u * cols + shift;
        var colI = Math.floor(cPos) % cols;
        var colF = cPos - Math.floor(cPos);
        var idx = (y * size + x) * 4;

        var blockSeed = hash2(colI + 17, rowI + 41, seed);
        var grain = tileFbm2D(u, v, 8, 4, seed + 73);
        var weather = tileFbm2D(u + 0.31, v + 0.57, 4, 3, seed + 193);
        var fine = hash2(x, y, seed + 149);

        var distR = Math.min(rowF, 1.0 - rowF);
        var distC = Math.min(colF, 1.0 - colF);
        var seam = (distR < 0.017 || distC < 0.012) ? 1.0 : 0.0;
        var bevel = clamp01(Math.min(distR / 0.056, distC / 0.042));

        // Darker, aged natural Himalayan charcoal-slate blocks
        var t = 0.22 + blockSeed * 0.22 + grain * 0.36 + weather * 0.13 + (fine - 0.5) * 0.07;
        var R = lerp(52, 96, t);
        var G = lerp(56, 102, t);
        var B = lerp(64, 112, t);

        var mossMask = clamp01((weather - 0.60) * 3.8) * 0.52;
        R = lerp(R, 42 + grain * 18, mossMask);
        G = lerp(G, 64 + grain * 24, mossMask);
        B = lerp(B, 38 + grain * 12, mossMask);

        var ao = lerp(0.82, 1.0, bevel) * (1.0 - seam * 0.28);
        dC[idx] = clamp01((R * ao) / 255) * 255;
        dC[idx + 1] = clamp01((G * ao) / 255) * 255;
        dC[idx + 2] = clamp01((B * ao) / 255) * 255;
        dC[idx + 3] = 255;

        var bByte = (clamp01((0.46 + bevel * 0.30 + (grain - 0.5) * 0.24 + (fine - 0.5) * 0.09) * (1.0 - seam * 0.58)) * 255) | 0;
        dB[idx] = dB[idx + 1] = dB[idx + 2] = bByte;
        dB[idx + 3] = 255;

        var rByte = (clamp01(0.90 + (0.5 - grain) * 0.07 + seam * 0.05) * 255) | 0;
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

  /* C. CARVED ANCIENT BASALT TEMPLE ENTABLATURE & PILLAR FRIEZE */
  function buildCarvedBasaltFriezeSet(THREE, size, reg) {
    var cCol = makeCanvas(size, size);
    var cBmp = makeCanvas(size, size);
    var cRgh = makeCanvas(size, size);
    var gCol = cCol.getContext('2d');
    var gBmp = cBmp.getContext('2d');
    var gRgh = cRgh.getContext('2d');

    var grad = gCol.createLinearGradient(0, 0, 0, size);
    grad.addColorStop(0.0, '#3a414c');
    grad.addColorStop(0.22, '#515a68');
    grad.addColorStop(0.52, '#474f5c');
    grad.addColorStop(0.82, '#525b69');
    grad.addColorStop(1.0, '#363d47');
    gCol.fillStyle = grad; gCol.fillRect(0, 0, size, size);
    gBmp.fillStyle = '#808080'; gBmp.fillRect(0, 0, size, size);
    gRgh.fillStyle = '#e6e6e6'; gRgh.fillRect(0, 0, size, size);

    function drawBand(yFrac, hFrac, col, bmpCol) {
      gCol.fillStyle = col; gCol.fillRect(0, yFrac * size, size, hFrac * size);
      gBmp.fillStyle = bmpCol; gBmp.fillRect(0, yFrac * size, size, hFrac * size);
    }
    drawBand(0.0, 0.05, '#2f353e', '#404040');
    drawBand(0.05, 0.045, '#5f6979', '#d6d6d6');
    drawBand(0.28, 0.03, '#343a44', '#464646');
    drawBand(0.72, 0.03, '#343a44', '#464646');
    drawBand(0.905, 0.045, '#5c6676', '#d2d2d2');
    drawBand(0.95, 0.05, '#2c323b', '#3a3a3a');

    var petals = 16, pw = size / petals;
    [0.135, 0.765].forEach(function (baseY) {
      for (var i = 0; i < petals; i++) {
        var px = (i + 0.5) * pw, py = baseY * size, ph = size * 0.125;
        [gCol, gBmp].forEach(function (ctx, isBmp) {
          ctx.beginPath();
          ctx.moveTo(px - pw * 0.43, py + ph);
          ctx.quadraticCurveTo(px - pw * 0.40, py + ph * 0.18, px, py);
          ctx.quadraticCurveTo(px + pw * 0.40, py + ph * 0.18, px + pw * 0.43, py + ph);
          ctx.closePath();
          ctx.fillStyle = isBmp ? '#c8c8c8' : '#586272'; ctx.fill();
          ctx.lineWidth = 1.6; ctx.strokeStyle = isBmp ? '#4c4c4c' : '#3a414c'; ctx.stroke();
        });
      }
    });

    var niches = 6, nw = size / niches;
    for (var n = 0; n < niches; n++) {
      var nx = (n + 0.5) * nw, topY = size * 0.34, botY = size * 0.69, midY = (topY + botY) * 0.53;
      gCol.fillStyle = '#363d48'; gCol.fillRect(nx - nw * 0.34, topY, nw * 0.68, botY - topY);
      gBmp.fillStyle = '#484848'; gBmp.fillRect(nx - nw * 0.34, topY, nw * 0.68, botY - topY);
      [gCol, gBmp].forEach(function (ctx, isBmp) {
        ctx.beginPath();
        ctx.moveTo(nx - nw * 0.32, botY);
        ctx.lineTo(nx - nw * 0.32, topY + nw * 0.22);
        ctx.quadraticCurveTo(nx, topY - nw * 0.03, nx + nw * 0.32, topY + nw * 0.22);
        ctx.lineTo(nx + nw * 0.32, botY);
        ctx.lineWidth = 4; ctx.strokeStyle = isBmp ? '#d2d2d2' : '#616b7b'; ctx.stroke();
      });
      var rad = nw * 0.16;
      gCol.beginPath(); gCol.arc(nx, midY, rad, 0, Math.PI * 2);
      gCol.fillStyle = '#6f644c'; gCol.fill();
      gBmp.beginPath(); gBmp.arc(nx, midY, rad, 0, Math.PI * 2);
      gBmp.fillStyle = '#dcdcdc'; gBmp.fill();
    }

    var prng = M.mulberry32(4129);
    for (var k = 0; k < 5200; k++) {
      var sx = prng() * size, sy = prng() * size, sw = 1.5 + prng() * 3.5;
      gCol.fillStyle = prng() > 0.5 ? 'rgba(195,205,220,0.06)' : 'rgba(20,24,30,0.09)';
      gCol.fillRect(sx, sy, sw, sw * 0.7);
    }

    return {
      map: toTexture(THREE, cCol, { srgb: true }, reg),
      bumpMap: toTexture(THREE, cBmp, { srgb: false }, reg),
      roughnessMap: toTexture(THREE, cRgh, { srgb: false }, reg)
    };
  }

  /* D. CARVED SHILALEKH BOUNDARY STELE: 'T H E   U N T O L D   V E R S E' (ZERO ✦!) */
  function buildSteleBrandSet(THREE, reg) {
    var w = 1024, h = 256;
    var cCol = makeCanvas(w, h);
    var cBmp = makeCanvas(w, h);
    var cRgh = makeCanvas(w, h);
    var gCol = cCol.getContext('2d');
    var gBmp = cBmp.getContext('2d');
    var gRgh = cRgh.getContext('2d');

    var grad = gCol.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0.0, '#363d47');
    grad.addColorStop(0.20, '#4c5563');
    grad.addColorStop(0.52, '#434c58');
    grad.addColorStop(0.84, '#4c5563');
    grad.addColorStop(1.0, '#2e343d');
    gCol.fillStyle = grad; gCol.fillRect(0, 0, w, h);
    gBmp.fillStyle = '#848484'; gBmp.fillRect(0, 0, w, h);
    gRgh.fillStyle = '#e4e4e4'; gRgh.fillRect(0, 0, w, h);

    var prng = M.mulberry32(4391);
    for (var n = 0; n < 4400; n++) {
      gCol.fillStyle = prng() > 0.5 ? 'rgba(195,208,224,0.06)' : 'rgba(18,22,28,0.10)';
      gCol.fillRect(prng() * w, prng() * h, 3.0, 2.2);
    }

    for (var m = 0; m < 190; m++) {
      var mx = prng() * w, my = h - prng() * 36;
      gCol.fillStyle = 'rgba(40, 66, 36, 0.28)';
      gCol.beginPath(); gCol.arc(mx, my, 4 + prng() * 11, 0, Math.PI * 2); gCol.fill();
    }

    function hRule(y, thick, col, bmp) {
      gCol.fillStyle = col; gCol.fillRect(0, y, w, thick);
      gBmp.fillStyle = bmp; gBmp.fillRect(0, y, w, thick);
    }
    hRule(0, 14, '#2a3038', '#3c3c3c');
    hRule(14, 6, '#846d40', '#d8d8d8');
    hRule(h - 20, 6, '#846d40', '#d8d8d8');
    hRule(h - 14, 14, '#262c34', '#383838');

    gCol.fillStyle = 'rgba(22, 26, 34, 0.36)';
    gCol.fillRect(48, 42, w - 96, h - 84);
    gCol.strokeStyle = '#826b3f'; gCol.lineWidth = 2.6;
    gCol.strokeRect(48, 42, w - 96, h - 84);
    gBmp.fillStyle = '#686868'; gBmp.fillRect(48, 42, w - 96, h - 84);

    // STRICTLY PURE CLEAN REGAL SERIF TEXT (ZERO ✦ STAR ICONS!)
    var brand = 'T H E   U N T O L D   V E R S E';
    var fontSpec = '700 42px Georgia, "Times New Roman", serif';

    gCol.font = fontSpec; gCol.textAlign = 'center'; gCol.textBaseline = 'middle';
    gCol.fillStyle = 'rgba(14, 18, 24, 0.86)';
    gCol.fillText(brand, w * 0.5 + 2.0, h * 0.5 + 2.2);
    gCol.fillStyle = 'rgba(195, 206, 222, 0.24)';
    gCol.fillText(brand, w * 0.5 - 1.0, h * 0.5 - 1.0);

    var tGrad = gCol.createLinearGradient(0, h * 0.34, 0, h * 0.68);
    tGrad.addColorStop(0.0, '#c8b07b');
    tGrad.addColorStop(0.5, '#b29760');
    tGrad.addColorStop(1.0, '#8d7545');
    gCol.fillStyle = tGrad;
    gCol.fillText(brand, w * 0.5, h * 0.5);

    gBmp.font = fontSpec; gBmp.textAlign = 'center'; gBmp.textBaseline = 'middle';
    gBmp.fillStyle = '#2c2c2c'; gBmp.fillText(brand, w * 0.5, h * 0.5);

    gRgh.font = fontSpec; gRgh.textAlign = 'center'; gRgh.textBaseline = 'middle';
    gRgh.fillStyle = '#6a6a6a'; gRgh.fillText(brand, w * 0.5, h * 0.5);

    return {
      map: toTexture(THREE, cCol, { srgb: true, clamp: true }, reg),
      bumpMap: toTexture(THREE, cBmp, { srgb: false, clamp: true }, reg),
      roughnessMap: toTexture(THREE, cRgh, { srgb: false, clamp: true }, reg)
    };
  }

  /* E. AGED HIMALAYAN TEMPLE BRONZE PATINA */
  function buildWeatheredBronzeSet(THREE, size, reg) {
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
        var hammer = tileFbm2D(u, v, 14, 3, 4603);
        var patina = tileFbm2D(u + 0.3, v + 0.7, 6, 3, 4639);
        var verdigris = clamp01((patina - 0.64) * 3.8);

        var r = lerp(110, 168, hammer);
        var g = lerp(84, 134, hammer);
        var b = lerp(40, 68, hammer);

        r = lerp(r, 60, verdigris * 0.42);
        g = lerp(g, 92, verdigris * 0.42);
        b = lerp(b, 78, verdigris * 0.42);

        dC[idx] = r | 0; dC[idx + 1] = g | 0; dC[idx + 2] = b | 0; dC[idx + 3] = 255;
        var bVal = (hammer * 255) | 0;
        dB[idx] = dB[idx + 1] = dB[idx + 2] = bVal; dB[idx + 3] = 255;
        var rVal = (lerp(0.38, 0.58, verdigris * 0.7 + (1.0 - hammer) * 0.3) * 255) | 0;
        dR[idx] = dR[idx + 1] = dR[idx + 2] = rVal; dR[idx + 3] = 255;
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
   * 6. REALISTIC HIMALAYAN BOTANICAL FLORA & SILK PATAKA PRAYER BANNER
   * -------------------------------------------------------------------------- */
  function buildMountainBarkSet(THREE, size, reg) {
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
        var warp = (tileFbm2D(u, v, 4, 2, 5101) - 0.5) * 0.10;
        var ridge = tileRidged2D(u + warp, v * 0.25, 16, 3, 5119);
        var grain = tileFbm2D(u, v, 24, 3, 5147);
        var moss = clamp01((tileFbm2D(u + 0.4, v + 0.2, 6, 3, 5171) - 0.60) * 4.0);

        var t = ridge * 0.58 + grain * 0.42;
        var r = lerp(38, 84, t);
        var g = lerp(32, 68, t);
        var b = lerp(28, 56, t);
        r = lerp(r, 42, moss * 0.48);
        g = lerp(g, 66, moss * 0.48);
        b = lerp(b, 36, moss * 0.48);

        dC[idx] = r | 0; dC[idx + 1] = g | 0; dC[idx + 2] = b | 0; dC[idx + 3] = 255;
        var bByte = (clamp01(0.32 + ridge * 0.56 + (grain - 0.5) * 0.18) * 255) | 0;
        dB[idx] = dB[idx + 1] = dB[idx + 2] = bByte; dB[idx + 3] = 255;
        var rByte = (clamp01(0.93 - ridge * 0.07) * 255) | 0;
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

  /* A. LUSH DENSE HIMALAYAN DEODAR CEDAR BOUGH (Natural Pine-Forest Olive Tones!) */
  function buildDeodarBoughTexture(THREE, reg) {
    var s = 512;
    var c = makeCanvas(s, s);
    var g = c.getContext('2d');
    var prng = M.mulberry32(6101);

    g.strokeStyle = '#382a1e';
    g.lineWidth = 7;
    g.lineCap = 'round';
    g.beginPath(); g.moveTo(s * 0.5, s * 0.96); g.quadraticCurveTo(s * 0.48, s * 0.52, s * 0.5, s * 0.14); g.stroke();

    var forks = [
      { y0: 0.80, ang: -0.78, len: 0.36 },
      { y0: 0.78, ang:  0.76, len: 0.36 },
      { y0: 0.56, ang: -0.66, len: 0.34 },
      { y0: 0.54, ang:  0.64, len: 0.34 },
      { y0: 0.34, ang: -0.52, len: 0.25 },
      { y0: 0.32, ang:  0.50, len: 0.25 }
    ];

    function drawNeedleSpray(cx, cy, baseAng, count, radius, shadeShift) {
      for (var i = 0; i < count; i++) {
        var a = baseAng + (prng() - 0.5) * 2.2;
        var l = radius * (0.42 + prng() * 0.58);
        var shade = clamp01(0.28 + shadeShift + prng() * 0.45);
        var r = Math.round(lerp(18, 46, shade));
        var gr = Math.round(lerp(38, 76, shade));
        var b = Math.round(lerp(20, 38, shade));
        g.strokeStyle = 'rgb(' + r + ',' + gr + ',' + b + ')';
        g.lineWidth = 1.4 + prng() * 1.2;
        g.beginPath();
        g.moveTo(cx, cy);
        g.quadraticCurveTo(
          cx + Math.cos(a + 0.12) * l * 0.55,
          cy + Math.sin(a + 0.12) * l * 0.55,
          cx + Math.cos(a) * l,
          cy + Math.sin(a) * l
        );
        g.stroke();
      }
    }

    forks.forEach(function (fk) {
      var x0 = s * 0.5;
      var y0 = s * fk.y0;
      var x1 = x0 + Math.sin(fk.ang) * s * fk.len;
      var y1 = y0 - Math.cos(fk.ang) * s * fk.len * 0.72;
      g.strokeStyle = '#382a1e'; g.lineWidth = 4.0;
      g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();

      for (var step = 0.15; step <= 1.05; step += 0.15) {
        drawNeedleSpray(lerp(x0, x1, step), lerp(y0, y1, step), fk.ang - Math.PI * 0.5, 44, 46, step * 0.26);
      }
    });

    for (var m = 0.16; m <= 0.88; m += 0.08) {
      drawNeedleSpray(s * 0.5 + (prng() - 0.5) * 14, s * m, -Math.PI * 0.5, 48, 52, (1.0 - m) * 0.24);
    }

    return toTexture(THREE, c, { srgb: true, clamp: true }, reg);
  }

  /* B. DELICATE HIMALAYAN BURANS (RHODODENDRON) BOUGH (ZERO Giant Red Polka Dots!) */
  function buildBuransBoughTexture(THREE, reg) {
    var s = 512;
    var c = makeCanvas(s, s);
    var g = c.getContext('2d');
    var prng = M.mulberry32(6217);

    g.strokeStyle = '#3f3025';
    g.lineWidth = 6.5;
    g.lineCap = 'round';
    g.beginPath(); g.moveTo(s * 0.5, s * 0.96); g.quadraticCurveTo(s * 0.44, s * 0.60, s * 0.52, s * 0.22); g.stroke();

    var clusters = [
      { x: s * 0.26, y: s * 0.64, r: 94, hasFlower: true },
      { x: s * 0.74, y: s * 0.62, r: 96, hasFlower: true },
      { x: s * 0.25, y: s * 0.36, r: 88, hasFlower: false },
      { x: s * 0.74, y: s * 0.36, r: 88, hasFlower: true },
      { x: s * 0.50, y: s * 0.24, r: 98, hasFlower: true },
      { x: s * 0.50, y: s * 0.48, r: 94, hasFlower: true }
    ];

    clusters.forEach(function (cl) {
      var leaves = 14;
      for (var l = 0; l < leaves; l++) {
        var ang = (l / leaves) * Math.PI * 2 + (prng() - 0.5) * 0.32;
        var len = cl.r * (0.64 + prng() * 0.38);
        var wid = len * 0.24;
        g.save();
        g.translate(cl.x, cl.y);
        g.rotate(ang);
        var lGrad = g.createLinearGradient(0, 0, len, 0);
        lGrad.addColorStop(0.0, '#18321b');
        lGrad.addColorStop(0.55, '#254b24');
        lGrad.addColorStop(1.0, '#36602e');
        g.fillStyle = lGrad;
        g.beginPath();
        g.moveTo(0, 0);
        g.quadraticCurveTo(len * 0.48, -wid, len, 0);
        g.quadraticCurveTo(len * 0.48, wid, 0, 0);
        g.closePath();
        g.fill();
        g.strokeStyle = 'rgba(92, 124, 62, 0.32)';
        g.lineWidth = 1.2;
        g.beginPath(); g.moveTo(4, 0); g.lineTo(len * 0.86, 0); g.stroke();
        g.restore();
      }
    });

    // Natural Fine Multi-Bell Himalayan Burans Trusses (0.45x smaller, rich ruby-rose shading!)
    clusters.forEach(function (cl) {
      if (!cl.hasFlower) return;
      var bells = 11;
      for (var b = 0; b < bells; b++) {
        var ba = (b / bells) * Math.PI * 2 + prng() * 0.5;
        var dist = b < 2 ? prng() * 6 : (8 + prng() * 14);
        var fx = cl.x + Math.cos(ba) * dist;
        var fy = cl.y + Math.sin(ba) * dist;
        var fr = 5.8 + prng() * 3.6; // Delicate realistic scale!

        for (var pt = 0; pt < 5; pt++) {
          var pa = (pt / 5) * Math.PI * 2 + prng() * 0.25;
          g.beginPath();
          g.ellipse(
            fx + Math.cos(pa) * fr * 0.55,
            fy + Math.sin(pa) * fr * 0.55,
            fr * 0.52,
            fr * 0.38,
            pa,
            0,
            Math.PI * 2
          );
          g.fillStyle = b % 3 === 0 ? '#7c1420' : (b % 2 === 0 ? '#9e202c' : '#ba3644');
          g.fill();
        }
        g.beginPath(); g.arc(fx, fy, fr * 0.26, 0, Math.PI * 2);
        g.fillStyle = '#520b12'; g.fill();
        g.fillStyle = '#e4ca82';
        g.fillRect(fx - 1.2, fy - 1.2, 1.5, 1.5);
      }
    });

    return toTexture(THREE, c, { srgb: true, clamp: true }, reg);
  }

  /* C. ULTRA-SLENDER ALPINE MEADOW GRASS & MOUNTAIN WILDFLOWERS */
  function buildAlpineGrassTexture(THREE, withFlowers, reg) {
    var s = 512;
    var c = makeCanvas(s, s);
    var g = c.getContext('2d');
    var prng = M.mulberry32(withFlowers ? 6451 : 6421);

    var blades = withFlowers ? 96 : 120;
    for (var i = 0; i < blades; i++) {
      var bx = s * (0.04 + prng() * 0.92);
      var h = s * (0.34 + prng() * 0.58);
      var lean = (bx / s - 0.5) * 115 + (prng() - 0.5) * 80;
      var wBase = 2.0 + prng() * 2.1;

      var gr = g.createLinearGradient(bx, s, bx + lean, s - h);
      var shade = prng();
      gr.addColorStop(0.0, '#1a2f18');
      gr.addColorStop(0.55, shade > 0.45 ? '#345227' : '#43602d');
      gr.addColorStop(1.0, shade > 0.72 ? '#8b8343' : '#5b743a');

      g.fillStyle = gr;
      g.beginPath();
      g.moveTo(bx - wBase, s);
      g.quadraticCurveTo(bx + lean * 0.35 - wBase * 0.35, s - h * 0.55, bx + lean, s - h);
      g.quadraticCurveTo(bx + lean * 0.35 + wBase * 0.35, s - h * 0.55, bx + wBase, s);
      g.closePath();
      g.fill();
    }

    if (withFlowers) {
      var palettes = [
        { petal: '#ebe6d8', mid: '#c6a244' }, // Himalayan Ivory Anemone
        { petal: '#4d6ea8', mid: '#d4c074' }, // Alpine Indigo Gentian
        { petal: '#d6a83a', mid: '#784a16' }, // Mountain Buttercup
        { petal: '#a62432', mid: '#dfc06a' }  // Crimson Alpine Rose
      ];
      for (var f = 0; f < 18; f++) {
        var fx = s * (0.12 + prng() * 0.76);
        var fy = s * (0.18 + prng() * 0.44);
        var pal = palettes[Math.floor(prng() * palettes.length)];
        var fr = 5.5 + prng() * 5.0;

        g.strokeStyle = '#335025';
        g.lineWidth = 1.8;
        g.beginPath();
        g.moveTo(fx + (prng() - 0.5) * 18, s);
        g.quadraticCurveTo(fx + (prng() - 0.5) * 10, (s + fy) * 0.5, fx, fy);
        g.stroke();

        for (var pt = 0; pt < 5; pt++) {
          var pa = (pt / 5) * Math.PI * 2 + prng() * 0.25;
          g.beginPath();
          g.ellipse(fx + Math.cos(pa) * fr * 0.62, fy + Math.sin(pa) * fr * 0.62, fr * 0.54, fr * 0.34, pa, 0, Math.PI * 2);
          g.fillStyle = pal.petal;
          g.fill();
        }
        g.beginPath(); g.arc(fx, fy, fr * 0.28, 0, Math.PI * 2);
        g.fillStyle = pal.mid; g.fill();
      }
    }

    return toTexture(THREE, c, { srgb: true, clamp: true }, reg);
  }

  /* D. HANGING CLIFFSIDE HIMALAYAN FERNS */
  function buildCliffFernTexture(THREE, reg) {
    var s = 512;
    var c = makeCanvas(s, s);
    var g = c.getContext('2d');
    var prng = M.mulberry32(6607);

    for (var st = 0; st < 8; st++) {
      var bx = s * (0.08 + (st / 7) * 0.84) + (prng() - 0.5) * 20;
      var len = s * (0.50 + prng() * 0.44);
      var phase = prng() * Math.PI * 2;

      g.strokeStyle = '#28401f';
      g.lineWidth = 3.0;
      g.beginPath();
      g.moveTo(bx, 0);
      for (var y = 0; y <= len; y += 14) {
        g.lineTo(bx + Math.sin(y * 0.022 + phase) * 16, y);
      }
      g.stroke();

      var steps = Math.floor(len / 14);
      for (var k = 1; k < steps; k++) {
        var ly = k * 14;
        var lx = bx + Math.sin(ly * 0.022 + phase) * 16;
        var taper = 1.0 - (k / steps) * 0.55;

        for (var side = -1; side <= 1; side += 2) {
          g.save();
          g.translate(lx + side * 3, ly);
          g.rotate(side * (0.72 + prng() * 0.35));
          g.beginPath();
          g.ellipse(12 * taper, 0, 14 * taper, 5.2 * taper, 0, 0, Math.PI * 2);
          g.fillStyle = (k % 2 === 0) ? '#254621' : '#3a602d';
          g.fill();
          g.restore();
        }
      }
    }

    return toTexture(THREE, c, { srgb: true, clamp: true }, reg);
  }

  /* E. WOVEN SAFFRON-CRIMSON SILK VAYU-PATAKA PRAYER PENNANT (Replaces Stiff Red Planks!) */
  function buildPatakaSilkTexture(THREE, reg) {
    var w = 512, h = 128;
    var c = makeCanvas(w, h);
    var g = c.getContext('2d');
    var prng = M.mulberry32(6823);

    // Tapered swallowtail silk pennant silhouette (attached at x=0, flying out to x=w!)
    g.save();
    g.beginPath();
    g.moveTo(0, 6);
    g.quadraticCurveTo(w * 0.55, 16, w, 26);
    g.lineTo(w * 0.84, h * 0.5);
    g.lineTo(w, h - 26);
    g.quadraticCurveTo(w * 0.55, h - 16, 0, h - 6);
    g.closePath();
    g.clip();

    // Rich crimson-vermilion to warm saffron woven silk gradient
    var sGrad = g.createLinearGradient(0, 0, w, 0);
    sGrad.addColorStop(0.0, '#8d1c16');
    sGrad.addColorStop(0.42, '#b8321b');
    sGrad.addColorStop(0.85, '#cf521e');
    sGrad.addColorStop(1.0, '#df7424');
    g.fillStyle = sGrad;
    g.fillRect(0, 0, w, h);

    // Woven silk micro-threads & soft natural fabric fold shadows
    for (var x = 0; x < w; x += 4) {
      var fold = Math.sin(x * 0.045) * 0.5 + 0.5;
      g.fillStyle = 'rgba(255, 224, 172, ' + (0.04 + fold * 0.05) + ')';
      g.fillRect(x, 0, 2, h);
    }
    for (var y = 0; y < h; y += 3) {
      g.fillStyle = prng() > 0.5 ? 'rgba(255,255,255,0.035)' : 'rgba(25,8,6,0.05)';
      g.fillRect(0, y, w, 1.5);
    }

    // Subtle antique-gold embroidered trim along upper & lower pennant hems
    g.strokeStyle = 'rgba(218, 176, 92, 0.78)';
    g.lineWidth = 4;
    g.beginPath(); g.moveTo(0, 11); g.quadraticCurveTo(w * 0.55, 20, w, 30); g.stroke();
    g.beginPath(); g.moveTo(0, h - 11); g.quadraticCurveTo(w * 0.55, h - 20, w, h - 30); g.stroke();
    g.restore();

    return toTexture(THREE, c, { srgb: true, clamp: true }, reg);
  }

  /* --------------------------------------------------------------------------
   * 7. STREAK-FREE 1:1 VOLUMETRIC CUMULUS PUFF, VALLEY CLOUD CARPET & SKY DOME
   * -------------------------------------------------------------------------- */
  function buildCloudPuffTexture(THREE, reg) {
    var s = 512;
    var c = makeCanvas(s, s);
    var g = c.getContext('2d');
    var img = g.createImageData(s, s);
    var d = img.data;

    for (var y = 0; y < s; y++) {
      var v = y / s;
      var dy = (v - 0.5) * 2.0;
      for (var x = 0; x < s; x++) {
        var u = x / s;
        var dx = (u - 0.5) * 2.0;
        var idx = (y * s + x) * 4;

        var rad = Math.sqrt(dx * dx + dy * dy);
        var billow = fbm2D(u * 4.8 + 1.3, v * 4.8 + 2.7, 5, 7103);
        var puff = ridgedFbm2D(u * 7.6 + 3.1, v * 7.6 + 0.9, 3, 7129);
        var env = smoothstep(0.95, 0.16, rad + (billow - 0.5) * 0.36);
        var alpha = clamp01(env * (0.42 + billow * 0.44 + puff * 0.14));

        var topLit = clamp01(0.76 - v * 0.72 + (billow - 0.44) * 0.48 + puff * 0.22);
        d[idx] = lerp(128, 246, topLit) | 0;
        d[idx + 1] = lerp(140, 249, topLit) | 0;
        d[idx + 2] = lerp(162, 255, topLit) | 0;
        d[idx + 3] = (alpha * 255) | 0;
      }
    }
    g.putImageData(img, 0, 0);
    return toTexture(THREE, c, { srgb: true, clamp: true }, reg);
  }

  /* 1024x1024 Horizontal Valley Cloud-Sea Carpet (ZERO Edge-On Laser Streaks!) */
  function buildCloudSeaCarpetTexture(THREE, reg) {
    var s = 1024;
    var c = makeCanvas(s, s);
    var g = c.getContext('2d');
    var img = g.createImageData(s, s);
    var d = img.data;

    for (var y = 0; y < s; y++) {
      var v = y / s;
      var dy = (v - 0.5) * 2.0;
      for (var x = 0; x < s; x++) {
        var u = x / s;
        var dx = (u - 0.5) * 2.0;
        var idx = (y * s + x) * 4;

        var rad = Math.sqrt(dx * dx + dy * dy);
        var rimFade = smoothstep(0.98, 0.58, rad);

        // Soft organic drifting cumulus clusters across the horizontal valley canopy
        var warpU = u + (fbm2D(u * 3.0, v * 3.0, 3, 7211) - 0.5) * 0.18;
        var warpV = v + (fbm2D(u * 3.0 + 4.2, v * 3.0 + 1.9, 3, 7237) - 0.5) * 0.18;
        var billows = fbm2D(warpU * 7.0, warpV * 7.0, 5, 7253);
        var detail = fbm2D(u * 14.0, v * 14.0, 3, 7283);

        var density = clamp01((billows - 0.34) * 2.3 + (detail - 0.5) * 0.32);
        var alpha = clamp01(density * rimFade * 0.72);

        var lit = clamp01(0.32 + billows * 0.65 + (detail - 0.45) * 0.25);
        d[idx] = lerp(138, 244, lit) | 0;
        d[idx + 1] = lerp(152, 248, lit) | 0;
        d[idx + 2] = lerp(176, 255, lit) | 0;
        d[idx + 3] = (alpha * 255) | 0;
      }
    }
    g.putImageData(img, 0, 0);
    return toTexture(THREE, c, { srgb: true, clamp: true }, reg);
  }

  function buildFoamNoiseTexture(THREE, reg) {
    var s = 256;
    var c = makeCanvas(s, s);
    var g = c.getContext('2d');
    var img = g.createImageData(s, s);
    var d = img.data;
    for (var y = 0; y < s; y++) {
      var dy = (y / s - 0.5) * 2.0;
      for (var x = 0; x < s; x++) {
        var dx = (x / s - 0.5) * 2.0;
        var rad = Math.sqrt(dx * dx + dy * dy);
        var n = fbm2D(x * 0.045, y * 0.045, 4, 7307);
        var env = smoothstep(0.98, 0.24, rad + (n - 0.5) * 0.34);
        var idx = (y * s + x) * 4;
        d[idx] = 240; d[idx + 1] = 246; d[idx + 2] = 252;
        d[idx + 3] = (clamp01(env * (0.58 + n * 0.42)) * 255) | 0;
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
    g.fillStyle = grad;
    g.fillRect(0, 0, s, s);
    return toTexture(THREE, c, { srgb: true, clamp: true }, reg);
  }

  /* 2048x1024 MICRO-DITHERED SKY PANORAMAS (Deep Crisp Himalayan Azure Above!) */
  function buildSkyPanoramaTexture(THREE, moodKey, reg) {
    var w = 2048, h = 1024;
    var c = makeCanvas(w, h);
    var g = c.getContext('2d');
    var img = g.createImageData(w, h);
    var d = img.data;

    var pal;
    if (moodKey === 'vayudev_gale') {
      pal = {
        zenith: [16, 56, 120],
        mid: [50, 122, 174],
        horizon: [158, 212, 224],
        ground: [52, 74, 94],
        cloudLit: [232, 252, 246],
        cloudShadow: [86, 126, 156],
        sunTint: [215, 250, 238],
        seed: 8111
      };
    } else if (moodKey === 'shraap_eclipse') {
      pal = {
        zenith: [12, 18, 40],
        mid: [32, 46, 78],
        horizon: [82, 102, 130],
        ground: [24, 30, 44],
        cloudLit: [146, 168, 196],
        cloudShadow: [40, 52, 76],
        sunTint: [160, 192, 224],
        seed: 8221
      };
    } else {
      pal = {
        zenith: [18, 68, 156],
        mid: [54, 124, 202],
        horizon: [168, 208, 238],
        ground: [68, 90, 116],
        cloudLit: [252, 252, 255],
        cloudShadow: [126, 152, 186],
        sunTint: [255, 242, 212],
        seed: 8009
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

        var sunAngDist = Math.abs(((u - 0.38 + 1.5) % 1.0) - 0.5);
        var sunProx = Math.exp(-sunAngDist * 6.5) * Math.exp(-Math.abs(elev - 0.16) * 5.2);
        r = lerp(r, pal.sunTint[0], sunProx * 0.40);
        gr = lerp(gr, pal.sunTint[1], sunProx * 0.40);
        b = lerp(b, pal.sunTint[2], sunProx * 0.34);

        if (elev > -0.02 && elev < 0.26) {
          var cBand = smoothstep(-0.02, 0.05, elev) * (1.0 - smoothstep(0.10, 0.26, elev));
          var cNoise = tileFbm2D(u, clamp01(elev * 3.5), 6, 4, pal.seed);
          var cMask = clamp01((cNoise - 0.48) * 3.6) * cBand;
          var cTopLit = clamp01((elev * 4.2) + (cNoise - 0.4) * 0.5);
          r = lerp(r, lerp(pal.cloudShadow[0], pal.cloudLit[0], cTopLit), cMask * 0.68);
          gr = lerp(gr, lerp(pal.cloudShadow[1], pal.cloudLit[1], cTopLit), cMask * 0.68);
          b = lerp(b, lerp(pal.cloudShadow[2], pal.cloudLit[2], cTopLit), cMask * 0.68);
        }

        if (elev > 0.16 && elev < 0.46) {
          var cirBand = smoothstep(0.16, 0.26, elev) * (1.0 - smoothstep(0.36, 0.46, elev));
          var cirN = tileFbm2D(u, v * 2.0, 8, 3, pal.seed + 71);
          var cirMask = clamp01((cirN - 0.62) * 4.5) * cirBand * 0.24;
          r = lerp(r, pal.cloudLit[0], cirMask);
          gr = lerp(gr, pal.cloudLit[1], cirMask);
          b = lerp(b, pal.cloudLit[2], cirMask);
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

    function regMat(m) {
      materials.push(m);
      return m;
    }

    var slateDrySet = buildMonsoonSlateSet(THREE, 512, 1009, 0.30, false, textures);
    var slatePeakSet = buildMonsoonSlateSet(THREE, 512, 1051, 0.14, false, textures);
    var wetBasaltSet = buildMonsoonSlateSet(THREE, 512, 1103, 0.38, true, textures);
    var mossSet = buildAlpineTurfSet(THREE, 512, 1201, false, textures);
    var valleyTurfSet = buildAlpineTurfSet(THREE, 512, 1259, true, textures);
    var stageSet = buildSummitMandalaSet(THREE, 1024, textures);
    var ashlarSet = buildBasaltAshlarSet(THREE, 512, 1307, textures);
    var friezeSet = buildCarvedBasaltFriezeSet(THREE, 512, textures);
    var brandSteleSet = buildSteleBrandSet(THREE, textures);
    var bronzeSet = buildWeatheredBronzeSet(THREE, 256, textures);
    var barkSet = buildMountainBarkSet(THREE, 512, textures);

    var deodarTex = buildDeodarBoughTexture(THREE, textures);
    var buransTex = buildBuransBoughTexture(THREE, textures);
    var grassTex = buildAlpineGrassTexture(THREE, false, textures);
    var wildflowerTex = buildAlpineGrassTexture(THREE, true, textures);
    var cliffFernTex = buildCliffFernTexture(THREE, textures);
    var patakaTex = buildPatakaSilkTexture(THREE, textures);
    var cloudPuffTex = buildCloudPuffTexture(THREE, textures);
    var cloudSeaTex = buildCloudSeaCarpetTexture(THREE, textures);
    var foamNoiseTex = buildFoamNoiseTexture(THREE, textures);
    var gaussianSpriteTex = buildGaussianSpriteTexture(THREE, textures);

    [slateDrySet, slatePeakSet, wetBasaltSet, mossSet, valleyTurfSet, ashlarSet].forEach(function (set, idx) {
      var rep = idx === 5 ? 2 : 1;
      [set.map, set.bumpMap, set.roughnessMap].forEach(function (t) {
        t.repeat.set(rep, rep);
      });
    });

    var mats = {
      monsoonSlateMat: regMat(new THREE.MeshStandardMaterial({
        map: slateDrySet.map,
        bumpMap: slateDrySet.bumpMap,
        bumpScale: 0.16,
        roughnessMap: slateDrySet.roughnessMap,
        roughness: 0.94,
        metalness: 0.02,
        vertexColors: true,
        envMapIntensity: 0.16
      })),

      distantPeakMat: regMat(new THREE.MeshStandardMaterial({
        map: slatePeakSet.map,
        bumpMap: slatePeakSet.bumpMap,
        bumpScale: 0.14,
        roughnessMap: slatePeakSet.roughnessMap,
        roughness: 0.95,
        metalness: 0.02,
        vertexColors: true,
        envMapIntensity: 0.15
      })),

      wetBasaltMat: regMat(new THREE.MeshStandardMaterial({
        map: wetBasaltSet.map,
        bumpMap: wetBasaltSet.bumpMap,
        bumpScale: 0.16,
        roughnessMap: wetBasaltSet.roughnessMap,
        roughness: 0.74, // Damp slate sheen — ZERO glossy black bowling ball!
        metalness: 0.03,
        envMapIntensity: 0.22
      })),

      mossyCragMat: regMat(new THREE.MeshStandardMaterial({
        map: slateDrySet.map,
        bumpMap: slateDrySet.bumpMap,
        bumpScale: 0.15,
        roughnessMap: slateDrySet.roughnessMap,
        roughness: 0.93,
        metalness: 0.02,
        envMapIntensity: 0.15
      })),

      alpineMossMat: regMat(new THREE.MeshStandardMaterial({
        map: mossSet.map,
        bumpMap: mossSet.bumpMap,
        bumpScale: 0.12,
        roughnessMap: mossSet.roughnessMap,
        roughness: 0.95,
        metalness: 0.0,
        envMapIntensity: 0.12
      })),

      // Dedicated Valley Basin Forest Turf (ZERO wavy stripes!)
      alpineTurfMat: regMat(new THREE.MeshStandardMaterial({
        map: valleyTurfSet.map,
        bumpMap: valleyTurfSet.bumpMap,
        bumpScale: 0.14,
        roughnessMap: valleyTurfSet.roughnessMap,
        roughness: 0.95,
        metalness: 0.0,
        vertexColors: true,
        envMapIntensity: 0.12
      })),

      stageMandalaMat: regMat(new THREE.MeshStandardMaterial({
        map: stageSet.map,
        bumpMap: stageSet.bumpMap,
        bumpScale: 0.08,
        roughnessMap: stageSet.roughnessMap,
        roughness: 0.91,
        metalness: 0.04,
        envMapIntensity: 0.20
      })),

      basaltAshlarMat: regMat(new THREE.MeshStandardMaterial({
        map: ashlarSet.map,
        bumpMap: ashlarSet.bumpMap,
        bumpScale: 0.11,
        roughnessMap: ashlarSet.roughnessMap,
        roughness: 0.91,
        metalness: 0.03,
        envMapIntensity: 0.18
      })),

      carvedBasaltFriezeMat: regMat(new THREE.MeshStandardMaterial({
        map: friezeSet.map,
        bumpMap: friezeSet.bumpMap,
        bumpScale: 0.09,
        roughnessMap: friezeSet.roughnessMap,
        roughness: 0.89,
        metalness: 0.04,
        envMapIntensity: 0.20
      })),

      steleBrandMat: regMat(new THREE.MeshStandardMaterial({
        map: brandSteleSet.map,
        bumpMap: brandSteleSet.bumpMap,
        bumpScale: 0.08,
        roughnessMap: brandSteleSet.roughnessMap,
        roughness: 0.86,
        metalness: 0.07,
        envMapIntensity: 0.24
      })),

      weatheredBronzeMat: regMat(new THREE.MeshStandardMaterial({
        map: bronzeSet.map,
        bumpMap: bronzeSet.bumpMap,
        bumpScale: 0.04,
        roughnessMap: bronzeSet.roughnessMap,
        roughness: 0.45,
        metalness: 0.70,
        envMapIntensity: 0.50
      })),

      mountainBarkMat: regMat(new THREE.MeshStandardMaterial({
        map: barkSet.map,
        bumpMap: barkSet.bumpMap,
        bumpScale: 0.12,
        roughnessMap: barkSet.roughnessMap,
        roughness: 0.93,
        metalness: 0.0,
        envMapIntensity: 0.13
      })),

      // Woven Tapered Saffron-Crimson Silk Prayer Pennant (Adreno cutout safe!)
      patakaBannerMat: regMat(new THREE.MeshStandardMaterial({
        map: patakaTex,
        alphaTest: 0.35,
        transparent: false,
        side: THREE.DoubleSide,
        roughness: 0.84,
        metalness: 0.02,
        envMapIntensity: 0.20
      })),

      deodarFoliageMat: regMat(new THREE.MeshStandardMaterial({
        map: deodarTex,
        alphaTest: 0.35,
        transparent: false,
        side: THREE.DoubleSide,
        roughness: 0.78,
        metalness: 0.0,
        envMapIntensity: 0.18
      })),

      buransFoliageMat: regMat(new THREE.MeshStandardMaterial({
        map: buransTex,
        alphaTest: 0.35,
        transparent: false,
        side: THREE.DoubleSide,
        roughness: 0.74,
        metalness: 0.0,
        envMapIntensity: 0.20
      })),

      alpineGrassMat: regMat(new THREE.MeshStandardMaterial({
        map: grassTex,
        alphaTest: 0.34,
        transparent: false,
        side: THREE.DoubleSide,
        roughness: 0.79,
        metalness: 0.0,
        envMapIntensity: 0.16
      })),

      wildflowerMat: regMat(new THREE.MeshStandardMaterial({
        map: wildflowerTex,
        alphaTest: 0.34,
        transparent: false,
        side: THREE.DoubleSide,
        roughness: 0.75,
        metalness: 0.0,
        envMapIntensity: 0.18
      })),

      cliffFernMat: regMat(new THREE.MeshStandardMaterial({
        map: cliffFernTex,
        alphaTest: 0.34,
        transparent: false,
        side: THREE.DoubleSide,
        roughness: 0.78,
        metalness: 0.0,
        envMapIntensity: 0.16
      }))
    };

    function getSkyTexture(moodKey) {
      var key = moodKey || 'shant_neel';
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
        cloudPuffTex: cloudPuffTex,
        cloudSeaTex: cloudSeaTex,
        cloudBankTex: cloudPuffTex,
        foamNoiseTex: foamNoiseTex,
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
    version: '2.0.0',
    createKit: createKit
  };

  STUDIO._MeghTextures = api;

  if (typeof STUDIO.registerModule === 'function') {
    STUDIO.registerModule('world_04a_megh_textures', api);
  } else if (STUDIO.events && typeof STUDIO.events.emit === 'function') {
    STUDIO.events.emit('module:registered', { id: 'world_04a_megh_textures', module: api });
  }
})(window);