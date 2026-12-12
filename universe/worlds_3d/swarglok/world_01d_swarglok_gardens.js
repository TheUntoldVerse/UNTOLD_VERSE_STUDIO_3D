/**
 * ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO (v6.4 Cinema Pro)
 * SWARGLOK REDESIGN — MODULE 4 OF 5: universe/worlds_3d/world_01d_swarglok_gardens.js
 * (v5.0 — OPEN-CENTER LUMINOUS SAPPHIRE PUSHKARINI LAKE, MIRROR CAUSEWAY,
 *  FLANKING PARIJATA BLOSSOM GROVES & HIGH-POLY ASTRAL MOUNTAIN ISLANDS)
 * ----------------------------------------------------------------------------
 * Engineered for 100% Character Pop + 100% 360° Connected Top-Down Layout:
 *  1. `getGardenCustomTextures`:
 *     - 1024x1024 Deep Sapphire-Gold Submerged Temple Lake Floor Texture
 *     - 512x512 Luminous Cyan-White Waterfall Plunge Foam & Ripple Cutout
 *  2. `createHighPolyStratifiedCliffGeo`:
 *     - 48x28 Parametric High-Density Celestial Cliff Mesh (2,688+ triangles
 *       with stratified ledges, azure-quartz rock texture & rear peaks!).
 *  3. `buildUnifiedWaterCourtAndCanals`:
 *     - Vast Open-Center Sapphire-Cyan Pushkarini Lake (`z = +4.8m -> -21.5m`)
 *       with ZERO foreground white-wall obstacle in Wide Shots!
 *     - 22 Glowing Rose-Pink & Pearl-Gold 28-Petal 3D Water Lotuses,
 *       12 Floating Lotus Lantern Posts & 4 Cascading Silver-Cyan Waterfalls!
 *  4. `buildConnectedBridgesAndWings`:
 *     - Left & Right Circular Side Wing Terraces, 2 Arched Bridges passing
 *       cleanly through Monumental Triumphal Arch Portals, Wide Sweeping
 *       Colonnade Promenades curving back to `z = -22.2m`, and 6 Lush 360°
 *       Volumetric Celestial Parijata Blossom Trees!
 *  5. `buildRearCausewayAndPalaceApproach`:
 *     - Sleek Low-Profile Moon-Marble Mirror Causeway (`y = -0.04m`, ZERO
 *       clutter behind the Character!) leading across the sapphire lake to
 *       the Grand Palace Staircase (`z = -16.8m -> -22.2m, y = 0 -> +2.45m`)!
 *  6. `buildHighPolyFloatingMountainIsland`:
 *     - 6 High-Poly Astral Silver-Slate Floating Islands crowned with Fluted
 *       Amaravati Pavilions, Parijata Trees & Glowing Cyan-Silver Waterfalls!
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

    // A. 1024x1024 Deep Royal Sapphire-Indigo Submerged Temple Floor Texture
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

    // B. 512x512 Luminous Cyan-White Plunge Foam & Ripple Splash Ring Texture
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
  // 2. HIGH-POLY STRATIFIED CELESTIAL MOUNTAIN CLIFF SCULPTOR (2,688 TRIANGLES)
  // ==========================================================================
  function createHighPolyStratifiedCliffGeo(THREE, cfg) {
    var o = cfg || {};
    var seed = o.seed || 301;
    var radiusTop = o.radiusTop || 4.5;
    var depthBottom = o.depthBottom || 6.0;
    var peakHeight = o.peakHeight || (o.hasPeak ? 5.0 : 0.0);

    var SEG_U = 48;
    var SEG_V = 28;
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
          var strataStep = Math.sin(hFrac * Math.PI * 12) * 0.08;
          var cragNoise = M.valueNoise1D(theta * 4.5 + hFrac * 6.0, seed + 19) * 0.17;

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
    if (foamList) {
      foamList.push({ mesh: mesh, baseScale: 1.0, phase: phase || 0 });
    }
    return mesh;
  }

  // ==========================================================================
  // 3. OPEN-CENTER LUMINOUS SAPPHIRE PUSHKARINI LOTUS LAKE (ZERO FOREGROUND WALL!)
  // ==========================================================================
  function buildUnifiedWaterCourtAndCanals(THREE, atelier, lotusList, foamList, waterfallList, flameList) {
    var ArchKit = STUDIO._SwarglokArchKit;
    var mats = atelier.materials;
    var gardenTex = getGardenCustomTextures(THREE);
    var lakeGrp = new THREE.Group();
    lakeGrp.name = 'OPEN_SAPPHIRE_PUSHKARINI_LAKE';

    var submergedFloorMat = new THREE.MeshStandardMaterial({
      map: gardenTex.submergedFloorMap,
      roughness: 0.42,
      metalness: 0.18
    });

    // ------------------------------------------------------------------------
    // A. Vast Oval/Expanded Sapphire-Cyan Celestial Sarovar Lake (`z = +5.2m -> -22.5m`)
    //    Top water sits cleanly at `y = -0.32m` with NO tall foreground white wall
    //    blocking the Wide Shot camera!
    // ------------------------------------------------------------------------
    var lakeFloor = new THREE.Mesh(
      new THREE.CylinderGeometry(14.8, 14.2, 0.26, 72),
      submergedFloorMat
    );
    lakeFloor.scale.set(1.04, 1.0, 1.02);
    lakeFloor.position.set(0, -0.78, -8.6);
    lakeFloor.receiveShadow = true;
    lakeGrp.add(lakeFloor);

    // Translucent Glowing Sapphire-Cyan Caustic Water Sheet (`y = -0.32m`)
    var lakeWater = new THREE.Mesh(
      new THREE.CylinderGeometry(14.65, 14.65, 0.05, 72),
      mats.poolWaterMat
    );
    lakeWater.scale.set(1.04, 1.0, 1.02);
    lakeWater.position.set(0, -0.32, -8.6);
    lakeGrp.add(lakeWater);

    // Sleek Low-Profile Submerged-Edge Champagne-Gold Rim (y = -0.38m -> NEVER blocks foreground!)
    var lowLakeTrim = new THREE.Mesh(
      new THREE.TorusGeometry(14.85, 0.16, 12, 80),
      mats.royalGoldMat
    );
    lowLakeTrim.rotation.x = Math.PI * 0.5;
    lowLakeTrim.scale.set(1.04, 1.02, 1.0);
    lowLakeTrim.position.set(0, -0.36, -8.6);
    lakeGrp.add(lowLakeTrim);

    // Tapered Celestial Stone Foundation Bowl beneath the Lake
    var lakeUnderHull = new THREE.Mesh(
      new THREE.CylinderGeometry(14.4, 8.2, 3.2, 48),
      mats.celestialSapphireMat
    );
    lakeUnderHull.position.set(0, -2.55, -8.6);
    lakeGrp.add(lakeUnderHull);

    // ------------------------------------------------------------------------
    // B. 22 Glowing Rose-Pink & Pearl-Gold 28-Petal 3D Water Lotuses Distributed
    //    Across the Open Sapphire Lake (Visible RIGHT BEHIND & BESIDE the Hero!)
    // ------------------------------------------------------------------------
    var lotusPositions = [
      // Foreground Left & Right Crescent Lake Lotuses
      [-6.8,  2.4, 1.32], [ 6.8,  2.4, 1.32],
      [-8.4, -0.8, 1.05], [ 8.4, -0.8, 1.05],
      // Open-Center Mirror Vista Lotuses framing the Hero's lower silhouette!
      [-4.2, -7.2, 1.18], [ 4.2, -7.2, 1.18],
      [-6.8, -9.8, 1.12], [ 6.8, -9.8, 1.12],
      [-3.4, -11.4, 0.96], [ 3.4, -11.4, 0.96],
      [-8.6, -13.2, 1.15], [ 8.6, -13.2, 1.15],
      [-5.2, -14.8, 1.04], [ 5.2, -14.8, 1.04],
      [-9.8, -6.4, 0.98], [ 9.8, -6.4, 0.98],
      [-11.2, -10.5, 0.92], [ 11.2, -10.5, 0.92],
      [-2.8, -15.6, 0.88], [ 2.8, -15.6, 0.88],
      [-7.2, -3.6, 0.95], [ 7.2, -3.6, 0.95]
    ];

    for (var li = 0; li < lotusPositions.length; li++) {
      var lp = lotusPositions[li];
      var lotus = ArchKit.buildGiantWaterLotus(THREE, atelier, lp[2]);
      lotus.position.set(lp[0], -0.28, lp[1]);
      lotus.rotation.y = li * 0.72;
      lakeGrp.add(lotus);
      if (lotusList) lotusList.push({ group: lotus, baseY: -0.28, phase: li * 0.85 });
    }

    // ------------------------------------------------------------------------
    // C. 10 Slender Floating Celestial Lotus Lantern Posts along the Mirror Lake
    // ------------------------------------------------------------------------
    var lanternCoords = [
      [-2.15, -7.6], [ 2.15, -7.6],
      [-2.15, -11.2], [ 2.15, -11.2],
      [-2.15, -14.8], [ 2.15, -14.8],
      [-6.85, -6.4], [ 6.85, -6.4],
      [-7.45, -12.6], [ 7.45, -12.6]
    ];
    for (var fli = 0; fli < lanternCoords.length; fli++) {
      var lc = lanternCoords[fli];
      var lPost = ArchKit.buildFloatingLotusLanternPost(THREE, atelier, flameList, 900 + fli * 23);
      lPost.position.set(lc[0], -0.32, lc[1]);
      lakeGrp.add(lPost);
    }

    // ------------------------------------------------------------------------
    // D. Twin Outer Foreground-Flank Infinity Waterfalls (`x = ±9.2m, z = +4.6m`)
    //    & Twin Rear Palace Terrace Plunge Foam Rings (`x = ±6.8m, z = -19.2m`)
    // ------------------------------------------------------------------------
    [-1, 1].forEach(function (sideS) {
      // Foreground-Flank Spillway Waterfall pouring off the Sapphire Lake into Clouds!
      var frontWeir = buildGoldenMakaraSpillway(THREE, atelier, 2.55);
      frontWeir.position.set(sideS * 8.65, -0.32, 4.15);
      frontWeir.rotation.y = sideS * 0.42;
      lakeGrp.add(frontWeir);

      var frontWf = new THREE.Mesh(new THREE.PlaneGeometry(2.55, 5.4, 14, 18), mats.waterfallMat);
      frontWf.position.set(sideS * 8.85, -2.95, 4.38);
      frontWf.rotation.y = sideS * 0.42;
      lakeGrp.add(frontWf);
      if (waterfallList) waterfallList.push(frontWf);

      var topFoam = buildWaterfallPlungeFoamRing(THREE, gardenTex, 1.40, foamList, sideS * 0.9);
      topFoam.position.set(sideS * 8.45, -0.27, 3.65);
      lakeGrp.add(topFoam);

      // Rear Palace Terrace Waterfall Receiving Plunge Foam inside the Sapphire Lake!
      var rearPlungeFoam = buildWaterfallPlungeFoamRing(THREE, gardenTex, 1.85, foamList, sideS * 2.4);
      rearPlungeFoam.position.set(sideS * 6.65, -0.27, -18.85);
      lakeGrp.add(rearPlungeFoam);
    });

    return lakeGrp;
  }

  // ==========================================================================
  // 4. CONNECTED SIDE WING TERRACES, ARCHED BRIDGES, COLONNADES & PARIJATA GROVES
  // ==========================================================================
  function buildConnectedBridgesAndWings(THREE, atelier, flameList, lampList, lotusList, waterfallList) {
    var ArchKit = STUDIO._SwarglokArchKit;
    var mats = atelier.materials;
    var wings = new THREE.Group();
    wings.name = 'CONNECTED_CELESTIAL_WINGS_AND_PARIJATA_GROVES';

    [-1, 1].forEach(function (sideS) {
      // ----------------------------------------------------------------------
      // A. Circular Side Wing Terrace (`x = ±12.6m, y = +0.16m, z = +1.15m, r = 3.25m`)
      // ----------------------------------------------------------------------
      var sideTerrace = new THREE.Group();
      sideTerrace.position.set(sideS * 12.60, 0.16, 1.15);

      var stFloor = new THREE.Mesh(
        new THREE.CylinderGeometry(3.25, 3.25, 0.34, 56),
        mats.mandalaStageMat
      );
      stFloor.position.y = -0.17;
      stFloor.receiveShadow = true;
      sideTerrace.add(stFloor);

      var stDrum = new THREE.Mesh(
        new THREE.CylinderGeometry(3.34, 3.12, 1.10, 56),
        mats.celestialSapphireMat
      );
      stDrum.position.y = -0.62;
      sideTerrace.add(stDrum);

      var stGoldTrim = new THREE.Mesh(
        new THREE.TorusGeometry(3.30, 0.11, 12, 56),
        mats.royalGoldMat
      );
      stGoldTrim.rotation.x = Math.PI * 0.5;
      stGoldTrim.position.y = -0.10;
      sideTerrace.add(stGoldTrim);

      var stUnder = new THREE.Mesh(
        new THREE.CylinderGeometry(2.95, 1.50, 2.85, 32),
        mats.whiteMarbleMat
      );
      stUnder.position.y = -2.45;
      sideTerrace.add(stUnder);

      sideTerrace.add(ArchKit.buildCurvedMarbleBalustradeArc(
        THREE, atelier, 3.12,
        sideS > 0 ? 0.28 : -2.86,
        sideS > 0 ? 2.86 : -0.28,
        0.0, 10
      ));

      // 360-Degree Volumetric Celestial Parijata Blossom Tree on Side Terrace!
      var sideParijata = ArchKit.build360VolumetricKalpavrikshaTree(THREE, atelier, 1.05, sideS);
      sideParijata.position.set(sideS * 1.45, 0.0, -1.75);
      sideTerrace.add(sideParijata);

      wings.add(sideTerrace);

      // ----------------------------------------------------------------------
      // B. Arched Moon-Marble Bridge (`x = ±5.35m <-> ±9.65m, z = +1.15m`)
      //    Passes CLEANLY through the 4.8m-wide Triumphal Arch Portal!
      // ----------------------------------------------------------------------
      var lowerBridge = ArchKit.buildArchedMarbleBridge(THREE, atelier, 4.55, 1.72, 0.66);
      lowerBridge.position.set(sideS * 7.50, 0.08, 1.15);
      wings.add(lowerBridge);

      // ----------------------------------------------------------------------
      // C. Monumental Celestial Triumphal Arch Portal (`x = ±10.95m, z = +1.15m`)
      // ----------------------------------------------------------------------
      var triumphalArch = ArchKit.buildMonumentalTriumphalArch(THREE, atelier, lampList, sideS);
      triumphalArch.position.set(sideS * 10.95, 0.16, 1.15);
      triumphalArch.rotation.y = sideS * (-Math.PI * 0.46);
      wings.add(triumphalArch);

      // ----------------------------------------------------------------------
      // D. Wide Open-Center Sweeping Colonnade Promenade Wing (`z = +1.2m -> -22.2m`)
      // ----------------------------------------------------------------------
      var colonnadeWing = ArchKit.buildSweepingColonnadeWing(THREE, atelier, sideS, lampList);
      wings.add(colonnadeWing);

      // ----------------------------------------------------------------------
      // E. Mid-Lake Flanking Parijata Garden Island Bastions (`x = ±10.8m, z = -11.5m`)
      //    Connected directly to the Curved Colonnade Promenade Deck -> Zero Floating!
      // ----------------------------------------------------------------------
      var gardenBastion = new THREE.Group();
      gardenBastion.position.set(sideS * 11.45, 0.95, -11.55);

      var gbDeck = new THREE.Mesh(new THREE.CylinderGeometry(2.85, 2.75, 1.65, 16), mats.whiteMarbleMat);
      gbDeck.position.y = -0.82;
      gbDeck.receiveShadow = true;
      gardenBastion.add(gbDeck);

      var gbRim = new THREE.Mesh(new THREE.TorusGeometry(2.88, 0.12, 10, 32), mats.royalGoldMat);
      gbRim.rotation.x = Math.PI * 0.5;
      gbRim.position.y = -0.05;
      gardenBastion.add(gbRim);

      var midParijata = ArchKit.build360VolumetricKalpavrikshaTree(THREE, atelier, 1.22, sideS);
      midParijata.position.set(0, 0.0, 0);
      gardenBastion.add(midParijata);

      var gbUrn = ArchKit.buildGoldenLotusFireUrn(THREE, atelier, 0.85, flameList, 560 + sideS * 29, false);
      gbUrn.position.set(-sideS * 2.15, 0.0, 1.25);
      gardenBastion.add(gbUrn);

      wings.add(gardenBastion);
    });

    return wings;
  }

  // ==========================================================================
  // 5. SLEEK LOW-PROFILE MIRROR-WATER CAUSEWAY & DISTANT PALACE APPROACH STAIRS
  //    (Keeps Center Directly Behind Hero 100% Open, Clean & Uncluttered!)
  // ==========================================================================
  function buildRearCausewayAndPalaceApproach(THREE, atelier, flameList, lotusList, waterfallList) {
    var ArchKit = STUDIO._SwarglokArchKit;
    var mats = atelier.materials;
    var approach = new THREE.Group();
    approach.name = 'MIRROR_CAUSEWAY_AND_PALACE_APPROACH';

    // 1. Sleek Low-Profile Moon-Marble Mirror Causeway (`z = -5.35m -> -16.85m, y = -0.06m`)
    //    NO tall balustrades behind the Hero's torso — just a thin inlaid ribbon skimming the sapphire water!
    var causewayDeck = new THREE.Mesh(
      new THREE.BoxGeometry(2.65, 0.52, 11.8),
      mats.whiteMarbleMat
    );
    causewayDeck.position.set(0, -0.32, -11.10);
    causewayDeck.receiveShadow = true;
    approach.add(causewayDeck);

    // Central Sapphire & Champagne-Gold Inlaid Runner Strip along the Mirror Causeway
    var runnerSapphire = new THREE.Mesh(
      new THREE.BoxGeometry(1.15, 0.03, 11.6),
      mats.celestialSapphireMat
    );
    runnerSapphire.position.set(0, -0.045, -11.10);
    approach.add(runnerSapphire);

    [-1.34, 1.34].forEach(function (cx) {
      var curbGold = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 11.8), mats.royalGoldMat);
      curbGold.position.set(cx, -0.03, -11.10);
      approach.add(curbGold);
    });

    // 2. Grand Distant Palace Staircase (`z = -16.65m -> -22.25m`, rising `y = -0.06m -> +2.45m`)
    var grandPalaceStairs = ArchKit.buildMarbleStaircase(THREE, atelier, {
      width: 4.10,
      steps: 15,
      startY: -0.06,
      endY: 2.45,
      startZ: -16.65,
      endZ: -22.25
    });
    approach.add(grandPalaceStairs);

    // 3. Elevated Palace Terrace Flanking Cascade Spillways & Rear Waterfalls (`x = ±6.65m, z = -19.2m`)
    [-1, 1].forEach(function (sideS) {
      var rearTerrace = new THREE.Mesh(
        new THREE.BoxGeometry(6.8, 2.85, 4.2),
        mats.whiteMarbleMat
      );
      rearTerrace.position.set(sideS * 6.45, 1.02, -21.2);
      rearTerrace.receiveShadow = true;
      approach.add(rearTerrace);

      var rearFrieze = new THREE.Mesh(
        new THREE.BoxGeometry(6.95, 0.26, 4.32),
        mats.celestialSapphireMat
      );
      rearFrieze.position.set(sideS * 6.45, 2.28, -21.2);
      approach.add(rearFrieze);

      // Glowing Cyan-Silver Rear Waterfall cascading from Palace Terrace into Sapphire Sarovar!
      var rWeir = buildGoldenMakaraSpillway(THREE, atelier, 2.35);
      rWeir.position.set(sideS * 6.65, 2.38, -19.05);
      approach.add(rWeir);

      var rWf = new THREE.Mesh(new THREE.PlaneGeometry(2.35, 2.82, 12, 16), mats.waterfallMat);
      rWf.position.set(sideS * 6.65, 1.04, -18.88);
      approach.add(rWf);
      if (waterfallList) waterfallList.push(rWf);

      // Lush 360° Parijata Blossom Tree Framing the Grand Distant Palace Flanks (`x = ±10.4m, z = -20.5m`)
      var palaceParijata = ArchKit.build360VolumetricKalpavrikshaTree(THREE, atelier, 1.32, sideS);
      palaceParijata.position.set(sideS * 10.65, 2.45, -20.25);
      approach.add(palaceParijata);
    });

    return approach;
  }

  // ==========================================================================
  // 6. HIGH-POLY ASTRAL SILVER-SLATE FLOATING MOUNTAIN & TEMPLE ISLANDS
  // ==========================================================================
  function buildHighPolyFloatingMountainIsland(THREE, atelier, cfg, waterfallList) {
    var ArchKit = STUDIO._SwarglokArchKit;
    var PalaceMod = STUDIO._SwarglokPalace;
    var mats = atelier.materials;
    var pGeos = PalaceMod ? PalaceMod.getPalaceSculptedGeometries(THREE) : null;

    var isl = new THREE.Group();

    // 1. 2,688-Triangle Stratified Celestial Silver-Slate & Azure-Quartz Cliff
    var cliffGeo = createHighPolyStratifiedCliffGeo(THREE, {
      seed: cfg.seed || 301,
      radiusTop: 4.5,
      depthBottom: 6.2,
      hasPeak: !!cfg.hasPeak,
      peakHeight: cfg.hasPeak ? 5.2 : 0.0
    });
    var cliffMesh = new THREE.Mesh(cliffGeo, mats.islandRockMat);
    isl.add(cliffMesh);

    // 2. Jade-Teal Moss Terrace & Moon-Marble Temple Podium
    var mossTerrace = new THREE.Mesh(
      new THREE.CylinderGeometry(3.95, 4.25, 0.36, 28),
      mats.islandMossMat
    );
    mossTerrace.position.set(0, 0.24, 0.35);
    isl.add(mossTerrace);

    var marblePodium = new THREE.Mesh(
      new THREE.CylinderGeometry(3.25, 3.45, 0.42, 16),
      mats.whiteMarbleMat
    );
    marblePodium.position.set(0, 0.56, 0.45);
    isl.add(marblePodium);

    var sapRim = new THREE.Mesh(
      new THREE.CylinderGeometry(3.32, 3.32, 0.16, 16),
      mats.celestialSapphireMat
    );
    sapRim.position.set(0, 0.72, 0.45);
    isl.add(sapRim);

    // 3. Pillared Celestial Amaravati Pavilion & Fluted Champagne-Gold Domes
    var hall = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.75, 2.6), mats.whiteMarbleMat);
    hall.position.set(0, 1.62, 0.45);
    isl.add(hall);

    [-1.35, -0.45, 0.45, 1.35].forEach(function (cx) {
      var mCol = ArchKit.buildWhiteMarbleGoldPillar(THREE, atelier, 0.28, 0.36, false);
      mCol.position.set(cx, 0.75, 1.78);
      isl.add(mCol);
    });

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

    // Mini 360° Celestial Parijata Blossom Tree on the Island
    var islTree = ArchKit.build360VolumetricKalpavrikshaTree(THREE, atelier, 0.58, cfg.x < 0 ? -1 : 1);
    islTree.position.set(cfg.x < 0 ? 2.25 : -2.25, 0.55, 1.15);
    isl.add(islTree);

    if (cfg.hasWaterfall !== false) {
      var islWeir = buildGoldenMakaraSpillway(THREE, atelier, 1.55);
      islWeir.position.set(0.25, 0.35, 3.85);
      isl.add(islWeir);

      var islWf = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 7.6, 10, 16), mats.waterfallMat);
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
  STUDIO.registerModule('world_01d_swarglok_gardens', SwarglokGardensAPI, { version: '5.0.0', phase: 3 });
})(window);