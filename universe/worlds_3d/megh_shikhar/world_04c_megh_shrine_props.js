/* ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO
 * WORLD #4: MEGH-SHIKHAR PARVAT — SHANT HIMALAYAN MONSOON-CLOUD PEAK
 * FILE 3 OF 5: world_04c_megh_shrine_props.js (v2.0 — Ancient Pahadi Stone)
 * ----------------------------------------------------------------------------
 * Path: universe/worlds_3d/megh_shikhar/world_04c_megh_shrine_props.js
 * Namespace: STUDIO._MeghProps
 *
 * EXTREME ARCHITECTURAL & PHYSICS UPGRADES OVER v1.0:
 *   • Integrated Mountain Stage Rim: Irregular stepped slate apron stones
 *     around r=6.75m eliminate the flat "helipad" edge!
 *   • Fixed Cairn Stones: basaltAshlarMat (ZERO pitch-black missing-color bug!)
 *   • Crisp Pahadi Slate Shrine Roof: basaltAshlarMat + Box-Projected UVs on
 *     stepped pyramidal eaves (ZERO smeared UV frieze stretching!)
 *   • Real Gravity-Draped Silk Vayu-Pataka Pennants (patakaBannerMat + dynamic
 *     gravity droop -64° in calm -> -11° horizontal billow in Vayudev gale!)
 *   • Thick Stepped Stone Cornice & Finial Cap on the Shilalekh Brand Stele
 * ============================================================================ */
(function (global) {
  'use strict';

  var STUDIO = global.UNTOLD_STUDIO;
  if (!STUDIO) {
    throw new Error('[world_04c_megh_shrine_props] UNTOLD_STUDIO core not loaded!');
  }
  var M = STUDIO.MathKit;

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function clamp01(v) {
    return v < 0 ? 0 : (v > 1 ? 1 : v);
  }

  /* --------------------------------------------------------------------------
   * 1. INTEGRATED y = 0.000m SUMMIT SANCTUARY STAGE & STAGGERED SLATE APRON
   * -------------------------------------------------------------------------- */
  function buildSummitStageAndKerb(THREE, mats, anchors, geos) {
    var group = new THREE.Group();
    group.name = 'Megh_Shikhar_Summit_Stage';

    var rStage = anchors.stageRadius || 6.75;

    // Main circular weathered dark charcoal-slate sanctuary floor flush at y = 0.000m!
    var stageGeo = new THREE.CylinderGeometry(rStage, rStage + 0.28, 0.34, 64, 1);
    geos.push(stageGeo);
    var stageMesh = new THREE.Mesh(stageGeo, mats.stageMandalaMat);
    stageMesh.position.set(0, -0.17, 0); // Top face exact y = 0.000m!
    stageMesh.rotation.y = Math.PI * 0.5;
    stageMesh.receiveShadow = true;
    stageMesh.castShadow = true;
    group.add(stageMesh);

    // Subtle recessed carved outer slate collar (replaces shiny modern yellow ring!)
    var collarGeo = new THREE.RingGeometry(rStage - 0.14, rStage + 0.02, 64);
    collarGeo.rotateX(-Math.PI * 0.5);
    geos.push(collarGeo);
    var collarMesh = new THREE.Mesh(collarGeo, mats.basaltAshlarMat);
    collarMesh.position.set(0, 0.002, 0);
    collarMesh.receiveShadow = true;
    group.add(collarMesh);

    // Irregular stepped weathered slate threshold aprons breaking up the circle edge!
    var apronGeo = new THREE.BoxGeometry(1.55, 0.30, 0.92);
    geos.push(apronGeo);
    var prngApron = M.mulberry32(8123);
    var apronCount = 26;

    for (var a = 0; a < apronCount; a++) {
      var angA = (a / apronCount) * Math.PI * 2 + (prngApron() - 0.5) * 0.06;
      var radA = rStage + 0.36 + (prngApron() - 0.5) * 0.28;
      var ax = Math.cos(angA) * radA;
      var az = Math.sin(angA) * radA;

      var apron = new THREE.Mesh(apronGeo, mats.basaltAshlarMat);
      apron.position.set(ax, -0.18 - prngApron() * 0.08, az);
      apron.rotation.y = -angA + Math.PI * 0.5 + (prngApron() - 0.5) * 0.14;
      apron.scale.set(0.85 + prngApron() * 0.42, 1.0, 0.85 + prngApron() * 0.45);
      apron.castShadow = true;
      apron.receiveShadow = true;
      group.add(apron);
    }

    // Low weathered hand-hewn kerb stones along perimeter (open at steps & center overlook!)
    var kerbGeo = new THREE.BoxGeometry(1.16, 0.20, 0.42);
    geos.push(kerbGeo);

    var kerbCount = 28;
    for (var i = 0; i < kerbCount; i++) {
      var ang = (i / kerbCount) * Math.PI * 2;
      var kx = Math.cos(ang) * (rStage + 0.14);
      var kz = Math.sin(ang) * (rStage + 0.14);

      if (kx < -3.6 && kz > 2.2) continue; // Western ascent opening
      if (kz < -5.2 && Math.abs(kx) < 4.4) continue; // Open central valley vista

      var kerb = new THREE.Mesh(kerbGeo, mats.basaltAshlarMat);
      var yJitter = ((i % 3) - 1) * 0.016;
      kerb.position.set(kx, -0.05 + yJitter, kz);
      kerb.rotation.y = -ang + Math.PI * 0.5;
      kerb.castShadow = true;
      kerb.receiveShadow = true;
      group.add(kerb);
    }

    return group;
  }

  /* --------------------------------------------------------------------------
   * 2. WINDING HAND-HEWN MOUNTAIN ASCENT STONE STEPS (Western Saddle)
   * -------------------------------------------------------------------------- */
  function buildAscentStairway(THREE, mats, anchors, geos) {
    var group = new THREE.Group();
    group.name = 'Megh_Shikhar_Ascent_Stairs';

    var st = anchors.ascentSteps;
    var count = st.count || 8;
    var slabGeo = new THREE.BoxGeometry(2.08, 0.56, 0.94);
    geos.push(slabGeo);

    var prng = M.mulberry32(8411);
    var dirX = st.end.x - st.start.x;
    var dirZ = st.end.z - st.start.z;
    var baseYaw = Math.atan2(dirX, dirZ);

    for (var i = 0; i <= count; i++) {
      var t = i / count;
      var curveOffset = Math.sin(t * Math.PI) * 0.65;
      var px = lerp(st.start.x, st.end.x, t) - Math.cos(baseYaw) * curveOffset;
      var pz = lerp(st.start.z, st.end.z, t) + Math.sin(baseYaw) * curveOffset;
      var topY = lerp(st.start.y, st.end.y, t);

      var step = new THREE.Mesh(slabGeo, mats.basaltAshlarMat);
      step.position.set(px, topY - 0.28, pz);
      step.rotation.y = baseYaw + (prng() - 0.5) * 0.14;
      step.scale.set(1.0 + (prng() - 0.5) * 0.12, 1.0, 1.0 + (prng() - 0.5) * 0.10);
      step.castShadow = true;
      step.receiveShadow = true;
      group.add(step);
    }

    return group;
  }

  /* --------------------------------------------------------------------------
   * 3. SECLUDED VAYU-VEDI SHRINE + CRISP PAHADI ROOF + DRAPED SILK PATAKAS
   * -------------------------------------------------------------------------- */
  function buildVayuVediShrine(THREE, mats, utils, anchors, geos, localMats, animState) {
    var v = anchors.vayuVedi;
    var shrine = new THREE.Group();
    shrine.name = 'Megh_Shikhar_Vayu_Vedi_Shrine';
    shrine.position.set(v.x, v.y, v.z);
    shrine.rotation.y = v.rotY;

    // --- A. Deep Mountain Foundation Plinth + Carved Temple Frieze Base ---
    var deepBaseGeo = new THREE.BoxGeometry(3.45, 1.85, 3.45);
    var friezeBaseGeo = new THREE.BoxGeometry(3.08, 0.36, 3.08);
    var floorSlabGeo = new THREE.BoxGeometry(2.90, 0.12, 2.90);
    geos.push(deepBaseGeo, friezeBaseGeo, floorSlabGeo);

    var deepBase = new THREE.Mesh(deepBaseGeo, mats.basaltAshlarMat);
    deepBase.position.set(0, -0.82, 0);
    deepBase.castShadow = true; deepBase.receiveShadow = true;
    shrine.add(deepBase);

    var friezeBase = new THREE.Mesh(friezeBaseGeo, mats.carvedBasaltFriezeMat);
    friezeBase.position.set(0, 0.22, 0);
    friezeBase.castShadow = true; friezeBase.receiveShadow = true;
    shrine.add(friezeBase);

    var floorSlab = new THREE.Mesh(floorSlabGeo, mats.basaltAshlarMat);
    floorSlab.position.set(0, 0.44, 0);
    floorSlab.castShadow = true; floorSlab.receiveShadow = true;
    shrine.add(floorSlab);

    var miniStepGeo = new THREE.BoxGeometry(1.48, 0.20, 0.48);
    geos.push(miniStepGeo);
    var ms1 = new THREE.Mesh(miniStepGeo, mats.basaltAshlarMat);
    ms1.position.set(0, 0.14, 1.74);
    ms1.castShadow = true; ms1.receiveShadow = true;
    shrine.add(ms1);
    var ms2 = new THREE.Mesh(miniStepGeo, mats.basaltAshlarMat);
    ms2.position.set(0, 0.30, 1.54);
    ms2.castShadow = true; ms2.receiveShadow = true;
    shrine.add(ms2);

    // --- B. Four Carved Himalayan Basalt Pillars & Corbel Capitals ---
    var pBaseGeo = new THREE.BoxGeometry(0.44, 0.24, 0.44);
    var pShaftGeo = new THREE.CylinderGeometry(0.145, 0.175, 2.25, 8);
    var pCapGeo = new THREE.BoxGeometry(0.48, 0.22, 0.48);
    var corbelGeo = new THREE.BoxGeometry(0.68, 0.14, 0.24);
    geos.push(pBaseGeo, pShaftGeo, pCapGeo, corbelGeo);

    var corners = [
      { x: -1.04, z: -1.04 },
      { x:  1.04, z: -1.04 },
      { x: -1.04, z:  1.04 },
      { x:  1.04, z:  1.04 }
    ];
    corners.forEach(function (c) {
      var pb = new THREE.Mesh(pBaseGeo, mats.basaltAshlarMat);
      pb.position.set(c.x, 0.62, c.z);
      pb.castShadow = true; pb.receiveShadow = true;
      shrine.add(pb);

      var ps = new THREE.Mesh(pShaftGeo, mats.carvedBasaltFriezeMat);
      ps.position.set(c.x, 1.84, c.z);
      ps.castShadow = true; ps.receiveShadow = true;
      shrine.add(ps);

      var pc = new THREE.Mesh(pCapGeo, mats.basaltAshlarMat);
      pc.position.set(c.x, 3.06, c.z);
      pc.castShadow = true; pc.receiveShadow = true;
      shrine.add(pc);

      var cr = new THREE.Mesh(corbelGeo, mats.carvedBasaltFriezeMat);
      cr.position.set(c.x, 3.16, c.z);
      cr.castShadow = true;
      shrine.add(cr);
    });

    // --- C. Crisp Pahadi Slate Tiered Shikhara Roof (Box-Projected UVs -> ZERO Smear!) ---
    var beamGeo = new THREE.BoxGeometry(2.74, 0.28, 2.74);

    function makeTiledRoofTier(rTop, rBot, h) {
      var g = new THREE.CylinderGeometry(rTop, rBot, h, 4, 1);
      g.rotateY(Math.PI * 0.25);
      utils.recomputeBoxProjectedUVs(THREE, g, 0.72);
      geos.push(g);
      return g;
    }

    var eaveLowerGeo = makeTiledRoofTier(1.76, 2.34, 0.34);
    var tierMidGeo = makeTiledRoofTier(1.14, 1.72, 0.42);
    var tierTopGeo = makeTiledRoofTier(0.46, 1.02, 0.40);
    var amalakaGeo = new THREE.CylinderGeometry(0.44, 0.44, 0.16, 16);
    geos.push(beamGeo, amalakaGeo);

    var beam = new THREE.Mesh(beamGeo, mats.carvedBasaltFriezeMat);
    beam.position.set(0, 3.30, 0);
    beam.castShadow = true; beam.receiveShadow = true;
    shrine.add(beam);

    var eave1 = new THREE.Mesh(eaveLowerGeo, mats.basaltAshlarMat);
    eave1.position.set(0, 3.60, 0);
    eave1.castShadow = true; eave1.receiveShadow = true;
    shrine.add(eave1);

    var tier2 = new THREE.Mesh(tierMidGeo, mats.basaltAshlarMat);
    tier2.position.set(0, 3.94, 0);
    tier2.castShadow = true; tier2.receiveShadow = true;
    shrine.add(tier2);

    var tier3 = new THREE.Mesh(tierTopGeo, mats.basaltAshlarMat);
    tier3.position.set(0, 4.30, 0);
    tier3.castShadow = true; tier3.receiveShadow = true;
    shrine.add(tier3);

    var amalaka = new THREE.Mesh(amalakaGeo, mats.carvedBasaltFriezeMat);
    amalaka.position.set(0, 4.56, 0);
    amalaka.castShadow = true;
    shrine.add(amalaka);

    // Antique Bronze Kalasha & Slender Flagpole Mast (Vayu-Dhvaja)
    var kalashBaseGeo = new THREE.SphereGeometry(0.20, 16, 12);
    var kalashSpireGeo = new THREE.ConeGeometry(0.08, 0.46, 12);
    var mastGeo = new THREE.CylinderGeometry(0.018, 0.025, 0.65, 8);
    geos.push(kalashBaseGeo, kalashSpireGeo, mastGeo);

    var kalashBase = new THREE.Mesh(kalashBaseGeo, mats.weatheredBronzeMat);
    kalashBase.position.set(0, 4.78, 0);
    kalashBase.castShadow = true;
    shrine.add(kalashBase);

    var kalashSpire = new THREE.Mesh(kalashSpireGeo, mats.weatheredBronzeMat);
    kalashSpire.position.set(0, 5.08, 0);
    kalashSpire.castShadow = true;
    shrine.add(kalashSpire);

    var mast = new THREE.Mesh(mastGeo, mats.weatheredBronzeMat);
    mast.position.set(0, 5.34, 0);
    shrine.add(mast);

    // --- D. Inner Sacred Altar Pedestal & Flickering Brass Deepa Bowl ---
    var altarGeo = new THREE.CylinderGeometry(0.46, 0.56, 0.78, 12);
    var bowlGeo = new THREE.CylinderGeometry(0.22, 0.12, 0.14, 16);
    var flameGeo = new THREE.ConeGeometry(0.065, 0.22, 10);
    geos.push(altarGeo, bowlGeo, flameGeo);

    var altar = new THREE.Mesh(altarGeo, mats.carvedBasaltFriezeMat);
    altar.position.set(0, 0.88, -0.10);
    altar.castShadow = true; altar.receiveShadow = true;
    shrine.add(altar);

    var bowl = new THREE.Mesh(bowlGeo, mats.weatheredBronzeMat);
    bowl.position.set(0, 1.32, -0.10);
    bowl.castShadow = true;
    shrine.add(bowl);

    var flameMat = new THREE.MeshStandardMaterial({
      color: 0xffb347,
      emissive: 0xff8c1a,
      emissiveIntensity: 2.2,
      roughness: 0.3,
      metalness: 0.0
    });
    localMats.push(flameMat);

    var mainFlame = new THREE.Mesh(flameGeo, flameMat);
    mainFlame.position.set(0, 1.48, -0.10);
    shrine.add(mainFlame);
    animState.flames.push({ mesh: mainFlame, baseY: 1.48, phase: 0.4 });

    var shrineLight = new THREE.PointLight(0xffaa55, 1.85, 8.5, 1.8);
    shrineLight.position.set(0, 1.72, 0.08);
    shrine.add(shrineLight);
    animState.shrineLight = shrineLight;

    // --- E. Physically Wind-Swaying Sacred Bronze Wind-Bell (Pawan-Ghanta) ---
    var bellPivot = new THREE.Group();
    bellPivot.position.set(0, 3.16, 0.72);
    shrine.add(bellPivot);

    var chainGeo = new THREE.CylinderGeometry(0.022, 0.022, 0.44, 8);
    var bellCapGeo = new THREE.SphereGeometry(0.14, 14, 10);
    var bellBodyGeo = new THREE.CylinderGeometry(0.12, 0.22, 0.28, 16, 1, false);
    var clapperGeo = new THREE.SphereGeometry(0.045, 10, 8);
    geos.push(chainGeo, bellCapGeo, bellBodyGeo, clapperGeo);

    var chain = new THREE.Mesh(chainGeo, mats.weatheredBronzeMat);
    chain.position.set(0, -0.22, 0);
    bellPivot.add(chain);

    var bellCap = new THREE.Mesh(bellCapGeo, mats.weatheredBronzeMat);
    bellCap.position.set(0, -0.44, 0);
    bellCap.castShadow = true;
    bellPivot.add(bellCap);

    var bellBody = new THREE.Mesh(bellBodyGeo, mats.weatheredBronzeMat);
    bellBody.position.set(0, -0.58, 0);
    bellBody.castShadow = true;
    bellPivot.add(bellBody);

    var clapper = new THREE.Mesh(clapperGeo, mats.weatheredBronzeMat);
    clapper.position.set(0, -0.74, 0);
    bellPivot.add(clapper);

    animState.bellPivot = bellPivot;

    // --- F. REAL GRAVITY-DRAPED SILK VAYU-PATAKA PRAYER PENNANTS ---
    // (Uses tapered woven silk patakaBannerMat -> NO stiff red planks!)
    var ribbonConfigs = [
      { x: 1.06,  y: 2.98, z: 1.06, len: 1.24, w: 0.24, phase: 0.0, yaw: 0.22 },
      { x: -1.06, y: 2.98, z: 1.06, len: 1.15, w: 0.22, phase: 1.8, yaw: -0.18 },
      { x: 0.0,   y: 5.62, z: 0.0,  len: 1.38, w: 0.26, phase: 3.2, yaw: 0.06 }
    ];

    ribbonConfigs.forEach(function (rc) {
      var pivot = new THREE.Group();
      pivot.position.set(rc.x, rc.y, rc.z);
      pivot.rotation.y = rc.yaw;
      shrine.add(pivot);

      var rGeo = new THREE.PlaneGeometry(rc.len, rc.w, 16, 3);
      rGeo.translate(rc.len * 0.5, 0, 0);
      geos.push(rGeo);

      var basePos = new Float32Array(rGeo.attributes.position.array);
      var rMesh = new THREE.Mesh(rGeo, mats.patakaBannerMat);
      rMesh.castShadow = true;
      pivot.add(rMesh);

      animState.ribbons.push({
        pivot: pivot,
        mesh: rMesh,
        geo: rGeo,
        basePos: basePos,
        len: rc.len,
        phase: rc.phase
      });
    });

    return shrine;
  }

  /* --------------------------------------------------------------------------
   * 4. SHILALEKH BOUNDARY MONUMENT ('THE UNTOLD VERSE', THICK PAHADI CAP!)
   * -------------------------------------------------------------------------- */
  function buildBoundaryBrandStele(THREE, mats, utils, anchors, geos) {
    var b = anchors.brandStele;
    var stele = new THREE.Group();
    stele.name = 'Megh_Shikhar_Brand_Shilalekh';
    stele.position.set(b.x, b.y, b.z);
    stele.rotation.y = b.rotY;

    var footGeo = new THREE.BoxGeometry(3.40, 1.85, 1.22);
    var plinthGeo = new THREE.BoxGeometry(3.08, 0.34, 0.94);
    var frameGeo = new THREE.BoxGeometry(2.86, 1.02, 0.54);
    var sidePostGeo = new THREE.BoxGeometry(0.24, 1.24, 0.64);
    var corniceGeo = new THREE.BoxGeometry(3.22, 0.16, 0.84);
    var roofCapGeo = new THREE.CylinderGeometry(0.45, 1.48, 0.42, 4, 1);
    roofCapGeo.rotateY(Math.PI * 0.25);
    roofCapGeo.scale(1.68, 1.0, 0.48);
    utils.recomputeBoxProjectedUVs(THREE, roofCapGeo, 0.68);

    var crestBaseGeo = new THREE.CylinderGeometry(0.24, 0.30, 0.10, 12);
    var crestKnobGeo = new THREE.SphereGeometry(0.12, 12, 10);
    var plaqueGeo = new THREE.PlaneGeometry(2.58, 0.64);

    geos.push(footGeo, plinthGeo, frameGeo, sidePostGeo, corniceGeo, roofCapGeo, crestBaseGeo, crestKnobGeo, plaqueGeo);

    var foot = new THREE.Mesh(footGeo, mats.basaltAshlarMat);
    foot.position.set(0, -0.78, 0);
    foot.castShadow = true; foot.receiveShadow = true;
    stele.add(foot);

    var plinth = new THREE.Mesh(plinthGeo, mats.carvedBasaltFriezeMat);
    plinth.position.set(0, 0.30, 0);
    plinth.castShadow = true; plinth.receiveShadow = true;
    stele.add(plinth);

    var frame = new THREE.Mesh(frameGeo, mats.basaltAshlarMat);
    frame.position.set(0, 0.98, 0);
    frame.castShadow = true; frame.receiveShadow = true;
    stele.add(frame);

    [-1.44, 1.44].forEach(function (px) {
      var post = new THREE.Mesh(sidePostGeo, mats.carvedBasaltFriezeMat);
      post.position.set(px, 1.04, 0);
      post.castShadow = true; post.receiveShadow = true;
      stele.add(post);
    });

    var cornice = new THREE.Mesh(corniceGeo, mats.carvedBasaltFriezeMat);
    cornice.position.set(0, 1.56, 0);
    cornice.castShadow = true; cornice.receiveShadow = true;
    stele.add(cornice);

    var cap = new THREE.Mesh(roofCapGeo, mats.basaltAshlarMat);
    cap.position.set(0, 1.84, 0);
    cap.castShadow = true; cap.receiveShadow = true;
    stele.add(cap);

    var cBase = new THREE.Mesh(crestBaseGeo, mats.carvedBasaltFriezeMat);
    cBase.position.set(0, 2.08, 0);
    stele.add(cBase);

    var cKnob = new THREE.Mesh(crestKnobGeo, mats.weatheredBronzeMat);
    cKnob.position.set(0, 2.22, 0);
    cKnob.castShadow = true;
    stele.add(cKnob);

    var frontPlaque = new THREE.Mesh(plaqueGeo, mats.steleBrandMat);
    frontPlaque.position.set(0, 0.98, 0.276);
    frontPlaque.receiveShadow = true;
    stele.add(frontPlaque);

    var backPlaque = new THREE.Mesh(plaqueGeo, mats.steleBrandMat);
    backPlaque.position.set(0, 0.98, -0.276);
    backPlaque.rotation.y = Math.PI;
    backPlaque.receiveShadow = true;
    stele.add(backPlaque);

    return stele;
  }

  /* --------------------------------------------------------------------------
   * 5. HIMALAYAN BALANCED MANI STONE CAIRNS (FIXED!) & TRAIL DEEPA POSTS
   * -------------------------------------------------------------------------- */
  function buildCairnsAndDeepaPosts(THREE, mats, geos, localMats, animState) {
    var group = new THREE.Group();
    group.name = 'Megh_Shikhar_Cairns_And_Deepas';

    var cairnSpots = [
      { x: -7.6, y: 0.22, z: 3.3,  scale: 1.05, seed: 9101 },
      { x: 7.8,  y: 0.24, z: 3.1,  scale: 1.12, seed: 9119 },
      { x: 8.0,  y: 0.26, z: -2.2, scale: 1.00, seed: 9137 },
      { x: -4.4, y: 0.04, z: -7.2, scale: 0.88, seed: 9157 }
    ];

    var flatStoneGeo = new THREE.CylinderGeometry(0.40, 0.46, 0.16, 10);
    geos.push(flatStoneGeo);

    cairnSpots.forEach(function (cs) {
      var prng = M.mulberry32(cs.seed);
      var cg = new THREE.Group();
      cg.position.set(cs.x, cs.y, cs.z);

      var curY = 0;
      var layers = 6;
      for (var l = 0; l < layers; l++) {
        var taper = (1.0 - l * 0.13) * cs.scale;
        var h = 0.14 * taper;
        // Uses mats.basaltAshlarMat (NO missing vertexColors -> ZERO pitch-black stones!)
        var stone = new THREE.Mesh(flatStoneGeo, mats.basaltAshlarMat);
        stone.scale.set(taper * (0.95 + prng() * 0.18), taper * 0.9, taper * (0.90 + prng() * 0.22));
        stone.position.set((prng() - 0.5) * 0.04, curY + h * 0.5, (prng() - 0.5) * 0.04);
        stone.rotation.set((prng() - 0.5) * 0.08, prng() * Math.PI, (prng() - 0.5) * 0.08);
        stone.castShadow = true;
        stone.receiveShadow = true;
        cg.add(stone);
        curY += h * 0.88;
      }
      group.add(cg);
    });

    var postShaftGeo = new THREE.BoxGeometry(0.34, 0.72, 0.34);
    var postCapGeo = new THREE.BoxGeometry(0.44, 0.12, 0.44);
    var lampBowlGeo = new THREE.CylinderGeometry(0.14, 0.08, 0.10, 12);
    var wickFlameGeo = new THREE.ConeGeometry(0.045, 0.15, 8);
    geos.push(postShaftGeo, postCapGeo, lampBowlGeo, wickFlameGeo);

    var wickMat = new THREE.MeshStandardMaterial({
      color: 0xffba56,
      emissive: 0xff9424,
      emissiveIntensity: 1.9,
      roughness: 0.3,
      metalness: 0.0
    });
    localMats.push(wickMat);

    var deepaPosts = [
      { x: -6.35, y: 0.00, z: 3.15 },
      { x: -5.45, y: 0.00, z: 4.55 },
      { x: 6.35,  y: 0.00, z: 2.95 },
      { x: 6.25,  y: 0.00, z: -3.20 },
      { x: -4.25, y: 0.00, z: -5.65 },
      { x: 4.35,  y: 0.00, z: -5.45 }
    ];

    deepaPosts.forEach(function (dp, idx) {
      var pg = new THREE.Group();
      pg.position.set(dp.x, dp.y, dp.z);

      var shaft = new THREE.Mesh(postShaftGeo, mats.basaltAshlarMat);
      shaft.position.set(0, 0.24, 0);
      shaft.castShadow = true; shaft.receiveShadow = true;
      pg.add(shaft);

      var cap = new THREE.Mesh(postCapGeo, mats.carvedBasaltFriezeMat);
      cap.position.set(0, 0.64, 0);
      cap.castShadow = true; cap.receiveShadow = true;
      pg.add(cap);

      var bowl = new THREE.Mesh(lampBowlGeo, mats.weatheredBronzeMat);
      bowl.position.set(0, 0.74, 0);
      bowl.castShadow = true;
      pg.add(bowl);

      var flame = new THREE.Mesh(wickFlameGeo, wickMat);
      flame.position.set(0, 0.85, 0);
      pg.add(flame);

      animState.flames.push({ mesh: flame, baseY: 0.85, phase: 1.2 + idx * 1.1 });
      group.add(pg);
    });

    return group;
  }

  /* --------------------------------------------------------------------------
   * 6. MASTER PROPS BUILDER + REAL SILK & PENDULUM PHYSICS LOOP
   * -------------------------------------------------------------------------- */
  function build(THREE, texKit, anchors) {
    var root = new THREE.Group();
    root.name = 'Megh_Shikhar_Shrine_And_Props';
    var geos = [];
    var localMats = [];
    var mats = texKit.mats;
    var utils = texKit.utils;

    var animState = {
      bellPivot: null,
      shrineLight: null,
      ribbons: [],
      flames: []
    };

    root.add(buildSummitStageAndKerb(THREE, mats, anchors, geos));
    root.add(buildAscentStairway(THREE, mats, anchors, geos));
    root.add(buildVayuVediShrine(THREE, mats, utils, anchors, geos, localMats, animState));
    root.add(buildBoundaryBrandStele(THREE, mats, utils, anchors, geos));
    root.add(buildCairnsAndDeepaPosts(THREE, mats, geos, localMats, animState));

    function update(timeSec, windIntensity) {
      var w = windIntensity !== undefined ? windIntensity : 0.28;
      var t = timeSec || 0;

      // 1. Pawan-Ghanta Wind-Bell natural pendulum oscillation
      if (animState.bellPivot) {
        var bellAmp = 0.032 + w * 0.19;
        var bellFreq = 1.7 + w * 1.4;
        animState.bellPivot.rotation.z = Math.sin(t * bellFreq) * bellAmp + Math.sin(t * 4.3) * bellAmp * 0.22;
        animState.bellPivot.rotation.x = Math.cos(t * bellFreq * 0.78) * bellAmp * 0.55;
      }

      // 2. Real Gravity-Draped Silk Vayu-Pataka Prayer Pennants (NO stiff horizontal planks!)
      // Calm breeze (w=0.28) -> hangs naturally downward ~-50°; Gale (w=1.0) -> streams out ~-11°!
      var wClamp = clamp01(w);
      var droopAngle = -1.16 + wClamp * 0.96;
      var waveSpeed = 3.2 + w * 9.0;
      var waveAmp = 0.04 + w * 0.16;

      for (var r = 0; r < animState.ribbons.length; r++) {
        var rb = animState.ribbons[r];
        rb.pivot.rotation.z = droopAngle + Math.sin(t * (1.8 + w * 2.4) + rb.phase) * (0.04 + w * 0.09);

        var pos = rb.geo.attributes.position;
        var base = rb.basePos;
        for (var vi = 0; vi < pos.count; vi++) {
          var bx = base[vi * 3];
          var by = base[vi * 3 + 1];
          var u = Math.max(0, bx / rb.len);
          var env = u * Math.sqrt(u);
          // Graceful S-curve cloth undulation + gentle gravity sag along length
          var sag = -Math.sin(u * Math.PI * 0.75) * 0.12 * (1.0 - wClamp * 0.75);
          var dz = Math.sin(t * waveSpeed - u * 7.2 + rb.phase) * waveAmp * env;
          var dy = Math.cos(t * (waveSpeed * 0.72) - u * 5.2 + rb.phase) * (waveAmp * 0.42) * env;
          pos.setXYZ(vi, bx, by + dy + sag, dz);
        }
        pos.needsUpdate = true;
        rb.geo.computeVertexNormals();
      }

      // 3. Wind-kissed Sacred Deepa Flame Flicker
      for (var f = 0; f < animState.flames.length; f++) {
        var fl = animState.flames[f];
        var flick = Math.sin(t * (7.2 + w * 6.0) + fl.phase) * 0.18 + Math.cos(t * 13.0 + fl.phase) * 0.08;
        fl.mesh.rotation.z = (-0.08 - w * 0.28) + flick * (0.45 + w * 0.8);
        fl.mesh.scale.set(1.0 - flick * 0.12, 1.0 + flick * 0.24, 1.0);
      }

      if (animState.shrineLight) {
        animState.shrineLight.intensity = 1.80 + Math.sin(t * 6.4) * 0.16;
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

  STUDIO._MeghProps = api;

  if (typeof STUDIO.registerModule === 'function') {
    STUDIO.registerModule('world_04c_megh_shrine_props', api);
  } else if (STUDIO.events && typeof STUDIO.events.emit === 'function') {
    STUDIO.events.emit('module:registered', { id: 'world_04c_megh_shrine_props', module: api });
  }
})(window);