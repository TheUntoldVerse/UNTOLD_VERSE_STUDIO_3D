/**
 * ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO (v8.1 — Final Cinema Photoreal Polish)
 * WORLD #2 (MODULE 1 OF 5):
 *   universe/worlds_3d/samudra_tat/world_02a_samudra_textures.js
 * ----------------------------------------------------------------------------
 * Pixel-Buffer Photorealistic Coastal PBR Atelier (100% Adreno Bloom-ON Safe):
 *
 *  v8.1 FINAL POLISH UPGRADES (Direct Producer QC Fixes):
 *   1. PURE CLEAN BRANDING: Removed `✦` star icons -> clean regal typography
 *      `'T H E   U N T O L D   V E R S E'` set on warm antique bronze-gold
 *      pediment (harmonizes naturally with Golden Lanka, ZERO dark black bar!).
 *   2. ZERO GREASY SOIL/SAND REFLECTION: Dry beach sand is now 100% seamlessly
 *      tileable, granular, matte dry coastal sand (`roughness: 0.96, metalness:
 *      0.0, envMapIntensity: 0.14`, `bumpScale: 0.068`) — sharp 3x close-up
 *      ripples & mineral quartz grain with ZERO artificial sky reflection on soil!
 *   3. LUSH "HARA-BHARA" EMERALD BOTANICAL COLOR CORRECTION: Rich vibrant
 *      tropical emerald-chlorophyll coconut fronds & fresh meadow-emerald dune
 *      grass (`roughness: 0.76, metalness: 0.0` -> ZERO plastic glare hotspots!).
 *   4. 4x SHARPER `1024x512` VOLUMETRIC SUNSET CLOUDS: Crisp billowing twilight
 *      cumulus edges (zero blurry smudging even on 4K UHD export!).
 *   5. ZERO SKY COLOR BANDING: Pixel-level deterministic micro-dithering across
 *      the `2048x1024` Plum -> Crimson -> Saffron twilight sky panorama!
 *   6. STRICTLY `bumpMap` + `roughnessMap` (ZERO `normalMap` -> 0% Bloom NaN!).
 *
 * 100% Deterministic (`Mulberry32` — ZERO Math.random()!).
 * ============================================================================
 */
(function (global) {
  'use strict';

  var STUDIO = global.UNTOLD_STUDIO;
  if (!STUDIO || !STUDIO.MathKit) {
    throw new Error('UNTOLD_STUDIO: core/engine_3d.js must be loaded before world_02a_samudra_textures.js');
  }
  var M = STUDIO.MathKit;

  var _texCache = null;

  // ==========================================================================
  // SECTION 1: FAST DETERMINISTIC 2D PERLIN, PERIODIC FBM & WORLEY NOISE KERNEL
  // ==========================================================================
  var GRAD2_X = new Float32Array([
     1.0000,  0.9239,  0.7071,  0.3827,  0.0000, -0.3827, -0.7071, -0.9239,
    -1.0000, -0.9239, -0.7071, -0.3827,  0.0000,  0.3827,  0.7071,  0.9239
  ]);
  var GRAD2_Y = new Float32Array([
     0.0000,  0.3827,  0.7071,  0.9239,  1.0000,  0.9239,  0.7071,  0.3827,
     0.0000, -0.3827, -0.7071, -0.9239, -1.0000, -0.9239, -0.7071, -0.3827
  ]);

  function FastNoise2D(seed) {
    this.seed = (seed | 0) || 81108;
    this.perm = new Uint8Array(512);
    this.perm16 = new Uint8Array(512);
    var rng = M.mulberry32(this.seed);
    var p = new Uint8Array(256);
    for (var i = 0; i < 256; i++) p[i] = i;
    for (var j = 255; j > 0; j--) {
      var k = Math.floor(rng() * (j + 1));
      var tmp = p[j]; p[j] = p[k]; p[k] = tmp;
    }
    for (var n = 0; n < 512; n++) {
      var v = p[n & 255];
      this.perm[n] = v;
      this.perm16[n] = v & 15;
    }
  }

  FastNoise2D.prototype.perlin2 = function (x, y) {
    var xi = Math.floor(x), yi = Math.floor(y);
    var xf = x - xi, yf = y - yi;
    var X = xi & 255, Y = yi & 255;
    var u = xf * xf * xf * (xf * (xf * 6.0 - 15.0) + 10.0);
    var v = yf * yf * yf * (yf * (yf * 6.0 - 15.0) + 10.0);
    var perm = this.perm, p16 = this.perm16;

    var aa = p16[perm[X] + Y], ab = p16[perm[X] + Y + 1];
    var ba = p16[perm[X + 1] + Y], bb = p16[perm[X + 1] + Y + 1];
    var g00 = GRAD2_X[aa] * xf + GRAD2_Y[aa] * yf;
    var g10 = GRAD2_X[ba] * (xf - 1.0) + GRAD2_Y[ba] * yf;
    var g01 = GRAD2_X[ab] * xf + GRAD2_Y[ab] * (yf - 1.0);
    var g11 = GRAD2_X[bb] * (xf - 1.0) + GRAD2_Y[bb] * (yf - 1.0);
    return ((g00 + u * (g10 - g00)) + v * ((g01 + u * (g11 - g01)) - (g00 + u * (g10 - g00)))) * 1.4142;
  };

  FastNoise2D.prototype.periodicPerlin2 = function (x, y, px, py) {
    var PX = px | 0, PY = py | 0;
    var xi = Math.floor(x), yi = Math.floor(y);
    var xf = x - xi, yf = y - yi;
    var x0 = ((xi % PX) + PX) % PX, x1 = (x0 + 1) % PX;
    var y0 = ((yi % PY) + PY) % PY, y1 = (y0 + 1) % PY;
    var u = xf * xf * xf * (xf * (xf * 6.0 - 15.0) + 10.0);
    var v = yf * yf * yf * (yf * (yf * 6.0 - 15.0) + 10.0);
    var perm = this.perm, p16 = this.perm16;

    var aa = p16[perm[x0 & 255] + (y0 & 255)], ab = p16[perm[x0 & 255] + (y1 & 255)];
    var ba = p16[perm[x1 & 255] + (y0 & 255)], bb = p16[perm[x1 & 255] + (y1 & 255)];
    var g00 = GRAD2_X[aa] * xf + GRAD2_Y[aa] * yf;
    var g10 = GRAD2_X[ba] * (xf - 1.0) + GRAD2_Y[ba] * yf;
    var g01 = GRAD2_X[ab] * xf + GRAD2_Y[ab] * (yf - 1.0);
    var g11 = GRAD2_X[bb] * (xf - 1.0) + GRAD2_Y[bb] * (yf - 1.0);
    return ((g00 + u * (g10 - g00)) + v * ((g01 + u * (g11 - g01)) - (g00 + u * (g10 - g00)))) * 1.4142;
  };

  FastNoise2D.prototype.fbm2 = function (x, y, octaves, persistence, lacunarity) {
    var oct = octaves || 4, pers = persistence !== undefined ? persistence : 0.5, lac = lacunarity || 2.02;
    var sum = 0.0, amp = 0.5, freq = 1.0, norm = 0.0;
    for (var i = 0; i < oct; i++) {
      sum += amp * this.perlin2(x * freq + i * 17.3, y * freq + i * 31.7);
      norm += amp; amp *= pers; freq *= lac;
    }
    return norm > 0 ? sum / norm : 0.0;
  };

  FastNoise2D.prototype.periodicFbm2 = function (u, v, basePeriod, octaves, persistence) {
    var oct = octaves || 4, pers = persistence !== undefined ? persistence : 0.5, bp = basePeriod || 8;
    var sum = 0.0, amp = 0.5, norm = 0.0, mult = 1;
    for (var i = 0; i < oct; i++) {
      var per = bp * mult;
      sum += amp * this.periodicPerlin2(u * per, v * per, per, per);
      norm += amp; amp *= pers; mult *= 2;
    }
    return norm > 0 ? sum / norm : 0.0;
  };

  FastNoise2D.prototype.ridged2 = function (x, y, octaves, persistence, lacunarity) {
    var oct = octaves || 4, pers = persistence !== undefined ? persistence : 0.52, lac = lacunarity || 2.05;
    var sum = 0.0, amp = 0.5, freq = 1.0, weight = 1.0, norm = 0.0;
    for (var i = 0; i < oct; i++) {
      var n = 1.0 - Math.abs(this.perlin2(x * freq + i * 23.1, y * freq + i * 41.9));
      n = n * n * weight; weight = M.clamp(n * 1.8, 0.0, 1.0);
      sum += n * amp; norm += amp; amp *= pers; freq *= lac;
    }
    return norm > 0 ? M.clamp(sum / norm, 0.0, 1.0) : 0.0;
  };

  FastNoise2D.prototype.periodicWorley2 = function (u, v, period) {
    var P = period | 0, x = u * P, y = v * P, xi = Math.floor(x), yi = Math.floor(y);
    var minD1 = 999.0, minD2 = 999.0, bestH = 0, perm = this.perm;
    for (var dy = -1; dy <= 1; dy++) {
      var cy = ((yi + dy) % P + P) % P;
      for (var dx = -1; dx <= 1; dx++) {
        var cx = ((xi + dx) % P + P) % P;
        var h1 = perm[(perm[cx & 255] + (cy & 255)) & 255];
        var h2 = perm[(h1 + cx + cy * 13) & 255];
        var fx = (xi + dx) + (0.12 + (h1 / 255.0) * 0.76);
        var fy = (yi + dy) + (0.12 + (h2 / 255.0) * 0.76);
        var dSq = (fx - x) * (fx - x) + (fy - y) * (fy - y);
        if (dSq < minD1) { minD2 = minD1; minD1 = dSq; bestH = h1; }
        else if (dSq < minD2) { minD2 = dSq; }
      }
    }
    var f1 = Math.sqrt(minD1), f2 = Math.sqrt(minD2);
    return { f1: M.clamp(f1, 0, 1), edge: M.clamp(f2 - f1, 0, 1), cellHash: bestH / 255.0 };
  };

  function markSharedTex(tex, THREE, isColor, repX, repY) {
    if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
    if (repX || repY) {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(repX || 1, repY || 1);
    }
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    tex.__studioShared = true;
    return tex;
  }

  // ==========================================================================
  // SECTION 2: 1024x1024 SEAMLESSLY TILEABLE MATTE GRANULAR COASTAL SAND PBR
  //            (ZERO GREASY SOIL REFLECTION! 3x CRISPER CLOSE-UP GRAIN!)
  // ==========================================================================
  function buildPhotorealDryBeachSandPBR(THREE) {
    var W = 1024, H = 1024;
    var noise = new FastNoise2D(81101);
    var rng = M.mulberry32(81109);

    var aC = document.createElement('canvas'); aC.width = W; aC.height = H;
    var ac = aC.getContext('2d'); var aI = ac.createImageData(W, H); var aP = aI.data;

    var bC = document.createElement('canvas'); bC.width = W; bC.height = H;
    var bc = bC.getContext('2d'); var bI = bc.createImageData(W, H); var bP = bI.data;

    for (var y = 0; y < H; y++) {
      var v = y / H;
      for (var x = 0; x < W; x++) {
        var u = x / W;

        // 1. 100% Seamlessly Tileable Domain-Warped Aeolian Wind Ripples
        var wx = noise.periodicFbm2(u + 0.23, v + 0.17, 4, 3, 0.54) * 0.12;
        var wy = noise.periodicFbm2(u + 0.71, v + 0.43, 4, 3, 0.54) * 0.14;
        var ripPh = (v + wy) * 18.0 + Math.sin((u + wx) * M.TAU * 2.0) * 1.15;
        // Asymmetric wind-carved sand crest (gentle windward slope + sharp leeward shadow edge)
        var ripWave = (Math.sin(ripPh * M.TAU) + 0.30 * Math.sin(ripPh * M.TAU * 2.0)) * 0.5 + 0.5;

        // 2. Soft Organic Sand Hollows & Footstep Dimples (Worley F1 basins)
        var worl = noise.periodicWorley2((u + wx * 0.22 + 1.0) % 1.0, (v + wy * 0.22 + 1.0) % 1.0, 10);
        var hollow = Math.pow(1.0 - M.smoothstep(0.0, 0.52, worl.f1), 1.75) * 0.22;

        // 3. Macro Swell + Crisp High-Frequency Sand Grain Micro-Texture
        var macro = noise.periodicFbm2(u, v, 4, 3, 0.52) * 0.28;
        var micro = noise.periodicPerlin2(u * 128, v * 128, 128, 128) * 0.12;

        var h = M.clamp(0.48 + macro * 0.34 + (ripWave - 0.5) * 0.34 - hollow + micro, 0.0, 1.0);

        // Rich Photographic Coastal Sand Grains (Dark volcanic biotite specks + pale shell flecks)
        var gRand = rng();
        var speck = 0;
        if (gRand < 0.08) speck = -26;
        else if (gRand > 0.93) speck = 28;
        else speck = (gRand - 0.5) * 14;

        // Natural Warm Dusk Coastal Sand Palette (matte warm amber-ochre crests, dusky umber troughs)
        var r = 174 + (h - 0.5) * 76 + speck;
        var g = 138 + (h - 0.5) * 62 + speck * 0.9;
        var b = 106 + (h - 0.5) * 48 + speck * 0.8;

        var idx = (y * W + x) * 4;
        aP[idx + 0] = Math.max(0, Math.min(255, Math.round(r)));
        aP[idx + 1] = Math.max(0, Math.min(255, Math.round(g)));
        aP[idx + 2] = Math.max(0, Math.min(255, Math.round(b)));
        aP[idx + 3] = 255;

        var bByte = Math.max(0, Math.min(255, Math.round(h * 255)));
        bP[idx + 0] = bByte; bP[idx + 1] = bByte; bP[idx + 2] = bByte; bP[idx + 3] = 255;
      }
    }

    ac.putImageData(aI, 0, 0);
    bc.putImageData(bI, 0, 0);

    return {
      albedo: markSharedTex(new THREE.CanvasTexture(aC), THREE, true, 1, 1),
      bump: markSharedTex(new THREE.CanvasTexture(bC), THREE, false, 1, 1)
    };
  }

  // ==========================================================================
  // SECTION 3: 512x512 WET VOLCANIC COASTAL BASALT & SEA-SPRAY ROCK PBR
  // ==========================================================================
  function buildPhotorealSeaRockPBR(THREE) {
    var W = 512, H = 512, noise = new FastNoise2D(82101), rng = M.mulberry32(82109);
    var aC = document.createElement('canvas'); aC.width = W; aC.height = H; var ac = aC.getContext('2d'); var aI = ac.createImageData(W, H); var aP = aI.data;
    var bC = document.createElement('canvas'); bC.width = W; bC.height = H; var bc = bC.getContext('2d'); var bI = bc.createImageData(W, H); var bP = bI.data;
    var rC = document.createElement('canvas'); rC.width = W; rC.height = H; var rc = rC.getContext('2d'); var rI = rc.createImageData(W, H); var rP = rI.data;

    for (var y = 0; y < H; y++) {
      var v = y / H, tidalWet = M.smoothstep(0.56, 0.94, v);
      for (var x = 0; x < W; x++) {
        var u = x / W;
        var wx = (u + noise.periodicFbm2(u, v, 4, 2, 0.5) * 0.08 + 1.0) % 1.0;
        var wy = (v + noise.periodicFbm2(u + 0.4, v + 0.6, 4, 2, 0.5) * 0.08 + 1.0) % 1.0;

        var wA = noise.periodicWorley2(wx, wy, 6);
        var wB = noise.periodicWorley2((wx * 2.0) % 1.0, (wy * 2.0) % 1.0, 12);
        var cracks = M.smoothstep(0.02, 0.16, wA.edge) * M.smoothstep(0.01, 0.14, wB.edge);
        var strata = Math.sin(wy * M.TAU * 8.0) * 0.15;
        var grain = noise.periodicFbm2(u, v, 16, 3, 0.58) * 0.24;

        var h = M.clamp(0.32 + cracks * 0.48 + strata + grain, 0.0, 1.0);
        var sp = (rng() - 0.5) * 18;

        var r = 68 + h * 78 + sp;
        var g = 58 + h * 66 + sp;
        var b = 56 + h * 60 + sp;

        if (cracks < 0.44) {
          var ao = (0.44 - cracks) * 1.45;
          r *= (1.0 - ao * 0.64); g *= (1.0 - ao * 0.64); b *= (1.0 - ao * 0.58);
        }
        // Subtle olive-emerald coastal rock moss in damp lower pockets
        var mossN = noise.periodicFbm2(u + 0.2, v + 0.6, 8, 2, 0.5);
        if (tidalWet > 0.25 && mossN > 0.18) {
          var mm = M.clamp((mossN - 0.18) * 0.9, 0.0, 0.48);
          r = M.lerp(r, 36, mm); g = M.lerp(g, 82, mm); b = M.lerp(b, 34, mm);
        }

        r *= (1.0 - tidalWet * 0.38); g *= (1.0 - tidalWet * 0.38); b *= (1.0 - tidalWet * 0.32);

        var idx = (y * W + x) * 4;
        aP[idx + 0] = Math.max(0, Math.min(255, Math.round(r)));
        aP[idx + 1] = Math.max(0, Math.min(255, Math.round(g)));
        aP[idx + 2] = Math.max(0, Math.min(255, Math.round(b)));
        aP[idx + 3] = 255;

        var bb = Math.round(h * 255); bP[idx] = bb; bP[idx + 1] = bb; bP[idx + 2] = bb; bP[idx + 3] = 255;
        var rb = Math.round(M.lerp(222 - h * 24, 72, tidalWet)); rP[idx] = rb; rP[idx + 1] = rb; rP[idx + 2] = rb; rP[idx + 3] = 255;
      }
    }
    ac.putImageData(aI, 0, 0); bc.putImageData(bI, 0, 0); rc.putImageData(rI, 0, 0);
    return {
      albedo: markSharedTex(new THREE.CanvasTexture(aC), THREE, true, 2, 2),
      bump: markSharedTex(new THREE.CanvasTexture(bC), THREE, false, 2, 2),
      roughness: markSharedTex(new THREE.CanvasTexture(rC), THREE, false, 2, 2)
    };
  }

  // ==========================================================================
  // SECTION 4: 512x512 CELLULAR WORLEY OCEAN FOAM LACE & BUBBLE-WEB MAP
  // ==========================================================================
  function buildPhotorealSeaFoamLacePBR(THREE) {
    var W = 512, H = 512, noise = new FastNoise2D(83101);
    var c = document.createElement('canvas'); c.width = W; c.height = H;
    var ctx = c.getContext('2d'); var img = ctx.createImageData(W, H); var p = img.data;
    for (var y = 0; y < H; y++) {
      var v = y / H;
      for (var x = 0; x < W; x++) {
        var u = x / W;
        var wx = (u + noise.periodicFbm2(u, v, 4, 2, 0.5) * 0.06 + 1.0) % 1.0;
        var wy = (v + noise.periodicFbm2(u + 0.5, v + 0.3, 4, 2, 0.5) * 0.06 + 1.0) % 1.0;
        var wMac = noise.periodicWorley2(wx, wy, 10);
        var wMic = noise.periodicWorley2((wx * 2.0) % 1.0, (wy * 2.0) % 1.0, 24);
        var fbm = noise.periodicFbm2(u, v, 6, 3, 0.55) * 0.5 + 0.5;
        var idx = (y * W + x) * 4;
        p[idx] = Math.round(M.smoothstep(0.18, 0.54, wMac.f1) * 255);
        p[idx + 1] = Math.round(M.smoothstep(0.14, 0.48, wMic.f1) * 255);
        p[idx + 2] = Math.round(fbm * 255);
        p[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return markSharedTex(new THREE.CanvasTexture(c), THREE, false, 4, 4);
  }

  // ==========================================================================
  // SECTION 5: LUSH "HARA-BHARA" VIBRANT EMERALD COCONUT FROND, BARK & GRASS
  //            (COLOR CORRECTED FOR ALIVE, RICH TROPICAL GREEN — ZERO DULLNESS!)
  // ==========================================================================
  function buildPhotorealCoastalBotanicalPBR(THREE) {
    // A. 1024x1024 Lush Emerald-Chlorophyll 104-Pinnae Coconut Palm Frond
    var fC = document.createElement('canvas'); fC.width = 1024; fC.height = 1024;
    var fctx = fC.getContext('2d'); fctx.clearRect(0, 0, 1024, 1024);
    var rng = M.mulberry32(84101);

    var PINNAE = 104;
    for (var i = 0; i < PINNAE; i++) {
      var u = i / (PINNAE - 1), sy = M.lerp(990, 22, u);
      var env = Math.sin(Math.pow(u, 0.66) * Math.PI);

      for (var side = -1; side <= 1; side += 2) {
        var ang = side * (1.06 - u * 0.58) + (rng() - 0.5) * 0.085;
        var len = (72 + env * 425) * (0.88 + rng() * 0.22);
        var pw = (15.5 - u * 6.0) * (0.90 + rng() * 0.18);
        var midX = 512 + Math.sin(ang) * len * 0.52, midY = sy - Math.cos(ang) * len * 0.32;
        var tipX = 512 + Math.sin(ang - side * 0.14) * len;
        var tipY = sy - Math.cos(ang) * len * 0.50 + env * 66 + (rng() - 0.3) * 16;

        // Lush Alive Tropical Emerald-Green Gradient (NO dull muddy brown-green!)
        var greenVar = Math.round((rng() - 0.5) * 18);
        var lg = fctx.createLinearGradient(512, sy, tipX, tipY);
        lg.addColorStop(0.00, '#144718');
        lg.addColorStop(0.38, 'rgb(' + (36 + Math.round(greenVar * 0.4)) + ',' + (122 + greenVar) + ',' + (34 + Math.round(greenVar * 0.3)) + ')');
        lg.addColorStop(0.76, '#58ab34');
        lg.addColorStop(0.93, '#8fd147'); // Fresh bright living green tip!
        lg.addColorStop(1.00, '#c8d658'); // Delicate golden-lime sunset kiss!

        fctx.fillStyle = lg;
        fctx.beginPath();
        fctx.moveTo(512, sy - pw * 0.52);
        fctx.quadraticCurveTo(midX, midY - pw * 0.92, tipX, tipY);
        fctx.quadraticCurveTo(midX, midY + pw * 0.48, 512, sy + pw * 0.44);
        fctx.closePath();
        fctx.fill();

        // Subtle crisp yellow-green central leaflet vein
        fctx.strokeStyle = 'rgba(182, 232, 98, 0.44)';
        fctx.lineWidth = 1.3;
        fctx.beginPath(); fctx.moveTo(512, sy); fctx.quadraticCurveTo(midX, midY, tipX, tipY); fctx.stroke();
      }
    }
    var rGrad = fctx.createLinearGradient(498, 512, 526, 512);
    rGrad.addColorStop(0.0, '#2a591a'); rGrad.addColorStop(0.5, '#689e32'); rGrad.addColorStop(1.0, '#224a15');
    fctx.fillStyle = rGrad;
    fctx.beginPath(); fctx.moveTo(498, 1012); fctx.lineTo(510, 20); fctx.lineTo(514, 20); fctx.lineTo(526, 1012); fctx.closePath(); fctx.fill();

    // B. 256x512 Natural Warm Coastal Ringed Coconut Palm Bark (Albedo + Bump)
    var bA = document.createElement('canvas'); bA.width = 256; bA.height = 512; var bactx = bA.getContext('2d');
    var bB = document.createElement('canvas'); bB.width = 256; bB.height = 512; var bbctx = bB.getContext('2d');
    var bg = bactx.createLinearGradient(0, 0, 256, 0);
    bg.addColorStop(0.0, '#362a21'); bg.addColorStop(0.5, '#6e5846'); bg.addColorStop(1.0, '#2e231b');
    bactx.fillStyle = bg; bactx.fillRect(0, 0, 256, 512);
    bbctx.fillStyle = '#808080'; bbctx.fillRect(0, 0, 256, 512);
    for (var ry = 10; ry < 512; ry += 18) {
      bactx.fillStyle = 'rgba(20, 14, 10, 0.65)'; bactx.fillRect(0, ry, 256, 4);
      bactx.fillStyle = 'rgba(196, 168, 134, 0.34)'; bactx.fillRect(0, ry + 4, 256, 3);
      bbctx.fillStyle = '#202020'; bbctx.fillRect(0, ry, 256, 4);
      bbctx.fillStyle = '#e0e0e0'; bbctx.fillRect(0, ry + 4, 256, 5);
    }

    // C. 512x512 Ultra-Fine Lush "Hara-Bhara" Emerald Coastal Dune Grass (110 Slender Curved Blades!)
    var gC = document.createElement('canvas'); gC.width = 512; gC.height = 512;
    var gctx = gC.getContext('2d'); gctx.clearRect(0, 0, 512, 512);
    for (var gi = 0; gi < 110; gi++) {
      var bx0 = 86 + rng() * 340, bend = ((bx0 - 256) / 150) * 165 + (rng() - 0.35) * 95;
      var bh = 160 + rng() * 320, tx = M.clamp(bx0 + bend, 14, 498), ty = Math.max(14, 506 - bh + Math.abs(bend) * 0.28);
      var cx = bx0 + bend * 0.38, cy = 506 - bh * 0.68, bw = 2.0 + rng() * 1.9;
      var gg = gctx.createLinearGradient(bx0, 506, tx, ty);
      gg.addColorStop(0.00, '#144517');
      gg.addColorStop(0.42, '#2f8226'); // Vibrant lush meadow-emerald!
      gg.addColorStop(0.78, '#62b338');
      gg.addColorStop(1.00, '#a8d957'); // Fresh bright sunlit tips!
      gctx.fillStyle = gg; gctx.beginPath(); gctx.moveTo(bx0 - bw, 506);
      gctx.quadraticCurveTo(cx - bw * 0.45, cy, tx, ty); gctx.quadraticCurveTo(cx + bw * 0.45, cy + 2, bx0 + bw, 506);
      gctx.closePath(); gctx.fill();
    }

    return {
      palmFrond: markSharedTex(new THREE.CanvasTexture(fC), THREE, true),
      palmBarkAlbedo: markSharedTex(new THREE.CanvasTexture(bA), THREE, true, 1, 3),
      palmBarkBump: markSharedTex(new THREE.CanvasTexture(bB), THREE, false, 1, 3),
      duneGrass: markSharedTex(new THREE.CanvasTexture(gC), THREE, true)
    };
  }

  // ==========================================================================
  // SECTION 6: LIVING SWARNA LANKA 24K GOLD & PURE TEXT `THE UNTOLD VERSE`
  //            (NO `✦` STAR SYMBOLS! ANTIQUE BRONZE-GOLD PEDIMENT!)
  // ==========================================================================
  function buildSwarnaLankaGoldAndBrandPBR(THREE) {
    var SIZE = 1024;
    var aC = document.createElement('canvas'); aC.width = SIZE; aC.height = SIZE; var actx = aC.getContext('2d');
    var bC = document.createElement('canvas'); bC.width = SIZE; bC.height = SIZE; var bctx = bC.getContext('2d');
    var eC = document.createElement('canvas'); eC.width = SIZE; eC.height = SIZE; var ectx = eC.getContext('2d');

    var goldG = actx.createLinearGradient(0, 0, 0, SIZE);
    goldG.addColorStop(0.00, '#fff7cc'); goldG.addColorStop(0.35, '#fad05c');
    goldG.addColorStop(0.70, '#d99824'); goldG.addColorStop(1.00, '#965d0c');
    actx.fillStyle = goldG; actx.fillRect(0, 0, SIZE, SIZE);
    bctx.fillStyle = '#808080'; bctx.fillRect(0, 0, SIZE, SIZE);

    var emBase = ectx.createLinearGradient(0, 0, 0, SIZE);
    emBase.addColorStop(0.00, '#bf8c28'); emBase.addColorStop(0.55, '#946218'); emBase.addColorStop(1.00, '#633b0c');
    ectx.fillStyle = emBase; ectx.fillRect(0, 0, SIZE, SIZE);

    for (var f = 0; f < 16; f++) {
      var fx = (f / 16) * SIZE, fw = SIZE / 16;
      var fg = actx.createLinearGradient(fx, 0, fx + fw, 0);
      fg.addColorStop(0.0, 'rgba(72, 34, 4, 0.36)'); fg.addColorStop(0.5, 'rgba(255, 250, 215, 0.44)'); fg.addColorStop(1.0, 'rgba(72, 34, 4, 0.36)');
      actx.fillStyle = fg; actx.fillRect(fx, 0, fw, SIZE);
      var bg = bctx.createLinearGradient(fx, 0, fx + fw, 0);
      bg.addColorStop(0.0, '#383838'); bg.addColorStop(0.5, '#e8e8e8'); bg.addColorStop(1.0, '#383838');
      bctx.fillStyle = bg; bctx.fillRect(fx, 0, fw, SIZE);
    }

    var bandYs = [128, 384, 640, 896];
    for (var c = 0; c < bandYs.length; c++) {
      var cy = bandYs[c];
      actx.fillStyle = '#6e3b06'; actx.fillRect(0, cy - 26, SIZE, 52);
      actx.fillStyle = '#ffeb9e'; actx.fillRect(0, cy - 16, SIZE, 32);
      bctx.fillStyle = '#ffffff'; bctx.fillRect(0, cy - 18, SIZE, 36);

      for (var wx = 32; wx < SIZE; wx += 64) {
        ectx.fillStyle = '#fff5bf';
        ectx.beginPath();
        ectx.arc(wx, cy + 44, 11, Math.PI, 0, false);
        ectx.lineTo(wx + 11, cy + 68); ectx.lineTo(wx - 11, cy + 68);
        ectx.closePath(); ectx.fill();
      }
    }

    // PURE CLEAN TEXT `T H E   U N T O L D   V E R S E` (ZERO `✦` STARS!)
    // Burnished Antique Bronze-Gold Pediment -> harmonizes seamlessly with Golden Lanka from 118m away!
    var BW = 2048, BH = 512;
    var pC = document.createElement('canvas'); pC.width = BW; pC.height = BH; var pctx = pC.getContext('2d');
    var peC = document.createElement('canvas'); peC.width = BW; peC.height = BH; var pectx = peC.getContext('2d');

    var entG = pctx.createLinearGradient(0, 0, 0, BH);
    entG.addColorStop(0.0, '#6e4214');
    entG.addColorStop(0.5, '#4c2c0b');
    entG.addColorStop(1.0, '#331c06');
    pctx.fillStyle = entG; pctx.fillRect(0, 0, BW, BH);

    // Warm antique bronze ambient emissive so plaque never looks like a dark black bar at distance!
    pectx.fillStyle = '#361f08'; pectx.fillRect(0, 0, BW, BH);

    pctx.strokeStyle = '#ffd666'; pctx.lineWidth = 22; pctx.strokeRect(20, 20, BW - 40, BH - 40);
    pctx.strokeStyle = '#c4861e'; pctx.lineWidth = 8;  pctx.strokeRect(48, 48, BW - 96, BH - 96);

    var brandText = 'T H E   U N T O L D   V E R S E';
    pctx.font = '900 102px Georgia, serif'; pctx.textAlign = 'center'; pctx.textBaseline = 'middle';
    pctx.fillStyle = '#1c0e02'; pctx.fillText(brandText, BW * 0.5 + 5, BH * 0.5 + 7);
    var tg = pctx.createLinearGradient(0, BH * 0.24, 0, BH * 0.76);
    tg.addColorStop(0.0, '#fffde6'); tg.addColorStop(0.48, '#ffd966'); tg.addColorStop(1.0, '#cf8b18');
    pctx.fillStyle = tg; pctx.fillText(brandText, BW * 0.5, BH * 0.5);

    pectx.font = '900 102px Georgia, serif'; pectx.textAlign = 'center'; pectx.textBaseline = 'middle';
    pectx.fillStyle = '#ffe285'; pectx.fillText(brandText, BW * 0.5, BH * 0.5);

    return {
      goldAlbedo: markSharedTex(new THREE.CanvasTexture(aC), THREE, true, 2, 2),
      goldBump: markSharedTex(new THREE.CanvasTexture(bC), THREE, false, 2, 2),
      goldEmissive: markSharedTex(new THREE.CanvasTexture(eC), THREE, true, 2, 2),
      brandAlbedo: markSharedTex(new THREE.CanvasTexture(pC), THREE, true),
      brandEmissive: markSharedTex(new THREE.CanvasTexture(peC), THREE, true)
    };
  }

  // ==========================================================================
  // SECTION 7: 4x SHARPER `1024x512` VOLUMETRIC TWILIGHT SUNSET CLOUDS!
  // ==========================================================================
  function buildVolumetricSunsetCloudTex(THREE) {
    var W = 1024, H = 512;
    var noise = new FastNoise2D(85101);
    var c = document.createElement('canvas'); c.width = W; c.height = H;
    var ctx = c.getContext('2d'); var img = ctx.createImageData(W, H); var pix = img.data;

    for (var y = 0; y < H; y++) {
      var v = y / H;
      for (var x = 0; x < W; x++) {
        var u = x / W;
        var dx = (u - 0.5) * 2.0;
        var baseDome = Math.max(0.0, 1.0 - dx * dx);

        // Multi-lobe billowing cumulus crowns with crisp high-octave silhouette edges!
        var l1 = Math.exp(-Math.pow((u - 0.50) / 0.22, 2.0)) * 0.45;
        var l2 = Math.exp(-Math.pow((u - 0.29) / 0.16, 2.0)) * 0.30;
        var l3 = Math.exp(-Math.pow((u - 0.72) / 0.17, 2.0)) * 0.32;
        var l4 = Math.exp(-Math.pow((u - 0.16) / 0.11, 2.0)) * 0.16;
        var l5 = Math.exp(-Math.pow((u - 0.85) / 0.11, 2.0)) * 0.16;

        var billow = noise.fbm2(u * 6.5, v * 5.8, 4, 0.54, 2.08) * 0.5 + 0.5;
        var crispDetail = noise.fbm2(u * 16.0 + 3.1, v * 14.0 + 1.7, 3, 0.5, 2.05) * 0.5 + 0.5;

        var topB = 0.68 - (l1 + l2 + l3 + l4 + l5) * (0.72 + 0.48 * billow) - (crispDetail - 0.5) * 0.05;
        var botB = 0.77 + noise.perlin2(u * 7.0, 2.1) * 0.032;

        // Sharper cumulus edge transition -> crisp photorealistic cloud silhouette (NO blurry smudge!)
        var topMask = M.smoothstep(topB - 0.025, topB + 0.045, v);
        var botMask = 1.0 - M.smoothstep(botB - 0.025, botB + 0.045, v);
        var sideMask = M.smoothstep(0.02, 0.14, u) * (1.0 - M.smoothstep(0.86, 0.98, u));
        var alpha = M.clamp(topMask * botMask * sideMask * (0.78 + 0.38 * crispDetail), 0.0, 1.0);

        // Rich twilight lighting across billowing puffs: Deep plum tops -> coral folds -> molten gold underside!
        var sunLit = M.smoothstep(topB + 0.05, botB - 0.01, v);
        var puffShade = (billow * 0.6 + crispDetail * 0.4 - 0.5) * 0.24;
        var lit = M.clamp(sunLit + puffShade, 0.0, 1.0);
        var underRim = M.smoothstep(0.62, 0.98, lit) * (0.75 + 0.25 * baseDome);

        var r = M.lerp(56,  255, Math.pow(lit, 0.82)) + underRim * 14;
        var g = M.lerp(28,  206, Math.pow(lit, 1.12)) + underRim * 18;
        var b = M.lerp(68,  128, Math.pow(lit, 1.38));

        var idx = (y * W + x) * 4;
        pix[idx + 0] = Math.max(0, Math.min(255, Math.round(r)));
        pix[idx + 1] = Math.max(0, Math.min(255, Math.round(g)));
        pix[idx + 2] = Math.max(0, Math.min(255, Math.round(b)));
        pix[idx + 3] = Math.round(alpha * 246);
      }
    }

    ctx.putImageData(img, 0, 0);
    return markSharedTex(new THREE.CanvasTexture(c), THREE, true);
  }

  // ==========================================================================
  // SECTION 8: MICRO-DITHERED `2048x1024` TWILIGHT SKY PANORAMA (ZERO BANDING!)
  // ==========================================================================
  function buildTwilightRamayanaSkyPanorama(THREE) {
    var W = 2048, H = 1024;
    var canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H;
    var ctx = canvas.getContext('2d');

    // Exact Image #3 Color Symphony rendered in smooth floating-point pixel buffer + dithering (0% banding!)
    var stops = [
      { v: 0.00, r:  20, g:  11, b:  36 }, // Deep cosmic twilight plum-indigo zenith
      { v: 0.16, r:  42, g:  19, b:  60 }, // Royal dusk purple
      { v: 0.28, r:  84, g:  33, b:  73 }, // Rich twilight plum-magenta
      { v: 0.37, r: 145, g:  52, b:  72 }, // Dramatic crimson-rose sunset sky
      { v: 0.44, r: 208, g:  94, b:  56 }, // Blazing vermilion-saffron glow
      { v: 0.49, r: 245, g: 166, b:  66 }, // Luminous molten saffron-amber horizon
      { v: 0.51, r: 255, g: 218, b: 120 }, // Horizon solar kiss line
      { v: 0.54, r:  20, g:  43, b:  79 }, // Deep royal-navy ocean reflection hemisphere
      { v: 1.00, r:   7, g:  18, b:  38 }
    ];

    var img = ctx.createImageData(W, H);
    var pix = img.data;
    var dithRng = M.mulberry32(86109);

    for (var y = 0; y < H; y++) {
      var v = y / (H - 1);
      var s0 = stops[0], s1 = stops[stops.length - 1];
      for (var k = 0; k < stops.length - 1; k++) {
        if (v >= stops[k].v && v <= stops[k + 1].v) {
          s0 = stops[k]; s1 = stops[k + 1]; break;
        }
      }
      var frac = (s1.v > s0.v) ? (v - s0.v) / (s1.v - s0.v) : 0.0;
      var sm = frac * frac * (3.0 - 2.0 * frac);
      var br = M.lerp(s0.r, s1.r, sm);
      var bg = M.lerp(s0.g, s1.g, sm);
      var bb = M.lerp(s0.b, s1.b, sm);

      var rowOff = y * W * 4;
      for (var x = 0; x < W; x++) {
        // ±1.8 LSB triangular dither eliminates 100% of 8-bit sky banding rings!
        var dither = (dithRng() + dithRng() - 1.0) * 1.8;
        var idx = rowOff + x * 4;
        pix[idx + 0] = Math.max(0, Math.min(255, Math.round(br + dither)));
        pix[idx + 1] = Math.max(0, Math.min(255, Math.round(bg + dither)));
        pix[idx + 2] = Math.max(0, Math.min(255, Math.round(bb + dither)));
        pix[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);

    // Subtle soft atmospheric horizon glow directly behind Setting Sun (`1024, 496`)
    var haloG = ctx.createRadialGradient(1024, 496, 18, 1024, 496, 310);
    haloG.addColorStop(0.00, 'rgba(255, 224, 148, 0.56)');
    haloG.addColorStop(0.32, 'rgba(245, 148, 72, 0.24)');
    haloG.addColorStop(1.00, 'rgba(180, 68, 66, 0.00)');
    ctx.fillStyle = haloG;
    ctx.beginPath(); ctx.arc(1024, 496, 310, 0, M.TAU); ctx.fill();

    // 480 Crisp Pinpoint Twilight Stars in Upper Purple Vault
    var rng = M.mulberry32(86101);
    for (var s = 0; s < 480; s++) {
      var sx = rng() * W, sy = rng() * 290;
      var fade = M.smoothstep(290, 60, sy);
      ctx.fillStyle = s % 5 === 0 ? '#ffe8b3' : '#f4efff';
      ctx.globalAlpha = (0.24 + rng() * 0.72) * fade;
      ctx.beginPath(); ctx.arc(sx, sy, 0.6 + rng() * 1.35, 0, M.TAU); ctx.fill();
    }
    ctx.globalAlpha = 1.0;

    // Delicate High-Altitude Cirrus Sunset Wisps
    for (var st = 0; st < 28; st++) {
      var sy2 = 275 + rng() * 190, sx2 = rng() * W, sw = 180 + rng() * 340, sh = 4 + rng() * 7;
      var cg = ctx.createLinearGradient(sx2 - sw * 0.5, sy2, sx2 + sw * 0.5, sy2);
      cg.addColorStop(0.0, 'rgba(255, 198, 128, 0.00)');
      cg.addColorStop(0.5, 'rgba(255, 198, 128, 0.14)');
      cg.addColorStop(1.0, 'rgba(255, 198, 128, 0.00)');
      ctx.fillStyle = cg; ctx.fillRect(sx2 - sw * 0.5, sy2, sw, sh);
    }

    var tex = markSharedTex(new THREE.CanvasTexture(canvas), THREE, true);
    tex.mapping = THREE.EquirectangularReflectionMapping;
    return tex;
  }

  function buildCoastalDaylightSkyPanorama(THREE) {
    var W = 2048, H = 1024;
    var c = document.createElement('canvas'); c.width = W; c.height = H; var ctx = c.getContext('2d');
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0.00, '#1f4d87'); g.addColorStop(0.24, '#4c86bf'); g.addColorStop(0.42, '#9ec7e0');
    g.addColorStop(0.50, '#f2e4c4'); g.addColorStop(0.55, '#194d6b'); g.addColorStop(1.00, '#0a2236');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    var tex = markSharedTex(new THREE.CanvasTexture(c), THREE, true);
    tex.mapping = THREE.EquirectangularReflectionMapping;
    return tex;
  }

  // ==========================================================================
  // SECTION 9: MASTER CACHE & 100% ADRENO `Bloom ON`-SAFE MATERIAL SUITE
  // ==========================================================================
  function getSamudraTextures(THREE) {
    if (_texCache) return _texCache;
    _texCache = {
      beachSand: buildPhotorealDryBeachSandPBR(THREE),
      seaRock: buildPhotorealSeaRockPBR(THREE),
      foamLace: buildPhotorealSeaFoamLacePBR(THREE),
      botanical: buildPhotorealCoastalBotanicalPBR(THREE),
      vedicGold: buildSwarnaLankaGoldAndBrandPBR(THREE),
      sunsetCloud: buildVolumetricSunsetCloudTex(THREE),
      twilightSky: buildTwilightRamayanaSkyPanorama(THREE),
      daylightSky: buildCoastalDaylightSkyPanorama(THREE)
    };
    return _texCache;
  }

  function createSharedMaterials(THREE) {
    var t = getSamudraTextures(THREE);

    return {
      textures: t,

      // 1. Matte Granular Dry Coastal Beach Sand (ZERO greasy sky reflection on dry soil!)
      beachSandMat: new THREE.MeshStandardMaterial({
        map: t.beachSand.albedo,
        bumpMap: t.beachSand.bump,
        bumpScale: 0.068,
        roughness: 0.96,
        metalness: 0.0,
        envMapIntensity: 0.14
      }),

      // 2. Wet Volcanic Coastal Basalt & Sea-Spray Surf Rocks
      seaRockMat: new THREE.MeshStandardMaterial({
        map: t.seaRock.albedo,
        bumpMap: t.seaRock.bump,
        bumpScale: 0.088,
        roughnessMap: t.seaRock.roughness,
        roughness: 0.80,
        metalness: 0.04,
        envMapIntensity: 0.52
      }),

      // 3. Foreground Silhouetted Coastal Rock Promontories (Smooth High-Poly Matte Basalt)
      foregroundPromontoryMat: new THREE.MeshStandardMaterial({
        map: t.seaRock.albedo,
        bumpMap: t.seaRock.bump,
        bumpScale: 0.075,
        color: 0x5c4a4c,
        roughness: 0.92,
        metalness: 0.0,
        envMapIntensity: 0.20
      }),

      // 4. Natural Ringed Coconut Palm Trunk Bark (Matte woody finish)
      palmBarkMat: new THREE.MeshStandardMaterial({
        map: t.botanical.palmBarkAlbedo,
        bumpMap: t.botanical.palmBarkBump,
        bumpScale: 0.065,
        roughness: 0.90,
        metalness: 0.0,
        envMapIntensity: 0.24
      }),

      // 5. Lush "Hara-Bhara" Emerald Coconut Palm Fronds (`roughness: 0.76` -> ZERO plastic hotspot!)
      palmFrondMat: new THREE.MeshStandardMaterial({
        map: t.botanical.palmFrond,
        roughness: 0.76,
        metalness: 0.0,
        envMapIntensity: 0.25,
        transparent: false,
        alphaTest: 0.35,
        side: THREE.DoubleSide
      }),

      // 6. Lush "Hara-Bhara" Emerald Coastal Dune Grass
      duneGrassMat: new THREE.MeshStandardMaterial({
        map: t.botanical.duneGrass,
        roughness: 0.78,
        metalness: 0.0,
        envMapIntensity: 0.22,
        transparent: false,
        alphaTest: 0.35,
        side: THREE.DoubleSide
      }),

      // 7. Living Dusk Swarna Lanka 24K Gold + Glowing Palace Windows
      lankaGoldMat: new THREE.MeshStandardMaterial({
        map: t.vedicGold.goldAlbedo,
        bumpMap: t.vedicGold.goldBump,
        bumpScale: 0.044,
        emissiveMap: t.vedicGold.goldEmissive,
        color: 0xffeb9e,
        emissive: new THREE.Color(0xffbe4a),
        emissiveIntensity: 0.84,
        roughness: 0.26,
        metalness: 0.76,
        envMapIntensity: 1.15
      }),

      // 8. Pure Clean Text `THE UNTOLD VERSE` on Antique Bronze-Gold Pediment (NO `✦` stars!)
      brandPlaqueMat: new THREE.MeshStandardMaterial({
        map: t.vedicGold.brandAlbedo,
        emissiveMap: t.vedicGold.brandEmissive,
        emissive: new THREE.Color(0xffd66b),
        emissiveIntensity: 0.58,
        roughness: 0.32,
        metalness: 0.62
      })
    };
  }

  // ==========================================================================
  // REGISTER MODULE ON `window.UNTOLD_STUDIO`
  // ==========================================================================
  var API = {
    FastNoise2D: FastNoise2D,
    getSamudraTextures: getSamudraTextures,
    createSharedMaterials: createSharedMaterials
  };

  STUDIO._SamudraTextures = API;
  STUDIO.registerModule('world_02a_samudra_textures', API, { version: '8.1.0', phase: 3 });
})(window);