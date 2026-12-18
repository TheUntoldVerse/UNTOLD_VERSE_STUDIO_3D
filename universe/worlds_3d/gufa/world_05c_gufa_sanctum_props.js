/* ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO
 * WORLD #5: ANJANI PARVATIYA GUFA — 3X COMPLETE CAVERN & SURYA LEAP CLIFF
 * FILE 3 OF 5: world_05c_gufa_sanctum_props.js (v2.0 — Cliff Runway & Sanctum)
 * ----------------------------------------------------------------------------
 * Path: universe/worlds_3d/gufa/world_05c_gufa_sanctum_props.js
 * Namespace: STUDIO._GufaProps
 *
 * 3X-SCALE SACRED CAVERN & LAUNCH CLIFF ARCHITECTURE:
 *   • Flush y=0.000m Janm-Vedi Kusha-Mat (r=7.4m) + 30m Cavern Flagstone Floor
 *   • Continuous Flush y=0.000m Stone Pathway running straight through Gufa Dwar
 *     Gate (z=-16.5m) onto the Circular Cliff-Edge Surya Leap Pad (z=-31.8m)!
 *   • Rear-Cavern Pranava / Shivling Shrine facing cavern center (z=+9.8m)
 *   • 10 Carved Diya Pillars (8 inside cave + 2 flanking exterior Gate/Cliff) +
 *     3 Warm Cavern PointLights illuminating the 13.5m stalactite ceiling!
 *   • Part 7 Phal-Tokri Fruit Basket & Brass Kamandalu + Cliff Stone Cairns +
 *     Sunlit Entrance Shilalekh ('THE UNTOLD VERSE', ZERO ✦!)
 * ============================================================================ */
(function (global) {
  'use strict';

  var STUDIO = global.UNTOLD_STUDIO;
  if (!STUDIO) {
    throw new Error('[world_05c_gufa_sanctum_props] UNTOLD_STUDIO core not loaded!');
  }
  var M = STUDIO.MathKit;

  /* --------------------------------------------------------------------------
   * 1. FLUSH y=0.000m JANM-VEDI, 30m CAVE PAVING & SURYA LAUNCH CLIFF RUNWAY
   * -------------------------------------------------------------------------- */
  function buildJanmVediAndCliffRunway(THREE, mats, utils, anchors, geos) {
    var group = new THREE.Group();
    group.name = 'Gufa_Janm_Vedi_And_Cliff_Runway';

    var rStage = anchors.stageRadius || 7.4;

    // A. Central Royal Kusha-Silk & Flagstone Janm-Vedi Dais (exact y = 0.000m!)
    var floorGeo = new THREE.CylinderGeometry(rStage, rStage + 0.30, 0.36, 64, 1);
    geos.push(floorGeo);
    var floorMesh = new THREE.Mesh(floorGeo, mats.janmVediFloorMat);
    floorMesh.position.set(0, -0.18, 0);
    floorMesh.rotation.y = Math.PI * 0.5;
    floorMesh.receiveShadow = true;
    group.add(floorMesh);

    // B. Wide 30m Inner Cavern Paved Floor (y = -0.015m seamlessly beneath dais rim)
    var outerFloorGeo = new THREE.CylinderGeometry(14.8, 15.4, 0.32, 48, 1);
    utils.recomputeBoxProjectedUVs(THREE, outerFloorGeo, 0.34);
    geos.push(outerFloorGeo);
    var outerFloor = new THREE.Mesh(outerFloorGeo, mats.rockCutFriezeMat);
    outerFloor.position.set(0, -0.175, 0.5);
    outerFloor.receiveShadow = true;
    group.add(outerFloor);

    // C. Continuous Flush y=0.000m Stone Pathway out through Gufa Dwar -> Cliff Tip!
    var runwayLen = 25.0; // z = -7.0m to -32.0m
    var runwayGeo = new THREE.BoxGeometry(6.4, 0.34, runwayLen);
    utils.recomputeBoxProjectedUVs(THREE, runwayGeo, 0.36);
    geos.push(runwayGeo);
    var runway = new THREE.Mesh(runwayGeo, mats.rockCutFriezeMat);
    runway.position.set(0, -0.172, -19.5); // Top at -0.002m, clean flush!
    runway.receiveShadow = true;
    runway.castShadow = true;
    group.add(runway);

    // D. Hero Circular Cliff-Edge Leap Altar Stone at z = -31.8m (exact y = 0.000m!)
    var leapSpot = anchors.cliffLeapSpot || { x: 0.0, y: 0.0, z: -32.2 };
    var leapPadGeo = new THREE.CylinderGeometry(4.2, 4.6, 0.38, 48, 1);
    geos.push(leapPadGeo);
    var leapPad = new THREE.Mesh(leapPadGeo, mats.janmVediFloorMat);
    leapPad.position.set(leapSpot.x, -0.19, leapSpot.z); // Top face exact y = 0.000m!
    leapPad.rotation.y = Math.PI * 0.5;
    leapPad.receiveShadow = true;
    leapPad.castShadow = true;
    group.add(leapPad);

    // E. Irregular Weathered Border Kerb Slabs along Runway Flanks & Dais Rim
    var apronGeo = new THREE.BoxGeometry(1.52, 0.24, 0.90);
    geos.push(apronGeo);
    var prng = M.mulberry32(8129);

    // Dais perimeter aprons (open along the -Z runway entrance!)
    for (var i = 0; i < 26; i++) {
      var ang = (i / 26) * Math.PI * 2 + (prng() - 0.5) * 0.06;
      var ax = Math.cos(ang) * (rStage + 0.28);
      var az = Math.sin(ang) * (rStage + 0.28);
      if (az < -4.5 && Math.abs(ax) < 3.5) continue; // Open corridor to Gufa Dwar Gate!

      var slab = new THREE.Mesh(apronGeo, mats.rockCutFriezeMat);
      slab.position.set(ax, -0.12 - prng() * 0.06, az);
      slab.rotation.y = -ang + Math.PI * 0.5 + (prng() - 0.5) * 0.16;
      slab.scale.set(0.85 + prng() * 0.40, 1.0, 0.85 + prng() * 0.42);
      slab.castShadow = true;
      slab.receiveShadow = true;
      group.add(slab);
    }

    // Stepped kerb border slabs framing the Launch Cliff Runway (z = -15m -> -29m)
    for (var k = 0; k < 10; k++) {
      var kz = -15.0 - k * 1.45;
      [-3.45, 3.45].forEach(function (kx) {
        var border = new THREE.Mesh(apronGeo, mats.rockCutFriezeMat);
        border.position.set(kx + (prng() - 0.5) * 0.14, -0.06, kz);
        border.rotation.y = Math.PI * 0.5 + (prng() - 0.5) * 0.14;
        border.scale.set(0.95, 0.9, 0.72);
        border.castShadow = true;
        border.receiveShadow = true;
        group.add(border);
      });
    }

    // Smooth Natural River Pebbles scattered along outer cavern floor & cliff sides
    var pebbleGeo = new THREE.IcosahedronGeometry(0.24, 2);
    pebbleGeo.scale(1.2, 0.55, 1.0);
    geos.push(pebbleGeo);

    for (var p = 0; p < 44; p++) {
      var pAng = (p / 44) * Math.PI * 2 + prng() * 0.2;
      var pRad = rStage + 0.55 + prng() * 4.2;
      var px = Math.cos(pAng) * pRad;
      var pz = Math.sin(pAng) * pRad;
      if (pz < -5.5 && Math.abs(px) < 3.4) continue;

      var peb = new THREE.Mesh(pebbleGeo, mats.stalactiteMat);
      peb.position.set(px, -0.03, pz);
      peb.rotation.set((prng() - 0.5) * 0.2, prng() * Math.PI, (prng() - 0.5) * 0.2);
      peb.scale.setScalar(0.68 + prng() * 1.05);
      peb.castShadow = true;
      peb.receiveShadow = true;
      group.add(peb);
    }

    return group;
  }

  /* --------------------------------------------------------------------------
   * 2. REAR-CAVERN PRANAVA / SHIVLING MEDITATION SANCTUM (Faces Cavern Center!)
   * -------------------------------------------------------------------------- */
  function buildPranavaAlcove(THREE, mats, utils, anchors, geos, localMats, animState) {
    var a = anchors.pranavaAlcove;
    var alcove = new THREE.Group();
    alcove.name = 'Gufa_Pranava_Alcove';
    alcove.position.set(a.x, a.y, a.z);
    // Orient front (+Z local) cleanly toward cavern center (0, 0, 0)!
    alcove.rotation.y = Math.atan2(-a.x, -a.z);

    var plinthGeo = new THREE.BoxGeometry(2.65, 0.72, 1.95);
    var backWallGeo = new THREE.BoxGeometry(2.40, 2.65, 0.42);
    var pilasterGeo = new THREE.BoxGeometry(0.32, 2.75, 0.50);
    var lintelGeo = new THREE.BoxGeometry(2.78, 0.32, 0.64);
    var archCapGeo = new THREE.CylinderGeometry(0.50, 1.42, 0.46, 4, 1);
    archCapGeo.rotateY(Math.PI * 0.25);
    archCapGeo.scale(1.48, 1.0, 0.48);
    utils.recomputeBoxProjectedUVs(THREE, archCapGeo, 0.62);

    geos.push(plinthGeo, backWallGeo, pilasterGeo, lintelGeo, archCapGeo);

    var plinth = new THREE.Mesh(plinthGeo, mats.rockCutFriezeMat);
    plinth.position.set(0, 0.18, 0);
    plinth.castShadow = true; plinth.receiveShadow = true;
    alcove.add(plinth);

    var backWall = new THREE.Mesh(backWallGeo, mats.rockCutFriezeMat);
    backWall.position.set(0, 1.82, -0.68);
    backWall.castShadow = true; backWall.receiveShadow = true;
    alcove.add(backWall);

    [-1.12, 1.12].forEach(function (px) {
      var pil = new THREE.Mesh(pilasterGeo, mats.rockCutFriezeMat);
      pil.position.set(px, 1.86, -0.54);
      pil.castShadow = true; pil.receiveShadow = true;
      alcove.add(pil);
    });

    var lintel = new THREE.Mesh(lintelGeo, mats.rockCutFriezeMat);
    lintel.position.set(0, 3.26, -0.52);
    lintel.castShadow = true;
    alcove.add(lintel);

    var cap = new THREE.Mesh(archCapGeo, mats.rockCutFriezeMat);
    cap.position.set(0, 3.62, -0.52);
    cap.castShadow = true;
    alcove.add(cap);

    var pithaBaseGeo = new THREE.CylinderGeometry(0.48, 0.56, 0.26, 18);
    var pithaLipGeo = new THREE.BoxGeometry(0.34, 0.11, 0.58);
    var lingaBodyGeo = new THREE.CylinderGeometry(0.20, 0.21, 0.46, 18);
    var lingaDomeGeo = new THREE.SphereGeometry(0.20, 18, 14);
    geos.push(pithaBaseGeo, pithaLipGeo, lingaBodyGeo, lingaDomeGeo);

    var pitha = new THREE.Mesh(pithaBaseGeo, mats.stalactiteMat);
    pitha.position.set(0, 0.64, 0.04);
    pitha.castShadow = true; pitha.receiveShadow = true;
    alcove.add(pitha);

    var pithaLip = new THREE.Mesh(pithaLipGeo, mats.stalactiteMat);
    pithaLip.position.set(0, 0.68, 0.36);
    alcove.add(pithaLip);

    var lingaBody = new THREE.Mesh(lingaBodyGeo, mats.stalactiteMat);
    lingaBody.position.set(0, 0.96, 0.04);
    lingaBody.castShadow = true;
    alcove.add(lingaBody);

    var lingaDome = new THREE.Mesh(lingaDomeGeo, mats.stalactiteMat);
    lingaDome.position.set(0, 1.19, 0.04);
    lingaDome.castShadow = true;
    alcove.add(lingaDome);

    var lampBaseGeo = new THREE.CylinderGeometry(0.18, 0.10, 0.10, 14);
    var flameGeo = new THREE.ConeGeometry(0.06, 0.20, 10);
    geos.push(lampBaseGeo, flameGeo);

    var lampBowl = new THREE.Mesh(lampBaseGeo, mats.agedBrassMat);
    lampBowl.position.set(0.62, 0.58, 0.46);
    lampBowl.castShadow = true;
    alcove.add(lampBowl);

    var flameMat = new THREE.MeshStandardMaterial({
      color: 0xffbc58,
      emissive: 0xff8a18,
      emissiveIntensity: 2.25,
      roughness: 0.3,
      metalness: 0.0
    });
    localMats.push(flameMat);

    var flame = new THREE.Mesh(flameGeo, flameMat);
    flame.position.set(0.62, 0.72, 0.46);
    alcove.add(flame);
    animState.flames.push({ mesh: flame, phase: 0.5 });

    // Warm PointLight lighting up rear cavern walls & stalactites!
    var rearLight = new THREE.PointLight(0xffa048, 2.8, 18.0, 1.5);
    rearLight.position.set(0.4, 2.0, 0.9);
    alcove.add(rearLight);
    animState.lights.push({ light: rearLight, base: 2.8, phase: 0.3 });

    return alcove;
  }

  /* --------------------------------------------------------------------------
   * 3. PART 7 STORYTELLING VIGNETTE: PHAL-TOKRI FRUIT BASKET & BRASS KAMANDALU
   * -------------------------------------------------------------------------- */
  function buildFruitBasketAndKamandalu(THREE, mats, anchors, geos, localMats) {
    var s = anchors.fruitBasketSpot;
    var vignette = new THREE.Group();
    vignette.name = 'Gufa_Fruit_Basket_And_Kamandalu';
    vignette.position.set(s.x, s.y, s.z);

    var trayStoneGeo = new THREE.CylinderGeometry(0.72, 0.78, 0.08, 16);
    geos.push(trayStoneGeo);
    var trayStone = new THREE.Mesh(trayStoneGeo, mats.stalactiteMat);
    trayStone.position.set(0, 0.03, 0);
    trayStone.receiveShadow = true; trayStone.castShadow = true;
    vignette.add(trayStone);

    var basketPts = [
      new THREE.Vector2(0.0,  0.00),
      new THREE.Vector2(0.24, 0.00),
      new THREE.Vector2(0.35, 0.14),
      new THREE.Vector2(0.39, 0.28),
      new THREE.Vector2(0.42, 0.30),
      new THREE.Vector2(0.37, 0.30),
      new THREE.Vector2(0.28, 0.12),
      new THREE.Vector2(0.0,  0.04)
    ];
    var basketGeo = new THREE.LatheGeometry(basketPts, 22);
    geos.push(basketGeo);

    var basket = new THREE.Mesh(basketGeo, mats.wickerBasketMat);
    basket.position.set(-0.18, 0.07, 0.06);
    basket.castShadow = true; basket.receiveShadow = true;
    vignette.add(basket);

    var crimsonMat = new THREE.MeshStandardMaterial({ color: 0x9e1f28, roughness: 0.48, metalness: 0.04 });
    var mangoGoldMat = new THREE.MeshStandardMaterial({ color: 0xd98e26, roughness: 0.46, metalness: 0.04 });
    var figPurpleMat = new THREE.MeshStandardMaterial({ color: 0x562b4e, roughness: 0.54, metalness: 0.02 });
    localMats.push(crimsonMat, mangoGoldMat, figPurpleMat);

    var fruitGeo = new THREE.SphereGeometry(0.095, 12, 10);
    geos.push(fruitGeo);

    var fruits = [
      { x: -0.28, y: 0.24, z: 0.02, sx: 1.0, sy: 0.95, sz: 1.0, mat: crimsonMat },
      { x: -0.09, y: 0.25, z: 0.14, sx: 1.1, sy: 1.30, sz: 0.95, mat: mangoGoldMat },
      { x: -0.22, y: 0.26, z: 0.18, sx: 0.92, sy: 0.92, sz: 0.92, mat: figPurpleMat },
      { x: -0.08, y: 0.23, z: -0.04, sx: 0.98, sy: 0.95, sz: 0.98, mat: crimsonMat },
      { x: -0.18, y: 0.34, z: 0.06, sx: 1.05, sy: 1.25, sz: 0.92, mat: mangoGoldMat },
      { x: -0.30, y: 0.28, z: 0.10, sx: 0.85, sy: 0.85, sz: 0.85, mat: crimsonMat }
    ];
    fruits.forEach(function (fr) {
      var fm = new THREE.Mesh(fruitGeo, fr.mat);
      fm.position.set(fr.x, fr.y, fr.z);
      fm.scale.set(fr.sx, fr.sy, fr.sz);
      fm.castShadow = true;
      vignette.add(fm);
    });

    var kamPts = [
      new THREE.Vector2(0.0,  0.00),
      new THREE.Vector2(0.11, 0.00),
      new THREE.Vector2(0.18, 0.12),
      new THREE.Vector2(0.16, 0.25),
      new THREE.Vector2(0.07, 0.32),
      new THREE.Vector2(0.06, 0.39),
      new THREE.Vector2(0.10, 0.43),
      new THREE.Vector2(0.08, 0.44),
      new THREE.Vector2(0.04, 0.39)
    ];
    var kamGeo = new THREE.LatheGeometry(kamPts, 20);
    var spoutGeo = new THREE.CylinderGeometry(0.018, 0.036, 0.16, 10);
    var archHandleGeo = new THREE.TorusGeometry(0.14, 0.015, 8, 18, Math.PI);
    geos.push(kamGeo, spoutGeo, archHandleGeo);

    var kam = new THREE.Group();
    kam.position.set(0.32, 0.07, -0.06);

    var kamBody = new THREE.Mesh(kamGeo, mats.agedBrassMat);
    kamBody.castShadow = true; kamBody.receiveShadow = true;
    kam.add(kamBody);

    var spout = new THREE.Mesh(spoutGeo, mats.agedBrassMat);
    spout.position.set(0.16, 0.26, 0);
    spout.rotation.z = -0.68;
    kam.add(spout);

    var handle = new THREE.Mesh(archHandleGeo, mats.agedBrassMat);
    handle.position.set(0, 0.38, 0);
    kam.add(handle);
    vignette.add(kam);

    var potPts = [
      new THREE.Vector2(0.0,  0.00),
      new THREE.Vector2(0.10, 0.00),
      new THREE.Vector2(0.21, 0.14),
      new THREE.Vector2(0.18, 0.28),
      new THREE.Vector2(0.09, 0.34),
      new THREE.Vector2(0.12, 0.38),
      new THREE.Vector2(0.10, 0.38)
    ];
    var potGeo = new THREE.LatheGeometry(potPts, 18);
    geos.push(potGeo);
    var pot = new THREE.Mesh(potGeo, mats.terracottaMat);
    pot.position.set(0.22, 0.07, 0.30);
    pot.castShadow = true; pot.receiveShadow = true;
    vignette.add(pot);

    return vignette;
  }

  /* --------------------------------------------------------------------------
   * 4. 10 CAVERN & GATE DEEPA PILLARS + 3 WARM INTERIOR POINT LIGHTS
   * -------------------------------------------------------------------------- */
  function buildCavernDiyaPillars(THREE, mats, anchors, geos, localMats, animState) {
    var group = new THREE.Group();
    group.name = 'Gufa_Diya_Pillars';

    var baseGeo = new THREE.BoxGeometry(0.48, 0.22, 0.48);
    var shaftGeo = new THREE.CylinderGeometry(0.14, 0.20, 1.0, 10);
    var capGeo = new THREE.BoxGeometry(0.50, 0.14, 0.50);
    var diyaGeo = new THREE.CylinderGeometry(0.18, 0.09, 0.11, 14);
    var flameGeo = new THREE.ConeGeometry(0.058, 0.20, 10);
    geos.push(baseGeo, shaftGeo, capGeo, diyaGeo, flameGeo);

    var flameMat = new THREE.MeshStandardMaterial({
      color: 0xffc060,
      emissive: 0xff8d1c,
      emissiveIntensity: 2.30,
      roughness: 0.3,
      metalness: 0.0
    });
    localMats.push(flameMat);

    anchors.diyaNiches.forEach(function (dn, idx) {
      var pg = new THREE.Group();
      pg.position.set(dn.x, dn.y, dn.z);
      pg.rotation.y = dn.rotY;

      var h = dn.h || 0.90;
      var base = new THREE.Mesh(baseGeo, mats.rockCutFriezeMat);
      base.position.set(0, 0.04, 0);
      base.castShadow = true; base.receiveShadow = true;
      pg.add(base);

      var shaft = new THREE.Mesh(shaftGeo, mats.rockCutFriezeMat);
      shaft.scale.set(1.0, h, 1.0);
      shaft.position.set(0, 0.15 + h * 0.5, 0);
      shaft.castShadow = true; shaft.receiveShadow = true;
      pg.add(shaft);

      var cap = new THREE.Mesh(capGeo, mats.rockCutFriezeMat);
      cap.position.set(0, 0.21 + h, 0);
      cap.castShadow = true; cap.receiveShadow = true;
      pg.add(cap);

      var diya = new THREE.Mesh(diyaGeo, mats.terracottaMat);
      diya.position.set(0, 0.33 + h, 0);
      diya.castShadow = true;
      pg.add(diya);

      var flame = new THREE.Mesh(flameGeo, flameMat);
      flame.position.set(0, 0.46 + h, 0);
      pg.add(flame);

      animState.flames.push({ mesh: flame, phase: 1.1 + idx * 0.85 });
      group.add(pg);
    });

    // Right-Side Warm Cavern Firelight + Overhead Vault Warm Bounce for Complete 34m Cave!
    var rightLight = new THREE.PointLight(0xffa44c, 2.55, 19.0, 1.5);
    rightLight.position.set(9.2, 2.2, 1.5);
    group.add(rightLight);
    animState.lights.push({ light: rightLight, base: 2.55, phase: 2.1 });

    var vaultWarmLight = new THREE.PointLight(0xffcb88, 2.65, 26.0, 1.35);
    vaultWarmLight.position.set(0.0, 7.6, 4.2);
    group.add(vaultWarmLight);
    animState.lights.push({ light: vaultWarmLight, base: 2.65, phase: 4.0 });

    return group;
  }

  /* --------------------------------------------------------------------------
   * 5. SUNLIT ENTRANCE SHILALEKH ('THE UNTOLD VERSE') & LAUNCH CLIFF CAIRNS
   * -------------------------------------------------------------------------- */
  function buildBrandSteleAndCliffCairns(THREE, mats, utils, anchors, geos) {
    var group = new THREE.Group();
    group.name = 'Gufa_Brand_Stele_And_Cliff_Cairns';

    var b = anchors.brandStele;
    var stele = new THREE.Group();
    stele.position.set(b.x, b.y, b.z);
    stele.rotation.y = b.rotY;

    var footGeo = new THREE.BoxGeometry(3.25, 1.15, 1.05);
    var plinthGeo = new THREE.BoxGeometry(2.98, 0.32, 0.86);
    var frameGeo = new THREE.BoxGeometry(2.82, 0.98, 0.52);
    var sidePostGeo = new THREE.BoxGeometry(0.24, 1.22, 0.62);
    var corniceGeo = new THREE.BoxGeometry(3.16, 0.16, 0.80);
    var roofCapGeo = new THREE.CylinderGeometry(0.45, 1.44, 0.38, 4, 1);
    roofCapGeo.rotateY(Math.PI * 0.25);
    roofCapGeo.scale(1.64, 1.0, 0.46);
    utils.recomputeBoxProjectedUVs(THREE, roofCapGeo, 0.68);
    var crestKnobGeo = new THREE.SphereGeometry(0.11, 12, 10);
    var plaqueGeo = new THREE.PlaneGeometry(2.54, 0.63);

    geos.push(footGeo, plinthGeo, frameGeo, sidePostGeo, corniceGeo, roofCapGeo, crestKnobGeo, plaqueGeo);

    var foot = new THREE.Mesh(footGeo, mats.rockCutFriezeMat);
    foot.position.set(0, -0.44, 0);
    foot.castShadow = true; foot.receiveShadow = true;
    stele.add(foot);

    var plinth = new THREE.Mesh(plinthGeo, mats.rockCutFriezeMat);
    plinth.position.set(0, 0.28, 0);
    plinth.castShadow = true; plinth.receiveShadow = true;
    stele.add(plinth);

    var frame = new THREE.Mesh(frameGeo, mats.rockCutFriezeMat);
    frame.position.set(0, 0.94, 0);
    frame.castShadow = true; frame.receiveShadow = true;
    stele.add(frame);

    [-1.42, 1.42].forEach(function (px) {
      var post = new THREE.Mesh(sidePostGeo, mats.rockCutFriezeMat);
      post.position.set(px, 1.00, 0);
      post.castShadow = true; post.receiveShadow = true;
      stele.add(post);
    });

    var cornice = new THREE.Mesh(corniceGeo, mats.rockCutFriezeMat);
    cornice.position.set(0, 1.50, 0);
    cornice.castShadow = true;
    stele.add(cornice);

    var cap = new THREE.Mesh(roofCapGeo, mats.rockCutFriezeMat);
    cap.position.set(0, 1.76, 0);
    cap.castShadow = true;
    stele.add(cap);

    var knob = new THREE.Mesh(crestKnobGeo, mats.agedBrassMat);
    knob.position.set(0, 2.02, 0);
    stele.add(knob);

    var frontPlaque = new THREE.Mesh(plaqueGeo, mats.caveBrandSteleMat);
    frontPlaque.position.set(0, 0.94, 0.266);
    frontPlaque.receiveShadow = true;
    stele.add(frontPlaque);

    var backPlaque = new THREE.Mesh(plaqueGeo, mats.caveBrandSteleMat);
    backPlaque.position.set(0, 0.94, -0.266);
    backPlaque.rotation.y = Math.PI;
    backPlaque.receiveShadow = true;
    stele.add(backPlaque);
    group.add(stele);

    // 2 Balanced Prayer Stone Cairns flanking the Launch Cliff Precipice (z=-30.5m!)
    var flatStoneGeo = new THREE.CylinderGeometry(0.42, 0.48, 0.16, 10);
    geos.push(flatStoneGeo);
    var cairnSpots = [
      { x: -5.4, y: -0.05, z: -30.2, scale: 1.15, seed: 9101 },
      { x: 5.5,  y: -0.05, z: -30.0, scale: 1.18, seed: 9127 }
    ];
    cairnSpots.forEach(function (cs) {
      var prng = M.mulberry32(cs.seed);
      var cg = new THREE.Group();
      cg.position.set(cs.x, cs.y, cs.z);
      var curY = 0;
      for (var l = 0; l < 6; l++) {
        var taper = (1.0 - l * 0.13) * cs.scale;
        var h = 0.14 * taper;
        var stone = new THREE.Mesh(flatStoneGeo, mats.rockCutFriezeMat);
        stone.scale.set(taper * (0.95 + prng() * 0.18), taper * 0.9, taper * (0.90 + prng() * 0.22));
        stone.position.set((prng() - 0.5) * 0.04, curY + h * 0.5, (prng() - 0.5) * 0.04);
        stone.rotation.set((prng() - 0.5) * 0.08, prng() * Math.PI, (prng() - 0.5) * 0.08);
        stone.castShadow = true; stone.receiveShadow = true;
        cg.add(stone);
        curY += h * 0.88;
      }
      group.add(cg);
    });

    return group;
  }

  /* --------------------------------------------------------------------------
   * 6. MASTER PROPS BUILDER + WARM DIYA FLICKER LOOP
   * -------------------------------------------------------------------------- */
  function build(THREE, texKit, anchors) {
    var root = new THREE.Group();
    root.name = 'Gufa_Sanctum_And_Props';
    var geos = [];
    var localMats = [];
    var mats = texKit.mats;
    var utils = texKit.utils;

    var animState = {
      flames: [],
      lights: []
    };

    root.add(buildJanmVediAndCliffRunway(THREE, mats, utils, anchors, geos));
    root.add(buildPranavaAlcove(THREE, mats, utils, anchors, geos, localMats, animState));
    root.add(buildFruitBasketAndKamandalu(THREE, mats, anchors, geos, localMats));
    root.add(buildCavernDiyaPillars(THREE, mats, anchors, geos, localMats, animState));
    root.add(buildBrandSteleAndCliffCairns(THREE, mats, utils, anchors, geos));

    function update(timeSec, breezeStrength) {
      var t = timeSec || 0;
      var w = breezeStrength !== undefined ? breezeStrength : 0.22;

      for (var f = 0; f < animState.flames.length; f++) {
        var fl = animState.flames[f];
        var flick = Math.sin(t * 7.8 + fl.phase) * 0.16 + Math.cos(t * 13.5 + fl.phase) * 0.08;
        fl.mesh.rotation.z = flick * (0.35 + w * 0.55);
        fl.mesh.scale.set(1.0 - flick * 0.10, 1.0 + flick * 0.22, 1.0);
      }

      for (var l = 0; l < animState.lights.length; l++) {
        var lt = animState.lights[l];
        lt.light.intensity = lt.base + Math.sin(t * 6.8 + lt.phase) * 0.18 + Math.cos(t * 11.2 + lt.phase) * 0.08;
      }
    }

    function dispose() {
      for (var i = 0; i < geos.length; i++) {
        if (geos[i] && typeof geos[i].dispose === 'function') geos[i].dispose();
      }
      for (var j = 0; j < localMats.length; j++) {
        if (localMats[j] && typeof localMats[j].dispose === 'function') localMats[j].dispose();
      }
      geos.length = 0;
      localMats.length = 0;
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
    version: '2.0.0',
    build: build
  };

  STUDIO._GufaProps = api;

  if (typeof STUDIO.registerModule === 'function') {
    STUDIO.registerModule('world_05c_gufa_sanctum_props', api);
  } else if (STUDIO.events && typeof STUDIO.events.emit === 'function') {
    STUDIO.events.emit('module:registered', { id: 'world_05c_gufa_sanctum_props', module: api });
  }
})(window);