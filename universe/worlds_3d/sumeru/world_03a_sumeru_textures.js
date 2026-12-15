/* ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO
 * WORLD #3: SWARNA SUMERU PARVAT & MAHARAJA KESARI GRAND RAJMAHAL
 * FILE 1 OF 5: world_03a_sumeru_textures.js (v3.0 — Imperial Palace & Garden PBR)
 * ----------------------------------------------------------------------------
 * Path: universe/worlds_3d/sumeru/world_03a_sumeru_textures.js
 * Namespace: STUDIO._SumeruTextures
 *
 * v3.0 ZERO-COMPROMISE IMPERIAL PALACE & GARDEN PBR SUITE:
 *   • NEW palaceGalleryMat: Multi-arch carved sandstone Jharokha & Jali palace
 *     facade with warm amber interior lantern emissiveMap (lived-in Rajmahal!)
 *   • NEW palaceDomeMat: Fluted ribbed antique-gold Swarna Raj-Gumbad palace dome
 *   • NEW royalDrapeMat: Pleated royal crimson-gold zari silk Durbar curtains
 *   • NEW kanguraMat: Sculpted royal palace Kangura lotus battlements/merlons
 *   • NEW marigoldGarlandMat & floweringVineMat: Sacred marigold palace torans
 *     & cascading Himalayan blooming flower vines!
 *   • Smart engraved sandstone architrave: 'T H E   U N T O L D   V E R S E' (ZERO ✦)
 *   • toIndexedSmoothGeometry() smooth vertex-welder -> ZERO low-poly facets!
 *
 * STRICT ADRENO 650 + UNREALBLOOMPASS SAFETY:
 *   • ZERO normalMap anywhere (strictly bumpMap + roughnessMap + Baked AO)
 *   • ZERO Math.random() (100% deterministic integer hash + STUDIO.MathKit)
 * ============================================================================ */
(function (global) {
  'use strict';

  var STUDIO = global.UNTOLD_STUDIO;
  if (!STUDIO) {
    throw new Error('[world_03a_sumeru_textures] UNTOLD_STUDIO core not loaded!');
  }
  var M = STUDIO.MathKit;

  /* --------------------------------------------------------------------------
   * 1. DETERMINISTIC 2D HASH, NOISE, fBm & RIDGED MOUNTAIN NOISE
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
   * 4. GEOLOGICAL PBR SETS (Matte Himalayan Swarna-Granite & Wet River Rock)
   * -------------------------------------------------------------------------- */
  function buildSumeruGraniteSet(THREE, size, seed, goldRichness, mossAmount, isWet, reg) {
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

        var warpX = (tileFbm2D(u, v, 4, 3, seed + 11) - 0.5) * 0.16;
        var warpY = (tileFbm2D(u + 0.37, v + 0.19, 4, 3, seed + 29) - 0.5) * 0.12;
        var strata = tileFbm2D(u + warpX, v + warpY, 6, 4, seed + 101);
        var band = Math.sin((v * 9.0 + warpY * 7.5 + strata * 2.2) * Math.PI * 2.0) * 0.5 + 0.5;
        var micro = tileFbm2D(u, v, 24, 3, seed + 211);
        var speck = hash2(x, y, seed + 307);

        var crackA = tileRidged2D(u + warpX * 0.6, v + warpY * 0.6, 8, 3, seed + 409);
        var crackB = tileRidged2D(u + 0.31, v + 0.47, 16, 2, seed + 503);
        var crevice = clamp01((crackA - 0.78) * 4.8 + (crackB - 0.80) * 3.2);

        // Delicate crystalline Swarna-Dhatu mineral veins (realistic Himalayan golden stone!)
        var veinFine = tileRidged2D(u + warpX * 0.8, v + warpY * 0.8, 12, 3, seed + 617);
        var hairlineVein = clamp01((veinFine - (0.91 - goldRichness * 0.045)) * 14.0);
        var quartzSpark = clamp01((micro - 0.66) * 3.4) * (0.45 + speck * 0.55) * goldRichness * 0.34;
        var goldMix = clamp01((hairlineVein * 0.72 * goldRichness + quartzSpark) * (1.0 - crevice * 0.85));

        var tone = strata * 0.46 + band * 0.24 + micro * 0.30;
        var r, g, b;
        if (isWet) {
          r = lerp(42, 92, tone) + (speck - 0.5) * 14;
          g = lerp(40, 84, tone) + (speck - 0.5) * 12;
          b = lerp(34, 66, tone) + (speck - 0.5) * 10;
        } else {
          r = lerp(74, 158, tone) + (speck - 0.5) * 18;
          g = lerp(62, 130, tone) + (speck - 0.5) * 14;
          b = lerp(47, 94, tone) + (speck - 0.5) * 11;
        }

        r = lerp(r, 224 + speck * 18, goldMix * 0.72);
        g = lerp(g, 182 + speck * 14, goldMix * 0.72);
        b = lerp(b, 98 + speck * 10, goldMix * 0.68);

        if (mossAmount > 0.01) {
          var mField = tileFbm2D(u + 0.13, v + 0.61, 8, 3, seed + 733);
          var mMask = clamp01((mField - (0.58 - mossAmount * 0.22)) * 3.8) * mossAmount;
          r = lerp(r, isWet ? 34 : 50 + micro * 24, mMask);
          g = lerp(g, isWet ? 64 : 78 + micro * 36, mMask);
          b = lerp(b, isWet ? 30 : 38 + micro * 16, mMask);
        }

        var ao = 1.0 - crevice * 0.54;
        dC[idx] = clamp01((r * ao) / 255) * 255;
        dC[idx + 1] = clamp01((g * ao) / 255) * 255;
        dC[idx + 2] = clamp01((b * ao) / 255) * 255;
        dC[idx + 3] = 255;

        var bByte = (clamp01(0.46 + strata * 0.24 + micro * 0.28 + (speck - 0.5) * 0.14 - crevice * 0.56) * 255) | 0;
        dB[idx] = dB[idx + 1] = dB[idx + 2] = bByte;
        dB[idx + 3] = 255;

        var baseRough = isWet ? (0.56 - micro * 0.14) : (0.93 - micro * 0.06 + crevice * 0.05);
        var rByte = (clamp01(lerp(baseRough, 0.42, goldMix * 0.75)) * 255) | 0;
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
   * 5. IMPERIAL RAJMAHAL ARCHITECTURE PBR SETS (v3.0 — PALACE, NOT MANDIR!)
   * -------------------------------------------------------------------------- */

  /* A. HERO 1024x1024 SURYA-MANDALA ROYAL COURTYARD STAGE (y = 0.000m!) */
  function buildStageMandalaSet(THREE, size, reg) {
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

        var ringIdx = Math.floor(rDist * 7.5);
        var ringFrac = (rDist * 7.5) - ringIdx;
        var segCount = Math.max(8, (ringIdx + 1) * 8);
        var angNorm = (ang + Math.PI) / (Math.PI * 2);
        var segVal = angNorm * segCount + (ringIdx % 2) * 0.5;
        var segIdx = Math.floor(segVal);
        var segFrac = segVal - segIdx;

        var slabRand = hash2(ringIdx * 19 + 3, segIdx * 23 + 7, 911);
        var fineGrain = fbm2D(x * 0.032, y * 0.032, 3, 927);
        var pit = hash2(x, y, 941);

        var jointR = (ringFrac < 0.018 || ringFrac > 0.982) ? 1.0 : 0.0;
        var jointA = (segFrac < 0.013 || segFrac > 0.987) ? 1.0 : 0.0;
        var mortar = rDist > 0.14 ? Math.max(jointR, jointA) : 0.0;
        var edgePatina = clamp01((rDist - 0.84) * 4.5) * fineGrain;

        var baseTone = 0.36 + slabRand * 0.22 + fineGrain * 0.30 + (pit - 0.5) * 0.08;
        var R = lerp(146, 206, baseTone);
        var G = lerp(118, 170, baseTone);
        var B = lerp(82, 122, baseTone);

        R = lerp(R, 98, mortar * 0.52);
        G = lerp(G, 80, mortar * 0.52);
        B = lerp(B, 58, mortar * 0.52);

        R = lerp(R, 102, edgePatina * 0.42);
        G = lerp(G, 98, edgePatina * 0.32);
        B = lerp(B, 68, edgePatina * 0.40);

        dC[idx] = clamp01(R / 255) * 255;
        dC[idx + 1] = clamp01(G / 255) * 255;
        dC[idx + 2] = clamp01(B / 255) * 255;
        dC[idx + 3] = 255;

        var bB = (clamp01(0.56 + (fineGrain - 0.5) * 0.24 + (pit - 0.5) * 0.09 - mortar * 0.42) * 255) | 0;
        dB[idx] = dB[idx + 1] = dB[idx + 2] = bB;
        dB[idx + 3] = 255;

        var rB = (clamp01(0.88 + (0.5 - fineGrain) * 0.08 + mortar * 0.07) * 255) | 0;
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

    var rings = [
      { r: 0.145, w: 6, brass: true },
      { r: 0.275, w: 4, brass: true },
      { r: 0.56, w: 5, brass: true },
      { r: 0.78, w: 6, brass: true },
      { r: 0.915, w: 7, brass: true },
      { r: 0.965, w: 4, brass: false }
    ];
    rings.forEach(function (rg) {
      drawOnAll(
        function (ctx) {
          ctx.beginPath(); ctx.arc(cx, cy, maxR * rg.r, 0, Math.PI * 2);
          ctx.lineWidth = rg.w + 3; ctx.strokeStyle = 'rgba(72, 52, 28, 0.36)'; ctx.stroke();
          ctx.lineWidth = rg.w; ctx.strokeStyle = rg.brass ? '#c99c46' : '#8e6f46'; ctx.stroke();
        },
        function (ctx) {
          ctx.beginPath(); ctx.arc(cx, cy, maxR * rg.r, 0, Math.PI * 2);
          ctx.lineWidth = rg.w + 3; ctx.strokeStyle = '#484848'; ctx.stroke();
          ctx.lineWidth = rg.w; ctx.strokeStyle = rg.brass ? '#d4d4d4' : '#787878'; ctx.stroke();
        },
        function (ctx) {
          ctx.beginPath(); ctx.arc(cx, cy, maxR * rg.r, 0, Math.PI * 2);
          ctx.lineWidth = rg.w; ctx.strokeStyle = rg.brass ? '#6e6e6e' : '#e0e0e0'; ctx.stroke();
        }
      );
    });

    drawOnAll(
      function (ctx) {
        ctx.translate(cx, cy);
        for (var i = 0; i < 16; i++) {
          ctx.save(); ctx.rotate((i / 16) * Math.PI * 2);
          ctx.beginPath();
          ctx.moveTo(0, -maxR * 0.148);
          ctx.quadraticCurveTo(maxR * 0.042, -maxR * 0.215, 0, -maxR * 0.268);
          ctx.quadraticCurveTo(-maxR * 0.042, -maxR * 0.215, 0, -maxR * 0.148);
          ctx.fillStyle = 'rgba(182, 140, 76, 0.30)'; ctx.fill();
          ctx.lineWidth = 2.0; ctx.strokeStyle = '#b98b3c'; ctx.stroke();
          ctx.restore();
        }
        for (var j = 0; j < 24; j++) {
          ctx.save(); ctx.rotate((j / 24) * Math.PI * 2);
          ctx.beginPath();
          ctx.moveTo(-3, -maxR * 0.285);
          ctx.lineTo(0, -maxR * (j % 2 === 0 ? 0.545 : 0.455));
          ctx.lineTo(3, -maxR * 0.285);
          ctx.closePath();
          ctx.fillStyle = j % 2 === 0 ? 'rgba(202, 156, 68, 0.56)' : 'rgba(168, 126, 58, 0.42)';
          ctx.fill();
          ctx.restore();
        }
        var radGrad = ctx.createRadialGradient(0, 0, 4, 0, 0, maxR * 0.138);
        radGrad.addColorStop(0, '#d8aa4e');
        radGrad.addColorStop(0.55, '#b6873b');
        radGrad.addColorStop(1, '#8c642c');
        ctx.beginPath(); ctx.arc(0, 0, maxR * 0.135, 0, Math.PI * 2);
        ctx.fillStyle = radGrad; ctx.fill();
      },
      function (ctx) {
        ctx.translate(cx, cy);
        for (var i = 0; i < 16; i++) {
          ctx.save(); ctx.rotate((i / 16) * Math.PI * 2);
          ctx.beginPath();
          ctx.moveTo(0, -maxR * 0.148);
          ctx.quadraticCurveTo(maxR * 0.042, -maxR * 0.215, 0, -maxR * 0.268);
          ctx.quadraticCurveTo(-maxR * 0.042, -maxR * 0.215, 0, -maxR * 0.148);
          ctx.lineWidth = 3; ctx.strokeStyle = '#c8c8c8'; ctx.stroke();
          ctx.restore();
        }
      },
      function (ctx) {
        ctx.translate(cx, cy);
        ctx.beginPath(); ctx.arc(0, 0, maxR * 0.135, 0, Math.PI * 2);
        ctx.fillStyle = '#686868'; ctx.fill();
      }
    );

    // Pure Regal Floor Inscription (STRICTLY ZERO ✦ STAR ICONS!)
    var brandText = 'T H E   U N T O L D   V E R S E';
    var textRadius = maxR * 0.848;
    for (var rep = 0; rep < 2; rep++) {
      var baseAngle = rep * Math.PI + Math.PI * 0.5;
      var span = Math.PI * 0.56;
      var startAngle = baseAngle - span * 0.5;

      drawOnAll(
        function (ctx) {
          ctx.font = '600 ' + Math.round(size * 0.026) + 'px Georgia, "Times New Roman", serif';
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          for (var c = 0; c < brandText.length; c++) {
            var frac = brandText.length > 1 ? c / (brandText.length - 1) : 0.5;
            var theta = startAngle + frac * span;
            ctx.save();
            ctx.translate(cx + Math.cos(theta) * textRadius, cy + Math.sin(theta) * textRadius);
            ctx.rotate(theta + Math.PI * 0.5);
            ctx.fillStyle = 'rgba(62, 42, 22, 0.58)'; ctx.fillText(brandText[c], 1.4, 1.4);
            ctx.fillStyle = '#d3a752'; ctx.fillText(brandText[c], 0, 0);
            ctx.restore();
          }
        },
        function (ctx) {
          ctx.font = '600 ' + Math.round(size * 0.026) + 'px Georgia, "Times New Roman", serif';
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#383838';
          for (var c = 0; c < brandText.length; c++) {
            var frac = brandText.length > 1 ? c / (brandText.length - 1) : 0.5;
            var theta = startAngle + frac * span;
            ctx.save();
            ctx.translate(cx + Math.cos(theta) * textRadius, cy + Math.sin(theta) * textRadius);
            ctx.rotate(theta + Math.PI * 0.5);
            ctx.fillText(brandText[c], 0, 0);
            ctx.restore();
          }
        },
        function (ctx) {
          ctx.font = '600 ' + Math.round(size * 0.026) + 'px Georgia, "Times New Roman", serif';
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#6c6c6c';
          for (var c = 0; c < brandText.length; c++) {
            var frac = brandText.length > 1 ? c / (brandText.length - 1) : 0.5;
            var theta = startAngle + frac * span;
            ctx.save();
            ctx.translate(cx + Math.cos(theta) * textRadius, cy + Math.sin(theta) * textRadius);
            ctx.rotate(theta + Math.PI * 0.5);
            ctx.fillText(brandText[c], 0, 0);
            ctx.restore();
          }
        }
      );
    }

    return {
      map: toTexture(THREE, cCol, { srgb: true, clamp: true }, reg),
      bumpMap: toTexture(THREE, cBmp, { srgb: false, clamp: true }, reg),
      roughnessMap: toTexture(THREE, cRgh, { srgb: false, clamp: true }, reg)
    };
  }

  /* B. ROYAL GOLDEN-CREAM SANDSTONE ASHLAR (Udaipur / Amber / Hampi Palace Masonry!) */
  function buildAshlarSandstoneSet(THREE, size, seed, reg) {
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

        var blockSeed = hash2(colI + 11, rowI + 31, seed);
        var grain = tileFbm2D(u, v, 8, 4, seed + 71);
        var weather = tileFbm2D(u + 0.23, v + 0.51, 4, 3, seed + 181);
        var fine = hash2(x, y, seed + 137);

        var distR = Math.min(rowF, 1.0 - rowF);
        var distC = Math.min(colF, 1.0 - colF);
        var seam = (distR < 0.018 || distC < 0.012) ? 1.0 : 0.0;
        var bevel = clamp01(Math.min(distR / 0.055, distC / 0.040));

        // Warm royal creamy-ochre palace marble-sandstone (regal & luminous!)
        var t = 0.28 + blockSeed * 0.20 + grain * 0.34 + weather * 0.12 + (fine - 0.5) * 0.08;
        var R = lerp(158, 218, t);
        var G = lerp(128, 182, t);
        var B = lerp(88, 132, t);

        var ao = lerp(0.80, 1.0, bevel) * (1.0 - seam * 0.22);
        dC[idx] = clamp01((R * ao) / 255) * 255;
        dC[idx + 1] = clamp01((G * ao) / 255) * 255;
        dC[idx + 2] = clamp01((B * ao) / 255) * 255;
        dC[idx + 3] = 255;

        var bByte = (clamp01((0.42 + bevel * 0.32 + (grain - 0.5) * 0.22 + (fine - 0.5) * 0.09) * (1.0 - seam * 0.58)) * 255) | 0;
        dB[idx] = dB[idx + 1] = dB[idx + 2] = bByte;
        dB[idx + 3] = 255;

        var rByte = (clamp01(0.84 + (0.5 - grain) * 0.09 + seam * 0.08) * 255) | 0;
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

  /* C. NEW v3.0 MULTI-ARCH ROYAL PALACE JHAROKHA & WARM-LIT JALI GALLERY (1024x512!)
   *    Instantly reads as an IMPERIAL 3-STORY INDIAN PALACE (Amber / Udaipur / Mahishmati!)
   *    Includes subtle warm lantern emissiveMap glowing softly through carved Jali screens! */
  function buildPalaceGallerySet(THREE, reg) {
    var w = 1024, h = 512;
    var cCol = makeCanvas(w, h);
    var cBmp = makeCanvas(w, h);
    var cRgh = makeCanvas(w, h);
    var cEmi = makeCanvas(w, h);
    var gCol = cCol.getContext('2d');
    var gBmp = cBmp.getContext('2d');
    var gRgh = cRgh.getContext('2d');
    var gEmi = cEmi.getContext('2d');

    // Warm sunlit royal golden-cream sandstone wall
    var wg = gCol.createLinearGradient(0, 0, 0, h);
    wg.addColorStop(0.0, '#b58f5c');
    wg.addColorStop(0.14, '#d3b27d');
    wg.addColorStop(0.55, '#c8a36d');
    wg.addColorStop(0.88, '#b8925d');
    wg.addColorStop(1.0, '#967244');
    gCol.fillStyle = wg;
    gCol.fillRect(0, 0, w, h);

    gBmp.fillStyle = '#828282'; gBmp.fillRect(0, 0, w, h);
    gRgh.fillStyle = '#dcdcdc'; gRgh.fillRect(0, 0, w, h);
    gEmi.fillStyle = '#000000'; gEmi.fillRect(0, 0, w, h);

    // Subtle sandstone texture grain
    var prng = M.mulberry32(3613);
    for (var n = 0; n < 6400; n++) {
      var sx = prng() * w, sy = prng() * h;
      gCol.fillStyle = prng() > 0.5 ? 'rgba(255,238,205,0.08)' : 'rgba(85,62,34,0.08)';
      gCol.fillRect(sx, sy, 3.5, 2.2);
    }

    // Horizontal upper & lower sculpted palace cornice & brass belt moldings
    function drawBelt(y, th, col, bmp, rgh) {
      gCol.fillStyle = col; gCol.fillRect(0, y, w, th);
      gBmp.fillStyle = bmp; gBmp.fillRect(0, y, w, th);
      if (rgh) { gRgh.fillStyle = rgh; gRgh.fillRect(0, y, w, th); }
    }
    drawBelt(0, 26, '#9c7848', '#525252');
    drawBelt(26, 16, '#d9b05d', '#e4e4e4', '#727272');
    drawBelt(42, 10, '#8d6b3e', '#464646');
    drawBelt(h - 68, 12, '#d6ac59', '#dcdcdc', '#787878');
    drawBelt(h - 56, 56, '#a68150', '#646464');

    // 4 Grand Scalloped Cusped Palace Archways (Mehrab / Rajput-Vijayanagara Palace Windows!)
    var bays = 4;
    var bw = w / bays;
    for (var b = 0; b < bays; b++) {
      var cx = (b + 0.5) * bw;
      var winW = bw * 0.62;
      var topY = 82;
      var botY = h - 78;
      var archSpringY = topY + winW * 0.42;

      // Helper path for royal cusped pointed ogee palace arch!
      function tracePalaceArch(ctx, pad) {
        var ww = winW - pad * 2;
        var hw = ww * 0.5;
        ctx.beginPath();
        ctx.moveTo(cx - hw, botY - pad);
        ctx.lineTo(cx - hw, archSpringY);
        // Scalloped royal multi-cusp palace arch curve
        ctx.quadraticCurveTo(cx - hw * 0.92, topY + pad + ww * 0.16, cx - hw * 0.48, topY + pad + ww * 0.12);
        ctx.quadraticCurveTo(cx - hw * 0.22, topY + pad + ww * 0.04, cx, topY + pad);
        ctx.quadraticCurveTo(cx + hw * 0.22, topY + pad + ww * 0.04, cx + hw * 0.48, topY + pad + ww * 0.12);
        ctx.quadraticCurveTo(cx + hw * 0.92, topY + pad + ww * 0.16, cx + hw, archSpringY);
        ctx.lineTo(cx + hw, botY - pad);
        ctx.closePath();
      }

      // Outer carved arch frame molding
      tracePalaceArch(gCol, -10);
      gCol.fillStyle = '#c49d66'; gCol.fill();
      gCol.lineWidth = 4; gCol.strokeStyle = '#926f43'; gCol.stroke();

      tracePalaceArch(gBmp, -10);
      gBmp.fillStyle = '#d4d4d4'; gBmp.fill();

      // Recessed warm palace chamber interior (amber oil-lamp lit royal hall!)
      tracePalaceArch(gCol, 6);
      var intGrad = gCol.createLinearGradient(cx, topY, cx, botY);
      intGrad.addColorStop(0.0, '#4d2b16');
      intGrad.addColorStop(0.45, '#8c4e1c');
      intGrad.addColorStop(0.82, '#cc7b28');
      intGrad.addColorStop(1.0, '#783c14');
      gCol.fillStyle = intGrad;
      gCol.fill();

      tracePalaceArch(gBmp, 6);
      gBmp.fillStyle = '#242424'; gBmp.fill();

      // Warm golden interior lantern glow in EmissiveMap (subtle soft warm palace life!)
      tracePalaceArch(gEmi, 10);
      var emiGrad = gEmi.createRadialGradient(cx, botY - 90, 12, cx, botY - 85, winW * 0.85);
      emiGrad.addColorStop(0.0, '#ffae42');
      emiGrad.addColorStop(0.55, '#b85c16');
      emiGrad.addColorStop(1.0, '#2a0e04');
      gEmi.fillStyle = emiGrad;
      gEmi.fill();

      // Intricate Carved Sandstone Jali Lattice Screen inside the window!
      gCol.save(); tracePalaceArch(gCol, 8); gCol.clip();
      gEmi.save(); tracePalaceArch(gEmi, 8); gEmi.clip();

      gCol.strokeStyle = '#946e40'; gCol.lineWidth = 4.5;
      gEmi.strokeStyle = '#000000'; gEmi.lineWidth = 5.5; // Dark stone lattice silhouettes against glowing room!

      var step = 28;
      for (var d = -winW; d < winW * 2; d += step) {
        [gCol, gEmi].forEach(function (ctx) {
          ctx.beginPath();
          ctx.moveTo(cx - winW + d, topY);
          ctx.lineTo(cx - winW + d + (botY - topY) * 0.65, botY);
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(cx + winW - d, topY);
          ctx.lineTo(cx + winW - d - (botY - topY) * 0.65, botY);
          ctx.stroke();
        });
      }
      // Carved stone central mullion + balustrade rail across bottom of palace window
      gCol.fillStyle = '#b48c58';
      gCol.fillRect(cx - winW * 0.5, botY - 58, winW, 58);
      gEmi.fillStyle = '#000000';
      gEmi.fillRect(cx - winW * 0.5, botY - 58, winW, 58);

      gCol.restore();
      gEmi.restore();

      // Gold floral spandrel rosettes flanking arch shoulders
      [-1, 1].forEach(function (s) {
        gCol.beginPath();
        gCol.arc(cx + s * (winW * 0.44), topY + 28, 12, 0, Math.PI * 2);
        gCol.fillStyle = '#d4a650'; gCol.fill();
        gBmp.beginPath();
        gBmp.arc(cx + s * (winW * 0.44), topY + 28, 12, 0, Math.PI * 2);
        gBmp.fillStyle = '#ebebeb'; gBmp.fill();
      });

      // Vertical carved pilaster divider between palace arch bays
      var px = b * bw;
      gCol.fillStyle = '#c9a46d'; gCol.fillRect(px - 16, 52, 32, h - 120);
      gCol.fillStyle = '#a07a49'; gCol.fillRect(px - 4, 52, 8, h - 120);
      gBmp.fillStyle = '#c8c8c8'; gBmp.fillRect(px - 16, 52, 32, h - 120);
    }

    return {
      map: toTexture(THREE, cCol, { srgb: true }, reg),
      bumpMap: toTexture(THREE, cBmp, { srgb: false }, reg),
      roughnessMap: toTexture(THREE, cRgh, { srgb: false }, reg),
      emissiveMap: toTexture(THREE, cEmi, { srgb: true }, reg)
    };
  }

  /* D. NEW v3.0 FLUTED RIBBED GOLDEN LOTUS PALACE DOME (Swarna Raj-Gumbad!) */
  function buildPalaceDomeSet(THREE, size, reg) {
    var cCol = makeCanvas(size, size);
    var cBmp = makeCanvas(size, size);
    var cRgh = makeCanvas(size, size);
    var gCol = cCol.getContext('2d');
    var gBmp = cBmp.getContext('2d');
    var gRgh = cRgh.getContext('2d');

    // 24 Graceful Vertical Melon-Ribbed Golden Dome Flutes (Authentic Royal Palace Gumbad!)
    var ribs = 24;
    var rw = size / ribs;
    for (var i = 0; i < ribs; i++) {
      var x0 = i * rw;
      var gc = gCol.createLinearGradient(x0, 0, x0 + rw, 0);
      gc.addColorStop(0.0, '#966b28');
      gc.addColorStop(0.22, '#cfa048');
      gc.addColorStop(0.50, '#e8c16c');
      gc.addColorStop(0.78, '#c8973f');
      gc.addColorStop(1.0, '#8d6322');
      gCol.fillStyle = gc;
      gCol.fillRect(x0, 0, rw + 1, size);

      var gb = gBmp.createLinearGradient(x0, 0, x0 + rw, 0);
      gb.addColorStop(0.0, '#323232');
      gb.addColorStop(0.50, '#ececec');
      gb.addColorStop(1.0, '#323232');
      gBmp.fillStyle = gb;
      gBmp.fillRect(x0, 0, rw + 1, size);

      var gr = gRgh.createLinearGradient(x0, 0, x0 + rw, 0);
      gr.addColorStop(0.0, '#7c7c7c');
      gr.addColorStop(0.50, '#4a4a4a');
      gr.addColorStop(1.0, '#7c7c7c');
      gRgh.fillStyle = gr;
      gRgh.fillRect(x0, 0, rw + 1, size);
    }

    // Ornate Inverted Lotus-Petal Crown Collar (Mahapadma) near dome top & base band
    [0.08, 0.86].forEach(function (yf) {
      var by = yf * size;
      var bh = size * 0.11;
      for (var p = 0; p < ribs; p++) {
        var px = (p + 0.5) * rw;
        gCol.beginPath();
        gCol.moveTo(px - rw * 0.45, by + bh);
        gCol.quadraticCurveTo(px, by - bh * 0.2, px + rw * 0.45, by + bh);
        gCol.closePath();
        gCol.fillStyle = '#dfb55c';
        gCol.fill();
        gCol.strokeStyle = '#7d561d';
        gCol.lineWidth = 1.6;
        gCol.stroke();

        gBmp.beginPath();
        gBmp.moveTo(px - rw * 0.45, by + bh);
        gBmp.quadraticCurveTo(px, by - bh * 0.2, px + rw * 0.45, by + bh);
        gBmp.closePath();
        gBmp.fillStyle = '#ffffff';
        gBmp.fill();
      }
    });

    return {
      map: toTexture(THREE, cCol, { srgb: true }, reg),
      bumpMap: toTexture(THREE, cBmp, { srgb: false }, reg),
      roughnessMap: toTexture(THREE, cRgh, { srgb: false }, reg)
    };
  }

  /* E. NEW v3.0 ROYAL PALACE KANGURA LOTUS BATTLEMENTS / CRENELLATIONS (512x128 Cutout!) */
  function buildKanguraTexture(THREE, reg) {
    var w = 512, h = 128;
    var c = makeCanvas(w, h);
    var g = c.getContext('2d');

    var merlons = 8;
    var mw = w / merlons;

    // Lower solid carved cornice strip
    var bg = g.createLinearGradient(0, h * 0.70, 0, h);
    bg.addColorStop(0, '#cfa96f');
    bg.addColorStop(1, '#9c7747');
    g.fillStyle = bg;
    g.fillRect(0, h * 0.70, w, h * 0.30);

    // Gold base fillet line
    g.fillStyle = '#dcb25c';
    g.fillRect(0, h * 0.72, w, 6);

    // 8 Ornate Pointed Lotus-Petal Rajput/Vijayanagara Palace Kangura Battlements
    for (var i = 0; i < merlons; i++) {
      var cx = (i + 0.5) * mw;
      g.beginPath();
      g.moveTo(cx - mw * 0.42, h * 0.74);
      g.lineTo(cx - mw * 0.42, h * 0.36);
      g.quadraticCurveTo(cx - mw * 0.36, h * 0.16, cx, h * 0.06);
      g.quadraticCurveTo(cx + mw * 0.36, h * 0.16, cx + mw * 0.42, h * 0.36);
      g.lineTo(cx + mw * 0.42, h * 0.74);
      g.closePath();

      var mg = g.createLinearGradient(cx - mw * 0.4, 0, cx + mw * 0.4, 0);
      mg.addColorStop(0.0, '#a6804f');
      mg.addColorStop(0.5, '#d8b77e');
      mg.addColorStop(1.0, '#9c7646');
      g.fillStyle = mg;
      g.fill();
      g.lineWidth = 2.2;
      g.strokeStyle = '#7e5d34';
      g.stroke();

      // Inner carved lotus teardrop recess with golden jewel center
      g.beginPath();
      g.moveTo(cx, h * 0.22);
      g.quadraticCurveTo(cx + mw * 0.18, h * 0.44, cx, h * 0.62);
      g.quadraticCurveTo(cx - mw * 0.18, h * 0.44, cx, h * 0.22);
      g.fillStyle = '#8b683c';
      g.fill();
      g.beginPath();
      g.arc(cx, h * 0.44, 4.5, 0, Math.PI * 2);
      g.fillStyle = '#e2b962';
      g.fill();
    }

    return toTexture(THREE, c, { srgb: true }, reg);
  }

  /* F. NEW v3.0 PLEATED ROYAL CRIMSON-GOLD ZARI SILK PALACE DRAPES (256x512) */
  function buildRoyalDrapeTexture(THREE, reg) {
    var w = 256, h = 512;
    var c = makeCanvas(w, h);
    var g = c.getContext('2d');

    // Deep pleated crimson-velvet & saffron-silk vertical folds
    var folds = 6;
    var fw = w / folds;
    for (var i = 0; i < folds; i++) {
      var x0 = i * fw;
      var gr = g.createLinearGradient(x0, 0, x0 + fw, 0);
      gr.addColorStop(0.0, '#4f0c0e');
      gr.addColorStop(0.32, '#9e1d1c');
      gr.addColorStop(0.58, '#bd2c1f');
      gr.addColorStop(0.84, '#7d1514');
      gr.addColorStop(1.0, '#450a0c');
      g.fillStyle = gr;
      g.fillRect(x0, 0, fw + 1, h);
    }

    // Subtle woven gold brocade damask diamond sheen
    g.strokeStyle = 'rgba(226, 178, 84, 0.20)';
    g.lineWidth = 1.6;
    for (var y = 0; y < h; y += 36) {
      for (var x = 0; x < w; x += 36) {
        g.beginPath();
        g.moveTo(x + 18, y); g.lineTo(x + 36, y + 18);
        g.lineTo(x + 18, y + 36); g.lineTo(x, y + 18);
        g.closePath(); g.stroke();
      }
    }

    // Rich Antique Gold Zari Border along bottom hem & vertical edge trim
    g.fillStyle = '#d4a348';
    g.fillRect(0, h - 42, w, 26);
    g.fillStyle = '#f0cc78';
    g.fillRect(0, h - 46, w, 4);
    g.fillRect(0, h - 14, w, 4);
    g.fillRect(0, 0, 14, h);
    g.fillRect(w - 14, 0, 14, h);

    return toTexture(THREE, c, { srgb: true, clamp: true }, reg);
  }

  /* G. NEW v3.0 AUSPICIOUS MARIGOLD & MANGO-LEAF ROYAL TORAN GARLAND (512x128 Cutout!) */
  function buildMarigoldGarlandTexture(THREE, reg) {
    var w = 512, h = 128;
    var c = makeCanvas(w, h);
    var g = c.getContext('2d');
    var prng = M.mulberry32(5507);

    // Graceful catenary garland curve across width!
    var pts = 34;
    for (var i = 0; i <= pts; i++) {
      var u = i / pts;
      var gx = u * w;
      var sag = Math.sin(u * Math.PI) * 58;
      var gy = 22 + sag;

      // Hanging green sacred mango leaves (Aam-Patta) along the toran!
      if (i % 2 === 0 && i > 0 && i < pts) {
        g.save();
        g.translate(gx, gy + 12);
        g.rotate((u - 0.5) * 0.45);
        g.beginPath();
        g.moveTo(0, 0);
        g.quadraticCurveTo(10, 18, 0, 42);
        g.quadraticCurveTo(-10, 18, 0, 0);
        g.closePath();
        g.fillStyle = i % 4 === 0 ? '#2b6b28' : '#3d8530';
        g.fill();
        g.strokeStyle = '#6da644';
        g.lineWidth = 1.2;
        g.beginPath(); g.moveTo(0, 4); g.lineTo(0, 36); g.stroke();
        g.restore();
      }

      // Lush alternating Saffron-Orange & Golden-Yellow Marigold (Genda) Flowers!
      var rad = 11 + (i % 3) * 2;
      var isOrange = (i % 2 === 0);
      for (var p = 0; p < 10; p++) {
        var pa = (p / 10) * Math.PI * 2 + prng() * 0.3;
        g.beginPath();
        g.arc(gx + Math.cos(pa) * rad * 0.45, gy + Math.sin(pa) * rad * 0.45, rad * 0.55, 0, Math.PI * 2);
        g.fillStyle = isOrange ? '#e06914' : '#ebae22';
        g.fill();
      }
      g.beginPath();
      g.arc(gx, gy, rad * 0.46, 0, Math.PI * 2);
      g.fillStyle = isOrange ? '#f59824' : '#f7d54e';
      g.fill();
    }

    return toTexture(THREE, c, { srgb: true, clamp: true }, reg);
  }

  /* H. NEW v3.0 CASCADING BLOOMING HIMALAYAN FLOWERING VINE (512x512 Cutout!) */
  function buildFloweringVineTexture(THREE, reg) {
    var s = 512;
    var c = makeCanvas(s, s);
    var g = c.getContext('2d');
    var prng = M.mulberry32(5611);

    // 7 organic trailing green vine tendrils hanging downward from top edge
    for (var st = 0; st < 7; st++) {
      var bx = s * (0.10 + (st / 6) * 0.80) + (prng() - 0.5) * 24;
      var len = s * (0.55 + prng() * 0.40);
      var wavePhase = prng() * Math.PI * 2;

      g.strokeStyle = '#2c5422';
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(bx, 0);
      for (var y = 0; y <= len; y += 16) {
        var x = bx + Math.sin(y * 0.025 + wavePhase) * 18;
        g.lineTo(x, y);
      }
      g.stroke();

      // Lush cascading leaves & Himalayan rose-saffron-ivory blossoms along each vine!
      var steps = Math.floor(len / 18);
      var bloomCols = ['#e86478', '#f2a23a', '#f7e5b4', '#d94c5e'];
      for (var k = 1; k < steps; k++) {
        var ly = k * 18;
        var lx = bx + Math.sin(ly * 0.025 + wavePhase) * 18;

        for (var side = -1; side <= 1; side += 2) {
          g.save();
          g.translate(lx + side * 6, ly);
          g.rotate(side * (0.65 + prng() * 0.45));
          g.beginPath();
          g.ellipse(12, 0, 14, 7, 0, 0, Math.PI * 2);
          g.fillStyle = (k % 2 === 0) ? '#2f6c28' : '#4a8e34';
          g.fill();
          g.restore();
        }

        if (prng() < 0.46) {
          var fx = lx + (prng() - 0.5) * 28;
          var fy = ly + (prng() - 0.5) * 14;
          var col = bloomCols[Math.floor(prng() * bloomCols.length)];
          var fr = 7 + prng() * 6;
          for (var pt = 0; pt < 5; pt++) {
            var a = (pt / 5) * Math.PI * 2;
            g.beginPath();
            g.arc(fx + Math.cos(a) * fr * 0.55, fy + Math.sin(a) * fr * 0.55, fr * 0.52, 0, Math.PI * 2);
            g.fillStyle = col;
            g.fill();
          }
          g.beginPath(); g.arc(fx, fy, fr * 0.35, 0, Math.PI * 2);
          g.fillStyle = '#f7d154'; g.fill();
        }
      }
    }

    return toTexture(THREE, c, { srgb: true, clamp: true }, reg);
  }

  /* I. CARVED STONE RELIEF FRIEZE, SMART ARCHITRAVE BRANDING, FLUTED PILLAR & GOLD */
  function buildCarvedFriezeSet(THREE, size, reg) {
    var cCol = makeCanvas(size, size);
    var cBmp = makeCanvas(size, size);
    var cRgh = makeCanvas(size, size);
    var gCol = cCol.getContext('2d');
    var gBmp = cBmp.getContext('2d');
    var gRgh = cRgh.getContext('2d');

    var grad = gCol.createLinearGradient(0, 0, 0, size);
    grad.addColorStop(0.0, '#aa8655');
    grad.addColorStop(0.18, '#cfa974');
    grad.addColorStop(0.50, '#c29c66');
    grad.addColorStop(0.82, '#d0ab75');
    grad.addColorStop(1.0, '#9a7649');
    gCol.fillStyle = grad; gCol.fillRect(0, 0, size, size);
    gBmp.fillStyle = '#808080'; gBmp.fillRect(0, 0, size, size);
    gRgh.fillStyle = '#e0e0e0'; gRgh.fillRect(0, 0, size, size);

    function drawBand(yFrac, hFrac, col, bmpCol, rghCol) {
      gCol.fillStyle = col; gCol.fillRect(0, yFrac * size, size, hFrac * size);
      gBmp.fillStyle = bmpCol; gBmp.fillRect(0, yFrac * size, size, hFrac * size);
      if (rghCol) { gRgh.fillStyle = rghCol; gRgh.fillRect(0, yFrac * size, size, hFrac * size); }
    }
    drawBand(0.0, 0.04, '#88683f', '#3c3c3c');
    drawBand(0.04, 0.055, '#d6b068', '#dedede', '#848484');
    drawBand(0.095, 0.025, '#8f6e44', '#444444');
    drawBand(0.28, 0.03, '#8b6a41', '#424242');
    drawBand(0.72, 0.03, '#8b6a41', '#424242');
    drawBand(0.90, 0.05, '#d4ae64', '#dcdcdc', '#848484');
    drawBand(0.95, 0.05, '#82623c', '#3c3c3c');

    var petals = 16, pw = size / petals;
    [0.135, 0.765].forEach(function (baseY) {
      for (var i = 0; i < petals; i++) {
        var px = (i + 0.5) * pw, py = baseY * size, ph = size * 0.125;
        [gCol, gBmp].forEach(function (ctx, isBmp) {
          ctx.beginPath();
          ctx.moveTo(px - pw * 0.44, py + ph);
          ctx.quadraticCurveTo(px - pw * 0.42, py + ph * 0.18, px, py);
          ctx.quadraticCurveTo(px + pw * 0.42, py + ph * 0.18, px + pw * 0.44, py + ph);
          ctx.closePath();
          ctx.fillStyle = isBmp ? '#cccccc' : '#d2af7a'; ctx.fill();
          ctx.lineWidth = 2.0; ctx.strokeStyle = isBmp ? '#444444' : '#927147'; ctx.stroke();
        });
      }
    });

    var arches = 6, aw = size / arches;
    for (var a = 0; a < arches; a++) {
      var ax = (a + 0.5) * aw, topY = size * 0.34, botY = size * 0.69, midY = (topY + botY) * 0.53;
      gCol.fillStyle = '#9f7c4f'; gCol.fillRect(ax - aw * 0.36, topY, aw * 0.72, botY - topY);
      gBmp.fillStyle = '#484848'; gBmp.fillRect(ax - aw * 0.36, topY, aw * 0.72, botY - topY);
      [gCol, gBmp].forEach(function (ctx, isBmp) {
        ctx.beginPath();
        ctx.moveTo(ax - aw * 0.33, botY);
        ctx.lineTo(ax - aw * 0.33, topY + aw * 0.24);
        ctx.quadraticCurveTo(ax, topY - aw * 0.04, ax + aw * 0.33, topY + aw * 0.24);
        ctx.lineTo(ax + aw * 0.33, botY);
        ctx.lineWidth = 5; ctx.strokeStyle = isBmp ? '#d6d6d6' : '#d6b47e'; ctx.stroke();
      });
      var rad = aw * 0.18;
      gCol.beginPath(); gCol.arc(ax, midY, rad, 0, Math.PI * 2);
      gCol.fillStyle = '#cfa766'; gCol.fill();
      gBmp.beginPath(); gBmp.arc(ax, midY, rad, 0, Math.PI * 2);
      gBmp.fillStyle = '#e0e0e0'; gBmp.fill();
    }

    var prng = M.mulberry32(3031);
    for (var n = 0; n < 5200; n++) {
      var sx = prng() * size, sy = prng() * size, sw = 1.5 + prng() * 4.0;
      gCol.fillStyle = prng() > 0.5 ? 'rgba(250,232,196,0.08)' : 'rgba(92,68,38,0.08)';
      gCol.fillRect(sx, sy, sw, sw * 0.7);
    }

    return {
      map: toTexture(THREE, cCol, { srgb: true }, reg),
      bumpMap: toTexture(THREE, cBmp, { srgb: false }, reg),
      roughnessMap: toTexture(THREE, cRgh, { srgb: false }, reg)
    };
  }

  /* SMART BACKGROUND ARCHITECTURAL ENGRAVING: 'T H E   U N T O L D   V E R S E' (ZERO ✦!) */
  function buildArchitraveBrandSet(THREE, reg) {
    var w = 1024, h = 192;
    var cCol = makeCanvas(w, h);
    var cBmp = makeCanvas(w, h);
    var cRgh = makeCanvas(w, h);
    var gCol = cCol.getContext('2d');
    var gBmp = cBmp.getContext('2d');
    var gRgh = cRgh.getContext('2d');

    var grad = gCol.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0.0, '#9e7a4b');
    grad.addColorStop(0.14, '#cfa972');
    grad.addColorStop(0.50, '#c69f68');
    grad.addColorStop(0.86, '#cfa972');
    grad.addColorStop(1.0, '#8d6a3f');
    gCol.fillStyle = grad; gCol.fillRect(0, 0, w, h);
    gBmp.fillStyle = '#888888'; gBmp.fillRect(0, 0, w, h);
    gRgh.fillStyle = '#e0e0e0'; gRgh.fillRect(0, 0, w, h);

    var prng = M.mulberry32(3947);
    for (var n = 0; n < 3600; n++) {
      gCol.fillStyle = prng() > 0.5 ? 'rgba(252,235,200,0.09)' : 'rgba(78,56,30,0.08)';
      gCol.fillRect(prng() * w, prng() * h, 3.5, 2.2);
    }

    function hRule(y, thick, col, bmp, rgh) {
      gCol.fillStyle = col; gCol.fillRect(0, y, w, thick);
      gBmp.fillStyle = bmp; gBmp.fillRect(0, y, w, thick);
      if (rgh) { gRgh.fillStyle = rgh; gRgh.fillRect(0, y, w, thick); }
    }
    hRule(0, 12, '#826037', '#3c3c3c');
    hRule(12, 9, '#d8ae5b', '#e4e4e4', '#727272');
    hRule(21, 5, '#7e5d35', '#444444');
    hRule(h - 26, 5, '#7e5d35', '#444444');
    hRule(h - 21, 9, '#d8ae5b', '#e4e4e4', '#727272');
    hRule(h - 12, 12, '#7a5932', '#383838');

    gCol.fillStyle = 'rgba(116, 86, 48, 0.38)';
    gCol.fillRect(46, 36, w - 92, h - 72);
    gCol.strokeStyle = '#d4a652'; gCol.lineWidth = 3;
    gCol.strokeRect(46, 36, w - 92, h - 72);

    gBmp.fillStyle = '#686868'; gBmp.fillRect(46, 36, w - 92, h - 72);

    // STRICTLY PURE CLEAN REGAL SERIF TEXT (ZERO ✦ STAR ICONS!)
    var brand = 'T H E   U N T O L D   V E R S E';
    var fontSpec = '700 44px Georgia, "Times New Roman", serif';

    gCol.font = fontSpec; gCol.textAlign = 'center'; gCol.textBaseline = 'middle';
    gCol.fillStyle = 'rgba(62, 40, 16, 0.78)';
    gCol.fillText(brand, w * 0.5 + 2.2, h * 0.5 + 2.6);
    gCol.fillStyle = 'rgba(250, 228, 174, 0.45)';
    gCol.fillText(brand, w * 0.5 - 1.2, h * 0.5 - 1.2);

    var tGrad = gCol.createLinearGradient(0, h * 0.34, 0, h * 0.68);
    tGrad.addColorStop(0.0, '#f3d284');
    tGrad.addColorStop(0.5, '#e2b65a');
    tGrad.addColorStop(1.0, '#c6943c');
    gCol.fillStyle = tGrad;
    gCol.fillText(brand, w * 0.5, h * 0.5);

    gBmp.font = fontSpec; gBmp.textAlign = 'center'; gBmp.textBaseline = 'middle';
    gBmp.fillStyle = '#2c2c2c'; gBmp.fillText(brand, w * 0.5, h * 0.5);

    gRgh.font = fontSpec; gRgh.textAlign = 'center'; gRgh.textBaseline = 'middle';
    gRgh.fillStyle = '#5a5a5a'; gRgh.fillText(brand, w * 0.5, h * 0.5);

    return {
      map: toTexture(THREE, cCol, { srgb: true, clamp: true }, reg),
      bumpMap: toTexture(THREE, cBmp, { srgb: false, clamp: true }, reg),
      roughnessMap: toTexture(THREE, cRgh, { srgb: false, clamp: true }, reg)
    };
  }

  function buildFlutedPillarSet(THREE, size, reg) {
    var cCol = makeCanvas(size, size);
    var cBmp = makeCanvas(size, size);
    var cRgh = makeCanvas(size, size);
    var gCol = cCol.getContext('2d');
    var gBmp = cBmp.getContext('2d');
    var gRgh = cRgh.getContext('2d');

    var flutes = 16, fw = size / flutes;
    for (var i = 0; i < flutes; i++) {
      var x0 = i * fw;
      var gr = gCol.createLinearGradient(x0, 0, x0 + fw, 0);
      gr.addColorStop(0.0, '#967449');
      gr.addColorStop(0.24, '#cfa972');
      gr.addColorStop(0.50, '#e0bf88');
      gr.addColorStop(0.76, '#c7a068');
      gr.addColorStop(1.0, '#8e6d43');
      gCol.fillStyle = gr; gCol.fillRect(x0, 0, fw + 1, size);

      var gb = gBmp.createLinearGradient(x0, 0, x0 + fw, 0);
      gb.addColorStop(0.0, '#3e3e3e'); gb.addColorStop(0.5, '#e2e2e2'); gb.addColorStop(1.0, '#3e3e3e');
      gBmp.fillStyle = gb; gBmp.fillRect(x0, 0, fw + 1, size);
    }
    gRgh.fillStyle = '#dedede'; gRgh.fillRect(0, 0, size, size);

    [0.08, 0.50, 0.88].forEach(function (yf) {
      var y = yf * size, h = size * 0.05;
      gCol.fillStyle = '#75542d'; gCol.fillRect(0, y - 3, size, h + 6);
      var mg = gCol.createLinearGradient(0, y, 0, y + h);
      mg.addColorStop(0, '#b5883b'); mg.addColorStop(0.45, '#e4bc69'); mg.addColorStop(1, '#966c2b');
      gCol.fillStyle = mg; gCol.fillRect(0, y, size, h);
      gBmp.fillStyle = '#f0f0f0'; gBmp.fillRect(0, y, size, h);
      gRgh.fillStyle = '#626262'; gRgh.fillRect(0, y, size, h);
    });

    var prng = M.mulberry32(3109);
    for (var k = 0; k < 2400; k++) {
      gCol.fillStyle = prng() > 0.5 ? 'rgba(75,52,26,0.08)' : 'rgba(250,232,196,0.08)';
      gCol.fillRect(prng() * size, prng() * size, 3, 2);
    }

    return {
      map: toTexture(THREE, cCol, { srgb: true }, reg),
      bumpMap: toTexture(THREE, cBmp, { srgb: false }, reg),
      roughnessMap: toTexture(THREE, cRgh, { srgb: false }, reg)
    };
  }

  function buildRepousseGoldSet(THREE, size, reg) {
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
        var hammer = tileFbm2D(u, v, 14, 3, 4111);
        var pat = Math.sin(u * Math.PI * 16) * Math.sin(v * Math.PI * 16) * 0.5 + 0.5;
        var scroll = Math.sin((u + v) * Math.PI * 8 + hammer * 3.0) * 0.5 + 0.5;
        var relief = clamp01(hammer * 0.58 + pat * 0.22 + scroll * 0.20);

        dC[idx] = lerp(152, 224, relief) | 0;
        dC[idx + 1] = lerp(110, 178, relief) | 0;
        dC[idx + 2] = lerp(48, 86, relief) | 0;
        dC[idx + 3] = 255;

        var bVal = (relief * 255) | 0;
        dB[idx] = dB[idx + 1] = dB[idx + 2] = bVal; dB[idx + 3] = 255;

        var rVal = (lerp(0.44, 0.26, relief) * 255) | 0;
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

  function buildWoodOrBarkSet(THREE, size, seed, isBark, reg) {
    var cCol = makeCanvas(size, size);
    var cBmp = makeCanvas(size, size);
    var gCol = cCol.getContext('2d');
    var gBmp = cBmp.getContext('2d');
    var imgC = gCol.createImageData(size, size);
    var imgB = gBmp.createImageData(size, size);
    var dC = imgC.data, dB = imgB.data;

    for (var y = 0; y < size; y++) {
      var v = y / size;
      for (var x = 0; x < size; x++) {
        var u = x / size, idx = (y * size + x) * 4;
        var warp = (tileFbm2D(u, v, 4, 3, seed + 17) - 0.5) * (isBark ? 0.16 : 0.08);
        var fiber = tileFbm2D(u + warp, v * 0.25, isBark ? 10 : 14, 3, seed + 59);
        var fissure = isBark ? tileRidged2D(u + warp * 0.8, v * 0.5, 8, 3, seed + 97) : 0.0;
        var deepCrack = isBark ? clamp01((fissure - 0.68) * 3.4) : 0.0;

        var R, G, B;
        if (isBark) {
          R = lerp(52, 108, fiber); G = lerp(38, 82, fiber); B = lerp(26, 56, fiber);
          var lichen = clamp01((tileFbm2D(u + 0.4, v + 0.2, 6, 2, seed + 193) - 0.68) * 4.5);
          R = lerp(R, 92, lichen * 0.55); G = lerp(G, 112, lichen * 0.55); B = lerp(B, 74, lichen * 0.45);
          var ao = 1.0 - deepCrack * 0.62;
          R *= ao; G *= ao; B *= ao;
        } else {
          R = lerp(58, 114, fiber); G = lerp(35, 72, fiber); B = lerp(20, 42, fiber);
        }

        dC[idx] = clamp01(R / 255) * 255; dC[idx + 1] = clamp01(G / 255) * 255;
        dC[idx + 2] = clamp01(B / 255) * 255; dC[idx + 3] = 255;
        var bB = (clamp01(0.45 + fiber * 0.45 - deepCrack * 0.65) * 255) | 0;
        dB[idx] = dB[idx + 1] = dB[idx + 2] = bB; dB[idx + 3] = 255;
      }
    }
    gCol.putImageData(imgC, 0, 0); gBmp.putImageData(imgB, 0, 0);
    return {
      map: toTexture(THREE, cCol, { srgb: true }, reg),
      bumpMap: toTexture(THREE, cBmp, { srgb: false }, reg)
    };
  }

  function buildGroundSurfaceSet(THREE, size, seed, isMoss, reg) {
    var cCol = makeCanvas(size, size);
    var cBmp = makeCanvas(size, size);
    var gCol = cCol.getContext('2d');
    var gBmp = cBmp.getContext('2d');
    var imgC = gCol.createImageData(size, size);
    var imgB = gBmp.createImageData(size, size);
    var dC = imgC.data, dB = imgB.data;

    for (var y = 0; y < size; y++) {
      var v = y / size;
      for (var x = 0; x < size; x++) {
        var u = x / size, idx = (y * size + x) * 4;
        var macro = tileFbm2D(u, v, 4, 4, seed + 13);
        var fine = tileFbm2D(u, v, 16, 3, seed + 67);
        var grit = hash2(x, y, seed + 149);
        var R, G, B;
        if (isMoss) {
          var t = macro * 0.55 + fine * 0.35 + grit * 0.10;
          R = lerp(38, 86, t); G = lerp(68, 128, t); B = lerp(28, 52, t);
          var ep = clamp01((macro - 0.68) * 3.5);
          R = lerp(R, 118, ep * 0.45); G = lerp(G, 94, ep * 0.35); B = lerp(B, 56, ep * 0.40);
        } else {
          var s = macro * 0.48 + fine * 0.36 + grit * 0.16;
          R = lerp(84, 148, s); G = lerp(64, 114, s); B = lerp(42, 74, s);
        }
        dC[idx] = clamp01(R / 255) * 255; dC[idx + 1] = clamp01(G / 255) * 255;
        dC[idx + 2] = clamp01(B / 255) * 255; dC[idx + 3] = 255;
        var bB = (clamp01(fine * 0.65 + grit * 0.35) * 255) | 0;
        dB[idx] = dB[idx + 1] = dB[idx + 2] = bB; dB[idx + 3] = 255;
      }
    }
    gCol.putImageData(imgC, 0, 0); gBmp.putImageData(imgB, 0, 0);
    return {
      map: toTexture(THREE, cCol, { srgb: true }, reg),
      bumpMap: toTexture(THREE, cBmp, { srgb: false }, reg)
    };
  }

  function buildSaffronBannerTexture(THREE, reg) {
    var w = 256, h = 512;
    var c = makeCanvas(w, h);
    var g = c.getContext('2d');

    g.save();
    g.beginPath();
    g.moveTo(6, 4); g.lineTo(w - 6, 4); g.lineTo(w - 10, h - 10);
    g.lineTo(w * 0.5, h - 98); g.lineTo(10, h - 10); g.closePath();
    g.clip();

    var grad = g.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0.0, '#b53f16'); grad.addColorStop(0.45, '#9d2414'); grad.addColorStop(1.0, '#6e1410');
    g.fillStyle = grad; g.fillRect(0, 0, w, h);

    var foldGrad = g.createLinearGradient(0, 0, w, 0);
    foldGrad.addColorStop(0.0, 'rgba(30,6,2,0.28)');
    foldGrad.addColorStop(0.22, 'rgba(255,196,120,0.10)');
    foldGrad.addColorStop(0.48, 'rgba(30,6,2,0.18)');
    foldGrad.addColorStop(0.76, 'rgba(255,196,120,0.12)');
    foldGrad.addColorStop(1.0, 'rgba(30,6,2,0.30)');
    g.fillStyle = foldGrad; g.fillRect(0, 0, w, h);

    g.beginPath();
    g.moveTo(16, 14); g.lineTo(w - 16, 14); g.lineTo(w - 20, h - 28);
    g.lineTo(w * 0.5, h - 114); g.lineTo(20, h - 28); g.closePath();
    g.strokeStyle = '#d4a24a'; g.lineWidth = 8; g.stroke();
    g.strokeStyle = '#ecd07f'; g.lineWidth = 2; g.stroke();

    var cx = w * 0.5, cy = h * 0.38;
    g.save(); g.translate(cx, cy);
    for (var i = 0; i < 16; i++) {
      g.save(); g.rotate((i / 16) * Math.PI * 2);
      g.beginPath(); g.moveTo(-5, -30); g.lineTo(0, i % 2 === 0 ? -68 : -50); g.lineTo(5, -30);
      g.closePath(); g.fillStyle = '#dcb054'; g.fill();
      g.restore();
    }
    g.beginPath(); g.arc(0, 0, 29, 0, Math.PI * 2);
    g.fillStyle = '#e5bc64'; g.fill(); g.lineWidth = 3; g.strokeStyle = '#7e1e0f'; g.stroke();
    g.restore();
    g.restore();
    return toTexture(THREE, c, { srgb: true, clamp: true }, reg);
  }

  /* --------------------------------------------------------------------------
   * 6. LUSH BOTANICAL FOLIAGE, FLOWERS, SKIES, CLOUDS & GAUSSIAN SPRITES
   * -------------------------------------------------------------------------- */
  function buildDeodarFoliageTexture(THREE, reg) {
    var s = 512, c = makeCanvas(s, s), g = c.getContext('2d');
    var prng = M.mulberry32(5101);
    for (var b = 0; b < 42; b++) {
      var ba = prng() * Math.PI * 2, br = Math.pow(prng(), 0.55) * s * 0.30;
      g.fillStyle = b % 2 === 0 ? '#1b401e' : '#265326';
      g.beginPath();
      g.ellipse(s * 0.5 + Math.cos(ba) * br * 1.15, s * 0.52 + Math.sin(ba) * br * 0.85,
        34 + prng() * 28, 22 + prng() * 18, prng() * Math.PI, 0, Math.PI * 2);
      g.fill();
    }
    var sprays = 360;
    for (var i = 0; i < sprays; i++) {
      var t = i / sprays, ang = prng() * Math.PI * 2, rad = Math.pow(prng(), 0.58) * s * 0.40;
      var px = s * 0.5 + Math.cos(ang) * rad * 1.12, py = s * 0.52 + Math.sin(ang) * rad * 0.90;
      var nAng = Math.atan2(py - s * 0.54, px - s * 0.5) + (prng() - 0.5) * 0.75;
      var len = 26 + prng() * 38, shade = t * 0.62 + (1.0 - py / s) * 0.38;
      var R = Math.round(lerp(22, 74, shade) + (prng() - 0.5) * 14);
      var G = Math.round(lerp(56, 134, shade) + (prng() - 0.5) * 18);
      var B = Math.round(lerp(26, 52, shade) + (prng() - 0.5) * 10);
      g.strokeStyle = 'rgb(' + R + ',' + G + ',' + B + ')';
      g.lineWidth = 4.0 + prng() * 2.6; g.lineCap = 'round';
      g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.cos(nAng) * len, py + Math.sin(nAng) * len); g.stroke();
      for (var j = -1; j <= 1; j += 2) {
        var subAng = nAng + j * (0.36 + prng() * 0.24);
        g.lineWidth = 2.8;
        g.beginPath();
        g.moveTo(px + Math.cos(nAng) * len * 0.35, py + Math.sin(nAng) * len * 0.35);
        g.lineTo(px + Math.cos(nAng) * len * 0.35 + Math.cos(subAng) * len * 0.65,
                 py + Math.sin(nAng) * len * 0.35 + Math.sin(subAng) * len * 0.65);
        g.stroke();
      }
    }
    return toTexture(THREE, c, { srgb: true, clamp: true }, reg);
  }

  function buildChampaFoliageTexture(THREE, reg) {
    var s = 512, c = makeCanvas(s, s), g = c.getContext('2d');
    var prng = M.mulberry32(5207);
    for (var i = 0; i < 175; i++) {
      var t = i / 175, ang = prng() * Math.PI * 2, rad = Math.pow(prng(), 0.56) * s * 0.37;
      var lx = s * 0.5 + Math.cos(ang) * rad, ly = s * 0.5 + Math.sin(ang) * rad;
      var len = 36 + prng() * 34, wid = len * (0.36 + prng() * 0.12);
      var shade = t * 0.72 + (1.0 - ly / s) * 0.28;
      g.save(); g.translate(lx, ly); g.rotate(ang + (prng() - 0.5) * 1.1);
      g.beginPath(); g.moveTo(-len * 0.4, 0);
      g.quadraticCurveTo(0, -wid, len * 0.6, 0); g.quadraticCurveTo(0, wid, -len * 0.4, 0);
      g.closePath();
      g.fillStyle = 'rgb(' + Math.round(lerp(26, 88, shade)) + ',' + Math.round(lerp(66, 146, shade)) + ',' + Math.round(lerp(24, 48, shade)) + ')';
      g.fill(); g.restore();
    }
    for (var b = 0; b < 26; b++) {
      var bang = prng() * Math.PI * 2, brad = Math.pow(prng(), 0.65) * s * 0.34;
      var bx = s * 0.5 + Math.cos(bang) * brad, by = s * 0.5 + Math.sin(bang) * brad, bSize = 9 + prng() * 7;
      g.save(); g.translate(bx, by); g.rotate(prng() * Math.PI);
      for (var p = 0; p < 5; p++) {
        g.save(); g.rotate((p / 5) * Math.PI * 2);
        g.beginPath(); g.ellipse(bSize * 0.65, 0, bSize * 0.72, bSize * 0.34, 0, 0, Math.PI * 2);
        g.fillStyle = p % 2 === 0 ? '#f6e7c1' : '#edd086'; g.fill();
        g.restore();
      }
      g.beginPath(); g.arc(0, 0, bSize * 0.32, 0, Math.PI * 2); g.fillStyle = '#d98c24'; g.fill();
      g.restore();
    }
    return toTexture(THREE, c, { srgb: true, clamp: true }, reg);
  }

  function buildAlpineGrassTexture(THREE, withFlowers, reg) {
    var s = 256, c = makeCanvas(s, s), g = c.getContext('2d');
    var prng = M.mulberry32(withFlowers ? 5319 : 5303);
    var blades = withFlowers ? 26 : 34;
    for (var i = 0; i < blades; i++) {
      var bx = s * (0.14 + prng() * 0.72), h = s * (0.42 + prng() * 0.52);
      var lean = (bx - s * 0.5) * (0.55 + prng() * 0.55) + (prng() - 0.5) * 42, bw = 3.2 + prng() * 3.0;
      var gr = g.createLinearGradient(bx, s, bx + lean, s - h);
      gr.addColorStop(0.0, '#1f421c'); gr.addColorStop(0.55, '#3e782c'); gr.addColorStop(1.0, '#72a842');
      g.beginPath(); g.moveTo(bx - bw * 0.5, s);
      g.quadraticCurveTo(bx + lean * 0.35 - bw * 0.3, s - h * 0.55, bx + lean, s - h);
      g.quadraticCurveTo(bx + lean * 0.35 + bw * 0.3, s - h * 0.55, bx + bw * 0.5, s);
      g.closePath(); g.fillStyle = gr; g.fill();
    }
    if (withFlowers) {
      var colors = ['#e89c28', '#f2cf68', '#d6522e', '#f5ebd1', '#e86882'];
      for (var f = 0; f < 11; f++) {
        var fx = s * (0.16 + prng() * 0.68), fy = s * (0.16 + prng() * 0.44), fr = 6.5 + prng() * 5.5;
        g.beginPath(); g.arc(fx, fy, fr, 0, Math.PI * 2);
        g.fillStyle = colors[Math.floor(prng() * colors.length)]; g.fill();
        g.beginPath(); g.arc(fx, fy, fr * 0.38, 0, Math.PI * 2); g.fillStyle = '#7d3a12'; g.fill();
      }
    }
    return toTexture(THREE, c, { srgb: true, clamp: true }, reg);
  }

  function buildLotusPetalTexture(THREE, reg) {
    var s = 128, c = makeCanvas(s, s), g = c.getContext('2d');
    var gr = g.createLinearGradient(0, s, 0, 0);
    gr.addColorStop(0.0, '#f3d29c'); gr.addColorStop(0.45, '#f2b8bc'); gr.addColorStop(1.0, '#d96b86');
    g.fillStyle = gr; g.fillRect(0, 0, s, s);
    return toTexture(THREE, c, { srgb: true, clamp: true }, reg);
  }

  function buildSkyPanoramaTexture(THREE, moodKey, reg) {
    var w = 2048, h = 1024, c = makeCanvas(w, h), g = c.getContext('2d');
    var img = g.createImageData(w, h), d = img.data;

    var pal;
    if (moodKey === 'sandhya_gold') {
      pal = {
        zenith: [24, 34, 72], upper: [64, 72, 118], mid: [188, 108, 76],
        horizon: [242, 168, 86], nadir: [72, 46, 36], sunTint: [255, 198, 112],
        cloudTint: [248, 186, 124], cloudAlpha: 0.24, sunAz: -0.18, sunEl: 0.14
      };
    } else if (moodKey === 'shraap_eclipse') {
      pal = {
        zenith: [18, 28, 52], upper: [38, 54, 86], mid: [78, 94, 120],
        horizon: [132, 144, 162], nadir: [34, 42, 56], sunTint: [176, 192, 214],
        cloudTint: [148, 160, 178], cloudAlpha: 0.28, sunAz: -0.16, sunEl: 0.22
      };
    } else {
      pal = {
        zenith: [24, 72, 140], upper: [62, 118, 178], mid: [146, 184, 210],
        horizon: [246, 210, 148], nadir: [122, 102, 76], sunTint: [255, 228, 162],
        cloudTint: [252, 240, 212], cloudAlpha: 0.24, sunAz: -0.14, sunEl: 0.24
      };
    }

    var sunPhi = (pal.sunAz + 0.5) * Math.PI * 2;
    var sunTheta = (0.5 - pal.sunEl) * Math.PI;
    var sx = Math.sin(sunTheta) * Math.cos(sunPhi), sy = Math.cos(sunTheta), sz = Math.sin(sunTheta) * Math.sin(sunPhi);

    for (var y = 0; y < h; y++) {
      var vf = y / (h - 1), elev = 0.5 - vf, theta = vf * Math.PI;
      var sinT = Math.sin(theta), cosT = Math.cos(theta);
      var br, bg, bb;
      if (elev >= 0) {
        var e = elev * 2.0;
        if (e < 0.16) {
          var t0 = smooth5(e / 0.16);
          br = lerp(pal.horizon[0], pal.mid[0], t0); bg = lerp(pal.horizon[1], pal.mid[1], t0); bb = lerp(pal.horizon[2], pal.mid[2], t0);
        } else if (e < 0.48) {
          var t1 = smooth5((e - 0.16) / 0.32);
          br = lerp(pal.mid[0], pal.upper[0], t1); bg = lerp(pal.mid[1], pal.upper[1], t1); bb = lerp(pal.mid[2], pal.upper[2], t1);
        } else {
          var t2 = smooth5((e - 0.48) / 0.52);
          br = lerp(pal.upper[0], pal.zenith[0], t2); bg = lerp(pal.upper[1], pal.zenith[1], t2); bb = lerp(pal.upper[2], pal.zenith[2], t2);
        }
      } else {
        var dn = smooth5(clamp01((-elev) * 4.5));
        br = lerp(pal.horizon[0], pal.nadir[0], dn); bg = lerp(pal.horizon[1], pal.nadir[1], dn); bb = lerp(pal.horizon[2], pal.nadir[2], dn);
      }
      var cirrusBand = (elev > 0.04 && elev < 0.44) ? Math.sin(((elev - 0.04) / 0.40) * Math.PI) : 0.0;

      for (var x = 0; x < w; x++) {
        var uf = x / w, phi = uf * Math.PI * 2;
        var dotSun = Math.max(0, sinT * Math.cos(phi) * sx + cosT * sy + sinT * Math.sin(phi) * sz);
        var mieWide = dotSun * dotSun * dotSun;
        var mieTight = mieWide * mieWide * dotSun * dotSun;
        var glow = (mieWide * 0.24 + mieTight * 0.38) * clamp01(elev * 3.0 + 0.55);

        var r = lerp(br, pal.sunTint[0], clamp01(glow));
        var grn = lerp(bg, pal.sunTint[1], clamp01(glow));
        var b = lerp(bb, pal.sunTint[2], clamp01(glow));

        if (cirrusBand > 0.01) {
          var cn1 = tileNoise2D(uf * 6.0, vf * 22.0, 6, 22, 8111);
          var cn2 = tileNoise2D(uf * 14.0 + cn1 * 0.6, vf * 44.0, 14, 44, 8179);
          var wisp = clamp01((cn1 * 0.62 + cn2 * 0.38 - 0.55) * 2.8) * cirrusBand * pal.cloudAlpha;
          r = lerp(r, pal.cloudTint[0], wisp); grn = lerp(grn, pal.cloudTint[1], wisp); b = lerp(b, pal.cloudTint[2], wisp);
        }

        var dither = (hash2(x, y, 9001) + hash2(x + 17, y + 31, 9013) - 1.0) * 1.8;
        var idx = (y * w + x) * 4;
        d[idx] = clamp01((r + dither) / 255) * 255;
        d[idx + 1] = clamp01((grn + dither) / 255) * 255;
        d[idx + 2] = clamp01((b + dither) / 255) * 255;
        d[idx + 3] = 255;
      }
    }
    g.putImageData(img, 0, 0);
    var tex = toTexture(THREE, c, { srgb: true, clamp: true, anisotropy: 1 }, reg);
    tex.mapping = THREE.EquirectangularReflectionMapping;
    return tex;
  }

  function buildValleyCloudTexture(THREE, reg) {
    var w = 1024, h = 512, c = makeCanvas(w, h), g = c.getContext('2d');
    var prng = M.mulberry32(7109);
    for (var i = 0; i < 74; i++) {
      var u = i / 74, px = w * (0.14 + prng() * 0.72), py = h * (0.32 + prng() * 0.40);
      var rx = w * (0.09 + prng() * 0.14), ry = h * (0.08 + prng() * 0.13);
      var rad = g.createRadialGradient(px, py - ry * 0.25, rx * 0.08, px, py, rx);
      var warm = u > 0.30;
      rad.addColorStop(0.0, warm ? 'rgba(255, 246, 226, 0.30)' : 'rgba(210, 218, 228, 0.24)');
      rad.addColorStop(0.5, warm ? 'rgba(248, 232, 202, 0.16)' : 'rgba(182, 192, 206, 0.14)');
      rad.addColorStop(1.0, 'rgba(220, 215, 208, 0.0)');
      g.save(); g.translate(px, py); g.scale(1.0, ry / rx); g.translate(-px, -py);
      g.fillStyle = rad; g.beginPath(); g.arc(px, py, rx, 0, Math.PI * 2); g.fill();
      g.restore();
    }
    return toTexture(THREE, c, { srgb: true, clamp: true }, reg);
  }

  function buildGaussianSpriteTexture(THREE, reg) {
    var s = 64, c = makeCanvas(s, s), g = c.getContext('2d');
    var img = g.createImageData(s, s), d = img.data, half = (s - 1) * 0.5;
    for (var y = 0; y < s; y++) {
      var dy = (y - half) / half;
      for (var x = 0; x < s; x++) {
        var dx = (x - half) / half, r2 = dx * dx + dy * dy;
        var a = r2 < 1.0 ? Math.exp(-r2 * 4.5) * (1.0 - r2) : 0.0;
        var idx = (y * s + x) * 4;
        d[idx] = 255; d[idx + 1] = 250; d[idx + 2] = 238; d[idx + 3] = Math.round(clamp01(a) * 255);
      }
    }
    g.putImageData(img, 0, 0);
    return toTexture(THREE, c, { srgb: true, clamp: true, anisotropy: 1 }, reg);
  }

  function buildFoamNoiseTexture(THREE, reg) {
    var s = 256, c = makeCanvas(s, s), g = c.getContext('2d');
    var img = g.createImageData(s, s), d = img.data;
    for (var y = 0; y < s; y++) {
      var v = y / s;
      for (var x = 0; x < s; x++) {
        var u = x / s;
        var lace = clamp01(tileFbm2D(u, v, 6, 3, 7411) * 0.45 + tileRidged2D(u, v, 8, 3, 7459) * 0.75 - 0.35);
        var idx = (y * s + x) * 4;
        d[idx] = 250; d[idx + 1] = 248; d[idx + 2] = 242; d[idx + 3] = Math.round(lace * 255);
      }
    }
    g.putImageData(img, 0, 0);
    return toTexture(THREE, c, { srgb: true }, reg);
  }

  /* --------------------------------------------------------------------------
   * 7. MASTER PBR MATERIAL KIT FACTORY (v3.0 — GRAND IMPERIAL RAJMAHAL!)
   * -------------------------------------------------------------------------- */
  function createKit(THREE) {
    var allTextures = [];
    var allMaterials = [];

    function trackMat(mat) {
      allMaterials.push(mat);
      return mat;
    }

    var graniteSet = buildSumeruGraniteSet(THREE, 512, 101, 0.56, 0.14, false, allTextures);
    var summitSet = buildSumeruGraniteSet(THREE, 512, 203, 0.82, 0.04, false, allTextures);
    var boulderSet = buildSumeruGraniteSet(THREE, 512, 307, 0.36, 0.44, false, allTextures);
    var wetRockSet = buildSumeruGraniteSet(THREE, 512, 359, 0.24, 0.38, true, allTextures);

    var stageSet = buildStageMandalaSet(THREE, 1024, allTextures);
    var ashlarSet = buildAshlarSandstoneSet(THREE, 512, 419, allTextures);
    var friezeSet = buildCarvedFriezeSet(THREE, 512, allTextures);
    var gallerySet = buildPalaceGallerySet(THREE, allTextures);
    var domeSet = buildPalaceDomeSet(THREE, 512, allTextures);
    var archBrandSet = buildArchitraveBrandSet(THREE, allTextures);
    var pillarSet = buildFlutedPillarSet(THREE, 512, allTextures);
    var goldSet = buildRepousseGoldSet(THREE, 256, allTextures);
    var teakSet = buildWoodOrBarkSet(THREE, 256, 521, false, allTextures);
    var barkSet = buildWoodOrBarkSet(THREE, 256, 631, true, allTextures);
    var mossSet = buildGroundSurfaceSet(THREE, 512, 743, true, allTextures);
    var soilSet = buildGroundSurfaceSet(THREE, 512, 857, false, allTextures);

    var kanguraTex = buildKanguraTexture(THREE, allTextures);
    var drapeTex = buildRoyalDrapeTexture(THREE, allTextures);
    var garlandTex = buildMarigoldGarlandTexture(THREE, allTextures);
    var vineTex = buildFloweringVineTexture(THREE, allTextures);
    var bannerTex = buildSaffronBannerTexture(THREE, allTextures);
    var deodarTex = buildDeodarFoliageTexture(THREE, allTextures);
    var champaTex = buildChampaFoliageTexture(THREE, allTextures);
    var grassTex = buildAlpineGrassTexture(THREE, false, allTextures);
    var wildflowerTex = buildAlpineGrassTexture(THREE, true, allTextures);
    var lotusTex = buildLotusPetalTexture(THREE, allTextures);
    var cloudBankTex = buildValleyCloudTexture(THREE, allTextures);
    var gaussianSpriteTex = buildGaussianSpriteTexture(THREE, allTextures);
    var foamNoiseTex = buildFoamNoiseTexture(THREE, allTextures);

    var skyCache = {};
    skyCache.surya_swarna = buildSkyPanoramaTexture(THREE, 'surya_swarna', allTextures);

    function getSkyTexture(moodKey) {
      var key = (moodKey === 'sandhya_gold' || moodKey === 'shraap_eclipse') ? moodKey : 'surya_swarna';
      if (!skyCache[key]) skyCache[key] = buildSkyPanoramaTexture(THREE, key, allTextures);
      return skyCache[key];
    }

    ashlarSet.map.repeat.set(2, 2);
    ashlarSet.bumpMap.repeat.set(2, 2);
    ashlarSet.roughnessMap.repeat.set(2, 2);
    kanguraTex.repeat.set(3, 1);
    mossSet.map.repeat.set(5, 5);
    mossSet.bumpMap.repeat.set(5, 5);
    soilSet.map.repeat.set(4, 4);
    soilSet.bumpMap.repeat.set(4, 4);

    var mats = {
      /* --- GEOLOGY --- */
      sumeruRockMat: trackMat(new THREE.MeshStandardMaterial({
        map: graniteSet.map, bumpMap: graniteSet.bumpMap, bumpScale: 0.44,
        roughnessMap: graniteSet.roughnessMap, roughness: 1.0, metalness: 0.05,
        envMapIntensity: 0.24, vertexColors: true
      })),

      sumeruSummitGoldMat: trackMat(new THREE.MeshStandardMaterial({
        map: summitSet.map, bumpMap: summitSet.bumpMap, bumpScale: 0.48,
        roughnessMap: summitSet.roughnessMap, roughness: 0.98, metalness: 0.09,
        envMapIntensity: 0.34, vertexColors: true
      })),

      mossyBoulderMat: trackMat(new THREE.MeshStandardMaterial({
        map: boulderSet.map, bumpMap: boulderSet.bumpMap, bumpScale: 0.36,
        roughnessMap: boulderSet.roughnessMap, roughness: 1.0, metalness: 0.03, envMapIntensity: 0.18
      })),

      wetRiverRockMat: trackMat(new THREE.MeshStandardMaterial({
        map: wetRockSet.map, bumpMap: wetRockSet.bumpMap, bumpScale: 0.32,
        roughnessMap: wetRockSet.roughnessMap, roughness: 1.0, metalness: 0.06, envMapIntensity: 0.46
      })),

      alpineMossMat: trackMat(new THREE.MeshStandardMaterial({
        map: mossSet.map, bumpMap: mossSet.bumpMap, bumpScale: 0.18,
        roughness: 0.94, metalness: 0.0, envMapIntensity: 0.14
      })),

      mountainSoilMat: trackMat(new THREE.MeshStandardMaterial({
        map: soilSet.map, bumpMap: soilSet.bumpMap, bumpScale: 0.16,
        roughness: 0.96, metalness: 0.0, envMapIntensity: 0.13
      })),

      /* --- IMPERIAL RAJMAHAL ARCHITECTURE (PALACE, NOT MANDIR!) --- */
      stageMandalaMat: trackMat(new THREE.MeshStandardMaterial({
        map: stageSet.map, bumpMap: stageSet.bumpMap, bumpScale: 0.075,
        roughnessMap: stageSet.roughnessMap, roughness: 1.0, metalness: 0.14, envMapIntensity: 0.30
      })),

      palaceSandstoneMat: trackMat(new THREE.MeshStandardMaterial({
        map: ashlarSet.map, bumpMap: ashlarSet.bumpMap, bumpScale: 0.14,
        roughnessMap: ashlarSet.roughnessMap, roughness: 1.0, metalness: 0.04, envMapIntensity: 0.22
      })),

      stoneStairMat: trackMat(new THREE.MeshStandardMaterial({
        map: ashlarSet.map, bumpMap: ashlarSet.bumpMap, bumpScale: 0.12,
        roughnessMap: ashlarSet.roughnessMap, color: new THREE.Color(0xecdcc2),
        roughness: 0.96, metalness: 0.03, envMapIntensity: 0.20
      })),

      carvedFriezeMat: trackMat(new THREE.MeshStandardMaterial({
        map: friezeSet.map, bumpMap: friezeSet.bumpMap, bumpScale: 0.18,
        roughnessMap: friezeSet.roughnessMap, roughness: 1.0, metalness: 0.08, envMapIntensity: 0.26
      })),

      /* Warm Glowing Multi-Arch Jharokha & Jali Palace Wall (Emissive safely < 0.91 Bloom!) */
      palaceGalleryMat: trackMat(new THREE.MeshStandardMaterial({
        map: gallerySet.map, bumpMap: gallerySet.bumpMap, bumpScale: 0.20,
        roughnessMap: gallerySet.roughnessMap, roughness: 1.0, metalness: 0.08,
        emissive: new THREE.Color(0xffa63d),
        emissiveMap: gallerySet.emissiveMap,
        emissiveIntensity: 0.68,
        envMapIntensity: 0.28
      })),

      /* Fluted Ribbed Golden Lotus Palace Dome (Swarna Raj-Gumbad!) */
      palaceDomeMat: trackMat(new THREE.MeshStandardMaterial({
        map: domeSet.map, bumpMap: domeSet.bumpMap, bumpScale: 0.16,
        roughnessMap: domeSet.roughnessMap, roughness: 1.0, metalness: 0.78, envMapIntensity: 0.80
      })),

      /* Sculpted Royal Palace Kangura Lotus Battlements */
      kanguraMat: trackMat(new THREE.MeshStandardMaterial({
        map: kanguraTex, alphaTest: 0.45, transparent: false,
        roughness: 0.82, metalness: 0.08, envMapIntensity: 0.24, side: THREE.DoubleSide
      })),

      /* Pleated Royal Crimson-Gold Zari Silk Palace Curtains */
      royalDrapeMat: trackMat(new THREE.MeshStandardMaterial({
        map: drapeTex, roughness: 0.80, metalness: 0.10, envMapIntensity: 0.22, side: THREE.DoubleSide
      })),

      /* Smart Chiseled Background Architrave Branding ('T H E   U N T O L D   V E R S E' ZERO ✦!) */
      architraveBrandMat: trackMat(new THREE.MeshStandardMaterial({
        map: archBrandSet.map, bumpMap: archBrandSet.bumpMap, bumpScale: 0.15,
        roughnessMap: archBrandSet.roughnessMap, roughness: 1.0, metalness: 0.16, envMapIntensity: 0.34
      })),

      pillarFlutedMat: trackMat(new THREE.MeshStandardMaterial({
        map: pillarSet.map, bumpMap: pillarSet.bumpMap, bumpScale: 0.14,
        roughnessMap: pillarSet.roughnessMap, roughness: 1.0, metalness: 0.10, envMapIntensity: 0.28
      })),

      royalGoldMat: trackMat(new THREE.MeshStandardMaterial({
        map: goldSet.map, bumpMap: goldSet.bumpMap, bumpScale: 0.08,
        roughnessMap: goldSet.roughnessMap, roughness: 1.0, metalness: 0.80, envMapIntensity: 0.82
      })),

      agedBronzeMat: trackMat(new THREE.MeshStandardMaterial({
        map: goldSet.map, bumpMap: goldSet.bumpMap, bumpScale: 0.09,
        color: new THREE.Color(0x6e5232), roughness: 0.42, metalness: 0.76, envMapIntensity: 0.62
      })),

      carvedTeakMat: trackMat(new THREE.MeshStandardMaterial({
        map: teakSet.map, bumpMap: teakSet.bumpMap, bumpScale: 0.10,
        roughness: 0.68, metalness: 0.04, envMapIntensity: 0.20
      })),

      saffronBannerMat: trackMat(new THREE.MeshStandardMaterial({
        map: bannerTex, alphaTest: 0.45, transparent: false,
        roughness: 0.78, metalness: 0.08, envMapIntensity: 0.22, side: THREE.DoubleSide
      })),

      royalVelvetMat: trackMat(new THREE.MeshStandardMaterial({
        color: new THREE.Color(0x88161a), bumpMap: goldSet.bumpMap, bumpScale: 0.025,
        roughness: 0.86, metalness: 0.06, envMapIntensity: 0.18
      })),

      /* --- LUSH MATTE HIMALAYAN FLORA, GARLANDS & FLOWERING VINES --- */
      marigoldGarlandMat: trackMat(new THREE.MeshStandardMaterial({
        map: garlandTex, alphaTest: 0.40, transparent: false,
        roughness: 0.76, metalness: 0.0, envMapIntensity: 0.20, side: THREE.DoubleSide
      })),

      floweringVineMat: trackMat(new THREE.MeshStandardMaterial({
        map: vineTex, alphaTest: 0.38, transparent: false,
        roughness: 0.74, metalness: 0.0, envMapIntensity: 0.22, side: THREE.DoubleSide
      })),

      mountainBarkMat: trackMat(new THREE.MeshStandardMaterial({
        map: barkSet.map, bumpMap: barkSet.bumpMap, bumpScale: 0.26,
        roughness: 0.94, metalness: 0.0, envMapIntensity: 0.14
      })),

      deodarFoliageMat: trackMat(new THREE.MeshStandardMaterial({
        map: deodarTex, alphaTest: 0.34, transparent: false,
        roughness: 0.76, metalness: 0.0, envMapIntensity: 0.22, side: THREE.DoubleSide
      })),

      champaFoliageMat: trackMat(new THREE.MeshStandardMaterial({
        map: champaTex, alphaTest: 0.36, transparent: false,
        roughness: 0.74, metalness: 0.0, envMapIntensity: 0.24, side: THREE.DoubleSide
      })),

      alpineGrassMat: trackMat(new THREE.MeshStandardMaterial({
        map: grassTex, alphaTest: 0.34, transparent: false,
        roughness: 0.78, metalness: 0.0, envMapIntensity: 0.20, side: THREE.DoubleSide
      })),

      wildflowerMat: trackMat(new THREE.MeshStandardMaterial({
        map: wildflowerTex, alphaTest: 0.34, transparent: false,
        roughness: 0.76, metalness: 0.0, envMapIntensity: 0.22, side: THREE.DoubleSide
      })),

      lotusPetalMat: trackMat(new THREE.MeshStandardMaterial({
        map: lotusTex, roughness: 0.66, metalness: 0.02, envMapIntensity: 0.26, side: THREE.DoubleSide
      }))
    };

    var tex = {
      getSkyTexture: getSkyTexture,
      cloudBankTex: cloudBankTex,
      gaussianSpriteTex: gaussianSpriteTex,
      foamNoiseTex: foamNoiseTex,
      bannerTex: bannerTex
    };

    function dispose() {
      for (var i = 0; i < allMaterials.length; i++) {
        if (allMaterials[i] && typeof allMaterials[i].dispose === 'function') allMaterials[i].dispose();
      }
      for (var j = 0; j < allTextures.length; j++) {
        if (allTextures[j] && typeof allTextures[j].dispose === 'function') allTextures[j].dispose();
      }
      allMaterials.length = 0;
      allTextures.length = 0;
    }

    return {
      mats: mats,
      tex: tex,
      utils: {
        hash2: hash2,
        valueNoise2D: valueNoise2D,
        fbm2D: fbm2D,
        ridgedFbm2D: ridgedFbm2D,
        toIndexedSmoothGeometry: toIndexedSmoothGeometry,
        recomputeBoxProjectedUVs: recomputeBoxProjectedUVs
      },
      dispose: dispose
    };
  }

  /* --------------------------------------------------------------------------
   * 8. REGISTER SUBMODULE (Acode HTTP + MT Manager Auto-Loader Compatible!)
   * -------------------------------------------------------------------------- */
  var api = {
    version: '3.0.0',
    createKit: createKit,
    toIndexedSmoothGeometry: toIndexedSmoothGeometry,
    recomputeBoxProjectedUVs: recomputeBoxProjectedUVs,
    hash2: hash2,
    valueNoise2D: valueNoise2D,
    fbm2D: fbm2D,
    ridgedFbm2D: ridgedFbm2D
  };

  STUDIO._SumeruTextures = api;

  if (typeof STUDIO.registerModule === 'function') {
    STUDIO.registerModule('world_03a_sumeru_textures', api);
  } else if (STUDIO.events && typeof STUDIO.events.emit === 'function') {
    STUDIO.events.emit('module:registered', { id: 'world_03a_sumeru_textures', module: api });
  }
})(window);