/**
 * ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO (v8.1 — Final Cinema Photoreal Polish)
 * WORLD #2 (MODULE 4 OF 5):
 *   universe/worlds_3d/samudra_tat/world_02d_samudra_horizon_lanka.js
 * ----------------------------------------------------------------------------
 * Procedural GLSL Sunset Solar Disc & Soft Mie Scatter, Zero-Collision
 * 100-Yojan Distant Swarna Lanka (`x = +34.0m, z = -118.0m, scale = 0.21`),
 * Circular Volcanic Island, Far-Left Violet Ridge & 1024px Volumetric Clouds:
 *
 *  v8.1 FINAL POLISH UPGRADES (Direct Producer QC Fixes):
 *   1. Replaces v8.0's white halo box & bullseye ring with a seamless
 *      Procedural GLSL Solar Disc & Exponential Mie Scatter Shader (ZERO
 *      white washout, ZERO `pow(0)`, natural horizon water kiss!).
 *   2. Repositions Swarna Lanka to `x = +34.0m, z = -118.0m, scale = 0.21`
 *      -> Zero collision with center hero's crown, true 100-Yojan scale (~9.8%
 *      height), paired with `02a`'s clean antique-bronze `THE UNTOLD VERSE`!
 *   3. Syncs Setting Sun to `SUN_X = -5.5m` matching `02b`'s golden reflection
 *      ladder, framed by razor-sharp `1024x512` 3D volumetric twilight clouds!
 *   4. 100% Adreno `Bloom ON`-Safe (ZERO normalMap, ZERO pow(0.0, float)!).
 *
 * 100% Deterministic (`timeSec` + `Mulberry32` — ZERO Math.random()!).
 * ============================================================================
 */
(function (global) {
  'use strict';

  var STUDIO = global.UNTOLD_STUDIO;
  if (!STUDIO || !STUDIO.MathKit) {
    throw new Error('UNTOLD_STUDIO: core/engine_3d.js must be loaded before world_02d_samudra_horizon_lanka.js');
  }
  var M = STUDIO.MathKit;

  // Calibrated v8.1 Framing Coordinates (Zero Crown Overlap, True 100-Yojan Feel!)
  var SUN_X = -5.5;
  var SUN_Y = 2.6;
  var SUN_Z = -126.0;

  var LANKA_X = 34.0;
  var LANKA_Z = -118.0;
  var LANKA_SCALE = 0.21;

  // ==========================================================================
  // SECTION 1: PROCEDURAL GLSL SUNSET SOLAR DISC & SOFT MIE SCATTER SHADER
  //            (ELIMINATES WHITE HALO BOX & BULLSEYE RING 100%!)
  // ==========================================================================
  function buildProceduralHorizonSun(THREE) {
    var mat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0.0 },
        uCoreCol: { value: new THREE.Color(0xfff5d4) },
        uLimbCol: { value: new THREE.Color(0xffb44c) },
        uMieCol:  { value: new THREE.Color(0xf07838) }
      },
      vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: [
        'varying vec2 vUv;',
        'uniform float uTime; uniform vec3 uCoreCol; uniform vec3 uLimbCol; uniform vec3 uMieCol;',
        'void main() {',
        '  // Aspect-corrected radial coordinates centered on the setting sun orb',
        '  vec2 p = (vUv - 0.5) * vec2(2.4, 2.0);',
        '  float r = length(p);',
        '  // Natural horizon water clip at bottom of the setting sun',
        '  float aboveHorizon = smoothstep(-0.22, -0.10, p.y);',
        '  // Razor-crisp anti-aliased solar photosphere disc (`radius = 0.26`)',
        '  float discR = 0.26;',
        '  float discMask = 1.0 - smoothstep(discR - 0.014, discR + 0.014, r);',
        '  // Authentic sunset solar limb-darkening (bright ivory-gold center -> rich amber edge)',
        '  float limbT = clamp(r / discR, 0.0, 1.0);',
        '  vec3 discCol = mix(uCoreCol, uLimbCol, limbT * limbT * 0.85);',
        '  // Smooth exponential Mie atmospheric scatter (ZERO hard ring, ZERO box edge!)',
        '  float breath = 1.0 + sin(uTime * 0.72) * 0.025;',
        '  float innerGlow = exp(-r * 4.4 / breath) * 0.44;',
        '  float outerMie  = exp(-r * 1.95 / breath) * 0.24;',
        '  float edgeFade  = 1.0 - smoothstep(0.68, 1.0, length(vUv - 0.5) * 2.0);',
        '  vec3 glowCol = mix(uMieCol, uLimbCol, clamp(innerGlow * 2.0, 0.0, 1.0));',
        '  vec3 finalCol = mix(glowCol, discCol, discMask);',
        '  float alpha = clamp((discMask * 0.98 + (innerGlow + outerMie) * edgeFade) * aboveHorizon, 0.0, 1.0);',
        '  if (alpha < 0.005) discard;',
        '  gl_FragColor = vec4(clamp(finalCol, 0.0, 1.65), alpha);',
        '}'
      ].join('\n'),
      transparent: true,
      depthWrite: false,
      fog: false
    });

    var mesh = new THREE.Mesh(new THREE.PlaneGeometry(54.0, 45.0), mat);
    mesh.name = 'PROCEDURAL_GLSL_HORIZON_SUN';
    mesh.position.set(SUN_X, SUN_Y, SUN_Z);
    mesh.renderOrder = 1;

    return { mesh: mesh, material: mat };
  }

  // ==========================================================================
  // SECTION 2: TRUE 100-YOJAN CIRCULAR VOLCANIC ISLAND & GLOWING SWARNA LANKA
  // ==========================================================================
  function createRathaShikharaGeo(THREE, baseR, totalH, segsA) {
    var R = baseR || 3.0, H = totalH || 12.0, SA = segsA || 22, SY = 22;
    var pos = new Float32Array((SA + 1) * (SY + 1) * 3), uvs = new Float32Array((SA + 1) * (SY + 1) * 2), idx = [];
    var vp = 0, up = 0;

    for (var iy = 0; iy <= SY; iy++) {
      var v = iy / SY, y = v * H, pr, isBody = false, isAmal = false;
      if (v < 0.76) { isBody = true; var ub = v / 0.76; pr = R * (1.0 - Math.pow(ub, 1.38) * 0.68 + Math.sin(ub * 6.0 * M.TAU) * 0.045 * (1.0 - ub * 0.5)); }
      else if (v < 0.80) pr = R * 0.24;
      else if (v < 0.87) { isAmal = true; pr = R * (0.24 + Math.sin(((v - 0.80) / 0.07) * Math.PI) * 0.24); }
      else if (v < 0.90) pr = R * 0.16;
      else if (v < 0.96) pr = R * (0.10 + Math.sin(((v - 0.90) / 0.06) * Math.PI) * 0.14);
      else pr = Math.max(0.05, R * 0.08 * (1.0 - (v - 0.96) / 0.04));

      for (var ia = 0; ia <= SA; ia++) {
        var u = ia / SA, th = u * M.TAU, er = pr;
        if (isBody) er *= (1.0 + Math.pow(Math.max(0, Math.cos(th * 4.0)), 2.0) * 0.16);
        else if (isAmal) er *= (1.0 + Math.cos(th * 16.0) * 0.08);
        pos[vp + 0] = Math.cos(th) * er; pos[vp + 1] = y; pos[vp + 2] = Math.sin(th) * er;
        vp += 3; uvs[up + 0] = u * 4.0; uvs[up + 1] = v * 3.0; up += 2;
      }
    }
    var st = SA + 1;
    for (var ry = 0; ry < SY; ry++) for (var ra = 0; ra < SA; ra++) {
      var a = ry * st + ra, b = (ry + 1) * st + ra; idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    geo.setIndex(idx); geo.computeVertexNormals();
    return geo;
  }

  function createCircularVolcanicIslandGeo(THREE, archKit, noiseInst, rx, rz, maxH) {
    var SA = 48, SR = 16;
    var pos = new Float32Array((SA + 1) * (SR + 1) * 3), uvs = new Float32Array((SA + 1) * (SR + 1) * 2), idx = new Uint32Array(SA * SR * 6);
    var vp = 0;

    for (var ir = 0; ir <= SR; ir++) {
      var v = ir / SR, rNorm = M.lerp(1.0, 0.04, v), rise = M.smoothstep(0.0, 0.55, v);
      for (var ia = 0; ia <= SA; ia++) {
        var th = (ia / SA) * M.TAU, wob = 1.0 + 0.08 * Math.sin(th * 5.0 + 1.2) + 0.05 * Math.cos(th * 9.0);
        var lx = Math.cos(th) * rx * rNorm * wob, lz = Math.sin(th) * rz * rNorm * wob;
        var crag = noiseInst ? noiseInst.fbm2(lx * 0.12, lz * 0.12, 3, 0.5, 2.0) * 1.1 : 0.0;
        pos[vp + 0] = lx; pos[vp + 1] = M.lerp(-2.2, maxH, rise) + crag * (1.0 - v * 0.5); pos[vp + 2] = lz; vp += 3;
      }
    }
    var ptr = 0, st = SA + 1;
    for (var r = 0; r < SR; r++) for (var a = 0; a < SA; a++) {
      var i0 = r * st + a, i1 = (r + 1) * st + a;
      idx[ptr++] = i0; idx[ptr++] = i1; idx[ptr++] = i0 + 1;
      idx[ptr++] = i1; idx[ptr++] = i1 + 1; idx[ptr++] = i0 + 1;
    }
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    geo.setIndex(new THREE.BufferAttribute(idx, 1));
    geo.computeVertexNormals();
    if (archKit && archKit.recomputeBoxProjectedUVs) archKit.recomputeBoxProjectedUVs(THREE, geo, 0.14, 0.14);
    return geo;
  }

  function buildDistantSwarnaLankaCitadel(THREE, mats, archKit, noiseInst) {
    var lankaRoot = new THREE.Group();
    lankaRoot.name = 'L2_100_YOJAN_DISTANT_SWARNA_LANKA_V81';
    lankaRoot.position.set(LANKA_X, -0.35, LANKA_Z);
    lankaRoot.scale.setScalar(LANKA_SCALE);

    var islandMat = new THREE.MeshStandardMaterial({
      map: mats.textures.seaRock.albedo,
      bumpMap: mats.textures.seaRock.bump,
      bumpScale: 0.06,
      color: 0x452b3b,
      emissive: 0x2b1626,
      emissiveIntensity: 0.45,
      roughness: 0.88,
      fog: false
    });
    lankaRoot.add(new THREE.Mesh(createCircularVolcanicIslandGeo(THREE, archKit, noiseInst, 42.0, 22.0, 5.2), islandMat));

    var lankaGoldMat = mats.lankaGoldMat.clone();
    lankaGoldMat.fog = false;

    var gItems = [];
    gItems.push({ geo: new THREE.BoxGeometry(50.0, 2.8, 7.5), matrix: new THREE.Matrix4().makeTranslation(0, 5.6, 8.8) });
    gItems.push({ geo: new THREE.BoxGeometry(46.0, 4.8, 10.5), matrix: new THREE.Matrix4().makeTranslation(0, 9.2, 4.8) });
    gItems.push({ geo: new THREE.BoxGeometry(34.0, 6.2, 11.5), matrix: new THREE.Matrix4().makeTranslation(0, 14.4, 2.2) });
    gItems.push({ geo: new THREE.BoxGeometry(22.0, 5.6, 9.5),  matrix: new THREE.Matrix4().makeTranslation(0, 20.0, 0.5) });

    var bUnit = archKit.mergeTransformedGeometry(THREE, [
      { geo: new THREE.CylinderGeometry(1.55, 1.85, 7.5, 12), matrix: new THREE.Matrix4().makeTranslation(0, 3.75, 0) },
      { geo: createRathaShikharaGeo(THREE, 1.68, 5.2, 14), matrix: new THREE.Matrix4().makeTranslation(0, 7.5, 0) }
    ]);
    [-24.2, -18.5, -12.4, 12.4, 18.5, 24.2].forEach(function (bx) {
      gItems.push({ geo: bUnit, matrix: new THREE.Matrix4().makeTranslation(bx, 5.0, 11.2) });
    });

    var outerSpire = createRathaShikharaGeo(THREE, 2.65, 13.5, 18);
    var midSpire   = createRathaShikharaGeo(THREE, 3.45, 18.2, 22);
    var mahaSpire  = createRathaShikharaGeo(THREE, 5.15, 24.5, 28);

    gItems.push({ geo: outerSpire, matrix: new THREE.Matrix4().makeTranslation(-16.8, 11.6, 2.5) });
    gItems.push({ geo: outerSpire, matrix: new THREE.Matrix4().makeTranslation( 16.8, 11.6, 2.5) });
    gItems.push({ geo: midSpire,   matrix: new THREE.Matrix4().makeTranslation(-8.8,  17.2, 1.2) });
    gItems.push({ geo: midSpire,   matrix: new THREE.Matrix4().makeTranslation( 8.8,  17.2, 1.2) });
    gItems.push({ geo: mahaSpire,  matrix: new THREE.Matrix4().makeTranslation( 0.0,  22.5, -0.2) });

    // Harmonious Burnished Bronze-Gold Entablature for pure clean `THE UNTOLD VERSE`
    gItems.push({ geo: new THREE.BoxGeometry(22.4, 4.4, 1.4), matrix: new THREE.Matrix4().makeTranslation(0, 14.8, 11.2) });
    gItems.push({ geo: new THREE.BoxGeometry(23.6, 0.7, 2.0), matrix: new THREE.Matrix4().makeTranslation(0, 17.2, 11.4) });
    gItems.push({ geo: new THREE.BoxGeometry(23.6, 0.7, 2.0), matrix: new THREE.Matrix4().makeTranslation(0, 12.4, 11.4) });

    lankaRoot.add(new THREE.Mesh(archKit.mergeTransformedGeometry(THREE, gItems), lankaGoldMat));

    var plaqueMat = mats.brandPlaqueMat.clone();
    plaqueMat.fog = false;
    var plaqueMesh = new THREE.Mesh(new THREE.PlaneGeometry(21.2, 3.85), plaqueMat);
    plaqueMesh.position.set(0.0, 14.8, 12.05);
    plaqueMesh.rotation.x = 0.045;
    lankaRoot.add(plaqueMesh);

    // 14 Pinpoint Glowing Waterfront Harbor Diyas along Lanka's Front Sea-Wall
    var lampInst = new THREE.InstancedMesh(new THREE.SphereGeometry(0.48, 8, 6), new THREE.MeshBasicMaterial({ color: 0xfff0b0, fog: false }), 14);
    var dummy = new THREE.Object3D();
    for (var li = 0; li < 14; li++) {
      dummy.position.set(M.lerp(-22.5, 22.5, li / 13), 6.4, 12.8);
      dummy.scale.setScalar(1.0); dummy.updateMatrix(); lampInst.setMatrixAt(li, dummy.matrix);
    }
    lampInst.instanceMatrix.needsUpdate = true;
    lankaRoot.add(lampInst);

    return {
      group: lankaRoot,
      setMood: function (moodKey) {
        if (moodKey === 'coastal_daylight') {
          islandMat.color.setHex(0x6b7c8a); islandMat.emissive.setHex(0x465866);
          lankaGoldMat.emissive.setHex(0xe8c468); lankaGoldMat.emissiveIntensity = 0.56;
        } else if (moodKey === 'storm_eclipse') {
          islandMat.color.setHex(0x281e36); islandMat.emissive.setHex(0x1a1228);
          lankaGoldMat.emissive.setHex(0xff8c3d); lankaGoldMat.emissiveIntensity = 0.72;
        } else {
          islandMat.color.setHex(0x452b3b); islandMat.emissive.setHex(0x2b1626);
          lankaGoldMat.emissive.setHex(0xffbe4a); lankaGoldMat.emissiveIntensity = 0.84;
        }
      }
    };
  }

  // ==========================================================================
  // SECTION 3: FAR-LEFT DISTANT MISTY VIOLET COASTAL MOUNTAIN RIDGE
  // ==========================================================================
  function buildFarLeftDistantHeadland(THREE, noiseInst) {
    var SX = 32, SZ = 14, pos = new Float32Array((SX + 1) * (SZ + 1) * 3), idx = new Uint32Array(SX * SZ * 6), vp = 0;
    for (var iz = 0; iz <= SZ; iz++) {
      var v = iz / SZ, lz = (v - 0.5) * 28.0;
      for (var ix = 0; ix <= SX; ix++) {
        var u = ix / SX, lx = M.lerp(-122.0, -28.0, u);
        var slopeDown = Math.pow(1.0 - u, 1.35), zMask = Math.sin(v * Math.PI);
        var ridge = noiseInst ? noiseInst.fbm2(lx * 0.04, lz * 0.05, 3, 0.5, 2.0) * 0.5 + 0.5 : 0.5;
        pos[vp + 0] = lx; pos[vp + 1] = -2.0 + (slopeDown * 18.0 * (0.65 + 0.55 * ridge)) * zMask; pos[vp + 2] = -98.0 + lz; vp += 3;
      }
    }
    var ptr = 0, st = SX + 1;
    for (var r = 0; r < SZ; r++) for (var c = 0; c < SX; c++) {
      var a = r * st + c, b = (r + 1) * st + c;
      idx[ptr++] = a; idx[ptr++] = b; idx[ptr++] = a + 1; idx[ptr++] = b; idx[ptr++] = b + 1; idx[ptr++] = a + 1;
    }
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setIndex(new THREE.BufferAttribute(idx, 1)); geo.computeVertexNormals();
    var mat = new THREE.MeshStandardMaterial({ color: 0x5c3452, emissive: 0x45223e, emissiveIntensity: 0.45, roughness: 0.94, fog: false });
    return { mesh: new THREE.Mesh(geo, mat), material: mat };
  }

  // ==========================================================================
  // SECTION 4: RAZOR-SHARP `1024x512` 3D VOLUMETRIC TWILIGHT SUNSET CLOUDS
  // ==========================================================================
  function build3DVolumetricSunsetClouds(THREE, cloudTex) {
    var grp = new THREE.Group(); grp.name = 'VOLUMETRIC_3D_TWILIGHT_CLOUDS_V81';
    var planeGeo = new THREE.PlaneGeometry(1.0, 1.0), clouds = [];

    // Hero Framing Twilight Clouds floating cleanly above the Setting Sun & Swarna Lanka!
    var cloudSpecs = [
      { x:  -5.0, y: 17.5, z: -102.0, w: 36.0, h: 11.5, op: 0.92, spd: 0.24, ph: 0.0 },
      { x:   8.0, y: 28.0, z: -108.0, w: 50.0, h: 15.0, op: 0.88, spd: 0.20, ph: 1.4 },
      { x: -38.0, y: 22.5, z:  -98.0, w: 40.0, h: 12.5, op: 0.84, spd: 0.22, ph: 2.8 },
      { x:  42.0, y: 21.5, z: -100.0, w: 38.0, h: 12.0, op: 0.84, spd: 0.22, ph: 4.1 }
    ];

    var rng = M.mulberry32(87101);
    for (var i = 0; i < 14; i++) {
      var side = i % 2 === 0 ? -1 : 1;
      cloudSpecs.push({
        x: side * (26.0 + rng() * 88.0), y: 14.0 + rng() * 24.0, z: -84.0 - rng() * 44.0,
        w: 28.0 + rng() * 32.0, h: 8.8 + rng() * 10.5, op: 0.56 + rng() * 0.26, spd: 0.14 + rng() * 0.16, ph: rng() * M.TAU
      });
    }

    for (var k = 0; k < cloudSpecs.length; k++) {
      var cs = cloudSpecs[k];
      var mat = new THREE.MeshBasicMaterial({ map: cloudTex, color: 0xffffff, transparent: true, opacity: cs.op, depthWrite: false, fog: false });
      var m = new THREE.Mesh(planeGeo, mat);
      m.position.set(cs.x, cs.y, cs.z); m.scale.set(cs.w, cs.h, 1.0); grp.add(m);
      clouds.push({ mesh: m, mat: mat, baseX: cs.x, amp: 2.0 + (k % 3) * 1.4, spd: cs.spd, ph: cs.ph });
    }

    return {
      group: grp,
      setMood: function (moodKey) {
        var tint = moodKey === 'coastal_daylight' ? 0xf2f7ff : (moodKey === 'storm_eclipse' ? 0x6b5c8a : 0xffffff);
        for (var i = 0; i < clouds.length; i++) clouds[i].mat.color.setHex(tint);
      },
      update: function (t) {
        for (var i = 0; i < clouds.length; i++) {
          var c = clouds[i]; c.mesh.position.x = c.baseX + Math.sin(t * c.spd * 0.25 + c.ph) * c.amp;
        }
      }
    };
  }

  // ==========================================================================
  // SECTION 5: 18 SOARING BACKLIT TWILIGHT SEABIRDS (`SAMUDRA PAKSHI`)
  // ==========================================================================
  function buildSoaringSunsetSeabirds(THREE) {
    var verts = new Float32Array([
       0.00, 0.00,  0.28,  0.00, 0.04,  0.06, -0.06, 0.00, -0.04,  0.06, 0.00, -0.04,  0.00, 0.02, -0.32,
      -0.38, 0.06,  0.04, -0.82, 0.02, -0.08, -0.36, 0.01, -0.14,
       0.38, 0.06,  0.04,  0.82, 0.02, -0.08,  0.36, 0.01, -0.14
    ]);
    var idx = [0,1,2, 0,3,1, 1,4,2, 1,3,4, 1,5,2, 2,5,7, 5,6,7, 1,3,8, 3,10,8, 8,10,9];
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(verts, 3));
    geo.setIndex(idx); geo.computeVertexNormals();

    var mat = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0.0 } },
      vertexShader: [
        'varying float vSpan; uniform float uTime;',
        'void main() {',
        '  vec3 p = position; float sp = abs(p.x); vSpan = sp;',
        '  vec4 wc = modelMatrix * vec4(0.0, 0.0, 0.0, 1.0);',
        '  #ifdef USE_INSTANCING', '    wc = modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);', '#endif',
        '  float sd = wc.x * 1.7 + wc.z * 0.9;',
        '  float gate = smoothstep(-0.2, 0.45, sin(uTime * 0.65 + sd));',
        '  float fl = uTime * 7.4 + sd * 4.0;',
        '  p.y += (sin(fl) * 0.22 * sp + sin(fl - 0.65) * 0.34 * (sp * sp)) * gate;',
        '  vec4 mv = vec4(p, 1.0);',
        '  #ifdef USE_INSTANCING', '    mv = instanceMatrix * mv;', '#endif',
        '  gl_Position = projectionMatrix * modelViewMatrix * mv;',
        '}'
      ].join('\n'),
      fragmentShader: 'varying float vSpan; void main() { vec3 c = mix(vec3(0.24, 0.14, 0.20), vec3(0.10, 0.06, 0.12), smoothstep(0.35, 0.78, vSpan)); gl_FragColor = vec4(c, 1.0); }',
      side: THREE.DoubleSide
    });

    var COUNT = 18, inst = new THREE.InstancedMesh(geo, mat, COUNT); inst.frustumCulled = false;
    var rng = M.mulberry32(87601), orbits = [], dummy = new THREE.Object3D();
    for (var i = 0; i < COUNT; i++) {
      orbits.push({
        cx: (rng() - 0.5) * 44.0, cy: 6.5 + rng() * 9.5, cz: -18.0 - rng() * 54.0,
        rx: 6.0 + rng() * 9.5, rz: 4.0 + rng() * 6.5,
        spd: (0.22 + rng() * 0.24) * (i % 2 === 0 ? 1 : -1), ph: rng() * M.TAU, sc: 0.48 + rng() * 0.28
      });
    }

    return {
      mesh: inst,
      update: function (t) {
        mat.uniforms.uTime.value = t;
        for (var i = 0; i < COUNT; i++) {
          var b = orbits[i], a = b.ph + t * b.spd;
          var x = b.cx + Math.cos(a) * b.rx, z = b.cz + Math.sin(a) * b.rz, y = b.cy + Math.sin(a * 2.0) * 0.6;
          dummy.position.set(x, y, z);
          dummy.rotation.set(0, Math.atan2(-Math.sin(a) * b.rx * b.spd, Math.cos(a) * b.rz * b.spd), -b.spd * 0.6 * Math.cos(a));
          dummy.scale.setScalar(b.sc); dummy.updateMatrix(); inst.setMatrixAt(i, dummy.matrix);
        }
        inst.instanceMatrix.needsUpdate = true;
      }
    };
  }

  // ==========================================================================
  // SECTION 6: MASTER HORIZON SUN, 100-YOJAN LANKA & CLOUDS ASSEMBLER
  // ==========================================================================
  function buildHorizonAndLanka(THREE, mats) {
    var archKit = STUDIO._SamudraArchKit;
    var texMod = STUDIO._SamudraTextures;
    var noiseInst = new texMod.FastNoise2D(89901);

    var grp = new THREE.Group();
    grp.name = 'HORIZON_SUN_100_YOJAN_LANKA_AND_CLOUDS_V81';

    var sunObj = buildProceduralHorizonSun(THREE);
    grp.add(sunObj.mesh);

    var lankaObj = buildDistantSwarnaLankaCitadel(THREE, mats, archKit, noiseInst);
    grp.add(lankaObj.group);

    var leftHeadland = buildFarLeftDistantHeadland(THREE, noiseInst);
    grp.add(leftHeadland.mesh);

    var cloudDeck = build3DVolumetricSunsetClouds(THREE, mats.textures.sunsetCloud);
    grp.add(cloudDeck.group);

    var seabirds = buildSoaringSunsetSeabirds(THREE);
    grp.add(seabirds.mesh);

    return {
      group: grp,
      sunObj: sunObj,
      lankaObj: lankaObj,

      setMood: function (moodKey) {
        lankaObj.setMood(moodKey);
        cloudDeck.setMood(moodKey);
        if (moodKey === 'coastal_daylight') {
          leftHeadland.material.color.setHex(0x6d8aa3); leftHeadland.material.emissive.setHex(0x4a6982);
          sunObj.material.uniforms.uLimbCol.value.setHex(0xffe69c);
          sunObj.material.uniforms.uMieCol.value.setHex(0xffd27a);
        } else if (moodKey === 'storm_eclipse') {
          leftHeadland.material.color.setHex(0x281e3b); leftHeadland.material.emissive.setHex(0x1b132b);
          sunObj.material.uniforms.uLimbCol.value.setHex(0xff6b38);
          sunObj.material.uniforms.uMieCol.value.setHex(0xb82e38);
        } else {
          leftHeadland.material.color.setHex(0x5c3452); leftHeadland.material.emissive.setHex(0x45223e);
          sunObj.material.uniforms.uLimbCol.value.setHex(0xffb44c);
          sunObj.material.uniforms.uMieCol.value.setHex(0xf07838);
        }
      },

      update: function (timeSec) {
        var t = Math.max(0, timeSec || 0);
        sunObj.material.uniforms.uTime.value = t;
        cloudDeck.update(t);
        seabirds.update(t);
      }
    };
  }

  // ==========================================================================
  // REGISTER MODULE ON `window.UNTOLD_STUDIO`
  // ==========================================================================
  var API = {
    SUN_X: SUN_X, SUN_Y: SUN_Y, SUN_Z: SUN_Z,
    LANKA_X: LANKA_X, LANKA_Z: LANKA_Z, LANKA_SCALE: LANKA_SCALE,
    buildHorizonAndLanka: buildHorizonAndLanka
  };

  STUDIO._SamudraHorizonLanka = API;
  STUDIO.registerModule('world_02d_samudra_horizon_lanka', API, { version: '8.1.0', phase: 3 });
})(window);