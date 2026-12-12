/**
 * ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO (v6.5 Cinema Pro)
 * SWARGLOK MODULE 5 OF 5 (MASTER): universe/worlds_3d/swarglok/world_swarglok.js
 * (v5.2 — FINAL LOCK: EXACT CHHATRI BEAM ALIGNMENT + LIVE BLOOM SLIDER SYNC)
 * ----------------------------------------------------------------------------
 * Audit Fixes over v5.1:
 *  - Syncs `sampleColonnadeBeamPos` Z-interpolation to `M.lerp(-1.6, -22.2, u)`
 *    matching `world_01b` (v5.2) -> All 4 Colonnade Rooftop Chhatri Kiosks sit
 *    100.00% dead-center on the curved entablature beam (0.0mm offset!).
 *  - Emits `engine:lightingChanged` after `applyCelestialDevlokLighting()` so
 *    `studio_lab.html` Live Bloom & Exposure sliders sync automatically on boot!
 * ============================================================================
 */
(function (global) {
  'use strict';

  var STUDIO = global.UNTOLD_STUDIO;
  if (!STUDIO || !STUDIO.MathKit) {
    throw new Error('UNTOLD_STUDIO: core/engine_3d.js must be loaded before world_swarglok.js');
  }
  var M = STUDIO.MathKit;

  // ==========================================================================
  // 1. ADRENO-OPTIMIZED `44x24` 3D CELESTIAL PEARL-LAVENDER-SAPPHIRE CLOUD FLOOR
  // ==========================================================================
  function createCelestial3DCloudOceanFloorGeo(THREE, innerRadius, outerRadius, seed) {
    var RINGS = 24;
    var SEGS = 44;
    var rIn = innerRadius || 9.0;
    var rOut = outerRadius || 92.0;
    var s = seed || 9085;

    var positions = [];
    var colors = [];
    var uvs = [];
    var indices = [];

    var colCrest = new THREE.Color(0xf7effa);
    var colMid = new THREE.Color(0x9ea8d4);
    var colValley = new THREE.Color(0x263b6b);
    var tmpCol = new THREE.Color();

    for (var ir = 0; ir <= RINGS; ir++) {
      var v = ir / RINGS;
      var rad = M.lerp(rIn, rOut, Math.pow(v, 1.18));

      for (var is = 0; is <= SEGS; is++) {
        var u = is / SEGS;
        var theta = u * M.TAU;
        var x = Math.cos(theta) * rad;
        var z = Math.sin(theta) * rad - 8.5;

        var domeA = Math.sin(x * 0.22 + s) * Math.cos(z * 0.20 - s);
        var domeB = Math.sin((x + z) * 0.38 + s * 1.7) * 0.65;
        var domeC = M.valueNoise1D(theta * 9.0 + v * 14.0, s + 33) * 0.52;
        var billow = Math.abs(domeA + domeB * 0.58) + domeC * 0.42;

        var outerSwell = M.smoothstep(0.22, 0.88, v) * 4.2;
        var y = -3.85 + billow * (1.15 + outerSwell) - (1.0 - v) * 0.40;

        positions.push(x, y, z);
        uvs.push(u * 8.0, v * 6.0);

        var hNorm = M.clamp((y + 4.1) / 4.4, 0, 1);
        if (hNorm > 0.55) {
          tmpCol.copy(colMid).lerp(colCrest, (hNorm - 0.55) / 0.45);
        } else {
          tmpCol.copy(colValley).lerp(colMid, hNorm / 0.55);
        }
        colors.push(tmpCol.r, tmpCol.g, tmpCol.b);
      }
    }

    var rowLen = SEGS + 1;
    for (var r = 0; r < RINGS; r++) {
      for (var c = 0; c < SEGS; c++) {
        var a = r * rowLen + c;
        var b = a + 1;
        var d = (r + 1) * rowLen + c;
        var e = d + 1;
        indices.push(a, b, e, a, e, d);
      }
    }

    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }

  // ==========================================================================
  // 2. INSTANCED 48-PETAL MOON-MARBLE CENTER STAGE & FLUSH ARRIVAL GHAT DOCK
  // ==========================================================================
  function buildMasterCenterMandalaStage(THREE, atelier, flameList) {
    var ArchKit = STUDIO._SwarglokArchKit;
    var mats = atelier.materials;
    var g = ArchKit.getArchGeometries(THREE);

    var stageGrp = new THREE.Group();
    stageGrp.name = 'Z1_CELESTIAL_MOON_MARBLE_CENTER_STAGE_V52';

    var mainFloor = new THREE.Mesh(
      new THREE.CylinderGeometry(5.46, 5.46, 0.34, 64),
      mats.mandalaStageMat
    );
    mainFloor.position.y = -0.17;
    mainFloor.receiveShadow = true;
    stageGrp.add(mainFloor);

    var upperGoldCornice = new THREE.Mesh(
      new THREE.TorusGeometry(5.52, 0.12, 12, 64),
      mats.royalGoldMat
    );
    upperGoldCornice.rotation.x = Math.PI * 0.5;
    upperGoldCornice.position.y = -0.12;
    stageGrp.add(upperGoldCornice);

    var marbleDrum = new THREE.Mesh(
      new THREE.CylinderGeometry(5.54, 5.34, 1.15, 64),
      mats.whiteMarbleMat
    );
    marbleDrum.position.y = -0.74;
    marbleDrum.receiveShadow = true;
    stageGrp.add(marbleDrum);

    var sapphireFriezeBand = new THREE.Mesh(
      new THREE.CylinderGeometry(5.59, 5.55, 0.34, 64, 1, true),
      mats.celestialSapphireMat
    );
    sapphireFriezeBand.position.y = -0.56;
    stageGrp.add(sapphireFriezeBand);

    var skirtInst = new THREE.InstancedMesh(g.petalGeo, mats.royalGoldMat, 48);
    var dummy = new THREE.Object3D();
    for (var lp = 0; lp < 48; lp++) {
      var aLp = (lp / 48) * M.TAU;
      dummy.position.set(Math.sin(aLp) * 5.42, -0.34, Math.cos(aLp) * 5.42);
      dummy.rotation.set(0.42, aLp, 0, 'YXZ');
      dummy.scale.set(2.3, 1.5, 2.1);
      dummy.updateMatrix();
      skirtInst.setMatrixAt(lp, dummy.matrix);
    }
    skirtInst.instanceMatrix.needsUpdate = true;
    stageGrp.add(skirtInst);

    var foundationCone = new THREE.Mesh(
      new THREE.CylinderGeometry(5.15, 3.60, 2.80, 36),
      mats.celestialSapphireMat
    );
    foundationCone.position.y = -2.45;
    stageGrp.add(foundationCone);

    var balArcs = [
      { start:  0.34, end:  1.26, count: 10 },
      { start:  1.86, end:  2.60, count: 8 },
      { start: -1.26, end: -0.34, count: 10 },
      { start: -2.60, end: -1.86, count: 8 }
    ];
    for (var ba = 0; ba < balArcs.length; ba++) {
      stageGrp.add(ArchKit.buildCurvedMarbleBalustradeArc(
        THREE, atelier, 5.28, balArcs[ba].start, balArcs[ba].end, 0.0, balArcs[ba].count
      ));
    }

    var urnPortals = [
      { ang:  0.30, light: true },
      { ang: -0.30, light: true },
      { ang:  1.30, light: false },
      { ang: -1.30, light: false },
      { ang:  1.82, light: false },
      { ang: -1.82, light: false },
      { ang:  2.64, light: true },
      { ang: -2.64, light: true }
    ];
    for (var ui = 0; ui < urnPortals.length; ui++) {
      var up = urnPortals[ui];
      var urn = ArchKit.buildGoldenLotusFireUrn(
        THREE, atelier, 0.90, flameList, 100 + ui * 31, up.light
      );
      urn.position.set(Math.sin(up.ang) * 5.28, 0.0, Math.cos(up.ang) * 5.28);
      stageGrp.add(urn);
    }

    stageGrp.add(ArchKit.buildMarbleStaircase(THREE, atelier, {
      width: 3.10,
      steps: 5,
      startY: 0.0,
      endY: -0.26,
      startZ: 5.22,
      endZ: 7.35
    }));

    if (typeof ArchKit.buildFloatingArrivalGhatDock === 'function') {
      var arrivalDock = ArchKit.buildFloatingArrivalGhatDock(THREE, atelier, flameList);
      arrivalDock.position.set(0, -0.26, 9.65);
      stageGrp.add(arrivalDock);

      [-3.25, 3.25].forEach(function (lx, idx) {
        var dockLamp = ArchKit.buildFloatingLotusLanternPost(THREE, atelier, flameList, 1210 + idx * 31);
        dockLamp.position.set(lx, -0.32, 8.85);
        stageGrp.add(dockLamp);
      });
    }

    return stageGrp;
  }

  // ==========================================================================
  // 3. EXACT-COORDINATE COLONNADE ROOFTOP CHHATRI KIOSKS (SYNCED TO `01b` v5.2!)
  // ==========================================================================
  function buildColonnadeSuperstructures(THREE, atelier) {
    var PalaceMod = STUDIO._SwarglokPalace;
    var pGeos = PalaceMod ? PalaceMod.getPalaceSculptedGeometries(THREE) : null;
    var superGrp = new THREE.Group();
    if (!pGeos) return superGrp;

    // Exact match to `world_01b` v5.2 `buildSweepingColonnadeWing`: `M.lerp(-1.6, -22.2, u)`!
    function sampleColonnadeBeamPos(sideS, u) {
      var x = sideS * (M.lerp(12.6, 9.4, u) + Math.sin(u * Math.PI) * 2.4);
      var z = M.lerp(-1.6, -22.2, u);
      var y = M.lerp(0.16, 2.45, Math.pow(u, 1.15)) + 5.06;
      return [x, y, z];
    }

    [-1, 1].forEach(function (sideS) {
      var p1 = sampleColonnadeBeamPos(sideS, 0.35);
      var kioskA = PalaceMod.buildFlutedChhatriDomeUnit(THREE, atelier, pGeos, 0.78, true);
      kioskA.position.set(p1[0], p1[1], p1[2]);
      superGrp.add(kioskA);

      var p2 = sampleColonnadeBeamPos(sideS, 0.72);
      var kioskB = PalaceMod.buildFlutedChhatriDomeUnit(THREE, atelier, pGeos, 0.74, true);
      kioskB.position.set(p2[0], p2[1], p2[2]);
      superGrp.add(kioskB);
    });

    return superGrp;
  }

  // ==========================================================================
  // 4. VOLUMETRIC STARLIGHT GOD-RAYS & 280 MULTI-HUE CELESTIAL PRANA SPARKLES
  // ==========================================================================
  function buildCrepuscularGodRayVault(THREE, atelier) {
    var mats = atelier.materials;
    var vault = new THREE.Group();

    var rayConfigs = [
      { x: -13.5, y: 16.5, z: -28.0, w: 5.2, h: 32.0, rotZ: -0.46, rotY:  0.14 },
      { x:  -8.5, y: 17.2, z: -30.0, w: 6.0, h: 34.0, rotZ: -0.44, rotY:  0.08 },
      { x:  -3.2, y: 17.8, z: -31.5, w: 6.4, h: 35.0, rotZ: -0.42, rotY:  0.04 },
      { x:   2.4, y: 17.4, z: -32.0, w: 5.6, h: 34.0, rotZ: -0.40, rotY:  0.00 },
      { x:   7.8, y: 16.6, z: -30.5, w: 4.8, h: 31.0, rotZ: -0.38, rotY: -0.08 },
      { x:  -9.5, y: 13.5, z: -18.5, w: 4.2, h: 25.0, rotZ: -0.45, rotY:  0.16 },
      { x:  -4.2, y: 14.0, z: -19.5, w: 4.4, h: 26.0, rotZ: -0.43, rotY:  0.06 },
      { x:   2.2, y: 13.8, z: -19.0, w: 4.2, h: 26.0, rotZ: -0.41, rotY: -0.04 }
    ];

    for (var i = 0; i < rayConfigs.length; i++) {
      var rc = rayConfigs[i];
      var rMesh = new THREE.Mesh(new THREE.PlaneGeometry(rc.w, rc.h), mats.godRayMat);
      rMesh.position.set(rc.x, rc.y, rc.z);
      rMesh.rotation.set(0, rc.rotY, rc.rotZ);
      vault.add(rMesh);
    }

    var moteRng = M.mulberry32(77129);
    var MOTE_N = 280;
    var motePos = new Float32Array(MOTE_N * 3);
    var moteCols = new Float32Array(MOTE_N * 3);
    var moteData = [];
    var sparklePalette = [
      new THREE.Color(0x98f5ff),
      new THREE.Color(0xffe89e),
      new THREE.Color(0xffb8df)
    ];

    for (var m = 0; m < MOTE_N; m++) {
      var mx = (moteRng() - 0.5) * 32.0;
      var my = 0.4 + moteRng() * 13.5;
      var mz = -26.0 + moteRng() * 30.0;
      motePos[m * 3 + 0] = mx;
      motePos[m * 3 + 1] = my;
      motePos[m * 3 + 2] = mz;

      var col = sparklePalette[m % sparklePalette.length];
      moteCols[m * 3 + 0] = col.r;
      moteCols[m * 3 + 1] = col.g;
      moteCols[m * 3 + 2] = col.b;

      moteData.push({ x0: mx, y0: my, z0: mz, speed: 0.22 + moteRng() * 0.40, phase: moteRng() * M.TAU });
    }

    var moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
    moteGeo.setAttribute('color', new THREE.BufferAttribute(moteCols, 3));
    vault.add(new THREE.Points(moteGeo, new THREE.PointsMaterial({
      vertexColors: true,
      size: 0.16,
      transparent: true,
      opacity: 0.80,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })));

    return { group: vault, moteGeo: moteGeo, moteData: moteData };
  }

  // ==========================================================================
  // 5. ADRENO-OPTIMIZED 3D CELESTIAL CLOUD OCEAN (`58` STRATEGIC CLOUD BANKS)
  // ==========================================================================
  function buildCelestial3DCloudOcean(THREE, atelier, cloudList) {
    var tex = atelier.textures;
    var ocean = new THREE.Group();

    var cloudFloorGeo = createCelestial3DCloudOceanFloorGeo(THREE, 9.5, 92.0, 9085);
    var cloudFloorMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      color: 0xffffff,
      roughness: 0.90,
      metalness: 0.04
    });
    var cloudFloorMesh = new THREE.Mesh(cloudFloorGeo, cloudFloorMat);
    cloudFloorMesh.position.y = -0.15;
    ocean.add(cloudFloorMesh);

    var cPlaneGeo = new THREE.PlaneGeometry(1, 1);
    var cRng = M.mulberry32(99529);
    var CLOUD_N = 58;

    for (var ci = 0; ci < CLOUD_N; ci++) {
      var cx, cy, cz, cw, ch, rotX, cOp;

      if (ci < 20) {
        var angB = (ci / 20) * M.TAU + (cRng() - 0.5) * 0.22;
        var radB = 13.0 + cRng() * 20.0;
        cx = Math.sin(angB) * radB;
        cz = Math.cos(angB) * radB - 8.0;
        cy = -2.25 - cRng() * 1.45;
        cw = 12.0 + cRng() * 11.5;
        ch = cw * 0.85;
        rotX = -Math.PI * 0.45;
        cOp = 0.78 + cRng() * 0.16;
      } else if (ci < 40) {
        var sideS = (ci % 2 === 0) ? -1 : 1;
        cx = sideS * (18.5 + cRng() * 28.0);
        cz = -42.0 + cRng() * 48.0;
        cy = -1.2 + cRng() * 7.2;
        cw = 14.5 + cRng() * 15.5;
        ch = cw * 0.68;
        rotX = -0.15;
        cOp = 0.72 + cRng() * 0.20;
      } else {
        cx = (cRng() - 0.5) * 86.0;
        cz = -31.5 - cRng() * 34.0;
        cy = -0.5 + cRng() * 11.5;
        cw = 17.5 + cRng() * 18.5;
        ch = cw * 0.68;
        rotX = -0.08;
        cOp = 0.68 + cRng() * 0.22;
      }

      var cMat = new THREE.MeshBasicMaterial({
        map: tex.cloudMap,
        color: 0xf7f2ff,
        transparent: true,
        opacity: cOp,
        depthWrite: false
      });

      var cMesh = new THREE.Mesh(cPlaneGeo, cMat);
      cMesh.scale.set(cw, ch, 1);
      cMesh.position.set(cx, cy, cz);
      cMesh.rotation.x = rotX;
      ocean.add(cMesh);

      if (cloudList) {
        cloudList.push({
          mesh: cMesh,
          mat: cMat,
          baseX: cx,
          baseY: cy,
          amp: 0.65 + cRng() * 1.35,
          freq: 0.12 + cRng() * 0.14,
          phase: cRng() * M.TAU
        });
      }
    }

    return { group: ocean, cloudFloorMat: cloudFloorMat };
  }

  // ==========================================================================
  // 6. MASTER CELESTIAL SWARGLOK SCENE ASSEMBLER (v5.2 FINAL LOCK)
  // ==========================================================================
  function buildSwarglokMasterScene(THREE, engine, config) {
    var cfg = config || {};
    var TexMod = STUDIO._SwarglokTextures;
    var ArchKit = STUDIO._SwarglokArchKit;
    var PalaceMod = STUDIO._SwarglokPalace;
    var GardensMod = STUDIO._SwarglokGardens;

    if (!TexMod || !ArchKit || !PalaceMod || !GardensMod) {
      STUDIO.log(
        'SWARGLOK',
        'Select all 5 Swarglok files (01a_textures, 01b_archkit, 01c_palace, 01d_gardens, world_swarglok.js)!',
        'error'
      );
      return { id: 'world_swarglok', group: new THREE.Group(), update: function () {} };
    }

    var atelier = TexMod.getSwarglokAtelier(THREE);
    var tex = atelier.textures;
    var mats = atelier.materials;

    var root = new THREE.Group();
    root.name = 'WORLD_SWARGLOK_CELESTIAL_V52';

    var animatedFlames = [];
    var animatedLamps = [];
    var animatedFlags = [];
    var animatedLotuses = [];
    var animatedFoams = [];
    var animatedIslands = [];
    var animatedClouds = [];
    var waterfallMeshes = [];

    var envRenderTarget = null;
    if (engine && engine.renderer && THREE.PMREMGenerator) {
      try {
        var pmrem = new THREE.PMREMGenerator(engine.renderer);
        pmrem.compileEquirectangularShader();
        envRenderTarget = pmrem.fromEquirectangular(tex.skyMap);
        engine.scene.environment = envRenderTarget.texture;
        if ('environmentIntensity' in engine.scene) {
          engine.scene.environmentIntensity = 0.48;
        }
        pmrem.dispose();
      } catch (e) {}
    }

    var skyDomeMat = new THREE.MeshBasicMaterial({
      map: tex.skyMap,
      color: 0xffffff,
      side: THREE.BackSide,
      depthWrite: false
    });
    root.add(new THREE.Mesh(new THREE.SphereGeometry(148, 40, 26), skyDomeMat));

    root.add(buildMasterCenterMandalaStage(THREE, atelier, animatedFlames));

    root.add(GardensMod.buildUnifiedWaterCourtAndCanals(
      THREE, atelier, animatedLotuses, animatedFoams, waterfallMeshes, animatedFlames
    ));

    root.add(GardensMod.buildConnectedBridgesAndWings(
      THREE, atelier, animatedFlames, animatedLamps, animatedLotuses, waterfallMeshes
    ));
    root.add(buildColonnadeSuperstructures(THREE, atelier));

    root.add(GardensMod.buildRearCausewayAndPalaceApproach(
      THREE, atelier, animatedFlames, animatedLotuses, waterfallMeshes
    ));

    var indraPalace = PalaceMod.buildGrandIndraPalaceComplex(
      THREE, atelier, animatedFlames, animatedLamps, animatedFlags
    );
    indraPalace.position.set(0, 2.45, -24.20);
    indraPalace.scale.setScalar(1.15);
    root.add(indraPalace);

    var islandSpecs = [
      { x: -24.5, y: 8.6, z: -41.0, scale: 1.38, seed: 101, hasPeak: true,  hasWaterfall: true,  phase: 0.0 },
      { x:  25.5, y: 8.2, z: -42.0, scale: 1.42, seed: 202, hasPeak: true,  hasWaterfall: true,  phase: 1.6 },
      { x: -26.5, y: 2.8, z: -27.5, scale: 0.88, seed: 303, hasPeak: false, hasWaterfall: true,  phase: 3.1 },
      { x:  27.0, y: 2.5, z: -28.5, scale: 0.84, seed: 404, hasPeak: true,  hasWaterfall: false, phase: 4.4 },
      { x: -15.5, y: 6.4, z: -50.0, scale: 0.72, seed: 505, hasPeak: true,  hasWaterfall: false, phase: 2.3 },
      { x:  16.0, y: 6.0, z: -51.0, scale: 0.70, seed: 606, hasPeak: false, hasWaterfall: true,  phase: 5.2 }
    ];
    var islandsGroup = new THREE.Group();
    for (var ii = 0; ii < islandSpecs.length; ii++) {
      var ic = islandSpecs[ii];
      var islObj = GardensMod.buildHighPolyFloatingMountainIsland(THREE, atelier, ic, waterfallMeshes);
      islandsGroup.add(islObj);
      animatedIslands.push({ group: islObj, baseY: ic.y, phase: ic.phase });
    }
    root.add(islandsGroup);

    var cloudOcean = buildCelestial3DCloudOcean(THREE, atelier, animatedClouds);
    root.add(cloudOcean.group);

    var godRayVault = buildCrepuscularGodRayVault(THREE, atelier);
    root.add(godRayVault.group);

    // ========================================================================
    // 7. LIGHTING & FULL SKY/WATER/CLOUD MOOD CONTROLLER
    // ========================================================================
    var worldState = {
      mood: cfg.mood || 'divine_sabha',
      eclipseMix: cfg.mood === 'shraap_eclipse' ? 1.0 : 0.0,
      lightingApplied: false
    };

    var colWhite = new THREE.Color(0xffffff);
    var colSkyEclipse = new THREE.Color(0x6b2850);
    var colCloudDivine = new THREE.Color(0xf7f2ff);
    var colCloudEclipse = new THREE.Color(0x52265c);

    function applyCelestialDevlokLighting() {
      if (!engine || !engine.scene || !engine.lights || !engine.lights.key) return;

      engine.scene.background.setHex(0x0c2046);
      if (engine.scene.fog) {
        engine.scene.fog.color.setHex(0x193b6e);
        engine.scene.fog.density = 0.0040;
      }
      if (engine.renderer) {
        engine.renderer.toneMappingExposure = 1.02;
      }

      engine.lights.key.color.setHex(0xfff1cf);
      engine.lights.key.intensity = 2.25;
      engine.lights.key.position.set(-11, 16, 11);

      engine.lights.hemi.color.setHex(0x98cff7);
      engine.lights.hemi.groundColor.setHex(0x284d7d);
      engine.lights.hemi.intensity = 0.90;

      engine.lights.rim.color.setHex(0x82f2ff);
      engine.lights.rim.intensity = 1.25;
      engine.lights.rim.position.set(10, 10, -14);

      engine.lights.fill.color.setHex(0xffe0c2);
      engine.lights.fill.intensity = 0.46;
      engine.lights.fill.position.set(8, 5, 11);

      if (engine.bloomPass) {
        engine.bloomPass.strength = 0.28;
        engine.bloomPass.radius = 0.48;
        engine.bloomPass.threshold = 0.84;
      }

      // Sync Studio Lab live Bloom & Exposure sliders automatically!
      STUDIO.events.emit('engine:lightingChanged', { preset: 'swarglok_divine', config: null });
    }

    function applyMoodVisuals(mixVal) {
      var m = M.clamp(mixVal, 0, 1);
      worldState.eclipseMix = m;
      mats.poolWaterMat.uniforms.uEclipseMix.value = m;
      mats.godRayMat.uniforms.uOpacity.value = M.lerp(0.20, 0.08, m);
      skyDomeMat.color.copy(colWhite).lerp(colSkyEclipse, m);
      cloudOcean.cloudFloorMat.color.copy(colWhite).lerp(colCloudEclipse, m);
      for (var c = 0; c < animatedClouds.length; c++) {
        animatedClouds[c].mat.color.copy(colCloudDivine).lerp(colCloudEclipse, m);
      }
    }

    return {
      id: 'world_swarglok',
      group: root,

      setMood: function (moodName, blendAlpha) {
        var target = moodName === 'shraap_eclipse' ? 1.0 : 0.0;
        var alpha = blendAlpha !== undefined ? M.clamp(blendAlpha, 0, 1) : 1.0;
        var mix = M.lerp(worldState.eclipseMix, target, alpha);
        worldState.mood = moodName;
        applyMoodVisuals(mix);
        if (engine && alpha >= 0.99) {
          if (moodName === 'shraap_eclipse') {
            engine.applyLightingPreset('dramatic_rim');
          } else {
            applyCelestialDevlokLighting();
          }
        }
      },

      update: function (timeSec) {
        var t = Math.max(0, timeSec || 0);

        if (!worldState.lightingApplied && worldState.mood === 'divine_sabha') {
          worldState.lightingApplied = true;
          applyCelestialDevlokLighting();
        }

        mats.poolWaterMat.uniforms.uTime.value = t;
        mats.waterfallMat.uniforms.uTime.value = t;
        mats.godRayMat.uniforms.uTime.value = t;

        PalaceMod.updatePalaceAnimations(t, animatedFlags);
        GardensMod.updateGardenAnimations(t, animatedFoams, animatedLotuses, animatedIslands);

        for (var f = 0; f < animatedFlames.length; f++) {
          var fl = animatedFlames[f];
          var n = M.valueNoise1D(t * 7.6, fl.seed);
          fl.flame.scale.set(1.0 - n * 0.10, 1.0 + n * 0.22, 1.0 - n * 0.10);
          fl.flame.rotation.z = n * 0.12;
          if (fl.light) {
            fl.light.intensity = (0.96 + n * 0.20) * (1.0 - worldState.eclipseMix * 0.35);
          }
        }

        for (var l = 0; l < animatedLamps.length; l++) {
          var lp = animatedLamps[l];
          lp.group.rotation.z = Math.sin(t * 1.38 + lp.phase) * 0.055;
          lp.group.rotation.x = Math.cos(t * 1.08 + lp.phase) * 0.030;
        }

        var mArr = godRayVault.moteGeo.attributes.position.array;
        var mData = godRayVault.moteData;
        for (var m = 0; m < mData.length; m++) {
          var md = mData[m];
          var idx = m * 3;
          mArr[idx + 0] = md.x0 + Math.sin(t * 0.65 + md.phase) * 0.48;
          mArr[idx + 1] = ((md.y0 + t * md.speed) % 13.5) + 0.4;
          mArr[idx + 2] = md.z0 + Math.cos(t * 0.55 + md.phase) * 0.48;
        }
        godRayVault.moteGeo.attributes.position.needsUpdate = true;

        for (var c = 0; c < animatedClouds.length; c++) {
          var cb = animatedClouds[c];
          cb.mesh.position.x = cb.baseX + Math.sin(t * cb.freq + cb.phase) * cb.amp;
          cb.mesh.position.y = cb.baseY + Math.cos(t * (cb.freq * 0.8) + cb.phase) * 0.14;
        }
      },

      dispose: function () {
        if (envRenderTarget) {
          if (engine && engine.scene && engine.scene.environment === envRenderTarget.texture) {
            engine.scene.environment = null;
          }
          envRenderTarget.dispose();
          envRenderTarget = null;
        }
      }
    };
  }

  // ==========================================================================
  // 8. CLEAN `swarglok/` SUBFOLDER AUTO-LOADER FOR ACODE HTTP + MT MANAGER
  // ==========================================================================
  function registerSwarglokWorld() {
    STUDIO.registerWorld('world_swarglok', {
      id: 'world_swarglok',
      label: 'Swarglok — Celestial Devlok & THE UNTOLD VERSE Palace (v5.2 Final)',
      defaultLighting: 'swarglok_divine',
      build: buildSwarglokMasterScene
    });
  }

  var isHttp = global.location && (global.location.protocol === 'http:' || global.location.protocol === 'https:');
  if (
    isHttp &&
    (!STUDIO._SwarglokTextures || !STUDIO._SwarglokArchKit || !STUDIO._SwarglokPalace || !STUDIO._SwarglokGardens)
  ) {
    (async function autoFetchAllSwarglokModules() {
      var subPaths = [
        './universe/worlds_3d/swarglok/world_01a_swarglok_textures.js',
        './universe/worlds_3d/swarglok/world_01b_swarglok_archkit.js',
        './universe/worlds_3d/swarglok/world_01c_swarglok_palace.js',
        './universe/worlds_3d/swarglok/world_01d_swarglok_gardens.js'
      ];
      for (var i = 0; i < subPaths.length; i++) {
        try {
          var res = await fetch(subPaths[i], { cache: 'no-store' });
          if (res.ok) {
            var code = await res.text();
            (new Function(code + '\n//# sourceURL=' + subPaths[i])).call(global);
          }
        } catch (err) {
          STUDIO.log('SWARGLOK', 'Auto-load failed: ' + subPaths[i], 'warn');
        }
      }
      registerSwarglokWorld();
    })();
  } else {
    registerSwarglokWorld();
  }
})(window);