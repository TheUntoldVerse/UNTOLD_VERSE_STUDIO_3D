/* ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO
 * WORLD #4: MEGH-SHIKHAR PARVAT — SHANT HIMALAYAN MONSOON-CLOUD PEAK
 * FILE 4 OF 5: world_04d_megh_clouds_flora.js (v2.0 — Streak-Free Cloud Sea)
 * ----------------------------------------------------------------------------
 * Path: universe/worlds_3d/megh_shikhar/world_04d_megh_clouds_flora.js
 * Namespace: STUDIO._MeghCloudsFlora
 *
 * EXTREME ATMOSPHERIC & BOTANICAL UPGRADES OVER v1.0:
 *   • ZERO Cloud Laser-Streaks: Horizontal undulating Valley Cloud-Sea Carpets
 *     (cloudSeaTex) + Soft 1:1 Volumetric Cloud Pillows (cloudPuffTex) at
 *     true 3D midpoints (strictly renderOrder 0/1 -> ZERO Actor3D cuts!)
 *   • ZERO River Polka-Dots / Cut-Off Ends: High-frequency mountain river
 *     micro-ripples & bank foam across ±265m opaque gorge channel!
 *   • Braided Layered Mountain Waterfall Veils (NO stiff vertical stripes!)
 *   • Golden-Angle Spiral Deodar Cedar Whorls (natural from top-down!) +
 *     Lush Eye-Level Burans & ~380 Travelling-Wave Alpine Wildflower Tufts!
 * ============================================================================ */
(function (global) {
  'use strict';

  var STUDIO = global.UNTOLD_STUDIO;
  if (!STUDIO) {
    throw new Error('[world_04d_megh_clouds_flora] UNTOLD_STUDIO core not loaded!');
  }
  var M = STUDIO.MathKit;

  function clamp01(v) {
    return v < 0 ? 0 : (v > 1 ? 1 : v);
  }

  /* --------------------------------------------------------------------------
   * 1. ADRENO-SAFE OPAQUE MOUNTAIN RIVER & BRAIDED WATERFALL GLSL SHADERS
   *    (STRICTLY ZERO pow(0.0, float), ZERO giant polka-dot ovals!)
   * -------------------------------------------------------------------------- */
  function createOpaqueMountainWaterMaterial(THREE) {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uWind: { value: 0.28 },
        uDeepColor: { value: new THREE.Color(0x10272f) },
        uMidColor: { value: new THREE.Color(0x1f4954) },
        uSkyColor: { value: new THREE.Color(0x88b8dc) },
        uBankDark: { value: new THREE.Color(0x11201a) }
      },
      vertexShader: [
        'varying vec2 vUv;',
        'varying vec3 vWorldPos;',
        'void main() {',
        '  vUv = uv;',
        '  vec4 wp = modelMatrix * vec4(position, 1.0);',
        '  vWorldPos = wp.xyz;',
        '  gl_Position = projectionMatrix * viewMatrix * wp;',
        '}'
      ].join('\n'),
      fragmentShader: [
        'uniform float uTime;',
        'uniform float uWind;',
        'uniform vec3 uDeepColor;',
        'uniform vec3 uMidColor;',
        'uniform vec3 uSkyColor;',
        'uniform vec3 uBankDark;',
        'varying vec2 vUv;',
        'varying vec3 vWorldPos;',
        'void main() {',
        '  float flow = uTime * (0.48 + uWind * 0.52);',
        '  float c1 = sin(vWorldPos.x * 1.9 - flow * 3.1 + cos(vWorldPos.z * 1.4) * 1.3);',
        '  float c2 = cos(vWorldPos.z * 2.7 + flow * 2.3 - sin(vWorldPos.x * 1.7) * 1.1);',
        '  float c3 = sin(vUv.x * 26.0 + vUv.y * 18.0 - flow * 4.4) * 0.5 + 0.5;',
        '  float micro = clamp(0.45 + 0.24 * c1 + 0.20 * c2 + 0.16 * (c3 - 0.5), 0.0, 1.0);',
        '  float edgeDist = min(vUv.x, 1.0 - vUv.x);',
        '  float centerMask = smoothstep(0.0, 0.24, edgeDist);',
        '  float bankFoamZone = smoothstep(0.03, 0.14, edgeDist) * (1.0 - smoothstep(0.14, 0.30, edgeDist));',
        '  vec3 col = mix(uDeepColor, uMidColor, micro * 0.72 + 0.14);',
        '  col = mix(uBankDark, col, centerMask);',
        '  vec3 V = normalize(cameraPosition - vWorldPos);',
        '  float fres = 1.0 - clamp(V.y, 0.0, 1.0);',
        '  float fresSq = fres * fres;',
        '  col = mix(col, uSkyColor, fresSq * 0.44);',
        '  float fineGlint = smoothstep(0.89, 0.99, micro * c3) * (0.20 + uWind * 0.14) * centerMask;',
        '  float bankSpray = bankFoamZone * smoothstep(0.58, 0.92, c3) * 0.22;',
        '  col += vec3(0.76, 0.88, 0.94) * (fineGlint + bankSpray);',
        '  gl_FragColor = clamp(vec4(col, 1.0), 0.0, 1.38);',
        '}'
      ].join('\n'),
      transparent: false,
      depthWrite: true
    });
  }

  function createWaterfallMaterial(THREE) {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uWind: { value: 0.28 },
        uWaterTint: { value: new THREE.Color(0x7cb4cc) },
        uFoamTint: { value: new THREE.Color(0xf0f7ff) }
      },
      vertexShader: [
        'varying vec2 vUv;',
        'varying vec3 vWorldPos;',
        'void main() {',
        '  vUv = uv;',
        '  vec4 wp = modelMatrix * vec4(position, 1.0);',
        '  vWorldPos = wp.xyz;',
        '  gl_Position = projectionMatrix * viewMatrix * wp;',
        '}'
      ].join('\n'),
      fragmentShader: [
        'uniform float uTime;',
        'uniform float uWind;',
        'uniform vec3 uWaterTint;',
        'uniform vec3 uFoamTint;',
        'varying vec2 vUv;',
        'varying vec3 vWorldPos;',
        'void main() {',
        '  float spd = 1.8 + uWind * 0.7;',
        '  float warp = sin(vUv.y * 12.0 + uTime * spd * 3.1) * 0.16;',
        '  float f1 = sin((vUv.x + warp) * 34.0 + cos(vUv.y * 16.0 + uTime * spd * 4.2));',
        '  float f2 = cos((vUv.x - warp * 0.7) * 58.0 - vUv.y * 20.0 + uTime * spd * 5.6);',
        '  float churn = sin(vUv.y * 24.0 + uTime * spd * 6.0 + f1 * 1.8) * 0.5 + 0.5;',
        '  float braids = smoothstep(0.18, 0.88, 0.44 + f1 * 0.24 + f2 * 0.20 + churn * 0.28);',
        '  float sideFade = smoothstep(0.0, 0.22, vUv.x) * (1.0 - smoothstep(0.78, 1.0, vUv.x));',
        '  float endFade = smoothstep(0.0, 0.16, vUv.y) * (1.0 - smoothstep(0.86, 1.0, vUv.y));',
        '  float mistBottom = smoothstep(0.38, 0.0, vUv.y) * 0.34;',
        '  vec3 col = mix(uWaterTint, uFoamTint, clamp(braids * 0.72 + mistBottom, 0.0, 1.0));',
        '  float alpha = clamp((0.24 + braids * 0.44 + mistBottom * 0.22) * sideFade * endFade, 0.0, 0.84);',
        '  gl_FragColor = clamp(vec4(col, alpha), 0.0, 1.38);',
        '}'
      ].join('\n'),
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide
    });
  }

  /* --------------------------------------------------------------------------
   * 2. INFINITE OPAQUE VALLEY RIVER, CLIFF PLUNGE POOL & LAYERED CASCADE
   * -------------------------------------------------------------------------- */
  function buildValleyWaterAndCascade(THREE, tex, anchors, geos, localMats, animState) {
    var group = new THREE.Group();
    group.name = 'Megh_Shikhar_Valley_River_And_Cascade';

    var waterMat = createOpaqueMountainWaterMaterial(THREE);
    localMats.push(waterMat);
    animState.waterMat = waterMat;

    // --- A. INFINITE 550m OPAQUE VALLEY RIVER (y = -29.8m, ZERO cut-off ends!) ---
    var pts = anchors.valleyRiverCurve.map(function (p) {
      return new THREE.Vector3(p.x, p.y, p.z);
    });
    var curve = new THREE.CatmullRomCurve3(pts);
    var segs = 76;
    var rPositions = [];
    var rUvs = [];
    var rIndices = [];

    for (var i = 0; i <= segs; i++) {
      var t = i / segs;
      var p = curve.getPoint(t);
      var tan = curve.getTangent(t).normalize();
      var perpX = -tan.z;
      var perpZ = tan.x;
      var halfW = 6.2 + Math.sin(t * Math.PI * 3.0) * 1.35;

      rPositions.push(p.x - perpX * halfW, p.y, p.z - perpZ * halfW);
      rPositions.push(p.x + perpX * halfW, p.y, p.z + perpZ * halfW);
      rUvs.push(0, t * 14.0);
      rUvs.push(1, t * 14.0);

      if (i < segs) {
        var idx = i * 2;
        rIndices.push(idx, idx + 1, idx + 2, idx + 1, idx + 3, idx + 2);
      }
    }

    var riverGeo = new THREE.BufferGeometry();
    riverGeo.setAttribute('position', new THREE.Float32BufferAttribute(rPositions, 3));
    riverGeo.setAttribute('uv', new THREE.Float32BufferAttribute(rUvs, 2));
    riverGeo.setIndex(rIndices);
    riverGeo.computeVertexNormals();
    geos.push(riverGeo);

    var riverMesh = new THREE.Mesh(riverGeo, waterMat);
    riverMesh.renderOrder = 0;
    riverMesh.receiveShadow = true;
    group.add(riverMesh);

    // --- B. 100% OPAQUE CLIFF SPRING PLUNGE POOL ---
    var pl = anchors.springCascade.pool;
    var poolGeo = new THREE.CircleGeometry(1.0, 32);
    poolGeo.rotateX(-Math.PI * 0.5);
    poolGeo.scale(pl.rx, 1.0, pl.rz);
    geos.push(poolGeo);

    var poolMesh = new THREE.Mesh(poolGeo, waterMat);
    poolMesh.position.set(pl.x, pl.y, pl.z);
    poolMesh.renderOrder = 0;
    poolMesh.receiveShadow = true;
    group.add(poolMesh);

    // --- C. LAYERED MISTY MOUNTAIN SPRING CASCADE (True 3D Midpoints, renderOrder=1!) ---
    var fallMat = createWaterfallMaterial(THREE);
    localMats.push(fallMat);
    animState.fallMat = fallMat;

    function addCascadeRibbon(topPt, botPt, wTop, wBot, depthLayerOffset) {
      var topV = new THREE.Vector3(topPt.x, topPt.y, topPt.z);
      var botV = new THREE.Vector3(botPt.x, botPt.y, botPt.z);
      var midV = topV.clone().add(botV).multiplyScalar(0.5);
      var delta = botV.clone().sub(topV);
      var len = delta.length();
      var yaw = Math.atan2(delta.x, delta.z);
      var horizLen = Math.sqrt(delta.x * delta.x + delta.z * delta.z);
      var pitch = Math.atan2(horizLen, Math.abs(delta.y));

      var geo = new THREE.PlaneGeometry(1.0, len, 6, 16);
      var gPos = geo.attributes.position;
      for (var vi = 0; vi < gPos.count; vi++) {
        var lx = gPos.getX(vi);
        var ly = gPos.getY(vi);
        var fracDown = 0.5 - ly / len;
        var w = wTop + (wBot - wTop) * fracDown;
        var curveZ = Math.sin(fracDown * Math.PI) * 0.40 + (depthLayerOffset || 0);
        gPos.setXYZ(vi, lx * w, ly, curveZ);
      }
      geo.computeVertexNormals();
      geos.push(geo);

      var mesh = new THREE.Mesh(geo, fallMat);
      mesh.position.copy(midV);
      mesh.rotation.order = 'YXZ';
      mesh.rotation.y = yaw;
      mesh.rotation.x = -pitch;
      mesh.renderOrder = 1;
      group.add(mesh);
    }

    var sc = anchors.springCascade;
    // Double staggered veils create lush frothy mountain cascade depth!
    addCascadeRibbon(sc.upperTop, sc.upperBottom, sc.widthTop, sc.widthBottom, 0.0);
    addCascadeRibbon(sc.upperTop, sc.upperBottom, sc.widthTop * 0.72, sc.widthBottom * 0.85, 0.16);
    addCascadeRibbon(sc.overflowTop, sc.overflowBottom, sc.overflowWidthTop, sc.overflowWidthBottom, 0.0);

    // --- D. ANIMATED PLUNGE SPRAY MIST PUFFS ---
    var foamGeo = new THREE.PlaneGeometry(2.8, 2.0);
    geos.push(foamGeo);

    var foamSpots = [
      { x: -12.6, y: -0.95, z: -10.8, rotY: 0.35,  scale: 1.15, phase: 0.0 },
      { x: -12.1, y: -0.85, z: -11.3, rotY: -0.45, scale: 1.00, phase: 2.1 },
      { x: -13.1, y: -1.00, z: -10.3, rotY: 0.85,  scale: 0.95, phase: 4.2 }
    ];

    foamSpots.forEach(function (fs) {
      var fm = new THREE.MeshBasicMaterial({
        map: tex.foamNoiseTex,
        color: 0xe6f2fa,
        transparent: true,
        opacity: 0.50,
        depthWrite: false,
        side: THREE.DoubleSide
      });
      localMats.push(fm);
      var mesh = new THREE.Mesh(foamGeo, fm);
      mesh.position.set(fs.x, fs.y, fs.z);
      mesh.rotation.set(-0.68, fs.rotY, 0);
      mesh.scale.setScalar(fs.scale);
      mesh.renderOrder = 1;
      group.add(mesh);
      animState.sprayPuffs.push({ mesh: mesh, mat: fm, baseScale: fs.scale, baseY: fs.y, phase: fs.phase });
    });

    return group;
  }

  /* --------------------------------------------------------------------------
   * 3. STREAK-FREE VOLUMETRIC MONSOON CLOUD SEA (MEGH-SAGAR)
   *    • Horizontal Undulating Valley Cloud Carpets (ZERO Edge-On Streaks!)
   *    • Soft 1:1 Volumetric Cloud Pillow Clusters around Deep Flanks (r >= 28m!)
   * -------------------------------------------------------------------------- */
  function buildMonsoonCloudSea(THREE, tex, geos, localMats, animState) {
    var group = new THREE.Group();
    group.name = 'Megh_Shikhar_Monsoon_Cloud_Sea';

    // --- TIER A: HORIZONTAL VALLEY CLOUD-SEA BLANKETS (renderOrder = 0) ---
    // Gently undulating cloud canopies sitting deep in the valleys -> ZERO razor streaks from overhead!
    var carpetGeo = new THREE.PlaneGeometry(1.0, 1.0, 8, 8);
    carpetGeo.rotateX(-Math.PI * 0.5);
    var cpPos = carpetGeo.attributes.position;
    for (var i = 0; i < cpPos.count; i++) {
      var x = cpPos.getX(i), z = cpPos.getZ(i);
      var wave = Math.sin(x * 7.0) * Math.cos(z * 7.0) * 0.04;
      cpPos.setY(i, wave);
    }
    carpetGeo.computeVertexNormals();
    geos.push(carpetGeo);

    var prng = M.mulberry32(9311);
    var carpetSpecs = [
      { ang: -1.55, rad: 68,  y: -18.5, size: 112, op: 0.62 },
      { ang: -2.15, rad: 82,  y: -17.0, size: 118, op: 0.58 },
      { ang: -0.95, rad: 80,  y: -17.5, size: 116, op: 0.58 },
      { ang: -2.75, rad: 96,  y: -16.0, size: 122, op: 0.52 },
      { ang: -0.35, rad: 94,  y: -16.2, size: 120, op: 0.52 },
      { ang: 0.45,  rad: 84,  y: -18.0, size: 110, op: 0.50 },
      { ang: 1.55,  rad: 88,  y: -18.5, size: 115, op: 0.50 },
      { ang: 2.55,  rad: 86,  y: -17.8, size: 112, op: 0.50 },
      // Mid-elevation soft gorge vapor carpet framing the V-valley behind Anjana
      { ang: -1.58, rad: 48,  y: -11.5, size: 62,  op: 0.44 },
      { ang: -2.10, rad: 56,  y: -10.5, size: 58,  op: 0.40 },
      { ang: -1.05, rad: 54,  y: -10.8, size: 58,  op: 0.40 }
    ];

    carpetSpecs.forEach(function (cs, idx) {
      var cMat = new THREE.MeshBasicMaterial({
        map: tex.cloudSeaTex,
        color: 0xe6eff8,
        transparent: true,
        opacity: cs.op,
        depthWrite: false,
        side: THREE.DoubleSide
      });
      localMats.push(cMat);

      var mesh = new THREE.Mesh(carpetGeo, cMat);
      mesh.position.set(Math.cos(cs.ang) * cs.rad, cs.y, Math.sin(cs.ang) * cs.rad);
      mesh.scale.set(cs.size, 18.0, cs.size);
      mesh.rotation.y = idx * 0.85;
      mesh.renderOrder = 0;
      group.add(mesh);

      animState.clouds.push({
        mesh: mesh,
        mat: cMat,
        layer: 0,
        isCarpet: true,
        baseAngle: cs.ang,
        rad: cs.rad,
        baseY: cs.y,
        baseOpacity: cs.op,
        driftSpeed: 0.0045 + (idx % 3) * 0.0018,
        bobPhase: idx * 1.1
      });
    });

    // --- TIER B: SOFT 1:1 VOLUMETRIC CUMULUS CLOUD PILLOW CLUSTERS (renderOrder = 1) ---
    // Crossed + tilted soft 1:1 pillows sitting along distant mountain flanks (r=38..102m)
    var puffGeo = new THREE.PlaneGeometry(1.0, 1.0);
    geos.push(puffGeo);

    var clusterCount = 16;
    for (var k = 0; k < clusterCount; k++) {
      var ang = -Math.PI + (k / clusterCount) * Math.PI * 2 + (prng() - 0.5) * 0.25;
      var rad = 36 + prng() * 58;
      var cy = -13.5 + prng() * 7.2;
      var scale = 18 + prng() * 14;

      var cluster = new THREE.Group();
      cluster.position.set(Math.cos(ang) * rad, cy, Math.sin(ang) * rad); // True 3D midpoint!

      var pMat = new THREE.MeshBasicMaterial({
        map: tex.cloudPuffTex,
        color: 0xdce7f4,
        transparent: true,
        opacity: 0.34 + prng() * 0.14,
        depthWrite: false,
        side: THREE.DoubleSide
      });
      localMats.push(pMat);

      // Horizontal cap + softly tilted vertical puff (NO razor-sharp 2:1 edge-on streaks!)
      var cap = new THREE.Mesh(puffGeo, pMat);
      cap.rotation.x = -Math.PI * 0.5;
      cap.scale.set(scale, scale, 1.0);
      cap.renderOrder = 1;
      cluster.add(cap);

      var bill = new THREE.Mesh(puffGeo, pMat);
      bill.rotation.order = 'YXZ';
      bill.rotation.y = -ang + Math.PI * 0.5;
      bill.rotation.x = -0.25;
      bill.position.set(0, scale * 0.12, 0);
      bill.scale.set(scale * 0.92, scale * 0.72, 1.0);
      bill.renderOrder = 1;
      cluster.add(bill);

      group.add(cluster);

      animState.clouds.push({
        mesh: cluster,
        mat: pMat,
        layer: 1,
        isCarpet: false,
        baseAngle: ang,
        rad: rad,
        baseY: cy,
        baseOpacity: pMat.opacity,
        driftSpeed: 0.008 + prng() * 0.008,
        bobPhase: prng() * Math.PI * 2
      });
    }

    return group;
  }

  /* --------------------------------------------------------------------------
   * 4. ORGANIC GOLDEN-ANGLE DEODAR CEDARS & LUSH HIMALAYAN BURANS TREES
   * -------------------------------------------------------------------------- */
  function buildDeodarTree(THREE, mats, spot, geos, animState) {
    var tree = new THREE.Group();
    tree.position.set(spot.x, spot.y, spot.z);

    var prng = M.mulberry32(spot.seed || 7001);
    var sc = spot.scale || 1.25;

    var trunkH = 6.2 * sc;
    var trunkGeo = new THREE.CylinderGeometry(0.08 * sc, 0.34 * sc, trunkH + 0.9, 10, 6);
    var tPos = trunkGeo.attributes.position;
    for (var i = 0; i < tPos.count; i++) {
      var ty = tPos.getY(i);
      var frac = (ty + (trunkH + 0.9) * 0.5) / (trunkH + 0.9);
      tPos.setX(i, tPos.getX(i) + Math.sin(frac * Math.PI * 1.2) * 0.14 * sc);
    }
    trunkGeo.computeVertexNormals();
    geos.push(trunkGeo);

    var trunk = new THREE.Mesh(trunkGeo, mats.mountainBarkMat);
    trunk.position.set(0, trunkH * 0.5 - 0.35, 0);
    trunk.castShadow = true;
    trunk.receiveShadow = true;
    tree.add(trunk);

    var crownPivot = new THREE.Group();
    crownPivot.position.set(0, 1.25 * sc, 0);
    tree.add(crownPivot);

    var cardGeo = new THREE.PlaneGeometry(1.0, 1.0);
    geos.push(cardGeo);

    // 12 Dense Ascending Whorls twisted by Golden Angle (2.39996 rad) -> ZERO top-down grid spokes!
    var tiers = 12;
    var goldenAngle = 2.3999632;
    for (var t = 0; t < tiers; t++) {
      var frac = t / (tiers - 1);
      var yPos = frac * (trunkH * 0.85);
      var tierRadius = (1.92 - frac * 1.38) * sc;
      var fronds = t < 5 ? 6 : (t < 9 ? 5 : 4);
      var tierTwist = t * goldenAngle;

      for (var f = 0; f < fronds; f++) {
        var ang = tierTwist + (f / fronds) * Math.PI * 2 + (prng() - 0.5) * 0.42;
        var bough = new THREE.Mesh(cardGeo, mats.deodarFoliageMat);
        var bSize = tierRadius * (1.26 + prng() * 0.30);
        bough.scale.set(bSize, bSize * 0.94, 1.0);
        bough.position.set(
          Math.cos(ang) * tierRadius * (0.38 + prng() * 0.10),
          yPos + (prng() - 0.5) * 0.14 * sc,
          Math.sin(ang) * tierRadius * (0.38 + prng() * 0.10)
        );
        bough.rotation.order = 'YXZ';
        bough.rotation.y = -ang + Math.PI * 0.5;
        bough.rotation.x = 0.82 - frac * 0.22 + (prng() - 0.5) * 0.16;
        bough.rotation.z = (prng() - 0.5) * 0.24;
        bough.castShadow = true;
        bough.receiveShadow = true;
        crownPivot.add(bough);
      }

      // Inner horizontal needle cushion filler
      var filler = new THREE.Mesh(cardGeo, mats.deodarFoliageMat);
      var fSize = tierRadius * 1.50;
      filler.scale.set(fSize, fSize, 1.0);
      filler.position.set(0, yPos + 0.06 * sc, 0);
      filler.rotation.x = -Math.PI * 0.48 + (prng() - 0.5) * 0.16;
      filler.rotation.z = prng() * Math.PI * 2;
      filler.castShadow = true;
      filler.receiveShadow = true;
      crownPivot.add(filler);
    }

    for (var s = 0; s < 3; s++) {
      var spire = new THREE.Mesh(cardGeo, mats.deodarFoliageMat);
      spire.scale.set(0.95 * sc, 1.25 * sc, 1.0);
      spire.position.set(0, trunkH * 0.87, 0);
      spire.rotation.y = (s / 3) * Math.PI + prng() * 0.4;
      spire.castShadow = true;
      crownPivot.add(spire);
    }

    animState.treeSwings.push({ pivot: crownPivot, strength: 1.0, phase: prng() * Math.PI * 2 });
    return tree;
  }

  function buildBuransTree(THREE, mats, spot, geos, animState) {
    var tree = new THREE.Group();
    tree.position.set(spot.x, spot.y, spot.z);

    var prng = M.mulberry32(spot.seed || 7201);
    var sc = spot.scale || 1.15;

    var limbSpecs = [
      { leanX: -0.34, leanZ: 0.22, h: 3.1 * sc, r: 0.16 * sc },
      { leanX:  0.32, leanZ: -0.18, h: 3.4 * sc, r: 0.18 * sc },
      { leanX:  0.05, leanZ: 0.34, h: 2.8 * sc, r: 0.14 * sc }
    ];

    var crownPivot = new THREE.Group();
    crownPivot.position.set(0, 1.1 * sc, 0);
    tree.add(crownPivot);

    var cardGeo = new THREE.PlaneGeometry(1.0, 1.0);
    geos.push(cardGeo);

    limbSpecs.forEach(function (ls, li) {
      var lGeo = new THREE.CylinderGeometry(ls.r * 0.44, ls.r, ls.h + 0.7, 8, 5);
      var lPos = lGeo.attributes.position;
      for (var i = 0; i < lPos.count; i++) {
        var ly = lPos.getY(i);
        var frac = clamp01((ly + (ls.h + 0.7) * 0.5) / (ls.h + 0.7));
        lPos.setX(i, lPos.getX(i) + frac * frac * ls.leanX * 1.45 * sc);
        lPos.setZ(i, lPos.getZ(i) + frac * frac * ls.leanZ * 1.45 * sc);
      }
      lGeo.computeVertexNormals();
      geos.push(lGeo);

      var limb = new THREE.Mesh(lGeo, mats.mountainBarkMat);
      limb.position.set(0, ls.h * 0.5 - 0.35, 0);
      limb.castShadow = true;
      limb.receiveShadow = true;
      tree.add(limb);

      var tipX = ls.leanX * 1.45 * sc;
      var tipY = ls.h - 1.1 * sc;
      var tipZ = ls.leanZ * 1.45 * sc;

      for (var c = 0; c < 5; c++) {
        var ang = (c / 5) * Math.PI * 2 + li * 0.9 + prng() * 0.45;
        var bSize = (1.68 + prng() * 0.55) * sc;
        var bCard = new THREE.Mesh(cardGeo, mats.buransFoliageMat);
        bCard.scale.set(bSize, bSize * 0.95, 1.0);
        bCard.position.set(
          tipX + Math.cos(ang) * 0.46 * sc,
          tipY + (prng() - 0.35) * 0.48 * sc,
          tipZ + Math.sin(ang) * 0.46 * sc
        );
        bCard.rotation.order = 'YXZ';
        bCard.rotation.y = ang;
        bCard.rotation.x = -0.32 + (prng() - 0.5) * 0.40;
        bCard.castShadow = true;
        bCard.receiveShadow = true;
        crownPivot.add(bCard);
      }
    });

    for (var m = 0; m < 4; m++) {
      var cap = new THREE.Mesh(cardGeo, mats.buransFoliageMat);
      var cSize = 1.98 * sc;
      cap.scale.set(cSize, cSize, 1.0);
      cap.position.set((prng() - 0.5) * 0.6 * sc, 1.75 * sc + (prng() - 0.5) * 0.3 * sc, (prng() - 0.5) * 0.6 * sc);
      cap.rotation.x = -0.95 + (prng() - 0.5) * 0.38;
      cap.rotation.y = (m / 4) * Math.PI * 2 + prng() * 0.35;
      cap.castShadow = true;
      cap.receiveShadow = true;
      crownPivot.add(cap);
    }

    animState.treeSwings.push({ pivot: crownPivot, strength: 1.25, phase: prng() * Math.PI * 2 });
    return tree;
  }

  /* --------------------------------------------------------------------------
   * 5. MERGED TRAVELLING-WAVE BOTANICAL MEADOW CLUSTERS (~380 TUFTS!) + FERNS
   * -------------------------------------------------------------------------- */
  function buildMergedTuftClusterGeometry(THREE, tufts) {
    var positions = [];
    var normals = [];
    var uvs = [];
    var indices = [];
    var vOffset = 0;

    for (var t = 0; t < tufts.length; t++) {
      var tf = tufts[t];
      var planes = 3;
      for (var p = 0; p < planes; p++) {
        var ang = tf.yaw + (p / planes) * Math.PI;
        var ca = Math.cos(ang), sa = Math.sin(ang);
        var hw = tf.w * 0.5;
        var h = tf.h;
        var lean = tf.lean;

        var x0 = tf.x - ca * hw, z0 = tf.z - sa * hw;
        var x1 = tf.x + ca * hw, z1 = tf.z + sa * hw;
        var tx0 = x0 + lean, tz0 = z0 + lean * 0.35;
        var tx1 = x1 + lean, tz1 = z1 + lean * 0.35;

        positions.push(
          x0, tf.y - 0.06, z0,
          x1, tf.y - 0.06, z1,
          tx1, tf.y + h, tz1,
          tx0, tf.y + h, tz0
        );
        normals.push(0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0);
        uvs.push(0, 0, 1, 0, 1, 1, 0, 1);
        indices.push(vOffset, vOffset + 1, vOffset + 2, vOffset, vOffset + 2, vOffset + 3);
        vOffset += 4;
      }
    }

    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    return geo;
  }

  function buildAlpineMeadowsAndFerns(THREE, mats, anchors, geos, animState) {
    var group = new THREE.Group();
    group.name = 'Megh_Shikhar_Alpine_Meadows';
    var prng = M.mulberry32(9511);

    anchors.meadowSpots.forEach(function (spot, sIdx) {
      var subCount = 3;
      for (var sb = 0; sb < subCount; sb++) {
        var subAng = (sb / subCount) * Math.PI * 2 + sIdx * 0.4;
        var subDist = spot.r * 0.36;
        var cx = spot.x + Math.cos(subAng) * subDist;
        var cz = spot.z + Math.sin(subAng) * subDist;

        var grassTufts = [];
        var flowerTufts = [];
        var tuftsPerSub = Math.ceil(spot.density / subCount);

        for (var k = 0; k < tuftsPerSub; k++) {
          var a = prng() * Math.PI * 2;
          var r = Math.sqrt(prng()) * 0.96;
          var isFlower = spot.flowers && (k % 3 === 0);
          var tuft = {
            x: Math.cos(a) * r,
            y: (prng() - 0.5) * 0.06,
            z: Math.sin(a) * r,
            w: 0.48 + prng() * 0.26,
            h: 0.38 + prng() * 0.28, // Taller lush rim wildflowers visible in Eye-Level Hero Shots!
            yaw: prng() * Math.PI,
            lean: (prng() - 0.3) * 0.07
          };
          if (isFlower) flowerTufts.push(tuft);
          else grassTufts.push(tuft);
        }

        var clusterPivot = new THREE.Group();
        clusterPivot.position.set(cx, spot.y, cz);

        if (grassTufts.length > 0) {
          var gGeo = buildMergedTuftClusterGeometry(THREE, grassTufts);
          geos.push(gGeo);
          var gMesh = new THREE.Mesh(gGeo, mats.alpineGrassMat);
          gMesh.receiveShadow = true;
          clusterPivot.add(gMesh);
        }
        if (flowerTufts.length > 0) {
          var fGeo = buildMergedTuftClusterGeometry(THREE, flowerTufts);
          geos.push(fGeo);
          var fMesh = new THREE.Mesh(fGeo, mats.wildflowerMat);
          fMesh.receiveShadow = true;
          clusterPivot.add(fMesh);
        }

        group.add(clusterPivot);
        animState.meadowClusters.push({
          pivot: clusterPivot,
          phase: cx * 0.32 + cz * 0.22 + prng() * 0.8
        });
      }
    });

    var fernGeo = new THREE.PlaneGeometry(1.5, 1.8);
    fernGeo.translate(0, -0.82, 0);
    geos.push(fernGeo);

    anchors.cliffFernSpots.forEach(function (cf, idx) {
      var fg = new THREE.Group();
      fg.position.set(cf.x, cf.y, cf.z);
      fg.rotation.y = cf.rotY;

      var fMesh = new THREE.Mesh(fernGeo, mats.cliffFernMat);
      fMesh.scale.setScalar(cf.scale || 1.25);
      fMesh.rotation.x = 0.24;
      fMesh.receiveShadow = true;
      fg.add(fMesh);

      group.add(fg);
      animState.hangingFerns.push({ mesh: fMesh, phase: idx * 0.95 });
    });

    return group;
  }

  /* --------------------------------------------------------------------------
   * 6. SOARING HIMALAYAN MOUNTAIN HAWKS CIRCLING OVER THE DEEP V-GORGE
   * -------------------------------------------------------------------------- */
  function buildSoaringMountainHawks(THREE, geos, localMats, animState) {
    var group = new THREE.Group();
    group.name = 'Megh_Shikhar_Mountain_Hawks';

    var hawkMat = new THREE.MeshStandardMaterial({
      color: 0x242224,
      roughness: 0.78,
      metalness: 0.05,
      side: THREE.DoubleSide
    });
    localMats.push(hawkMat);

    var bodyGeo = new THREE.ConeGeometry(0.06, 0.42, 6);
    bodyGeo.rotateX(Math.PI * 0.5);
    var wingGeo = new THREE.BufferGeometry();
    wingGeo.setAttribute('position', new THREE.Float32BufferAttribute([
      0.0, 0.0, 0.14,
      0.0, 0.0, -0.10,
      0.48, 0.04, -0.04,
      0.0, 0.0, 0.14,
      0.48, 0.04, -0.04,
      0.66, 0.06, -0.14
    ], 3));
    wingGeo.computeVertexNormals();
    geos.push(bodyGeo, wingGeo);

    var hawkSpecs = [
      { rad: 34, cx: 0, cz: -46, y: -5.5,  speed: 0.16, phase: 0.4, scale: 1.15 },
      { rad: 42, cx: 0, cz: -52, y: -9.0,  speed: 0.13, phase: 2.3, scale: 1.08 },
      { rad: 38, cx: 0, cz: -44, y: 12.5,  speed: 0.19, phase: 1.5, scale: 0.96 },
      { rad: 46, cx: 0, cz: -58, y: 8.5,   speed: 0.14, phase: 4.1, scale: 1.10 }
    ];

    hawkSpecs.forEach(function (hs) {
      var hg = new THREE.Group();
      hg.scale.setScalar(hs.scale);

      var body = new THREE.Mesh(bodyGeo, hawkMat);
      hg.add(body);

      var wingR = new THREE.Mesh(wingGeo, hawkMat);
      var wingL = new THREE.Mesh(wingGeo, hawkMat);
      wingL.scale.x = -1;
      hg.add(wingR, wingL);

      group.add(hg);
      animState.hawks.push({
        group: hg,
        wingL: wingL,
        wingR: wingR,
        rad: hs.rad,
        cx: hs.cx,
        cz: hs.cz,
        baseY: hs.y,
        speed: hs.speed,
        phase: hs.phase
      });
    });

    return group;
  }

  /* --------------------------------------------------------------------------
   * 7. MASTER BUILDER + MOOD TINTING + WIND-PHYSICS UPDATE
   * -------------------------------------------------------------------------- */
  function build(THREE, texKit, anchors) {
    var root = new THREE.Group();
    root.name = 'Megh_Shikhar_Clouds_Water_Flora';
    var geos = [];
    var localMats = [];
    var mats = texKit.mats;
    var tex = texKit.tex;

    var animState = {
      waterMat: null,
      fallMat: null,
      sprayPuffs: [],
      clouds: [],
      treeSwings: [],
      meadowClusters: [],
      hangingFerns: [],
      hawks: []
    };

    root.add(buildValleyWaterAndCascade(THREE, tex, anchors, geos, localMats, animState));
    root.add(buildMonsoonCloudSea(THREE, tex, geos, localMats, animState));

    var treeGroup = new THREE.Group();
    treeGroup.name = 'Megh_Shikhar_Deodars_And_Burans';
    anchors.treeSpots.forEach(function (sp) {
      if (sp.type === 'deodar') {
        treeGroup.add(buildDeodarTree(THREE, mats, sp, geos, animState));
      } else {
        treeGroup.add(buildBuransTree(THREE, mats, sp, geos, animState));
      }
    });
    root.add(treeGroup);

    root.add(buildAlpineMeadowsAndFerns(THREE, mats, anchors, geos, animState));
    root.add(buildSoaringMountainHawks(THREE, geos, localMats, animState));

    function setMoodPalette(moodKey) {
      var isVayu = moodKey === 'vayudev_gale';
      var isEclipse = moodKey === 'shraap_eclipse';

      if (animState.waterMat) {
        animState.waterMat.uniforms.uDeepColor.value.setHex(isEclipse ? 0x0a1720 : (isVayu ? 0x0d363e : 0x10272f));
        animState.waterMat.uniforms.uMidColor.value.setHex(isEclipse ? 0x183242 : (isVayu ? 0x1f5e62 : 0x1f4954));
        animState.waterMat.uniforms.uSkyColor.value.setHex(isEclipse ? 0x48607a : (isVayu ? 0x90dbd0 : 0x88b8dc));
      }

      if (animState.fallMat) {
        animState.fallMat.uniforms.uWaterTint.value.setHex(isEclipse ? 0x4d6e86 : (isVayu ? 0x7ad4ca : 0x7cb4cc));
        animState.fallMat.uniforms.uFoamTint.value.setHex(isEclipse ? 0xacc2d6 : 0xf0f7ff);
      }

      for (var i = 0; i < animState.clouds.length; i++) {
        var cl = animState.clouds[i];
        if (isEclipse) {
          cl.mat.color.setHex(cl.layer === 0 ? 0x4b5972 : 0x5c6d8c);
          cl.mat.opacity = Math.min(0.86, cl.baseOpacity + 0.14);
        } else if (isVayu) {
          cl.mat.color.setHex(cl.layer === 0 ? 0xc2e6e8 : 0xd2f2f0);
          cl.mat.opacity = cl.baseOpacity;
        } else {
          cl.mat.color.setHex(cl.layer === 0 ? 0xe6eff8 : 0xdce7f4);
          cl.mat.opacity = cl.baseOpacity;
        }
      }
    }

    function update(timeSec, windIntensity) {
      var t = timeSec || 0;
      var w = windIntensity !== undefined ? windIntensity : 0.28;

      if (animState.waterMat) {
        animState.waterMat.uniforms.uTime.value = t;
        animState.waterMat.uniforms.uWind.value = w;
      }
      if (animState.fallMat) {
        animState.fallMat.uniforms.uTime.value = t;
        animState.fallMat.uniforms.uWind.value = w;
      }

      for (var sp = 0; sp < animState.sprayPuffs.length; sp++) {
        var sf = animState.sprayPuffs[sp];
        var pulse = Math.sin(t * 2.4 + sf.phase) * 0.12;
        sf.mesh.scale.setScalar(sf.baseScale * (1.0 + pulse + w * 0.14));
        sf.mesh.position.y = sf.baseY + Math.cos(t * 2.1 + sf.phase) * 0.08;
      }

      var windBoost = 1.0 + w * 2.5;
      for (var c = 0; c < animState.clouds.length; c++) {
        var cl = animState.clouds[c];
        var ang = cl.baseAngle + t * cl.driftSpeed * windBoost;
        cl.mesh.position.set(
          Math.cos(ang) * cl.rad,
          cl.baseY + Math.sin(t * 0.42 + cl.bobPhase) * (cl.isCarpet ? 0.28 : (0.42 + w * 0.32)),
          Math.sin(ang) * cl.rad
        );
        if (!cl.isCarpet) {
          cl.mesh.rotation.y = -ang + Math.PI * 0.5;
        }
      }

      var treeFreq = 1.45 + w * 1.9;
      var treeAmp = 0.018 + w * 0.065;
      for (var tr = 0; tr < animState.treeSwings.length; tr++) {
        var ts = animState.treeSwings[tr];
        ts.pivot.rotation.z = (-0.015 - w * 0.045) + Math.sin(t * treeFreq + ts.phase) * treeAmp * ts.strength;
        ts.pivot.rotation.x = Math.cos(t * (treeFreq * 0.78) + ts.phase) * treeAmp * 0.48 * ts.strength;
      }

      var grassFreq = 2.1 + w * 3.4;
      var grassAmp = 0.042 + w * 0.135;
      for (var gr = 0; gr < animState.meadowClusters.length; gr++) {
        var mc = animState.meadowClusters[gr];
        var gust = Math.sin(t * grassFreq - mc.phase) * 0.65 + Math.cos(t * (grassFreq * 1.55) + mc.phase * 0.7) * 0.35;
        mc.pivot.rotation.z = (-0.02 - w * 0.08) + gust * grassAmp;
        mc.pivot.rotation.x = Math.sin(t * (grassFreq * 0.85) + mc.phase) * grassAmp * 0.42;
      }

      for (var hf = 0; hf < animState.hangingFerns.length; hf++) {
        var fn = animState.hangingFerns[hf];
        fn.mesh.rotation.z = Math.sin(t * (1.8 + w * 2.5) + fn.phase) * (0.04 + w * 0.14);
      }

      for (var hk = 0; hk < animState.hawks.length; hk++) {
        var hw = animState.hawks[hk];
        var a = hw.phase + t * hw.speed;
        var hx = hw.cx + Math.cos(a) * hw.rad;
        var hz = hw.cz + Math.sin(a) * hw.rad;
        var hy = hw.baseY + Math.sin(t * 0.65 + hw.phase) * 1.6;
        hw.group.position.set(hx, hy, hz);
        hw.group.rotation.y = -a;
        hw.group.rotation.z = 0.24;

        var flap = Math.sin(t * 6.5 + hw.phase) * Math.max(0.0, Math.sin(t * 0.85 + hw.phase));
        hw.wingR.rotation.z = 0.08 + flap * 0.46;
        hw.wingL.rotation.z = -0.08 - flap * 0.46;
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
   * 8. REGISTER SUBMODULE (Acode HTTP + MT Manager Auto-Loader Compatible!)
   * -------------------------------------------------------------------------- */
  var api = {
    version: '2.0.0',
    build: build
  };

  STUDIO._MeghCloudsFlora = api;

  if (typeof STUDIO.registerModule === 'function') {
    STUDIO.registerModule('world_04d_megh_clouds_flora', api);
  } else if (STUDIO.events && typeof STUDIO.events.emit === 'function') {
    STUDIO.events.emit('module:registered', { id: 'world_04d_megh_clouds_flora', module: api });
  }
})(window);