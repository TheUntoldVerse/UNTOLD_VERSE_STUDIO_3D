/* ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO
 * WORLD #5: ANJANI PARVATIYA GUFA — 3X COMPLETE CAVERN & SURYA LEAP CLIFF
 * FILE 2 OF 5: world_05b_gufa_terrain.js (v2.0 — Complete 34m Cave & Cliff)
 * ----------------------------------------------------------------------------
 * Path: universe/worlds_3d/gufa/world_05b_gufa_terrain.js
 * Namespace: STUDIO._GufaTerrain
 *
 * COMPLETE 3X-4X MOUNTAIN CAVERN + GRAND GATE + EXTERIOR LAUNCH CLIFF:
 *   • 100% Enclosed 32m x 34m x 13.5m Himalayan Cavern (z = -16.5m to +17.6m):
 *     - ZERO cutaway roof/back holes! Rear wall closes cleanly at z = +17.6m.
 *     - Spacious interior lets Hero/Front/Side/Back & Zoom 45%-120% orbit
 *       freely inside the grand stalactite cathedral!
 *   • Towering Complete Exterior Mountain Massif (y up to +22m) framing the
 *     13m x 9.5m Vine-Draped Gufa Dwar Gate at z = -16.5m -> Camera flies
 *     straight through the gate between interior cave & outer cliff!
 *   • Epic Exterior Launch Cliff Promontory (z = -16.5m to -35.5m, flush y=0)
 *     jutting out over a 680m Dawn Valley for Bal Hanuman's Surya Chhalang!
 *   • 100% Vertex-Welded Smooth Geology (toIndexedSmoothGeometry)
 * ============================================================================ */
(function (global) {
  'use strict';

  var STUDIO = global.UNTOLD_STUDIO;
  if (!STUDIO) {
    throw new Error('[world_05b_gufa_terrain] UNTOLD_STUDIO core not loaded!');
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
   * 1. ANJANERI WARM SANDSTONE-BASALT + CLIFF SUNRISE VERTEX GRADING
   * -------------------------------------------------------------------------- */
  function applyCaveVertexColors(THREE, geo, opts) {
    geo.computeVertexNormals();
    var pos = geo.attributes.position;
    var nrm = geo.attributes.normal;
    var count = pos.count;
    var colors = new Float32Array(count * 3);

    var fbm2D = opts.fbm2D;
    var seed = opts.seed || 701;
    var isExterior = !!opts.isExterior;
    var minY = opts.minY !== undefined ? opts.minY : -38;
    var maxY = opts.maxY !== undefined ? opts.maxY : 58;

    var cDeepShadow = [0.22, 0.21, 0.25];
    var cSandstoneWarm = [0.56, 0.43, 0.31];
    var cDawnKiss = [0.76, 0.56, 0.38];
    var cMoss = [0.23, 0.38, 0.19];
    var cValleyDeep = [0.15, 0.25, 0.15];

    for (var i = 0; i < count; i++) {
      var x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      var ny = nrm.getY(i), nx = nrm.getX(i);

      var patch = fbm2D(x * 0.065 + z * 0.045, y * 0.075, 3, seed);
      var warmWave = smoothstep(0.28, 0.72, patch);

      var r, g, b;
      if (isExterior) {
        var hNorm = clamp01((y - minY) / Math.max(1.0, maxY - minY));
        if (hNorm < 0.34) {
          var t0 = smoothstep(0.0, 0.34, hNorm);
          r = lerp(cValleyDeep[0], cSandstoneWarm[0] * 0.76, t0);
          g = lerp(cValleyDeep[1], cSandstoneWarm[1] * 0.76, t0);
          b = lerp(cValleyDeep[2], cSandstoneWarm[2] * 0.76, t0);
        } else {
          var t1 = smoothstep(0.34, 1.0, hNorm);
          r = lerp(cSandstoneWarm[0] * 0.76, cDeepShadow[0] * 1.42, t1);
          g = lerp(cSandstoneWarm[1] * 0.76, cDeepShadow[1] * 1.32, t1);
          b = lerp(cSandstoneWarm[2] * 0.76, cDeepShadow[2] * 1.42, t1);
        }
        var shelf = smoothstep(0.44, 0.85, ny) * (1.0 - smoothstep(0.62, 0.90, hNorm));
        r = lerp(r, cMoss[0], shelf * 0.74);
        g = lerp(g, cMoss[1], shelf * 0.74);
        b = lerp(b, cMoss[2], shelf * 0.74);
      } else {
        var heightCool = smoothstep(3.0, 12.8, y);
        r = lerp(cSandstoneWarm[0], cDeepShadow[0], heightCool * 0.62);
        g = lerp(cSandstoneWarm[1], cDeepShadow[1], heightCool * 0.56);
        b = lerp(cSandstoneWarm[2], cDeepShadow[2], heightCool * 0.46);

        r = lerp(r, cDawnKiss[0], warmWave * 0.30);
        g = lerp(g, cDawnKiss[1], warmWave * 0.26);
        b = lerp(b, cDawnKiss[2], warmWave * 0.20);

        // Warm morning sunrise bounce pouring through -Z Gufa Dwar Gate (-16.5m)
        var entranceGlow = smoothstep(-5.0, -16.5, z) * smoothstep(-0.2, 8.0, y);
        r = lerp(r, cDawnKiss[0] * 1.18, entranceGlow * 0.48);
        g = lerp(g, cDawnKiss[1] * 1.10, entranceGlow * 0.42);
        b = lerp(b, cDawnKiss[2] * 0.94, entranceGlow * 0.30);

        var rimMoss = smoothstep(-10.5, -16.5, z) * smoothstep(0.35, 0.85, ny) * smoothstep(0.3, 0.7, patch);
        r = lerp(r, cMoss[0], rimMoss * 0.70);
        g = lerp(g, cMoss[1], rimMoss * 0.70);
        b = lerp(b, cMoss[2], rimMoss * 0.70);
      }

      var sideRim = clamp01(-nx * 0.32 + ny * 0.26) * 0.06;
      colors[i * 3] = Math.max(0.13, Math.min(1.0, r + sideRim));
      colors[i * 3 + 1] = Math.max(0.13, Math.min(1.0, g + sideRim * 0.9));
      colors[i * 3 + 2] = Math.max(0.13, Math.min(1.0, b + sideRim * 0.8));
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return geo;
  }

  /* --------------------------------------------------------------------------
   * 2. CRAGGY ROCK BOULDER / MOUNTAIN / PEAK SCULPTORS (Vertex-Welded!)
   * -------------------------------------------------------------------------- */
  function buildCaveRockChunkGeometry(THREE, cfg, utils) {
    var detail = cfg.detail !== undefined ? cfg.detail : 4;
    var geo = makeSmoothUnitSphere(THREE, detail, utils);
    var pos = geo.attributes.position;

    var sx = cfg.scaleX || 2.8, sy = cfg.scaleY || 2.0, sz = cfg.scaleZ || 2.6;
    var seed = cfg.seed || 2001, flatTop = cfg.flatTop || 0.0, jagged = cfg.jagged || 0.30;

    for (var i = 0; i < pos.count; i++) {
      var ux = pos.getX(i), uy = pos.getY(i), uz = pos.getZ(i);
      var n1 = utils.fbm2D(ux * 2.0 + uy * 1.1, uz * 2.0 - uy * 0.9, 4, seed);
      var n2 = utils.ridgedFbm2D(ux * 3.2 - uz * 1.4, uy * 2.8 + ux * 1.0, 4, seed + 61);
      var ang = Math.atan2(uz, ux);

      var facet = Math.abs(Math.cos(ang * 2.5 + seed * 0.4)) * 0.14;
      var strata = Math.floor((uy + 1.0) * 3.2) * 0.030 + (n2 - 0.5) * jagged;
      var rMul = 0.88 + (n1 - 0.45) * 0.32 + facet + strata;

      var px = ux * sx * rMul;
      var py = uy * sy * (0.90 + (n2 - 0.45) * 0.26);
      var pz = uz * sz * rMul;

      if (flatTop > 0.01 && py > sy * (1.0 - flatTop)) {
        var cap = sy * (1.0 - flatTop);
        py = cap + (py - cap) * 0.20;
      }
      if (uy < -0.25) {
        var spread = 1.0 + (-uy - 0.25) * 0.30;
        px *= spread; pz *= spread;
      }
      pos.setXYZ(i, px, py, pz);
    }

    utils.recomputeBoxProjectedUVs(THREE, geo, cfg.uvScale || 0.26);
    if (cfg.vertexColored !== false) {
      applyCaveVertexColors(THREE, geo, {
        isExterior: !!cfg.isExterior,
        minY: -sy,
        maxY: sy,
        fbm2D: utils.fbm2D,
        seed: seed + 97
      });
    }
    return geo;
  }

  function buildDawnMountainGeometry(THREE, cfg, utils) {
    var detail = cfg.detail || 4;
    var geo = makeSmoothUnitSphere(THREE, detail, utils);
    var pos = geo.attributes.position;

    var rx = cfg.radiusX || 48, rz = cfg.radiusZ || 38, height = cfg.height || 76;
    var baseDrop = cfg.baseDrop || 38, seed = cfg.seed || 4101;
    var ridgeCount = cfg.ridgeCount || 6, ridgeSharp = cfg.ridgeSharp || 0.60;

    for (var i = 0; i < pos.count; i++) {
      var ux = pos.getX(i), uy = pos.getY(i), uz = pos.getZ(i);
      var horizR = Math.sqrt(ux * ux + uz * uz);
      var ang = Math.atan2(uz, ux);

      if (uy >= -0.12) {
        var hFrac = clamp01((uy + 0.12) / 1.12);
        var radialTaper = Math.pow(1.0 - hFrac * 0.87, 1.32);
        var areteWave = Math.abs(Math.cos(ang * ridgeCount * 0.5 + seed * 0.23 + hFrac * 1.4));
        var arete = Math.pow(areteWave, 1.85) * ridgeSharp * (1.0 - hFrac * 0.24);
        var nRidged = utils.ridgedFbm2D(ux * 2.7 + seed * 0.14, uz * 2.7 - uy * 1.8, 4, seed);
        var nBroad = utils.fbm2D(ux * 1.3 - seed * 0.10, uz * 1.3 + uy * 1.1, 3, seed + 47);

        var radScale = Math.max(0.08, (radialTaper + arete * 0.36 + (nRidged - 0.45) * 0.30) * (0.86 + nBroad * 0.28));
        var dirX = ux / Math.max(0.001, horizR);
        var dirZ = uz / Math.max(0.001, horizR);

        pos.setXYZ(
          i,
          dirX * horizR * rx * radScale + hFrac * hFrac * rx * (cfg.asymX || 0.18),
          -baseDrop * 0.26 + Math.pow(hFrac, 0.96) * height * (0.85 + nRidged * 0.26),
          dirZ * horizR * rz * radScale + hFrac * hFrac * rz * (cfg.asymZ || -0.10)
        );
      } else {
        var dFrac = clamp01((-uy - 0.12) / 0.88);
        var skirt = 1.08 + dFrac * 0.46;
        pos.setXYZ(i, ux * rx * skirt, -baseDrop * (0.26 + dFrac * 0.92), uz * rz * skirt);
      }
    }

    utils.recomputeBoxProjectedUVs(THREE, geo, cfg.uvScale || 0.10);
    applyCaveVertexColors(THREE, geo, {
      isExterior: true,
      minY: -baseDrop * 0.9,
      maxY: height * 0.92,
      fbm2D: utils.fbm2D,
      seed: seed + 31
    });
    return geo;
  }

  /* --------------------------------------------------------------------------
   * 3. COMPLETE 100% ENCLOSED 3X-4X CAVERN SHELL + GRAND MOUNTAIN MASSIF + GATE
   * -------------------------------------------------------------------------- */
  function buildCompleteCavernAndMountain(THREE, mats, utils, geos) {
    var group = new THREE.Group();
    group.name = 'Gufa_Complete_3X_Cavern_And_Mountain';

    /* --- A. 100% ENCLOSED 32m x 34m x 13.5m CAVERN VAULT WITH CLOSED REAR APSE ---
     *    vf = 0.0 -> Grand Gufa Dwar Gate at z = -16.5m (13m wide x 9.6m tall arch!)
     *    vf = 0.20..0.76 -> Vast 32m wide x 13.5m high interior cathedral cavern!
     *    vf = 0.76..1.00 -> Smoothly closes downward into a solid curved rear
     *                       cavern wall at z = +17.6m (100% COMPLETE CAVE!) --- */
    var segU = 60;
    var segV = 48;
    var positions = [];
    var indices = [];

    for (var iv = 0; iv <= segV; iv++) {
      var vf = iv / segV;
      var z, archWidth, archHeight;

      if (vf <= 0.76) {
        // Entrance Gate (-16.5m) -> Main Cavern Chamber (+10.5m)
        var tMain = vf / 0.76;
        z = lerp(-16.5, 10.5, tMain);
        var openExpand = smoothstep(0.0, 0.28, tMain);
        archWidth = lerp(6.6, 15.8, openExpand) + Math.sin(tMain * Math.PI) * 0.8;
        archHeight = lerp(9.4, 13.6, openExpand) + Math.sin(tMain * Math.PI) * 0.4;
      } else {
        // Rear Apse Closure (+10.5m -> solid curved back wall at +17.6m, y=0!)
        var tApse = (vf - 0.76) / 0.24; // 0 -> 1
        var apseAngle = tApse * Math.PI * 0.5;
        z = 10.5 + Math.sin(apseAngle) * 7.2;
        var closeFactor = Math.cos(apseAngle);
        archWidth = Math.max(0.4, 15.8 * closeFactor);
        archHeight = Math.max(0.0, 13.6 * closeFactor);
      }

      for (var iu = 0; iu <= segU; iu++) {
        var uf = iu / segU;
        var theta = lerp(-0.06, Math.PI + 0.06, uf);
        var ca = Math.cos(theta);
        var sa = Math.sin(theta);

        var domeBoost = Math.pow(Math.max(0, sa), 1.65) * (archHeight * 0.08);
        var bx = ca * archWidth;
        var by = Math.max(-0.85, sa * archHeight + domeBoost);

        var nBroad = utils.fbm2D(uf * 5.2 + z * 0.11, vf * 4.8 + 1.7, 4, 3101);
        var nRib = utils.ridgedFbm2D(uf * 8.2 + z * 0.20, vf * 6.0 - 0.8, 3, 3137);
        var ribWave = Math.sin(z * 0.75 + nBroad * 2.6) * 0.52;
        var rockDisp = (nBroad - 0.48) * 1.65 + (nRib - 0.42) * 1.05 + ribWave;

        var radPush = 1.0 + rockDisp * 0.095;
        if (sa < 0.08) radPush = lerp(1.03, radPush, clamp01(sa / 0.08));
        // Keep exact rear apse closure watertight
        if (vf > 0.94) radPush = lerp(radPush, 1.0, (vf - 0.94) / 0.06);

        positions.push(bx * radPush, by + (nBroad - 0.5) * 0.45, z);
      }
    }

    var rowStride = segU + 1;
    for (var jv = 0; jv < segV; jv++) {
      for (var ju = 0; ju < segU; ju++) {
        var a = jv * rowStride + ju;
        var b = a + 1;
        var c = (jv + 1) * rowStride + ju;
        var d = c + 1;
        indices.push(a, b, c, b, d, c);
      }
    }

    var vaultGeo = new THREE.BufferGeometry();
    vaultGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    vaultGeo.setIndex(indices);
    utils.recomputeBoxProjectedUVs(THREE, vaultGeo, 0.18);
    applyCaveVertexColors(THREE, vaultGeo, {
      isExterior: false,
      fbm2D: utils.fbm2D,
      seed: 3191
    });
    geos.push(vaultGeo);

    var vaultMat = mats.caveRockMat.clone();
    vaultMat.side = THREE.DoubleSide;
    var vaultMesh = new THREE.Mesh(vaultGeo, vaultMat);
    // Interior shell receives shadows cleanly without blocking directional sunlight inside via dome roof!
    vaultMesh.castShadow = false;
    vaultMesh.receiveShadow = true;
    group.add(vaultMesh);
    group._extraMat = vaultMat;

    /* --- B. COLOSSAL EXTERIOR MOUNTAIN MASSIF & GUFA DWAR GATE ROCK PILLARS ---
     *    Wraps the entire 34m cavern seamlessly inside a real towering Himalayan
     *    mountain peak (y up to +23m!) while keeping the 13m x 9.6m Gate wide open! --- */
    var mountainMassifs = [
      // Left & Right Towering Gate Buttresses framing Gufa Dwar (z = -16.5m, |x| >= 8.8m!)
      { x: -10.8, y: 4.5,  z: -16.5, sx: 4.4, sy: 6.8, sz: 4.2, ry: 0.35,  det: 4, ext: true, seed: 3301 },
      { x: 10.9,  y: 4.5,  z: -16.3, sx: 4.5, sy: 6.9, sz: 4.2, ry: -0.35, det: 4, ext: true, seed: 3319 },
      { x: -7.8,  y: 10.6, z: -16.6, sx: 5.4, sy: 3.4, sz: 3.8, ry: 0.22,  det: 4, ext: true, seed: 3337 },
      { x: 7.9,   y: 10.6, z: -16.4, sx: 5.4, sy: 3.4, sz: 3.8, ry: -0.22, det: 4, ext: true, seed: 3353 },
      // Monumental Mountain Brow Arch directly above the Gate (y >= 11.4m -> Gate y=0..9.6m CLEAR!)
      { x: 0.0,   y: 13.6, z: -15.8, sx: 8.6, sy: 3.6, sz: 4.6, ry: 0.04,  det: 4, ext: true, seed: 3371 },

      // Colossal Exterior Mountain Flanks & Peak Summit Crown (z = -14m .. +24m)
      { x: -19.5, y: 4.2,  z: -5.5,  sx: 6.8, sy: 10.5, sz: 11.0, ry: 0.40,  det: 4, ext: true, seed: 3389 },
      { x: 19.8,  y: 4.2,  z: -5.2,  sx: 6.8, sy: 10.6, sz: 11.0, ry: -0.40, det: 4, ext: true, seed: 3407 },
      { x: -17.5, y: 3.8,  z: 10.5,  sx: 7.4, sy: 10.2, sz: 10.5, ry: 0.72,  det: 4, ext: true, seed: 3421 },
      { x: 17.8,  y: 3.8,  z: 10.8,  sx: 7.4, sy: 10.2, sz: 10.5, ry: -0.72, det: 4, ext: true, seed: 3449 },
      { x: 0.0,   y: 4.5,  z: 22.8,  sx: 16.5,sy: 11.5, sz: 7.6,  ry: 0.0,   det: 4, ext: true, seed: 3461 },

      // Towering Mountain Peak Crown Sitting Above the 13.5m Vaulted Cave Roof!
      { x: -2.5,  y: 17.2, z: 0.5,   sx: 16.5,sy: 6.8,  sz: 17.0, ry: 0.25,  det: 5, ext: true, flat: 0.14, seed: 3467 },
      { x: 7.2,   y: 15.6, z: 6.5,   sx: 12.0,sy: 6.2,  sz: 12.5, ry: -0.45, det: 4, ext: true, seed: 3481 },
      { x: -8.4,  y: 15.2, z: -4.2,  sx: 11.5,sy: 5.8,  sz: 11.5, ry: 0.35,  det: 4, ext: true, seed: 3499 },

      // Interior Wall Rock Ribs & Alcove Buttresses (strictly at |x| >= 11.5m so central cave stays wide open!)
      { x: -13.2, y: 1.2,  z: -9.5,  sx: 3.2, sy: 3.4, sz: 3.2, ry: 0.5,  det: 4, ext: false, seed: 3501 },
      { x: 13.2,  y: 1.2,  z: -9.2,  sx: 3.2, sy: 3.4, sz: 3.2, ry: -0.5, det: 4, ext: false, seed: 3517 },
      { x: -14.2, y: 1.0,  z: -0.6,  sx: 3.2, sy: 3.2, sz: 3.8, ry: 0.3,  det: 4, ext: false, seed: 3533 },
      { x: 14.3,  y: 1.0,  z: 0.2,   sx: 3.2, sy: 3.2, sz: 3.8, ry: -0.3, det: 4, ext: false, seed: 3547 },
      { x: -12.6, y: 1.0,  z: 8.8,   sx: 3.4, sy: 3.0, sz: 3.2, ry: 0.7,  det: 4, ext: false, seed: 3563 },
      { x: 12.8,  y: 1.0,  z: 9.0,   sx: 3.4, sy: 3.0, sz: 3.2, ry: -0.7, det: 4, ext: false, seed: 3581 }
    ];

    mountainMassifs.forEach(function (mf) {
      var g = buildCaveRockChunkGeometry(THREE, {
        detail: mf.det,
        scaleX: mf.sx,
        scaleY: mf.sy,
        scaleZ: mf.sz,
        flatTop: mf.flat || 0.08,
        jagged: 0.32,
        seed: mf.seed,
        uvScale: 0.18,
        isExterior: !!mf.ext
      }, utils);
      geos.push(g);
      var m = new THREE.Mesh(g, mats.caveRockMat);
      m.position.set(mf.x, mf.y, mf.z);
      m.rotation.y = mf.ry;
      m.castShadow = true;
      m.receiveShadow = true;
      group.add(m);
    });

    /* --- C. GIANT HANGING STALACTITES (26) & INTERIOR STALAGMITES (16) --- */
    function buildMineralDripGeometry(rBase, height, isInverted, seed) {
      var g = new THREE.CylinderGeometry(isInverted ? rBase : 0.03, isInverted ? 0.03 : rBase, height, 10, 6);
      var p = g.attributes.position;
      for (var i = 0; i < p.count; i++) {
        var x = p.getX(i), y = p.getY(i), z = p.getZ(i);
        var ang = Math.atan2(z, x);
        var rib = 1.0 + Math.sin(ang * 4.0 + y * 2.0 + seed) * 0.24;
        var taper = 1.0 + (utils.fbm2D(x * 2.2 + seed, y * 1.2, 2, seed) - 0.5) * 0.32;
        p.setXYZ(i, x * rib * taper, y, z * rib * taper);
      }
      utils.recomputeBoxProjectedUVs(THREE, g, 0.45);
      geos.push(g);
      return g;
    }

    var stalactiteSpecs = [
      // Hanging majestically from Gufa Dwar Gate Arch (y = 8.8..9.6m, z = -16.2m)
      { x: -5.4, y: 8.6,  z: -16.0, r: 0.38, h: 2.2 },
      { x: -3.2, y: 9.4,  z: -16.2, r: 0.34, h: 1.9 },
      { x: 0.4,  y: 9.8,  z: -16.2, r: 0.32, h: 1.7 },
      { x: 3.4,  y: 9.3,  z: -16.1, r: 0.36, h: 2.0 },
      { x: 5.5,  y: 8.5,  z: -15.9, r: 0.40, h: 2.3 },

      // Spanning the 32m x 34m Cavern Ceiling Vault!
      { x: -8.6, y: 11.2, z: -10.5, r: 0.44, h: 2.8 },
      { x: -4.0, y: 12.6, z: -10.2, r: 0.36, h: 2.3 },
      { x: 4.2,  y: 12.6, z: -10.4, r: 0.36, h: 2.2 },
      { x: 8.8,  y: 11.0, z: -10.0, r: 0.44, h: 2.8 },
      { x: -10.4,y: 10.6, z: -4.2,  r: 0.48, h: 3.1 },
      { x: -5.2, y: 13.0, z: -4.0,  r: 0.36, h: 2.4 },
      { x: 0.0,  y: 13.5, z: -4.5,  r: 0.34, h: 2.1 },
      { x: 5.4,  y: 13.0, z: -3.8,  r: 0.36, h: 2.4 },
      { x: 10.6, y: 10.5, z: -4.0,  r: 0.48, h: 3.0 },
      { x: -10.8,y: 10.6, z: 2.5,   r: 0.46, h: 2.9 },
      { x: -4.8, y: 13.2, z: 2.8,   r: 0.36, h: 2.3 },
      { x: 4.6,  y: 13.2, z: 2.6,   r: 0.36, h: 2.3 },
      { x: 10.8, y: 10.6, z: 2.4,   r: 0.46, h: 3.0 },
      { x: -9.2, y: 11.0, z: 8.8,   r: 0.44, h: 2.8 },
      { x: -3.6, y: 12.8, z: 9.2,   r: 0.38, h: 2.4 },
      { x: 3.8,  y: 12.8, z: 9.0,   r: 0.38, h: 2.4 },
      { x: 9.4,  y: 10.9, z: 8.8,   r: 0.44, h: 2.8 },
      { x: -4.2, y: 9.6,  z: 14.2,  r: 0.40, h: 2.5 },
      { x: 0.2,  y: 10.2, z: 14.6,  r: 0.42, h: 2.6 },
      { x: 4.4,  y: 9.5,  z: 14.2,  r: 0.40, h: 2.5 }
    ];

    stalactiteSpecs.forEach(function (st, idx) {
      var sg = buildMineralDripGeometry(st.r, st.h, true, 4100 + idx * 17);
      var sm = new THREE.Mesh(sg, mats.stalactiteMat);
      sm.position.set(st.x, st.y - st.h * 0.42, st.z);
      sm.castShadow = true;
      sm.receiveShadow = true;
      group.add(sm);
    });

    var stalagmiteSpecs = [
      { x: -8.8,  y: 0.0, z: -13.8, r: 0.52, h: 2.2 },
      { x: 8.9,   y: 0.0, z: -13.6, r: 0.54, h: 2.3 },
      { x: -11.6, y: 0.0, z: -8.2,  r: 0.58, h: 2.5 },
      { x: 11.7,  y: 0.0, z: -8.0,  r: 0.56, h: 2.4 },
      { x: -12.4, y: 0.0, z: -1.8,  r: 0.52, h: 2.2 },
      { x: 12.5,  y: 0.0, z: -1.4,  r: 0.54, h: 2.3 },
      { x: -11.8, y: 0.0, z: 5.2,   r: 0.56, h: 2.4 },
      { x: 11.9,  y: 0.0, z: 5.4,   r: 0.56, h: 2.4 },
      { x: -9.6,  y: 0.0, z: 11.2,  r: 0.50, h: 2.1 },
      { x: 9.8,   y: 0.0, z: 11.0,  r: 0.52, h: 2.2 },
      { x: -5.4,  y: 0.0, z: 14.5,  r: 0.46, h: 1.9 },
      { x: 5.6,   y: 0.0, z: 14.4,  r: 0.46, h: 1.9 }
    ];

    stalagmiteSpecs.forEach(function (smSpec, idx) {
      var mg = buildMineralDripGeometry(smSpec.r, smSpec.h, false, 4500 + idx * 19);
      var mm = new THREE.Mesh(mg, mats.stalactiteMat);
      mm.position.set(smSpec.x, smSpec.y + smSpec.h * 0.42, smSpec.z);
      mm.castShadow = true;
      mm.receiveShadow = true;
      group.add(mm);
    });

    return group;
  }

  /* --------------------------------------------------------------------------
   * 4. CAVERN BEDROCK + EPIC SURYA-LEAP LAUNCH CLIFF PROMONTORY + 680m VALLEY
   * -------------------------------------------------------------------------- */
  function buildCavernBaseAndLaunchCliff(THREE, mats, utils, geos) {
    var group = new THREE.Group();
    group.name = 'Gufa_Base_And_Surya_Leap_Cliff';

    /* --- A. MASSIVE CAVERN FOUNDATION & MOUNTAIN BEDROCK (Under 34m Cave) --- */
    var baseGeo = new THREE.CylinderGeometry(24.0, 38.0, 38.0, 64, 16, false);
    var bPos = baseGeo.attributes.position;

    for (var i = 0; i < bPos.count; i++) {
      var x = bPos.getX(i), y = bPos.getY(i), z = bPos.getZ(i);
      var ang = Math.atan2(z, x);

      if (y > 18.4) {
        var rDist = Math.sqrt(x * x + z * z);
        var innerFlat = smoothstep(14.5, 22.0, rDist);
        var rimRugged = (utils.fbm2D(x * 0.18, z * 0.18, 3, 5101) - 0.4) * 1.8 * innerFlat;
        bPos.setXYZ(i, x, (-0.18 + rimRugged) + 19.0, z);
      } else {
        var dFrac = clamp01((19.0 - y) / 38.0);
        var crag = utils.ridgedFbm2D(Math.cos(ang) * 3.2 + dFrac * 1.5, Math.sin(ang) * 3.2 + y * 0.12, 3, 5129);
        var flare = 1.0 + (crag - 0.44) * 0.28 * dFrac;
        bPos.setXYZ(i, x * flare, y, z * flare);
      }
    }

    utils.recomputeBoxProjectedUVs(THREE, baseGeo, 0.16);
    applyCaveVertexColors(THREE, baseGeo, {
      isExterior: true,
      minY: -38.0,
      maxY: 2.0,
      fbm2D: utils.fbm2D,
      seed: 5171
    });
    geos.push(baseGeo);

    var baseMesh = new THREE.Mesh(baseGeo, mats.caveRockMat);
    baseMesh.position.set(0, -19.0, 1.0);
    baseMesh.receiveShadow = true;
    baseMesh.castShadow = true;
    group.add(baseMesh);

    /* --- B. EPIC JUTTING SUNRISE LAUNCH CLIFF PROMONTORY (z = -16.5m -> -35.5m!) ---
     *    Walk straight out of the Gufa Dwar Gate onto this dramatic flat-topped
     *    cliff overlook (recessed at y=-0.16m beneath our flush y=0.000m stone
     *    cliff runway in 05c!) plunging -40m down into the sunlit dawn valley! --- */
    var cliffGeo = new THREE.CylinderGeometry(11.5, 22.0, 40.0, 56, 20, false);
    var cPos = cliffGeo.attributes.position;

    for (var j = 0; j < cPos.count; j++) {
      var cx = cPos.getX(j), cy = cPos.getY(j), cz = cPos.getZ(j);
      var cAng = Math.atan2(cz, cx);

      if (cy > 19.4) {
        // Stretch forward along -Z to form a proud prow-shaped mountain cliff ledge!
        var prowZ = cz * 1.15;
        var edgeDist = Math.sqrt(cx * cx * 1.15 + prowZ * prowZ * 0.72);
        var cliffLip = smoothstep(8.2, 12.2, edgeDist) * 1.85;
        var nEdge = (utils.ridgedFbm2D(cx * 0.25, cz * 0.25, 3, 5209) - 0.4) * 0.75 * smoothstep(6.2, 11.5, edgeDist);
        var topY = -0.16 - cliffLip + nEdge;
        cPos.setXYZ(j, cx, topY + 20.0, prowZ);
      } else {
        var cDepth = clamp01((20.0 - cy) / 40.0);
        var cCrag = utils.ridgedFbm2D(Math.cos(cAng) * 3.5 + cDepth * 1.6, Math.sin(cAng) * 3.5 + cy * 0.14, 4, 5233);
        var cArete = Math.abs(Math.cos(cAng * 3.5 + cDepth * 1.3)) * 0.20 * cDepth;
        var cFlare = 1.0 + cArete + (cCrag - 0.42) * 0.30 * (0.18 + cDepth * 0.90);
        cPos.setXYZ(j, cx * cFlare, cy, cz * 1.15 * cFlare);
      }
    }

    utils.recomputeBoxProjectedUVs(THREE, cliffGeo, 0.18);
    applyCaveVertexColors(THREE, cliffGeo, {
      isExterior: true,
      minY: -38.0,
      maxY: 2.0,
      fbm2D: utils.fbm2D,
      seed: 5279
    });
    geos.push(cliffGeo);

    var cliffMesh = new THREE.Mesh(cliffGeo, mats.caveRockMat);
    cliffMesh.position.set(0, -20.0, -24.2); // Spans cleanly from z=-11m out to dramatic prow tip at z=-36.5m!
    cliffMesh.castShadow = true;
    cliffMesh.receiveShadow = true;
    group.add(cliffMesh);

    // Flanking Rugged Cliff Rim Boulders framing the Launch Cliff flanks (leaving center leap nose clear!)
    var cliffBoulders = [
      { x: -8.6,  y: -0.6, z: -22.5, sx: 2.8, sy: 1.9, sz: 2.6, ry: 0.4,  seed: 5401 },
      { x: 8.7,   y: -0.6, z: -22.2, sx: 2.8, sy: 1.9, sz: 2.6, ry: -0.4, seed: 5419 },
      { x: -7.6,  y: -0.9, z: -29.2, sx: 2.4, sy: 1.5, sz: 2.2, ry: 0.7,  seed: 5437 },
      { x: 7.7,   y: -0.9, z: -29.0, sx: 2.4, sy: 1.5, sz: 2.2, ry: -0.7, seed: 5453 }
    ];
    cliffBoulders.forEach(function (cb) {
      var cg = buildCaveRockChunkGeometry(THREE, {
        detail: 4, scaleX: cb.sx, scaleY: cb.sy, scaleZ: cb.sz,
        flatTop: 0.28, jagged: 0.30, seed: cb.seed, uvScale: 0.30, isExterior: true
      }, utils);
      geos.push(cg);
      var cm = new THREE.Mesh(cg, mats.caveRockMat);
      cm.position.set(cb.x, cb.y, cb.z);
      cm.rotation.y = cb.ry;
      cm.castShadow = true;
      cm.receiveShadow = true;
      group.add(cm);
    });

    /* --- C. 680m x 680m MISTY DAWN FOREST VALLEY BELOW LAUNCH CLIFF --- */
    var valGeo = new THREE.PlaneGeometry(680, 680, 76, 76);
    valGeo.rotateX(-Math.PI * 0.5);
    var vPos = valGeo.attributes.position;
    for (var k = 0; k < vPos.count; k++) {
      var vx = vPos.getX(k), vz = vPos.getZ(k);
      var distC = Math.sqrt(vx * vx + vz * vz);
      var hills = utils.fbm2D(vx * 0.008, vz * 0.008, 4, 5303) * 18.0;
      var rim = smoothstep(105.0, 290.0, distC) * 26.0;
      vPos.setY(k, -38.5 + hills + rim);
    }
    utils.recomputeBoxProjectedUVs(THREE, valGeo, 0.058);
    applyCaveVertexColors(THREE, valGeo, {
      isExterior: true,
      minY: -40.0,
      maxY: 2.0,
      fbm2D: utils.fbm2D,
      seed: 5333
    });
    geos.push(valGeo);

    var valMesh = new THREE.Mesh(valGeo, mats.caveMossEarthMat);
    valMesh.receiveShadow = true;
    group.add(valMesh);

    /* --- D. 360° DAWN HIMALAYAN HORIZON PEAKS (V-Notch directly ahead of Cliff!) --- */
    var dawnPeaks = [
      { x: -88,  y: -14, z: -124, rx: 48, rz: 38, h: 72, ry: 0.48,  seed: 6101 },
      { x: 90,   y: -14, z: -120, rx: 48, rz: 38, h: 74, ry: -0.50, seed: 6133 },
      { x: -46,  y: -16, z: -182, rx: 50, rz: 36, h: 58, ry: 0.25,  seed: 6217 },
      { x: 48,   y: -16, z: -178, rx: 50, rz: 36, h: 60, ry: -0.28, seed: 6241 },
      { x: -135, y: -15, z: -52,  rx: 52, rz: 42, h: 68, ry: 0.95,  seed: 6161 },
      { x: 138,  y: -15, z: -48,  rx: 52, rz: 42, h: 70, ry: -0.90, seed: 6193 },
      { x: -132, y: -15, z: 54,   rx: 52, rz: 42, h: 66, ry: 1.75,  seed: 6271 },
      { x: 134,  y: -15, z: 56,   rx: 52, rz: 42, h: 68, ry: -1.70, seed: 6299 },
      { x: -78,  y: -15, z: 136,  rx: 52, rz: 40, h: 66, ry: 2.38,  seed: 6323 },
      { x: 82,   y: -15, z: 134,  rx: 52, rz: 40, h: 68, ry: -2.42, seed: 6353 },
      { x: 0,    y: -16, z: 158,  rx: 56, rz: 42, h: 74, ry: 3.10,  seed: 6379 }
    ];

    dawnPeaks.forEach(function (pk, idx) {
      var pGeo = buildDawnMountainGeometry(THREE, {
        detail: 4,
        radiusX: pk.rx,
        radiusZ: pk.rz,
        height: pk.h,
        baseDrop: 38.0,
        ridgeCount: 6,
        ridgeSharp: 0.58,
        asymX: idx % 2 === 0 ? 0.16 : -0.16,
        asymZ: -0.10,
        seed: pk.seed,
        uvScale: 0.10
      }, utils);
      geos.push(pGeo);

      var pm = new THREE.Mesh(pGeo, mats.caveRockMat);
      pm.position.set(pk.x, pk.y, pk.z);
      pm.rotation.y = pk.ry;
      group.add(pm);
    });

    return group;
  }

  /* --------------------------------------------------------------------------
   * 5. MASTER TERRAIN BUILDER + SHARED 3X SCALE ANCHORS FOR 05c & 05d
   * -------------------------------------------------------------------------- */
  function build(THREE, texKit) {
    var root = new THREE.Group();
    root.name = 'Gufa_Complete_Terrain_System';
    var geos = [];
    var mats = texKit.mats;
    var utils = texKit.utils;

    var vaultGroup = buildCompleteCavernAndMountain(THREE, mats, utils, geos);
    root.add(vaultGroup);
    root.add(buildCavernBaseAndLaunchCliff(THREE, mats, utils, geos));

    var anchors = {
      stageTopY: 0.0,
      stageRadius: 7.4,
      gateZ: -16.5,
      cliffTipZ: -33.2,

      janmAasan: { x: 0.0, y: 0.0, z: -0.4 },
      // Sacred Pranava / Shivling Sanctum tucked against the Rear-Left Cave Wall!
      pranavaAlcove: { x: -7.6, y: 0.0, z: 9.8, rotY: 0.65 },
      // Sunlit Shilalekh Monument near inside-right Gufa Dwar Gate pilaster!
      brandStele: { x: 6.8, y: 0.0, z: -11.4, rotY: -0.52 },
      fruitBasketSpot: { x: 3.4, y: 0.0, z: -2.4 },
      // Dramatic Cliff-Edge Leap Altar Stone at the very prow of the Launch Cliff!
      cliffLeapSpot: { x: 0.0, y: 0.0, z: -32.2 },

      // 10 Carved Cave & Gate Diya Pillars lining the 34m Cavern + Cliff Threshold!
      diyaNiches: [
        { x: -7.8,  y: 0.0, z: -13.2, rotY: 0.55,  h: 0.96 },
        { x: 7.8,   y: 0.0, z: -13.2, rotY: -0.55, h: 0.96 },
        { x: -10.8, y: 0.0, z: -5.2,  rotY: 1.35,  h: 0.92 },
        { x: 10.8,  y: 0.0, z: -5.0,  rotY: -1.35, h: 0.92 },
        { x: -11.2, y: 0.0, z: 3.4,   rotY: 1.65,  h: 0.90 },
        { x: 11.2,  y: 0.0, z: 3.6,   rotY: -1.65, h: 0.90 },
        { x: -8.2,  y: 0.0, z: 11.8,  rotY: 2.35,  h: 0.90 },
        { x: 8.2,   y: 0.0, z: 11.6,  rotY: -2.35, h: 0.90 },
        // Outdoor Cliffside Torches flanking the Gufa Dwar Gate & Cliff Path!
        { x: -5.8,  y: 0.0, z: -18.2, rotY: 0.25,  h: 1.05 },
        { x: 5.8,   y: 0.0, z: -18.2, rotY: -0.25, h: 1.05 }
      ],

      // 13 Grand Hanging Forest Vines across the 13m x 9.6m Gufa Dwar Gate Arch!
      vineSpots: [
        { x: -5.6, y: 8.1, z: -16.2, len: 3.4, w: 1.40, phase: 0.2 },
        { x: -4.2, y: 8.8, z: -16.3, len: 2.8, w: 1.25, phase: 0.9 },
        { x: -2.6, y: 9.3, z: -16.4, len: 2.2, w: 1.20, phase: 1.7 },
        { x: -0.8, y: 9.5, z: -16.5, len: 1.9, w: 1.15, phase: 2.4 },
        { x: 1.1,  y: 9.4, z: -16.5, len: 2.0, w: 1.15, phase: 3.1 },
        { x: 2.8,  y: 9.2, z: -16.4, len: 2.3, w: 1.22, phase: 3.9 },
        { x: 4.4,  y: 8.7, z: -16.3, len: 2.9, w: 1.28, phase: 4.6 },
        { x: 5.7,  y: 7.9, z: -16.1, len: 3.5, w: 1.42, phase: 5.4 },
        { x: -6.4, y: 6.4, z: -15.6, len: 3.1, w: 1.30, phase: 1.2 },
        { x: 6.5,  y: 6.3, z: -15.5, len: 3.1, w: 1.30, phase: 4.1 }
      ],

      // 14 Embedded Glowing Amber-Quartz Crystal Clusters inside the 34m Cavern!
      crystalSpots: [
        { x: -11.4, y: 2.2, z: -11.2, rotZ: -0.45, scale: 1.15 },
        { x: -12.6, y: 4.2, z: -5.8,  rotZ: -0.60, scale: 1.05 },
        { x: -13.2, y: 3.4, z: 1.2,   rotZ: -0.42, scale: 1.10 },
        { x: -10.8, y: 3.8, z: 8.4,   rotZ: -0.52, scale: 1.15 },
        { x: -4.6,  y: 2.8, z: 14.8,  rotZ: -0.35, scale: 1.05 },
        { x: 11.4,  y: 2.4, z: -10.8, rotZ: 0.48,  scale: 1.10 },
        { x: 12.8,  y: 4.5, z: -4.8,  rotZ: 0.58,  scale: 1.05 },
        { x: 13.0,  y: 3.2, z: 2.4,   rotZ: 0.42,  scale: 1.10 },
        { x: 10.6,  y: 3.6, z: 8.8,   rotZ: 0.50,  scale: 1.15 },
        { x: 4.8,   y: 2.6, z: 14.6,  rotZ: 0.36,  scale: 1.05 },
        { x: -7.8,  y: 7.4, z: -13.6, rotZ: -0.82, scale: 0.95 },
        { x: 7.9,   y: 7.3, z: -13.4, rotZ: 0.80,  scale: 0.95 }
      ],

      // Lush Exterior Forest Trees crowning Mountain Peak & Flanking the Launch Cliff!
      exteriorTrees: [
        // Flanking the Launch Cliff Edge (clear of central z=-16..-35 leap corridor!)
        { x: -11.4, y: -0.8, z: -21.0, scale: 1.38, seed: 7101 },
        { x: 11.6,  y: -0.8, z: -20.8, scale: 1.40, seed: 7127 },
        { x: -10.2, y: -1.4, z: -28.5, scale: 1.28, seed: 7153 },
        { x: 10.4,  y: -1.4, z: -28.2, scale: 1.30, seed: 7179 },
        // Lower cliff slopes & mountain brow crowning the cave roof!
        { x: -16.8, y: -4.5, z: -24.5, scale: 1.55, seed: 7199 },
        { x: 17.0,  y: -4.4, z: -24.0, scale: 1.55, seed: 7219 },
        { x: -11.5, y: 12.6, z: -12.0, scale: 1.30, seed: 7241 },
        { x: 11.8,  y: 12.5, z: -11.6, scale: 1.32, seed: 7267 },
        { x: -6.5,  y: 17.6, z: -2.5,  scale: 1.35, seed: 7289 },
        { x: 7.2,   y: 16.8, z: 4.5,   scale: 1.38, seed: 7307 }
      ],

      // Dawn Ferns inside Cave Margins, Gate Threshold & Launch Cliff Edges!
      fernSpots: [
        { x: -6.8,  y: -0.05, z: -15.6, scale: 1.25, rotY: 0.3 },
        { x: 6.9,   y: -0.05, z: -15.4, scale: 1.25, rotY: -0.3 },
        { x: -5.4,  y: -0.05, z: -21.2, scale: 1.22, rotY: 0.6 },
        { x: 5.5,   y: -0.05, z: -21.0, scale: 1.22, rotY: -0.6 },
        { x: -6.0,  y: -0.08, z: -27.4, scale: 1.26, rotY: 0.8 },
        { x: 6.1,   y: -0.08, z: -27.2, scale: 1.26, rotY: -0.8 },
        { x: -4.8,  y: -0.10, z: -32.2, scale: 1.18, rotY: 0.5 },
        { x: 4.9,   y: -0.10, z: -32.0, scale: 1.18, rotY: -0.5 },
        { x: -9.8,  y: -0.05, z: -6.8,  scale: 1.12, rotY: 1.2 },
        { x: 9.8,   y: -0.05, z: -6.6,  scale: 1.12, rotY: -1.2 },
        { x: -9.5,  y: -0.05, z: 6.2,   scale: 1.12, rotY: 1.8 },
        { x: 9.6,   y: -0.05, z: 6.4,   scale: 1.12, rotY: -1.8 }
      ]
    };

    function dispose() {
      for (var i = 0; i < geos.length; i++) {
        if (geos[i] && typeof geos[i].dispose === 'function') geos[i].dispose();
      }
      if (vaultGroup && vaultGroup._extraMat) vaultGroup._extraMat.dispose();
      geos.length = 0;
    }

    return {
      group: root,
      anchors: anchors,
      dispose: dispose
    };
  }

  /* --------------------------------------------------------------------------
   * 6. REGISTER SUBMODULE (Acode HTTP + MT Manager Auto-Loader Compatible!)
   * -------------------------------------------------------------------------- */
  var api = {
    version: '2.0.0',
    build: build
  };

  STUDIO._GufaTerrain = api;

  if (typeof STUDIO.registerModule === 'function') {
    STUDIO.registerModule('world_05b_gufa_terrain', api);
  } else if (STUDIO.events && typeof STUDIO.events.emit === 'function') {
    STUDIO.events.emit('module:registered', { id: 'world_05b_gufa_terrain', module: api });
  }
})(window);