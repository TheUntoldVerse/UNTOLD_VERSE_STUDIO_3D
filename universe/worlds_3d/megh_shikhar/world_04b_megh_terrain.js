/* ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO
 * WORLD #4: MEGH-SHIKHAR PARVAT — SHANT HIMALAYAN MONSOON-CLOUD PEAK
 * FILE 2 OF 5: world_04b_megh_terrain.js (v2.0 — Jagged Himalayan Gorge)
 * ----------------------------------------------------------------------------
 * Path: universe/worlds_3d/megh_shikhar/world_04b_megh_terrain.js
 * Namespace: STUDIO._MeghTerrain
 *
 * EXTREME GEOLOGICAL & SCALE UPGRADES OVER v1.0:
 *   • Sharp Concave-Swept Jagged Himalayan Massifs (NO chubby potato domes!)
 *     with asymmetric twin-crest ridges, steep couloirs & deep monsoon slate!
 *   • Grand V-Shaped Open Valley Gorge behind center (z < -12m) revealing
 *     multi-kilometer receding mountain depth behind Mata Anjana!
 *   • 580m x 580m Alpine Forest Valley (alpineTurfMat -> ZERO wavy stripes!)
 *     + Infinite Sinuous River Bed extending ±265m behind mountain spurs!
 *   • Stratified Craggy Slate Rim Aprons & Stepped Wet Waterfall Ledges
 *     (ZERO green play-doh cushions & ZERO shiny black bowling-ball blobs!)
 *   • 100% Vertex-Welded Smooth Geometry (toIndexedSmoothGeometry)
 * ============================================================================ */
(function (global) {
  'use strict';

  var STUDIO = global.UNTOLD_STUDIO;
  if (!STUDIO) {
    throw new Error('[world_04b_megh_terrain] UNTOLD_STUDIO core not loaded!');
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

  function distToPolyline2D(px, pz, pts) {
    var minD = 999999;
    for (var i = 0; i < pts.length - 1; i++) {
      var ax = pts[i].x, az = pts[i].z;
      var bx = pts[i + 1].x, bz = pts[i + 1].z;
      var dx = bx - ax, dz = bz - az;
      var len2 = dx * dx + dz * dz;
      var t = len2 > 0.0001 ? clamp01(((px - ax) * dx + (pz - az) * dz) / len2) : 0;
      var cx = ax + dx * t, cz = az + dz * t;
      var d = Math.sqrt((px - cx) * (px - cx) + (pz - cz) * (pz - cz));
      if (d < minD) minD = d;
    }
    return minD;
  }

  /* --------------------------------------------------------------------------
   * 1. RICH MOODY MONSOON-CLOUD HIMALAYAN VERTEX GRADING (Deep Contrast!)
   * -------------------------------------------------------------------------- */
  function applyMonsoonAltitudeColors(THREE, geo, opts) {
    geo.computeVertexNormals();
    var pos = geo.attributes.position;
    var nrm = geo.attributes.normal;
    var count = pos.count;
    var colors = new Float32Array(count * 3);

    var minY = opts.minY !== undefined ? opts.minY : -34;
    var maxY = opts.maxY !== undefined ? opts.maxY : 68;
    var mossBias = opts.mossBias !== undefined ? opts.mossBias : 0.65;
    var valleyGreenBias = opts.valleyGreenBias !== undefined ? opts.valleyGreenBias : 0.85;
    var fbm2D = opts.fbm2D;
    var seed = opts.seed || 701;

    // Deep atmospheric Monsoon-Cloud Slate & Himalayan Pine Forest Palette (NO washed-out grey!)
    var cValleyDeep = [0.16, 0.28, 0.17];
    var cMoss = [0.24, 0.40, 0.21];
    var cSlateDark = [0.24, 0.29, 0.37];
    var cMonsoonMid = [0.38, 0.44, 0.54];
    var cCloudCrest = [0.56, 0.62, 0.72];

    for (var i = 0; i < count; i++) {
      var x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      var ny = nrm.getY(i), nx = nrm.getX(i);

      var hNorm = clamp01((y - minY) / Math.max(1.0, maxY - minY));
      var patch = fbm2D(x * 0.042 + z * 0.024, y * 0.045, 3, seed);
      var microTint = (patch - 0.5) * 0.09;

      var r, g, b;
      if (hNorm < 0.26) {
        var t0 = smoothstep(0.0, 0.26, hNorm);
        var grMix = lerp(cValleyDeep[0], cSlateDark[0], t0);
        var ggMix = lerp(cValleyDeep[1], cSlateDark[1], t0);
        var gbMix = lerp(cValleyDeep[2], cSlateDark[2], t0);
        r = lerp(cSlateDark[0], grMix, valleyGreenBias);
        g = lerp(cSlateDark[1], ggMix, valleyGreenBias);
        b = lerp(cSlateDark[2], gbMix, valleyGreenBias);
      } else if (hNorm < 0.72) {
        var t1 = smoothstep(0.26, 0.72, hNorm);
        r = lerp(cSlateDark[0], cMonsoonMid[0], t1);
        g = lerp(cSlateDark[1], cMonsoonMid[1], t1);
        b = lerp(cSlateDark[2], cMonsoonMid[2], t1);
      } else {
        var t2 = smoothstep(0.72, 1.0, hNorm);
        r = lerp(cMonsoonMid[0], cCloudCrest[0], t2);
        g = lerp(cMonsoonMid[1], cCloudCrest[1], t2);
        b = lerp(cMonsoonMid[2], cCloudCrest[2], t2);
      }

      // Lush emerald alpine moss clinging naturally to upward-facing benches & wet shelves
      var shelfMask = smoothstep(0.42, 0.82, ny) * (1.0 - smoothstep(0.54, 0.88, hNorm)) * mossBias;
      var mossNoise = smoothstep(0.26, 0.72, patch);
      var mBlend = clamp01(shelfMask * (0.38 + mossNoise * 0.62));
      r = lerp(r, cMoss[0], mBlend);
      g = lerp(g, cMoss[1], mBlend);
      b = lerp(b, cMoss[2], mBlend);

      // Subtle grazing sun-rim highlight on (-X) crests + deeper gully occlusion on steep drops
      var sunEdge = clamp01(-nx * 0.52 + ny * 0.38) * (0.04 + hNorm * 0.14);
      var steepShade = (1.0 - clamp01(ny)) * 0.06;

      colors[i * 3] = Math.max(0.12, Math.min(0.95, r + microTint + sunEdge - steepShade));
      colors[i * 3 + 1] = Math.max(0.14, Math.min(0.96, g + microTint * 0.9 + sunEdge * 0.95 - steepShade));
      colors[i * 3 + 2] = Math.max(0.15, Math.min(1.00, b + microTint * 0.8 + sunEdge * 0.85 - steepShade * 0.7));
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return geo;
  }

  /* --------------------------------------------------------------------------
   * 2. SHARP CONCAVE-SWEPT HIMALAYAN JAGGED MASSIF GENERATOR (NO Chubby Domes!)
   * -------------------------------------------------------------------------- */
  function buildMonsoonPeakGeometry(THREE, cfg, utils) {
    var detail = cfg.detail || 4;
    var geo = makeSmoothUnitSphere(THREE, detail, utils);
    var pos = geo.attributes.position;

    var rx = cfg.radiusX || 38, rz = cfg.radiusZ || 32, height = cfg.height || 68;
    var baseDrop = cfg.baseDrop || 36, seed = cfg.seed || 1001;
    var ridgeCount = cfg.ridgeCount || 6, ridgeSharp = cfg.ridgeSharp || 0.62;
    var crestSpan = cfg.crestSpan || 0.45;
    var asymX = cfg.asymmetryX || 0.22, asymZ = cfg.asymmetryZ || -0.14;

    for (var i = 0; i < pos.count; i++) {
      var ux = pos.getX(i), uy = pos.getY(i), uz = pos.getZ(i);
      var horizR = Math.sqrt(ux * ux + uz * uz);
      var ang = Math.atan2(uz, ux);

      if (uy >= -0.12) {
        var hFrac = clamp01((uy + 0.12) / 1.12);

        // CONCAVE sweeping Himalayan spire taper (wide mountain foothills -> sharp knife-edge apex!)
        var radialTaper = Math.pow(1.0 - hFrac * 0.88, 1.36);

        // Sharp angular arête ridge ribs & deep vertical couloir gullies
        var areteWave = Math.abs(Math.cos(ang * ridgeCount * 0.5 + seed * 0.23 + hFrac * 1.45));
        var arete = Math.pow(areteWave, 1.85) * ridgeSharp * (1.0 - hFrac * 0.22);
        var couloir = Math.pow(1.0 - areteWave, 2.2) * 0.18 * (1.0 - hFrac * 0.35);

        // Jagged fractured cliff strata & asymmetric secondary shoulder crest
        var nRidged = utils.ridgedFbm2D(ux * 2.8 + seed * 0.15, uz * 2.8 - uy * 1.9, 4, seed);
        var nBroad = utils.fbm2D(ux * 1.3 - seed * 0.11, uz * 1.3 + uy * 1.2, 3, seed + 47);
        var crag = (nRidged - 0.45) * 0.34;
        var ridgeElong = 1.0 + Math.cos(ang * 2.0 + seed * 0.37) * crestSpan * (0.35 + hFrac * 0.65);

        var radScale = Math.max(0.06, (radialTaper * ridgeElong + arete * 0.38 - couloir + crag * 0.22) * (0.86 + nBroad * 0.28));
        var dirX = ux / Math.max(0.001, horizR);
        var dirZ = uz / Math.max(0.001, horizR);

        // Secondary shoulder spur giving authentic multi-crest Himalayan silhouette!
        var twinShoulder = Math.max(0, Math.sin(ang * 1.0 + seed * 0.7)) * 0.18 * hFrac * (1.0 - hFrac);

        var px = dirX * horizR * rx * radScale + hFrac * hFrac * rx * asymX;
        var pz = dirZ * horizR * rz * radScale + hFrac * hFrac * rz * asymZ;
        var py = -baseDrop * 0.28 + (Math.pow(hFrac, 0.96) + twinShoulder) * height * (0.84 + nRidged * 0.28) + crag * height * 0.12;

        pos.setXYZ(i, px, py, pz);
      } else {
        var dFrac = clamp01((-uy - 0.12) / 0.88);
        var nBase = utils.fbm2D(ux * 1.9, uz * 1.9, 3, seed + 97);
        var skirtSpread = 1.08 + dFrac * 0.46 + (nBase - 0.5) * 0.24;
        pos.setXYZ(i, ux * rx * skirtSpread, -baseDrop * (0.28 + dFrac * 0.94), uz * rz * skirtSpread);
      }
    }

    utils.recomputeBoxProjectedUVs(THREE, geo, cfg.uvScale || 0.11);
    applyMonsoonAltitudeColors(THREE, geo, {
      minY: -baseDrop * 0.95,
      maxY: height * 0.92,
      mossBias: cfg.mossBias !== undefined ? cfg.mossBias : 0.60,
      valleyGreenBias: cfg.valleyGreenBias !== undefined ? cfg.valleyGreenBias : 0.85,
      fbm2D: utils.fbm2D,
      seed: seed + 19
    });
    return geo;
  }

  /* --------------------------------------------------------------------------
   * 3. CRAGGY ANGULAR HIMALAYAN SLATE BOULDER & TERRACE LEDGE GENERATOR
   *    (Sharp Faceted Slate Cleavage -> ZERO Smooth Play-Doh/Bowling Blobs!)
   * -------------------------------------------------------------------------- */
  function buildCraggySlateGeometry(THREE, cfg, utils) {
    var detail = cfg.detail !== undefined ? cfg.detail : 4;
    var geo = makeSmoothUnitSphere(THREE, detail, utils);
    var pos = geo.attributes.position;

    var sx = cfg.scaleX || 2.2, sy = cfg.scaleY || 1.4, sz = cfg.scaleZ || 1.9;
    var seed = cfg.seed || 2001, flatTop = cfg.flatTop || 0.0;
    var jagged = cfg.jagged !== undefined ? cfg.jagged : 0.28;

    for (var i = 0; i < pos.count; i++) {
      var ux = pos.getX(i), uy = pos.getY(i), uz = pos.getZ(i);
      var n1 = utils.fbm2D(ux * 2.1 + uy * 1.2, uz * 2.1 - uy * 0.9, 4, seed);
      var n2 = utils.ridgedFbm2D(ux * 3.4 - uz * 1.6, uy * 2.9 + ux * 1.1, 4, seed + 61);
      var ang = Math.atan2(uz, ux);

      // Angular fractured slate ledges (stepped planar facets, NOT balloon blobs!)
      var facet = Math.abs(Math.cos(ang * 2.5 + seed * 0.4)) * 0.16;
      var stepShelf = Math.floor((uy + 1.0) * 3.5) * 0.032 + (n2 - 0.5) * jagged;
      var rMul = 0.88 + (n1 - 0.45) * 0.34 + facet + stepShelf;

      var px = ux * sx * rMul;
      var py = uy * sy * (0.90 + (n2 - 0.45) * 0.28);
      var pz = uz * sz * rMul;

      if (flatTop > 0.01 && py > sy * (1.0 - flatTop)) {
        var cap = sy * (1.0 - flatTop);
        py = cap + (py - cap) * 0.22 + (n1 - 0.5) * 0.14;
      }
      if (uy < -0.25) {
        var rootSpread = 1.0 + (-uy - 0.25) * 0.32;
        px *= rootSpread;
        pz *= rootSpread;
      }
      pos.setXYZ(i, px, py, pz);
    }

    utils.recomputeBoxProjectedUVs(THREE, geo, cfg.uvScale || 0.38);
    if (cfg.vertexColored) {
      applyMonsoonAltitudeColors(THREE, geo, {
        minY: -sy * 1.15,
        maxY: sy * 1.15,
        mossBias: cfg.mossBias !== undefined ? cfg.mossBias : 0.72,
        valleyGreenBias: 0.16,
        fbm2D: utils.fbm2D,
        seed: seed + 113
      });
    }
    return geo;
  }

  /* --------------------------------------------------------------------------
   * 4. MEGH-SHIKHAR SUMMIT PROMONTORY, STRATIFIED LEDGES & STEPPED SPRING CRAG
   * -------------------------------------------------------------------------- */
  function buildSummitPromontory(THREE, mats, utils, geos) {
    var group = new THREE.Group();
    group.name = 'Megh_Shikhar_Summit_Promontory';

    /* --- A. COLOSSAL CENTRAL MONSOON-SLATE SUMMIT MASSIF --- */
    var sumGeo = new THREE.CylinderGeometry(11.6, 36.0, 38.0, 76, 30, false);
    var sPos = sumGeo.attributes.position;

    for (var i = 0; i < sPos.count; i++) {
      var x = sPos.getX(i), y = sPos.getY(i), z = sPos.getZ(i);
      var ang = Math.atan2(z, x);

      if (y > 18.4) {
        var worldZ = z + 0.6;
        var distStage = Math.sqrt(x * x + worldZ * worldZ);
        var edgeDrop = smoothstep(7.0, 11.6, distStage) * 1.25;
        var rearSlope = smoothstep(-6.6, -10.8, worldZ) * (1.0 - smoothstep(4.5, 9.8, Math.abs(x))) * 1.65;
        var cragRim = (utils.ridgedFbm2D(x * 0.24, z * 0.24, 3, 2101) - 0.35) * 0.52 * smoothstep(6.7, 10.8, distStage);
        var topWorldY = -0.18 - edgeDrop - rearSlope + cragRim;
        sPos.setXYZ(i, x, topWorldY + 19.0, z);
      } else {
        var depthFrac = clamp01((19.0 - y) / 38.0);
        var crag = utils.ridgedFbm2D(Math.cos(ang) * 3.4 + depthFrac * 1.7, Math.sin(ang) * 3.4 + y * 0.15, 4, 2113);
        var arete = Math.abs(Math.cos(ang * 4.0 + depthFrac * 1.6)) * 0.22 * depthFrac;
        var flare = 1.0 + arete + (crag - 0.42) * 0.34 * (0.18 + depthFrac * 0.92);
        var spurBoost = 1.0 + 0.24 * smoothstep(0.25, 0.9, Math.cos(ang * 2.0 + 0.7)) * depthFrac;
        sPos.setXYZ(i, x * flare * spurBoost, y, z * flare * spurBoost);
      }
    }

    utils.recomputeBoxProjectedUVs(THREE, sumGeo, 0.16);
    applyMonsoonAltitudeColors(THREE, sumGeo, {
      minY: -34.0,
      maxY: 2.0,
      mossBias: 0.72,
      valleyGreenBias: 0.62,
      fbm2D: utils.fbm2D,
      seed: 2137
    });
    geos.push(sumGeo);

    var sumMesh = new THREE.Mesh(sumGeo, mats.monsoonSlateMat);
    sumMesh.position.set(0, -19.0, 0.6);
    sumMesh.castShadow = true;
    sumMesh.receiveShadow = true;
    group.add(sumMesh);

    /* --- B. LEFT-FLANK SHARP MONSOON SPRING CRAG & STEPPED WATERFALL CLIFFS ---
     *    Replaced glossy rounded obsidian blobs with crisp angular stepped
     *    dark slate waterfall ledges & mossy flanking cliffs! --- */
    var cragGeo = buildMonsoonPeakGeometry(THREE, {
      detail: 4,
      radiusX: 12.0,
      radiusZ: 11.0,
      height: 19.5,
      baseDrop: 26.0,
      ridgeCount: 6,
      ridgeSharp: 0.56,
      crestSpan: 0.34,
      asymmetryX: -0.16,
      asymmetryZ: -0.10,
      seed: 2207,
      uvScale: 0.18,
      mossBias: 0.68,
      valleyGreenBias: 0.42
    }, utils);
    geos.push(cragGeo);

    var cragMesh = new THREE.Mesh(cragGeo, mats.monsoonSlateMat);
    cragMesh.position.set(-19.8, -3.2, -15.0);
    cragMesh.rotation.y = 0.52;
    cragMesh.castShadow = true;
    cragMesh.receiveShadow = true;
    group.add(cragMesh);

    // Craggy Stepped Wet-Slate Waterfall Ledges & Pool Cheek Walls (NO shiny blobs!)
    var springCheeks = [
      { x: -17.0, y: 4.5,  z: -13.6, sx: 2.6, sy: 3.2, sz: 2.2, ry: 0.4,  wet: true,  flat: 0.28, seed: 2301 },
      { x: -13.4, y: 4.2,  z: -12.6, sx: 2.2, sy: 2.8, sz: 1.9, ry: -0.5, wet: true,  flat: 0.30, seed: 2319 },
      { x: -15.6, y: 1.2,  z: -13.3, sx: 3.3, sy: 2.8, sz: 2.7, ry: 0.2,  wet: true,  flat: 0.38, seed: 2333 },
      { x: -14.2, y: -1.35,z: -10.8, sx: 2.8, sy: 1.4, sz: 2.5, ry: -0.3, wet: true,  flat: 0.42, seed: 2347 },
      { x: -10.3, y: -1.18,z: -9.8,  sx: 2.3, sy: 1.3, sz: 2.1, ry: 0.5,  wet: true,  flat: 0.40, seed: 2361 }
    ];
    springCheeks.forEach(function (sc) {
      var g = buildCraggySlateGeometry(THREE, {
        detail: 4, scaleX: sc.sx, scaleY: sc.sy, scaleZ: sc.sz,
        flatTop: sc.flat, jagged: 0.34, seed: sc.seed, uvScale: 0.42, vertexColored: false
      }, utils);
      geos.push(g);
      var m = new THREE.Mesh(g, sc.wet ? mats.wetBasaltMat : mats.monsoonSlateMat);
      m.position.set(sc.x, sc.y, sc.z);
      m.rotation.y = sc.ry;
      m.castShadow = true;
      m.receiveShadow = true;
      group.add(m);
    });

    /* --- C. WESTERN ASCENT SADDLE, SHRINE SPURS & STEPPED RIM SHELVES --- */
    var spurRocks = [
      // Western-left ascent ridge shoulder
      { x: -9.8,  y: -1.55, z: 6.2,   sx: 4.5, sy: 2.2, sz: 4.2, ry: 0.45,  flat: 0.38, seed: 2401 },
      { x: -13.2, y: -2.85, z: 8.6,   sx: 4.9, sy: 2.4, sz: 4.6, ry: -0.25, flat: 0.34, seed: 2417 },
      { x: -16.8, y: -4.40, z: 10.4,  sx: 5.3, sy: 2.8, sz: 5.0, ry: 0.30,  flat: 0.26, seed: 2437 },
      // Rear-left Vayu-Vedi Shrine Terrace Rock Spur
      { x: -8.6,  y: -1.15, z: -8.4,  sx: 4.7, sy: 2.3, sz: 4.2, ry: 0.38,  flat: 0.44, seed: 2459 },
      // Rear-right Shilalekh Stele Spur
      { x: 8.6,   y: -1.25, z: -7.4,  sx: 4.3, sy: 2.1, sz: 3.9, ry: -0.34, flat: 0.42, seed: 2477 },
      // Eastern-right forested Deodar & Burans crag buttress
      { x: 13.6,  y: -2.10, z: -2.8,  sx: 5.3, sy: 2.9, sz: 5.4, ry: -0.45, flat: 0.32, seed: 2497 },
      { x: 15.8,  y: -3.20, z: 4.2,   sx: 4.9, sy: 2.7, sz: 4.8, ry: 0.28,  flat: 0.28, seed: 2513 }
    ];

    spurRocks.forEach(function (sp) {
      var g = buildCraggySlateGeometry(THREE, {
        detail: 4, scaleX: sp.sx, scaleY: sp.sy, scaleZ: sp.sz,
        flatTop: sp.flat, jagged: 0.30, seed: sp.seed, uvScale: 0.28,
        vertexColored: true, mossBias: 0.78
      }, utils);
      geos.push(g);
      var m = new THREE.Mesh(g, mats.monsoonSlateMat);
      m.position.set(sp.x, sp.y, sp.z);
      m.rotation.y = sp.ry;
      m.castShadow = true;
      m.receiveShadow = true;
      group.add(m);
    });

    /* --- D. STRATIFIED MOSS-AND-SLATE SUMMIT RIM LEDGES (Replaces Green Play-Doh!) ---
     *    Crisp jagged slate rock shelves hugging the r=6.75m sanctuary edge so
     *    the stage blends naturally into the living peak instead of looking like
     *    a round helipad sitting beside 4 green pillows! --- */
    var rimLedges = [
      { x: -7.2,  y: -0.42, z: 2.4,   sx: 2.3, sy: 0.72, sz: 2.8, ry: 0.32,  seed: 2609 },
      { x: 7.3,   y: -0.42, z: 2.2,   sx: 2.4, sy: 0.74, sz: 2.9, ry: -0.34, seed: 2621 },
      { x: -7.4,  y: -0.45, z: -2.8,  sx: 2.4, sy: 0.76, sz: 2.9, ry: 0.52,  seed: 2633 },
      { x: 7.4,   y: -0.45, z: -2.6,  sx: 2.4, sy: 0.75, sz: 2.9, ry: -0.48, seed: 2647 },
      { x: -4.8,  y: -0.48, z: 6.9,   sx: 2.6, sy: 0.70, sz: 2.0, ry: 0.16,  seed: 2659 },
      { x: 4.9,   y: -0.48, z: 6.8,   sx: 2.6, sy: 0.70, sz: 2.0, ry: -0.16, seed: 2671 },
      { x: -10.8, y: -0.88, z: -2.4,  sx: 3.1, sy: 1.05, sz: 3.5, ry: 0.40,  seed: 2683 },
      { x: 11.4,  y: -1.02, z: -0.8,  sx: 3.3, sy: 1.12, sz: 3.6, ry: -0.40, seed: 2693 },
      { x: 0.0,   y: -0.58, z: 7.5,   sx: 3.1, sy: 0.68, sz: 1.8, ry: 0.05,  seed: 2707 },
      { x: -5.4,  y: -0.56, z: -5.8,  sx: 2.0, sy: 0.64, sz: 2.0, ry: 0.62,  seed: 2719 },
      { x: 5.5,   y: -0.56, z: -5.5,  sx: 2.0, sy: 0.64, sz: 2.0, ry: -0.58, seed: 2731 }
    ];

    rimLedges.forEach(function (rl) {
      var lGeo = buildCraggySlateGeometry(THREE, {
        detail: 4, scaleX: rl.sx, scaleY: rl.sy, scaleZ: rl.sz,
        flatTop: 0.44, jagged: 0.28, seed: rl.seed, uvScale: 0.36,
        vertexColored: true, mossBias: 0.88
      }, utils);
      geos.push(lGeo);
      var lMesh = new THREE.Mesh(lGeo, mats.monsoonSlateMat);
      lMesh.position.set(rl.x, rl.y, rl.z);
      lMesh.rotation.y = rl.ry;
      lMesh.castShadow = true;
      lMesh.receiveShadow = true;
      group.add(lMesh);
    });

    return group;
  }

  /* --------------------------------------------------------------------------
   * 5. MASSIVE 580m x 580m VALLEY (alpineTurfMat) + OPEN V-GORGE HIMALAYAN PEAKS
   * -------------------------------------------------------------------------- */
  function buildValleysAndHimalayanRange(THREE, mats, utils, geos, riverPoints) {
    var group = new THREE.Group();
    group.name = 'Megh_Shikhar_Valleys_And_Range';

    /* --- A. HUGE 580m x 580m DEEP EMERALD FOREST VALLEY BASIN (ZERO Wavy Stripes!) --- */
    var valGeo = new THREE.PlaneGeometry(580, 580, 84, 84);
    valGeo.rotateX(-Math.PI * 0.5);
    var vPos = valGeo.attributes.position;

    for (var i = 0; i < vPos.count; i++) {
      var vx = vPos.getX(i), vz = vPos.getZ(i);
      var distCenter = Math.sqrt(vx * vx + vz * vz);

      var broadHills = utils.fbm2D(vx * 0.009, vz * 0.009, 4, 3101) * 18.0;
      var subRidges = utils.ridgedFbm2D(vx * 0.016, vz * 0.016, 3, 3129) * 9.5;
      var rimRise = smoothstep(95.0, 260.0, distCenter) * 24.0;

      var valleyY = -36.5 + broadHills + subRidges * 0.45 + rimRise;

      // Carve deep clean mountain river gorge along riverPoints (±265m infinite reach!)
      var dRiver = distToPolyline2D(vx, vz, riverPoints);
      var riverCarve = 1.0 - smoothstep(4.5, 19.0, dRiver);
      valleyY = lerp(valleyY, -33.2, riverCarve);

      vPos.setY(i, valleyY);
    }

    utils.recomputeBoxProjectedUVs(THREE, valGeo, 0.065);
    applyMonsoonAltitudeColors(THREE, valGeo, {
      minY: -36.5,
      maxY: 4.0,
      mossBias: 0.86,
      valleyGreenBias: 0.96,
      fbm2D: utils.fbm2D,
      seed: 3191
    });
    geos.push(valGeo);

    // Uses dedicated alpineTurfMat -> rich organic alpine turf, ZERO wavy rock worms!
    var valMesh = new THREE.Mesh(valGeo, mats.alpineTurfMat);
    valMesh.receiveShadow = true;
    group.add(valMesh);

    /* --- B. TIER 1: EPIC V-GORGE FRAMING MASSIFS (OPEN VISTA BEHIND ANJANA!) ---
     *    Notice: Central skyline (-25 < x < +25, z < -12) opens into a DEEP
     *    V-SHAPED VALLEY CHASM framing distant misty spires at z=-188m instead
     *    of blocking the camera with a chubby dome! --- */
    var innerPeaks = [
      // Towering Twin Jagged Gatekeepers flanking the V-Shaped Valley Chasm!
      { x: -78, y: -12, z: -108, rx: 44, rz: 36, h: 76, ry: 0.48,  seed: 4101 },
      { x: 82,  y: -12, z: -104, rx: 46, rz: 36, h: 78, ry: -0.54, seed: 4153 },

      // Lower misty interlocking forest ridges descending into the V-gorge sides
      { x: -46, y: -16, z: -78,  rx: 28, rz: 24, h: 40, ry: 0.65,  seed: 4117 },
      { x: 50,  y: -16, z: -76,  rx: 29, rz: 24, h: 42, ry: -0.62, seed: 4139 },

      // Distant Deep Misty Central Himalayan Spire far beyond the gorge (aerial depth!)
      { x: 10,  y: -13, z: -184, rx: 58, rz: 42, h: 92, ry: -0.22, seed: 4127 },
      { x: -48, y: -14, z: -168, rx: 48, rz: 36, h: 74, ry: 0.34,  seed: 4169 },

      // Dramatic Left & Right Lateral Massifs (wide open basin r = 112..126m)
      { x: -118, y: -13, z: -42, rx: 46, rz: 40, h: 68, ry: 0.96,  seed: 4177 },
      { x: 120,  y: -13, z: -38, rx: 46, rz: 40, h: 70, ry: -0.92, seed: 4201 },
      { x: -122, y: -14, z: 36,  rx: 46, rz: 40, h: 64, ry: 1.72,  seed: 4229 },
      { x: 124,  y: -14, z: 38,  rx: 46, rz: 40, h: 66, ry: -1.68, seed: 4253 },

      // Southern / Rearward Ranges (wide open 360° orbit & drone explore!)
      { x: -78, y: -14, z: 118,  rx: 46, rz: 38, h: 66, ry: 2.38,  seed: 4273 },
      { x: 8,   y: -15, z: 138,  rx: 52, rz: 40, h: 72, ry: 3.04,  seed: 4297 },
      { x: 82,  y: -14, z: 116,  rx: 46, rz: 38, h: 68, ry: -2.42, seed: 4327 }
    ];

    innerPeaks.forEach(function (pk, idx) {
      var pGeo = buildMonsoonPeakGeometry(THREE, {
        detail: idx === 4 ? 5 : 4,
        radiusX: pk.rx,
        radiusZ: pk.rz,
        height: pk.h,
        baseDrop: 36.0,
        ridgeCount: 6 + (idx % 2),
        ridgeSharp: 0.62,
        crestSpan: 0.44,
        asymmetryX: (idx % 2 === 0 ? 0.20 : -0.20),
        asymmetryZ: -0.12,
        seed: pk.seed,
        uvScale: 0.11,
        mossBias: 0.56,
        valleyGreenBias: 0.88
      }, utils);
      geos.push(pGeo);

      var m = new THREE.Mesh(pGeo, mats.distantPeakMat);
      m.position.set(pk.x, pk.y, pk.z);
      m.rotation.y = pk.ry;
      m.receiveShadow = true;
      group.add(m);
    });

    /* --- C. TIER 2: FAR HIMALAYAN HORIZON RANGE (r = 185..225m -> 360° Infinity!) --- */
    var outerCount = 14;
    for (var k = 0; k < outerCount; k++) {
      var ang = (k / outerCount) * Math.PI * 2 + 0.16;
      var dist = 192 + ((k * 19) % 28);
      var ox = Math.cos(ang) * dist;
      var oz = Math.sin(ang) * dist;
      var oGeo = buildMonsoonPeakGeometry(THREE, {
        detail: 4,
        radiusX: 56 + (k % 3) * 8,
        radiusZ: 44 + (k % 2) * 8,
        height: 82 + (k % 4) * 12,
        baseDrop: 38.0,
        ridgeCount: 6 + (k % 3),
        ridgeSharp: 0.58,
        crestSpan: 0.48,
        seed: 5100 + k * 41,
        uvScale: 0.09,
        mossBias: 0.36,
        valleyGreenBias: 0.72
      }, utils);
      geos.push(oGeo);

      var om = new THREE.Mesh(oGeo, mats.distantPeakMat);
      om.position.set(ox, -16, oz);
      om.rotation.y = ang + 1.2;
      group.add(om);
    }

    return group;
  }

  /* --------------------------------------------------------------------------
   * 6. CRAGGY SILKY-SMOOTH (detail=5 & 4) FOREGROUND FRAMING ROCKS & SLATE APRONS
   * -------------------------------------------------------------------------- */
  function buildForegroundBoulders(THREE, mats, utils, geos) {
    var group = new THREE.Group();
    group.name = 'Megh_Shikhar_Foreground_Boulders';

    var boulders = [
      // Craggy slate outcrops hugging stage edge (breaks up flat helipad look!)
      { x: -7.6,  y: -0.18, z: 3.3,  sx: 1.50, sy: 0.86, sz: 1.32, ry: 0.55,  det: 5, wet: false, seed: 6101 },
      { x: 7.8,   y: -0.16, z: 3.1,  sx: 1.56, sy: 0.90, sz: 1.38, ry: -0.62, det: 5, wet: false, seed: 6119 },
      { x: -7.9,  y: -0.14, z: -2.4, sx: 1.48, sy: 0.94, sz: 1.42, ry: 1.05,  det: 5, wet: false, seed: 6137 },
      { x: 8.0,   y: -0.14, z: -2.2, sx: 1.54, sy: 0.98, sz: 1.44, ry: -0.95, det: 5, wet: false, seed: 6151 },

      // Low jagged cliff-rim parapet stones along valley overlook
      { x: -4.4,  y: -0.28, z: -7.3, sx: 1.35, sy: 0.44, sz: 0.92, ry: 0.28,  det: 5, wet: false, seed: 6173 },
      { x: 4.5,   y: -0.28, z: -7.2, sx: 1.38, sy: 0.44, sz: 0.92, ry: -0.26, det: 5, wet: false, seed: 6197 },
      { x: -1.8,  y: -0.44, z: -8.2, sx: 1.24, sy: 0.36, sz: 0.84, ry: 0.12,  det: 4, wet: false, seed: 6211 },
      { x: 2.0,   y: -0.44, z: -8.1, sx: 1.28, sy: 0.36, sz: 0.84, ry: -0.14, det: 4, wet: false, seed: 6229 },

      // Ascent saddle flanking slate crags
      { x: -9.2,  y: -0.78, z: 7.4,  sx: 1.85, sy: 1.05, sz: 1.65, ry: 0.72,  det: 4, wet: false, seed: 6247 },
      { x: -11.4, y: -1.65, z: 5.2,  sx: 2.05, sy: 1.18, sz: 1.75, ry: -0.45, det: 4, wet: false, seed: 6263 },

      // Angular stepped wet-basalt rocks cradling the left spring pool (NO shiny blobs!)
      { x: -13.2, y: -1.04, z: -12.6, sx: 1.62, sy: 0.96, sz: 1.40, ry: 0.65,  det: 4, wet: true, seed: 6287 },
      { x: -10.8, y: -0.98, z: -11.4, sx: 1.42, sy: 0.82, sz: 1.22, ry: -0.52, det: 4, wet: true, seed: 6301 },
      { x: -14.8, y: -1.16, z: -9.4,  sx: 1.66, sy: 1.02, sz: 1.46, ry: 0.35,  det: 4, wet: true, seed: 6319 },

      // Outer right crag anchors for Deodar & Burans trees
      { x: 11.8,  y: -0.72, z: -3.2,  sx: 2.35, sy: 1.38, sz: 2.10, ry: -0.68, det: 4, wet: false, seed: 6343 },
      { x: 12.6,  y: -0.95, z: 3.4,   sx: 2.25, sy: 1.30, sz: 2.05, ry: 0.44,  det: 4, wet: false, seed: 6367 }
    ];

    boulders.forEach(function (rk) {
      var g = buildCraggySlateGeometry(THREE, {
        detail: rk.det,
        scaleX: rk.sx,
        scaleY: rk.sy,
        scaleZ: rk.sz,
        flatTop: 0.14,
        jagged: 0.30,
        seed: rk.seed,
        uvScale: 0.46,
        vertexColored: !rk.wet,
        mossBias: 0.68
      }, utils);
      geos.push(g);
      var m = new THREE.Mesh(g, rk.wet ? mats.wetBasaltMat : mats.monsoonSlateMat);
      m.position.set(rk.x, rk.y, rk.z);
      m.rotation.y = rk.ry;
      m.castShadow = true;
      m.receiveShadow = true;
      group.add(m);
    });

    return group;
  }

  /* --------------------------------------------------------------------------
   * 7. MASTER TERRAIN BUILDER + SHARED WORLD ANCHORS FOR 04c & 04d
   * -------------------------------------------------------------------------- */
  function build(THREE, texKit) {
    var root = new THREE.Group();
    root.name = 'Megh_Shikhar_Terrain_System';
    var geos = [];
    var mats = texKit.mats;
    var utils = texKit.utils;

    // Infinite Winding Valley River (±265m vanishing cleanly behind distant mountain spurs!)
    var valleyRiverCurve = [
      { x: -265, y: -29.8, z: -135 },
      { x: -175, y: -29.8, z: -98 },
      { x: -96,  y: -29.8, z: -66 },
      { x: -34,  y: -29.8, z: -52 },
      { x: 18,   y: -29.8, z: -54 },
      { x: 76,   y: -29.8, z: -68 },
      { x: 158,  y: -29.8, z: -48 },
      { x: 265,  y: -29.8, z: -16 }
    ];

    root.add(buildSummitPromontory(THREE, mats, utils, geos));
    root.add(buildValleysAndHimalayanRange(THREE, mats, utils, geos, valleyRiverCurve));
    root.add(buildForegroundBoulders(THREE, mats, utils, geos));

    var anchors = {
      stageTopY: 0.0,
      stageRadius: 6.75,

      vayuVedi: { x: -6.8, y: 0.04, z: -6.8, rotY: 0.56 },
      brandStele: { x: 6.4, y: 0.02, z: -6.2, rotY: -0.52 },

      ascentSteps: {
        start: { x: -10.8, y: -1.45, z: 7.4 },
        end: { x: -6.2, y: -0.04, z: 4.1 },
        count: 8
      },

      springCascade: {
        upperTop: { x: -15.3, y: 5.25, z: -12.9 },
        upperBottom: { x: -12.6, y: -1.18, z: -10.8 },
        widthTop: 1.45,
        widthBottom: 2.35,
        pool: { x: -12.4, y: -1.18, z: -10.4, rx: 3.1, rz: 2.7 },
        overflowTop: { x: -12.4, y: -1.24, z: -12.8 },
        overflowBottom: { x: -13.6, y: -20.5, z: -17.2 },
        overflowWidthTop: 1.50,
        overflowWidthBottom: 2.50
      },

      valleyRiverCurve: valleyRiverCurve,
      valleyWaterY: -29.8,

      // 16 Dense Himalayan Trees (including eye-level rim framing Burans on outer flanks!)
      treeSpots: [
        // Subtle eye-level frame enrichment on far outer-left & outer-right summit flanks
        { x: -8.9,  y: -0.45, z: 0.8,   type: 'burans', scale: 1.04, seed: 7081 },
        { x: 9.1,   y: -0.45, z: 0.4,   type: 'burans', scale: 1.08, seed: 7093 },

        // Left-side ridge & ascent saddle flora
        { x: -11.6, y: -0.82, z: 2.8,   type: 'burans', scale: 1.18, seed: 7101 },
        { x: -13.8, y: -1.95, z: 7.6,   type: 'deodar', scale: 1.34, seed: 7119 },
        { x: -16.2, y: -3.20, z: 10.6,  type: 'burans', scale: 1.24, seed: 7133 },
        { x: -10.6, y: -0.78, z: -4.2,  type: 'burans', scale: 1.12, seed: 7151 },
        { x: -15.8, y: -1.05, z: -6.4,  type: 'deodar', scale: 1.42, seed: 7177 },
        { x: -22.2, y: 1.60,  z: -12.8, type: 'deodar', scale: 1.54, seed: 7193 },
        { x: -19.4, y: 2.20,  z: -17.6, type: 'burans', scale: 1.26, seed: 7211 },

        // Right-side ridge & cliff buttress flora
        { x: 11.4,  y: -0.78, z: 2.2,   type: 'burans', scale: 1.22, seed: 7229 },
        { x: 14.2,  y: -1.90, z: 5.8,   type: 'deodar', scale: 1.44, seed: 7247 },
        { x: 12.2,  y: -0.92, z: -3.6,  type: 'deodar', scale: 1.38, seed: 7267 },
        { x: 16.4,  y: -2.10, z: -5.4,  type: 'burans', scale: 1.28, seed: 7283 },
        { x: 10.4,  y: -1.10, z: -8.6,  type: 'burans', scale: 1.14, seed: 7307 },
        { x: 15.8,  y: -2.60, z: -10.2, type: 'deodar', scale: 1.48, seed: 7321 },
        { x: 9.8,   y: -1.40, z: 7.4,   type: 'deodar', scale: 1.28, seed: 7339 }
      ],

      // Rich Alpine Meadow Grass & Wildflower Patches framing summit rim (visible in Hero shots!)
      meadowSpots: [
        { x: -6.8, y: -0.10, z: 2.2,  r: 1.9, density: 22, flowers: true },
        { x: 6.9,  y: -0.10, z: 2.0,  r: 1.9, density: 22, flowers: true },
        { x: -7.0, y: -0.12, z: -2.6, r: 2.0, density: 22, flowers: true },
        { x: 7.1,  y: -0.12, z: -2.4, r: 2.0, density: 22, flowers: true },
        { x: -4.8, y: -0.16, z: 6.6,  r: 1.9, density: 20, flowers: true },
        { x: 4.8,  y: -0.16, z: 6.6,  r: 1.9, density: 20, flowers: true },
        { x: -8.8, y: -0.45, z: 5.6,  r: 2.2, density: 20, flowers: true },
        { x: 9.4,  y: -0.50, z: 4.8,  r: 2.2, density: 20, flowers: true },
        { x: -9.8, y: -0.40, z: -5.4, r: 2.2, density: 18, flowers: true },
        { x: 9.8,  y: -0.45, z: -4.8, r: 2.2, density: 18, flowers: true },
        { x: -5.2, y: -0.20, z: -6.6, r: 1.7, density: 18, flowers: true },
        { x: 5.2,  y: -0.20, z: -6.4, r: 1.7, density: 18, flowers: true },
        { x: -11.4,y: -1.05, z: -0.8, r: 2.6, density: 20, flowers: false },
        { x: 11.8, y: -1.00, z: -0.4, r: 2.6, density: 20, flowers: false },
        { x: -12.6,y: -1.50, z: 6.8,  r: 2.4, density: 18, flowers: true },
        { x: 13.4, y: -1.60, z: 4.2,  r: 2.4, density: 18, flowers: false },
        { x: -2.4, y: -0.34, z: -7.6, r: 1.6, density: 16, flowers: true },
        { x: 2.5,  y: -0.34, z: -7.5, r: 1.6, density: 16, flowers: true }
      ],

      cliffFernSpots: [
        { x: -3.6, y: -0.48, z: -8.3,  rotY: 0.12,  scale: 1.2 },
        { x: 0.2,  y: -0.62, z: -8.9,  rotY: 0.0,   scale: 1.3 },
        { x: 3.8,  y: -0.48, z: -8.2,  rotY: -0.14, scale: 1.2 },
        { x: -8.8, y: -0.95, z: -6.2,  rotY: 0.72,  scale: 1.35 },
        { x: 8.9,  y: -0.92, z: -5.6,  rotY: -0.78, scale: 1.35 },
        { x: -9.6, y: -1.25, z: 0.4,   rotY: 1.48,  scale: 1.4 },
        { x: 9.8,  y: -1.20, z: 0.6,   rotY: -1.45, scale: 1.4 },
        { x: -7.8, y: -1.10, z: 6.4,   rotY: 2.35,  scale: 1.3 },
        { x: 7.9,  y: -1.08, z: 6.2,   rotY: -2.30, scale: 1.3 },
        { x: -15.6,y: 2.6,   z: -11.4, rotY: 0.42,  scale: 1.5 },
        { x: -12.8,y: -1.8,  z: -12.2, rotY: 0.24,  scale: 1.4 },
        { x: 12.4, y: -2.1,  z: -7.4,  rotY: -0.58, scale: 1.45 }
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
   * 8. REGISTER SUBMODULE (Acode HTTP + MT Manager Auto-Loader Compatible!)
   * -------------------------------------------------------------------------- */
  var api = {
    version: '2.0.0',
    build: build
  };

  STUDIO._MeghTerrain = api;

  if (typeof STUDIO.registerModule === 'function') {
    STUDIO.registerModule('world_04b_megh_terrain', api);
  } else if (STUDIO.events && typeof STUDIO.events.emit === 'function') {
    STUDIO.events.emit('module:registered', { id: 'world_04b_megh_terrain', module: api });
  }
})(window);