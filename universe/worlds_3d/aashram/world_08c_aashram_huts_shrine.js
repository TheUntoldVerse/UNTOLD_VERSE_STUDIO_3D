/* ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO
 * WORLD #8: VEDIC RISHI TAPOVAN AASHRAM
 * FILE 3 OF 5: world_08c_aashram_huts_shrine.js (v2.0 — Volumetric Agni & Huts)
 * ----------------------------------------------------------------------------
 * Path: universe/worlds_3d/aashram/world_08c_aashram_huts_shrine.js
 * Namespace: STUDIO._AashramHuts
 *
 * v2.0 REALISTIC ARCHITECTURAL & FIRE UPGRADES:
 *   • 4 Carved Timber Chowkis + Kusha Mats facing SQUARELY INWARD toward the
 *     Havan-Kund center (North, South, East, West — jaise log Yajna ke liye
 *     baithne wale hon!), complete w/ brass puja thalis & Granth book!
 *   • REALISTIC VOLUMETRIC AGNI FIRE SHADER (ZERO rigid orange cones!):
 *     Crossed turbulent FBM flame tongues (AdditiveBlending, renderOrder = 1,
 *     lin3(), ZERO pow(0,y)!) + glowing Samidha coals + 28 upward-floating
 *     spark embers + diagonal wind-blown Yajna smoke wisps!
 *   • Clean Mud-Plaster Roof Gables (hutGableMudMat -> ZERO upper red stripe!)
 *   • Thick Cushioned Straw Thatch Roofs w/ Slope-Aligned Natural Straw Tips
 *     (ZERO flat cut-paper fringe curtain!)
 *   • Lush Deep-Green Banyan Canopy (castShadow = false -> ZERO shadow-box!)
 *   • Clean Courtyard Shilalekh: 'T H E   U N T O L D   V E R S E' (ZERO ✦!)
 * ============================================================================ */
(function (global) {
  'use strict';

  var STUDIO = global.UNTOLD_STUDIO;
  if (!STUDIO) {
    throw new Error('[world_08c_aashram_huts_shrine] UNTOLD_STUDIO core not loaded!');
  }
  var M = STUDIO.MathKit;

  function clamp01(v) {
    return v < 0 ? 0 : (v > 1 ? 1 : v);
  }

  function wrapPositive(val, span) {
    return ((val % span) + span) % span;
  }

  /* --------------------------------------------------------------------------
   * 1. REALISTIC TURBULENT VOLUMETRIC AGNI FLAME SHADER (ADRENO 650 SAFE!)
   * -------------------------------------------------------------------------- */
  function createRealisticFireMaterial(THREE, lin3) {
    var colCore = lin3(1.00, 0.96, 0.68);
    var colMid = lin3(1.00, 0.46, 0.06);
    var colTip = lin3(0.86, 0.14, 0.02);

    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uWind: { value: 1.0 },
        uCoreCol: { value: new THREE.Vector3(colCore[0], colCore[1], colCore[2]) },
        uMidCol: { value: new THREE.Vector3(colMid[0], colMid[1], colMid[2]) },
        uTipCol: { value: new THREE.Vector3(colTip[0], colTip[1], colTip[2]) }
      },
      vertexShader: [
        'varying vec2 vUv;',
        'uniform float uTime;',
        'uniform float uWind;',
        'void main() {',
        '  vUv = uv;',
        '  vec3 p = position;',
        '  float h = clamp(uv.y, 0.0, 1.0);',
        '  // Gentle natural wind lean & flame tip dance',
        '  p.x += h * h * (0.14 * uWind + sin(uTime * 6.5 + h * 5.0) * 0.08 * uWind);',
        '  p.z += h * h * (0.08 * uWind + cos(uTime * 5.8 + h * 4.5) * 0.06);',
        '  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);',
        '}'
      ].join('\n'),
      fragmentShader: [
        'varying vec2 vUv;',
        'uniform float uTime;',
        'uniform vec3 uCoreCol;',
        'uniform vec3 uMidCol;',
        'uniform vec3 uTipCol;',
        '',
        'float hash21(vec2 p) {',
        '  p = fract(p * vec2(127.1, 311.7));',
        '  p += dot(p, p + 34.23);',
        '  return fract(p.x * p.y);',
        '}',
        'float noise2(vec2 p) {',
        '  vec2 i = floor(p);',
        '  vec2 f = fract(p);',
        '  vec2 u = f * f * (3.0 - 2.0 * f);',
        '  return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),',
        '             mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x), u.y);',
        '}',
        'float fbmFlame(vec2 p) {',
        '  float s = 0.0;',
        '  s += 0.55 * noise2(p);',
        '  s += 0.30 * noise2(p * 2.1 + vec2(1.7, 3.1));',
        '  s += 0.15 * noise2(p * 4.2 - vec2(2.3, 1.9));',
        '  return s;',
        '}',
        'void main() {',
        '  float y = clamp(vUv.y, 0.0, 1.0);',
        '  float x = (vUv.x - 0.5) * 2.0;',
        '  // Taper flame envelope smoothly from wide base to slender licking tongues',
        '  float widthEnv = clamp(1.0 - y * 0.78, 0.14, 1.0);',
        '  float xDist = abs(x) / widthEnv;',
        '  float radial = clamp(1.0 - xDist, 0.0, 1.0);',
        '  radial = radial * radial;',
        '',
        '  float turb = fbmFlame(vec2(vUv.x * 4.5, vUv.y * 3.4 - uTime * 3.2));',
        '  float turb2 = fbmFlame(vec2(vUv.x * 7.2 + 2.1, vUv.y * 5.2 - uTime * 4.4));',
        '  float licks = radial * (0.55 + 0.85 * turb) - y * 0.52 + (turb2 - 0.5) * 0.25;',
        '  float mask = smoothstep(0.06, 0.48, licks) * smoothstep(0.0, 0.14, y) * smoothstep(1.0, 0.62, y);',
        '',
        '  float coreMask = smoothstep(0.45, 0.85, licks) * (1.0 - smoothstep(0.08, 0.58, y));',
        '  vec3 col = mix(uTipCol, uMidCol, smoothstep(0.12, 0.56, licks));',
        '  col = mix(col, uCoreCol, coreMask);',
        '  float intensity = mask * (1.05 + coreMask * 0.35);',
        '  gl_FragColor = vec4(clamp(col * intensity, 0.0, 1.38), clamp(mask, 0.0, 1.0));',
        '}'
      ].join('\n')
    });
  }

  /* --------------------------------------------------------------------------
   * 2. TAPERED BARK TRUNK / BRANCH & CANOPY BOUGH CLUSTER BUILDERS
   * -------------------------------------------------------------------------- */
  function buildTaperedBranchGeometry(THREE, curve, tubularSegs, radialSegs, rStart, rEnd, buttressFlare, seed) {
    var frames = curve.computeFrenetFrames(tubularSegs, false);
    var positions = [], uvs = [], indices = [];
    var prng = M.mulberry32(seed || 9001);
    var lobePhase = prng() * Math.PI * 2;
    var lobeCount = 4 + Math.floor(prng() * 2);

    var p = new THREE.Vector3(), normal = new THREE.Vector3(), binormal = new THREE.Vector3(), vertex = new THREE.Vector3();

    for (var i = 0; i <= tubularSegs; i++) {
      var t = i / tubularSegs;
      curve.getPointAt(t, p);
      normal.copy(frames.normals[i]);
      binormal.copy(frames.binormals[i]);

      var baseR = rStart + (rEnd - rStart) * Math.pow(t, 0.80);
      var flareFactor = buttressFlare > 0 ? Math.pow(clamp01(1.0 - t / 0.26), 2.0) * buttressFlare : 0.0;

      for (var j = 0; j <= radialSegs; j++) {
        var v = j / radialSegs;
        var theta = v * Math.PI * 2;
        var sin = Math.sin(theta), cos = Math.cos(theta);
        var rootRib = 1.0 + flareFactor * (0.45 + 0.55 * Math.max(0, Math.cos(theta * lobeCount + lobePhase)));
        var barkWobble = 1.0 + Math.sin(theta * 3.0 + t * 9.5 + lobePhase) * 0.06;
        var radius = baseR * rootRib * barkWobble;

        vertex.copy(p).addScaledVector(normal, radius * cos).addScaledVector(binormal, radius * sin);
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
        indices.push(a, b, d, b, c, d);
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
    var positions = [], normals = [], uvs = [], indices = [];
    var vOffset = 0;
    var q = new THREE.Quaternion(), e = new THREE.Euler(), m4 = new THREE.Matrix4();
    var vPos = new THREE.Vector3(), vNrm = new THREE.Vector3();
    var baseVerts = [[-0.5, -0.5, 0], [0.5, -0.5, 0], [0.5, 0.5, 0], [-0.5, 0.5, 0]];
    var baseUvs = [[0, 0], [1, 0], [1, 1], [0, 1]];

    for (var k = 0; k < cardsCount; k++) {
      var yaw = (k / cardsCount) * Math.PI * 1.9 + (prng() - 0.5) * 0.45;
      var tilt = (k % 3 === 0) ? (-0.78 - prng() * 0.42) : (-0.28 + (prng() - 0.5) * 0.46);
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
        vPos.set(baseVerts[vi][0] * sx, baseVerts[vi][1] * sy, 0).applyMatrix4(m4);
        positions.push(vPos.x + ox, vPos.y + oy, vPos.z + oz);
        vNrm.set((vPos.x + ox) * 0.45, Math.max(0.35, vPos.y + oy + radiusY * 0.4), (vPos.z + oz) * 0.45).normalize();
        normals.push(vNrm.x, vNrm.y, vNrm.z);
        uvs.push(baseUvs[vi][0], baseUvs[vi][1]);
      }
      indices.push(vOffset, vOffset + 1, vOffset + 2, vOffset, vOffset + 2, vOffset + 3);
      vOffset += 4;
    }

    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    return geo;
  }

  /* --------------------------------------------------------------------------
   * 3. STACKED FIREWOOD & EARTHEN MITTI-KA-MATKA PROP BUILDERS
   * -------------------------------------------------------------------------- */
  function buildFirewoodStack(THREE, pos, rotY, mats, geos, logCount) {
    var g = new THREE.Group();
    g.position.set(pos.x, pos.y, pos.z);
    g.rotation.y = rotY || 0;

    var logGeo = new THREE.CylinderGeometry(0.068, 0.074, 0.92, 7);
    logGeo.rotateX(Math.PI * 0.5);
    var endCapGeo = new THREE.CircleGeometry(0.068, 7);
    geos.push(logGeo, endCapGeo);

    var prng = M.mulberry32(8301 + Math.round((pos.x + pos.z) * 10));
    var rows = [4, 3, 2];
    var placed = 0;
    for (var r = 0; r < rows.length && placed < (logCount || 9); r++) {
      var cols = rows[r];
      for (var c = 0; c < cols && placed < (logCount || 9); c++) {
        var lx = (c - (cols - 1) * 0.5) * 0.14 + (prng() - 0.5) * 0.015;
        var ly = 0.07 + r * 0.115;
        var lm = new THREE.Mesh(logGeo, mats.woodlandBarkMat);
        lm.position.set(lx, ly, (prng() - 0.5) * 0.05);
        lm.rotation.y = (prng() - 0.5) * 0.06;
        lm.castShadow = true;
        lm.receiveShadow = true;
        g.add(lm);

        var capF = new THREE.Mesh(endCapGeo, mats.woodCutEndMat);
        capF.position.set(lx, ly, 0.462);
        g.add(capF);
        placed++;
      }
    }
    return g;
  }

  function buildTerracottaMatka(THREE, scale, mats, geos) {
    var pts = [
      new THREE.Vector2(0.01, 0.0),
      new THREE.Vector2(0.11, 0.02),
      new THREE.Vector2(0.22, 0.18),
      new THREE.Vector2(0.20, 0.30),
      new THREE.Vector2(0.10, 0.38),
      new THREE.Vector2(0.13, 0.43),
      new THREE.Vector2(0.11, 0.43),
      new THREE.Vector2(0.08, 0.38)
    ];
    var geo = new THREE.LatheGeometry(pts, 18);
    geos.push(geo);
    var m = new THREE.Mesh(geo, mats.terracottaMat);
    m.scale.setScalar(scale || 1.0);
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  }

  /* --------------------------------------------------------------------------
   * 4. REALISTIC PARNA-KUTI HUT (CLEAN GABLE UVs + THICK STRAW THATCH ROOF!)
   * -------------------------------------------------------------------------- */
  function buildParnaKutiHut(THREE, cfg, mats, utils, geos, localMats, porchLights, porchFlames) {
    var g = new THREE.Group();
    g.position.set(cfg.x, cfg.y, cfg.z);
    g.rotation.y = cfg.rotY || 0;
    g.scale.setScalar(cfg.scale || 1.08);

    // 1. Terracotta Geru Plinth w/ Mandana Trim + Front Steps
    var plinthGeo = new THREE.BoxGeometry(6.8, 0.44, 5.0);
    var stepTopGeo = new THREE.BoxGeometry(1.7, 0.22, 0.45);
    var stepBotGeo = new THREE.BoxGeometry(1.9, 0.14, 0.45);
    geos.push(plinthGeo, stepTopGeo, stepBotGeo);

    var plinth = new THREE.Mesh(plinthGeo, mats.hutPlinthMat);
    plinth.position.set(0, 0.22, 0.25);
    plinth.castShadow = true; plinth.receiveShadow = true;
    g.add(plinth);

    var step1 = new THREE.Mesh(stepTopGeo, mats.hutPlinthMat);
    step1.position.set(0, 0.18, 2.95); step1.castShadow = true;
    var step2 = new THREE.Mesh(stepBotGeo, mats.hutPlinthMat);
    step2.position.set(0, 0.07, 3.35);
    g.add(step1, step2);

    // 2. Main Mud-Plaster Walls + Clean Plain Mud Gables (ZERO upper red stripe!)
    var wallGeo = new THREE.BoxGeometry(6.0, 2.55, 3.35);
    geos.push(wallGeo);
    var walls = new THREE.Mesh(wallGeo, mats.hutWallMat);
    walls.position.set(0, 0.44 + 1.275, -0.35);
    walls.castShadow = true; walls.receiveShadow = true;
    g.add(walls);

    var gableShape = new THREE.Shape();
    gableShape.moveTo(-1.675, 0);
    gableShape.lineTo(1.675, 0);
    gableShape.lineTo(0, 1.55);
    gableShape.closePath();
    var gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: 6.0, bevelEnabled: false });
    gableGeo.rotateY(Math.PI * 0.5);
    gableGeo.translate(-3.0, 0.44 + 2.55, -0.35);
    utils.recomputeBoxProjectedUVs(THREE, gableGeo, 0.30);
    geos.push(gableGeo);
    var gableWalls = new THREE.Mesh(gableGeo, mats.hutGableMudMat);
    g.add(gableWalls);

    // 3. Recessed Timber Doorway & Slatted Wooden Windows
    var doorFrameGeo = new THREE.BoxGeometry(1.18, 1.98, 0.14);
    var doorPanelGeo = new THREE.BoxGeometry(0.96, 1.88, 0.08);
    var winFrameGeo = new THREE.BoxGeometry(0.98, 0.88, 0.12);
    var winDarkGeo = new THREE.BoxGeometry(0.80, 0.70, 0.08);
    geos.push(doorFrameGeo, doorPanelGeo, winFrameGeo, winDarkGeo);

    var doorFrame = new THREE.Mesh(doorFrameGeo, mats.carvedTimberMat);
    doorFrame.position.set(0, 0.44 + 0.99, 1.33);
    var doorPanel = new THREE.Mesh(doorPanelGeo, localMats.deepDoorMat);
    doorPanel.position.set(0, 0.44 + 0.95, 1.34);
    g.add(doorFrame, doorPanel);

    [
      { x: -1.75, y: 1.85, z: 1.33, ry: 0 },
      { x: 1.75,  y: 1.85, z: 1.33, ry: 0 },
      { x: -3.02, y: 1.85, z: -0.35, ry: Math.PI * 0.5 },
      { x: 3.02,  y: 1.85, z: -0.35, ry: Math.PI * 0.5 }
    ].forEach(function (wn) {
      var wf = new THREE.Mesh(winFrameGeo, mats.carvedTimberMat);
      wf.position.set(wn.x, wn.y, wn.z); wf.rotation.y = wn.ry;
      var wd = new THREE.Mesh(winDarkGeo, mats.darkWindowShutterMat);
      wd.position.set(wn.x + (wn.ry ? Math.sign(wn.x) * 0.02 : 0), wn.y, wn.z + (wn.ry ? 0 : 0.02));
      wd.rotation.y = wn.ry;
      g.add(wf, wd);
    });

    // 4. Carved Timber Veranda Pillars, Beams & Porch Bench
    var postGeo = new THREE.CylinderGeometry(0.085, 0.105, 2.38, 10);
    var beamGeo = new THREE.BoxGeometry(6.6, 0.14, 0.14);
    geos.push(postGeo, beamGeo);

    [-2.85, -1.05, 1.05, 2.85].forEach(function (px) {
      var post = new THREE.Mesh(postGeo, mats.carvedTimberMat);
      post.position.set(px, 0.44 + 1.19, 2.48);
      post.castShadow = true;
      g.add(post);
    });
    var topBeam = new THREE.Mesh(beamGeo, mats.carvedTimberMat);
    topBeam.position.set(0, 0.44 + 2.36, 2.48);
    g.add(topBeam);

    var benchTopGeo = new THREE.BoxGeometry(1.55, 0.08, 0.52);
    var benchLegGeo = new THREE.BoxGeometry(0.08, 0.42, 0.44);
    geos.push(benchTopGeo, benchLegGeo);
    var benchGrp = new THREE.Group();
    benchGrp.position.set(1.95, 0.44, 1.85);
    var bt = new THREE.Mesh(benchTopGeo, mats.carvedTimberMat); bt.position.y = 0.44;
    var bl1 = new THREE.Mesh(benchLegGeo, mats.carvedTimberMat); bl1.position.set(-0.62, 0.21, 0);
    var bl2 = new THREE.Mesh(benchLegGeo, mats.carvedTimberMat); bl2.position.set(0.62, 0.21, 0);
    benchGrp.add(bt, bl1, bl2);
    g.add(benchGrp);

    // 5. Festive Hanging Marigold & Mango-Leaf Toran Garlands (proudly visible forward!)
    var garGeo = new THREE.PlaneGeometry(5.85, 0.85);
    garGeo.translate(0, -0.42, 0);
    geos.push(garGeo);
    var garland = new THREE.Mesh(garGeo, mats.marigoldGarlandMat);
    garland.position.set(0, 0.44 + 2.32, 2.58);
    g.add(garland);

    // 6. Thick Cushioned Straw Thatch Roof + Slope-Aligned Natural Straw Eave Tips!
    var slopeLen = 3.30;
    var roofSlopeGeo = new THREE.BoxGeometry(7.2, 0.34, slopeLen);
    var eaveCushionGeo = new THREE.BoxGeometry(7.24, 0.16, 1.05);
    var ridgePoleGeo = new THREE.CylinderGeometry(0.13, 0.13, 7.35, 10);
    ridgePoleGeo.rotateZ(Math.PI * 0.5);
    var slopeTipGeo = new THREE.PlaneGeometry(7.24, 0.36);
    geos.push(roofSlopeGeo, eaveCushionGeo, ridgePoleGeo, slopeTipGeo);

    // Front Roof Slope + Cushion Under-Layer + Slope-Aligned Straw Tip Fringe!
    var frontSlope = new THREE.Mesh(roofSlopeGeo, mats.thatchRoofMat);
    frontSlope.position.set(0, 3.72, 1.12);
    frontSlope.rotation.x = 0.62;
    frontSlope.castShadow = true; frontSlope.receiveShadow = true;
    var frontCushion = new THREE.Mesh(eaveCushionGeo, mats.thatchRoofMat);
    frontCushion.position.set(0, 2.98, 2.15);
    frontCushion.rotation.x = 0.62;
    // Aligned along the exact roof pitch (NOT hanging vertically like paper strips!)
    var frontTips = new THREE.Mesh(slopeTipGeo, mats.thatchFringeMat);
    frontTips.position.set(0, 2.74, 2.56);
    frontTips.rotation.x = -Math.PI * 0.5 + 0.62;

    // Back Roof Slope + Cushion + Slope-Aligned Straw Tips
    var backSlope = new THREE.Mesh(roofSlopeGeo, mats.thatchRoofMat);
    backSlope.position.set(0, 3.72, -1.62);
    backSlope.rotation.x = -0.62;
    backSlope.castShadow = true; backSlope.receiveShadow = true;
    var backCushion = new THREE.Mesh(eaveCushionGeo, mats.thatchRoofMat);
    backCushion.position.set(0, 2.98, -2.65);
    backCushion.rotation.x = -0.62;
    var backTips = new THREE.Mesh(slopeTipGeo, mats.thatchFringeMat);
    backTips.position.set(0, 2.74, -3.06);
    backTips.rotation.x = Math.PI * 0.5 - 0.62;

    var ridge = new THREE.Mesh(ridgePoleGeo, mats.thatchRoofMat);
    ridge.position.set(0, 4.66, -0.25);

    g.add(frontSlope, frontCushion, frontTips, backSlope, backCushion, backTips, ridge);

    // 7. Porch Clay Matkas, Stacked Firewood & Evening Veranda Diya
    var m1 = buildTerracottaMatka(THREE, 0.85, mats, geos);
    m1.position.set(-1.95, 0.44, 1.92);
    var m2 = buildTerracottaMatka(THREE, 0.68, mats, geos);
    m2.position.set(-2.35, 0.44, 2.15);
    g.add(m1, m2);

    g.add(buildFirewoodStack(THREE, { x: 2.35, y: 0.0, z: 3.15 }, 0.12, mats, geos, 9));

    var diyaGeo = new THREE.CylinderGeometry(0.075, 0.045, 0.05, 12);
    var flameGeo = new THREE.ConeGeometry(0.024, 0.085, 8);
    flameGeo.translate(0, 0.042, 0);
    geos.push(diyaGeo, flameGeo);

    var pDiya = new THREE.Mesh(diyaGeo, mats.terracottaMat);
    pDiya.position.set(-0.78, 0.465, 2.38);
    var pFlame = new THREE.Mesh(flameGeo, localMats.flameDotMat);
    pFlame.position.set(-0.78, 0.49, 2.38);
    var pLight = new THREE.PointLight(0xff9e3c, 0.65, 7.5, 1.6);
    pLight.position.set(-0.78, 0.85, 2.55);
    g.add(pDiya, pFlame, pLight);
    porchLights.push(pLight);
    porchFlames.push(pFlame);

    return g;
  }

  function buildRoundConicalKutiya(THREE, cfg, mats, geos) {
    var g = new THREE.Group();
    g.position.set(cfg.x, cfg.y, cfg.z);
    g.rotation.y = cfg.rotY || 0;

    var plinthGeo = new THREE.CylinderGeometry(2.15, 2.25, 0.36, 22);
    plinthGeo.translate(0, 0.18, 0);
    var wallGeo = new THREE.CylinderGeometry(1.88, 1.92, 2.25, 22);
    wallGeo.translate(0, 0.36 + 1.125, 0);
    var doorGeo = new THREE.BoxGeometry(0.86, 1.68, 0.25);
    var roofGeo = new THREE.ConeGeometry(2.74, 2.20, 24);
    roofGeo.translate(0, 0.36 + 2.25 + 0.94, 0);
    var finialGeo = new THREE.CylinderGeometry(0.06, 0.14, 0.38, 10);
    finialGeo.translate(0, 4.74, 0);
    geos.push(plinthGeo, wallGeo, doorGeo, roofGeo, finialGeo);

    var plinth = new THREE.Mesh(plinthGeo, mats.hutPlinthMat);
    var wall = new THREE.Mesh(wallGeo, mats.hutWallMat);
    var door = new THREE.Mesh(doorGeo, mats.darkWindowShutterMat);
    door.position.set(0, 0.36 + 0.84, 1.85);
    var roof = new THREE.Mesh(roofGeo, mats.thatchRoofMat);
    var finial = new THREE.Mesh(finialGeo, mats.terracottaMat);

    wall.castShadow = true; wall.receiveShadow = true;
    roof.castShadow = true;
    g.add(plinth, wall, door, roof, finial);
    return g;
  }

  function buildGaushalaAndFencing(THREE, cfg, mats, geos) {
    var root = new THREE.Group();
    var g = new THREE.Group();
    g.position.set(cfg.x, cfg.y, cfg.z);
    g.rotation.y = cfg.rotY || -0.78;

    var postGeo = new THREE.CylinderGeometry(0.085, 0.10, 2.55, 8);
    var beamXGeo = new THREE.BoxGeometry(5.6, 0.14, 0.14);
    var beamZGeo = new THREE.BoxGeometry(0.14, 0.14, 3.6);
    var slopeGeo = new THREE.BoxGeometry(6.1, 0.28, 2.52);
    var cushionGeo = new THREE.BoxGeometry(6.14, 0.14, 0.88);
    var tipGeo = new THREE.PlaneGeometry(6.14, 0.30);
    geos.push(postGeo, beamXGeo, beamZGeo, slopeGeo, cushionGeo, tipGeo);

    // 6 Pillars placed cleanly around bay borders (cows rest cleanly inside left/right open bays!)
    [[-2.5, -1.6], [0, -1.6], [2.5, -1.6], [-2.5, 1.6], [0, 1.6], [2.5, 1.6]].forEach(function (pt) {
      var p = new THREE.Mesh(postGeo, mats.carvedTimberMat);
      p.position.set(pt[0], 1.275, pt[1]);
      p.castShadow = true;
      g.add(p);
    });
    [-1.6, 1.6].forEach(function (bz) {
      var bx = new THREE.Mesh(beamXGeo, mats.carvedTimberMat);
      bx.position.set(0, 2.52, bz);
      g.add(bx);
    });
    [-2.5, 2.5].forEach(function (bx) {
      var bz = new THREE.Mesh(beamZGeo, mats.carvedTimberMat);
      bz.position.set(bx, 2.52, 0);
      g.add(bz);
    });

    var sF = new THREE.Mesh(slopeGeo, mats.thatchRoofMat);
    sF.position.set(0, 3.06, 1.05); sF.rotation.x = 0.44; sF.castShadow = true;
    var cF = new THREE.Mesh(cushionGeo, mats.thatchRoofMat);
    cF.position.set(0, 2.66, 1.88); cF.rotation.x = 0.44;
    var tF = new THREE.Mesh(tipGeo, mats.thatchFringeMat);
    tF.position.set(0, 2.52, 2.28); tF.rotation.x = -Math.PI * 0.5 + 0.44;

    var sB = new THREE.Mesh(slopeGeo, mats.thatchRoofMat);
    sB.position.set(0, 3.06, -1.05); sB.rotation.x = -0.44; sB.castShadow = true;
    var cB = new THREE.Mesh(cushionGeo, mats.thatchRoofMat);
    cB.position.set(0, 2.66, -1.88); cB.rotation.x = -0.44;
    var tB = new THREE.Mesh(tipGeo, mats.thatchFringeMat);
    tB.position.set(0, 2.52, -2.28); tB.rotation.x = Math.PI * 0.5 - 0.44;

    g.add(sF, cF, tF, sB, cB, tB);
    root.add(g);

    // Split-Bamboo Aashram Boundary Fence Segments
    var fenceSegments = [
      { x: -12.6, z: -8.6,  len: 4.5, ry: 0.42 },
      { x: -2.4,  z: -15.4, len: 3.4, ry: 0.06 },
      { x: 2.4,   z: -15.2, len: 3.4, ry: -0.06 },
      { x: 11.4,  z: -9.8,  len: 4.8, ry: -0.46 },
      { x: 18.2,  z: -1.6,  len: 4.6, ry: -1.18 }
    ];
    var fPostGeo = new THREE.CylinderGeometry(0.045, 0.052, 1.15, 6);
    geos.push(fPostGeo);

    fenceSegments.forEach(function (fs) {
      var fg = new THREE.Group();
      fg.position.set(fs.x, 0, fs.z);
      fg.rotation.y = fs.ry;
      var railGeo = new THREE.CylinderGeometry(0.032, 0.032, fs.len, 6);
      railGeo.rotateZ(Math.PI * 0.5);
      geos.push(railGeo);

      for (var p = 0; p < 3; p++) {
        var pm = new THREE.Mesh(fPostGeo, mats.splitBambooMat);
        pm.position.set((p - 1) * (fs.len * 0.45), 0.56, 0);
        pm.castShadow = true;
        fg.add(pm);
      }
      [0.36, 0.72, 0.98].forEach(function (ry) {
        var rm = new THREE.Mesh(railGeo, mats.splitBambooMat);
        rm.position.y = ry;
        fg.add(rm);
      });
      root.add(fg);
    });

    return root;
  }

  /* --------------------------------------------------------------------------
   * 5. CENTER COURTYARD HAVAN-KUND (INWARD CHOWKIS + VOLUMETRIC AGNI SHADER!)
   * -------------------------------------------------------------------------- */
  function buildHavanKund(THREE, spot, mats, texKit, geos, localMats) {
    var g = new THREE.Group();
    g.position.set(spot.x, spot.y, spot.z);

    var outerGeo = new THREE.BoxGeometry(2.36, 0.24, 2.36);
    var midGeo = new THREE.BoxGeometry(1.86, 0.22, 1.86);
    var rimFGeo = new THREE.BoxGeometry(1.52, 0.24, 0.26);
    var rimSGeo = new THREE.BoxGeometry(0.26, 0.24, 1.00);
    var emberGeo = new THREE.BoxGeometry(1.02, 0.08, 1.02);
    geos.push(outerGeo, midGeo, rimFGeo, rimSGeo, emberGeo);

    [outerGeo, midGeo, rimFGeo, rimSGeo, emberGeo].forEach(function (eg) {
      texKit.utils.recomputeBoxProjectedUVs(THREE, eg, 0.44);
    });

    var outer = new THREE.Mesh(outerGeo, mats.stoneMasonryMat);
    outer.position.y = 0.12; outer.castShadow = true; outer.receiveShadow = true;
    var mid = new THREE.Mesh(midGeo, mats.stoneMasonryMat);
    mid.position.y = 0.34; mid.castShadow = true; mid.receiveShadow = true;
    g.add(outer, mid);

    [[0, 0.56, 0.63], [0, 0.56, -0.63]].forEach(function (p) {
      var rf = new THREE.Mesh(rimFGeo, mats.stoneMasonryMat);
      rf.position.set(p[0], p[1], p[2]); rf.castShadow = true; g.add(rf);
    });
    [[0.63, 0.56, 0], [-0.63, 0.56, 0]].forEach(function (p) {
      var rs = new THREE.Mesh(rimSGeo, mats.stoneMasonryMat);
      rs.position.set(p[0], p[1], p[2]); rs.castShadow = true; g.add(rs);
    });

    var embers = new THREE.Mesh(emberGeo, localMats.emberMat);
    embers.position.y = 0.46;
    g.add(embers);

    var logGeo = new THREE.CylinderGeometry(0.052, 0.058, 0.88, 7);
    logGeo.rotateZ(Math.PI * 0.5);
    geos.push(logGeo);
    for (var lg = 0; lg < 6; lg++) {
      var lm = new THREE.Mesh(logGeo, mats.woodlandBarkMat);
      lm.position.set((lg % 2 - 0.5) * 0.16, 0.54 + (lg % 3) * 0.04, (lg % 3 - 1) * 0.12);
      lm.rotation.y = lg * 0.56;
      lm.rotation.z = (lg % 2 === 0 ? 1 : -1) * 0.22;
      g.add(lm);
    }

    // REALISTIC VOLUMETRIC TURBULENT AGNI FLAME CURTAINS (3 crossed planes @ 60°)
    var fireMat = createRealisticFireMaterial(THREE, texKit.utils.lin3);
    localMats.fireMat = fireMat;

    var firePlaneGeo = new THREE.PlaneGeometry(1.18, 1.56, 6, 12);
    firePlaneGeo.translate(0, 0.78, 0);
    geos.push(firePlaneGeo);

    var fireGrp = new THREE.Group();
    fireGrp.position.set(0, 0.46, 0);
    for (var fp = 0; fp < 3; fp++) {
      var fm = new THREE.Mesh(firePlaneGeo, fireMat);
      fm.rotation.y = (fp / 3) * Math.PI;
      fm.renderOrder = 1;
      fireGrp.add(fm);
    }
    g.add(fireGrp);

    // 28 Rising Glowing Fire-Spark Embers floating upward into Yajna smoke!
    var embCount = 28;
    var embPrng = M.mulberry32(8421);
    var embPos = new Float32Array(embCount * 3);
    var embBase = [];
    for (var ei = 0; ei < embCount; ei++) {
      var ex = (embPrng() - 0.5) * 0.55;
      var ez = (embPrng() - 0.5) * 0.55;
      var ey = embPrng() * 2.8;
      embPos[ei * 3] = ex;
      embPos[ei * 3 + 1] = 0.55 + ey;
      embPos[ei * 3 + 2] = ez;
      embBase.push({ x: ex, y: ey, z: ez, speed: 0.45 + embPrng() * 0.55, ph: embPrng() * Math.PI * 2 });
    }
    var embGeo = new THREE.BufferGeometry();
    embGeo.setAttribute('position', new THREE.BufferAttribute(embPos, 3));
    var embMat = new THREE.PointsMaterial({
      color: 0xffaa38,
      map: texKit.tex.gaussianSpriteTex,
      size: 0.14,
      transparent: true,
      opacity: 0.90,
      alphaTest: 0.01,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    geos.push(embGeo);
    localMats.embMat = embMat;
    var embPoints = new THREE.Points(embGeo, embMat);
    embPoints.renderOrder = 1;
    g.add(embPoints);

    var havanLight = new THREE.PointLight(0xff8e2b, 3.1, 14.5, 1.5);
    havanLight.position.set(0, 1.35, 0);
    g.add(havanLight);

    // 8 Soft Rising Sacred Yajna Smoke Wisps drifting diagonally on forest breeze
    var smokeGeo = new THREE.PlaneGeometry(1.45, 1.45);
    geos.push(smokeGeo);
    var yajnaSmoke = [];
    for (var s = 0; s < 8; s++) {
      var smMat = new THREE.MeshBasicMaterial({
        map: texKit.tex.mistPuffTex,
        transparent: true,
        opacity: 0.28,
        depthWrite: false,
        color: 0xf0ece6,
        side: THREE.DoubleSide
      });
      localMats.smokeMats.push(smMat);
      var sm = new THREE.Mesh(smokeGeo, smMat);
      sm.renderOrder = 1;
      g.add(sm);
      yajnaSmoke.push({ mesh: sm, mat: smMat, offset: s * 0.125 });
    }

    // 4 CARVED TIMBER CHOWKIS + KUSHA MATS FACING SQUARELY INWARD TOWARD HAVAN-KUND!
    var matGeo = new THREE.PlaneGeometry(1.95, 1.05);
    matGeo.rotateX(-Math.PI * 0.5);
    var chowkiTopGeo = new THREE.BoxGeometry(1.46, 0.08, 0.52);
    var chowkiLegGeo = new THREE.BoxGeometry(0.09, 0.34, 0.42);
    var thaliGeo = new THREE.CylinderGeometry(0.16, 0.13, 0.024, 16);
    geos.push(matGeo, chowkiTopGeo, chowkiLegGeo, thaliGeo);

    [
      { x: 0.0,   z: -2.18, ry: 0.0 },            // North Chowki -> faces +Z (into fire!)
      { x: 0.0,   z: 2.18,  ry: Math.PI },        // South Chowki -> faces -Z (into fire!)
      { x: -2.18, z: 0.0,   ry: Math.PI * 0.5 },  // West Chowki  -> faces +X (into fire!)
      { x: 2.18,  z: 0.0,   ry: -Math.PI * 0.5 }  // East Chowki  -> faces -X (into fire!)
    ].forEach(function (ck, idx) {
      var cg = new THREE.Group();
      cg.position.set(ck.x, 0, ck.z);
      cg.rotation.y = ck.ry;

      var kMat = new THREE.Mesh(matGeo, mats.kushaMat);
      kMat.position.y = 0.015; kMat.receiveShadow = true;

      var ct = new THREE.Mesh(chowkiTopGeo, mats.carvedTimberMat);
      ct.position.set(0, 0.38, -0.08); ct.castShadow = true; ct.receiveShadow = true;
      var l1 = new THREE.Mesh(chowkiLegGeo, mats.carvedTimberMat);
      l1.position.set(-0.56, 0.17, -0.08); l1.castShadow = true;
      var l2 = new THREE.Mesh(chowkiLegGeo, mats.carvedTimberMat);
      l2.position.set(0.56, 0.17, -0.08); l2.castShadow = true;

      // Brass Puja Thali resting right in front of each Chowki seat facing the fire!
      var thali = new THREE.Mesh(thaliGeo, mats.agedBrassMat);
      thali.position.set(idx % 2 === 0 ? 0.35 : -0.35, 0.032, 0.42);
      thali.castShadow = true;

      cg.add(kMat, ct, l1, l2, thali);
      g.add(cg);
    });

    // Hammered Golden Brass Kalash / Kamandalu Pots flanking Havan-Kund
    var kalashPts = [
      new THREE.Vector2(0.01, 0.0),
      new THREE.Vector2(0.14, 0.03),
      new THREE.Vector2(0.21, 0.16),
      new THREE.Vector2(0.16, 0.30),
      new THREE.Vector2(0.08, 0.36),
      new THREE.Vector2(0.12, 0.42)
    ];
    var kalashGeo = new THREE.LatheGeometry(kalashPts, 18);
    geos.push(kalashGeo);
    [[-1.65, 1.55], [1.65, 1.55]].forEach(function (kp) {
      var km = new THREE.Mesh(kalashGeo, mats.agedBrassMat);
      km.position.set(kp[0], 0, kp[1]);
      km.castShadow = true;
      g.add(km);
    });

    return {
      group: g,
      fireMat: fireMat,
      embGeo: embGeo,
      embBase: embBase,
      havanLight: havanLight,
      yajnaSmoke: yajnaSmoke
    };
  }

  /* --------------------------------------------------------------------------
   * 6. LEFT-SIDE SACRED BANYAN INSIDE RUSTIC CHABUTRA + GRANTH SCROLLS
   * -------------------------------------------------------------------------- */
  function buildChabutraBanyan(THREE, cfg, granthSpot, woodSpot, mats, geos, localMats, aerialRootMeshes, chabLights, chabFlames) {
    var root = new THREE.Group();
    var g = new THREE.Group();
    g.position.set(cfg.x, cfg.y, cfg.z);
    g.scale.setScalar(cfg.scale || 1.10);

    var prng = M.mulberry32(8441);

    var trunkCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.18, 1.6, 0.12),
      new THREE.Vector3(-0.14, 3.8, 0.26),
      new THREE.Vector3(0.22, 6.2, 0.08),
      new THREE.Vector3(0.10, 8.8, -0.06)
    ]);
    var trunkGeo = buildTaperedBranchGeometry(THREE, trunkCurve, 18, 12, 1.05, 0.34, 0.78, 8451);
    geos.push(trunkGeo);
    var trunk = new THREE.Mesh(trunkGeo, mats.banyanBarkMat);
    trunk.castShadow = true; trunk.receiveShadow = true;
    g.add(trunk);

    for (var sr = 0; sr < 6; sr++) {
      var rAng = (sr / 6) * Math.PI * 2 + 0.25;
      var rootLen = 2.05 + prng() * 0.55;
      var rc = new THREE.CatmullRomCurve3([
        new THREE.Vector3(Math.cos(rAng) * 0.48, 1.25, Math.sin(rAng) * 0.48),
        new THREE.Vector3(Math.cos(rAng) * (rootLen * 0.55), 0.34, Math.sin(rAng) * (rootLen * 0.55)),
        new THREE.Vector3(Math.cos(rAng + 0.12) * rootLen, -0.04, Math.sin(rAng + 0.12) * rootLen)
      ]);
      var rGeo = buildTaperedBranchGeometry(THREE, rc, 9, 7, 0.26, 0.08, 0.0, 8460 + sr);
      geos.push(rGeo);
      var rMesh = new THREE.Mesh(rGeo, mats.banyanBarkMat);
      rMesh.castShadow = true; rMesh.receiveShadow = true;
      g.add(rMesh);
    }

    var beadGeo = new THREE.SphereGeometry(0.062, 8, 6);
    geos.push(beadGeo);
    for (var mb = 0; mb < 28; mb++) {
      var ang = (mb / 28) * Math.PI * 2;
      var sag = Math.sin(ang * 2.0) * 0.12;
      var bm = new THREE.Mesh(beadGeo, mats.marigoldPetalMat);
      bm.position.set(Math.cos(ang) * 0.88 + 0.15, 2.25 + sag, Math.sin(ang) * 0.88 + 0.12);
      g.add(bm);
    }

    var boughGeo = buildBoughClusterGeometry(THREE, 4.5, 3.5, 12, 8491);
    geos.push(boughGeo);

    // Overhead Canopy (castShadow = false -> ZERO dark shadow-box!)
    var topCrown = new THREE.Mesh(boughGeo, mats.banyanBoughMat);
    topCrown.position.set(0.2, 9.0, 0.0);
    topCrown.scale.set(1.38, 1.15, 1.38);
    topCrown.castShadow = false; topCrown.receiveShadow = true;
    g.add(topCrown);

    [
      { ang: 0.22,  len: 6.4, hStart: 4.0, hEnd: 6.6, r0: 0.38, r1: 0.11, crownR: 4.4 },
      { ang: -0.58, len: 5.8, hStart: 4.4, hEnd: 7.0, r0: 0.36, r1: 0.11, crownR: 4.1 },
      { ang: 1.15,  len: 5.4, hStart: 4.2, hEnd: 6.8, r0: 0.34, r1: 0.10, crownR: 3.9 },
      { ang: 2.30,  len: 5.4, hStart: 4.8, hEnd: 7.4, r0: 0.34, r1: 0.10, crownR: 3.9 },
      { ang: -2.10, len: 5.6, hStart: 4.5, hEnd: 7.1, r0: 0.35, r1: 0.10, crownR: 4.0 }
    ].forEach(function (lb, lIdx) {
      var lx = Math.cos(lb.ang) * lb.len;
      var lz = Math.sin(lb.ang) * lb.len;
      var lc = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, lb.hStart, 0),
        new THREE.Vector3(lx * 0.54, (lb.hStart + lb.hEnd) * 0.5 + 0.55, lz * 0.54),
        new THREE.Vector3(lx, lb.hEnd, lz)
      ]);
      var lGeo = buildTaperedBranchGeometry(THREE, lc, 11, 8, lb.r0, lb.r1, 0.0, 8510 + lIdx);
      geos.push(lGeo);
      var lMesh = new THREE.Mesh(lGeo, mats.banyanBarkMat);
      lMesh.castShadow = false;
      g.add(lMesh);

      var crMesh = new THREE.Mesh(boughGeo, mats.banyanBoughMat);
      crMesh.position.set(lx, lb.hEnd + 0.55, lz);
      var cs = lb.crownR / 4.2;
      crMesh.scale.set(cs, cs * 0.88, cs);
      crMesh.rotation.y = lIdx * 1.1;
      crMesh.castShadow = false; crMesh.receiveShadow = true;
      g.add(crMesh);

      for (var ar = 0; ar < 3; ar++) {
        var frac = 0.44 + (ar / 3) * 0.46;
        var pt = lc.getPointAt(frac);
        var reachesGround = ar === 0 && lIdx < 3;
        var dropLen = reachesGround ? (pt.y + 0.02) : (pt.y * (0.48 + prng() * 0.30));
        var sx1 = (prng() - 0.5) * 0.36, sz1 = (prng() - 0.5) * 0.36;

        var ac = new THREE.CatmullRomCurve3([
          new THREE.Vector3(0, 0, 0),
          new THREE.Vector3(sx1, -dropLen * 0.45, sz1),
          new THREE.Vector3(sx1 * 0.5, -dropLen, sz1 * 0.5)
        ]);
        var aGeo = buildTaperedBranchGeometry(THREE, ac, 10, 6, 0.058, reachesGround ? 0.046 : 0.014, 0.0, 8540 + lIdx * 5 + ar);
        geos.push(aGeo);
        var aMesh = new THREE.Mesh(aGeo, mats.aerialRootMat);
        aMesh.position.copy(pt);
        g.add(aMesh);

        if (!reachesGround) {
          aerialRootMeshes.push({ mesh: aMesh, phase: prng() * Math.PI * 2, amp: 0.038 + prng() * 0.024 });
        }
      }
    });

    root.add(g);

    var scrollGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.54, 14);
    scrollGeo.rotateZ(Math.PI * 0.5);
    geos.push(scrollGeo);

    [
      { x: granthSpot.x,        y: granthSpot.y + 0.055, z: granthSpot.z,        ry: 0.42 },
      { x: granthSpot.x + 0.24, y: granthSpot.y + 0.055, z: granthSpot.z + 0.22, ry: -0.18 }
    ].forEach(function (sc) {
      var sm = new THREE.Mesh(scrollGeo, mats.granthScrollMat);
      sm.position.set(sc.x, sc.y, sc.z);
      sm.rotation.y = sc.ry;
      sm.castShadow = true;
      root.add(sm);
    });

    var diyaGeo = new THREE.CylinderGeometry(0.085, 0.05, 0.055, 12);
    var flameGeo = new THREE.ConeGeometry(0.026, 0.09, 8);
    flameGeo.translate(0, 0.045, 0);
    geos.push(diyaGeo, flameGeo);

    [
      { x: -5.65, y: 0.465, z: 0.95 },
      { x: -6.25, y: 0.465, z: 2.75 }
    ].forEach(function (dp) {
      var dm = new THREE.Mesh(diyaGeo, mats.terracottaMat);
      dm.position.set(dp.x, dp.y + 0.026, dp.z);
      var fm = new THREE.Mesh(flameGeo, localMats.flameDotMat);
      fm.position.set(dp.x, dp.y + 0.05, dp.z);
      var dl = new THREE.PointLight(0xffa442, 0.9, 6.5, 1.6);
      dl.position.set(dp.x, dp.y + 0.25, dp.z);
      root.add(dm, fm, dl);
      chabLights.push(dl);
      chabFlames.push(fm);
    });

    root.add(buildFirewoodStack(THREE, woodSpot, -0.45, mats, geos, 9));

    return root;
  }

  function buildAashramShilalekh(THREE, spot, mats, geos) {
    var g = new THREE.Group();
    g.position.set(spot.x, spot.y, spot.z);
    g.rotation.y = spot.rotY || -0.36;

    var footingGeo = new THREE.BoxGeometry(2.55, 0.28, 0.78);
    var bodyGeo = new THREE.BoxGeometry(2.26, 0.78, 0.44);
    var capGeo = new THREE.BoxGeometry(2.42, 0.15, 0.56);
    var plateGeo = new THREE.PlaneGeometry(2.12, 0.58);
    geos.push(footingGeo, bodyGeo, capGeo, plateGeo);

    var footing = new THREE.Mesh(footingGeo, mats.stoneMasonryMat);
    footing.position.y = 0.14; footing.castShadow = true; footing.receiveShadow = true;
    var body = new THREE.Mesh(bodyGeo, mats.stoneMasonryMat);
    body.position.y = 0.64; body.castShadow = true; body.receiveShadow = true;
    var cap = new THREE.Mesh(capGeo, mats.stoneMasonryMat);
    cap.position.y = 1.10; cap.castShadow = true;

    // STRICTLY PURE CLEAN REGAL SERIF TEXT ('T H E   U N T O L D   V E R S E', ZERO ✦!)
    var frontPlate = new THREE.Mesh(plateGeo, mats.aashramBrandSteleMat);
    frontPlate.position.set(0, 0.64, 0.224);
    var backPlate = new THREE.Mesh(plateGeo, mats.aashramBrandSteleMat);
    backPlate.position.set(0, 0.64, -0.224);
    backPlate.rotation.y = Math.PI;

    g.add(footing, body, cap, frontPlate, backPlate);
    return g;
  }

  /* --------------------------------------------------------------------------
   * 7. BUILD ORCHESTRATOR FOR FILE 3 v2.0
   * -------------------------------------------------------------------------- */
  function build(THREE, texKit, anchors) {
    var root = new THREE.Group();
    root.name = 'Aashram_Huts_Shrine_System';
    var geos = [];
    var mats = texKit.mats;
    var utils = texKit.utils;

    var localMats = {
      deepDoorMat: new THREE.MeshStandardMaterial({ color: 0x1a120c, roughness: 0.94 }),
      emberMat: new THREE.MeshStandardMaterial({
        color: 0x26120a,
        emissive: 0xe24c10,
        emissiveIntensity: 1.65,
        roughness: 0.85
      }),
      flameDotMat: new THREE.MeshBasicMaterial({ color: 0xffc448 }),
      fireMat: null,
      embMat: null,
      smokeMats: []
    };

    var porchLights = [];
    var porchFlames = [];
    var chabLights = [];
    var chabFlames = [];
    var aerialRootMeshes = [];

    root.add(buildParnaKutiHut(THREE, anchors.hutLeft, mats, utils, geos, localMats, porchLights, porchFlames));
    root.add(buildParnaKutiHut(THREE, anchors.hutRight, mats, utils, geos, localMats, porchLights, porchFlames));
    root.add(buildParnaKutiHut(THREE, Object.assign({ scale: 0.92 }, anchors.hutFarLeft), mats, utils, geos, localMats, porchLights, porchFlames));
    root.add(buildRoundConicalKutiya(THREE, anchors.hutCenterBack, mats, geos));
    root.add(buildGaushalaAndFencing(THREE, anchors.gaushalaSpot, mats, geos));

    var havanData = buildHavanKund(THREE, anchors.havanKundSpot, mats, texKit, geos, localMats);
    root.add(havanData.group);

    root.add(buildChabutraBanyan(
      THREE,
      anchors.banyanChabutraSpot,
      anchors.granthScrollSpot,
      anchors.chabutraWoodSpot,
      mats,
      geos,
      localMats,
      aerialRootMeshes,
      chabLights,
      chabFlames
    ));

    root.add(buildAashramShilalekh(THREE, anchors.brandStele, mats, geos));

    function update(t, moodKey, windStrength) {
      var wStr = windStrength !== undefined ? windStrength : 1.0;
      var isSandhya = moodKey === 'sandhya_aarti';

      // Volumetric Agni Fire Shader + Flickering Light
      havanData.fireMat.uniforms.uTime.value = t;
      havanData.fireMat.uniforms.uWind.value = wStr;
      var hFlicker = 0.86 + 0.14 * Math.sin(t * 9.5) * Math.cos(t * 14.3);
      havanData.havanLight.intensity = (isSandhya ? 5.0 : 3.1) * hFlicker;

      // Rising Glowing Fire-Spark Embers
      var eArr = havanData.embGeo.attributes.position.array;
      for (var ei = 0; ei < havanData.embBase.length; ei++) {
        var eb = havanData.embBase[ei];
        var eLife = wrapPositive(eb.y + t * eb.speed, 2.8);
        var e3 = ei * 3;
        eArr[e3] = eb.x + eLife * 0.42 * wStr + Math.sin(t * 3.8 + eb.ph) * 0.12;
        eArr[e3 + 1] = 0.55 + eLife;
        eArr[e3 + 2] = eb.z + eLife * 0.25 * wStr + Math.cos(t * 3.2 + eb.ph) * 0.12;
      }
      havanData.embGeo.attributes.position.needsUpdate = true;

      // Yajna Smoke Wisps drifting diagonally upward
      for (var si = 0; si < havanData.yajnaSmoke.length; si++) {
        var sp = havanData.yajnaSmoke[si];
        var life = wrapPositive(t * 0.28 + sp.offset, 1.0);
        var riseY = 1.05 + life * 4.3;
        var driftX = life * life * 1.90 * wStr + Math.sin(t * 1.6 + si) * 0.14 * life;
        var driftZ = life * life * 1.15 * wStr + Math.cos(t * 1.4 + si) * 0.12 * life;
        sp.mesh.position.set(driftX, riseY, driftZ);
        sp.mesh.scale.setScalar(0.38 + life * 1.25);
        sp.mat.opacity = Math.sin(life * Math.PI) * (isSandhya ? 0.34 : 0.26);
      }

      var lampBoost = isSandhya ? 2.5 : 0.65;
      for (var pl = 0; pl < porchLights.length; pl++) {
        porchLights[pl].intensity = lampBoost * (0.90 + 0.10 * Math.sin(t * 8.0 + pl));
        porchFlames[pl].scale.set(1.0, 0.90 + 0.22 * Math.sin(t * 12.0 + pl), 1.0);
        porchFlames[pl].rotation.z = -0.10 * wStr + Math.sin(t * 9.0 + pl) * 0.10 * wStr;
      }
      for (var cl = 0; cl < chabLights.length; cl++) {
        chabLights[cl].intensity = (isSandhya ? 2.3 : 0.9) * (0.90 + 0.10 * Math.sin(t * 8.5 + cl));
        chabFlames[cl].scale.set(1.0, 0.90 + 0.22 * Math.sin(t * 11.8 + cl), 1.0);
        chabFlames[cl].rotation.z = -0.12 * wStr + Math.sin(t * 9.2 + cl) * 0.11 * wStr;
      }

      for (var ar = 0; ar < aerialRootMeshes.length; ar++) {
        var rItem = aerialRootMeshes[ar];
        rItem.mesh.rotation.z = (0.04 + Math.sin(t * 1.4 + rItem.phase) * rItem.amp) * wStr;
        rItem.mesh.rotation.x = (-0.02 + Math.cos(t * 1.1 + rItem.phase * 1.2) * rItem.amp * 0.7) * wStr;
      }
    }

    function dispose() {
      for (var i = 0; i < geos.length; i++) {
        if (geos[i] && typeof geos[i].dispose === 'function') geos[i].dispose();
      }
      geos.length = 0;
      localMats.deepDoorMat.dispose();
      localMats.emberMat.dispose();
      localMats.flameDotMat.dispose();
      if (localMats.fireMat) localMats.fireMat.dispose();
      if (localMats.embMat) localMats.embMat.dispose();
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
   * 8. REGISTER SUBMODULE (Acode HTTP + MT Manager Auto-Loader Compatible!)
   * -------------------------------------------------------------------------- */
  var api = {
    version: '2.0.0',
    build: build
  };

  STUDIO._AashramHuts = api;

  if (typeof STUDIO.registerModule === 'function') {
    STUDIO.registerModule('world_08c_aashram_huts_shrine', api);
  } else if (STUDIO.events && typeof STUDIO.events.emit === 'function') {
    STUDIO.events.emit('module:registered', { id: 'world_08c_aashram_huts_shrine', module: api });
  }
})(window);