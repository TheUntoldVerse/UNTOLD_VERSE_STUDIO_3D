/* ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO
 * WORLD #6: ANTARIKSHA SURYA-CHHALANG — REALISTIC SKY, CLOUDS & EARTH
 * FILE 1 OF 5: world_06a_akash_textures.js (v5.2 — Real FBM Clouds & Cobalt Sky)
 * ----------------------------------------------------------------------------
 * Path: universe/worlds_3d/akash_surya/world_06a_akash_textures.js
 * Namespace: STUDIO._AkashTextures
 *
 * FIXES IN v5.2:
 *   • Replaced circular sponge-stamp cloudAtlasTex with natural Domain-Warped
 *     FBM Cloud Strata + soft wispy cloud mist (looks like REAL sky clouds!)
 *   • Restored authentic high-altitude Cobalt-Navy zenith -> Twilight Indigo ->
 *     Sunrise Golden Horizon sky contrast (kills muddy orange soup sky!)
 *   • Crisp Himalayan rock & forest terrain detail (ZERO normalMap, ZERO rand)
 * ============================================================================ */
(function (global) {
  'use strict';

  var STUDIO = global.UNTOLD_STUDIO;
  if (!STUDIO) {
    throw new Error('[world_06a_akash_textures] UNTOLD_STUDIO core not loaded!');
  }
  var M = STUDIO.MathKit;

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
    var ix = Math.floor(x), iy = Math.floor(y);
    var fx = smooth5(x - ix), fy = smooth5(y - iy);
    var a = hash2(ix, iy, seed);
    var b = hash2(ix + 1, iy, seed);
    var c = hash2(ix, iy + 1, seed);
    var d = hash2(ix + 1, iy + 1, seed);
    return lerp(lerp(a, b, fx), lerp(c, d, fx), fy);
  }

  function tileNoise2D(x, y, px, py, seed) {
    var ix = Math.floor(x), iy = Math.floor(y);
    var fx = smooth5(x - ix), fy = smooth5(y - iy);
    var x0 = ((ix % px) + px) % px, x1 = (x0 + 1) % px;
    var y0 = ((iy % py) + py) % py, y1 = (y0 + 1) % py;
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
      freq *= 2.03;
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
      freq *= 2.05;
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
    var scale = uvScale || 0.20;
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
    if (opts.srgb) tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = opts.anisotropy || 4;
    tex.needsUpdate = true;
    if (registry) registry.push(tex);
    return tex;
  }

  /* --------------------------------------------------------------------------
   * CURVING HIMALAYAN ALPINE & FOREST VALLEY EARTH PBR SET
   * -------------------------------------------------------------------------- */
  function buildEarthTerrainSet(THREE, size, seed, reg) {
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
        var warpU = u + (tileFbm2D(u, v, 3, 3, seed + 13) - 0.5) * 0.16;
        var warpV = v + (tileFbm2D(u + 0.37, v + 0.19, 3, 3, seed + 29) - 0.5) * 0.16;

        var strata = tileFbm2D(warpU * 0.75 + warpV * 0.30, warpV * 1.3 - warpU * 0.22, 6, 4, seed + 101);
        var ridge = tileRidged2D(warpU, warpV, 16, 4, seed + 157);
        var grit = tileFbm2D(u, v, 32, 3, seed + 211);
        var speck = hash2(x, y, seed + 307);

        var tone = clamp01(strata * 0.38 + ridge * 0.40 + grit * 0.22);
        var crevice = smoothstep(0.68, 0.94, ridge) * 0.36;

        var r = lerp(138, 234, tone) + (speck - 0.5) * 16;
        var g = lerp(140, 236, tone) + (speck - 0.5) * 16;
        var b = lerp(144, 240, tone) + (speck - 0.5) * 16;

        var ao = 1.0 - crevice;
        dC[idx] = clamp01((r * ao) / 255) * 255;
        dC[idx + 1] = clamp01((g * ao) / 255) * 255;
        dC[idx + 2] = clamp01((b * ao) / 255) * 255;
        dC[idx + 3] = 255;

        var bByte = (clamp01(0.52 + (strata - 0.5) * 0.34 + (grit - 0.5) * 0.28 - crevice * 0.58) * 255) | 0;
        dB[idx] = dB[idx + 1] = dB[idx + 2] = bByte; dB[idx + 3] = 255;

        var rByte = (clamp01(0.94 - grit * 0.05 + crevice * 0.04) * 255) | 0;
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
   * REALISTIC NATURAL DOMAIN-WARPED CLOUD STRATA & SOFT VAPOR WISP TEXTURES
   * (ZERO Circular Broccoli Sponge Cells!)
   * -------------------------------------------------------------------------- */
  function buildCloudStrataTexture(THREE, reg) {
    var s = 1024;
    var c = makeCanvas(s, s);
    var g = c.getContext('2d');
    var img = g.createImageData(s, s);
    var d = img.data;

    for (var y = 0; y < s; y++) {
      var v = y / s;
      for (var x = 0; x < s; x++) {
        var u = x / s, idx = (y * s + x) * 4;
        // Domain-warped natural atmospheric vapor turbulence (like real satellite/aerial clouds!)
        var wx = tileFbm2D(u, v, 3, 4, 7301) - 0.5;
        var wy = tileFbm2D(u + 0.37, v + 0.61, 3, 4, 7327) - 0.5;
        var wU = u + wx * 0.18;
        var wV = v + wy * 0.14;

        var macro = tileFbm2D(wU, wV, 3, 5, 7351);
        var mid = tileFbm2D(wU * 1.0 + 0.21, wV * 1.0 + 0.13, 6, 5, 7379);
        var fine = tileFbm2D(wU, wV, 16, 4, 7411);
        var wisp = tileFbm2D(u + wx * 0.24, v * 1.5 + wy * 0.10, 12, 3, 7451);

        // Natural soft rolling cloud heightfield (NO circular bubble bumps!)
        var height = clamp01(macro * 0.50 + mid * 0.34 + fine * 0.18);
        var detail = clamp01(mid * 0.48 + wisp * 0.52);
        var anvil = clamp01(macro * 0.65 + (1.0 - wisp) * 0.35);

        d[idx] = (height * 255) | 0;
        d[idx + 1] = (detail * 255) | 0;
        d[idx + 2] = (anvil * 255) | 0;
        d[idx + 3] = 255;
      }
    }
    g.putImageData(img, 0, 0);
    return toTexture(THREE, c, { srgb: false, clamp: false }, reg);
  }

  function buildSoftCloudWispTexture(THREE, reg) {
    var s = 512;
    var c = makeCanvas(s, s);
    var g = c.getContext('2d');
    var img = g.createImageData(s, s);
    var d = img.data;

    for (var y = 0; y < s; y++) {
      var v = y / s;
      var dy = (v - 0.56) * 2.0; // Flatter condensed bottom base!
      for (var x = 0; x < s; x++) {
        var u = x / s;
        var dx = (u - 0.5) * 2.0;
        var idx = (y * s + x) * 4;

        // Horizontal elongated natural cumulus cloud profile (2:1 wide dome, flat base!)
        var rad = Math.sqrt(dx * dx * 0.85 + dy * dy * (dy > 0 ? 1.85 : 1.05));
        var wX = fbm2D(u * 4.5 + 1.2, v * 4.5 + 2.4, 3, 7507) - 0.5;
        var wY = fbm2D(u * 4.5 + 4.1, v * 4.5 + 0.8, 3, 7529) - 0.5;
        var turb = fbm2D((u + wX * 0.14) * 6.5, (v + wY * 0.14) * 7.5, 5, 7559);
        var fine = fbm2D(u * 14.0 + 2.2, v * 14.0 + 3.1, 4, 7589);

        var env = smoothstep(0.96, 0.22, rad + (0.48 - turb) * 0.44);
        var alpha = clamp01(env * (0.28 + turb * 0.58 + fine * 0.18));

        // Natural sunlit top crest vs shadowed flat base
        var topLight = clamp01(0.76 - v * 0.78 + (turb - 0.46) * 0.48);

        d[idx] = (topLight * 255) | 0;
        d[idx + 1] = (fine * 255) | 0;
        d[idx + 2] = (turb * 255) | 0;
        d[idx + 3] = (alpha * 255) | 0;
      }
    }
    g.putImageData(img, 0, 0);
    return toTexture(THREE, c, { srgb: false, clamp: true }, reg);
  }

  function buildGaussianSpriteTexture(THREE, reg) {
    var s = 64;
    var c = makeCanvas(s, s);
    var g = c.getContext('2d');
    var grad = g.createRadialGradient(s * 0.5, s * 0.5, 0, s * 0.5, s * 0.5, s * 0.49);
    grad.addColorStop(0.0, 'rgba(255, 255, 255, 1.0)');
    grad.addColorStop(0.28, 'rgba(255, 255, 255, 0.72)');
    grad.addColorStop(0.65, 'rgba(255, 255, 255, 0.18)');
    grad.addColorStop(1.0, 'rgba(255, 255, 255, 0.0)');
    g.fillStyle = grad; g.fillRect(0, 0, s, s);
    return toTexture(THREE, c, { srgb: true, clamp: true }, reg);
  }

  /* --------------------------------------------------------------------------
   * REAL-LIFE HIGH-ALTITUDE COBALT-TO-DAWN SKY PANORAMA (NO ORANGE SOUP!)
   * -------------------------------------------------------------------------- */
  function buildSkyPanoramaTexture(THREE, moodKey, reg) {
    var w = 2048, h = 1024;
    var c = makeCanvas(w, h);
    var g = c.getContext('2d');
    var img = g.createImageData(w, h);
    var d = img.data;

    var pal;
    if (moodKey === 'swarna_tejas') {
      pal = {
        zenith: [10, 26, 70],
        midCool: [34, 56, 108],
        midWarm: [128, 76, 44],
        horizon: [246, 174, 78],
        ground: [24, 30, 50],
        sunTint: [255, 186, 68],
        starStrength: 0.42,
        seed: 8119
      };
    } else if (moodKey === 'shraap_eclipse') {
      pal = {
        zenith: [4, 6, 18],
        midCool: [14, 16, 42],
        midWarm: [44, 16, 22],
        horizon: [138, 54, 42],
        ground: [8, 10, 22],
        sunTint: [212, 62, 38],
        starStrength: 1.0,
        seed: 8227
      };
    } else {
      // 'pratah_surya': Authentic Real-Life High-Altitude Cobalt-Navy Sky -> Steel Twilight -> Sunrise Horizon!
      pal = {
        zenith: [7, 16, 46],
        midCool: [22, 34, 76],
        midWarm: [98, 44, 28],
        horizon: [236, 140, 58],
        ground: [18, 24, 44],
        sunTint: [242, 108, 32],
        starStrength: 0.68,
        seed: 8011
      };
    }

    for (var y = 0; y < h; y++) {
      var v = y / h;
      var elev = 0.5 - v;

      for (var x = 0; x < w; x++) {
        var u = x / w;
        var idx = (y * w + x) * 4;

        var sunAngDist = Math.abs(((u - 0.526 + 1.5) % 1.0) - 0.5);
        var warmSide = Math.exp(-sunAngDist * 5.8);

        var r, gr, b;
        if (elev >= 0.0) {
          var midR = lerp(pal.midCool[0], pal.midWarm[0], warmSide);
          var midG = lerp(pal.midCool[1], pal.midWarm[1], warmSide);
          var midB = lerp(pal.midCool[2], pal.midWarm[2], warmSide);

          if (elev < 0.048) {
            var k0 = smoothstep(0.0, 0.048, elev);
            r = lerp(pal.horizon[0], midR, k0);
            gr = lerp(pal.horizon[1], midG, k0);
            b = lerp(pal.horizon[2], midB, k0);
          } else {
            var k1 = smoothstep(0.048, 0.165, elev);
            r = lerp(midR, pal.zenith[0], k1);
            gr = lerp(midG, pal.zenith[1], k1);
            b = lerp(midB, pal.zenith[2], k1);
          }
        } else {
          var tDown = smoothstep(0.0, 0.14, -elev);
          r = lerp(pal.horizon[0], pal.ground[0], tDown);
          gr = lerp(pal.horizon[1], pal.ground[1], tDown);
          b = lerp(pal.horizon[2], pal.ground[2], tDown);
        }

        var sunProx = Math.exp(-sunAngDist * 7.2) * Math.exp(-Math.abs(elev - 0.036) * 12.0);
        r = lerp(r, pal.sunTint[0], sunProx * 0.68);
        gr = lerp(gr, pal.sunTint[1], sunProx * 0.56);
        b = lerp(b, pal.sunTint[2], sunProx * 0.40);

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

    var stPrng = M.mulberry32(pal.seed + 1301);
    var starCount = moodKey === 'shraap_eclipse' ? 1100 : 620;
    for (var st = 0; st < starCount; st++) {
      var sx = stPrng() * w, sy = stPrng() * (h * 0.40);
      var fadeY = 1.0 - (sy / (h * 0.40));
      g.fillStyle = st % 4 === 0 ? '#ffd89a' : (st % 5 === 0 ? '#b6e2ff' : '#ffffff');
      g.globalAlpha = clamp01(fadeY * pal.starStrength * (0.28 + stPrng() * 0.72));
      g.beginPath(); g.arc(sx, sy, 0.5 + stPrng() * 1.15, 0, M.TAU); g.fill();
    }
    g.globalAlpha = 1.0;

    var tex = toTexture(THREE, c, { srgb: true, clamp: false }, reg);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    return tex;
  }

  /* --------------------------------------------------------------------------
   * MASTER KIT FACTORY
   * -------------------------------------------------------------------------- */
  function createKit(THREE) {
    var textures = [];
    var materials = [];
    var skyCache = {};

    function regMat(m) { materials.push(m); return m; }

    var earthRockSet = buildEarthTerrainSet(THREE, 512, 3217, textures);
    var cloudCarpetTex = buildCloudStrataTexture(THREE, textures);
    var cloudWispTex = buildSoftCloudWispTexture(THREE, textures);
    var gaussianSpriteTex = buildGaussianSpriteTexture(THREE, textures);

    var mats = {
      earthMountainMat: regMat(new THREE.MeshStandardMaterial({
        map: earthRockSet.map,
        bumpMap: earthRockSet.bumpMap,
        bumpScale: 0.34,
        roughnessMap: earthRockSet.roughnessMap,
        roughness: 0.94,
        metalness: 0.0,
        vertexColors: true,
        envMapIntensity: 0.14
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
        cloudCarpetTex: cloudCarpetTex,
        cloudWispTex: cloudWispTex,
        gaussianSpriteTex: gaussianSpriteTex,
        getSkyTexture: getSkyTexture
      },
      utils: {
        hash2: hash2,
        fbm2D: fbm2D,
        ridgedFbm2D: ridgedFbm2D,
        toIndexedSmoothGeometry: toIndexedSmoothGeometry,
        recomputeBoxProjectedUVs: recomputeBoxProjectedUVs
      },
      dispose: dispose
    };
  }

  var api = {
    version: '5.2.0',
    createKit: createKit
  };

  STUDIO._AkashTextures = api;

  if (typeof STUDIO.registerModule === 'function') {
    STUDIO.registerModule('world_06a_akash_textures', api);
  } else if (STUDIO.events && typeof STUDIO.events.emit === 'function') {
    STUDIO.events.emit('module:registered', { id: 'world_06a_akash_textures', module: api });
  }
})(window);