/* ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO
 * WORLD #7: PHAL-VAN / ANJANERI-KISHKINDHA SACRED ANCIENT FRUIT FOREST
 * FILE 3 OF 5: world_07c_van_trees_shrine.js (v2.1 — Living Wind Motion + Flora)
 * ----------------------------------------------------------------------------
 * Path: universe/worlds_3d/van/world_07c_van_trees_shrine.js
 * Namespace: STUDIO._VanTreesShrine
 *
 * v2.1 LIVING WIND AMBIENCE UPGRADES:
 *   • Whole-Clump Bamboo Culms: Each arched bamboo stalk bends & sways in the
 *     traveling mountain breeze along with its feathery leaves!
 *   • Pendulum Sway on Hanging 3D Mangoes & Golden Amaltas Flower Racemes!
 *   • Gust-Driven Banyan Aerial Prop-Roots w/ realistic downwind drift!
 *   • Wind-Tilted Shrine Diya Flame + 5 Rising Sacred Dhoop Incense Smoke Wisps
 *     drifting diagonally upward with the forest breeze (renderOrder = 1)!
 *   • Retains v2.0 Zero-Shadow-Box safety, Low-Forking Organic Trees, Colorful
 *     3-Species Skyline Instancing & Clean 'T H E   U N T O L D   V E R S E'!
 * ============================================================================ */
(function (global) {
  'use strict';

  var STUDIO = global.UNTOLD_STUDIO;
  if (!STUDIO) {
    throw new Error('[world_07c_van_trees_shrine] UNTOLD_STUDIO core not loaded!');
  }
  var M = STUDIO.MathKit;

  function clamp01(v) {
    return v < 0 ? 0 : (v > 1 ? 1 : v);
  }

  /* --------------------------------------------------------------------------
   * 1. TAPERED BARK TRUNK / CROOKED LIMB TUBE BUILDER (W/ BUTTRESS FLARE!)
   * -------------------------------------------------------------------------- */
  function buildTaperedBranchGeometry(THREE, curve, tubularSegs, radialSegs, rStart, rEnd, buttressFlare, seed) {
    var frames = curve.computeFrenetFrames(tubularSegs, false);
    var positions = [];
    var uvs = [];
    var indices = [];

    var prng = M.mulberry32(seed || 9001);
    var lobePhase = prng() * Math.PI * 2;
    var lobeCount = 4 + Math.floor(prng() * 2);

    var p = new THREE.Vector3();
    var normal = new THREE.Vector3();
    var binormal = new THREE.Vector3();
    var vertex = new THREE.Vector3();

    for (var i = 0; i <= tubularSegs; i++) {
      var t = i / tubularSegs;
      curve.getPointAt(t, p);
      normal.copy(frames.normals[i]);
      binormal.copy(frames.binormals[i]);

      var baseR = rStart + (rEnd - rStart) * Math.pow(t, 0.80);
      var flareFactor = buttressFlare > 0 ? Math.pow(clamp01(1.0 - t / 0.25), 2.0) * buttressFlare : 0.0;

      for (var j = 0; j <= radialSegs; j++) {
        var v = j / radialSegs;
        var theta = v * Math.PI * 2;
        var sin = Math.sin(theta);
        var cos = Math.cos(theta);

        var rootRib = 1.0 + flareFactor * (0.45 + 0.55 * Math.max(0, Math.cos(theta * lobeCount + lobePhase)));
        var barkWobble = 1.0 + Math.sin(theta * 3.0 + t * 9.5 + lobePhase) * 0.06;
        var radius = baseR * rootRib * barkWobble;

        vertex.copy(p)
          .addScaledVector(normal, radius * cos)
          .addScaledVector(binormal, radius * sin);

        positions.push(vertex.x, vertex.y, vertex.z);
        uvs.push(v * (rStart > 0.35 ? 2.0 : 1.0), t * (curve.getLength() * 0.44));
      }
    }

    for (var ii = 0; ii < tubularSegs; ii++) {
      for (var jj = 0; jj < radialSegs; jj++) {
        var a = (radialSegs + 1) * ii + jj;
        var b = (radialSegs + 1) * (ii + 1) + jj;
        var c = (radialSegs + 1) * (ii + 1) + (jj + 1);
        var d = (radialSegs + 1) * ii + (jj + 1);
        indices.push(a, b, d);
        indices.push(b, c, d);
      }
    }

    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }

  function buildBoughClusterGeometry(THREE, radiusX, radiusY, cardsCount, seed) {
    var prng = M.mulberry32(seed || 9201);
    var positions = [];
    var normals = [];
    var uvs = [];
    var indices = [];
    var vOffset = 0;

    var q = new THREE.Quaternion();
    var e = new THREE.Euler();
    var m4 = new THREE.Matrix4();
    var vPos = new THREE.Vector3();
    var vNrm = new THREE.Vector3();

    var baseVerts = [
      [-0.5, -0.5, 0],
      [ 0.5, -0.5, 0],
      [ 0.5,  0.5, 0],
      [-0.5,  0.5, 0]
    ];
    var baseUvs = [[0, 0], [1, 0], [1, 1], [0, 1]];

    for (var k = 0; k < cardsCount; k++) {
      var yaw = (k / cardsCount) * Math.PI * 1.9 + (prng() - 0.5) * 0.45;
      var tilt = (k % 3 === 0)
        ? (-0.78 - prng() * 0.42)
        : (-0.28 + (prng() - 0.5) * 0.46);
      var roll = (prng() - 0.5) * 0.45;

      var sx = radiusX * (0.80 + prng() * 0.38);
      var sy = radiusY * (0.80 + prng() * 0.38);
      var ox = (prng() - 0.5) * radiusX * 0.48;
      var oy = (prng() - 0.42) * radiusY * 0.42;
      var oz = (prng() - 0.5) * radiusX * 0.48;

      e.set(tilt, yaw, roll, 'YXZ');
      q.setFromEuler(e);
      m4.makeRotationFromQuaternion(q);

      for (var vi = 0; vi < 4; vi++) {
        vPos.set(baseVerts[vi][0] * sx, baseVerts[vi][1] * sy, 0);
        vPos.applyMatrix4(m4);
        positions.push(vPos.x + ox, vPos.y + oy, vPos.z + oz);

        vNrm.set((vPos.x + ox) * 0.45, Math.max(0.35, vPos.y + oy + radiusY * 0.4), (vPos.z + oz) * 0.45).normalize();
        normals.push(vNrm.x, vNrm.y, vNrm.z);
        uvs.push(baseUvs[vi][0], baseUvs[vi][1]);
      }

      indices.push(vOffset, vOffset + 1, vOffset + 2);
      indices.push(vOffset, vOffset + 2, vOffset + 3);
      vOffset += 4;
    }

    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    return geo;
  }

  function buildMangoFruitGeometry(THREE) {
    var pts = [];
    for (var i = 0; i <= 14; i++) {
      var t = i / 14;
      var y = (0.5 - t) * 0.28;
      var r = Math.sin(Math.pow(t, 0.78) * Math.PI) * 0.095;
      pts.push(new THREE.Vector2(Math.max(0.001, r), y));
    }
    var geo = new THREE.LatheGeometry(pts, 12);
    var pos = geo.attributes.position;
    for (var k = 0; k < pos.count; k++) {
      var x = pos.getX(k), py = pos.getY(k), z = pos.getZ(k);
      var curveX = Math.pow(clamp01(0.5 - py / 0.28), 1.8) * 0.025;
      pos.setXYZ(k, x + curveX, py, z * 0.84);
    }
    geo.computeVertexNormals();
    return geo;
  }

  /* --------------------------------------------------------------------------
   * 2. HERO SACRED BANYAN KING (VATA-VRIKSHA) W/ CURVING AERIAL PROP-ROOTS
   * -------------------------------------------------------------------------- */
  function buildHeroBanyan(THREE, cfg, mats, geos, aerialRootMeshes) {
    var g = new THREE.Group();
    g.position.set(cfg.x, cfg.y, cfg.z);
    var sc = cfg.scale || 1.08;
    g.scale.set(sc, sc, sc);

    var prng = M.mulberry32(cfg.seed || 8001);

    var trunkCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.24, 1.8, 0.18),
      new THREE.Vector3(-0.18, 4.2, 0.36),
      new THREE.Vector3(0.26, 6.8, 0.14),
      new THREE.Vector3(0.14, 9.6, -0.08)
    ]);
    var trunkGeo = buildTaperedBranchGeometry(THREE, trunkCurve, 18, 12, 1.24, 0.38, 0.82, 8011);
    geos.push(trunkGeo);
    var trunkMesh = new THREE.Mesh(trunkGeo, mats.banyanBarkMat);
    trunkMesh.castShadow = true;
    trunkMesh.receiveShadow = true;
    g.add(trunkMesh);

    for (var sr = 0; sr < 5; sr++) {
      var rAng = (sr / 5) * Math.PI * 2 + 0.35;
      var rootLen = 2.9 + prng() * 1.2;
      var rc = new THREE.CatmullRomCurve3([
        new THREE.Vector3(Math.cos(rAng) * 0.50, 1.55, Math.sin(rAng) * 0.50),
        new THREE.Vector3(Math.cos(rAng) * (rootLen * 0.55), 0.45, Math.sin(rAng) * (rootLen * 0.55)),
        new THREE.Vector3(Math.cos(rAng + 0.18) * rootLen, -0.14, Math.sin(rAng + 0.18) * rootLen)
      ]);
      var rGeo = buildTaperedBranchGeometry(THREE, rc, 10, 8, 0.34, 0.10, 0.0, 8020 + sr);
      geos.push(rGeo);
      var rMesh = new THREE.Mesh(rGeo, mats.banyanBarkMat);
      rMesh.castShadow = true;
      rMesh.receiveShadow = true;
      g.add(rMesh);
    }

    var limbSpecs = [
      { ang: 0.72,  len: 6.6, hStart: 4.2, hEnd: 6.9, r0: 0.44, r1: 0.13, crownR: 4.5 },
      { ang: 0.05,  len: 6.0, hStart: 4.8, hEnd: 7.5, r0: 0.40, r1: 0.12, crownR: 4.2 },
      { ang: 1.48,  len: 5.8, hStart: 4.6, hEnd: 7.4, r0: 0.38, r1: 0.12, crownR: 4.1 },
      { ang: 2.38,  len: 5.6, hStart: 5.2, hEnd: 8.2, r0: 0.36, r1: 0.11, crownR: 4.0 },
      { ang: -2.35, len: 5.8, hStart: 4.8, hEnd: 7.6, r0: 0.38, r1: 0.11, crownR: 4.1 },
      { ang: -1.12, len: 5.4, hStart: 5.4, hEnd: 8.4, r0: 0.35, r1: 0.11, crownR: 3.9 }
    ];

    var boughGeo = buildBoughClusterGeometry(THREE, 4.4, 3.5, 11, 8051);
    geos.push(boughGeo);

    var topCrown = new THREE.Mesh(boughGeo, mats.banyanBoughMat);
    topCrown.position.set(0.2, 9.8, 0.0);
    topCrown.scale.set(1.36, 1.15, 1.36);
    topCrown.castShadow = false;
    topCrown.receiveShadow = true;
    g.add(topCrown);

    limbSpecs.forEach(function (lb, lIdx) {
      var lx = Math.cos(lb.ang) * lb.len;
      var lz = Math.sin(lb.ang) * lb.len;
      var midX = lx * 0.54 + (prng() - 0.5) * 0.7;
      var midZ = lz * 0.54 + (prng() - 0.5) * 0.7;
      var midY = (lb.hStart + lb.hEnd) * 0.5 + 0.65;

      var lc = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.0, lb.hStart, 0.0),
        new THREE.Vector3(midX, midY, midZ),
        new THREE.Vector3(lx, lb.hEnd, lz)
      ]);
      var lGeo = buildTaperedBranchGeometry(THREE, lc, 12, 8, lb.r0, lb.r1, 0.0, 8060 + lIdx);
      geos.push(lGeo);
      var lMesh = new THREE.Mesh(lGeo, mats.banyanBarkMat);
      lMesh.castShadow = false;
      lMesh.receiveShadow = true;
      g.add(lMesh);

      var crMesh = new THREE.Mesh(boughGeo, mats.banyanBoughMat);
      crMesh.position.set(lx, lb.hEnd + 0.65, lz);
      var crScale = lb.crownR / 4.2;
      crMesh.scale.set(crScale, crScale * 0.88, crScale);
      crMesh.rotation.y = lIdx * 1.1;
      crMesh.castShadow = false;
      crMesh.receiveShadow = true;
      g.add(crMesh);

      var rootsPerLimb = lIdx < 3 ? 4 : 3;
      for (var ar = 0; ar < rootsPerLimb; ar++) {
        var frac = 0.42 + (ar / rootsPerLimb) * 0.50;
        var anchorPt = lc.getPointAt(frac);
        var reachesGround = (ar % 2 === 0 && lIdx < 4);
        var dropLen = reachesGround ? (anchorPt.y + 0.22) : (anchorPt.y * (0.48 + prng() * 0.34));
        var sx1 = (prng() - 0.5) * 0.42, sz1 = (prng() - 0.5) * 0.42;
        var sx2 = -sx1 * 0.6 + (prng() - 0.5) * 0.28, sz2 = -sz1 * 0.6 + (prng() - 0.5) * 0.28;

        var ac = new THREE.CatmullRomCurve3([
          new THREE.Vector3(0, 0, 0),
          new THREE.Vector3(sx1, -dropLen * 0.35, sz1),
          new THREE.Vector3(sx2, -dropLen * 0.72, sz2),
          new THREE.Vector3(sx1 * 0.4, -dropLen, sz1 * 0.4)
        ]);
        var aGeo = buildTaperedBranchGeometry(THREE, ac, 12, 6, 0.068, reachesGround ? 0.052 : 0.014, 0.0, 8080 + lIdx * 10 + ar);
        geos.push(aGeo);
        var aMesh = new THREE.Mesh(aGeo, mats.aerialRootMat);
        aMesh.position.copy(anchorPt);
        aMesh.castShadow = false;
        g.add(aMesh);

        if (!reachesGround) {
          aerialRootMeshes.push({
            mesh: aMesh,
            phase: prng() * Math.PI * 2,
            amp: 0.042 + prng() * 0.028
          });
        }
      }
    });

    return g;
  }

  /* --------------------------------------------------------------------------
   * 3. VIBRANT MULTI-SPECIES HERO FRUIT & BLOSSOM TREES (W/ SWAYING FRUITS!)
   * -------------------------------------------------------------------------- */
  function pickSpeciesAssets(kind, mats, sharedGeos) {
    if (kind === 'palash') {
      return { mat: mats.palashAmaltasBoughMat, geo: sharedGeos.salBoughGeo };
    }
    if (kind === 'ashoka') {
      return { mat: mats.ashokaBlossomBoughMat, geo: sharedGeos.salBoughGeo };
    }
    if (kind === 'mango') {
      return { mat: mats.mangoBoughMat, geo: sharedGeos.mangoBoughGeo };
    }
    return { mat: mats.salCanopyMat, geo: sharedGeos.salBoughGeo };
  }

  function buildHeroFruitTree(THREE, cfg, mats, geos, sharedGeos, hangingFruitItems) {
    var g = new THREE.Group();
    g.position.set(cfg.x, cfg.y, cfg.z);
    var sc = cfg.scale || 1.1;
    g.scale.set(sc, sc, sc);

    var prng = M.mulberry32(cfg.seed || 8201);
    var isMango = cfg.kind === 'mango';
    var isKadamba = cfg.kind === 'kadamba';
    var isPalash = cfg.kind === 'palash';
    var leanX = (prng() - 0.5) * 1.15;
    var leanZ = (prng() - 0.5) * 1.15;

    var trunkCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(leanX * 0.25, 1.3, leanZ * 0.25),
      new THREE.Vector3(leanX * 0.65, 2.7, leanZ * 0.65),
      new THREE.Vector3(leanX, 4.2, leanZ)
    ]);
    var tGeo = buildTaperedBranchGeometry(THREE, trunkCurve, 12, 9, 0.42, 0.18, 0.50, cfg.seed + 3);
    geos.push(tGeo);
    var tMesh = new THREE.Mesh(tGeo, mats.mangoBarkMat);
    tMesh.castShadow = false;
    tMesh.receiveShadow = true;
    g.add(tMesh);

    var spec = pickSpeciesAssets(cfg.kind, mats, sharedGeos);

    for (var b = 0; b < 5; b++) {
      var bAng = (b / 5) * Math.PI * 2 + prng() * 0.50;
      var bLen = 2.2 + prng() * 1.15;
      var bx = leanX * 0.7 + Math.cos(bAng) * bLen;
      var bz = leanZ * 0.7 + Math.sin(bAng) * bLen;
      var by = 4.3 + prng() * 1.4;

      var bc = new THREE.CatmullRomCurve3([
        new THREE.Vector3(leanX * 0.62, 2.5 + (b % 2) * 0.5, leanZ * 0.62),
        new THREE.Vector3((leanX * 0.7 + bx) * 0.5, 3.6 + (b % 2) * 0.4, (leanZ * 0.7 + bz) * 0.5),
        new THREE.Vector3(bx, by, bz)
      ]);
      var bGeo = buildTaperedBranchGeometry(THREE, bc, 8, 7, 0.17, 0.05, 0.0, cfg.seed + 19 + b);
      geos.push(bGeo);
      var bMesh = new THREE.Mesh(bGeo, mats.mangoBarkMat);
      bMesh.castShadow = false;
      g.add(bMesh);

      var crown = new THREE.Mesh(spec.geo, spec.mat);
      crown.position.set(bx, by + 0.35, bz);
      var cs = 0.88 + prng() * 0.30;
      crown.scale.set(cs, cs * 0.90, cs);
      crown.rotation.y = prng() * Math.PI * 2;
      crown.castShadow = false;
      crown.receiveShadow = true;
      g.add(crown);

      // Pivoted Hanging 3D Fruits / Amaltas Drops swaying smoothly in breeze!
      if (isMango || isKadamba) {
        var fruitCount = isMango ? 4 : 5;
        for (var f = 0; f < fruitCount; f++) {
          var fAng = prng() * Math.PI * 2;
          var fRad = 0.35 + prng() * 1.05;
          var fx = bx + Math.cos(fAng) * fRad;
          var fz = bz + Math.sin(fAng) * fRad;
          var fy = by - 0.18 - prng() * 0.45;

          var hangPivot = new THREE.Group();
          hangPivot.position.set(fx, fy + 0.34, fz);

          var stem = new THREE.Mesh(sharedGeos.pedicelGeo, mats.aerialRootMat);
          stem.position.set(0, -0.12, 0);
          hangPivot.add(stem);

          var fruit = new THREE.Mesh(
            isMango ? sharedGeos.mangoFruitGeo : sharedGeos.kadambaFruitGeo,
            isMango ? mats.ripeMangoMat : mats.kadambaFruitMat
          );
          fruit.position.set(0, -0.34, 0);
          fruit.rotation.set((prng() - 0.5) * 0.25, prng() * Math.PI * 2, (prng() - 0.5) * 0.25);
          fruit.scale.setScalar(0.86 + prng() * 0.32);
          hangPivot.add(fruit);

          g.add(hangPivot);
          hangingFruitItems.push({ pivot: hangPivot, phase: prng() * Math.PI * 2, amp: 0.12 + prng() * 0.08 });
        }
      } else if (isPalash) {
        for (var r = 0; r < 3; r++) {
          var rAng = prng() * Math.PI * 2;
          var rx = bx + Math.cos(rAng) * (0.4 + prng() * 0.9);
          var rz = bz + Math.sin(rAng) * (0.4 + prng() * 0.9);
          var racemePivot = new THREE.Group();
          racemePivot.position.set(rx, by - 0.12, rz);
          var raceme = new THREE.Mesh(sharedGeos.amaltasRacemeGeo, mats.kadambaFruitMat);
          raceme.position.set(0, -0.24, 0);
          racemePivot.add(raceme);
          g.add(racemePivot);
          hangingFruitItems.push({ pivot: racemePivot, phase: prng() * Math.PI * 2, amp: 0.16 + prng() * 0.09 });
        }
      }
    }

    var apex = new THREE.Mesh(spec.geo, spec.mat);
    apex.position.set(leanX, 5.4, leanZ);
    apex.scale.set(1.12, 0.96, 1.12);
    apex.rotation.y = prng() * Math.PI * 2;
    apex.castShadow = false;
    apex.receiveShadow = true;
    g.add(apex);

    return g;
  }

  /* --------------------------------------------------------------------------
   * 4. PERIMETER MULTI-SPECIES GROVES & WHOLE-CULM SWAYING BAMBOO CLUMPS
   * -------------------------------------------------------------------------- */
  function buildBambooClump(THREE, cfg, mats, geos, sharedGeos, bambooSwayItems) {
    var g = new THREE.Group();
    g.position.set(cfg.x, cfg.y, cfg.z);
    var sc = cfg.scale || 1.2;
    g.scale.set(sc, sc, sc);

    var prng = M.mulberry32(cfg.seed || 8301);
    var culmCount = 12;

    for (var c = 0; c < culmCount; c++) {
      var ang = (c / culmCount) * Math.PI * 2 + (prng() - 0.5) * 0.4;
      var baseOff = 0.22 + prng() * 0.68;
      var bx = Math.cos(ang) * baseOff;
      var bz = Math.sin(ang) * baseOff;
      var h = 6.2 + prng() * 3.6;
      var archOut = 0.9 + prng() * 1.7;
      var lx = Math.cos(ang) * archOut;
      var lz = Math.sin(ang) * archOut;

      var culmPivot = new THREE.Group();
      culmPivot.position.set(bx, 0, bz);

      var curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(lx * 0.36, h * 0.52, lz * 0.36),
        new THREE.Vector3(lx, h, lz)
      ]);
      var cGeo = buildTaperedBranchGeometry(THREE, curve, 8, 6, 0.065, 0.018, 0.0, cfg.seed + c);
      geos.push(cGeo);
      var cMesh = new THREE.Mesh(cGeo, mats.bambooCulmMat);
      cMesh.castShadow = false;
      culmPivot.add(cMesh);

      for (var lf = 0; lf < 2; lf++) {
        var frac = lf === 0 ? 0.68 : 0.95;
        var pt = curve.getPointAt(frac);
        var leafCard = new THREE.Mesh(sharedGeos.bambooBoughGeo, mats.bambooFoliageMat);
        leafCard.position.set(pt.x, pt.y - 0.3, pt.z);
        leafCard.rotation.y = ang + lf * 1.4;
        leafCard.scale.setScalar(0.85 + prng() * 0.35);
        leafCard.castShadow = false;
        culmPivot.add(leafCard);
      }

      g.add(culmPivot);
      bambooSwayItems.push({
        pivot: culmPivot,
        phase: cfg.x * 0.34 + cfg.z * 0.24 + c * 0.32,
        amp: 0.032 + prng() * 0.022
      });
    }
    return g;
  }

  function buildPerimeterTree(THREE, cfg, mats, geos, sharedGeos, bambooSwayItems) {
    if (cfg.type === 'bamboo') {
      return buildBambooClump(THREE, cfg, mats, geos, sharedGeos, bambooSwayItems);
    }

    var g = new THREE.Group();
    g.position.set(cfg.x, cfg.y, cfg.z);
    var sc = cfg.scale || 1.25;
    g.scale.set(sc, sc, sc);

    var prng = M.mulberry32(cfg.seed || 8401);
    var h = cfg.type === 'sal' ? 7.6 : 5.8;
    var leanX = (prng() - 0.5) * 1.4;
    var leanZ = (prng() - 0.5) * 1.4;

    var tc = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(leanX * 0.38, h * 0.44, leanZ * 0.38),
      new THREE.Vector3(leanX, h, leanZ)
    ]);
    var tGeo = buildTaperedBranchGeometry(THREE, tc, 9, 8, cfg.type === 'sal' ? 0.46 : 0.40, 0.16, 0.40, cfg.seed + 5);
    geos.push(tGeo);
    var tMesh = new THREE.Mesh(tGeo, mats.mangoBarkMat);
    tMesh.castShadow = false;
    tMesh.receiveShadow = true;
    g.add(tMesh);

    var spec = pickSpeciesAssets(cfg.type, mats, sharedGeos);

    for (var k = 0; k < 4; k++) {
      var cAng = (k / 4) * Math.PI * 2 + prng() * 0.7;
      var reach = k === 0 ? 0.4 : (1.5 + prng() * 0.8);
      var cy = k === 0 ? (h + 0.4) : (h * 0.68 + prng() * 1.4);

      if (k > 0) {
        var forkC = new THREE.CatmullRomCurve3([
          new THREE.Vector3(leanX * 0.45, h * 0.46, leanZ * 0.45),
          new THREE.Vector3(leanX + Math.cos(cAng) * reach, cy, leanZ + Math.sin(cAng) * reach)
        ]);
        var fGeo = buildTaperedBranchGeometry(THREE, forkC, 6, 6, 0.16, 0.06, 0.0, cfg.seed + 30 + k);
        geos.push(fGeo);
        var fMesh = new THREE.Mesh(fGeo, mats.mangoBarkMat);
        fMesh.castShadow = false;
        g.add(fMesh);
      }

      var cr = new THREE.Mesh(spec.geo, spec.mat);
      cr.position.set(leanX + Math.cos(cAng) * reach, cy + 0.3, leanZ + Math.sin(cAng) * reach);
      cr.rotation.y = prng() * Math.PI * 2;
      cr.scale.setScalar(1.0 + prng() * 0.34);
      cr.castShadow = false;
      cr.receiveShadow = true;
      g.add(cr);
    }

    return g;
  }

  /* --------------------------------------------------------------------------
   * 5. ANCIENT SHRINE (W/ WIND-TILTED FLAME + DHOOP SMOKE), TOKRI & SHILALEKH
   * -------------------------------------------------------------------------- */
  function buildMossyShrine(THREE, spot, mats, texKit, geos, localMats) {
    var g = new THREE.Group();
    g.position.set(spot.x, spot.y, spot.z);
    g.rotation.y = spot.rotY || 0.64;

    var baseGeo = new THREE.BoxGeometry(2.3, 0.28, 2.3);
    geos.push(baseGeo);
    var baseMesh = new THREE.Mesh(baseGeo, mats.shrineCarvedStoneMat);
    baseMesh.position.y = 0.14;
    baseMesh.castShadow = true;
    baseMesh.receiveShadow = true;
    g.add(baseMesh);

    var tierGeo = new THREE.BoxGeometry(1.56, 0.24, 1.56);
    geos.push(tierGeo);
    var tierMesh = new THREE.Mesh(tierGeo, mats.shrineCarvedStoneMat);
    tierMesh.position.y = 0.40;
    tierMesh.castShadow = true;
    tierMesh.receiveShadow = true;
    g.add(tierMesh);

    var yoniGeo = new THREE.CylinderGeometry(0.46, 0.54, 0.22, 20);
    geos.push(yoniGeo);
    var yoniMesh = new THREE.Mesh(yoniGeo, localMats.darkBasaltMat);
    yoniMesh.position.y = 0.63;
    yoniMesh.castShadow = true;
    g.add(yoniMesh);

    var spoutGeo = new THREE.BoxGeometry(0.24, 0.12, 0.56);
    geos.push(spoutGeo);
    var spoutMesh = new THREE.Mesh(spoutGeo, localMats.darkBasaltMat);
    spoutMesh.position.set(0.32, 0.62, 0);
    spoutMesh.rotation.y = Math.PI * 0.5;
    g.add(spoutMesh);

    var lingaBodyGeo = new THREE.CylinderGeometry(0.18, 0.21, 0.42, 20);
    var lingaCapGeo = new THREE.SphereGeometry(0.18, 20, 14);
    geos.push(lingaBodyGeo, lingaCapGeo);
    var lingaBody = new THREE.Mesh(lingaBodyGeo, localMats.darkBasaltMat);
    lingaBody.position.y = 0.90;
    lingaBody.castShadow = true;
    g.add(lingaBody);
    var lingaCap = new THREE.Mesh(lingaCapGeo, localMats.darkBasaltMat);
    lingaCap.position.y = 1.11;
    lingaCap.castShadow = true;
    g.add(lingaCap);

    var beadGeo = new THREE.SphereGeometry(0.036, 8, 6);
    geos.push(beadGeo);
    for (var gb = 0; gb < 14; gb++) {
      var ga = (gb / 14) * Math.PI * 2;
      var gm = new THREE.Mesh(beadGeo, gb % 2 === 0 ? mats.kadambaFruitMat : mats.terracottaMat);
      gm.position.set(Math.cos(ga) * 0.23, 0.74, Math.sin(ga) * 0.23);
      g.add(gm);
    }

    [[-0.84, -0.84, 1.38], [0.84, -0.84, 1.22]].forEach(function (pk) {
      var pGeo = new THREE.CylinderGeometry(0.13, 0.16, pk[2], 10);
      geos.push(pGeo);
      var pMesh = new THREE.Mesh(pGeo, mats.shrineCarvedStoneMat);
      pMesh.position.set(pk[0], 0.28 + pk[2] * 0.5, pk[1]);
      pMesh.castShadow = true;
      g.add(pMesh);
    });

    var staffGeo = new THREE.CylinderGeometry(0.022, 0.025, 1.75, 8);
    var forkBaseGeo = new THREE.TorusGeometry(0.11, 0.02, 8, 16, Math.PI);
    var prongGeo = new THREE.ConeGeometry(0.024, 0.24, 8);
    geos.push(staffGeo, forkBaseGeo, prongGeo);
    var trishulGrp = new THREE.Group();
    trishulGrp.position.set(0.68, 0.28, -0.52);
    var staff = new THREE.Mesh(staffGeo, mats.agedCopperMat);
    staff.position.y = 0.88;
    var forkArc = new THREE.Mesh(forkBaseGeo, mats.agedCopperMat);
    forkArc.position.y = 1.76;
    forkArc.rotation.z = Math.PI;
    var pCenter = new THREE.Mesh(prongGeo, mats.agedCopperMat);
    pCenter.position.y = 1.88;
    var pLeft = new THREE.Mesh(prongGeo, mats.agedCopperMat);
    pLeft.position.set(-0.11, 1.86, 0);
    var pRight = new THREE.Mesh(prongGeo, mats.agedCopperMat);
    pRight.position.set(0.11, 1.86, 0);
    trishulGrp.add(staff, forkArc, pCenter, pLeft, pRight);
    g.add(trishulGrp);

    var kalashPts = [
      new THREE.Vector2(0.01, 0.0),
      new THREE.Vector2(0.11, 0.02),
      new THREE.Vector2(0.16, 0.12),
      new THREE.Vector2(0.12, 0.22),
      new THREE.Vector2(0.06, 0.27),
      new THREE.Vector2(0.09, 0.31)
    ];
    var kalashGeo = new THREE.LatheGeometry(kalashPts, 16);
    geos.push(kalashGeo);
    var kalashMesh = new THREE.Mesh(kalashGeo, mats.agedCopperMat);
    kalashMesh.position.set(-0.56, 0.52, 0.46);
    kalashMesh.castShadow = true;
    g.add(kalashMesh);

    var diyaGeo = new THREE.CylinderGeometry(0.09, 0.052, 0.058, 14);
    var flameGeo = new THREE.ConeGeometry(0.028, 0.095, 10);
    flameGeo.translate(0, 0.047, 0); // Pivot at wick base so flame tilts realistically in wind!
    geos.push(diyaGeo, flameGeo);
    var diyaMesh = new THREE.Mesh(diyaGeo, mats.terracottaMat);
    diyaMesh.position.set(0.32, 0.545, 0.56);
    g.add(diyaMesh);

    var flameMesh = new THREE.Mesh(flameGeo, localMats.diyaFlameMat);
    flameMesh.position.set(0.32, 0.565, 0.56);
    g.add(flameMesh);

    var shrineLight = new THREE.PointLight(0xffa442, 1.55, 9.0, 1.6);
    shrineLight.position.set(0.32, 0.80, 0.56);
    g.add(shrineLight);

    // 5 Soft Sacred Dhoop Incense Smoke Wisps rising diagonally in forest breeze!
    var smokeGeo = new THREE.PlaneGeometry(0.85, 0.85);
    geos.push(smokeGeo);
    var smokeWisps = [];
    for (var sw = 0; sw < 5; sw++) {
      var smMat = new THREE.MeshBasicMaterial({
        map: texKit.tex.mistPuffTex,
        transparent: true,
        opacity: 0.22,
        depthWrite: false,
        color: 0xf4eee6,
        side: THREE.DoubleSide
      });
      localMats.smokeMats.push(smMat);
      var smMesh = new THREE.Mesh(smokeGeo, smMat);
      smMesh.renderOrder = 1;
      g.add(smMesh);
      smokeWisps.push({ mesh: smMesh, mat: smMat, offset: sw * 0.20 });
    }

    return {
      group: g,
      flameMesh: flameMesh,
      shrineLight: shrineLight,
      smokeWisps: smokeWisps
    };
  }

  function buildFruitBasket(THREE, spot, mats, geos, sharedGeos) {
    var g = new THREE.Group();
    g.position.set(spot.x, spot.y, spot.z);

    var pts = [
      new THREE.Vector2(0.01, 0.0),
      new THREE.Vector2(0.24, 0.01),
      new THREE.Vector2(0.32, 0.14),
      new THREE.Vector2(0.42, 0.30),
      new THREE.Vector2(0.44, 0.34),
      new THREE.Vector2(0.40, 0.34),
      new THREE.Vector2(0.30, 0.15),
      new THREE.Vector2(0.21, 0.04),
      new THREE.Vector2(0.01, 0.04)
    ];
    var basketGeo = new THREE.LatheGeometry(pts, 22);
    var rimGeo = new THREE.TorusGeometry(0.425, 0.026, 8, 26);
    rimGeo.rotateX(Math.PI * 0.5);
    geos.push(basketGeo, rimGeo);

    var basketMesh = new THREE.Mesh(basketGeo, mats.wovenBasketMat);
    basketMesh.castShadow = true;
    basketMesh.receiveShadow = true;
    g.add(basketMesh);

    var rimMesh = new THREE.Mesh(rimGeo, mats.wovenBasketMat);
    rimMesh.position.y = 0.335;
    rimMesh.castShadow = true;
    g.add(rimMesh);

    var prng = M.mulberry32(8701);
    for (var i = 0; i < 16; i++) {
      var isLayer2 = i >= 9;
      var ang = (i / (isLayer2 ? 7 : 9)) * Math.PI * 2 + prng() * 0.4;
      var rad = isLayer2 ? (0.05 + prng() * 0.14) : (0.14 + prng() * 0.16);
      var isMango = i % 4 !== 0;

      var fm = new THREE.Mesh(
        isMango ? sharedGeos.mangoFruitGeo : sharedGeos.kadambaFruitGeo,
        isMango ? mats.ripeMangoMat : mats.kadambaFruitMat
      );
      fm.position.set(Math.cos(ang) * rad, isLayer2 ? 0.35 : 0.22, Math.sin(ang) * rad);
      fm.rotation.set(prng() * 1.4, prng() * Math.PI * 2, prng() * 1.4);
      fm.scale.setScalar(0.90 + prng() * 0.24);
      fm.castShadow = true;
      g.add(fm);
    }

    return g;
  }

  function buildVanBrandShilalekh(THREE, spot, mats, geos) {
    var g = new THREE.Group();
    g.position.set(spot.x, spot.y, spot.z);
    g.rotation.y = spot.rotY || -0.44;

    var footingGeo = new THREE.BoxGeometry(2.75, 0.34, 0.84);
    geos.push(footingGeo);
    var footingMesh = new THREE.Mesh(footingGeo, mats.shrineCarvedStoneMat);
    footingMesh.position.y = 0.15;
    footingMesh.castShadow = true;
    footingMesh.receiveShadow = true;
    g.add(footingMesh);

    var bodyGeo = new THREE.BoxGeometry(2.42, 0.86, 0.48);
    geos.push(bodyGeo);
    var bodyMesh = new THREE.Mesh(bodyGeo, mats.shrineCarvedStoneMat);
    bodyMesh.position.y = 0.72;
    bodyMesh.castShadow = true;
    bodyMesh.receiveShadow = true;
    g.add(bodyMesh);

    var capGeo = new THREE.BoxGeometry(2.58, 0.16, 0.60);
    geos.push(capGeo);
    var capMesh = new THREE.Mesh(capGeo, mats.shrineCarvedStoneMat);
    capMesh.position.y = 1.22;
    capMesh.castShadow = true;
    g.add(capMesh);

    // STRICTLY CLEAN REGAL TEXT ('T H E   U N T O L D   V E R S E' — ZERO ✦!)
    var plateGeo = new THREE.PlaneGeometry(2.26, 0.64);
    geos.push(plateGeo);
    var frontPlate = new THREE.Mesh(plateGeo, mats.vanBrandSteleMat);
    frontPlate.position.set(0, 0.72, 0.244);
    g.add(frontPlate);

    var backPlate = new THREE.Mesh(plateGeo, mats.vanBrandSteleMat);
    backPlate.position.set(0, 0.72, -0.244);
    backPlate.rotation.y = Math.PI;
    g.add(backPlate);

    return g;
  }

  /* --------------------------------------------------------------------------
   * 6. BUILD ORCHESTRATOR FOR FILE 3 v2.1
   * -------------------------------------------------------------------------- */
  function build(THREE, texKit, anchors) {
    var root = new THREE.Group();
    root.name = 'Van_Trees_Shrine_System';
    var geos = [];
    var mats = texKit.mats;

    var localMats = {
      darkBasaltMat: new THREE.MeshStandardMaterial({
        color: 0x262826,
        roughness: 0.40,
        metalness: 0.06,
        envMapIntensity: 0.44
      }),
      diyaFlameMat: new THREE.MeshBasicMaterial({
        color: 0xffbe52
      }),
      smokeMats: []
    };

    var sharedGeos = {
      mangoBoughGeo: buildBoughClusterGeometry(THREE, 3.4, 2.8, 9, 8111),
      salBoughGeo: buildBoughClusterGeometry(THREE, 3.9, 3.2, 9, 8131),
      bambooBoughGeo: buildBoughClusterGeometry(THREE, 2.5, 2.2, 6, 8151),
      mangoFruitGeo: buildMangoFruitGeometry(THREE),
      kadambaFruitGeo: new THREE.IcosahedronGeometry(0.11, 2),
      amaltasRacemeGeo: new THREE.ConeGeometry(0.08, 0.48, 6),
      pedicelGeo: new THREE.CylinderGeometry(0.008, 0.006, 0.24, 5)
    };
    sharedGeos.amaltasRacemeGeo.rotateX(Math.PI);
    geos.push(
      sharedGeos.mangoBoughGeo,
      sharedGeos.salBoughGeo,
      sharedGeos.bambooBoughGeo,
      sharedGeos.mangoFruitGeo,
      sharedGeos.kadambaFruitGeo,
      sharedGeos.amaltasRacemeGeo,
      sharedGeos.pedicelGeo
    );

    var aerialRootMeshes = [];
    var hangingFruitItems = [];
    var bambooSwayItems = [];

    root.add(buildHeroBanyan(THREE, anchors.banyanHero, mats, geos, aerialRootMeshes));

    anchors.heroFruitTrees.forEach(function (ht) {
      root.add(buildHeroFruitTree(THREE, ht, mats, geos, sharedGeos, hangingFruitItems));
    });

    anchors.perimeterGroves.forEach(function (pg) {
      root.add(buildPerimeterTree(THREE, pg, mats, geos, sharedGeos, bambooSwayItems));
    });

    var distSpots = anchors.distantForestSpots || [];
    if (distSpots.length > 0) {
      var distTrunkGeo = new THREE.CylinderGeometry(0.22, 0.50, 6.2, 6);
      distTrunkGeo.translate(0, 3.1, 0);
      var distCrownGeo = buildBoughClusterGeometry(THREE, 6.2, 5.2, 9, 8991);
      geos.push(distTrunkGeo, distCrownGeo);

      var trunkInst = new THREE.InstancedMesh(distTrunkGeo, mats.mangoBarkMat, distSpots.length);
      var dum = new THREE.Object3D();

      var byKind = { sal: [], palash: [], ashoka: [] };
      for (var i = 0; i < distSpots.length; i++) {
        var ds = distSpots[i];
        dum.position.set(ds.x, ds.y, ds.z);
        dum.rotation.set(0, ds.rotY, 0);
        dum.scale.set(ds.scale, ds.scale, ds.scale);
        dum.updateMatrix();
        trunkInst.setMatrixAt(i, dum.matrix);

        (byKind[ds.kind] || byKind.sal).push(ds);
      }
      trunkInst.instanceMatrix.needsUpdate = true;
      root.add(trunkInst);

      function addSpeciesCrowns(list, bMat) {
        if (!list.length) return;
        var inst = new THREE.InstancedMesh(distCrownGeo, bMat, list.length);
        inst.castShadow = false;
        inst.receiveShadow = true;
        for (var k = 0; k < list.length; k++) {
          var d = list[k];
          dum.position.set(d.x, d.y + 6.4 * d.scale, d.z);
          dum.rotation.set(0, d.rotY, 0);
          dum.scale.set(d.scale, d.scale, d.scale);
          dum.updateMatrix();
          inst.setMatrixAt(k, dum.matrix);
        }
        inst.instanceMatrix.needsUpdate = true;
        root.add(inst);
      }

      addSpeciesCrowns(byKind.sal, mats.salCanopyMat);
      addSpeciesCrowns(byKind.palash, mats.palashAmaltasBoughMat);
      addSpeciesCrowns(byKind.ashoka, mats.ashokaBlossomBoughMat);
    }

    var shrineData = buildMossyShrine(THREE, anchors.shrineSpot, mats, texKit, geos, localMats);
    root.add(shrineData.group);
    root.add(buildFruitBasket(THREE, anchors.fruitBasketSpot, mats, geos, sharedGeos));
    root.add(buildVanBrandShilalekh(THREE, anchors.brandStele, mats, geos));

    /* --- G. DETERMINISTIC WIND-DRIVEN ANIMATION --- */
    function update(t, moodKey, windStrength) {
      var wStr = windStrength !== undefined ? windStrength : 1.0;
      var isDusk = moodKey === 'shraap_eclipse';

      // Shrine Diya flicker + breeze flame lean
      var flicker = 0.88 + 0.12 * Math.sin(t * 7.8) * Math.cos(t * 13.1);
      shrineData.shrineLight.intensity = (isDusk ? 2.85 : 1.55) * flicker;
      shrineData.flameMesh.scale.set(1.0, 0.90 + 0.24 * Math.sin(t * 12.2), 1.0);
      shrineData.flameMesh.rotation.z = -0.14 * wStr + Math.sin(t * 9.5) * 0.12 * wStr;

      // Sacred Dhoop Incense Smoke Wisps rising diagonally in forest wind!
      for (var sw = 0; sw < shrineData.smokeWisps.length; sw++) {
        var sp = shrineData.smokeWisps[sw];
        var rawLife = (t * 0.34 + sp.offset) % 1.0;
        var life = rawLife < 0 ? rawLife + 1.0 : rawLife;
        var riseY = 0.65 + life * 2.15;
        var driftX = 0.38 + life * life * 1.15 * wStr + Math.sin(t * 1.8 + sw) * 0.08 * life;
        var driftZ = 0.56 + life * life * 0.68 * wStr + Math.cos(t * 1.5 + sw) * 0.06 * life;
        sp.mesh.position.set(driftX, riseY, driftZ);
        sp.mesh.scale.setScalar(0.22 + life * 0.72);
        sp.mat.opacity = Math.sin(life * Math.PI) * (isDusk ? 0.28 : 0.20);
      }

      // Banyan Aerial Prop-Roots swinging with gusts!
      for (var i = 0; i < aerialRootMeshes.length; i++) {
        var ar = aerialRootMeshes[i];
        var gustWave = Math.sin(t * 1.45 + ar.phase);
        ar.mesh.rotation.z = (0.045 + gustWave * ar.amp) * wStr;
        ar.mesh.rotation.x = (-0.028 + Math.cos(t * 1.15 + ar.phase * 1.3) * (ar.amp * 0.7)) * wStr;
      }

      // Hanging 3D Mangoes & Golden Amaltas Drops pendulum sway!
      for (var hf = 0; hf < hangingFruitItems.length; hf++) {
        var hfi = hangingFruitItems[hf];
        hfi.pivot.rotation.z = Math.sin(t * 2.15 + hfi.phase) * hfi.amp * wStr;
        hfi.pivot.rotation.x = Math.cos(t * 1.85 + hfi.phase) * (hfi.amp * 0.65) * wStr;
      }

      // Whole Bamboo Stalks bending gracefully in traveling wind waves!
      for (var bm = 0; bm < bambooSwayItems.length; bm++) {
        var bsi = bambooSwayItems[bm];
        var bend = (0.35 + 0.65 * Math.sin(t * 1.85 - bsi.phase)) * bsi.amp * wStr;
        bsi.pivot.rotation.z = -bend * 0.86;
        bsi.pivot.rotation.x = bend * 0.51;
      }
    }

    function dispose() {
      for (var i = 0; i < geos.length; i++) {
        if (geos[i] && typeof geos[i].dispose === 'function') geos[i].dispose();
      }
      geos.length = 0;
      localMats.darkBasaltMat.dispose();
      localMats.diyaFlameMat.dispose();
      for (var s = 0; s < localMats.smokeMats.length; s++) {
        localMats.smokeMats[s].dispose();
      }
      localMats.smokeMats.length = 0;
    }

    return {
      group: root,
      update: update,
      dispose: dispose
    };
  }

  /* --------------------------------------------------------------------------
   * 7. REGISTER SUBMODULE (Acode HTTP + MT Manager Auto-Loader Compatible!)
   * -------------------------------------------------------------------------- */
  var api = {
    version: '2.1.0',
    build: build
  };

  STUDIO._VanTreesShrine = api;

  if (typeof STUDIO.registerModule === 'function') {
    STUDIO.registerModule('world_07c_van_trees_shrine', api);
  } else if (STUDIO.events && typeof STUDIO.events.emit === 'function') {
    STUDIO.events.emit('module:registered', { id: 'world_07c_van_trees_shrine', module: api });
  }
})(window);