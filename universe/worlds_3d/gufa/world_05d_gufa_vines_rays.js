/* ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO
 * WORLD #5: ANJANI PARVATIYA GUFA — 3X COMPLETE CAVERN & SURYA LEAP CLIFF
 * FILE 4 OF 5: world_05d_gufa_vines_rays.js (v2.0 — 3X Vines, Rays & Cliff Mist)
 * ----------------------------------------------------------------------------
 * Path: universe/worlds_3d/gufa/world_05d_gufa_vines_rays.js
 * Namespace: STUDIO._GufaVinesRays
 *
 * 3X-SCALE LIVING ENTRANCE FLORA, CRYSTALS, LONG GOD-RAYS & VALLEY MIST:
 *   • 10 Swaying Hanging Vines across the 13m x 9.5m Gufa Dwar Gate (z=-16.5m)
 *   • 12 Embedded Amber-Quartz Crystal Clusters across the 34m cave walls
 *   • 10 Exterior Dawn Forest Trees (Launch Cliff Flanks + Mountain Brow!)
 *   • 5 Long Diagonal Sunrise God-Rays (renderOrder=1, ZERO pow(0.0)!)
 *     pouring through the grand gate deep into the Janm-Vedi sanctuary!
 *   • 8 Soft 1:1 Horizontal Dawn Mist Carpets drifting below the Launch Cliff!
 * ============================================================================ */
(function (global) {
  'use strict';

  var STUDIO = global.UNTOLD_STUDIO;
  if (!STUDIO) {
    throw new Error('[world_05d_gufa_vines_rays] UNTOLD_STUDIO core not loaded!');
  }
  var M = STUDIO.MathKit;

  /* --------------------------------------------------------------------------
   * 1. ADRENO-SAFE VOLUMETRIC DAWN GOD-RAY GLSL SHADER (ZERO pow(0.0)!)
   * -------------------------------------------------------------------------- */
  function createGodRayMaterial(THREE) {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uRayColor: { value: new THREE.Color(0xffce84) },
        uAlpha: { value: 0.052 }
      },
      vertexShader: [
        'varying vec2 vUv;',
        'void main() {',
        '  vUv = uv;',
        '  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);',
        '}'
      ].join('\n'),
      fragmentShader: [
        'uniform float uTime;',
        'uniform vec3 uRayColor;',
        'uniform float uAlpha;',
        'varying vec2 vUv;',
        'void main() {',
        '  float dx = abs(vUv.x - 0.5) * 2.0;',
        '  float side = clamp(1.0 - dx, 0.0, 1.0);',
        '  float sideSq = side * side;',
        '  float vert = smoothstep(0.0, 0.28, vUv.y) * (1.0 - smoothstep(0.62, 1.0, vUv.y));',
        '  float shimmer = 0.86 + 0.14 * sin(uTime * 0.70 + vUv.x * 6.0);',
        '  float a = sideSq * vert * uAlpha * shimmer;',
        '  gl_FragColor = clamp(vec4(uRayColor, a), 0.0, 1.38);',
        '}'
      ].join('\n'),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide
    });
  }

  /* --------------------------------------------------------------------------
   * 2. HANGING GUFA DWAR GATE VINES & CLIFF/CAVE FERNS
   * -------------------------------------------------------------------------- */
  function buildHangingVinesAndFerns(THREE, mats, anchors, geos, animState) {
    var group = new THREE.Group();
    group.name = 'Gufa_Hanging_Vines_And_Ferns';

    anchors.vineSpots.forEach(function (vs, idx) {
      var pivot = new THREE.Group();
      pivot.position.set(vs.x, vs.y, vs.z);

      var vGeo = new THREE.PlaneGeometry(vs.w, vs.len, 2, 8);
      vGeo.translate(0, -vs.len * 0.5, 0);
      var vPos = vGeo.attributes.position;
      for (var i = 0; i < vPos.count; i++) {
        var vy = vPos.getY(i);
        var frac = Math.abs(vy) / vs.len;
        vPos.setZ(i, Math.sin(frac * Math.PI) * 0.20);
      }
      vGeo.computeVertexNormals();
      geos.push(vGeo);

      var vMesh = new THREE.Mesh(vGeo, mats.hangingVineMat);
      vMesh.rotation.y = (idx % 2 === 0 ? 0.16 : -0.16);
      vMesh.castShadow = true;
      pivot.add(vMesh);

      var vCross = new THREE.Mesh(vGeo, mats.hangingVineMat);
      vCross.rotation.y = Math.PI * 0.42;
      vCross.scale.set(0.84, 0.92, 1.0);
      pivot.add(vCross);

      group.add(pivot);
      animState.vines.push({ pivot: pivot, phase: vs.phase });
    });

    var fernGeo = new THREE.PlaneGeometry(1.22, 0.96);
    fernGeo.translate(0, 0.44, 0);
    geos.push(fernGeo);

    anchors.fernSpots.forEach(function (fs, idx) {
      var fg = new THREE.Group();
      fg.position.set(fs.x, fs.y, fs.z);
      fg.rotation.y = fs.rotY;
      fg.scale.setScalar(fs.scale || 1.0);

      for (var p = 0; p < 3; p++) {
        var card = new THREE.Mesh(fernGeo, mats.dawnFernMat);
        card.rotation.y = (p / 3) * Math.PI;
        card.rotation.x = 0.14;
        card.receiveShadow = true;
        fg.add(card);
      }

      group.add(fg);
      animState.ferns.push({ group: fg, phase: idx * 0.85 });
    });

    return group;
  }

  /* --------------------------------------------------------------------------
   * 3. EMBEDDED GLOWING AMBER-QUARTZ CRYSTAL CLUSTERS
   * -------------------------------------------------------------------------- */
  function buildCrystalClusters(THREE, mats, anchors, geos) {
    var group = new THREE.Group();
    group.name = 'Gufa_Amber_Quartz_Crystals';

    var shardGeo = new THREE.CylinderGeometry(0.0, 0.095, 0.62, 6);
    shardGeo.translate(0, 0.31, 0);
    geos.push(shardGeo);

    anchors.crystalSpots.forEach(function (cs, idx) {
      var prng = M.mulberry32(7703 + idx * 31);
      var cg = new THREE.Group();
      cg.position.set(cs.x, cs.y, cs.z);
      cg.rotation.z = cs.rotZ;
      cg.scale.setScalar(cs.scale || 1.0);

      var count = 6;
      for (var k = 0; k < count; k++) {
        var shard = new THREE.Mesh(shardGeo, mats.amberCrystalMat);
        var spreadA = (k / count) * Math.PI * 2 + prng() * 0.3;
        var tilt = k === 0 ? 0.05 : (0.28 + prng() * 0.35);
        shard.rotation.set(Math.cos(spreadA) * tilt, prng() * Math.PI, Math.sin(spreadA) * tilt);
        var scY = k === 0 ? 1.28 : (0.68 + prng() * 0.45);
        var scXZ = 0.78 + prng() * 0.45;
        shard.scale.set(scXZ, scY, scXZ);
        cg.add(shard);
      }
      group.add(cg);
    });

    return group;
  }

  /* --------------------------------------------------------------------------
   * 4. EXTERIOR FOREST TREES ON LAUNCH CLIFF FLANKS & MOUNTAIN PEAK BROW
   * -------------------------------------------------------------------------- */
  function buildExteriorForestTrees(THREE, mats, anchors, geos, localMats, animState) {
    var group = new THREE.Group();
    group.name = 'Gufa_Exterior_Dawn_Trees';

    var barkMat = new THREE.MeshStandardMaterial({
      color: 0x3b2c20,
      roughness: 0.92,
      metalness: 0.0,
      envMapIntensity: 0.14
    });
    localMats.push(barkMat);

    var cardGeo = new THREE.PlaneGeometry(1.0, 1.0);
    geos.push(cardGeo);

    anchors.exteriorTrees.forEach(function (et) {
      var prng = M.mulberry32(et.seed || 8101);
      var sc = et.scale || 1.28;
      var tree = new THREE.Group();
      tree.position.set(et.x, et.y, et.z);

      var trunkH = 5.4 * sc;
      var trunkGeo = new THREE.CylinderGeometry(0.11 * sc, 0.34 * sc, trunkH + 0.8, 8, 4);
      geos.push(trunkGeo);
      var trunk = new THREE.Mesh(trunkGeo, barkMat);
      trunk.position.set(0, trunkH * 0.5 - 0.35, 0);
      trunk.castShadow = true; trunk.receiveShadow = true;
      tree.add(trunk);

      var crownPivot = new THREE.Group();
      crownPivot.position.set(0, trunkH * 0.65, 0);
      tree.add(crownPivot);

      var golden = 2.3999632;
      for (var b = 0; b < 14; b++) {
        var ang = b * golden + (prng() - 0.5) * 0.3;
        var rad = (0.4 + (b / 14) * 1.4) * sc;
        var bCard = new THREE.Mesh(cardGeo, mats.forestBoughMat);
        var bSize = (2.1 + prng() * 0.7) * sc;
        bCard.scale.set(bSize, bSize, 1.0);
        bCard.position.set(
          Math.cos(ang) * rad,
          (prng() - 0.35) * 1.6 * sc,
          Math.sin(ang) * rad
        );
        bCard.rotation.order = 'YXZ';
        bCard.rotation.y = ang + prng() * 0.5;
        bCard.rotation.x = -0.35 + (prng() - 0.5) * 0.45;
        bCard.castShadow = true; bCard.receiveShadow = true;
        crownPivot.add(bCard);
      }

      group.add(tree);
      animState.trees.push({ pivot: crownPivot, phase: prng() * Math.PI * 2 });
    });

    return group;
  }

  /* --------------------------------------------------------------------------
   * 5. LONG GATE SUNRISE GOD-RAYS (renderOrder=1) & CLIFF-BELOW DAWN MIST
   * -------------------------------------------------------------------------- */
  function buildDawnGodRaysAndValleyMist(THREE, tex, geos, localMats, animState) {
    var group = new THREE.Group();
    group.name = 'Gufa_GodRays_And_Valley_Mist';

    var rayMat = createGodRayMaterial(THREE);
    localMats.push(rayMat);
    animState.rayMat = rayMat;

    // 5 Long Volumetric Sunrise God-Rays pouring from -Z Gate (z=-16.5m) into 34m cave!
    var rayGeo = new THREE.PlaneGeometry(4.2, 23.0);
    geos.push(rayGeo);

    var raySpecs = [
      { x: -3.2, y: 4.2, z: -10.2, rx: 0.68, rz: -0.18, ry: 0.14, sx: 1.05 },
      { x: -0.9, y: 4.6, z: -9.4,  rx: 0.70, rz: -0.14, ry: 0.04, sx: 1.22 },
      { x: 1.4,  y: 4.3, z: -9.6,  rx: 0.68, rz: -0.10, ry: -0.06,sx: 1.12 },
      { x: 3.4,  y: 4.0, z: -10.4, rx: 0.66, rz: -0.08, ry: -0.16,sx: 0.96 },
      { x: 0.0,  y: 5.0, z: -11.6, rx: 0.62, rz: -0.12, ry: 0.0,  sx: 1.48 }
    ];

    raySpecs.forEach(function (rs) {
      var mesh = new THREE.Mesh(rayGeo, rayMat);
      mesh.position.set(rs.x, rs.y, rs.z);
      mesh.rotation.order = 'YXZ';
      mesh.rotation.y = rs.ry;
      mesh.rotation.x = rs.rx;
      mesh.rotation.z = rs.rz;
      mesh.scale.set(rs.sx, 1.0, 1.0);
      mesh.renderOrder = 1;
      group.add(mesh);
    });

    // 8 Soft Horizontal 1:1 Dawn Mist Carpets drifting peacefully below the Launch Cliff!
    var mistGeo = new THREE.PlaneGeometry(1.0, 1.0);
    mistGeo.rotateX(-Math.PI * 0.5);
    geos.push(mistGeo);

    var mistSpecs = [
      { x: -24.0, y: -14.0, z: -48.0, s: 52.0, op: 0.36 },
      { x: 26.0,  y: -14.5, z: -46.0, s: 54.0, op: 0.36 },
      { x: 0.0,   y: -18.5, z: -58.0, s: 72.0, op: 0.42 },
      { x: -42.0, y: -20.0, z: -72.0, s: 82.0, op: 0.40 },
      { x: 44.0,  y: -20.5, z: -70.0, s: 82.0, op: 0.40 },
      { x: 2.0,   y: -23.5, z: -86.0, s: 96.0, op: 0.44 },
      { x: -58.0, y: -22.0, z: 12.0,  s: 68.0, op: 0.34 },
      { x: 60.0,  y: -22.0, z: 14.0,  s: 68.0, op: 0.34 }
    ];

    mistSpecs.forEach(function (ms, idx) {
      var mMat = new THREE.MeshBasicMaterial({
        map: tex.mistPuffTex,
        color: 0xffdfba,
        transparent: true,
        opacity: ms.op,
        depthWrite: false,
        side: THREE.DoubleSide
      });
      localMats.push(mMat);

      var mMesh = new THREE.Mesh(mistGeo, mMat);
      mMesh.position.set(ms.x, ms.y, ms.z);
      mMesh.scale.set(ms.s, 1.0, ms.s);
      mMesh.renderOrder = 0;
      group.add(mMesh);

      animState.mists.push({
        mesh: mMesh,
        mat: mMat,
        baseX: ms.x,
        baseY: ms.y,
        baseOp: ms.op,
        phase: idx * 1.3
      });
    });

    return group;
  }

  /* --------------------------------------------------------------------------
   * 6. MASTER BUILDER + MOOD TINTING + BREEZE LOOP
   * -------------------------------------------------------------------------- */
  function build(THREE, texKit, anchors) {
    var root = new THREE.Group();
    root.name = 'Gufa_Vines_Crystals_And_Rays';
    var geos = [];
    var localMats = [];
    var mats = texKit.mats;
    var tex = texKit.tex;

    var animState = {
      vines: [],
      ferns: [],
      trees: [],
      mists: [],
      rayMat: null
    };

    root.add(buildHangingVinesAndFerns(THREE, mats, anchors, geos, animState));
    root.add(buildCrystalClusters(THREE, mats, anchors, geos));
    root.add(buildExteriorForestTrees(THREE, mats, anchors, geos, localMats, animState));
    root.add(buildDawnGodRaysAndValleyMist(THREE, tex, geos, localMats, animState));

    function setMoodPalette(moodKey) {
      var isBirth = moodKey === 'divya_janm';
      var isEclipse = moodKey === 'shraap_eclipse';

      if (animState.rayMat) {
        animState.rayMat.uniforms.uRayColor.value.setHex(
          isEclipse ? 0x7ea6e4 : (isBirth ? 0xffe08e : 0xffce84)
        );
        animState.rayMat.uniforms.uAlpha.value =
          isEclipse ? 0.025 : (isBirth ? 0.082 : 0.052);
      }

      if (mats.amberCrystalMat) {
        mats.amberCrystalMat.emissiveIntensity = isBirth ? 1.18 : (isEclipse ? 0.80 : 0.68);
      }

      for (var i = 0; i < animState.mists.length; i++) {
        var ms = animState.mists[i];
        ms.mat.color.setHex(isEclipse ? 0x5c749e : (isBirth ? 0xffe8b6 : 0xffdfba));
        ms.mat.opacity = isEclipse ? ms.baseOp * 0.85 : ms.baseOp;
      }
    }

    function update(timeSec, breezeStrength) {
      var t = timeSec || 0;
      var w = breezeStrength !== undefined ? breezeStrength : 0.22;

      if (animState.rayMat) {
        animState.rayMat.uniforms.uTime.value = t;
      }

      for (var v = 0; v < animState.vines.length; v++) {
        var vn = animState.vines[v];
        vn.pivot.rotation.z = Math.sin(t * (1.25 + w * 1.4) + vn.phase) * (0.045 + w * 0.10);
        vn.pivot.rotation.x = Math.cos(t * (0.95 + w * 1.1) + vn.phase) * (0.03 + w * 0.06);
      }

      for (var f = 0; f < animState.ferns.length; f++) {
        var fn = animState.ferns[f];
        fn.group.rotation.z = Math.sin(t * (1.6 + w * 1.6) + fn.phase) * (0.03 + w * 0.07);
      }

      for (var tr = 0; tr < animState.trees.length; tr++) {
        var ts = animState.trees[tr];
        ts.pivot.rotation.z = Math.sin(t * (1.3 + w * 1.5) + ts.phase) * (0.02 + w * 0.04);
      }

      for (var m = 0; m < animState.mists.length; m++) {
        var ms = animState.mists[m];
        ms.mesh.position.x = ms.baseX + Math.sin(t * 0.18 + ms.phase) * 3.8;
        ms.mesh.position.y = ms.baseY + Math.cos(t * 0.32 + ms.phase) * 0.35;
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
      setMoodPalette: setMoodPalette,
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

  STUDIO._GufaVinesRays = api;

  if (typeof STUDIO.registerModule === 'function') {
    STUDIO.registerModule('world_05d_gufa_vines_rays', api);
  } else if (STUDIO.events && typeof STUDIO.events.emit === 'function') {
    STUDIO.events.emit('module:registered', { id: 'world_05d_gufa_vines_rays', module: api });
  }
})(window);