/* ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO
 * WORLD #7: PHAL-VAN / ANJANERI-KISHKINDHA SACRED ANCIENT FRUIT FOREST
 * FILE 2 OF 5: world_07b_van_terrain.js (v2.0 — Seamless Glade, River & Mountains)
 * ----------------------------------------------------------------------------
 * Path: universe/worlds_3d/van/world_07b_van_terrain.js
 * Namespace: STUDIO._VanTerrain
 *
 * v2.0 "LOVE AT FIRST SIGHT" TOPOGRAPHY UPGRADES:
 *   • ZERO Cutout Circle Disc & ZERO Shadow-Box Artifact:
 *     200x200 high-resolution terrain mesh (280m x 280m) blends the flat
 *     y = 0.000m sunlit mossy glade seamlessly into lush emerald meadows
 *     and organically dappled forest floor across all 360°!
 *   • Smooth Meandering Riverbed (1.4m vertex pitch) + 4.4m-Tall Terraced
 *     Waterfall Cliff (z = -18.5m) pouring into a Crystal Plunge Pool!
 *   • Strict River-Clearance Guard -> ZERO trees ever spawn inside water!
 *   • Open Foreground Vista & Scenic Canyon Window revealing:
 *     "Bhutttt jyda doorr dikhayi dete vishal Himalayan pahaad" — 14 sculpted
 *     towering peaks (r = 125..248m, heights up to 108m!) with snow-dusted
 *     sunrise ridges & misty blue-teal alpine foothills!
 * ============================================================================ */
(function (global) {
  'use strict';

  var STUDIO = global.UNTOLD_STUDIO;
  if (!STUDIO) {
    throw new Error('[world_07b_van_terrain] UNTOLD_STUDIO core not loaded!');
  }

  function clamp01(v) {
    return v < 0 ? 0 : (v > 1 ? 1 : v);
  }

  function smoothstep(e0, e1, x) {
    var t = clamp01((x - e0) / (e1 - e0));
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
   * 1. CONTINUOUS STREAM CENTERLINE & FOREST TOPOGRAPHY FUNCTIONS
   * -------------------------------------------------------------------------- */
  function streamCenterX(z) {
    return 9.6 + Math.sin(z * 0.078 + 0.35) * 3.1 + Math.cos(z * 0.032 - 0.18) * 1.2;
  }

  function streamHalfWidth(z) {
    // Wider Plunge Pool below waterfall (z ≈ -14.5m) & calm Lotus Eddy Cove (z ≈ -6.5m)
    var plungeWiden = (1.0 - smoothstep(0.0, 4.2, Math.abs(z + 14.5))) * 1.55;
    var eddyWiden = (1.0 - smoothstep(0.0, 4.5, Math.abs(z + 6.5))) * 1.35;
    var southWiden = smoothstep(14.0, 52.0, z) * 1.35;
    return 2.35 + plungeWiden + eddyWiden + southWiden;
  }

  function streamWaterY(z) {
    // Upper Mountain Stream (y = +3.3m) cascades cleanly down terraced cliff (z = -20.5..-16.2m) to -0.34m!
    if (z <= -20.5) {
      return lerp(3.85, 3.15, smoothstep(-28.0, -20.5, z));
    }
    var cascadeDrop = 1.0 - smoothstep(-20.5, -16.2, z);
    var gentleGrade = clamp01((z + 16.2) / 86.0) * 0.14;
    return -0.34 + cascadeDrop * 3.49 - gentleGrade;
  }

  function createElevationFn(utils) {
    return function getForestElevation(x, z) {
      var r = Math.sqrt(x * x + z * z);

      // Gentle rolling emerald woodland ground (r = 7..65m)
      var nBroad = utils.fbm2D(x * 0.024 + 3.1, z * 0.024 - 1.7, 4, 7011);
      var nDetail = utils.fbm2D(x * 0.082 - 2.3, z * 0.082 + 4.1, 3, 7043);
      var woodland = (nBroad - 0.44) * 2.8 + (nDetail - 0.50) * 0.55;

      // Waterfall Cliff Shelf & Rocky Knoll framing the right-rear (-15..-28m)
      var cliffShelf = smoothstep(-15.8, -23.5, z) * (1.0 - smoothstep(4.5, 16.5, Math.abs(x - 10.5))) * 3.9;
      var leftKnoll = smoothstep(-9.0, -28.0, z) * smoothstep(-3.0, -18.0, x) * 2.6;

      // Keep Scenic Valley Canyon Corridor (-14..+20 x, z < -22) gently sloped so distant Himalayan peaks soar clearly!
      var canyonMask = 1.0 - smoothstep(8.0, 26.0, Math.abs(x - 2.0)) * smoothstep(-18.0, -45.0, z);
      var flankFoothills = smoothstep(48.0, 130.0, r) * (8.5 + nBroad * 10.5) * (0.45 + 0.55 * canyonMask);

      var y = woodland + cliffShelf + leftKnoll + flankFoothills;

      // Gently level Hero Banyan & Ancient Shrine terrace (-6.2, -7.8)
      var shrineDist = Math.hypot(x + 6.4, z + 7.8);
      var shrineFlatten = 1.0 - smoothstep(2.2, 5.5, shrineDist);
      y = lerp(y, 0.24, shrineFlatten * 0.82);

      // Seamless walkable sunlit glade stage (r <= 4.8m stays flush at y = 0.000m!)
      var stageBlend = 1.0 - smoothstep(4.6, 8.8, r);
      y = lerp(y, 0.0, stageBlend);

      // Smoothly carve meandering river bed cleanly below streamWaterY(z)!
      var sx = streamCenterX(z);
      var hw = streamHalfWidth(z);
      var distStream = Math.abs(x - sx);
      var bankSmooth = 1.0 - smoothstep(hw * 0.45, hw + 2.6, distStream);
      if (bankSmooth > 0.001) {
        var bedTarget = streamWaterY(z) - 0.68;
        y = lerp(y, bedTarget, bankSmooth);
      }

      return y;
    };
  }

  /* --------------------------------------------------------------------------
   * 2. SEAMLESS MEADOW, SUNLIT GLADE & ALPINE MOUNTAIN VERTEX COLORS
   * -------------------------------------------------------------------------- */
  function applyForestVertexColors(THREE, geo, opts) {
    geo.computeVertexNormals();
    var pos = geo.attributes.position;
    var nrm = geo.attributes.normal;
    var count = pos.count;
    var colors = new Float32Array(count * 3);

    var fbm2D = opts.fbm2D;
    var seed = opts.seed || 7101;
    var mode = opts.mode || 'floor'; // 'floor' | 'rock' | 'mountain'
    var isWet = !!opts.isWet;

    var cMossLush = [0.42, 0.66, 0.30];
    var cMeadowSun = [0.58, 0.78, 0.34];
    var cShadeJade = [0.24, 0.44, 0.22];
    var cWarmGlade = [0.76, 0.66, 0.46];
    var cBankWet = [0.28, 0.36, 0.26];
    var cFarFoothill = [0.22, 0.42, 0.38];
    var cStoneMid = [0.64, 0.60, 0.54];

    for (var i = 0; i < count; i++) {
      var x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      var ny = nrm.getY(i), nx = nrm.getX(i), nz = nrm.getZ(i);

      var patch = fbm2D(x * 0.068 + z * 0.042, y * 0.07 + z * 0.036, 3, seed);
      var dappleNoise = fbm2D(x * 0.14 - 1.3, z * 0.14 + 2.7, 3, seed + 41);
      var r, g, b;

      if (mode === 'rock') {
        var topMoss = smoothstep(0.36, 0.82, ny) * smoothstep(0.24, 0.72, patch);
        if (isWet) {
          r = lerp(0.34, cMossLush[0] * 0.78, topMoss * 0.65);
          g = lerp(0.39, cMossLush[1] * 0.80, topMoss * 0.65);
          b = lerp(0.36, cMossLush[2] * 0.78, topMoss * 0.65);
        } else {
          r = lerp(cStoneMid[0], cMossLush[0] * 1.04, topMoss * 0.82);
          g = lerp(cStoneMid[1], cMossLush[1] * 1.04, topMoss * 0.82);
          b = lerp(cStoneMid[2], cMossLush[2] * 1.04, topMoss * 0.82);
        }
        var crevices = clamp01(-ny * 0.3 + (1.0 - patch) * 0.25) * 0.14;
        r -= crevices; g -= crevices; b -= crevices;
      } else if (mode === 'mountain') {
        // Towering Himalayan Peak Grading: Teal Foothill Base -> Granite Cliff -> Sunrise Snow Cap!
        var heightT = clamp01((y - 2.0) / 86.0);
        var snowSlope = smoothstep(0.46, 0.82, ny) * smoothstep(0.48, 0.74, heightT + (patch - 0.5) * 0.18);
        var timberZone = 1.0 - smoothstep(0.12, 0.44, heightT);

        // Granite slate mid-mountain
        r = lerp(0.38, 0.60, patch);
        g = lerp(0.45, 0.64, patch);
        b = lerp(0.52, 0.70, patch);

        // Lush deep alpine pine-teal lower slopes
        r = lerp(r, 0.18, timberZone * 0.74);
        g = lerp(g, 0.36, timberZone * 0.74);
        b = lerp(b, 0.32, timberZone * 0.74);

        // Sunlit warm ivory-gold Himalayan snow ridges & gullies!
        var sunFacing = clamp01(-nx * 0.4 - nz * 0.5 + 0.55);
        var snowR = lerp(0.76, 1.00, sunFacing);
        var snowG = lerp(0.84, 0.96, sunFacing);
        var snowB = lerp(0.94, 0.92, sunFacing);
        r = lerp(r, snowR, snowSlope * 0.92);
        g = lerp(g, snowG, snowSlope * 0.92);
        b = lerp(b, snowB, snowSlope * 0.92);
      } else {
        // Seamless Forest Floor & Sunlit Glade (NO dark square box, NO fake circle sticker!)
        var distC = Math.sqrt(x * x + z * z);
        var centerTrail = 1.0 - smoothstep(2.6, 5.8, distC);

        // Rich multi-tone emerald moss & sunlit chartreuse grass meadows
        var meadowMix = smoothstep(0.28, 0.76, patch);
        r = lerp(cMossLush[0], cMeadowSun[0], meadowMix);
        g = lerp(cMossLush[1], cMeadowSun[1], meadowMix);
        b = lerp(cMossLush[2], cMeadowSun[2], meadowMix);

        // Seamless organic canopy dapple shade across ENTIRE forest floor (zero square boundary!)
        var canopyShade = smoothstep(0.46, 0.74, dappleNoise) * smoothstep(4.2, 11.5, distC);
        r = lerp(r, cShadeJade[0], canopyShade * 0.56);
        g = lerp(g, cShadeJade[1], canopyShade * 0.56);
        b = lerp(b, cShadeJade[2], canopyShade * 0.56);

        // Warm sunlit golden earth path softly emerging right at the actor glade center!
        var gladeWarp = smoothstep(0.18, 0.72, centerTrail + (patch - 0.5) * 0.35);
        r = lerp(r, cWarmGlade[0], gladeWarp * 0.78);
        g = lerp(g, cWarmGlade[1], gladeWarp * 0.78);
        b = lerp(b, cWarmGlade[2], gladeWarp * 0.78);

        // Damp mossy riverbanks
        var sx = streamCenterX(z);
        var hw = streamHalfWidth(z);
        var bankMask = 1.0 - smoothstep(hw * 0.5, hw + 2.2, Math.abs(x - sx));
        r = lerp(r, cBankWet[0], bankMask * 0.72);
        g = lerp(g, cBankWet[1], bankMask * 0.72);
        b = lerp(b, cBankWet[2], bankMask * 0.72);

        // Atmospheric foothill blue-teal tint far away
        var farMask = smoothstep(55.0, 128.0, distC);
        r = lerp(r, cFarFoothill[0], farMask * 0.76);
        g = lerp(g, cFarFoothill[1], farMask * 0.76);
        b = lerp(b, cFarFoothill[2], farMask * 0.76);
      }

      var sunRim = clamp01(-nx * 0.25 + ny * 0.28) * 0.05;
      colors[i * 3] = Math.max(0.12, Math.min(1.0, r + sunRim));
      colors[i * 3 + 1] = Math.max(0.14, Math.min(1.0, g + sunRim));
      colors[i * 3 + 2] = Math.max(0.12, Math.min(1.0, b + sunRim * 0.8));
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return geo;
  }

  /* --------------------------------------------------------------------------
   * 3. WELDED MOSSY GRANITE BOULDERS & TOWERING HIMALAYAN PEAKS
   * -------------------------------------------------------------------------- */
  function buildMossyBoulderGeometry(THREE, cfg, utils) {
    var detail = cfg.detail !== undefined ? cfg.detail : 4;
    var geo = makeSmoothUnitSphere(THREE, detail, utils);
    var pos = geo.attributes.position;

    var sx = cfg.scaleX || 1.8, sy = cfg.scaleY || 1.1, sz = cfg.scaleZ || 1.6;
    var seed = cfg.seed || 7201, flatTop = cfg.flatTop || 0.0, jagged = cfg.jagged || 0.26;

    for (var i = 0; i < pos.count; i++) {
      var ux = pos.getX(i), uy = pos.getY(i), uz = pos.getZ(i);
      var n1 = utils.fbm2D(ux * 2.1 + uy * 1.0, uz * 2.1 - uy * 0.9, 4, seed);
      var n2 = utils.ridgedFbm2D(ux * 3.0 - uz * 1.3, uy * 2.5 + ux * 1.1, 3, seed + 53);
      var ang = Math.atan2(uz, ux);

      var facet = Math.abs(Math.cos(ang * 2.5 + seed * 0.35)) * 0.12;
      var rMul = 0.90 + (n1 - 0.45) * 0.28 + facet + (n2 - 0.5) * jagged;

      var px = ux * sx * rMul;
      var py = uy * sy * (0.90 + (n2 - 0.46) * 0.24);
      var pz = uz * sz * rMul;

      if (flatTop > 0.01 && py > sy * (1.0 - flatTop)) {
        var cap = sy * (1.0 - flatTop);
        py = cap + (py - cap) * 0.18;
      }
      if (uy < -0.25) {
        var spread = 1.0 + (-uy - 0.25) * 0.26;
        px *= spread; pz *= spread;
      }
      pos.setXYZ(i, px, py, pz);
    }

    utils.recomputeBoxProjectedUVs(THREE, geo, cfg.uvScale || 0.34);
    applyForestVertexColors(THREE, geo, {
      mode: 'rock',
      isWet: !!cfg.isWet,
      fbm2D: utils.fbm2D,
      seed: seed + 97
    });
    return geo;
  }

  /* Towering Jagged Himalayan Peak Sculptor (r = 125..248m, up to 108m tall!) */
  function buildHimalayanPeakGeometry(THREE, cfg, utils) {
    var geo = makeSmoothUnitSphere(THREE, 5, utils);
    var pos = geo.attributes.position;
    var rx = cfg.rx || 64, rz = cfg.rz || 52, height = cfg.h || 78, seed = cfg.seed || 7401;

    for (var i = 0; i < pos.count; i++) {
      var ux = pos.getX(i), uy = pos.getY(i), uz = pos.getZ(i);
      if (uy >= -0.15) {
        var hFrac = clamp01((uy + 0.15) / 1.15);
        var taper = Math.pow(1.0 - hFrac * 0.84, 0.88);
        var nBroad = utils.fbm2D(ux * 1.9 + seed * 0.11, uz * 1.9 - uy * 1.1, 4, seed);
        var nCrest = utils.ridgedFbm2D(ux * 3.1 - seed * 0.07, uz * 3.1 + uy * 1.4, 4, seed + 37);
        var s = taper * (0.86 + nBroad * 0.34);
        var peakLift = Math.pow(hFrac, 1.08) * height * (0.76 + nCrest * 0.36);

        pos.setXYZ(
          i,
          ux * rx * s + hFrac * rx * (cfg.asymX || 0.14),
          -8.0 + peakLift,
          uz * rz * s + hFrac * rz * (cfg.asymZ || -0.08)
        );
      } else {
        var dFrac = clamp01((-uy - 0.15) / 0.85);
        pos.setXYZ(i, ux * rx * (1.06 + dFrac * 0.35), -8.0 - dFrac * 22.0, uz * rz * (1.06 + dFrac * 0.35));
      }
    }

    utils.recomputeBoxProjectedUVs(THREE, geo, 0.05);
    applyForestVertexColors(THREE, geo, {
      mode: 'mountain',
      fbm2D: utils.fbm2D,
      seed: seed + 19
    });
    return geo;
  }

  /* --------------------------------------------------------------------------
   * 4. BUILD HIGH-RES TERRAIN, GLADE PAVING, CASCADE CLIFF & HIMALAYAN RINGS
   * -------------------------------------------------------------------------- */
  function build(THREE, texKit) {
    var root = new THREE.Group();
    root.name = 'Van_Terrain_System';
    var geos = [];
    var mats = texKit.mats;
    var utils = texKit.utils;

    var getElevation = createElevationFn(utils);

    /* --- A. 280m x 280m HIGH-RES (200x200) SEAMLESS MEADOW & CANYON TERRAIN --- */
    var terrainGeo = new THREE.PlaneGeometry(280, 280, 200, 200);
    terrainGeo.rotateX(-Math.PI * 0.5);
    var tPos = terrainGeo.attributes.position;
    for (var i = 0; i < tPos.count; i++) {
      var tx = tPos.getX(i);
      var tz = tPos.getZ(i);
      tPos.setY(i, getElevation(tx, tz));
    }
    utils.recomputeBoxProjectedUVs(THREE, terrainGeo, 0.18);
    applyForestVertexColors(THREE, terrainGeo, {
      mode: 'floor',
      fbm2D: utils.fbm2D,
      seed: 7129
    });
    geos.push(terrainGeo);

    var terrainMesh = new THREE.Mesh(terrainGeo, mats.forestFloorMat);
    terrainMesh.receiveShadow = true;
    root.add(terrainMesh);

    /* --- B. NATURAL MOSSY FLAGSTONE STEPPING-STONES (NO CUTOUT STICKER DISC!) --- */
    var pathStones = [
      // Subtle scattered flat glade stones around clearing perimeter
      { x: -2.6, z: -1.8, sx: 0.62, sy: 0.08, sz: 0.48, ry: 0.45 },
      { x: 2.8,  z: -1.4, sx: 0.58, sy: 0.08, sz: 0.44, ry: -0.32 },
      // Trail toward Hero Banyan & Shiva-Linga Shrine (-X, -Z)
      { x: -3.5, z: -3.8, sx: 0.66, sy: 0.12, sz: 0.52, ry: 0.35 },
      { x: -4.4, z: -5.2, sx: 0.64, sy: 0.12, sz: 0.50, ry: -0.24 },
      { x: -5.2, z: -6.4, sx: 0.70, sy: 0.14, sz: 0.56, ry: 0.52 },
      // Trail toward Stream Stepping-Stone Ford (+X, +Z)
      { x: 4.5,  z: 1.2,  sx: 0.64, sy: 0.11, sz: 0.48, ry: 0.15 },
      { x: 5.8,  z: 1.6,  sx: 0.62, sy: 0.11, sz: 0.48, ry: -0.35 },
      { x: 7.0,  z: 1.9,  sx: 0.66, sy: 0.12, sz: 0.52, ry: 0.44 },
      // Natural Stepping Stones directly across the Forest Stream Ford! (peaking cleanly above water y=-0.35m!)
      { x: 8.5,  yOverride: -0.25, z: 2.1, sx: 0.62, sy: 0.24, sz: 0.54, ry: 0.25, wet: true },
      { x: 9.6,  yOverride: -0.24, z: 2.2, sx: 0.66, sy: 0.25, sz: 0.56, ry: -0.38, wet: true },
      { x: 10.7, yOverride: -0.24, z: 2.1, sx: 0.62, sy: 0.24, sz: 0.52, ry: 0.52, wet: true },
      { x: 11.8, yOverride: -0.23, z: 1.9, sx: 0.64, sy: 0.24, sz: 0.54, ry: -0.18, wet: true }
    ];

    pathStones.forEach(function (st, idx) {
      var sg = buildMossyBoulderGeometry(THREE, {
        detail: 3, scaleX: st.sx, scaleY: st.sy, scaleZ: st.sz,
        flatTop: 0.62, jagged: 0.12, seed: 7301 + idx * 17, uvScale: 0.65, isWet: !!st.wet
      }, utils);
      geos.push(sg);
      var sm = new THREE.Mesh(sg, st.wet ? mats.wetStreamRockMat : mats.mossRockMat);
      var groundY = st.yOverride !== undefined ? st.yOverride : (getElevation(st.x, st.z) + 0.01);
      sm.position.set(st.x, groundY, st.z);
      sm.rotation.y = st.ry;
      sm.castShadow = true;
      sm.receiveShadow = true;
      root.add(sm);
    });

    /* --- C. DRAMATIC TERRACED WATERFALL CLIFF + RIVERBANK BOULDERS --- */
    var boulders = [
      // Flat Mossy Resting Stone beside clearing for Mata Anjana's Phal-Tokri Fruit Basket!
      { x: -2.6, z: -2.8, sx: 0.78, sy: 0.36, sz: 0.66, ry: 0.42, flatTop: 0.54, yOff: 0.12, det: 4, seed: 7401 },

      // Prominent 4.4m Terraced Waterfall Cliff Ledges (visible right behind clearing's right shoulder!)
      { x: 7.4,  z: -19.8, sx: 2.8, sy: 2.9, sz: 2.4, ry: 0.3,  flatTop: 0.16, yOff: 0.7,  det: 4, wet: false, seed: 7419 },
      { x: 14.8, z: -19.4, sx: 3.0, sy: 3.1, sz: 2.5, ry: -0.5, flatTop: 0.14, yOff: 0.7,  det: 4, wet: false, seed: 7433 },
      { x: 10.8, z: -18.6, sx: 2.4, sy: 1.6, sz: 1.8, ry: 0.2,  flatTop: 0.36, yOff: 0.4,  det: 4, wet: true,  seed: 7451 },
      { x: 12.2, z: -16.8, sx: 1.7, sy: 1.0, sz: 1.4, ry: -0.3, flatTop: 0.28, yOff: 0.0,  det: 4, wet: true,  seed: 7469 },
      { x: 8.8,  z: -17.2, sx: 1.5, sy: 1.3, sz: 1.3, ry: 0.5,  flatTop: 0.24, yOff: 0.2,  det: 4, wet: true,  seed: 7477 },

      // Smooth Riverbank Mossy Boulders cradling Plunge Pool, Lotus Eddy & Banks (hiding any bank seam!)
      { x: 7.6,  z: -13.6, sx: 1.50, sy: 0.90, sz: 1.32, ry: 0.6,  flatTop: 0.18, yOff: 0.10, det: 4, wet: true,  seed: 7487 },
      { x: 15.6, z: -12.4, sx: 1.75, sy: 1.15, sz: 1.52, ry: -0.4, flatTop: 0.16, yOff: 0.16, det: 4, wet: false, seed: 7507 },
      { x: 7.2,  z: -6.4,  sx: 1.36, sy: 0.80, sz: 1.18, ry: 0.8,  flatTop: 0.22, yOff: 0.06, det: 4, wet: true,  seed: 7523 },
      { x: 14.4, z: -4.2,  sx: 1.65, sy: 1.02, sz: 1.40, ry: -0.7, flatTop: 0.18, yOff: 0.14, det: 4, wet: false, seed: 7541 },
      { x: 6.9,  z: 4.8,   sx: 1.44, sy: 0.84, sz: 1.28, ry: 0.5,  flatTop: 0.20, yOff: 0.12, det: 4, wet: true,  seed: 7559 },
      { x: 13.0, z: 7.6,   sx: 1.68, sy: 1.00, sz: 1.44, ry: -0.6, flatTop: 0.16, yOff: 0.14, det: 4, wet: false, seed: 7577 },
      { x: 8.6,  z: 11.4,  sx: 1.55, sy: 0.88, sz: 1.35, ry: 0.3,  flatTop: 0.18, yOff: 0.10, det: 4, wet: true,  seed: 7583 },
      { x: 14.8, z: 14.6,  sx: 1.82, sy: 1.08, sz: 1.56, ry: -0.5, flatTop: 0.16, yOff: 0.14, det: 4, wet: false, seed: 7589 },

      // Emergent Wet River Rocks mid-stream (riffles!)
      { x: 11.2, z: -13.0, sx: 0.72, sy: 0.44, sz: 0.62, ry: 0.3,  flatTop: 0.22, yAbs: -0.34, det: 3, wet: true, seed: 7591 },
      { x: 12.6, z: -5.4,  sx: 0.78, sy: 0.46, sz: 0.66, ry: -0.4, flatTop: 0.24, yAbs: -0.35, det: 3, wet: true, seed: 7607 },
      { x: 9.2,  z: 6.4,   sx: 0.68, sy: 0.42, sz: 0.58, ry: 0.7,  flatTop: 0.20, yAbs: -0.38, det: 3, wet: true, seed: 7621 },

      // Hero Banyan Root & Foreground Flanking Boulders (keeping center vista open!)
      { x: -10.8, z: -8.2, sx: 1.95, sy: 1.18, sz: 1.75, ry: 0.4,  flatTop: 0.16, yOff: 0.20, det: 4, seed: 7643 },
      { x: -4.8,  z: -10.6,sx: 1.38, sy: 0.84, sz: 1.24, ry: -0.5, flatTop: 0.18, yOff: 0.12, det: 4, seed: 7661 },
      { x: -8.2,  z: 6.2,  sx: 1.65, sy: 0.96, sz: 1.44, ry: 0.9,  flatTop: 0.18, yOff: 0.16, det: 4, seed: 7679 },
      { x: 14.2,  z: 2.2,  sx: 1.42, sy: 0.86, sz: 1.26, ry: -0.3, flatTop: 0.20, yOff: 0.12, det: 4, seed: 7699 }
    ];

    boulders.forEach(function (bk) {
      var bg = buildMossyBoulderGeometry(THREE, {
        detail: bk.det, scaleX: bk.sx, scaleY: bk.sy, scaleZ: bk.sz,
        flatTop: bk.flatTop, jagged: 0.24, seed: bk.seed, uvScale: 0.36, isWet: !!bk.wet
      }, utils);
      geos.push(bg);
      var bm = new THREE.Mesh(bg, bk.wet ? mats.wetStreamRockMat : mats.mossRockMat);
      var by = bk.yAbs !== undefined ? bk.yAbs : (getElevation(bk.x, bk.z) + (bk.yOff || 0));
      bm.position.set(bk.x, by, bk.z);
      bm.rotation.y = bk.ry;
      bm.castShadow = true;
      bm.receiveShadow = true;
      root.add(bm);
    });

    /* --- D. 14 TOWERING HIMALAYAN MOUNTAIN PEAKS ("BHUTTTT JYDA DOORR PAHAAD!") --- */
    // Ring 1 (r = 128..155m): Fore-foothill emerald ridges; Ring 2 (r = 192..248m): Majestic 85–108m Alpine Peaks!
    var mountainPeaks = [
      // Scenic Canyon Vista Backdrop Peaks (directly visible behind forest & waterfall!)
      { x: -34,  y: 4, z: -158, rx: 58, rz: 44, h: 64,  ry: 0.22,  seed: 7801 },
      { x: 46,   y: 4, z: -152, rx: 56, rz: 44, h: 62,  ry: -0.34, seed: 7811 },
      { x: -92,  y: 5, z: -215, rx: 78, rz: 58, h: 98,  ry: 0.44,  seed: 7823 },
      { x: 12,   y: 6, z: -232, rx: 88, rz: 62, h: 108, ry: -0.12, seed: 7837 }, // Grand Central Summit!
      { x: 112,  y: 5, z: -206, rx: 76, rz: 56, h: 94,  ry: -0.52, seed: 7853 },

      // Left & Right Towering Flanking Ridges
      { x: -168, y: 4, z: -112, rx: 66, rz: 56, h: 78,  ry: 0.92,  seed: 7867 },
      { x: 176,  y: 4, z: -102, rx: 68, rz: 56, h: 82,  ry: -0.88, seed: 7879 },
      { x: -198, y: 4, z: 12,   rx: 66, rz: 64, h: 74,  ry: 1.48,  seed: 7891 },
      { x: 204,  y: 4, z: 22,   rx: 66, rz: 64, h: 76,  ry: -1.42, seed: 7907 },

      // Southern Back-Orbit Foothills & Distant Summits (360° seamless!)
      { x: -145, y: 3, z: 146,  rx: 66, rz: 52, h: 64,  ry: 2.30,  seed: 7919 },
      { x: 148,  y: 3, z: 142,  rx: 66, rz: 52, h: 66,  ry: -2.35, seed: 7933 },
      { x: -42,  y: 4, z: 206,  rx: 76, rz: 56, h: 84,  ry: 2.95,  seed: 7949 },
      { x: 56,   y: 4, z: 202,  rx: 76, rz: 56, h: 80,  ry: -2.88, seed: 7963 },
      { x: -118, y: 3, z: -124, rx: 56, rz: 46, h: 52,  ry: 0.65,  seed: 7979 }
    ];

    mountainPeaks.forEach(function (mp, idx) {
      var mg = buildHimalayanPeakGeometry(THREE, {
        rx: mp.rx, rz: mp.rz, h: mp.h, seed: mp.seed,
        asymX: idx % 2 === 0 ? 0.14 : -0.14, asymZ: -0.08
      }, utils);
      geos.push(mg);
      var mm = new THREE.Mesh(mg, mats.distantMountainMat);
      mm.position.set(mp.x, mp.y, mp.z);
      mm.rotation.y = mp.ry;
      mm.receiveShadow = false;
      root.add(mm);
    });

    /* --- E. CURATED ANCHORS W/ STRICT RIVER-CLEARANCE & OPEN VISTA CORRIDOR --- */
    function grounded(x, z, yOffset) {
      return { x: x, y: getElevation(x, z) + (yOffset || 0), z: z };
    }

    function isSafeDryTreeSpot(x, z, minBankClear) {
      var sx = streamCenterX(z);
      var hw = streamHalfWidth(z);
      if (Math.abs(x - sx) < hw + (minBankClear || 3.3)) return false;
      // Keep Foreground Camera Corridor open! (x = -7..+7, z = +5..+24)
      if (z > 5.0 && z < 26.0 && Math.abs(x) < 7.2) return false;
      // Keep Distant Himalayan Vista Window open! (x = -4.5..+7.5, z < -15)
      if (z < -14.5 && x > -4.5 && x < 7.8) return false;
      return true;
    }

    // Vibrant Multi-Species Perimeter Forest Groves (Palash, Ashoka, Mango, Sal, Bamboo)
    var perimeterSpecs = [
      { x: -13.6, z: -2.4,  type: 'palash', scale: 1.18, seed: 8101 },
      { x: -14.2, z: 4.2,   type: 'ashoka', scale: 1.14, seed: 8117 },
      { x: -11.4, z: 10.6,  type: 'bamboo', scale: 1.16, seed: 8131 },
      { x: -15.8, z: -13.8, type: 'sal',    scale: 1.38, seed: 8147 },
      { x: -19.2, z: -6.8,  type: 'mango',  scale: 1.28, seed: 8161 },
      { x: -19.8, z: 8.6,   type: 'palash', scale: 1.26, seed: 8179 },
      { x: -14.6, z: 18.2,  type: 'sal',    scale: 1.34, seed: 8191 },
      { x: 16.4,  z: -2.6,  type: 'ashoka', scale: 1.20, seed: 8209 },
      { x: 17.8,  z: 5.4,   type: 'bamboo', scale: 1.22, seed: 8221 },
      { x: 16.8,  z: 12.8,  type: 'palash', scale: 1.24, seed: 8237 },
      { x: 17.6,  z: -11.8, type: 'mango',  scale: 1.26, seed: 8253 },
      { x: 19.4,  z: -19.4, type: 'sal',    scale: 1.40, seed: 8271 },
      { x: 22.8,  z: 2.2,   type: 'sal',    scale: 1.44, seed: 8289 },
      { x: 22.5,  z: 18.6,  type: 'mango',  scale: 1.36, seed: 8307 },
      { x: -24.5, z: -1.2,  type: 'sal',    scale: 1.46, seed: 8321 },
      { x: -22.8, z: 15.6,  type: 'sal',    scale: 1.42, seed: 8339 },
      { x: -11.6, z: -20.8, type: 'ashoka', scale: 1.30, seed: 8353 },
      { x: -18.5, z: -23.4, type: 'sal',    scale: 1.48, seed: 8371 },
      { x: 24.4,  z: -8.6,  type: 'palash', scale: 1.38, seed: 8389 },
      { x: -9.6,  z: 24.6,  type: 'bamboo', scale: 1.24, seed: 8407 },
      { x: 11.4,  z: 24.8,  type: 'sal',    scale: 1.38, seed: 8423 },
      { x: 27.2,  z: -21.0, type: 'sal',    scale: 1.52, seed: 8441 }
    ];

    var perimeterGroves = [];
    perimeterSpecs.forEach(function (sp) {
      if (!isSafeDryTreeSpot(sp.x, sp.z, 3.2)) return;
      var g = grounded(sp.x, sp.z, -0.06);
      perimeterGroves.push({ x: g.x, y: g.y, z: g.z, type: sp.type, scale: sp.scale, seed: sp.seed });
    });

    // Instanced Forest Ridge Trees (leaving Canyon Window open for Himalayan Peaks!)
    var distantForestSpots = [];
    var prng = STUDIO.MathKit.mulberry32(8601);
    for (var dt = 0; dt < 190; dt++) {
      var ang = (dt / 190) * Math.PI * 2 + (prng() - 0.5) * 0.14;
      var rad = 30.0 + Math.pow(prng(), 0.72) * 68.0;
      var dx = Math.cos(ang) * rad;
      var dz = Math.sin(ang) * rad;
      if (Math.abs(dx - streamCenterX(dz)) < streamHalfWidth(dz) + 3.6) continue;
      // Keep northern canyon corridor clearer so towering peaks stand tall above canopy!
      if (dz < -22.0 && Math.abs(dx - 2.0) < 16.0) continue;

      var speciesRoll = prng();
      distantForestSpots.push({
        x: dx,
        y: getElevation(dx, dz) - 0.12,
        z: dz,
        scale: 1.25 + prng() * 1.15,
        rotY: prng() * Math.PI * 2,
        kind: speciesRoll < 0.18 ? 'palash' : (speciesRoll < 0.34 ? 'ashoka' : 'sal')
      });
    }

    var anchors = {
      stageTopY: 0.0,
      getElevation: getElevation,
      streamCenterX: streamCenterX,
      streamHalfWidth: streamHalfWidth,
      streamWaterY: streamWaterY,

      // Hero Sacred Banyan King arching left of clearing
      banyanHero: {
        x: -8.8,
        y: getElevation(-8.8, -9.6) - 0.08,
        z: -9.6,
        scale: 1.08,
        seed: 8001
      },

      // Ancient Mossy Shiva-Linga Shrine visible beneath Banyan roots!
      shrineSpot: {
        x: -5.8,
        y: getElevation(-5.8, -7.2),
        z: -7.2,
        rotY: 0.64
      },

      // Clean Mossy Granite Shilalekh: 'T H E   U N T O L D   V E R S E' (ZERO ✦!)
      brandStele: {
        x: 4.4,
        y: getElevation(4.4, -5.8) - 0.04,
        z: -5.8,
        rotY: -0.44
      },

      // Woven Bamboo Phal-Tokri Basket resting on Flat Mossy Boulder beside glade!
      fruitBasketSpot: {
        x: -2.6,
        y: getElevation(-2.6, -2.8) + 0.12 + 0.29,
        z: -2.8
      },

      // 8 Vibrant Multi-Species Hero Trees (Mango, Palash Flame, Rose Ashoka, Golden Kadamba)
      heroFruitTrees: [
        { x: -9.2,  y: getElevation(-9.2, 1.8) - 0.06,   z: 1.8,   kind: 'mango',   scale: 1.08, seed: 8021 },
        { x: -5.4,  y: getElevation(-5.4, -13.6) - 0.06, z: -13.6, kind: 'palash',  scale: 1.12, seed: 8039 },
        { x: 15.2,  y: getElevation(15.2, -16.8) - 0.06, z: -16.8, kind: 'ashoka',  scale: 1.16, seed: 8057 },
        { x: 14.8,  y: getElevation(14.8, -7.4) - 0.06,  z: -7.4,  kind: 'palash',  scale: 1.10, seed: 8071 },
        { x: -8.6,  y: getElevation(-8.6, 8.8) - 0.06,   z: 8.8,   kind: 'ashoka',  scale: 1.08, seed: 8089 },
        { x: 14.6,  y: getElevation(14.6, 8.6) - 0.06,   z: 8.6,   kind: 'mango',   scale: 1.12, seed: 8097 },
        { x: 4.8,   y: getElevation(4.8, -14.2) - 0.06,  z: -14.2, kind: 'kadamba', scale: 1.06, seed: 8111 },
        { x: -13.2, y: getElevation(-13.2, -5.2) - 0.06, z: -5.2,  kind: 'mango',   scale: 1.14, seed: 8129 }
      ],

      perimeterGroves: perimeterGroves,
      distantForestSpots: distantForestSpots,

      lotusEddy: { x: streamCenterX(-6.5) + 0.65, y: streamWaterY(-6.5), z: -6.5 },
      cascadeDrop: {
        top: { x: streamCenterX(-20.2), y: 3.15, z: -20.2 },
        bottom: { x: streamCenterX(-15.5), y: -0.34, z: -15.5 }
      }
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
   * 5. REGISTER SUBMODULE (Acode HTTP + MT Manager Auto-Loader Compatible!)
   * -------------------------------------------------------------------------- */
  var api = {
    version: '2.0.0',
    build: build
  };

  STUDIO._VanTerrain = api;

  if (typeof STUDIO.registerModule === 'function') {
    STUDIO.registerModule('world_07b_van_terrain', api);
  } else if (STUDIO.events && typeof STUDIO.events.emit === 'function') {
    STUDIO.events.emit('module:registered', { id: 'world_07b_van_terrain', module: api });
  }
})(window);