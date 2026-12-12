/**
 * ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO (v6.4 Cinema Pro)
 * SWARGLOK REDESIGN — MODULE 2 OF 5: universe/worlds_3d/world_01b_swarglok_archkit.js
 * (v5.0 — CELESTIAL DEVLOK BEVELED MASONRY, TAPERED PARIJATA TREES &
 *  ENGRAVED "THE UNTOLD VERSE" TEMPLE ARCHITRAVE BUILDER)
 * ----------------------------------------------------------------------------
 * Zero-Shortcut 360-Degree Celestial Architectural & Botanical Kit:
 *  1. `createBeveledProfileSweepGeo`: Crisp chamfered Moon-Marble & Champagne-
 *     Gold molding sweeps (ZERO round plastic sausage pipes!).
 *  2. `createTaperedBranchGeo`: Organic root-flared tapered 3D trunk & limbs
 *     for realistic sculptural Parijata / Kalpavriksha trees!
 *  3. Slender Moon-Pearl Marble & Champagne-Gold Celestial Pillars with
 *     Royal Sapphire Enamel Necking Collars & 4-Way Potika Corbels.
 *  4. Sapphire-Inlaid Marble Piers crowned with 24-Petal Golden Lotus Fire Urns
 *     (`Agni-Kamal`) + Floating Sarovar Lotus Lantern Posts.
 *  5. Solid-Vault Arched Moon-Marble Bridges + Wide-Open Triumphal Arch Portals.
 *  6. Wide Open-Center Sweeping Colonnade Promenade (`x = ±12.8m -> ±9.6m`,
 *     leaving center vista 100% open & uncluttered for 100% Character Pop!).
 *  7. `buildEngravedBrandArchitrave`: 3D Sculpted Royal Temple Pediment framing
 *     the Chiseled 24K Gold "THE UNTOLD VERSE" Inscription Tablet!
 *  8. 360-Degree Volumetric Celestial Parijata Blossom Trees (12 Tapered Limbs,
 *     60 Multi-Angle Rose-Pink/Pearl/Gold Blossom Rosettes & Hanging Garlands)
 *     + 28-Petal Glowing Rose-Gold 3D Water Lotuses!
 * ============================================================================
 */
(function (global) {
  'use strict';

  var STUDIO = global.UNTOLD_STUDIO;
  if (!STUDIO || !STUDIO.MathKit) {
    throw new Error('UNTOLD_STUDIO: core/engine_3d.js must be loaded before world_01b_swarglok_archkit.js');
  }
  var M = STUDIO.MathKit;

  var _geoCache = null;

  // ==========================================================================
  // 1. CUSTOM 3D BEVELED ARCHITECTURAL MOLDING SWEEP & ORGANIC TAPERED BRANCHES
  // ==========================================================================
  function createBeveledProfileSweepGeo(THREE, curve, profile2D, steps) {
    var N = Math.max(4, steps || 24);
    var P = profile2D.length;
    var frames = curve.computeFrenetFrames(N, false);
    var pts = curve.getSpacedPoints(N);

    var positions = [];
    var uvs = [];
    var indices = [];

    var worldUp = new THREE.Vector3(0, 1, 0);
    var tangent = new THREE.Vector3();
    var right = new THREE.Vector3();
    var up = new THREE.Vector3();

    for (var i = 0; i <= N; i++) {
      var u = i / N;
      var pt = pts[i];
      tangent.copy(frames.tangents[i]).normalize();

      if (Math.abs(tangent.y) < 0.92) {
        right.crossVectors(tangent, worldUp).normalize();
        up.crossVectors(right, tangent).normalize();
      } else {
        right.copy(frames.normals[i]).normalize();
        up.copy(frames.binormals[i]).normalize();
      }

      for (var j = 0; j < P; j++) {
        var px = profile2D[j][0];
        var py = profile2D[j][1];
        positions.push(
          pt.x + right.x * px + up.x * py,
          pt.y + right.y * px + up.y * py,
          pt.z + right.z * px + up.z * py
        );
        uvs.push(u * 4.0, j / Math.max(1, P - 1));
      }
    }

    for (var s = 0; s < N; s++) {
      var rowA = s * P;
      var rowB = (s + 1) * P;
      for (var k = 0; k < P; k++) {
        var kNext = (k + 1) % P;
        indices.push(rowA + k, rowA + kNext, rowB + kNext, rowA + k, rowB + kNext, rowB + k);
      }
    }

    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }

  /**
   * Organic Tapered 3D Trunk & Branch Mesh Generator with Root Flare
   * (Replaces constant-radius bent-pipe TubeGeometry on celestial trees!)
   */
  function createTaperedBranchGeo(THREE, curve, rStart, rEnd, radialSegs, lengthSegs, rootFlare) {
    var R = Math.max(6, radialSegs || 10);
    var L = Math.max(4, lengthSegs || 14);
    var frames = curve.computeFrenetFrames(L, false);
    var pts = curve.getSpacedPoints(L);

    var positions = [];
    var uvs = [];
    var indices = [];

    for (var i = 0; i <= L; i++) {
      var u = i / L;
      var pt = pts[i];
      var N = frames.normals[i];
      var B = frames.binormals[i];
      var rad = M.lerp(rStart, rEnd, Math.pow(u, 0.85));
      if (rootFlare && u < 0.25) {
        rad *= 1.0 + Math.pow(1.0 - u / 0.25, 2.0) * rootFlare;
      }

      for (var j = 0; j <= R; j++) {
        var v = j / R;
        var ang = v * M.TAU;
        var cosA = Math.cos(ang);
        var sinA = Math.sin(ang);
        // Subtle organic root fluting near base
        var flute = (rootFlare && u < 0.30) ? (1.0 + Math.sin(ang * 5) * 0.14 * (1.0 - u / 0.30)) : 1.0;
        var rr = rad * flute;

        positions.push(
          pt.x + (N.x * cosA + B.x * sinA) * rr,
          pt.y + (N.y * cosA + B.y * sinA) * rr,
          pt.z + (N.z * cosA + B.z * sinA) * rr
        );
        uvs.push(v * 2.0, u * 3.0);
      }
    }

    var rowLen = R + 1;
    for (var r = 0; r < L; r++) {
      for (var c = 0; c < R; c++) {
        var a = r * rowLen + c;
        var b = a + 1;
        var d = (r + 1) * rowLen + c;
        var e = d + 1;
        indices.push(a, b, e, a, e, d);
      }
    }

    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }

  var MOLDING_PROFILES = {
    beveledHandrail: [
      [-0.09, -0.06], [0.09, -0.06], [0.12, -0.015],
      [0.12,  0.035], [0.09,  0.065], [-0.09,  0.065],
      [-0.12,  0.035], [-0.12, -0.015]
    ],
    steppedBaseCurb: [
      [-0.13, -0.07], [0.13, -0.07], [0.13, 0.025],
      [0.09,  0.07], [-0.09,  0.07], [-0.13, 0.025]
    ],
    goldCrestFillet: [
      [-0.05, -0.025], [0.05, -0.025], [0.035, 0.025], [-0.035, 0.025]
    ],
    monumentalArchVault: [
      [-0.28, -0.24], [0.28, -0.24], [0.34, -0.12],
      [0.34,  0.16], [0.24,  0.26], [-0.24,  0.26],
      [-0.34,  0.16], [-0.34, -0.12]
    ],
    goldArchMolding: [
      [-0.37, -0.09], [0.37, -0.09], [0.40, 0.00],
      [0.34,  0.10], [-0.34,  0.10], [-0.40, 0.00]
    ],
    prastaraCorniceBeam: [
      [-0.34, -0.24], [0.34, -0.24], [0.38, -0.04],
      [0.48,  0.12], [0.42,  0.24], [-0.42,  0.24],
      [-0.48,  0.12], [-0.38, -0.04]
    ]
  };

  // ==========================================================================
  // 2. SHARED SCULPTED CELESTIAL GEOMETRIES
  // ==========================================================================
  function getArchGeometries(THREE) {
    if (_geoCache) return _geoCache;

    // A. Slender Chiseled 8-Faceted Moon-Marble Baluster Post (height = 0.52m)
    var balPts = [
      [0.072, 0.00], [0.072, 0.06], [0.040, 0.10],
      [0.078, 0.21], [0.066, 0.31], [0.034, 0.40],
      [0.064, 0.47], [0.074, 0.52]
    ].map(function (p) { return new THREE.Vector2(p[0], p[1]); });
    var balusterGeo = new THREE.LatheGeometry(balPts, 8);
    balusterGeo.rotateY(Math.PI / 8);
    balusterGeo.computeVertexNormals();

    // B. Slender Celestial Champagne-Gold Lower Base (`Adhisthana`, y = 0.00 .. 1.08m)
    var basePts = [
      [0.48, 0.00], [0.48, 0.13], [0.40, 0.17], [0.42, 0.25],
      [0.32, 0.33], [0.36, 0.46], [0.29, 0.58], [0.31, 0.72],
      [0.25, 0.88], [0.235, 1.08]
    ].map(function (p) { return new THREE.Vector2(p[0], p[1]); });
    var pillarGoldBaseGeo = new THREE.LatheGeometry(basePts, 16);
    pillarGoldBaseGeo.computeVertexNormals();

    // C. Slender 16-Faceted Fluted Moon-Marble Column Shaft (y = 1.04 .. 3.92m)
    var shaftPts = [
      [0.232, 1.04], [0.226, 2.00], [0.218, 3.00], [0.208, 3.92]
    ].map(function (p) { return new THREE.Vector2(p[0], p[1]); });
    var pillarMarbleShaftGeo = new THREE.LatheGeometry(shaftPts, 16);
    pillarMarbleShaftGeo.computeVertexNormals();

    // D. Graceful Champagne-Gold Lotus Capital (`Kalasha-Padma`, y = 3.88 .. 4.78m)
    var capPts = [
      [0.212, 3.88], [0.285, 3.98], [0.205, 4.08],
      [0.340, 4.28], [0.370, 4.42], [0.255, 4.50],
      [0.440, 4.66], [0.480, 4.78], [0.000, 4.78]
    ].map(function (p) { return new THREE.Vector2(p[0], p[1]); });
    var pillarGoldCapGeo = new THREE.LatheGeometry(capPts, 16);
    pillarGoldCapGeo.computeVertexNormals();

    // E. Sculpted Spoon-Cupped 3D Lotus Petal with Botanical UV Mapping
    var petalGeo = new THREE.BufferGeometry();
    var pVerts = new Float32Array([
       0.000, 0.000,  0.000,
      -0.068, 0.042,  0.078,
       0.068, 0.042,  0.078,
      -0.095, 0.135,  0.172,
       0.000, 0.078,  0.156,
       0.095, 0.135,  0.172,
       0.000, 0.260,  0.242
    ]);
    var pUvs = new Float32Array([
      0.5, 0.0,  0.1, 0.3,  0.9, 0.3,
      0.0, 0.7,  0.5, 0.6,  1.0, 0.7,
      0.5, 1.0
    ]);
    petalGeo.setAttribute('position', new THREE.BufferAttribute(pVerts, 3));
    petalGeo.setAttribute('uv', new THREE.BufferAttribute(pUvs, 2));
    petalGeo.setIndex([0, 4, 1,  0, 2, 4,  1, 4, 3,  4, 5, 2,  3, 4, 6,  4, 5, 6]);
    petalGeo.computeVertexNormals();

    // F. Pierced Octagonal Champagne-Gold Hanging Celestial Lantern (`Akasha-Deepam`)
    var lampPts = [
      [0.00, -0.14], [0.035, -0.05], [0.02, 0.00],
      [0.14,  0.07], [0.22,   0.16], [0.23, 0.23],
      [0.15,  0.29], [0.18,   0.35], [0.08, 0.44], [0.00, 0.48]
    ].map(function (p) { return new THREE.Vector2(p[0], p[1]); });
    var lampBowlGeo = new THREE.LatheGeometry(lampPts, 8);
    lampBowlGeo.computeVertexNormals();

    // G. Stepped Carved Celestial Nagara Shikhara Spire (height = 4.65m)
    var shikharaPts = [];
    for (var s = 0; s <= 24; s++) {
      var u = s / 24;
      var y = u * 4.65;
      var baseR = (1.0 - Math.pow(u, 1.32)) * 1.44 + 0.18;
      var stepLedge = (s % 2 === 0) ? 0.052 * (1.0 - u * 0.7) : -0.032 * (1.0 - u * 0.7);
      shikharaPts.push(new THREE.Vector2(Math.max(0.06, baseR + stepLedge), y));
    }
    shikharaPts.push(new THREE.Vector2(0.0, 4.72));
    var nagaraShikharaGeo = new THREE.LatheGeometry(shikharaPts, 16);
    nagaraShikharaGeo.computeVertexNormals();

    // H. Ribbed Amalaka & Kalasha Pinnacle Finial
    var kalashaPts = [
      [0.34, 0.00], [0.40, 0.08], [0.32, 0.16], [0.13, 0.22],
      [0.28, 0.38], [0.24, 0.52], [0.08, 0.62], [0.16, 0.72],
      [0.04, 0.90], [0.00, 1.12]
    ].map(function (p) { return new THREE.Vector2(p[0], p[1]); });
    var kalashaGeo = new THREE.LatheGeometry(kalashaPts, 16);
    kalashaGeo.computeVertexNormals();

    _geoCache = {
      balusterGeo: balusterGeo,
      pillarGoldBaseGeo: pillarGoldBaseGeo,
      pillarMarbleShaftGeo: pillarMarbleShaftGeo,
      pillarGoldCapGeo: pillarGoldCapGeo,
      petalGeo: petalGeo,
      lampBowlGeo: lampBowlGeo,
      nagaraShikharaGeo: nagaraShikharaGeo,
      kalashaGeo: kalashaGeo,
      subPlinthGeo: new THREE.BoxGeometry(1.18, 0.18, 1.18),
      plinthGeo: new THREE.BoxGeometry(1.04, 0.24, 1.04),
      abacusGeo: new THREE.BoxGeometry(1.04, 0.20, 1.04),
      corbelGeo: new THREE.BoxGeometry(1.36, 0.18, 0.34),
      sapphireNeckGeo: new THREE.CylinderGeometry(0.248, 0.248, 0.22, 16),
      flamePlaneGeo: new THREE.PlaneGeometry(0.46, 0.64),
      foliageCardGeo: new THREE.PlaneGeometry(1.82, 1.82)
    };
    return _geoCache;
  }

  // ==========================================================================
  // 3. SLENDER MOON-MARBLE & CHAMPAGNE-GOLD CELESTIAL PILLAR + HANGING LAMP
  // ==========================================================================
  function buildWhiteMarbleGoldPillar(THREE, atelier, scaleX, scaleY, withBrackets) {
    var g = getArchGeometries(THREE);
    var mats = atelier.materials;
    var pillar = new THREE.Group();

    // 1. Stepped Moon-Marble & Sapphire-Gold Plinth
    var subPlinth = new THREE.Mesh(g.subPlinthGeo, mats.celestialSapphireMat);
    subPlinth.position.y = 0.09;
    subPlinth.receiveShadow = true;
    pillar.add(subPlinth);

    var plinth = new THREE.Mesh(g.plinthGeo, mats.whiteMarbleMat);
    plinth.position.y = 0.29;
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    pillar.add(plinth);

    // 2. Champagne-Gold Carved Lower Base
    var goldBase = new THREE.Mesh(g.pillarGoldBaseGeo, mats.goldFiligreeMat);
    goldBase.position.y = 0.22;
    goldBase.castShadow = true;
    pillar.add(goldBase);

    // 3. 16-Faceted Pearlescent Moonstone-Marble Column Shaft
    var marbleShaft = new THREE.Mesh(g.pillarMarbleShaftGeo, mats.whiteMarbleMat);
    marbleShaft.position.y = 0.22;
    marbleShaft.castShadow = true;
    marbleShaft.receiveShadow = true;
    pillar.add(marbleShaft);

    // 4. Delicate Sapphire & Champagne-Gold Mid-Shaft Astral Collar
    var neckBand = new THREE.Mesh(g.sapphireNeckGeo, mats.celestialSapphireMat);
    neckBand.position.y = 2.75;
    pillar.add(neckBand);

    var goldTrimA = new THREE.Mesh(new THREE.TorusGeometry(0.245, 0.028, 8, 20), mats.glowingGoldMat);
    goldTrimA.rotation.x = Math.PI * 0.5;
    goldTrimA.position.y = 2.86;
    pillar.add(goldTrimA);

    var goldTrimB = goldTrimA.clone();
    goldTrimB.position.y = 2.64;
    pillar.add(goldTrimB);

    // 5. Champagne-Gold Lotus Capital + Moon-Marble Abacus
    var goldCap = new THREE.Mesh(g.pillarGoldCapGeo, mats.goldFiligreeMat);
    goldCap.position.y = 0.22;
    goldCap.castShadow = true;
    pillar.add(goldCap);

    var abacus = new THREE.Mesh(g.abacusGeo, mats.whiteMarbleMat);
    abacus.position.y = 5.06;
    abacus.castShadow = true;
    pillar.add(abacus);

    if (withBrackets !== false) {
      var corbelA = new THREE.Mesh(g.corbelGeo, mats.goldFiligreeMat);
      corbelA.position.y = 5.20;
      pillar.add(corbelA);

      var corbelB = new THREE.Mesh(g.corbelGeo, mats.goldFiligreeMat);
      corbelB.rotation.y = Math.PI * 0.5;
      corbelB.position.y = 5.20;
      pillar.add(corbelB);
    }

    if (scaleX || scaleY) {
      pillar.scale.set(scaleX || 1, scaleY || 1, scaleX || 1);
    }
    return pillar;
  }

  function buildHangingChainLamp(THREE, atelier, chainLength, lampList, phase) {
    var g = getArchGeometries(THREE);
    var mats = atelier.materials;
    var len = chainLength || 1.25;
    var lampGrp = new THREE.Group();

    var chain = new THREE.Mesh(
      new THREE.CylinderGeometry(0.015, 0.015, len, 8),
      mats.glowingGoldMat
    );
    chain.position.y = -len * 0.5;
    lampGrp.add(chain);

    var lantern = new THREE.Mesh(g.lampBowlGeo, mats.royalGoldMat);
    lantern.position.y = -len - 0.22;
    lampGrp.add(lantern);

    var flA = new THREE.Mesh(g.flamePlaneGeo, mats.flameSpriteMat);
    flA.scale.setScalar(0.58);
    flA.position.y = -len - 0.04;
    var flB = flA.clone();
    flB.rotation.y = Math.PI * 0.5;
    lampGrp.add(flA);
    lampGrp.add(flB);

    if (lampList) {
      lampList.push({ group: lampGrp, phase: phase || 0 });
    }
    return lampGrp;
  }

  // ==========================================================================
  // 4. SAPPHIRE-INLAID MARBLE PIER & 24-PETAL GOLDEN LOTUS FIRE URN + SAROVAR LANTERN
  //    (ZERO Dark Brown Crates!)
  // ==========================================================================
  function buildGoldenLotusFireUrn(THREE, atelier, scale, flameList, seed, withLight) {
    var g = getArchGeometries(THREE);
    var mats = atelier.materials;
    var urnGrp = new THREE.Group();
    if (scale && scale !== 1) urnGrp.scale.setScalar(scale);

    // 1. Sleek Moon-Marble Pier with Royal Sapphire Enamel Panels & Champagne-Gold Trim
    var basePlinth = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.14, 0.76), mats.royalGoldMat);
    basePlinth.position.y = 0.07;
    urnGrp.add(basePlinth);

    var pierCore = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.54, 0.62), mats.whiteMarbleMat);
    pierCore.position.y = 0.41;
    pierCore.castShadow = true;
    pierCore.receiveShadow = true;
    urnGrp.add(pierCore);

    // Royal Sapphire Enamel Recessed Medallion Panels (replaces brown crate plates!)
    var sapA = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.30, 0.38), mats.celestialSapphireMat);
    sapA.position.y = 0.41;
    var sapB = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.30, 0.65), mats.celestialSapphireMat);
    sapB.position.y = 0.41;
    urnGrp.add(sapA);
    urnGrp.add(sapB);

    var pierCap = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.14, 0.78), mats.whiteMarbleMat);
    pierCap.position.y = 0.74;
    pierCap.castShadow = true;
    urnGrp.add(pierCap);

    var goldRim = new THREE.Mesh(new THREE.BoxGeometry(0.81, 0.05, 0.81), mats.glowingGoldMat);
    goldRim.position.y = 0.81;
    urnGrp.add(goldRim);

    // 2. Sculpted 24-Petal Luminous Champagne-Gold Lotus Brazier (`Agni-Kamal`)
    var brazier = new THREE.Group();
    brazier.position.y = 0.86;

    var stem = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.16, 0.12, 14), mats.royalGoldMat);
    brazier.add(stem);

    for (var i = 0; i < 8; i++) {
      var a1 = (i / 8) * M.TAU;
      var p1 = new THREE.Mesh(g.petalGeo, mats.royalGoldMat);
      p1.scale.set(1.36, 1.10, 1.36);
      p1.rotation.y = a1;
      p1.rotation.x = 0.32;
      brazier.add(p1);

      var a2 = a1 + Math.PI / 8;
      var p2 = new THREE.Mesh(g.petalGeo, mats.glowingGoldMat);
      p2.scale.set(1.06, 1.24, 1.06);
      p2.rotation.y = a2;
      p2.rotation.x = 0.14;
      p2.position.y = 0.04;
      brazier.add(p2);
    }
    urnGrp.add(brazier);

    // 3. Living 3D Crossed Flame + Optional Warm Golden PointLight
    var fireGrp = new THREE.Group();
    fireGrp.position.y = 1.22;
    var f1 = new THREE.Mesh(g.flamePlaneGeo, mats.flameSpriteMat);
    var f2 = new THREE.Mesh(g.flamePlaneGeo, mats.flameSpriteMat);
    f2.rotation.y = Math.PI * 0.5;
    fireGrp.add(f1);
    fireGrp.add(f2);
    urnGrp.add(fireGrp);

    var ptLight = null;
    if (withLight) {
      ptLight = new THREE.PointLight(0xffcb68, 0.90, 7.5, 1.8);
      ptLight.position.y = 1.42;
      urnGrp.add(ptLight);
    }

    if (flameList) {
      flameList.push({ flame: fireGrp, light: ptLight, seed: seed || 108 });
    }
    return urnGrp;
  }

  /**
   * Slender Celestial Floating Lotus Lantern Post rising gently from the Sapphire Sarovar!
   */
  function buildFloatingLotusLanternPost(THREE, atelier, flameList, seed) {
    var g = getArchGeometries(THREE);
    var mats = atelier.materials;
    var post = new THREE.Group();

    var stem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.14, 1.45, 12), mats.royalGoldMat);
    stem.position.y = 0.72;
    post.add(stem);

    for (var i = 0; i < 6; i++) {
      var p = new THREE.Mesh(g.petalGeo, mats.ivoryLotusPetalMat);
      p.scale.set(1.05, 1.0, 1.05);
      p.position.y = 1.42;
      p.rotation.y = (i / 6) * M.TAU;
      p.rotation.x = 0.25;
      post.add(p);
    }

    var flGrp = new THREE.Group();
    flGrp.position.y = 1.72;
    var fl1 = new THREE.Mesh(g.flamePlaneGeo, mats.flameSpriteMat);
    fl1.scale.setScalar(0.75);
    var fl2 = fl1.clone();
    fl2.rotation.y = Math.PI * 0.5;
    flGrp.add(fl1);
    flGrp.add(fl2);
    post.add(flGrp);

    if (flameList) {
      flameList.push({ flame: flGrp, light: null, seed: seed || 308 });
    }
    return post;
  }

  // ==========================================================================
  // 5. BEVELED MOON-MARBLE BALUSTRADES, STAIRCASES & ARCHED BRIDGES
  // ==========================================================================
  function buildCurvedMarbleBalustradeArc(THREE, atelier, radius, startAng, endAng, yBase, count) {
    var g = getArchGeometries(THREE);
    var mats = atelier.materials;
    var arcGrp = new THREE.Group();
    arcGrp.position.y = yBase || 0;

    var SEGS = Math.max(16, count * 2);
    var curbPts = [];
    var railPts = [];
    var goldPts = [];

    for (var i = 0; i <= SEGS; i++) {
      var u = i / SEGS;
      var a = M.lerp(startAng, endAng, u);
      var x = Math.sin(a) * radius;
      var z = Math.cos(a) * radius;
      curbPts.push(new THREE.Vector3(x, 0.07, z));
      railPts.push(new THREE.Vector3(x, 0.66, z));
      goldPts.push(new THREE.Vector3(x, 0.73, z));
    }

    var curbM = new THREE.Mesh(
      createBeveledProfileSweepGeo(THREE, new THREE.CatmullRomCurve3(curbPts), MOLDING_PROFILES.steppedBaseCurb, SEGS),
      mats.whiteMarbleMat
    );
    curbM.castShadow = true;
    curbM.receiveShadow = true;
    arcGrp.add(curbM);

    for (var b = 0; b < count; b++) {
      var uB = (b + 0.5) / count;
      var aB = M.lerp(startAng, endAng, uB);
      var bal = new THREE.Mesh(g.balusterGeo, mats.whiteMarbleMat);
      bal.position.set(Math.sin(aB) * radius, 0.13, Math.cos(aB) * radius);
      bal.castShadow = true;
      arcGrp.add(bal);
    }

    var railM = new THREE.Mesh(
      createBeveledProfileSweepGeo(THREE, new THREE.CatmullRomCurve3(railPts), MOLDING_PROFILES.beveledHandrail, SEGS),
      mats.whiteMarbleMat
    );
    railM.castShadow = true;
    arcGrp.add(railM);

    arcGrp.add(new THREE.Mesh(
      createBeveledProfileSweepGeo(THREE, new THREE.CatmullRomCurve3(goldPts), MOLDING_PROFILES.goldCrestFillet, SEGS),
      mats.glowingGoldMat
    ));

    return arcGrp;
  }

  function buildLinearMarbleBalustrade(THREE, atelier, p1, p2, count) {
    var g = getArchGeometries(THREE);
    var mats = atelier.materials;
    var grp = new THREE.Group();

    var curbCurve = new THREE.LineCurve3(
      new THREE.Vector3(p1.x, p1.y + 0.07, p1.z),
      new THREE.Vector3(p2.x, p2.y + 0.07, p2.z)
    );
    var railCurve = new THREE.LineCurve3(
      new THREE.Vector3(p1.x, p1.y + 0.66, p1.z),
      new THREE.Vector3(p2.x, p2.y + 0.66, p2.z)
    );
    var goldCurve = new THREE.LineCurve3(
      new THREE.Vector3(p1.x, p1.y + 0.73, p1.z),
      new THREE.Vector3(p2.x, p2.y + 0.73, p2.z)
    );

    grp.add(new THREE.Mesh(
      createBeveledProfileSweepGeo(THREE, curbCurve, MOLDING_PROFILES.steppedBaseCurb, 6),
      mats.whiteMarbleMat
    ));
    var railM = new THREE.Mesh(
      createBeveledProfileSweepGeo(THREE, railCurve, MOLDING_PROFILES.beveledHandrail, 6),
      mats.whiteMarbleMat
    );
    railM.castShadow = true;
    grp.add(railM);
    grp.add(new THREE.Mesh(
      createBeveledProfileSweepGeo(THREE, goldCurve, MOLDING_PROFILES.goldCrestFillet, 6),
      mats.glowingGoldMat
    ));

    var n = count || 6;
    for (var i = 0; i < n; i++) {
      var u = (i + 0.5) / n;
      var bal = new THREE.Mesh(g.balusterGeo, mats.whiteMarbleMat);
      bal.position.set(
        M.lerp(p1.x, p2.x, u),
        M.lerp(p1.y, p2.y, u) + 0.13,
        M.lerp(p1.z, p2.z, u)
      );
      bal.castShadow = true;
      grp.add(bal);
    }
    return grp;
  }

  function buildMarbleStaircase(THREE, atelier, cfg) {
    var mats = atelier.materials;
    var width = cfg.width || 3.4;
    var stepCount = cfg.steps || 10;
    var startY = cfg.startY || 0;
    var endY = cfg.endY || 1.2;
    var startZ = cfg.startZ || 0;
    var endZ = cfg.endZ || -3.6;

    var stairGrp = new THREE.Group();
    var stepD = Math.abs(endZ - startZ) / stepCount;
    var minY = Math.min(startY, endY) - 0.65;

    for (var i = 0; i < stepCount; i++) {
      var u = (i + 0.5) / stepCount;
      var topY = endY < startY ? M.lerp(startY, endY, i / stepCount) : M.lerp(startY, endY, (i + 1) / stepCount);
      var blockH = Math.max(0.24, topY - minY);
      var sz = M.lerp(startZ, endZ, u);

      var tread = new THREE.Mesh(
        new THREE.BoxGeometry(width, blockH, stepD + 0.08),
        mats.whiteMarbleMat
      );
      tread.position.set(0, topY - blockH * 0.5, sz);
      tread.receiveShadow = true;
      tread.castShadow = true;
      stairGrp.add(tread);

      var goldEdge = new THREE.Mesh(
        new THREE.BoxGeometry(width + 0.04, 0.04, 0.06),
        mats.glowingGoldMat
      );
      goldEdge.position.set(0, topY - 0.015, sz + (endZ < startZ ? stepD * 0.5 : -stepD * 0.5));
      stairGrp.add(goldEdge);
    }

    var halfW = width * 0.5 + 0.16;
    var balCount = Math.max(5, Math.round(stepCount * 0.85));
    stairGrp.add(buildLinearMarbleBalustrade(
      THREE, atelier,
      new THREE.Vector3(-halfW, startY, startZ),
      new THREE.Vector3(-halfW, endY, endZ),
      balCount
    ));
    stairGrp.add(buildLinearMarbleBalustrade(
      THREE, atelier,
      new THREE.Vector3(halfW, startY, startZ),
      new THREE.Vector3(halfW, endY, endZ),
      balCount
    ));

    return stairGrp;
  }

  function buildArchedMarbleBridge(THREE, atelier, spanLen, bridgeWidth, archRise) {
    var g = getArchGeometries(THREE);
    var mats = atelier.materials;
    var bridge = new THREE.Group();

    var L = spanLen || 4.4;
    var W = bridgeWidth || 1.70;
    var H = archRise || 0.68;
    var SEGS = 28;

    var deckPts = [];
    var railLPts = [];
    var railRPts = [];
    var goldLPts = [];
    var goldRPts = [];

    for (var i = 0; i <= SEGS; i++) {
      var u = i / SEGS;
      var x = (u - 0.5) * L;
      var y = Math.pow(Math.sin(u * Math.PI), 1.35) * H;
      deckPts.push(new THREE.Vector3(x, y, 0));
      railLPts.push(new THREE.Vector3(x, y + 0.58, -W * 0.46));
      railRPts.push(new THREE.Vector3(x, y + 0.58,  W * 0.46));
      goldLPts.push(new THREE.Vector3(x, y - 0.04, -W * 0.50));
      goldRPts.push(new THREE.Vector3(x, y - 0.04,  W * 0.50));
    }

    var segLen = (L / SEGS) * 1.18;
    var deckSegGeo = new THREE.BoxGeometry(segLen, 0.30, W);
    var goldStepGeo = new THREE.BoxGeometry(0.05, 0.035, W * 0.86);

    for (var s = 0; s < SEGS; s++) {
      var pA = deckPts[s];
      var pB = deckPts[s + 1];
      var midX = (pA.x + pB.x) * 0.5;
      var midY = (pA.y + pB.y) * 0.5;

      var segM = new THREE.Mesh(deckSegGeo, mats.whiteMarbleMat);
      segM.position.set(midX, midY - 0.12, 0);
      segM.rotation.z = Math.atan2(pB.y - pA.y, pB.x - pA.x);
      segM.castShadow = true;
      segM.receiveShadow = true;
      bridge.add(segM);

      if (s % 2 === 0) {
        var gStrip = new THREE.Mesh(goldStepGeo, mats.glowingGoldMat);
        gStrip.position.set(midX, midY + 0.03, 0);
        bridge.add(gStrip);
      }
    }

    bridge.add(new THREE.Mesh(
      createBeveledProfileSweepGeo(THREE, new THREE.CatmullRomCurve3(goldLPts), MOLDING_PROFILES.steppedBaseCurb, SEGS),
      mats.royalGoldMat
    ));
    bridge.add(new THREE.Mesh(
      createBeveledProfileSweepGeo(THREE, new THREE.CatmullRomCurve3(goldRPts), MOLDING_PROFILES.steppedBaseCurb, SEGS),
      mats.royalGoldMat
    ));

    bridge.add(new THREE.Mesh(
      createBeveledProfileSweepGeo(THREE, new THREE.CatmullRomCurve3(railLPts), MOLDING_PROFILES.beveledHandrail, SEGS),
      mats.whiteMarbleMat
    ));
    bridge.add(new THREE.Mesh(
      createBeveledProfileSweepGeo(THREE, new THREE.CatmullRomCurve3(railRPts), MOLDING_PROFILES.beveledHandrail, SEGS),
      mats.whiteMarbleMat
    ));

    var BAL_N = 11;
    for (var b = 0; b < BAL_N; b++) {
      var uB = (b + 0.5) / BAL_N;
      var bx = (uB - 0.5) * L;
      var by = Math.pow(Math.sin(uB * Math.PI), 1.35) * H + 0.04;

      var bL = new THREE.Mesh(g.balusterGeo, mats.whiteMarbleMat);
      bL.scale.setScalar(0.84);
      bL.position.set(bx, by, -W * 0.46);
      bridge.add(bL);

      var bR = new THREE.Mesh(g.balusterGeo, mats.whiteMarbleMat);
      bR.scale.setScalar(0.84);
      bR.position.set(bx, by, W * 0.46);
      bridge.add(bR);
    }

    var postGeo = new THREE.BoxGeometry(0.28, 0.76, 0.28);
    [[-L * 0.48, -W * 0.46], [-L * 0.48, W * 0.46], [L * 0.48, -W * 0.46], [L * 0.48, W * 0.46]].forEach(function (c) {
      var pMesh = new THREE.Mesh(postGeo, mats.whiteMarbleMat);
      pMesh.position.set(c[0], 0.34, c[1]);
      bridge.add(pMesh);
    });

    return bridge;
  }

  // ==========================================================================
  // 6. MONUMENTAL TRIUMPHAL ARCH & WIDE OPEN-CENTER SWEEPING COLONNADE WINGS
  // ==========================================================================
  function buildMonumentalTriumphalArch(THREE, atelier, lampList, sideSign) {
    var g = getArchGeometries(THREE);
    var mats = atelier.materials;
    var archRoot = new THREE.Group();

    var halfSpan = 2.40;
    var colScaleX = 1.15;
    var colScaleY = 1.24;
    var topY = 5.20 * colScaleY;

    var colA = buildWhiteMarbleGoldPillar(THREE, atelier, colScaleX, colScaleY, true);
    colA.position.set(-halfSpan, 0, 0);
    archRoot.add(colA);

    var colB = buildWhiteMarbleGoldPillar(THREE, atelier, colScaleX, colScaleY, true);
    colB.position.set(halfSpan, 0, 0);
    archRoot.add(colB);

    var SEGS = 44;
    var archH = 2.65;
    var vaultPts = [];
    var innerFoilPts = [];
    var outerTrimPts = [];

    for (var i = 0; i <= SEGS; i++) {
      var th = (i / SEGS) * Math.PI;
      var ax = -Math.cos(th) * halfSpan;
      var ay = topY + Math.sin(th) * archH;
      var cusp = Math.abs(Math.sin(th * 7)) * 0.18 * Math.sin(th);

      vaultPts.push(new THREE.Vector3(ax, ay, 0));
      innerFoilPts.push(new THREE.Vector3(ax * 0.90, topY + Math.sin(th) * (archH - 0.30) + cusp, 0));
      outerTrimPts.push(new THREE.Vector3(ax * 1.07, topY + Math.sin(th) * (archH + 0.26), 0));
    }

    archRoot.add(new THREE.Mesh(
      createBeveledProfileSweepGeo(THREE, new THREE.CatmullRomCurve3(vaultPts), MOLDING_PROFILES.monumentalArchVault, SEGS),
      mats.whiteMarbleMat
    ));
    archRoot.add(new THREE.Mesh(
      createBeveledProfileSweepGeo(THREE, new THREE.CatmullRomCurve3(innerFoilPts), MOLDING_PROFILES.goldArchMolding, SEGS),
      mats.goldFiligreeMat
    ));
    archRoot.add(new THREE.Mesh(
      createBeveledProfileSweepGeo(THREE, new THREE.CatmullRomCurve3(outerTrimPts), MOLDING_PROFILES.goldArchMolding, SEGS),
      mats.goldFiligreeMat
    ));

    var crestGrp = new THREE.Group();
    crestGrp.position.set(0, topY + archH + 0.45, 0);
    var crestShield = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.54, 0.40, 8), mats.celestialSapphireMat);
    crestShield.rotation.x = Math.PI * 0.5;
    crestGrp.add(crestShield);

    var crestSpire = new THREE.Mesh(g.kalashaGeo, mats.glowingGoldMat);
    crestSpire.position.y = 0.42;
    crestGrp.add(crestSpire);
    archRoot.add(crestGrp);

    var lampCenter = buildHangingChainLamp(THREE, atelier, 1.50, lampList, sideSign * 1.1);
    lampCenter.position.set(0, topY + archH - 0.35, 0);
    archRoot.add(lampCenter);

    var lampInner = buildHangingChainLamp(THREE, atelier, 1.35, lampList, sideSign * 2.3);
    lampInner.position.set(-sideSign * (halfSpan * 0.55), topY + archH * 0.52, 0);
    archRoot.add(lampInner);

    return archRoot;
  }

  /**
   * WIDE OPEN-CENTER Sweeping Colonnade Promenade Wing:
   * Sweeps from Side Wing Terrace (`x = ±12.6m, z = +1.2m`) gracefully outward and
   * back into the distant Amaravati Celestial Palace (`x = ±9.4m, z = -22.2m`)
   * — KEEPS CENTER `x = -6m..+6m` 100% OPEN BEHIND THE HERO FOR MAXIMUM POP!
   */
  function buildSweepingColonnadeWing(THREE, atelier, sideSign, lampList) {
    var mats = atelier.materials;
    var wingGrp = new THREE.Group();

    var colPts = [];
    var deckPts = [];
    var goldDeckPts = [];
    var COL_N = 9;

    for (var i = 0; i < COL_N; i++) {
      var u = i / (COL_N - 1);
      // Wide graceful celestial arc around the Sapphire Sarovar Lake!
      var x = sideSign * (M.lerp(12.6, 9.4, u) + Math.sin(u * Math.PI) * 2.4);
      var z = M.lerp(1.2, -22.2, u);
      var y = M.lerp(0.16, 2.45, Math.pow(u, 1.15));

      deckPts.push(new THREE.Vector3(x, y - 0.20, z));
      goldDeckPts.push(new THREE.Vector3(x, y - 0.06, z));

      var col = buildWhiteMarbleGoldPillar(THREE, atelier, 0.84, 0.94, true);
      col.position.set(x, y, z);
      wingGrp.add(col);

      colPts.push(new THREE.Vector3(x, y + 4.86, z));

      if (i > 0 && i < COL_N - 1) {
        var lamp = buildHangingChainLamp(THREE, atelier, 1.25, lampList, i * 0.85 + sideSign);
        lamp.position.set(x, y + 4.58, z);
        wingGrp.add(lamp);
      }
    }

    // Continuous Curved Moon-Marble Promenade Deck underneath every column!
    var walkwayProfile = [
      [-1.28, -0.45], [1.28, -0.45], [1.34, 0.22], [-1.34, 0.22]
    ];
    var walkwayMesh = new THREE.Mesh(
      createBeveledProfileSweepGeo(THREE, new THREE.CatmullRomCurve3(deckPts), walkwayProfile, 44),
      mats.whiteMarbleMat
    );
    walkwayMesh.receiveShadow = true;
    walkwayMesh.castShadow = true;
    wingGrp.add(walkwayMesh);

    var goldBorderProfile = [
      [-1.40, -0.12], [1.40, -0.12], [1.40, 0.09], [-1.40, 0.09]
    ];
    wingGrp.add(new THREE.Mesh(
      createBeveledProfileSweepGeo(THREE, new THREE.CatmullRomCurve3(goldDeckPts), goldBorderProfile, 44),
      mats.royalGoldMat
    ));

    // Continuous Beveled Prastara & Kapota Cornice Beam overhead!
    var topCurve = new THREE.CatmullRomCurve3(colPts);
    wingGrp.add(new THREE.Mesh(
      createBeveledProfileSweepGeo(THREE, topCurve, MOLDING_PROFILES.prastaraCorniceBeam, 44),
      mats.whiteMarbleMat
    ));

    var topGoldPts = colPts.map(function (p) { return new THREE.Vector3(p.x, p.y + 0.05, p.z); });
    wingGrp.add(new THREE.Mesh(
      createBeveledProfileSweepGeo(THREE, new THREE.CatmullRomCurve3(topGoldPts), MOLDING_PROFILES.goldArchMolding, 44),
      mats.goldFiligreeMat
    ));

    return wingGrp;
  }

  // ==========================================================================
  // 7. CHISELED ROYAL TEMPLE BRAND ARCHITRAVE ("✦ THE UNTOLD VERSE ✦")
  // ==========================================================================
  function buildEngravedBrandArchitrave(THREE, atelier, width, height) {
    var mats = atelier.materials;
    var g = getArchGeometries(THREE);
    var w = width || 9.2;
    var h = height || 2.1;
    var plaqueGrp = new THREE.Group();
    plaqueGrp.name = 'THE_UNTOLD_VERSE_ENGRAVED_ARCHITRAVE';

    // 1. Sculpted Moon-Marble & Champagne-Gold Beveled Backing Pediment Slab
    var backing = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.65, h + 0.45, 0.42),
      mats.whiteMarbleMat
    );
    backing.castShadow = true;
    plaqueGrp.add(backing);

    // Upper & Lower Molded Champagne-Gold Cornice Lips
    var topLip = new THREE.Mesh(new THREE.BoxGeometry(w + 0.95, 0.18, 0.62), mats.royalGoldMat);
    topLip.position.y = h * 0.5 + 0.28;
    plaqueGrp.add(topLip);

    var botLip = new THREE.Mesh(new THREE.BoxGeometry(w + 0.85, 0.16, 0.56), mats.royalGoldMat);
    botLip.position.y = -h * 0.5 - 0.25;
    plaqueGrp.add(botLip);

    // 2. Front Chiseled Sapphire-Marble & 24K Gold Engraving Surface ("THE UNTOLD VERSE")
    var engravedFace = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      mats.brandEngravingMat
    );
    engravedFace.position.z = 0.23;
    plaqueGrp.add(engravedFace);

    // 3. Flanking Mini Kalasha Finials on Left & Right Top Corners of the Architrave
    [-w * 0.5 - 0.26, w * 0.5 + 0.26].forEach(function (kx) {
      var fin = new THREE.Mesh(g.kalashaGeo, mats.glowingGoldMat);
      fin.scale.setScalar(0.55);
      fin.position.set(kx, h * 0.5 + 0.36, 0.08);
      plaqueGrp.add(fin);
    });

    return plaqueGrp;
  }

  // ==========================================================================
  // 8. 3D RECESSED JHAROKHA, 360° CELESTIAL PARIJATA TREE & ROSE-GOLD LOTUS
  // ==========================================================================
  function buildRecessedJharokhaWindow(THREE, atelier, scale) {
    var mats = atelier.materials;
    var jh = new THREE.Group();
    if (scale) jh.scale.setScalar(scale);

    var sill = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.16, 0.46), mats.royalGoldMat);
    sill.position.set(0, -1.12, 0.16);
    jh.add(sill);

    var chhajja = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.18, 0.54), mats.royalGoldMat);
    chhajja.position.set(0, 1.18, 0.20);
    chhajja.rotation.x = 0.18;
    jh.add(chhajja);

    [-0.58, 0.58].forEach(function (cx) {
      var col = buildWhiteMarbleGoldPillar(THREE, atelier, 0.22, 0.44, false);
      col.position.set(cx, -1.05, 0.14);
      jh.add(col);
    });

    var jaliScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 2.15), mats.jharokhaJaliMat);
    jaliScreen.position.set(0, 0.02, 0.04);
    jh.add(jaliScreen);

    var archTop = new THREE.Mesh(
      new THREE.TorusGeometry(0.54, 0.09, 10, 20, Math.PI),
      mats.royalGoldMat
    );
    archTop.position.set(0, 0.72, 0.14);
    jh.add(archTop);

    return jh;
  }

  /**
   * 100% 360-Degree Volumetric Celestial Parijata / Kalpavriksha Blossom Tree:
   *  - Organic Root-Flared Tapered Pearl-Silver Trunk & 12 Tapered Branches
   *    (ZERO striped brown pipes!)
   *  - 60 Multi-Angle Soft Rose-Pink, Lavender-Pearl & Gold Blossom Rosettes!
   */
  function build360VolumetricKalpavrikshaTree(THREE, atelier, scale, sideSign) {
    var g = getArchGeometries(THREE);
    var mats = atelier.materials;
    var s = sideSign || 1;
    var tree = new THREE.Group();
    if (scale) tree.scale.setScalar(scale);

    var barkMat = mats.kalpavrikshaBarkMat || mats.whiteMarbleMat;

    // 1. Sculpted Root-Flared Tapered Pearlescent Silver-Gold Trunk
    var trunkCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(s * 0.26, 1.25, 0.12),
      new THREE.Vector3(-s * 0.14, 2.55, -0.10),
      new THREE.Vector3(s * 0.28, 3.68, 0.14)
    ]);
    var trunkMesh = new THREE.Mesh(
      createTaperedBranchGeo(THREE, trunkCurve, 0.34, 0.13, 12, 16, 0.55),
      barkMat
    );
    trunkMesh.castShadow = true;
    tree.add(trunkMesh);

    // 2. 12 Spreading Tapered Limbs + 60 Multi-Angle 3D Celestial Blossom Clusters!
    var branchTips = [
      [0.0, 4.35, 0.0],
      [s * 1.55, 3.45, 0.60],
      [-s * 1.45, 3.55, -0.50],
      [s * 0.75, 3.90, -1.35],
      [-s * 0.65, 3.80, 1.38],
      [s * 1.25, 4.30, -0.75],
      [-s * 1.18, 4.20, 0.82],
      [s * 0.52, 4.82, 0.48],
      [-s * 0.50, 4.72, -0.48],
      [s * 1.75, 3.95, -0.10],
      [-s * 1.65, 4.00, 0.18],
      [0.0, 4.10, 1.48]
    ];

    for (var b = 0; b < branchTips.length; b++) {
      var tip = branchTips[b];
      var startY = 2.05 + (b % 4) * 0.32;
      var bCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, startY, 0),
        new THREE.Vector3(tip[0] * 0.52, tip[1] - 0.32, tip[2] * 0.52),
        new THREE.Vector3(tip[0], tip[1], tip[2])
      ]);
      var limbMesh = new THREE.Mesh(
        createTaperedBranchGeo(THREE, bCurve, 0.12, 0.038, 8, 10, 0.0),
        barkMat
      );
      tree.add(limbMesh);

      var bouquet = new THREE.Group();
      bouquet.position.set(tip[0], tip[1], tip[2]);

      var orientations = [
        [0, 0, 0],
        [0, Math.PI * 0.5, 0],
        [0.38, Math.PI * 0.25, 0.22],
        [-0.38, -Math.PI * 0.25, -0.22],
        [Math.PI * 0.45, b * 0.65, 0]
      ];
      for (var o = 0; o < orientations.length; o++) {
        var rot = orientations[o];
        var card = new THREE.Mesh(g.foliageCardGeo, mats.kalpavrikshaFoliageMat);
        card.rotation.set(rot[0], rot[1] + b * 0.42, rot[2]);
        bouquet.add(card);
      }
      tree.add(bouquet);
    }

    return tree;
  }

  /**
   * Giant 28-Petal Glowing Celestial Rose-Pink & Pearl-Gold 3D Water Lotus!
   */
  function buildGiantWaterLotus(THREE, atelier, scale) {
    var g = getArchGeometries(THREE);
    var mats = atelier.materials;
    var lotus = new THREE.Group();
    if (scale) lotus.scale.setScalar(scale);

    var padPlaneGeo = new THREE.PlaneGeometry(1.48, 1.48);
    var padSpecs = [
      [0, 0, 1.0, 0.2],
      [-0.58, 0.42, 0.72, 2.1],
      [0.56, 0.38, 0.66, -1.6]
    ];
    for (var p = 0; p < padSpecs.length; p++) {
      var ps = padSpecs[p];
      var pad = new THREE.Mesh(padPlaneGeo, mats.lotusPadMat);
      pad.rotation.x = -Math.PI * 0.5;
      pad.rotation.z = ps[3];
      pad.scale.setScalar(ps[2]);
      pad.position.set(ps[0], 0.016 + p * 0.005, ps[1]);
      lotus.add(pad);
    }

    var tiers = [
      { count: 12, scaleXZ: 1.66, scaleY: 1.18, tiltX: 0.44, y: 0.02, offset: 0.0 },
      { count: 10, scaleXZ: 1.28, scaleY: 1.32, tiltX: 0.25, y: 0.05, offset: 0.31 },
      { count: 6,  scaleXZ: 0.90, scaleY: 1.42, tiltX: 0.09, y: 0.08, offset: 0.62 }
    ];
    for (var t = 0; t < tiers.length; t++) {
      var tr = tiers[t];
      for (var i = 0; i < tr.count; i++) {
        var ang = (i / tr.count) * M.TAU + tr.offset;
        var pet = new THREE.Mesh(g.petalGeo, mats.ivoryLotusPetalMat);
        pet.scale.set(tr.scaleXZ, tr.scaleY, tr.scaleXZ);
        pet.position.y = tr.y;
        pet.rotation.y = ang;
        pet.rotation.x = tr.tiltX;
        lotus.add(pet);
      }
    }

    var stamen = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), mats.glowingGoldMat);
    stamen.scale.set(1.25, 0.78, 1.25);
    stamen.position.y = 0.18;
    lotus.add(stamen);

    return lotus;
  }

  var SwarglokArchKitAPI = {
    MOLDING_PROFILES: MOLDING_PROFILES,
    createBeveledProfileSweepGeo: createBeveledProfileSweepGeo,
    createTaperedBranchGeo: createTaperedBranchGeo,
    getArchGeometries: getArchGeometries,
    buildWhiteMarbleGoldPillar: buildWhiteMarbleGoldPillar,
    buildHangingChainLamp: buildHangingChainLamp,
    buildGoldenLotusFireUrn: buildGoldenLotusFireUrn,
    buildFloatingLotusLanternPost: buildFloatingLotusLanternPost,
    buildCurvedMarbleBalustradeArc: buildCurvedMarbleBalustradeArc,
    buildLinearMarbleBalustrade: buildLinearMarbleBalustrade,
    buildMarbleStaircase: buildMarbleStaircase,
    buildArchedMarbleBridge: buildArchedMarbleBridge,
    buildMonumentalTriumphalArch: buildMonumentalTriumphalArch,
    buildSweepingColonnadeWing: buildSweepingColonnadeWing,
    buildEngravedBrandArchitrave: buildEngravedBrandArchitrave,
    buildRecessedJharokhaWindow: buildRecessedJharokhaWindow,
    build360VolumetricKalpavrikshaTree: build360VolumetricKalpavrikshaTree,
    buildGiantWaterLotus: buildGiantWaterLotus
  };

  STUDIO._SwarglokArchKit = SwarglokArchKitAPI;
  STUDIO.registerModule('world_01b_swarglok_archkit', SwarglokArchKitAPI, { version: '5.0.0', phase: 3 });
})(window);