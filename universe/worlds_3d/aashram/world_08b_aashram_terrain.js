/* ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO
 * WORLD #8: VEDIC RISHI TAPOVAN AASHRAM
 * FILE 2 OF 5: world_08b_aashram_terrain.js (v2.0 — Real Ghat, Valley & Peaks)
 * ----------------------------------------------------------------------------
 * Path: universe/worlds_3d/aashram/world_08b_aashram_terrain.js
 * Namespace: STUDIO._AashramTerrain
 *
 * v2.0 REALISTIC TOPOGRAPHY UPGRADES:
 *   • Natural Organic Curving Pond Shoreline (NO fake geometric circle!)
 *   • Narrower (2.25m), Properly-Angled Granite Ghat Steps descending cleanly
 *     perpendicular into the pond water (rotY = atan2(dx, dz)), nestled
 *     snugly between mossy bank boulders (ZERO floating plank gap!)
 *   • Smart Courtyard Branding Placement (brandStele at x=4.1, z=1.4) cleanly
 *     visible in the main establishing shot w/ ZERO Ghat collision!
 *   • Rustic Stacked Irregular-Stone Banyan Chabutra (NO grey cement ring!)
 *   • Sculpted Himalayan Vista Window behind Parna-Kuti Huts so 115m-tall
 *     sun-kissed Himalayan Peaks soar proudly right above the huts!
 *   • Gaushala Cow Anchors positioned cleanly inside open bays away from posts!
 * ============================================================================ */
(function (global) {
  'use strict';

  var STUDIO = global.UNTOLD_STUDIO;
  if (!STUDIO) {
    throw new Error('[world_08b_aashram_terrain] UNTOLD_STUDIO core not loaded!');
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
   * 1. ORGANIC CURVING POND SHORELINE & VALLEY-OPEN AASHRAM TOPOGRAPHY
   * -------------------------------------------------------------------------- */
  function createPondDistFn() {
    return function getPondDistance(x, z) {
      var ox = x - 11.8;
      var oz = z - 8.2;
      var ang = Math.atan2(oz, ox);
      // Natural organic shoreline lobes (NOT a rigid circle!)
      var lobe = 1.0 + 0.14 * Math.sin(ang * 3.0 + 0.8) + 0.08 * Math.cos(ang * 5.0 - 0.5);
      var dx = ox / (6.8 * lobe);
      var dz = oz / (5.8 * lobe);
      return Math.sqrt(dx * dx + dz * dz);
    };
  }

  function createElevationFn(utils, getPondDistance) {
    return function getAashramElevation(x, z) {
      var r = Math.sqrt(x * x + z * z);

      var nBroad = utils.fbm2D(x * 0.024 + 2.7, z * 0.024 - 1.3, 4, 8011);
      var nDetail = utils.fbm2D(x * 0.078 - 1.9, z * 0.078 + 3.4, 3, 8047);
      var rolling = (nBroad - 0.44) * 2.8 + (nDetail - 0.50) * 0.42;

      // Keep central valley vista (-26..+26 x, z < -20) low/rolling so towering Himalayan Peaks tower clearly above huts!
      var valleyClear = 1.0 - smoothstep(14.0, 32.0, Math.abs(x));
      var northFoothill = smoothstep(-22.0, -86.0, z) * (6.0 + nBroad * 9.5) * (1.0 - valleyClear * 0.48);
      var sideHills = smoothstep(32.0, 120.0, r) * (7.5 + nBroad * 10.5) * (1.0 - valleyClear * 0.45);

      var y = rolling + northFoothill + sideHills;

      // Keep main Aashram Compound & Courtyard flat at y = 0.000m!
      var compDist = Math.max(Math.abs(x) / 19.5, Math.abs(z + 4.0) / 17.5);
      var compoundFlat = 1.0 - smoothstep(0.76, 1.15, compDist);
      y = lerp(y, 0.0, compoundFlat);

      // Carve Sacred Lotus Pond Basin cleanly below pondWaterY (-0.34m)
      var pDist = getPondDistance(x, z);
      var pondCarve = 1.0 - smoothstep(0.55, 1.15, pDist);
      if (pondCarve > 0.001) {
        y = lerp(y, -1.25, pondCarve);
      }

      return y;
    };
  }

  /* --------------------------------------------------------------------------
   * 2. SUNLIT COURTYARD EARTH, LUSH EMERALD TURF & GOLDEN HIMALAYAN PEAKS
   * -------------------------------------------------------------------------- */
  function applyAashramVertexColors(THREE, geo, opts, getPondDistance) {
    geo.computeVertexNormals();
    var pos = geo.attributes.position;
    var nrm = geo.attributes.normal;
    var count = pos.count;
    var colors = new Float32Array(count * 3);

    var fbm2D = opts.fbm2D;
    var seed = opts.seed || 8101;
    var mode = opts.mode || 'floor';
    var isWet = !!opts.isWet;

    var cCourtyard = [0.82, 0.71, 0.52];
    var cGrassLush = [0.36, 0.62, 0.24];
    var cMeadowSun = [0.48, 0.74, 0.28];
    var cHillEmerald = [0.22, 0.48, 0.22];
    var cPondBank = [0.28, 0.34, 0.22];
    var cStoneMid = [0.58, 0.53, 0.46];

    for (var i = 0; i < count; i++) {
      var x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      var ny = nrm.getY(i), nx = nrm.getX(i), nz = nrm.getZ(i);

      var patch = fbm2D(x * 0.08 + z * 0.05, y * 0.07 + z * 0.04, 3, seed);
      var grassEdge = fbm2D(x * 0.14 - 2.1, z * 0.14 + 1.6, 3, seed + 37);
      var r, g, b;

      if (mode === 'rock') {
        var topMoss = smoothstep(0.38, 0.82, ny) * smoothstep(0.28, 0.74, patch);
        if (isWet) {
          r = lerp(0.36, cGrassLush[0] * 0.82, topMoss * 0.58);
          g = lerp(0.40, cGrassLush[1] * 0.82, topMoss * 0.58);
          b = lerp(0.36, cGrassLush[2] * 0.82, topMoss * 0.58);
        } else {
          r = lerp(cStoneMid[0], cGrassLush[0] * 1.02, topMoss * 0.72);
          g = lerp(cStoneMid[1], cGrassLush[1] * 1.02, topMoss * 0.72);
          b = lerp(cStoneMid[2], cGrassLush[2] * 1.02, topMoss * 0.72);
        }
        var crev = clamp01(-ny * 0.28 + (1.0 - patch) * 0.24) * 0.14;
        r -= crev; g -= crev; b -= crev;
      } else if (mode === 'mountain') {
        var heightT = clamp01((y - 4.0) / 96.0);
        var timberZone = 1.0 - smoothstep(0.10, 0.42, heightT);
        var ridgeSnow = smoothstep(0.46, 0.80, ny) * smoothstep(0.46, 0.76, heightT + (patch - 0.5) * 0.16);

        r = lerp(0.48, 0.70, patch);
        g = lerp(0.48, 0.66, patch);
        b = lerp(0.48, 0.64, patch);

        r = lerp(r, 0.18, timberZone * 0.78);
        g = lerp(g, 0.40, timberZone * 0.78);
        b = lerp(b, 0.24, timberZone * 0.78);

        var sunFacing = clamp01(-nx * 0.45 - nz * 0.45 + 0.60);
        var sR = lerp(0.80, 1.00, sunFacing);
        var sG = lerp(0.82, 0.94, sunFacing);
        var sB = lerp(0.86, 0.80, sunFacing);
        r = lerp(r, sR, ridgeSnow * 0.88);
        g = lerp(g, sG, ridgeSnow * 0.88);
        b = lerp(b, sB, ridgeSnow * 0.88);
      } else {
        var distYard = Math.hypot(x * 0.92, (z + 3.0) * 0.90);
        var yardCore = 1.0 - smoothstep(5.5, 13.5, distYard + (grassEdge - 0.5) * 4.2);

        var meadowMix = smoothstep(0.30, 0.76, patch);
        r = lerp(cGrassLush[0], cMeadowSun[0], meadowMix);
        g = lerp(cGrassLush[1], cMeadowSun[1], meadowMix);
        b = lerp(cGrassLush[2], cMeadowSun[2], meadowMix);

        r = lerp(r, cCourtyard[0], yardCore * 0.88);
        g = lerp(g, cCourtyard[1], yardCore * 0.88);
        b = lerp(b, cCourtyard[2], yardCore * 0.88);

        // Path dust connecting courtyard -> Ghat steps
        var pathDust = 1.0 - smoothstep(1.0, 3.2, Math.hypot(x - 4.4, z - 2.8));
        r = lerp(r, cCourtyard[0], pathDust * 0.62);
        g = lerp(g, cCourtyard[1], pathDust * 0.62);
        b = lerp(b, cCourtyard[2], pathDust * 0.62);

        if (getPondDistance) {
          var pDist = getPondDistance(x, z);
          var bankDamp = 1.0 - smoothstep(0.75, 1.15, pDist);
          r = lerp(r, cPondBank[0], bankDamp * 0.82);
          g = lerp(g, cPondBank[1], bankDamp * 0.82);
          b = lerp(b, cPondBank[2], bankDamp * 0.82);
        }

        var hillFade = smoothstep(26.0, 92.0, Math.hypot(x, z));
        r = lerp(r, cHillEmerald[0], hillFade * 0.76);
        g = lerp(g, cHillEmerald[1], hillFade * 0.76);
        b = lerp(b, cHillEmerald[2], hillFade * 0.76);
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
    var seed = cfg.seed || 8201, flatTop = cfg.flatTop || 0.0, jagged = cfg.jagged || 0.24;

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

    utils.recomputeBoxProjectedUVs(THREE, geo, cfg.uvScale || 0.38);
    applyAashramVertexColors(THREE, geo, {
      mode: 'rock',
      isWet: !!cfg.isWet,
      fbm2D: utils.fbm2D,
      seed: seed + 97
    }, null);
    return geo;
  }

  function buildHimalayanPeakGeometry(THREE, cfg, utils) {
    var geo = makeSmoothUnitSphere(THREE, 5, utils);
    var pos = geo.attributes.position;
    var rx = cfg.rx || 66, rz = cfg.rz || 54, height = cfg.h || 84, seed = cfg.seed || 8401;

    for (var i = 0; i < pos.count; i++) {
      var ux = pos.getX(i), uy = pos.getY(i), uz = pos.getZ(i);
      if (uy >= -0.15) {
        var hFrac = clamp01((uy + 0.15) / 1.15);
        var taper = Math.pow(1.0 - hFrac * 0.85, 0.88);
        var nBroad = utils.fbm2D(ux * 1.9 + seed * 0.11, uz * 1.9 - uy * 1.1, 4, seed);
        var nCrest = utils.ridgedFbm2D(ux * 3.1 - seed * 0.07, uz * 3.1 + uy * 1.4, 4, seed + 37);
        var s = taper * (0.86 + nBroad * 0.34);
        var peakLift = Math.pow(hFrac, 1.08) * height * (0.76 + nCrest * 0.36);

        pos.setXYZ(
          i,
          ux * rx * s + hFrac * rx * (cfg.asymX || 0.14),
          -4.0 + peakLift,
          uz * rz * s + hFrac * rz * (cfg.asymZ || -0.08)
        );
      } else {
        var dFrac = clamp01((-uy - 0.15) / 0.85);
        pos.setXYZ(i, ux * rx * (1.06 + dFrac * 0.35), -4.0 - dFrac * 22.0, uz * rz * (1.06 + dFrac * 0.35));
      }
    }

    utils.recomputeBoxProjectedUVs(THREE, geo, 0.05);
    applyAashramVertexColors(THREE, geo, {
      mode: 'mountain',
      fbm2D: utils.fbm2D,
      seed: seed + 19
    }, null);
    return geo;
  }

  /* --------------------------------------------------------------------------
   * 4. BUILD COURTYARD, RUSTIC BANYAN CHABUTRA, NARROW ANGLED GHAT & HIMALAYAS
   * -------------------------------------------------------------------------- */
  function build(THREE, texKit) {
    var root = new THREE.Group();
    root.name = 'Aashram_Terrain_System';
    var geos = [];
    var mats = texKit.mats;
    var utils = texKit.utils;

    var getPondDistance = createPondDistFn();
    var getElevation = createElevationFn(utils, getPondDistance);

    /* --- A. 280m x 280m SEAMLESS AASHRAM COURTYARD & HILLS --- */
    var terrainGeo = new THREE.PlaneGeometry(280, 280, 200, 200);
    terrainGeo.rotateX(-Math.PI * 0.5);
    var tPos = terrainGeo.attributes.position;
    for (var i = 0; i < tPos.count; i++) {
      var tx = tPos.getX(i), tz = tPos.getZ(i);
      tPos.setY(i, getElevation(tx, tz));
    }
    utils.recomputeBoxProjectedUVs(THREE, terrainGeo, 0.18);
    applyAashramVertexColors(THREE, terrainGeo, {
      mode: 'floor',
      fbm2D: utils.fbm2D,
      seed: 8129
    }, getPondDistance);
    geos.push(terrainGeo);

    var terrainMesh = new THREE.Mesh(terrainGeo, mats.courtyardEarthMat);
    terrainMesh.receiveShadow = true;
    root.add(terrainMesh);

    /* --- B. RUSTIC WEATHERED FIELDSTONE BANYAN CHABUTRA (NO CONCRETE CAKE RING!) --- */
    var chabX = -8.6, chabZ = 1.2;
    var prngChab = STUDIO.MathKit.mulberry32(8147);

    // 22 Irregular Stacked Rough Stone Blocks forming an authentic dry-stone retaining ring!
    var curbCount = 22;
    for (var cb = 0; cb < curbCount; cb++) {
      var ang = (cb / curbCount) * Math.PI * 2;
      var rad = 3.05 + (prngChab() - 0.5) * 0.16;
      var stoneGeo = buildMossyBoulderGeometry(THREE, {
        detail: 3,
        scaleX: 0.56 + prngChab() * 0.14,
        scaleY: 0.30 + prngChab() * 0.08,
        scaleZ: 0.44 + prngChab() * 0.12,
        flatTop: 0.46,
        jagged: 0.16,
        seed: 8151 + cb * 11,
        uvScale: 0.55
      }, utils);
      geos.push(stoneGeo);
      var stoneMesh = new THREE.Mesh(stoneGeo, mats.mossRockMat);
      stoneMesh.position.set(
        chabX + Math.cos(ang) * rad,
        0.24 + (prngChab() - 0.5) * 0.03,
        chabZ + Math.sin(ang) * rad
      );
      stoneMesh.rotation.y = -ang + (prngChab() - 0.5) * 0.20;
      stoneMesh.castShadow = true;
      stoneMesh.receiveShadow = true;
      root.add(stoneMesh);
    }

    // Inner dry-stone masonry drum & packed earth soil bed
    var innerDrumGeo = new THREE.CylinderGeometry(2.85, 3.02, 0.46, 20);
    innerDrumGeo.translate(0, 0.23, 0);
    utils.recomputeBoxProjectedUVs(THREE, innerDrumGeo, 0.36);
    geos.push(innerDrumGeo);
    var innerDrum = new THREE.Mesh(innerDrumGeo, mats.stoneMasonryMat);
    innerDrum.position.set(chabX, 0, chabZ);
    innerDrum.receiveShadow = true;
    root.add(innerDrum);

    var soilFillGeo = new THREE.CircleGeometry(2.84, 24);
    soilFillGeo.rotateX(-Math.PI * 0.5);
    applyAashramVertexColors(THREE, soilFillGeo, { mode: 'floor', fbm2D: utils.fbm2D, seed: 8151 }, null);
    geos.push(soilFillGeo);
    var soilFill = new THREE.Mesh(soilFillGeo, mats.courtyardEarthMat);
    soilFill.position.set(chabX, 0.465, chabZ);
    soilFill.receiveShadow = true;
    root.add(soilFill);

    /* --- C. NARROWER (2.25m) PROPERLY-ANGLED GRANITE GHAT STEPS INTO POND --- */
    // Placed right on the northwestern pond shore (6.8, 4.6) pointing straight toward pond center (11.8, 8.2)!
    var ghatX = 6.8, ghatZ = 4.6;
    var ghatAngle = Math.atan2(11.8 - ghatX, 8.2 - ghatZ); // +0.946 rad -> local +Z faces pond center!
    var ghatGrp = new THREE.Group();
    ghatGrp.position.set(ghatX, 0.0, ghatZ);
    ghatGrp.rotation.y = ghatAngle;

    var ghatConfigs = [
      { w: 2.35, h: 0.16, d: 1.10, y: -0.02, z: -0.58 }, // Flush shoreline top landing
      { w: 2.25, h: 0.20, d: 0.72, y: -0.14, z: 0.22 },  // Step 1
      { w: 2.25, h: 0.20, d: 0.72, y: -0.30, z: 0.88 },  // Step 2
      { w: 2.25, h: 0.20, d: 0.72, y: -0.46, z: 1.54 }   // Submerged step 3!
    ];
    ghatConfigs.forEach(function (st) {
      var sGeo = new THREE.BoxGeometry(st.w, st.h, st.d);
      utils.recomputeBoxProjectedUVs(THREE, sGeo, 0.42);
      geos.push(sGeo);
      var sMesh = new THREE.Mesh(sGeo, mats.stoneMasonryMat);
      sMesh.position.set(0, st.y, st.z);
      sMesh.castShadow = true;
      sMesh.receiveShadow = true;
      ghatGrp.add(sMesh);
    });

    [-1.26, 1.26].forEach(function (wx) {
      var wGeo = new THREE.BoxGeometry(0.32, 0.56, 2.75);
      utils.recomputeBoxProjectedUVs(THREE, wGeo, 0.42);
      geos.push(wGeo);
      var wMesh = new THREE.Mesh(wGeo, mats.stoneMasonryMat);
      wMesh.position.set(wx, -0.14, 0.35);
      wMesh.castShadow = true;
      wMesh.receiveShadow = true;
      ghatGrp.add(wMesh);
    });
    root.add(ghatGrp);

    /* --- D. NATURAL VARIED POND SHORELINE BOULDERS (HUGGING GHAT & SHORE!) --- */
    var bankBoulders = [
      // Snugly cradling left & right flanks of the Ghat staircase!
      { x: 5.5,  z: 5.9,  sx: 1.10, sy: 0.46, sz: 0.92, ry: 0.4,  wet: true,  seed: 8211 },
      { x: 8.3,  z: 3.1,  sx: 1.18, sy: 0.50, sz: 0.98, ry: -0.3, wet: true,  seed: 8221 },
      // Natural irregular pond bank boulders
      { x: 4.8,  z: 8.4,  sx: 1.38, sy: 0.62, sz: 1.12, ry: -0.5, wet: false, seed: 8227 },
      { x: 10.6, z: 2.4,  sx: 1.48, sy: 0.64, sz: 1.18, ry: -0.2, wet: false, seed: 8259 },
      { x: 14.8, z: 2.8,  sx: 1.72, sy: 0.80, sz: 1.42, ry: 0.6,  wet: false, seed: 8273 },
      { x: 18.4, z: 6.4,  sx: 1.80, sy: 0.86, sz: 1.50, ry: -0.4, wet: false, seed: 8289 },
      { x: 17.6, z: 11.8, sx: 1.65, sy: 0.78, sz: 1.38, ry: 0.5,  wet: false, seed: 8307 },
      { x: 12.6, z: 14.4, sx: 1.52, sy: 0.70, sz: 1.26, ry: -0.7, wet: true,  seed: 8321 },
      { x: 7.4,  z: 12.4, sx: 1.42, sy: 0.66, sz: 1.18, ry: 0.3,  wet: true,  seed: 8333 }
    ];

    bankBoulders.forEach(function (bk) {
      var bg = buildMossyBoulderGeometry(THREE, {
        detail: 4, scaleX: bk.sx, scaleY: bk.sy, scaleZ: bk.sz,
        flatTop: 0.24, jagged: 0.22, seed: bk.seed, uvScale: 0.40, isWet: !!bk.wet
      }, utils);
      geos.push(bg);
      var bm = new THREE.Mesh(bg, bk.wet ? mats.wetGhatStoneMat : mats.mossRockMat);
      bm.position.set(bk.x, Math.max(-0.34, getElevation(bk.x, bk.z) + 0.06), bk.z);
      bm.rotation.y = bk.ry;
      bm.castShadow = true;
      bm.receiveShadow = true;
      root.add(bm);
    });

    /* --- E. 14 TOWERING SUNLIT HIMALAYAN PEAKS (CLEARLY VISIBLE ABOVE HUTS!) --- */
    var mountainPeaks = [
      // Closer Dramatic Sunlit Himalayan Peaks towering right behind Parna-Kuti roofs!
      { x: -32,  y: 2, z: -124, rx: 56, rz: 44, h: 72,  ry: 0.24,  seed: 8401 },
      { x: 42,   y: 2, z: -122, rx: 56, rz: 44, h: 70,  ry: -0.32, seed: 8411 },
      { x: -78,  y: 3, z: -178, rx: 74, rz: 56, h: 102, ry: 0.42,  seed: 8423 },
      { x: 14,   y: 4, z: -192, rx: 84, rz: 60, h: 122, ry: -0.10, seed: 8437 }, // Grand Central Peak!
      { x: 96,   y: 3, z: -172, rx: 74, rz: 54, h: 98,  ry: -0.50, seed: 8453 },

      // Flanking Valley Ridges & 360° Horizon Range
      { x: -158, y: 4, z: -98,  rx: 66, rz: 56, h: 82,  ry: 0.90,  seed: 8467 },
      { x: 168,  y: 4, z: -92,  rx: 66, rz: 56, h: 84,  ry: -0.86, seed: 8479 },
      { x: -192, y: 4, z: 16,   rx: 66, rz: 64, h: 74,  ry: 1.48,  seed: 8491 },
      { x: 198,  y: 4, z: 24,   rx: 66, rz: 64, h: 76,  ry: -1.42, seed: 8507 },
      { x: -144, y: 3, z: 148,  rx: 66, rz: 52, h: 64,  ry: 2.30,  seed: 8519 },
      { x: 148,  y: 3, z: 144,  rx: 66, rz: 52, h: 66,  ry: -2.35, seed: 8533 },
      { x: -40,  y: 4, z: 202,  rx: 76, rz: 56, h: 82,  ry: 2.95,  seed: 8549 },
      { x: 58,   y: 4, z: 198,  rx: 76, rz: 56, h: 78,  ry: -2.88, seed: 8563 },
      { x: -108, y: 2, z: -112, rx: 56, rz: 44, h: 58,  ry: 0.62,  seed: 8579 }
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

    /* --- F. CURATED ANCHORS FOR 08c & 08d (ZERO OVERLAPS OR BLOCKED VISTAS!) --- */
    var prng = STUDIO.MathKit.mulberry32(8701);

    // Forest Backdrop Foothill Trees (deep-sunk -1.1m on slopes so ZERO trunks float!)
    // Center rear canyon window (|x| < 16, z < -28) kept sparser/shorter so Himalayan peaks shine behind huts!
    var forestBackdropSpots = [];
    for (var ft = 0; ft < 135; ft++) {
      var ang = (ft / 135) * Math.PI * 2 + (prng() - 0.5) * 0.14;
      var rad = 24.5 + Math.pow(prng(), 0.72) * 52.0;
      var fx = Math.cos(ang) * rad;
      var fz = Math.sin(ang) * rad;
      if (fz > 8.0 && Math.abs(fx) < 13.0) continue;
      if (getPondDistance(fx, fz) < 1.38) continue;
      if (fz < -28.0 && Math.abs(fx) < 16.0) continue;

      forestBackdropSpots.push({
        x: fx,
        y: getElevation(fx, fz) - 1.10, // Deeply rooted into hillside slopes -> ZERO floating bottoms!
        z: fz,
        scale: 1.15 + prng() * 1.05,
        rotY: prng() * Math.PI * 2
      });
    }

    var anchors = {
      stageTopY: 0.0,
      getElevation: getElevation,
      getPondDistance: getPondDistance,
      pondCenter: { x: 11.8, z: 8.2 },
      pondWaterY: -0.34,

      // Center Courtyard Havan-Kund behind Actor3D (0,0,0) -> clear 3.4m space in front!
      havanKundSpot: { x: 0.0, y: 0.0, z: -5.4 },

      // Left Sacred Banyan inside Rustic Stone Chabutra
      banyanChabutraSpot: { x: chabX, y: 0.46, z: chabZ, scale: 1.10 },
      granthScrollSpot: { x: -5.95, y: 0.465, z: 2.05 },
      chabutraWoodSpot: { x: -5.6, y: 0.0, z: 3.6 },

      // Both Main Parna-Kuti Huts cleanly framing the Havan-Kund!
      hutLeft: { x: -6.0, y: 0.0, z: -11.6, rotY: 0.24 },
      hutRight: { x: 6.0, y: 0.0, z: -11.2, rotY: -0.24 },
      hutCenterBack: { x: 0.0, y: 0.0, z: -19.2, rotY: 0.0 },
      hutFarLeft: { x: -16.8, y: 0.0, z: -5.2, rotY: 0.72 },
      gaushalaSpot: { x: 14.6, y: 0.0, z: -5.2, rotY: -0.78 },

      // Compact Properly-Angled Ghat Steps, Clay Matkas & Clean Smart Courtyard Shilalekh!
      ghatSpot: { x: ghatX, y: 0.0, z: ghatZ, rotY: ghatAngle },
      matkaSpot: { x: 5.5, y: 0.0, z: 4.9 },
      // Smartly visible right in the main Hero Courtyard Shot with ZERO collision!
      brandStele: { x: 4.1, y: 0.0, z: 1.3, rotY: -0.36 },

      bananaGroves: [
        { x: -2.2, y: 0.0, z: -15.4, s: 1.05, rotY: 0.4 },
        { x: 2.0,  y: 0.0, z: -15.0, s: 0.96, rotY: -0.5 },
        { x: 12.2, y: 0.0, z: -11.8, s: 1.10, rotY: 0.8 },
        { x: -12.8, y: 0.0, z: -11.2, s: 1.08, rotY: -0.9 },
        { x: 19.2, y: 0.0, z: -1.8,  s: 1.04, rotY: 1.1 }
      ],

      peacockSpots: [
        { x: 5.4, y: 0.0, z: 0.4, rotY: -1.35 },
        { x: 11.4, y: 0.0, z: 1.4, rotY: 2.25 }
      ],
      deerSpots: [
        { x: 8.8,  y: 0.0, z: -0.8, rotY: -0.65, scale: 1.00 },
        { x: 10.6, y: 0.0, z: -1.6, rotY: -1.05, scale: 0.92 }
      ],
      // Placed cleanly INSIDE Gaushala Left & Right Open Bays (x_local = -1.25 and +1.25 -> ZERO pillar hits!)
      cowSpots: [
        { x: 13.72, y: 0.0, z: -6.08, rotY: -0.96, isWhite: true },
        { x: 15.48, y: 0.0, z: -4.32, rotY: -0.58, isWhite: false }
      ],

      forestBackdropSpots: forestBackdropSpots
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

  STUDIO._AashramTerrain = api;

  if (typeof STUDIO.registerModule === 'function') {
    STUDIO.registerModule('world_08b_aashram_terrain', api);
  } else if (STUDIO.events && typeof STUDIO.events.emit === 'function') {
    STUDIO.events.emit('module:registered', { id: 'world_08b_aashram_terrain', module: api });
  }
})(window);