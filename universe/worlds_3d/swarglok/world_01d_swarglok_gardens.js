/**
 * ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO (v6.5 Cinema Pro)
 * SWARGLOK MODULE 4 OF 5: universe/worlds_3d/swarglok/world_01d_swarglok_gardens.js
 * (v5.2 — EXACT `z = 0.00m` CENTER-ALIGNED BRIDGES, FLUSH PALACE STAIRS & DIYAS)
 * ----------------------------------------------------------------------------
 * Fixes over v5.1:
 *  - Moves Left & Right `lowerBridge`, `sideTerrace`, and `triumphalArch` to
 *    EXACT `z = 0.00m` (`lowerBridge` at `x = ±7.40m`, `spanLen = 4.25m`,
 *    `width = 1.66m`) so bridges sit 100% DEAD-CENTER between the two Center
 *    Stage Fire Urns (`z = -1.30m` & `+1.41m`), pass cleanly through the wide
 *    Triumphal Arch portal, and land flush on the open inner rim of the
 *    Circular Side Terrace (0.0mm Fire Urn / balustrade collision!).
 *  - Repositions flanking lotuses cleanly in front & behind the `z = 0` bridges.
 * ============================================================================
 */
(function (global) {
  'use strict';

  var STUDIO = global.UNTOLD_STUDIO;
  if (!STUDIO || !STUDIO.MathKit) {
    throw new Error('UNTOLD_STUDIO: core/engine_3d.js must be loaded before world_01d_swarglok_gardens.js');
  }
  var M = STUDIO.MathKit;

  var _gardenTexCache = null;

  // ==========================================================================
  // 1. DEEP SAPPHIRE SUBMERGED FLOOR & LUMINOUS CYAN-WHITE PLUNGE FOAM TEXTURES
  // ==========================================================================
  function getGardenCustomTextures(THREE) {
    if (_gardenTexCache) return _gardenTexCache;

    var bCan = document.createElement('canvas');
    bCan.width = 1024;
    bCan.height = 1024;
    var bctx = bCan.getContext('2d');

    var bgG = bctx.createRadialGradient(512, 512, 40, 512, 512, 512);
    bgG.addColorStop(0.00, '#0c3b61');
    bgG.addColorStop(0.55, '#072442');
    bgG.addColorStop(1.00, '#041429');
    bctx.fillStyle = bgG;
    bctx.fillRect(0, 0, 1024, 1024);

    bctx.strokeStyle = 'rgba(130, 224, 255, 0.24)';
    bctx.lineWidth = 2.6;
    for (var gx = 0; gx <= 1024; gx += 64) {
      bctx.beginPath();
      bctx.moveTo(gx, 0);
      bctx.lineTo(gx, 1024);
      bctx.moveTo(0, gx);
      bctx.lineTo(1024, gx);
      bctx.stroke();
    }

    for (var rx = 64; rx < 1024; rx += 128) {
      for (var ry = 64; ry < 1024; ry += 128) {
        bctx.strokeStyle = 'rgba(248, 218, 134, 0.30)';
        bctx.lineWidth = 2.2;
        bctx.beginPath();
        bctx.arc(rx, ry, 28, 0, M.TAU);
        bctx.stroke();

        bctx.fillStyle = 'rgba(108, 224, 245, 0.18)';
        bctx.beginPath();
        bctx.arc(rx, ry, 11, 0, M.TAU);
        bctx.fill();
      }
    }

    var submergedFloorMap = new THREE.CanvasTexture(bCan);
    submergedFloorMap.colorSpace = THREE.SRGBColorSpace;
    submergedFloorMap.wrapS = THREE.RepeatWrapping;
    submergedFloorMap.wrapT = THREE.RepeatWrapping;
    submergedFloorMap.anisotropy = 4;
    submergedFloorMap.__studioShared = true;

    var fCan = document.createElement('canvas');
    fCan.width = 512;
    fCan.height = 512;
    var fctx = fCan.getContext('2d');
    fctx.translate(256, 256);

    var coreG = fctx.createRadialGradient(0, 0, 8, 0, 0, 240);
    coreG.addColorStop(0.00, 'rgba(245, 254, 255, 0.94)');
    coreG.addColorStop(0.30, 'rgba(182, 242, 255, 0.78)');
    coreG.addColorStop(0.60, 'rgba(92, 206, 238, 0.38)');
    coreG.addColorStop(1.00, 'rgba(50, 160, 210, 0.00)');
    fctx.fillStyle = coreG;
    fctx.beginPath();
    fctx.arc(0, 0, 240, 0, M.TAU);
    fctx.fill();

    var foamRings = [72, 124, 174, 218];
    for (var r = 0; r < foamRings.length; r++) {
      var rad = foamRings[r];
      fctx.strokeStyle = 'rgba(232, 252, 255, ' + (0.72 - r * 0.14).toFixed(2) + ')';
      fctx.lineWidth = 6.5 - r * 1.1;
      fctx.beginPath();
      for (var a = 0; a <= 64; a++) {
        var th = (a / 64) * M.TAU;
        var wob = Math.sin(th * 12 + r * 2.1) * 6.0;
        var px = Math.cos(th) * (rad + wob);
        var py = Math.sin(th) * (rad + wob);
        if (a === 0) fctx.moveTo(px, py);
        else fctx.lineTo(px, py);
      }
      fctx.closePath();
      fctx.stroke();
    }

    var plungeFoamMap = new THREE.CanvasTexture(fCan);
    plungeFoamMap.colorSpace = THREE.SRGBColorSpace;
    plungeFoamMap.__studioShared = true;

    _gardenTexCache = {
      submergedFloorMap: submergedFloorMap,
      plungeFoamMap: plungeFoamMap
    };
    return _gardenTexCache;
  }

  // ==========================================================================
  // 2. ADRENO-OPTIMIZED `32x20` STRATIFIED CELESTIAL MOUNTAIN CLIFF SCULPTOR
  // ==========================================================================
  function createHighPolyStratifiedCliffGeo(THREE, cfg) {
    var o = cfg || {};
    var seed = o.seed || 301;
    var radiusTop = o.radiusTop || 4.5;
    var depthBottom = o.depthBottom || 6.0;
    var peakHeight = o.peakHeight || (o.hasPeak ? 5.0 : 0.0);

    var SEG_U = 32;
    var SEG_V = 20;
    var positions = [];
    var uvs = [];
    var indices = [];

    for (var iv = 0; iv <= SEG_V; iv++) {
      var v = iv / SEG_V;
      for (var iu = 0; iu <= SEG_U; iu++) {
        var u = iu / SEG_U;
        var theta = u * M.TAU;
        var cosT = Math.cos(theta);
        var sinT = Math.sin(theta);
        var x, y, z;

        if (v <= 0.62) {
          var hFrac = v / 0.62;
          y = M.lerp(-depthBottom, 0.22, Math.pow(hFrac, 0.85));
          var buttress = Math.sin(theta * 7 + seed) * 0.22 + Math.cos(theta * 13 - seed * 0.7) * 0.10;
          var strataStep = Math.sin(hFrac * Math.PI * 10) * 0.08;
          var cragNoise = M.valueNoise1D(theta * 4.5 + hFrac * 5.5, seed + 19) * 0.17;

          var profileR = radiusTop * Math.pow(hFrac, 0.58) * (1.0 + buttress + strataStep + cragNoise);
          if (hFrac < 0.06) profileR *= (hFrac / 0.06);
          x = cosT * profileR;
          z = sinT * profileR;
        } else {
          var topFrac = (v - 0.62) / 0.38;
          var innerR = radiusTop * (1.0 - topFrac * 0.96);
          x = cosT * innerR;
          z = sinT * innerR;

          if (peakHeight > 0.1 && sinT < 0.05) {
            var rearWeight = M.smoothstep(0.05, -0.65, sinT);
            var spireCluster = 0.66 + 0.34 * Math.cos(cosT * 4.5);
            var ridgeNoise = M.valueNoise1D(cosT * 6.0 + topFrac * 5.0, seed + 43) * 0.24;
            var peakEnv = Math.pow(Math.sin(topFrac * Math.PI * 0.88), 1.25);
            y = 0.22 + peakHeight * rearWeight * peakEnv * (spireCluster + ridgeNoise);
            z -= topFrac * radiusTop * 0.40 * rearWeight;
          } else {
            y = 0.22 + Math.sin(topFrac * Math.PI) * 0.06;
          }
        }

        positions.push(x, y, z);
        uvs.push(u * 4.0, v * 3.0);
      }
    }

    var rowLen = SEG_U + 1;
    for (var rv = 0; rv < SEG_V; rv++) {
      for (var ru = 0; ru < SEG_U; ru++) {
        var a = rv * rowLen + ru;
        var b = a + 1;
        var c = (rv + 1) * rowLen + ru + 1;
        var d = (rv + 1) * rowLen + ru;
        indices.push(a, b, c, a, c, d);
      }
    }

    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }

  function buildGoldenMakaraSpillway(THREE, atelier, width) {
    var mats = atelier.materials;
    var g = STUDIO._SwarglokArchKit.getArchGeometries(THREE);
    var w = width || 2.2;
    var weir = new THREE.Group();

    weir.add(new THREE.Mesh(new THREE.BoxGeometry(w + 0.44, 0.22, 0.50), mats.royalGoldMat));

    [-w * 0.5 - 0.14, w * 0.5 + 0.14].forEach(function (mx) {
      var post = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.44, 0.58), mats.celestialSapphireMat);
      post.position.set(mx, 0.15, 0.04);
      weir.add(post);

      var kal = new THREE.Mesh(g.kalashaGeo, mats.glowingGoldMat);
      kal.scale.setScalar(0.42);
      kal.position.set(mx, 0.38, 0.04);
      weir.add(kal);
    });

    return weir;
  }

  function buildWaterfallPlungeFoamRing(THREE, gardenTex, radius, foamList, phase) {
    var mat = new THREE.MeshBasicMaterial({
      map: gardenTex.plungeFoamMap,
      transparent: true,
      opacity: 0.86,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    var mesh = new THREE.Mesh(new THREE.PlaneGeometry(radius * 2, radius * 2), mat);
    mesh.rotation.x = -Math.PI * 0.5;
    if (foamList) foamList.push({ mesh: mesh, baseScale: 1.0, phase: phase || 0 });
    return mesh;
  }

  // ==========================================================================
  // 3. OPEN-CENTER LUMINOUS SAPPHIRE PUSHKARINI LAKE + 14 FLOATING LOTUS DIYAS
  // ==========================================================================
  function buildUnifiedWaterCourtAndCanals(THREE, atelier, lotusList, foamList, waterfallList, flameList) {
    var ArchKit = STUDIO._SwarglokArchKit;
    var mats = atelier.materials;
    var gardenTex = getGardenCustomTextures(THREE);
    var lakeGrp = new THREE.Group();
    lakeGrp.name = 'OPEN_SAPPHIRE_PUSHKARINI_LAKE_V52';

    var submergedFloorMat = new THREE.MeshStandardMaterial({
      map: gardenTex.submergedFloorMap,
      roughness: 0.42,
      metalness: 0.18
    });

    var lakeFloor = new THREE.Mesh(new THREE.CylinderGeometry(14.8, 14.2, 0.26, 60), submergedFloorMat);
    lakeFloor.scale.set(1.04, 1.0, 1.04);
    lakeFloor.position.set(0, -0.78, -8.2);
    lakeFloor.receiveShadow = true;
    lakeGrp.add(lakeFloor);

    var lakeWater = new THREE.Mesh(new THREE.CylinderGeometry(14.65, 14.65, 0.05, 60), mats.poolWaterMat);
    lakeWater.scale.set(1.04, 1.0, 1.04);
    lakeWater.position.set(0, -0.32, -8.2);
    lakeGrp.add(lakeWater);

    var lowLakeTrim = new THREE.Mesh(new THREE.TorusGeometry(14.85, 0.16, 10, 64), mats.royalGoldMat);
    lowLakeTrim.rotation.x = Math.PI * 0.5;
    lowLakeTrim.scale.set(1.04, 1.04, 1.0);
    lowLakeTrim.position.set(0, -0.36, -8.2);
    lakeGrp.add(lowLakeTrim);

    var lakeUnderHull = new THREE.Mesh(new THREE.CylinderGeometry(14.4, 8.2, 3.2, 40), mats.celestialSapphireMat);
    lakeUnderHull.position.set(0, -2.55, -8.2);
    lakeGrp.add(lakeUnderHull);

    // 22 Single-Draw-Call Merged 28-Petal Lotuses (positioned cleanly clear of `z = 0` bridges!)
    var lotusPositions = [
      [-7.4,  2.45, 1.28], [ 7.4,  2.45, 1.28],
      [-7.4, -2.60, 1.12], [ 7.4, -2.60, 1.12],
      [-4.2, -7.2,  1.18], [ 4.2, -7.2,  1.18],
      [-6.8, -9.8,  1.12], [ 6.8, -9.8,  1.12],
      [-3.4, -11.4, 0.96], [ 3.4, -11.4, 0.96],
      [-8.6, -13.2, 1.15], [ 8.6, -13.2, 1.15],
      [-5.2, -14.8, 1.04], [ 5.2, -14.8, 1.04],
      [-9.8, -6.4,  0.98], [ 9.8, -6.4,  0.98],
      [-11.2, -10.5, 0.92], [ 11.2, -10.5, 0.92],
      [-2.8, -15.6, 0.88], [ 2.8, -15.6, 0.88],
      [-5.6,  4.2,  0.96], [ 5.6,  4.2,  0.96]
    ];

    for (var li = 0; li < lotusPositions.length; li++) {
      var lp = lotusPositions[li];
      var lotus = ArchKit.buildGiantWaterLotus(THREE, atelier, lp[2]);
      lotus.position.set(lp[0], -0.28, lp[1]);
      lotus.rotation.y = li * 0.72;
      lakeGrp.add(lotus);
      if (lotusList) lotusList.push({ group: lotus, baseY: -0.28, phase: li * 0.85 });
    }

    var lanternCoords = [
      [-2.15, -7.4], [ 2.15, -7.4],
      [-2.15, -11.0], [ 2.15, -11.0],
      [-2.15, -14.4], [ 2.15, -14.4],
      [-6.85, -6.4], [ 6.85, -6.4],
      [-7.45, -12.6], [ 7.45, -12.6]
    ];
    for (var fli = 0; fli < lanternCoords.length; fli++) {
      var lc = lanternCoords[fli];
      var lPost = ArchKit.buildFloatingLotusLanternPost(THREE, atelier, flameList, 900 + fli * 23);
      lPost.position.set(lc[0], -0.32, lc[1]);
      lakeGrp.add(lPost);
    }

    if (typeof ArchKit.buildFloatingSarovarDiya === 'function') {
      var diyaCoords = [
        [-3.2, -6.2], [ 3.2, -6.2],
        [-5.4, -8.5], [ 5.4, -8.5],
        [-3.0, -9.6], [ 3.0, -9.6],
        [-4.8, -12.4], [ 4.8, -12.4],
        [-3.5, -13.8], [ 3.5, -13.8],
        [-5.2,  3.6], [ 5.2,  3.6],
        [-3.8,  5.8], [ 3.8,  5.8]
      ];
      for (var di = 0; di < diyaCoords.length; di++) {
        var dc = diyaCoords[di];
        var diya = ArchKit.buildFloatingSarovarDiya(THREE, atelier, flameList, 1100 + di * 19);
        diya.position.set(dc[0], -0.29, dc[1]);
        lakeGrp.add(diya);
        if (lotusList) lotusList.push({ group: diya, baseY: -0.29, phase: di * 1.15 });
      }
    }

    [-1, 1].forEach(function (sideS) {
      var frontWeir = buildGoldenMakaraSpillway(THREE, atelier, 2.55);
      frontWeir.position.set(sideS * 8.65, -0.32, 4.45);
      frontWeir.rotation.y = sideS * 0.42;
      lakeGrp.add(frontWeir);

      var frontWf = new THREE.Mesh(new THREE.PlaneGeometry(2.55, 5.4, 12, 16), mats.waterfallMat);
      frontWf.position.set(sideS * 8.85, -2.95, 4.68);
      frontWf.rotation.y = sideS * 0.42;
      lakeGrp.add(frontWf);
      if (waterfallList) waterfallList.push(frontWf);

      var topFoam = buildWaterfallPlungeFoamRing(THREE, gardenTex, 1.40, foamList, sideS * 0.9);
      topFoam.position.set(sideS * 8.45, -0.27, 3.95);
      lakeGrp.add(topFoam);

      var rearPlungeFoam = buildWaterfallPlungeFoamRing(THREE, gardenTex, 1.85, foamList, sideS * 2.4);
      rearPlungeFoam.position.set(sideS * 6.85, -0.27, -18.55);
      lakeGrp.add(rearPlungeFoam);
    });

    return lakeGrp;
  }

  // ==========================================================================
  // 4. EXACT `z = 0.00m` CENTER-ALIGNED SIDE TERRACES, BRIDGES & COLONNADES!
  // ==========================================================================
  function buildConnectedBridgesAndWings(THREE, atelier, flameList, lampList, lotusList, waterfallList) {
    var ArchKit = STUDIO._SwarglokArchKit;
    var mats = atelier.materials;
    var wings = new THREE.Group();
    wings.name = 'CONNECTED_CELESTIAL_WINGS_V52';

    [-1, 1].forEach(function (sideS) {
      // ----------------------------------------------------------------------
      // A. Circular Side Wing Terrace aligned at EXACT `z = 0.00m` (`x = ±12.60m, r = 3.25m`)
      //    Inner rim sits at `x = ±9.35m` directly welcoming the bridge!
      // ----------------------------------------------------------------------
      var sideTerrace = new THREE.Group();
      sideTerrace.position.set(sideS * 12.60, 0.08, 0.00);

      var stFloor = new THREE.Mesh(new THREE.CylinderGeometry(3.25, 3.25, 0.34, 48), mats.mandalaStageMat);
      stFloor.position.y = -0.17;
      stFloor.receiveShadow = true;
      sideTerrace.add(stFloor);

      var stDrum = new THREE.Mesh(new THREE.CylinderGeometry(3.34, 3.12, 1.10, 48), mats.celestialSapphireMat);
      stDrum.position.y = -0.62;
      sideTerrace.add(stDrum);

      var stGoldTrim = new THREE.Mesh(new THREE.TorusGeometry(3.30, 0.11, 10, 48), mats.royalGoldMat);
      stGoldTrim.rotation.x = Math.PI * 0.5;
      stGoldTrim.position.y = -0.10;
      sideTerrace.add(stGoldTrim);

      var stUnder = new THREE.Mesh(new THREE.CylinderGeometry(2.95, 1.50, 2.85, 24), mats.whiteMarbleMat);
      stUnder.position.y = -2.45;
      sideTerrace.add(stUnder);

      // Outer Curved Balustrade strictly along the OUTER semicircle -> Inner Bridge Portal 100% OPEN!
      sideTerrace.add(ArchKit.buildCurvedMarbleBalustradeArc(
        THREE, atelier, 3.12,
        sideS > 0 ? 0.34 : -2.80,
        sideS > 0 ? 2.80 : -0.34,
        0.0, 10
      ));

      var sideParijata = ArchKit.build360VolumetricKalpavrikshaTree(THREE, atelier, 1.02, sideS);
      sideParijata.position.set(sideS * 1.72, 0.0, 1.35);
      sideTerrace.add(sideParijata);

      wings.add(sideTerrace);

      // ----------------------------------------------------------------------
      // B. Arched Stepped Marble Bridge centered at EXACT `z = 0.00m, x = ±7.40m`!
      //    Span `4.25m` (`5.275m -> 9.525m`), Width `1.66m` (`z = -0.83 .. +0.83`)
      //    -> Sits DEAD-CENTER between the two Fire Urns (`z = -1.30m` & `+1.41m`)!
      // ----------------------------------------------------------------------
      var lowerBridge = ArchKit.buildArchedMarbleBridge(THREE, atelier, 4.25, 1.66, 0.60);
      lowerBridge.position.set(sideS * 7.40, 0.04, 0.00);
      wings.add(lowerBridge);

      // ----------------------------------------------------------------------
      // C. Monumental Triumphal Arch Portal centered at EXACT `z = 0.00m, x = ±10.95m`!
      //    Columns at `z = ±2.40m` sit 100% solidly on the Side Terrace deck;
      //    Bridge walks cleanly through the wide 4.8m arch center!
      // ----------------------------------------------------------------------
      var triumphalArch = ArchKit.buildMonumentalTriumphalArch(THREE, atelier, lampList, sideS);
      triumphalArch.position.set(sideS * 10.95, 0.08, 0.00);
      triumphalArch.rotation.y = sideS * (-Math.PI * 0.5);
      wings.add(triumphalArch);

      // ----------------------------------------------------------------------
      // D. Wide Open-Center Sweeping Colonnade Wing & Mid-Lake Parijata Bastion
      // ----------------------------------------------------------------------
      var colonnadeWing = ArchKit.buildSweepingColonnadeWing(THREE, atelier, sideS, lampList);
      wings.add(colonnadeWing);

      var gardenBastion = new THREE.Group();
      gardenBastion.position.set(sideS * 11.45, 0.95, -11.55);

      var gbDeck = new THREE.Mesh(new THREE.CylinderGeometry(2.85, 2.75, 1.65, 16), mats.whiteMarbleMat);
      gbDeck.position.y = -0.82;
      gbDeck.receiveShadow = true;
      gardenBastion.add(gbDeck);

      var gbRim = new THREE.Mesh(new THREE.TorusGeometry(2.88, 0.12, 10, 28), mats.royalGoldMat);
      gbRim.rotation.x = Math.PI * 0.5;
      gbRim.position.y = -0.05;
      gardenBastion.add(gbRim);

      gardenBastion.add(ArchKit.build360VolumetricKalpavrikshaTree(THREE, atelier, 1.22, sideS));

      var gbUrn = ArchKit.buildGoldenLotusFireUrn(THREE, atelier, 0.85, flameList, 560 + sideS * 29, false);
      gbUrn.position.set(-sideS * 2.15, 0.0, 1.25);
      gardenBastion.add(gbUrn);

      wings.add(gardenBastion);
    });

    return wings;
  }

  // ==========================================================================
  // 5. MIRROR-WATER CAUSEWAY & 100.0% FLUSH GRAND PALACE STAIRCASE (`y -> +3.39m`!)
  // ==========================================================================
  function buildRearCausewayAndPalaceApproach(THREE, atelier, flameList, lotusList, waterfallList) {
    var ArchKit = STUDIO._SwarglokArchKit;
    var mats = atelier.materials;
    var approach = new THREE.Group();
    approach.name = 'FLUSH_MIRROR_CAUSEWAY_AND_PALACE_STAIRS';

    var threshold = new THREE.Mesh(new THREE.BoxGeometry(2.90, 0.14, 0.65), mats.whiteMarbleMat);
    threshold.position.set(0, -0.07, -5.42);
    threshold.receiveShadow = true;
    approach.add(threshold);

    var causewayDeck = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.50, 10.3), mats.whiteMarbleMat);
    causewayDeck.position.set(0, -0.29, -10.55);
    causewayDeck.receiveShadow = true;
    approach.add(causewayDeck);

    var runnerSapphire = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.03, 10.1), mats.celestialSapphireMat);
    runnerSapphire.position.set(0, -0.03, -10.55);
    approach.add(runnerSapphire);

    [-1.38, 1.38].forEach(function (cx) {
      var curbGold = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 10.3), mats.royalGoldMat);
      curbGold.position.set(cx, -0.02, -10.55);
      approach.add(curbGold);
    });

    [-2.25, 2.25].forEach(function (ux, idx) {
      var baseUrn = ArchKit.buildGoldenLotusFireUrn(THREE, atelier, 0.86, flameList, 660 + idx * 31, false);
      baseUrn.position.set(ux, -0.04, -15.45);
      approach.add(baseUrn);
    });

    var grandPalaceStairs = ArchKit.buildMarbleStaircase(THREE, atelier, {
      width: 4.30,
      steps: 18,
      startY: -0.04,
      endY: 3.39,
      startZ: -15.45,
      endZ: -20.95
    });
    approach.add(grandPalaceStairs);

    [-1, 1].forEach(function (sideS) {
      var rearTerrace = new THREE.Mesh(new THREE.BoxGeometry(7.2, 3.15, 4.4), mats.whiteMarbleMat);
      rearTerrace.position.set(sideS * 6.85, 1.05, -20.9);
      rearTerrace.receiveShadow = true;
      approach.add(rearTerrace);

      var rearFrieze = new THREE.Mesh(new THREE.BoxGeometry(7.35, 0.26, 4.52), mats.celestialSapphireMat);
      rearFrieze.position.set(sideS * 6.85, 2.52, -20.9);
      approach.add(rearFrieze);

      var rWeir = buildGoldenMakaraSpillway(THREE, atelier, 2.40);
      rWeir.position.set(sideS * 6.85, 2.58, -18.72);
      approach.add(rWeir);

      var rWf = new THREE.Mesh(new THREE.PlaneGeometry(2.40, 3.05, 10, 14), mats.waterfallMat);
      rWf.position.set(sideS * 6.85, 1.12, -18.55);
      approach.add(rWf);
      if (waterfallList) waterfallList.push(rWf);

      var palaceParijata = ArchKit.build360VolumetricKalpavrikshaTree(THREE, atelier, 1.32, sideS);
      palaceParijata.position.set(sideS * 10.85, 2.65, -20.15);
      approach.add(palaceParijata);
    });

    return approach;
  }

  // ==========================================================================
  // 6. ADRENO-OPTIMIZED HIGH-DETAIL FLOATING CELESTIAL MOUNTAIN ISLANDS
  // ==========================================================================
  function buildHighPolyFloatingMountainIsland(THREE, atelier, cfg, waterfallList) {
    var ArchKit = STUDIO._SwarglokArchKit;
    var PalaceMod = STUDIO._SwarglokPalace;
    var mats = atelier.materials;
    var pGeos = PalaceMod ? PalaceMod.getPalaceSculptedGeometries(THREE) : null;

    var isl = new THREE.Group();

    var cliffGeo = createHighPolyStratifiedCliffGeo(THREE, {
      seed: cfg.seed || 301,
      radiusTop: 4.5,
      depthBottom: 6.2,
      hasPeak: !!cfg.hasPeak,
      peakHeight: cfg.hasPeak ? 5.2 : 0.0
    });
    isl.add(new THREE.Mesh(cliffGeo, mats.islandRockMat));

    var mossTerrace = new THREE.Mesh(new THREE.CylinderGeometry(3.95, 4.25, 0.36, 22), mats.islandMossMat);
    mossTerrace.position.set(0, 0.24, 0.35);
    isl.add(mossTerrace);

    var marblePodium = new THREE.Mesh(new THREE.CylinderGeometry(3.25, 3.45, 0.42, 16), mats.whiteMarbleMat);
    marblePodium.position.set(0, 0.56, 0.45);
    isl.add(marblePodium);

    var sapRim = new THREE.Mesh(new THREE.CylinderGeometry(3.32, 3.32, 0.16, 16), mats.celestialSapphireMat);
    sapRim.position.set(0, 0.72, 0.45);
    isl.add(sapRim);

    var hall = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.75, 2.6), mats.whiteMarbleMat);
    hall.position.set(0, 1.62, 0.45);
    isl.add(hall);

    var hallCornice = new THREE.Mesh(new THREE.BoxGeometry(3.55, 0.26, 2.95), mats.royalGoldMat);
    hallCornice.position.set(0, 2.58, 0.45);
    isl.add(hallCornice);

    if (pGeos) {
      var mainCh = PalaceMod.buildFlutedChhatriDomeUnit(THREE, atelier, pGeos, 1.25, false);
      mainCh.position.set(0, 2.72, 0.45);
      isl.add(mainCh);

      [-1.45, 1.45].forEach(function (sx) {
        var sideCh = PalaceMod.buildFlutedChhatriDomeUnit(THREE, atelier, pGeos, 0.62, false);
        sideCh.position.set(sx, 2.72, 0.45);
        isl.add(sideCh);
      });
    }

    var islTree = ArchKit.build360VolumetricKalpavrikshaTree(THREE, atelier, 0.58, cfg.x < 0 ? -1 : 1);
    islTree.position.set(cfg.x < 0 ? 2.25 : -2.25, 0.55, 1.15);
    isl.add(islTree);

    if (cfg.hasWaterfall !== false) {
      var islWeir = buildGoldenMakaraSpillway(THREE, atelier, 1.55);
      islWeir.position.set(0.25, 0.35, 3.85);
      isl.add(islWeir);

      var islWf = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 7.6, 8, 12), mats.waterfallMat);
      islWf.position.set(0.25, -3.35, 4.02);
      isl.add(islWf);
      if (waterfallList) waterfallList.push(islWf);
    }

    isl.position.set(cfg.x || 0, cfg.y || 0, cfg.z || -38);
    if (cfg.scale) isl.scale.setScalar(cfg.scale);
    return isl;
  }

  function updateGardenAnimations(timeSec, foamList, lotusList, islandList) {
    var t = Math.max(0, timeSec || 0);

    if (foamList) {
      for (var f = 0; f < foamList.length; f++) {
        var fm = foamList[f];
        var pulse = 1.0 + Math.sin(t * 3.6 + fm.phase) * 0.08;
        fm.mesh.scale.set(pulse, pulse, 1);
        fm.mesh.rotation.z = t * 0.35 * (f % 2 === 0 ? 1 : -1);
      }
    }

    if (lotusList) {
      for (var l = 0; l < lotusList.length; l++) {
        var lo = lotusList[l];
        lo.group.position.y = lo.baseY + Math.sin(t * 1.55 + lo.phase) * 0.016;
        lo.group.rotation.z = Math.sin(t * 1.12 + lo.phase) * 0.032;
      }
    }

    if (islandList) {
      for (var i = 0; i < islandList.length; i++) {
        var isl = islandList[i];
        isl.group.position.y = isl.baseY + Math.sin(t * 0.46 + isl.phase) * 0.25;
      }
    }
  }

  var SwarglokGardensAPI = {
    getGardenCustomTextures: getGardenCustomTextures,
    createHighPolyStratifiedCliffGeo: createHighPolyStratifiedCliffGeo,
    buildGoldenMakaraSpillway: buildGoldenMakaraSpillway,
    buildWaterfallPlungeFoamRing: buildWaterfallPlungeFoamRing,
    buildUnifiedWaterCourtAndCanals: buildUnifiedWaterCourtAndCanals,
    buildConnectedBridgesAndWings: buildConnectedBridgesAndWings,
    buildRearCausewayAndPalaceApproach: buildRearCausewayAndPalaceApproach,
    buildHighPolyFloatingMountainIsland: buildHighPolyFloatingMountainIsland,
    updateGardenAnimations: updateGardenAnimations
  };

  STUDIO._SwarglokGardens = SwarglokGardensAPI;
  STUDIO.registerModule('world_01d_swarglok_gardens', SwarglokGardensAPI, { version: '5.2.0', phase: 3 });
})(window);