/* ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO
 * WORLD #3: SWARNA SUMERU PARVAT & MAHARAJA KESARI GRAND RAJMAHAL
 * FILE 2 OF 5: world_03b_sumeru_terrain.js (v3.0 — Grand Imperial Amphitheater)
 * ----------------------------------------------------------------------------
 * Path: universe/worlds_3d/sumeru/world_03b_sumeru_terrain.js
 * Namespace: STUDIO._SumeruTerrain
 *
 * v3.0 GRAND SCALE UPGRADES:
 *   • Widened Palace Citadel Bedrock Shelf (x = -20.5m .. +20.5m) anchoring the
 *     colossal 38m-wide 3-Story Rajmahal & Twin Octagonal Swarna Burj Towers!
 *   • Hard Mathematical Staircase Valley Clearance (ALL 12 steps 100% clear!)
 *   • Wider Roaring 20m Twin Waterfall V-Cleft Mountain Gorges (x ≈ ±22m)
 *     framing the Grand Rajmahal + curving forward into Side Mountain Rivers!
 *   • Soaring +60m Swarna-Sumeru Mahashikhar Summit & 360° Himalayan Range
 *   • 100% Welded Smooth Granite (toIndexedSmoothGeometry -> 0% low-poly facets!)
 * ============================================================================ */
(function (global) {
  'use strict';

  var STUDIO = global.UNTOLD_STUDIO;
  if (!STUDIO) {
    throw new Error('[world_03b_sumeru_terrain] UNTOLD_STUDIO core not loaded!');
  }

  function clamp01(v) {
    return v < 0 ? 0 : (v > 1 ? 1 : v);
  }

  function smoothstep(edge0, edge1, x) {
    var t = clamp01((x - edge0) / (edge1 - edge0));
    return t * t * (3 - 2 * t);
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function makeSmoothUnitSphere(THREE, detail, utils) {
    var raw = new THREE.IcosahedronGeometry(1.0, detail);
    return utils.toIndexedSmoothGeometry(THREE, raw, 10000);
  }

  /* --------------------------------------------------------------------------
   * 1. NATURAL HIMALAYAN ALTITUDE & SLOPE VERTEX COLORING
   * -------------------------------------------------------------------------- */
  function applySumeruAltitudeColors(THREE, geo, opts) {
    geo.computeVertexNormals();
    var pos = geo.attributes.position;
    var nrm = geo.attributes.normal;
    var count = pos.count;
    var colors = new Float32Array(count * 3);

    var minY = opts.minY !== undefined ? opts.minY : -18;
    var maxY = opts.maxY !== undefined ? opts.maxY : 52;
    var goldBias = opts.goldBias !== undefined ? opts.goldBias : 0.94;
    var mossBias = opts.mossBias !== undefined ? opts.mossBias : 0.48;
    var fbm2D = opts.fbm2D;
    var seed = opts.seed || 701;

    var cBase = [0.46, 0.52, 0.44];
    var cMoss = [0.50, 0.68, 0.40];
    var cMid = [0.84, 0.78, 0.68];
    var cGold = [1.06, 0.92, 0.68];
    var cCrown = [1.15, 1.01, 0.76];

    for (var i = 0; i < count; i++) {
      var x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      var ny = nrm.getY(i), nx = nrm.getX(i);

      var hNorm = clamp01((y - minY) / Math.max(1.0, maxY - minY));
      var patch = fbm2D(x * 0.055 + z * 0.03, y * 0.06, 3, seed);
      var strata = Math.sin(y * 0.42 + patch * 4.0) * 0.05;

      var r, g, b;
      if (hNorm < 0.34) {
        var t0 = smoothstep(0.0, 0.34, hNorm);
        r = lerp(cBase[0], cMid[0], t0); g = lerp(cBase[1], cMid[1], t0); b = lerp(cBase[2], cMid[2], t0);
      } else if (hNorm < 0.72) {
        var t1 = smoothstep(0.34, 0.72, hNorm);
        r = lerp(cMid[0], cGold[0], t1 * goldBias); g = lerp(cMid[1], cGold[1], t1 * goldBias); b = lerp(cMid[2], cGold[2], t1 * goldBias);
      } else {
        var t2 = smoothstep(0.72, 1.0, hNorm);
        r = lerp(cGold[0], cCrown[0], t2 * goldBias); g = lerp(cGold[1], cCrown[1], t2 * goldBias); b = lerp(cGold[2], cCrown[2], t2 * goldBias);
      }

      var shelfMask = smoothstep(0.54, 0.86, ny) * (1.0 - smoothstep(0.45, 0.80, hNorm)) * mossBias;
      var mossNoise = smoothstep(0.30, 0.68, patch);
      var mBlend = clamp01(shelfMask * (0.45 + mossNoise * 0.55));
      r = lerp(r, cMoss[0], mBlend); g = lerp(g, cMoss[1], mBlend); b = lerp(b, cMoss[2], mBlend);

      var sunSide = clamp01(-nx * 0.42 + ny * 0.50) * hNorm * 0.12 * goldBias;

      colors[i * 3] = Math.max(0.24, Math.min(1.18, r + strata + sunSide));
      colors[i * 3 + 1] = Math.max(0.24, Math.min(1.10, g + strata * 0.85 + sunSide * 0.82));
      colors[i * 3 + 2] = Math.max(0.22, Math.min(0.92, b + strata * 0.55 + sunSide * 0.44));
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return geo;
  }

  /* --------------------------------------------------------------------------
   * 2. ORGANIC MULTI-RIDGED HIMALAYAN MASSIF GENERATOR (ZERO Pointy Cones!)
   * -------------------------------------------------------------------------- */
  function buildAlpinePeakGeometry(THREE, cfg, utils) {
    var detail = cfg.detail || 4;
    var geo = makeSmoothUnitSphere(THREE, detail, utils);
    var pos = geo.attributes.position;

    var rx = cfg.radiusX || 26, rz = cfg.radiusZ || 22, height = cfg.height || 50;
    var baseDrop = cfg.baseDrop || 28, seed = cfg.seed || 1001;
    var ridgeCount = cfg.ridgeCount || 5, ridgeSharp = cfg.ridgeSharp || 0.38;
    var crestSpan = cfg.crestSpan || 0.28;
    var asymX = cfg.asymmetryX || 0.14, asymZ = cfg.asymmetryZ || -0.08;

    for (var i = 0; i < pos.count; i++) {
      var ux = pos.getX(i), uy = pos.getY(i), uz = pos.getZ(i);
      var horizR = Math.sqrt(ux * ux + uz * uz);
      var ang = Math.atan2(uz, ux);

      if (uy >= -0.08) {
        var hFrac = clamp01((uy + 0.08) / 1.08);
        var profile = Math.pow(hFrac, 1.10) * (1.0 - 0.10 * Math.pow(hFrac, 4.0));
        var radialTaper = Math.pow(1.0 - hFrac * (0.84 - crestSpan * 0.35), 0.72);

        var areteWave = Math.abs(Math.cos(ang * ridgeCount * 0.5 + seed * 0.19 + hFrac * 1.1));
        var arete = Math.pow(areteWave, 1.45) * ridgeSharp * (1.0 - hFrac * 0.35);

        var nRidged = utils.ridgedFbm2D(ux * 2.5 + seed * 0.11, uz * 2.5 - uy * 1.8, 4, seed);
        var nBroad = utils.fbm2D(ux * 1.4 - seed * 0.07, uz * 1.4 + uy * 1.0, 3, seed + 43);
        var crag = Math.tanh((nRidged - 0.48) * 2.1) * 0.22;
        var bench = Math.sin(hFrac * 16.0 + nBroad * 4.2) * 0.032 * (1.0 - hFrac * 0.45);
        var ridgeElong = 1.0 + Math.cos(ang * 2.0 + seed * 0.3) * crestSpan * hFrac;

        var radScale = (radialTaper * ridgeElong + arete * 0.32 + crag * 0.22 + bench) * (0.86 + nBroad * 0.28);
        var dirX = ux / Math.max(0.001, horizR);
        var dirZ = uz / Math.max(0.001, horizR);

        var px = dirX * horizR * rx * radScale + hFrac * hFrac * rx * asymX;
        var pz = dirZ * horizR * rz * radScale + hFrac * hFrac * rz * asymZ;
        var shoulderWave = Math.sin(ux * 3.1 + seed) * 0.08 * hFrac * (1.0 - hFrac * 0.3);
        var py = -baseDrop * 0.32 + (profile + shoulderWave) * height * (0.88 + nRidged * 0.20) + crag * height * 0.08;
        pos.setXYZ(i, px, py, pz);
      } else {
        var dFrac = clamp01((-uy - 0.08) / 0.92);
        var nBase = utils.fbm2D(ux * 2.0, uz * 2.0, 3, seed + 91);
        var skirtSpread = 1.06 + dFrac * 0.34 + (nBase - 0.5) * 0.22;
        pos.setXYZ(i, ux * rx * skirtSpread, -baseDrop * (0.32 + dFrac * 0.85), uz * rz * skirtSpread);
      }
    }

    utils.recomputeBoxProjectedUVs(THREE, geo, cfg.uvScale || 0.13);
    applySumeruAltitudeColors(THREE, geo, {
      minY: -baseDrop * 0.9, maxY: height * 0.95,
      goldBias: cfg.goldBias !== undefined ? cfg.goldBias : 0.96,
      mossBias: cfg.mossBias !== undefined ? cfg.mossBias : 0.45,
      fbm2D: utils.fbm2D, seed: seed + 19
    });
    return geo;
  }

  /* --------------------------------------------------------------------------
   * 3. SILKY-SMOOTH WELDED TANH-ERODED BOULDER & CRAG GENERATOR
   * -------------------------------------------------------------------------- */
  function buildErodedBoulderGeometry(THREE, cfg, utils) {
    var detail = cfg.detail !== undefined ? cfg.detail : 4;
    var geo = makeSmoothUnitSphere(THREE, detail, utils);
    var pos = geo.attributes.position;

    var sx = cfg.scaleX || 2.0, sy = cfg.scaleY || 1.4, sz = cfg.scaleZ || 1.8;
    var seed = cfg.seed || 2001, flatTop = cfg.flatTop || 0.0;

    for (var i = 0; i < pos.count; i++) {
      var ux = pos.getX(i), uy = pos.getY(i), uz = pos.getZ(i);
      var n1 = utils.fbm2D(ux * 1.9 + uy * 1.1, uz * 1.9 - uy * 0.8, 4, seed);
      var n2 = utils.ridgedFbm2D(ux * 3.1 - uz * 1.4, uy * 2.6 + ux * 0.9, 3, seed + 59);
      var erode = Math.tanh((n1 - 0.5) * 2.2) * 0.22 + Math.tanh((n2 - 0.52) * 1.9) * 0.12;
      var strata = Math.sin(uy * 7.2 + n1 * 3.0) * 0.032;

      var rMul = 1.0 + erode + strata;
      var px = ux * sx * rMul, py = uy * sy * rMul, pz = uz * sz * rMul;

      if (flatTop > 0.01 && py > sy * (1.0 - flatTop)) {
        var cap = sy * (1.0 - flatTop);
        py = cap + (py - cap) * 0.25;
      }
      if (uy < -0.25) {
        var rootSpread = 1.0 + (-uy - 0.25) * 0.24;
        px *= rootSpread; pz *= rootSpread;
      }
      pos.setXYZ(i, px, py, pz);
    }

    utils.recomputeBoxProjectedUVs(THREE, geo, cfg.uvScale || 0.36);
    if (cfg.vertexColored) {
      applySumeruAltitudeColors(THREE, geo, {
        minY: -sy * 1.1, maxY: sy * 1.1,
        goldBias: cfg.goldBias !== undefined ? cfg.goldBias : 0.86,
        mossBias: cfg.mossBias !== undefined ? cfg.mossBias : 0.58,
        fbm2D: utils.fbm2D, seed: seed + 113
      });
    }
    return geo;
  }

  /* --------------------------------------------------------------------------
   * 4. IMPERIAL CITADEL CLIFF PEDESTAL, WIDE PALACE BEDROCK & SIDE RIVERBEDS
   * -------------------------------------------------------------------------- */
  function buildCitadelPromontoryAndRiverbeds(THREE, mats, utils, geos) {
    var group = new THREE.Group();
    group.name = 'Sumeru_Imperial_Citadel_Bedrock';

    /* --- A. SHEER FOREGROUND CLIFF PEDESTAL (Cradles Courtyard + Both Side Streams!) --- */
    var pedGeo = new THREE.CylinderGeometry(16.8, 25.5, 26.0, 64, 24, false);
    var pPos = pedGeo.attributes.position;
    for (var i = 0; i < pPos.count; i++) {
      var x = pPos.getX(i), y = pPos.getY(i), z = pPos.getZ(i);
      var wx = x;
      var wz = z - 3.2;
      var distStage = Math.sqrt(wx * wx + wz * wz);
      var ang = Math.atan2(z, x);

      if (y > 12.4) {
        // Level under courtyard at -0.32m; carves smooth sunken river trough along |x| = 8.2..15.5m!
        var riverLane = smoothstep(6.8, 8.8, Math.abs(wx)) * (1.0 - smoothstep(14.5, 16.5, Math.abs(wx)));
        var topWorldY = -0.30 - riverLane * 1.06;
        if (Math.abs(wx) > 14.2 && wz < 4.5) topWorldY = Math.max(topWorldY, -0.15);
        if (distStage < 6.9) topWorldY = -0.34;
        pPos.setXYZ(i, x, topWorldY + 13.0, z);
      } else {
        var depthFrac = clamp01((13.0 - y) / 26.0);
        var crag = utils.ridgedFbm2D(Math.cos(ang) * 2.8 + depthFrac * 1.4, Math.sin(ang) * 2.8 + y * 0.14, 4, 3101);
        var shelf = Math.sin(y * 0.62 + crag * 3.4) * 0.62;
        var flare = 1.0 + Math.tanh((crag - 0.44) * 2.2) * 0.22 * (0.20 + depthFrac * 0.90);
        pPos.setXYZ(i, x * flare + Math.cos(ang) * shelf * depthFrac, y, z * flare + Math.sin(ang) * shelf * depthFrac);
      }
    }
    utils.recomputeBoxProjectedUVs(THREE, pedGeo, 0.16);
    applySumeruAltitudeColors(THREE, pedGeo, {
      minY: -13.0, maxY: 13.0, goldBias: 0.88, mossBias: 0.56, fbm2D: utils.fbm2D, seed: 3119
    });
    geos.push(pedGeo);

    var pedMesh = new THREE.Mesh(pedGeo, mats.sumeruRockMat);
    pedMesh.position.set(0, -13.0, -3.2);
    pedMesh.castShadow = true;
    pedMesh.receiveShadow = true;
    group.add(pedMesh);

    /* --- B. WIDENED IMPERIAL PALACE BEDROCK PLATEAU (Supports full 38m-wide Rajmahal!) ---
     *    Strictly honors Staircase Clearance so ALL 12 steps remain 100% unobstructed! */
    var palGeo = new THREE.CylinderGeometry(20.8, 29.0, 28.0, 72, 22, false);
    var bPos = palGeo.attributes.position;
    for (var j = 0; j < bPos.count; j++) {
      var bx = bPos.getX(j);
      var by = bPos.getY(j);
      // Elliptical bedrock footprint: wide in X (±20.8m for Swarna Burj towers!), compact in Z (behind stairs!)
      var bz = bPos.getZ(j) * 0.50;
      var worldY = by - 11.88;
      var worldZ = bz - 24.4;

      if (by > 13.4) {
        worldY = 2.12; // Strictly beneath y=+2.40m Palace terrace plinth
      } else {
        var bang = Math.atan2(bz, bx);
        var dF = clamp01((14.0 - by) / 28.0);
        var bCrag = utils.ridgedFbm2D(Math.cos(bang) * 2.6, Math.sin(bang) * 2.6 + by * 0.12, 4, 3203);
        var bFlare = 1.0 + Math.tanh((bCrag - 0.45) * 2.0) * 0.22 * (0.25 + dF * 0.85);
        bx *= bFlare;
        bz *= bFlare;
        worldZ = bz - 24.4;
      }

      // HARD STAIRCASE & LOWER FRONT RIVER CLEARANCE!
      if (worldZ > -15.4 && Math.abs(bx) < 5.8) {
        var stairProgress = clamp01((-6.0 - worldZ) / 8.64);
        var maxAllowedY = stairProgress * 2.40 - 0.54;
        if (worldY > maxAllowedY) worldY = maxAllowedY;
      }

      bPos.setXYZ(j, bx, worldY + 11.88, bz);
    }
    utils.recomputeBoxProjectedUVs(THREE, palGeo, 0.14);
    applySumeruAltitudeColors(THREE, palGeo, {
      minY: -14.0, maxY: 14.0, goldBias: 0.94, mossBias: 0.48, fbm2D: utils.fbm2D, seed: 3229
    });
    geos.push(palGeo);

    var palMesh = new THREE.Mesh(palGeo, mats.sumeruRockMat);
    palMesh.position.set(0, -11.88, -24.4);
    palMesh.castShadow = true;
    palMesh.receiveShadow = true;
    group.add(palMesh);

    /* --- C. WET-ROCK RIVER EMBANKMENTS & MOSSY GARDEN TERRACES --- */
    [-1, 1].forEach(function (side) {
      var bankRocks = [
        // Outer canyon wall cradling the curved flowing mountain river!
        { x: side * 19.6, y: -0.75, z: -11.2, sx: 3.4, sy: 2.2, sz: 5.2, ry: side * 0.25, seed: 3501 + side * 10 },
        { x: side * 15.6, y: -0.95, z: -4.4,  sx: 3.0, sy: 1.9, sz: 4.6, ry: side * -0.18, seed: 3521 + side * 10 },
        { x: side * 14.2, y: -1.18, z: 2.0,   sx: 3.1, sy: 1.8, sz: 4.0, ry: side * 0.22, seed: 3541 + side * 10 },
        // Inner wet riverbank rim along courtyard & stair base
        { x: side * 7.6,  y: -1.15, z: -8.6,  sx: 2.1, sy: 1.25, sz: 3.6, ry: side * -0.1, seed: 3561 + side * 10 },
        { x: side * 7.4,  y: -1.18, z: -2.2,  sx: 1.8, sy: 1.15, sz: 3.4, ry: side * 0.12, seed: 3581 + side * 10 }
      ];

      bankRocks.forEach(function (br) {
        var rGeo = buildErodedBoulderGeometry(THREE, {
          detail: 4, scaleX: br.sx, scaleY: br.sy, scaleZ: br.sz,
          flatTop: 0.20, seed: br.seed, uvScale: 0.34, vertexColored: false
        }, utils);
        geos.push(rGeo);
        var rm = new THREE.Mesh(rGeo, mats.wetRiverRockMat);
        rm.position.set(br.x, br.y, br.z);
        rm.rotation.y = br.ry;
        rm.castShadow = true;
        rm.receiveShadow = true;
        group.add(rm);
      });
    });

    // Lush Mossy Alpine Riverbank Garden Knolls flanking the flowing turquoise streams!
    var mossBanks = [
      { x: -16.8, y: -0.32, z: -2.6, sx: 3.6, sy: 1.32, sz: 4.8, ry: 0.28, seed: 3401 },
      { x: 17.0,  y: -0.30, z: -2.4, sx: 3.7, sy: 1.35, sz: 4.8, ry: -0.28, seed: 3413 },
      { x: -15.4, y: -0.52, z: 3.6,  sx: 3.3, sy: 1.22, sz: 3.6, ry: 0.38, seed: 3433 },
      { x: 15.6,  y: -0.50, z: 3.8,  sx: 3.4, sy: 1.24, sz: 3.6, ry: -0.36, seed: 3449 },
      { x: -20.2, y: 0.85,  z: -16.5, sx: 3.8, sy: 1.45, sz: 4.2, ry: 0.42, seed: 3461 },
      { x: 20.6,  y: 0.88,  z: -16.8, sx: 3.9, sy: 1.48, sz: 4.4, ry: -0.38, seed: 3469 }
    ];
    mossBanks.forEach(function (sp) {
      var mGeo = buildErodedBoulderGeometry(THREE, {
        detail: 4, scaleX: sp.sx, scaleY: sp.sy, scaleZ: sp.sz,
        flatTop: 0.36, seed: sp.seed, uvScale: 0.34, vertexColored: false
      }, utils);
      geos.push(mGeo);
      var mMesh = new THREE.Mesh(mGeo, mats.alpineMossMat);
      mMesh.position.set(sp.x, sp.y, sp.z);
      mMesh.rotation.y = sp.ry;
      mMesh.castShadow = true;
      mMesh.receiveShadow = true;
      group.add(mMesh);
    });

    return group;
  }

  /* --------------------------------------------------------------------------
   * 5. WIDER ROARING 20m WATERFALL MOUNTAIN GORGES (Framing the 38m Rajmahal!)
   * -------------------------------------------------------------------------- */
  function buildTwinWaterfallCliffs(THREE, mats, utils, geos) {
    var group = new THREE.Group();
    group.name = 'Sumeru_Waterfall_Gorge_Cliffs';

    // Left Craggy Himalayan Waterfall Massif (x = -33m -> cleanly frames left Swarna Burj!)
    var leftMainGeo = buildAlpinePeakGeometry(THREE, {
      detail: 4, radiusX: 18.5, radiusZ: 16.5, height: 40.0, baseDrop: 24.0,
      ridgeCount: 5, ridgeSharp: 0.40, crestSpan: 0.34, asymmetryX: -0.18, asymmetryZ: -0.06,
      seed: 4101, uvScale: 0.14, goldBias: 0.92, mossBias: 0.56
    }, utils);
    geos.push(leftMainGeo);
    var leftMain = new THREE.Mesh(leftMainGeo, mats.sumeruRockMat);
    leftMain.position.set(-33.0, -2.5, -26.5);
    leftMain.rotation.y = 0.50;
    leftMain.castShadow = true;
    leftMain.receiveShadow = true;
    group.add(leftMain);

    // Right Craggy Himalayan Waterfall Massif (x = +34m -> asymmetric taller counterweight!)
    var rightMainGeo = buildAlpinePeakGeometry(THREE, {
      detail: 4, radiusX: 19.5, radiusZ: 17.0, height: 42.5, baseDrop: 24.0,
      ridgeCount: 6, ridgeSharp: 0.42, crestSpan: 0.36, asymmetryX: 0.16, asymmetryZ: -0.08,
      seed: 4207, uvScale: 0.14, goldBias: 0.94, mossBias: 0.54
    }, utils);
    geos.push(rightMainGeo);
    var rightMain = new THREE.Mesh(rightMainGeo, mats.sumeruRockMat);
    rightMain.position.set(34.0, -2.2, -27.0);
    rightMain.rotation.y = -0.48;
    rightMain.castShadow = true;
    rightMain.receiveShadow = true;
    group.add(rightMain);

    // Natural Carved Mossy V-Cleft Waterfall Gorge Rocks (x ≈ ±22.4m — ZERO flat shelves!)
    var gorgeCheeks = [
      // Left Waterfall V-Cleft (Spout at -22.2, 18.6, -20.8)
      { x: -26.2, y: 14.0, z: -20.4, sx: 5.4, sy: 11.4, sz: 5.0, ry: 0.42, seed: 4301 },
      { x: -19.6, y: 12.6, z: -22.4, sx: 3.6, sy: 9.8,  sz: 4.0, ry: -0.22, seed: 4319 },
      { x: -22.6, y: 9.2,  z: -23.0, sx: 5.2, sy: 10.6, sz: 3.8, ry: 0.14, seed: 4331 },
      { x: -24.4, y: 18.8, z: -20.2, sx: 2.6, sy: 2.9,  sz: 2.4, ry: 0.6,  seed: 4349 },
      { x: -20.0, y: 18.2, z: -21.0, sx: 2.3, sy: 2.5,  sz: 2.2, ry: -0.4, seed: 4363 },

      // Right Waterfall V-Cleft (Spout at +22.8, 19.4, -21.2)
      { x: 27.0,  y: 14.6, z: -20.8, sx: 5.6, sy: 12.0, sz: 5.2, ry: -0.40, seed: 4409 },
      { x: 20.2,  y: 13.0, z: -22.8, sx: 3.7, sy: 10.2, sz: 4.2, ry: 0.25,  seed: 4423 },
      { x: 23.2,  y: 9.6,  z: -23.4, sx: 5.4, sy: 11.0, sz: 4.0, ry: -0.18, seed: 4441 },
      { x: 25.0,  y: 19.6, z: -20.6, sx: 2.7, sy: 3.1,  sz: 2.5, ry: -0.55, seed: 4457 },
      { x: 20.6,  y: 19.0, z: -21.4, sx: 2.4, sy: 2.6,  sz: 2.2, ry: 0.35,  seed: 4481 }
    ];

    gorgeCheeks.forEach(function (gc, idx) {
      var g = buildErodedBoulderGeometry(THREE, {
        detail: 4, scaleX: gc.sx, scaleY: gc.sy, scaleZ: gc.sz,
        flatTop: 0.0, seed: gc.seed, uvScale: 0.19,
        vertexColored: true, goldBias: 0.88, mossBias: 0.56
      }, utils);
      geos.push(g);
      var m = new THREE.Mesh(g, idx % 5 >= 3 ? mats.mossyBoulderMat : mats.sumeruRockMat);
      m.position.set(gc.x, gc.y, gc.z);
      m.rotation.y = gc.ry;
      m.castShadow = true;
      m.receiveShadow = true;
      group.add(m);
    });

    return group;
  }

  /* --------------------------------------------------------------------------
   * 6. COLOSSAL +60m SWARNA-SUMERU MAHASHIKHAR SUMMIT & 360° HIMALAYAN RANGE
   * -------------------------------------------------------------------------- */
  function buildHeroSummitAndRange(THREE, mats, utils, geos) {
    var group = new THREE.Group();
    group.name = 'Sumeru_Hero_Summit_And_Range';

    // A. HERO MAIN SWARNA-SUMERU MAHASHIKHAR SUMMIT (Towers dramatically behind 3-Story Rajmahal!)
    var heroGeo = buildAlpinePeakGeometry(THREE, {
      detail: 5, radiusX: 44.0, radiusZ: 34.0, height: 64.0, baseDrop: 30.0,
      ridgeCount: 6, ridgeSharp: 0.42, crestSpan: 0.30, asymmetryX: 0.08, asymmetryZ: -0.10,
      seed: 5101, uvScale: 0.12, goldBias: 1.06, mossBias: 0.36
    }, utils);
    geos.push(heroGeo);

    var heroSummit = new THREE.Mesh(heroGeo, mats.sumeruSummitGoldMat);
    heroSummit.position.set(2.5, -3.5, -78.0);
    heroSummit.rotation.y = 0.24;
    heroSummit.receiveShadow = true;
    group.add(heroSummit);

    // B. Twin Hero Flanking Golden Himalayan Shoulder Massifs
    var shoulderPeaks = [
      { x: -40.0, y: -5.0, z: -66.0, rx: 29.0, rz: 24.0, h: 46.0, seed: 5209, ry: 0.85 },
      { x: 43.0,  y: -4.5, z: -68.0, rx: 30.0, rz: 24.0, h: 48.5, seed: 5237, ry: -0.72 }
    ];
    shoulderPeaks.forEach(function (sp) {
      var sGeo = buildAlpinePeakGeometry(THREE, {
        detail: 4, radiusX: sp.rx, radiusZ: sp.rz, height: sp.h, baseDrop: 28.0,
        ridgeCount: 5, ridgeSharp: 0.38, crestSpan: 0.36, seed: sp.seed,
        uvScale: 0.12, goldBias: 0.98, mossBias: 0.42
      }, utils);
      geos.push(sGeo);
      var m = new THREE.Mesh(sGeo, mats.sumeruSummitGoldMat);
      m.position.set(sp.x, sp.y, sp.z);
      m.rotation.y = sp.ry;
      m.receiveShadow = true;
      group.add(m);
    });

    // C. 360° Surrounding Distant Himalayan Massifs
    var ringPeaks = [
      { x: -84, y: -11, z: -92, rx: 46, rz: 36, h: 52, seed: 6011, ry: 0.45 },
      { x: 88,  y: -11, z: -90, rx: 48, rz: 38, h: 56, seed: 6029, ry: -0.58 },
      { x: -102, y: -12, z: -26, rx: 42, rz: 40, h: 44, seed: 6047, ry: 1.25 },
      { x: 104, y: -12, z: -24, rx: 44, rz: 40, h: 46, seed: 6067, ry: -1.12 },
      { x: -92, y: -14, z: 42,  rx: 42, rz: 36, h: 40, seed: 6089, ry: 2.15 },
      { x: 94,  y: -14, z: 44,  rx: 42, rz: 36, h: 42, seed: 6101, ry: -2.05 },
      { x: -46, y: -15, z: 110, rx: 44, rz: 34, h: 42, seed: 6121, ry: 2.80 },
      { x: 6,   y: -16, z: 132, rx: 50, rz: 38, h: 48, seed: 6143, ry: 3.10 },
      { x: 54,  y: -15, z: 108, rx: 44, rz: 34, h: 44, seed: 6163, ry: -2.72 },
      { x: -20, y: -8,  z: -134, rx: 60, rz: 42, h: 70, seed: 6197, ry: 0.90 }
    ];

    ringPeaks.forEach(function (rp, idx) {
      var rGeo = buildAlpinePeakGeometry(THREE, {
        detail: 4, radiusX: rp.rx, radiusZ: rp.rz, height: rp.h, baseDrop: 26.0,
        ridgeCount: 5 + (idx % 2), ridgeSharp: 0.36, crestSpan: 0.42,
        seed: rp.seed, uvScale: 0.11, goldBias: 0.88, mossBias: 0.46
      }, utils);
      geos.push(rGeo);
      var m = new THREE.Mesh(rGeo, idx % 3 === 0 ? mats.sumeruSummitGoldMat : mats.sumeruRockMat);
      m.position.set(rp.x, rp.y, rp.z);
      m.rotation.y = rp.ry;
      m.receiveShadow = true;
      group.add(m);
    });

    // D. Deep Sunlit Himalayan Valley Floor (below y = -22m)
    var valGeo = new THREE.PlaneGeometry(380, 380, 56, 56);
    valGeo.rotateX(-Math.PI * 0.5);
    var vPos = valGeo.attributes.position;
    for (var k = 0; k < vPos.count; k++) {
      var vx = vPos.getX(k), vz = vPos.getZ(k);
      var dist = Math.sqrt(vx * vx + vz * vz);
      var hills = utils.fbm2D(vx * 0.014, vz * 0.014, 4, 6501) * 14.0;
      var ridges = utils.ridgedFbm2D(vx * 0.022, vz * 0.022, 3, 6529) * 8.0;
      var rimRise = smoothstep(58.0, 170.0, dist) * 14.0;
      vPos.setY(k, -29.0 + hills + ridges * 0.45 + rimRise);
    }
    utils.recomputeBoxProjectedUVs(THREE, valGeo, 0.06);
    applySumeruAltitudeColors(THREE, valGeo, {
      minY: -30, maxY: 6, goldBias: 0.55, mossBias: 0.78, fbm2D: utils.fbm2D, seed: 6571
    });
    geos.push(valGeo);

    var valMesh = new THREE.Mesh(valGeo, mats.sumeruRockMat);
    valMesh.receiveShadow = true;
    group.add(valMesh);

    return group;
  }

  /* --------------------------------------------------------------------------
   * 7. SMOOTH WELDED (detail=5) FOREGROUND MOSSY & WET RIVERBANK BOULDERS
   * -------------------------------------------------------------------------- */
  function buildForegroundBoulders(THREE, mats, utils, geos) {
    var group = new THREE.Group();
    group.name = 'Sumeru_Foreground_Boulders';

    var heroRocks = [
      // Smooth detail=5 Foreground framing stones (bordering courtyard & side streams!)
      { x: -7.5,  y: -0.52, z: 3.4,   sx: 1.55, sy: 0.92, sz: 1.35, ry: 0.6,  det: 5, wet: true,  seed: 7101 },
      { x: 7.7,   y: -0.50, z: 3.2,   sx: 1.60, sy: 0.96, sz: 1.40, ry: -0.7, det: 5, wet: true,  seed: 7121 },
      { x: -7.5,  y: -0.45, z: -2.6,  sx: 1.45, sy: 0.95, sz: 1.40, ry: 1.1,  det: 5, wet: true,  seed: 7151 },
      { x: 7.7,   y: -0.42, z: -2.4,  sx: 1.50, sy: 0.98, sz: 1.45, ry: -0.9, det: 5, wet: true,  seed: 7177 },

      // Outer riverbank mossy boulders cradling the turquoise side streams!
      { x: -14.2, y: -0.35, z: 2.8,   sx: 2.25, sy: 1.38, sz: 2.00, ry: 0.4,  det: 4, wet: false, seed: 7207 },
      { x: 14.4,  y: -0.32, z: 3.0,   sx: 2.30, sy: 1.42, sz: 2.05, ry: -0.5, det: 4, wet: false, seed: 7219 },
      { x: -15.6, y: -0.22, z: -3.6,  sx: 2.50, sy: 1.58, sz: 2.15, ry: 0.9,  det: 4, wet: false, seed: 7243 },
      { x: 15.8,  y: -0.20, z: -3.4,  sx: 2.55, sy: 1.62, sz: 2.20, ry: -1.1, det: 4, wet: false, seed: 7253 },

      // Wet river stepping stones creating sparkling whitewater rapids!
      { x: -11.4, y: -0.78, z: -6.2,  sx: 1.05, sy: 0.56, sz: 0.90, ry: 0.3,  det: 4, wet: true,  seed: 7283 },
      { x: 11.7,  y: -0.76, z: -5.8,  sx: 1.10, sy: 0.58, sz: 0.92, ry: -0.4, det: 4, wet: true,  seed: 7297 },
      { x: -11.0, y: -0.74, z: 0.8,   sx: 0.92, sy: 0.52, sz: 0.82, ry: 0.8,  det: 4, wet: true,  seed: 7309 },
      { x: 11.2,  y: -0.72, z: 1.0,   sx: 0.95, sy: 0.54, sz: 0.85, ry: -0.7, det: 4, wet: true,  seed: 7315 },

      // Plunge-pool rim boulders below the wide 20m waterfalls
      { x: -21.8, y: -0.10, z: -14.8, sx: 2.75, sy: 1.85, sz: 2.40, ry: 0.7,  det: 4, wet: true,  seed: 7333 },
      { x: 22.4,  y: -0.08, z: -15.0, sx: 2.80, sy: 1.90, sz: 2.45, ry: -0.6, det: 4, wet: true,  seed: 7369 },

      // Flanking boulders anchoring the outer Palace Swarna Burj Bastions into cliffs
      { x: -20.8, y: 1.90,  z: -21.4, sx: 2.85, sy: 2.15, sz: 2.50, ry: 0.5,  det: 4, wet: false, seed: 7393 },
      { x: 21.2,  y: 1.95,  z: -21.6, sx: 2.90, sy: 2.20, sz: 2.55, ry: -0.5, det: 4, wet: false, seed: 7411 }
    ];

    heroRocks.forEach(function (rk) {
      var g = buildErodedBoulderGeometry(THREE, {
        detail: rk.det, scaleX: rk.sx, scaleY: rk.sy, scaleZ: rk.sz,
        flatTop: 0.10, seed: rk.seed, uvScale: 0.44, vertexColored: false
      }, utils);
      geos.push(g);
      var m = new THREE.Mesh(g, rk.wet ? mats.wetRiverRockMat : mats.mossyBoulderMat);
      m.position.set(rk.x, rk.y, rk.z);
      m.rotation.y = rk.ry;
      m.castShadow = true;
      m.receiveShadow = true;
      group.add(m);
    });

    return group;
  }

  /* --------------------------------------------------------------------------
   * 8. MASTER TERRAIN BUILDER + v3.0 GRAND IMPERIAL SPATIAL ANCHORS
   * -------------------------------------------------------------------------- */
  function build(THREE, texKit) {
    var root = new THREE.Group();
    root.name = 'Sumeru_Terrain_System_V30';
    var geos = [];
    var mats = texKit.mats;
    var utils = texKit.utils;

    root.add(buildCitadelPromontoryAndRiverbeds(THREE, mats, utils, geos));
    root.add(buildTwinWaterfallCliffs(THREE, mats, utils, geos));
    root.add(buildHeroSummitAndRange(THREE, mats, utils, geos));
    root.add(buildForegroundBoulders(THREE, mats, utils, geos));

    // Exact shared v3.0 Grand Imperial spatial anchors for 03c & 03d!
    var anchors = {
      stageTopY: 0.0,
      stageRadius: 6.34,
      palaceDeckY: 2.40,
      palaceCenterZ: -22.2,
      heroSummitPos: { x: 2.5, y: 60.5, z: -78.0 },

      // Wider Roaring 20m Waterfalls flanking our 38m-wide 3-Story Rajmahal!
      waterfalls: {
        leftUpper: {
          top: { x: -22.2, y: 18.6, z: -20.8 },
          bottom: { x: -18.8, y: -0.58, z: -15.4 },
          widthTop: 2.65,
          widthBottom: 4.10
        },
        rightUpper: {
          top: { x: 22.8, y: 19.4, z: -21.2 },
          bottom: { x: 19.2, y: -0.58, z: -15.6 },
          widthTop: 2.75,
          widthBottom: 4.25
        },
        leftOverflow: {
          top: { x: -10.8, y: -0.76, z: 5.6 },
          bottom: { x: -13.4, y: -20.5, z: 9.0 },
          widthTop: 2.5,
          widthBottom: 3.7
        },
        rightOverflow: {
          top: { x: 11.0, y: -0.76, z: 5.6 },
          bottom: { x: 13.6, y: -20.5, z: 9.0 },
          widthTop: 2.6,
          widthBottom: 3.8
        }
      },

      // Wider Shila-Kund Waterfall Plunge Basins
      pools: {
        leftPool: { x: -17.4, y: -0.58, z: -13.4, rx: 5.4, rz: 4.8 },
        rightPool: { x: 17.8, y: -0.58, z: -13.6, rx: 5.5, rz: 4.9 }
      },

      // Sweeping Forward-Flowing Side Mountain Rivers curving cleanly past BOTH sides of Courtyard!
      streamPaths: {
        leftStream: [
          { x: -17.4, y: -0.59, z: -13.6, w: 5.8 },
          { x: -14.8, y: -0.62, z: -10.2, w: 5.2 },
          { x: -11.8, y: -0.66, z: -5.8,  w: 4.6 },
          { x: -10.2, y: -0.70, z: -1.0,  w: 4.3 },
          { x: -10.4, y: -0.74, z: 2.6,   w: 4.1 },
          { x: -10.8, y: -0.78, z: 5.8,   w: 3.4 }
        ],
        rightStream: [
          { x: 17.8,  y: -0.59, z: -13.8, w: 5.9 },
          { x: 15.2,  y: -0.62, z: -10.2, w: 5.3 },
          { x: 12.1,  y: -0.66, z: -5.6,  w: 4.7 },
          { x: 10.5,  y: -0.70, z: -0.8,  w: 4.4 },
          { x: 10.6,  y: -0.74, z: 2.8,   w: 4.2 },
          { x: 11.0,  y: -0.78, z: 5.8,   w: 3.5 }
        ]
      },

      // Curated Lush Himalayan Groves (strictly clear of 38m Rajmahal & Side Rivers!)
      treeSpots: [
        // Foreground riverside flowering Golden Champa & lush Deodar groves
        { x: -15.8, y: -0.22, z: -2.4,  type: 'champa', scale: 1.24, seed: 8101 },
        { x: 16.0,  y: -0.20, z: -2.2,  type: 'champa', scale: 1.28, seed: 8117 },
        { x: -15.2, y: -0.40, z: 3.8,   type: 'deodar', scale: 1.22, seed: 8131 },
        { x: 15.4,  y: -0.38, z: 4.0,   type: 'deodar', scale: 1.25, seed: 8147 },

        // Mid-gorge groves framing the wide Shila-Kund river bends
        { x: -18.8, y: -0.05, z: -8.6,  type: 'champa', scale: 1.18, seed: 8161 },
        { x: 19.2,  y: -0.04, z: -8.8,  type: 'champa', scale: 1.20, seed: 8179 },
        { x: -23.4, y: 0.72,  z: -11.6, type: 'deodar', scale: 1.48, seed: 8191 },
        { x: 24.0,  y: 0.78,  z: -11.8, type: 'deodar', scale: 1.52, seed: 8209 },

        // High cliffside & palace-amphitheater framing Deodar & Champa guardians
        { x: -20.6, y: 2.10,  z: -16.8, type: 'champa', scale: 1.22, seed: 8221 },
        { x: 21.0,  y: 2.12,  z: -17.0, type: 'champa', scale: 1.24, seed: 8237 },
        { x: -24.5, y: 3.40,  z: -25.4, type: 'deodar', scale: 1.56, seed: 8263 },
        { x: 25.0,  y: 3.45,  z: -25.6, type: 'deodar', scale: 1.60, seed: 8273 },
        { x: -28.6, y: 9.80,  z: -23.8, type: 'deodar', scale: 1.42, seed: 8291 },
        { x: 29.4,  y: 10.20, z: -24.0, type: 'deodar', scale: 1.45, seed: 8311 }
      ]
    };

    function dispose() {
      for (var i = 0; i < geos.length; i++) {
        if (geos[i] && typeof geos[i].dispose === 'function') geos[i].dispose();
      }
      geos.length = 0;
    }

    return {
      group: root,
      anchors: anchors,
      dispose: dispose
    };
  }

  /* --------------------------------------------------------------------------
   * 9. REGISTER SUBMODULE (Acode HTTP + MT Manager Auto-Loader Compatible!)
   * -------------------------------------------------------------------------- */
  var api = {
    version: '3.0.0',
    build: build
  };

  STUDIO._SumeruTerrain = api;

  if (typeof STUDIO.registerModule === 'function') {
    STUDIO.registerModule('world_03b_sumeru_terrain', api);
  } else if (STUDIO.events && typeof STUDIO.events.emit === 'function') {
    STUDIO.events.emit('module:registered', { id: 'world_03b_sumeru_terrain', module: api });
  }
})(window);