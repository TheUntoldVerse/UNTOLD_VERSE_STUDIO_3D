/* ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO
 * WORLD #8: VEDIC RISHI TAPOVAN AASHRAM
 * FILE 4 OF 5: world_08d_aashram_river_life.js (v2.0 — Wildlife, Pond & Hills)
 * ----------------------------------------------------------------------------
 * Path: universe/worlds_3d/aashram/world_08d_aashram_river_life.js
 * Namespace: STUDIO._AashramRiverLife
 *
 * v2.0 REALISTIC WILDLIFE, POND & HILLSIDE UPGRADES:
 *   • Anatomically Smooth Sculpted Gau-Mata Cows (ZERO Minecraft Cube Heads!):
 *     Smooth tapered Lathe head & snout, curved Tube neck, organic Zebu
 *     shoulder hump & curved throat dewlap, 2-segment tapered legs w/ hooves,
 *     lyre-curved horns, drooping ears & swishing tail (ZERO pillar hits!)
 *   • Natural Organic Pond Geometry (irregular shoreline lobes matching 08b!)
 *     + Painted Earthen Mitti-ke-Matke beside narrow angled Ghat landing!
 *   • Fibrous-Trunk Kela (Banana) Plants w/ Gracefully Drooping Curved Fronds!
 *   • Deep-Sunk Flared Hillside Trunks (-1.10m w/ lush low emerald canopy ->
 *     ZERO floating tree trunks on slopes, ZERO dead brown/white leaves!)
 *   • 820+ GPU-Wind Meadow Grasses, Sword Ferns & Wildflowers + Valley Mist!
 * ============================================================================ */
(function (global) {
  'use strict';

  var STUDIO = global.UNTOLD_STUDIO;
  if (!STUDIO) {
    throw new Error('[world_08d_aashram_river_life] UNTOLD_STUDIO core not loaded!');
  }
  var M = STUDIO.MathKit;

  /* --------------------------------------------------------------------------
   * 1. 100% OPAQUE LOTUS POND SHADER, GOD-RAYS & VALLEY MIST SHADERS
   * -------------------------------------------------------------------------- */
  function createPondWaterMaterial(THREE, lin3) {
    var colDeep = lin3(0.015, 0.130, 0.118);
    var colShallow = lin3(0.088, 0.195, 0.110);
    var colSky = lin3(0.42, 0.64, 0.78);
    var colSun = lin3(1.00, 0.88, 0.58);

    return new THREE.ShaderMaterial({
      transparent: false,
      depthWrite: true,
      uniforms: {
        uTime: { value: 0 },
        uDeepColor: { value: new THREE.Vector3(colDeep[0], colDeep[1], colDeep[2]) },
        uShallowColor: { value: new THREE.Vector3(colShallow[0], colShallow[1], colShallow[2]) },
        uSkyColor: { value: new THREE.Vector3(colSky[0], colSky[1], colSky[2]) },
        uSunColor: { value: new THREE.Vector3(colSun[0], colSun[1], colSun[2]) },
        uSunDir: { value: new THREE.Vector3(-0.38, 0.52, -0.76).normalize() },
        uSunIntensity: { value: 1.05 }
      },
      vertexShader: [
        'varying vec2 vUv;',
        'varying vec3 vWorldPos;',
        'uniform float uTime;',
        'void main() {',
        '  vUv = uv;',
        '  vec3 p = position;',
        '  float rip = sin(p.x * 2.4 + uTime * 1.8) * 0.006 + cos(p.y * 2.8 - uTime * 1.5) * 0.006;',
        '  p.z += rip;',
        '  vec4 wp = modelMatrix * vec4(p, 1.0);',
        '  vWorldPos = wp.xyz;',
        '  gl_Position = projectionMatrix * viewMatrix * wp;',
        '}'
      ].join('\n'),
      fragmentShader: [
        'varying vec2 vUv;',
        'varying vec3 vWorldPos;',
        'uniform float uTime;',
        'uniform float uSunIntensity;',
        'uniform vec3 uDeepColor;',
        'uniform vec3 uShallowColor;',
        'uniform vec3 uSkyColor;',
        'uniform vec3 uSunColor;',
        'uniform vec3 uSunDir;',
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
        'void main() {',
        '  vec2 p1 = vWorldPos.xz * 2.8 + vec2(uTime * 0.16, -uTime * 0.12);',
        '  vec2 p2 = vWorldPos.xz * 5.6 + vec2(-uTime * 0.22, uTime * 0.18);',
        '  float n1 = noise2(p1);',
        '  float n2 = noise2(p2);',
        '  vec3 N = normalize(vec3((n1 - 0.5) * 0.22 + (n2 - 0.5) * 0.16, 1.0, (noise2(p1 + 0.3) - 0.5) * 0.22));',
        '  vec3 V = normalize(cameraPosition - vWorldPos);',
        '',
        '  float ndotv = clamp(dot(N, V), 0.0, 1.0);',
        '  float om = 1.0 - ndotv;',
        '  float fresnel = 0.03 + 0.97 * (om * om * om * om);',
        '',
        '  float rad = length(vUv - vec2(0.5)) * 2.0;',
        '  float edgeShallow = smoothstep(0.50, 0.96, rad);',
        '  vec3 baseWater = mix(uDeepColor, uShallowColor, edgeShallow * 0.85);',
        '  vec3 col = mix(baseWater, uSkyColor, clamp(fresnel * 0.42, 0.0, 0.48));',
        '',
        '  vec3 H = normalize(uSunDir + V);',
        '  float s = clamp(dot(N, H), 0.0, 1.0);',
        '  float s2 = s * s;',
        '  float s4 = s2 * s2;',
        '  float s8 = s4 * s4;',
        '  float s32 = s8 * s8 * s8 * s8;',
        '  col += uSunColor * (s32 * 1.15 + s8 * 0.10) * uSunIntensity;',
        '',
        '  gl_FragColor = vec4(clamp(col, 0.0, 1.38), 1.0);',
        '}'
      ].join('\n')
    });
  }

  function createGodRayMaterial(THREE, lin3) {
    var colGold = lin3(1.00, 0.84, 0.48);
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uRayColor: { value: new THREE.Vector3(colGold[0], colGold[1], colGold[2]) },
        uOpacity: { value: 0.18 }
      },
      vertexShader: [
        'varying vec2 vUv;',
        'void main() {',
        '  vUv = uv;',
        '  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);',
        '}'
      ].join('\n'),
      fragmentShader: [
        'varying vec2 vUv;',
        'uniform float uTime;',
        'uniform vec3 uRayColor;',
        'uniform float uOpacity;',
        'void main() {',
        '  float hDist = abs(vUv.x - 0.5) * 2.0;',
        '  float edgeFade = clamp(1.0 - hDist, 0.0, 1.0);',
        '  edgeFade = edgeFade * edgeFade * (3.0 - 2.0 * edgeFade);',
        '  float topFade = smoothstep(1.0, 0.66, vUv.y);',
        '  float botFade = smoothstep(0.0, 0.30, vUv.y);',
        '  float dapple = 0.76 + 0.24 * sin(vUv.x * 16.0 + uTime * 0.40) * cos(vUv.y * 5.0 - uTime * 0.25);',
        '  float alpha = edgeFade * topFade * botFade * dapple * uOpacity;',
        '  gl_FragColor = vec4(clamp(uRayColor * alpha, 0.0, 1.38), alpha);',
        '}'
      ].join('\n')
    });
  }

  function createSoftMistMaterial(THREE, mistTex, lin3) {
    var col = lin3(0.90, 0.94, 0.96);
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: {
        uMap: { value: mistTex },
        uColor: { value: new THREE.Vector3(col[0], col[1], col[2]) },
        uOpacity: { value: 0.28 }
      },
      vertexShader: [
        'varying vec2 vUv;',
        'void main() {',
        '  vUv = uv;',
        '  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);',
        '}'
      ].join('\n'),
      fragmentShader: [
        'varying vec2 vUv;',
        'uniform sampler2D uMap;',
        'uniform vec3 uColor;',
        'uniform float uOpacity;',
        'void main() {',
        '  vec4 texel = texture2D(uMap, vUv);',
        '  float fx = clamp(1.0 - abs(vUv.x - 0.5) * 2.0, 0.0, 1.0);',
        '  float fy = clamp(1.0 - abs(vUv.y - 0.5) * 2.0, 0.0, 1.0);',
        '  float bell = (fx * fx) * (fy * fy);',
        '  float a = texel.a * bell * uOpacity;',
        '  gl_FragColor = vec4(clamp(uColor, 0.0, 1.38), a);',
        '}'
      ].join('\n')
    });
  }

  /* --------------------------------------------------------------------------
   * 2. SCULPTED REALISTIC AASHRAM WILDLIFE (SMOOTH ORGANIC ANATOMY!)
   * -------------------------------------------------------------------------- */
  function buildPeacock(THREE, spot, mats, geos, localMats) {
    var g = new THREE.Group();
    g.position.set(spot.x, spot.y, spot.z);
    g.rotation.y = spot.rotY || 0;

    var bodyPts = [
      new THREE.Vector2(0.01, -0.26),
      new THREE.Vector2(0.11, -0.14),
      new THREE.Vector2(0.15, 0.02),
      new THREE.Vector2(0.12, 0.18),
      new THREE.Vector2(0.01, 0.25)
    ];
    var bodyGeo = new THREE.LatheGeometry(bodyPts, 14);
    bodyGeo.rotateX(Math.PI * 0.44);
    geos.push(bodyGeo);
    var body = new THREE.Mesh(bodyGeo, mats.peacockBlueMat);
    body.position.set(0, 0.46, 0); body.castShadow = true;
    g.add(body);

    var legGeo = new THREE.CylinderGeometry(0.014, 0.011, 0.36, 6);
    geos.push(legGeo);
    [-0.06, 0.06].forEach(function (lx) {
      var leg = new THREE.Mesh(legGeo, mats.splitBambooMat);
      leg.position.set(lx, 0.18, -0.02);
      g.add(leg);
    });

    var headGrp = new THREE.Group();
    headGrp.position.set(0, 0.56, 0.16);

    var neckCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, 0.16, 0.08),
      new THREE.Vector3(0, 0.32, 0.05)
    ]);
    var neckGeo = new THREE.TubeGeometry(neckCurve, 8, 0.042, 8, false);
    var headGeo = new THREE.SphereGeometry(0.052, 10, 8);
    var beakGeo = new THREE.ConeGeometry(0.018, 0.068, 6);
    beakGeo.rotateX(Math.PI * 0.5);
    var crestGeo = new THREE.CylinderGeometry(0.004, 0.002, 0.075, 4);
    geos.push(neckGeo, headGeo, beakGeo, crestGeo);

    var neck = new THREE.Mesh(neckGeo, mats.peacockBlueMat);
    var head = new THREE.Mesh(headGeo, mats.peacockBlueMat);
    head.position.set(0, 0.34, 0.06);
    var beak = new THREE.Mesh(beakGeo, localMats.hornBeakMat);
    beak.position.set(0, 0.33, 0.12);
    headGrp.add(neck, head, beak);

    for (var cr = -1; cr <= 1; cr++) {
      var pl = new THREE.Mesh(crestGeo, mats.peacockBlueMat);
      pl.position.set(cr * 0.014, 0.41, 0.04);
      pl.rotation.z = -cr * 0.28; pl.rotation.x = -0.25;
      headGrp.add(pl);
    }
    g.add(headGrp);

    var trainGeo = new THREE.PlaneGeometry(0.88, 1.38, 6, 8);
    trainGeo.translate(0, -0.69, 0);
    var tp = trainGeo.attributes.position;
    for (var i = 0; i < tp.count; i++) {
      var y = tp.getY(i), t = -y / 1.38;
      var arch = Math.sin(t * Math.PI * 0.65) * 0.18;
      tp.setZ(i, -t * 1.15);
      tp.setY(i, -t * 0.42 + arch - Math.abs(tp.getX(i)) * 0.12);
    }
    trainGeo.computeVertexNormals();
    geos.push(trainGeo);

    var train = new THREE.Mesh(trainGeo, mats.peacockTrainMat);
    train.position.set(0, 0.46, -0.20); train.castShadow = true;
    g.add(train);

    return { group: g, headGrp: headGrp, train: train };
  }

  function buildRestingChitalDeer(THREE, spot, mats, geos, localMats, hasAntlers) {
    var g = new THREE.Group();
    g.position.set(spot.x, spot.y, spot.z);
    g.rotation.y = spot.rotY || 0;
    g.scale.setScalar(spot.scale || 1.0);

    var torsoPts = [
      new THREE.Vector2(0.01, -0.52),
      new THREE.Vector2(0.20, -0.34),
      new THREE.Vector2(0.23, 0.0),
      new THREE.Vector2(0.19, 0.34),
      new THREE.Vector2(0.01, 0.48)
    ];
    var torsoGeo = new THREE.LatheGeometry(torsoPts, 14);
    torsoGeo.rotateX(Math.PI * 0.5);
    torsoGeo.scale(0.88, 0.94, 1.0);
    geos.push(torsoGeo);
    var torso = new THREE.Mesh(torsoGeo, mats.deerCoatMat);
    torso.position.set(0, 0.23, 0); torso.castShadow = true; torso.receiveShadow = true;
    g.add(torso);

    var tuckedGeo = new THREE.CylinderGeometry(0.042, 0.032, 0.42, 7);
    tuckedGeo.rotateX(Math.PI * 0.48);
    geos.push(tuckedGeo);
    [[-0.15, 0.08, 0.28, 0.16], [0.15, 0.08, 0.28, -0.16], [-0.18, 0.09, -0.26, -0.22], [0.18, 0.09, -0.26, 0.22]].forEach(function (lg) {
      var lm = new THREE.Mesh(tuckedGeo, mats.deerCoatMat);
      lm.position.set(lg[0], lg[1], lg[2]); lm.rotation.y = lg[3];
      g.add(lm);
    });

    var headPivot = new THREE.Group();
    headPivot.position.set(0, 0.32, 0.34);

    var neckCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, 0.20, 0.12),
      new THREE.Vector3(0, 0.38, 0.16)
    ]);
    var neckGeo = new THREE.TubeGeometry(neckCurve, 8, 0.075, 8, false);
    var headGeo = new THREE.ConeGeometry(0.082, 0.28, 10);
    headGeo.rotateX(Math.PI * 0.56);
    var earGeo = new THREE.ConeGeometry(0.032, 0.12, 6);
    var noseGeo = new THREE.SphereGeometry(0.024, 6, 6);
    geos.push(neckGeo, headGeo, earGeo, noseGeo);

    var neck = new THREE.Mesh(neckGeo, mats.deerCoatMat); neck.castShadow = true;
    var head = new THREE.Mesh(headGeo, mats.deerCoatMat); head.position.set(0, 0.42, 0.24); head.castShadow = true;
    var nose = new THREE.Mesh(noseGeo, localMats.darkHoofMat); nose.position.set(0, 0.40, 0.38);

    var earL = new THREE.Mesh(earGeo, mats.deerCoatMat);
    earL.position.set(-0.08, 0.48, 0.15); earL.rotation.set(-0.2, 0, 0.85);
    var earR = new THREE.Mesh(earGeo, mats.deerCoatMat);
    earR.position.set(0.08, 0.48, 0.15); earR.rotation.set(-0.2, 0, -0.85);
    headPivot.add(neck, head, nose, earL, earR);

    if (hasAntlers) {
      var antStemGeo = new THREE.CylinderGeometry(0.010, 0.015, 0.34, 6);
      antStemGeo.translate(0, 0.17, 0);
      var tineGeo = new THREE.CylinderGeometry(0.006, 0.010, 0.14, 5);
      tineGeo.translate(0, 0.07, 0);
      geos.push(antStemGeo, tineGeo);

      [-1, 1].forEach(function (side) {
        var ant = new THREE.Group();
        ant.position.set(side * 0.04, 0.48, 0.16);
        ant.rotation.set(-0.35, 0, -side * 0.36);
        var mainStem = new THREE.Mesh(antStemGeo, localMats.hornBeakMat);
        var tine = new THREE.Mesh(tineGeo, localMats.hornBeakMat);
        tine.position.set(0, 0.16, 0); tine.rotation.x = 0.65;
        ant.add(mainStem, tine);
        headPivot.add(ant);
      });
    }
    g.add(headPivot);

    return { group: g, torso: torso, headPivot: headPivot, earL: earL, earR: earR };
  }

  /* Anatomically Smooth Sculpted Gau-Mata Cow (ZERO Cube/Box Parts!) */
  function buildIndianGauMata(THREE, spot, mats, geos, localMats) {
    var g = new THREE.Group();
    g.position.set(spot.x, spot.y, spot.z);
    g.rotation.y = spot.rotY || 0;
    var coatMat = spot.isWhite ? mats.cowWhiteMat : mats.cowBrownMat;

    // 1. Smooth Rib-Barrel Torso w/ Organic Pelvis & Shoulder Taper
    var bodyPts = [
      new THREE.Vector2(0.01, -0.78),
      new THREE.Vector2(0.26, -0.66),
      new THREE.Vector2(0.36, -0.44),
      new THREE.Vector2(0.41, -0.04),
      new THREE.Vector2(0.38, 0.36),
      new THREE.Vector2(0.32, 0.60),
      new THREE.Vector2(0.01, 0.72)
    ];
    var bodyGeo = new THREE.LatheGeometry(bodyPts, 18);
    bodyGeo.rotateX(Math.PI * 0.5);
    bodyGeo.scale(0.84, 1.06, 1.0);

    // Organic Teardrop-Lathe Zebu Shoulder Hump (blending smoothly into shoulders!)
    var humpPts = [
      new THREE.Vector2(0.01, 0.0),
      new THREE.Vector2(0.18, 0.04),
      new THREE.Vector2(0.16, 0.16),
      new THREE.Vector2(0.11, 0.28),
      new THREE.Vector2(0.01, 0.34)
    ];
    var humpGeo = new THREE.LatheGeometry(humpPts, 14);
    humpGeo.scale(0.76, 1.0, 1.25);

    // Soft Curved Throat Dewlap Ridge (Lathe fin — NOT a blocky box!)
    var dewPts = [
      new THREE.Vector2(0.01, -0.22),
      new THREE.Vector2(0.06, -0.10),
      new THREE.Vector2(0.08, 0.04),
      new THREE.Vector2(0.05, 0.18),
      new THREE.Vector2(0.01, 0.24)
    ];
    var dewlapGeo = new THREE.LatheGeometry(dewPts, 10);
    dewlapGeo.scale(0.55, 1.0, 1.45);
    geos.push(bodyGeo, humpGeo, dewlapGeo);

    var body = new THREE.Mesh(bodyGeo, coatMat);
    body.position.set(0, 0.98, 0); body.castShadow = true; body.receiveShadow = true;
    var hump = new THREE.Mesh(humpGeo, coatMat);
    hump.position.set(0, 1.26, 0.36); hump.rotation.x = -0.18; hump.castShadow = true;
    var dewlap = new THREE.Mesh(dewlapGeo, coatMat);
    dewlap.position.set(0, 0.88, 0.72); dewlap.rotation.x = 0.56;
    g.add(body, hump, dewlap);

    // 2. Sculpted 2-Segment Anatomical Legs (Upper Thigh/Shoulder -> Knee -> Cannon -> Dark Hoof!)
    var legPts = [
      new THREE.Vector2(0.01, 0.0),
      new THREE.Vector2(0.046, 0.06),
      new THREE.Vector2(0.044, 0.36), // Fetlock & slender cannon
      new THREE.Vector2(0.060, 0.44), // Knee / Hock joint
      new THREE.Vector2(0.095, 0.72), // Muscular upper thigh/shoulder!
      new THREE.Vector2(0.115, 0.86),
      new THREE.Vector2(0.01, 0.90)
    ];
    var legGeo = new THREE.LatheGeometry(legPts, 10);
    var hoofGeo = new THREE.CylinderGeometry(0.044, 0.052, 0.065, 10);
    geos.push(legGeo, hoofGeo);

    [[-0.20, 0.48], [0.20, 0.48], [-0.20, -0.48], [0.20, -0.48]].forEach(function (lp) {
      var leg = new THREE.Mesh(legGeo, coatMat);
      leg.position.set(lp[0], 0.02, lp[1]); leg.castShadow = true;
      var hoof = new THREE.Mesh(hoofGeo, localMats.darkHoofMat);
      hoof.position.set(lp[0], 0.032, lp[1]);
      g.add(leg, hoof);
    });

    // 3. Smooth Curved Neck, Sculpted Tapered Snout/Head, Eyes, Ears & Lyre Horns!
    var headGrp = new THREE.Group();
    headGrp.position.set(0, 1.06, 0.62);

    var neckCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.04, -0.06),
      new THREE.Vector3(0, 0.06, 0.14),
      new THREE.Vector3(0, 0.15, 0.30)
    ]);
    var neckGeo = new THREE.TubeGeometry(neckCurve, 10, 0.175, 12, false);

    // Smooth Anatomical Cow Head Profile (Forehead -> Cheekbones -> Soft Tapered Muzzle Snout!)
    var headPts = [
      new THREE.Vector2(0.01, -0.14),
      new THREE.Vector2(0.145, -0.08), // Rounded cranium back
      new THREE.Vector2(0.152, 0.02),  // Brow & cheeks
      new THREE.Vector2(0.115, 0.14),  // Bridge of nose
      new THREE.Vector2(0.092, 0.25),  // Soft broad muzzle snout
      new THREE.Vector2(0.01, 0.28)
    ];
    var headGeo = new THREE.LatheGeometry(headPts, 14);
    headGeo.rotateX(Math.PI * 0.5);
    headGeo.scale(0.86, 0.94, 1.0);

    var muzzleGeo = new THREE.SphereGeometry(0.072, 10, 8);
    muzzleGeo.scale(1.12, 0.78, 0.72);
    var eyeGeo = new THREE.SphereGeometry(0.020, 8, 6);
    var earGeo = new THREE.ConeGeometry(0.048, 0.18, 8);
    earGeo.scale(1.2, 1.0, 0.45);
    geos.push(neckGeo, headGeo, muzzleGeo, eyeGeo, earGeo);

    var neck = new THREE.Mesh(neckGeo, coatMat);
    var headPivot = new THREE.Group();
    headPivot.position.set(0, 0.16, 0.34);
    headPivot.rotation.x = 0.38;

    var headMesh = new THREE.Mesh(headGeo, coatMat);
    headMesh.castShadow = true;
    var muzzle = new THREE.Mesh(muzzleGeo, localMats.cowMuzzleMat);
    muzzle.position.set(0, -0.01, 0.24);
    headPivot.add(headMesh, muzzle);

    [-1, 1].forEach(function (side) {
      var eye = new THREE.Mesh(eyeGeo, localMats.darkHoofMat);
      eye.position.set(side * 0.105, 0.038, 0.06);

      var ear = new THREE.Mesh(earGeo, coatMat);
      ear.position.set(side * 0.16, 0.04, -0.04);
      ear.rotation.set(0.2, 0, -side * 1.15);

      // Graceful Curved Lyre Horn (CatmullRomCurve3!)
      var hCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(side * 0.08, 0.10, -0.02),
        new THREE.Vector3(side * 0.11, 0.22, 0.05)
      ]);
      var hornGeo = new THREE.TubeGeometry(hCurve, 8, 0.022, 7, false);
      geos.push(hornGeo);
      var horn = new THREE.Mesh(hornGeo, localMats.hornBeakMat);
      horn.position.set(side * 0.07, 0.10, -0.04);

      headPivot.add(eye, ear, horn);
    });

    headGrp.add(neck, headPivot);
    g.add(headGrp);

    // 4. Tail Pivot w/ Dark Tail Brush
    var tailPivot = new THREE.Group();
    tailPivot.position.set(0, 1.12, -0.72);
    var tailGeo = new THREE.CylinderGeometry(0.022, 0.012, 0.62, 6);
    tailGeo.translate(0, -0.31, 0);
    var tuftGeo = new THREE.ConeGeometry(0.028, 0.12, 6);
    tuftGeo.rotateX(Math.PI); tuftGeo.translate(0, -0.64, 0);
    geos.push(tailGeo, tuftGeo);
    tailPivot.add(new THREE.Mesh(tailGeo, coatMat), new THREE.Mesh(tuftGeo, localMats.darkHoofMat));
    g.add(tailPivot);

    return { group: g, headGrp: headGrp, tailPivot: tailPivot };
  }

  /* --------------------------------------------------------------------------
   * 3. NATURAL DROOPING KELA (BANANA) GROVES (ZERO PLASTIC PIPES!)
   * -------------------------------------------------------------------------- */
  function buildDroopingBananaFrondGeo(THREE) {
    var geo = new THREE.PlaneGeometry(0.95, 2.25, 4, 10);
    geo.translate(0, 1.125, 0); // Root at y = 0, tip at y = 2.25
    var pos = geo.attributes.position;
    for (var i = 0; i < pos.count; i++) {
      var x = pos.getX(i);
      var y = pos.getY(i);
      var t = y / 2.25; // 0 at stem -> 1 at leaf tip
      // Graceful outward arch & droop downward toward tip!
      var forwardZ = Math.sin(t * Math.PI * 0.72) * 1.45 + t * 0.55;
      var droopY = t * 1.25 - t * t * 1.35;
      // Gentle V-fold along leaf midrib
      var midribFold = Math.abs(x) * 0.18;
      pos.setXYZ(i, x, droopY - midribFold, forwardZ);
    }
    geo.computeVertexNormals();
    return geo;
  }

  function buildBananaGrove(THREE, cfg, mats, geos) {
    var g = new THREE.Group();
    g.position.set(cfg.x, cfg.y, cfg.z);
    g.rotation.y = cfg.rotY || 0;
    g.scale.setScalar(cfg.s || 1.0);

    var stemCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.06, 0.9, 0.04),
      new THREE.Vector3(0.02, 1.85, -0.02)
    ]);
    var stemGeo = new THREE.TubeGeometry(stemCurve, 8, 0.135, 9, false);
    var leafGeo = buildDroopingBananaFrondGeo(THREE);
    geos.push(stemGeo, leafGeo);

    var stem = new THREE.Mesh(stemGeo, mats.bananaStemMat);
    stem.castShadow = true;
    g.add(stem);

    for (var l = 0; l < 9; l++) {
      var ang = (l / 9) * Math.PI * 2 + (l % 2) * 0.20;
      var lf = new THREE.Mesh(leafGeo, mats.bananaLeafMat);
      lf.position.set(0.02, 1.72 + (l % 3) * 0.10, -0.02);
      lf.rotation.y = ang;
      lf.rotation.x = -0.18 + (l % 3) * 0.14;
      lf.scale.setScalar(0.86 + (l % 3) * 0.14);
      g.add(lf);
    }

    return g;
  }

  function buildCrossedFloraTuftGeometry(THREE, width, height) {
    var halfW = width * 0.5;
    var positions = [], normals = [], uvs = [], indices = [];
    var vOff = 0;

    var angles = [0, Math.PI * 0.34, Math.PI * 0.68];
    for (var k = 0; k < angles.length; k++) {
      var c = Math.cos(angles[k]) * halfW;
      var s = Math.sin(angles[k]) * halfW;
      positions.push(-c, 0, -s, c, 0, s, c, height, s, -c, height, -s);
      for (var n = 0; n < 4; n++) normals.push(0, 1, 0);
      uvs.push(0, 0, 1, 0, 1, 1, 0, 1);
      indices.push(vOff, vOff + 1, vOff + 2, vOff, vOff + 2, vOff + 3);
      vOff += 4;
    }

    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    return geo;
  }

  function buildBoughClusterGeometry(THREE, radiusX, radiusY, cardsCount, seed) {
    var prng = M.mulberry32(seed || 9301);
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
      var sx = radiusX * (0.82 + prng() * 0.36);
      var sy = radiusY * (0.82 + prng() * 0.36);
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
   * 4. BUILD ORGANIC POND, LOTUSES, WILDLIFE, BANANA GROVES, FOREST & MIST
   * -------------------------------------------------------------------------- */
  function build(THREE, texKit, anchors) {
    var root = new THREE.Group();
    root.name = 'Aashram_River_Life_System';
    var geos = [];
    var localMats = [];
    var mats = texKit.mats;
    var utils = texKit.utils;
    var prng = M.mulberry32(9501);

    var sharedLocalMats = {
      hornBeakMat: new THREE.MeshStandardMaterial({ color: 0xc29e68, roughness: 0.62 }),
      darkHoofMat: new THREE.MeshStandardMaterial({ color: 0x1e1a16, roughness: 0.72 }),
      cowMuzzleMat: new THREE.MeshStandardMaterial({ color: 0x4e3c38, roughness: 0.64 })
    };
    localMats.push(sharedLocalMats.hornBeakMat, sharedLocalMats.darkHoofMat, sharedLocalMats.cowMuzzleMat);

    /* --- A. 100% OPAQUE ORGANIC-CURVING LOTUS POND --- */
    var pondGeo = new THREE.CircleGeometry(1.0, 64);
    var pPos = pondGeo.attributes.position;
    for (var pi = 0; pi < pPos.count; pi++) {
      var ux = pPos.getX(pi);
      var uy = pPos.getY(pi);
      var ang = Math.atan2(uy, ux);
      var lobe = 1.0 + 0.14 * Math.sin(ang * 3.0 + 0.8) + 0.08 * Math.cos(ang * 5.0 - 0.5);
      pPos.setX(pi, ux * 7.2 * lobe);
      pPos.setY(pi, uy * 6.2 * lobe);
    }
    pondGeo.computeVertexNormals();
    geos.push(pondGeo);
    var pondMat = createPondWaterMaterial(THREE, utils.lin3);
    localMats.push(pondMat);

    var pondMesh = new THREE.Mesh(pondGeo, pondMat);
    pondMesh.rotation.order = 'YXZ';
    pondMesh.rotation.set(-Math.PI * 0.5, 0, 0);
    pondMesh.position.set(anchors.pondCenter.x, anchors.pondWaterY, anchors.pondCenter.z);
    pondMesh.receiveShadow = false;
    root.add(pondMesh);

    /* --- B. FLOATING LOTUS PADS, KAMAL BLOOMS & MITTI-KE-MATKE --- */
    var padGeo = new THREE.PlaneGeometry(0.68, 0.68);
    geos.push(padGeo);
    var lotusPads = [];

    for (var lp = 0; lp < 16; lp++) {
      var pAng = (lp / 16) * Math.PI * 2 + prng() * 0.4;
      var pRad = 1.1 + prng() * 3.1;
      var px = 10.6 + Math.cos(pAng) * pRad;
      var pz = 7.4 + Math.sin(pAng) * pRad * 0.88;
      if (anchors.getPondDistance(px, pz) > 0.82) continue;

      var pad = new THREE.Mesh(padGeo, mats.lotusPadMat);
      pad.rotation.order = 'YXZ';
      pad.rotation.set(-Math.PI * 0.5, prng() * Math.PI * 2, 0);
      var pSc = 0.72 + prng() * 0.48;
      pad.scale.set(pSc, pSc, 1.0);
      pad.position.set(px, anchors.pondWaterY + 0.018, pz);
      pad.renderOrder = 0;
      root.add(pad);
      lotusPads.push({ mesh: pad, baseY: anchors.pondWaterY + 0.018, phase: prng() * Math.PI * 2 });
    }

    var petalGeo = new THREE.ConeGeometry(0.064, 0.14, 5);
    petalGeo.translate(0, 0.07, 0);
    geos.push(petalGeo);
    for (var lb = 0; lb < Math.min(7, lotusPads.length); lb++) {
      var bPad = lotusPads[lb];
      var flGrp = new THREE.Group();
      flGrp.position.set(bPad.mesh.position.x + 0.05, bPad.baseY + 0.02, bPad.mesh.position.z - 0.03);
      for (var pt = 0; pt < 7; pt++) {
        var pet = new THREE.Mesh(petalGeo, mats.lotusBloomMat);
        pet.rotation.y = (pt / 7) * Math.PI * 2;
        pet.rotation.x = 0.58;
        flGrp.add(pet);
      }
      root.add(flGrp);
    }

    var matkaPts = [
      new THREE.Vector2(0.01, 0.0),
      new THREE.Vector2(0.11, 0.02),
      new THREE.Vector2(0.22, 0.18),
      new THREE.Vector2(0.20, 0.30),
      new THREE.Vector2(0.10, 0.38),
      new THREE.Vector2(0.13, 0.43),
      new THREE.Vector2(0.11, 0.43),
      new THREE.Vector2(0.08, 0.38)
    ];
    var matkaGeo = new THREE.LatheGeometry(matkaPts, 18);
    geos.push(matkaGeo);
    [
      { x: anchors.matkaSpot.x, y: 0.0, z: anchors.matkaSpot.z, s: 1.05 },
      { x: anchors.matkaSpot.x + 0.46, y: 0.0, z: anchors.matkaSpot.z - 0.22, s: 0.84 }
    ].forEach(function (mk) {
      var mm = new THREE.Mesh(matkaGeo, mats.terracottaMat);
      mm.position.set(mk.x, mk.y, mk.z);
      mm.scale.setScalar(mk.s);
      mm.castShadow = true; mm.receiveShadow = true;
      root.add(mm);
    });

    /* --- C. REALISTIC LIVING AASHRAM WILDLIFE --- */
    var peacocks = [];
    anchors.peacockSpots.forEach(function (ps, idx) {
      var pData = buildPeacock(THREE, ps, mats, geos, sharedLocalMats);
      root.add(pData.group);
      peacocks.push({ data: pData, phase: idx * 2.1 });
    });

    var deerList = [];
    anchors.deerSpots.forEach(function (ds, idx) {
      var dData = buildRestingChitalDeer(THREE, ds, mats, geos, sharedLocalMats, idx === 0);
      root.add(dData.group);
      deerList.push({ data: dData, phase: idx * 1.9 });
    });

    var cowList = [];
    anchors.cowSpots.forEach(function (cs, idx) {
      var cData = buildIndianGauMata(THREE, cs, mats, geos, sharedLocalMats);
      root.add(cData.group);
      cowList.push({ data: cData, phase: idx * 2.4 });
    });

    /* --- D. DROOPING KELA (BANANA) GROVES & DEEP-ROOTED LUSH GREEN HILLSIDE TREES --- */
    anchors.bananaGroves.forEach(function (bg) {
      root.add(buildBananaGrove(THREE, bg, mats, geos));
    });

    var fbSpots = anchors.forestBackdropSpots || [];
    if (fbSpots.length > 0) {
      // Taller flared trunks sunk -1.10m into hillside slopes -> ZERO floating bottoms EVER!
      var fbTrunkGeo = new THREE.CylinderGeometry(0.20, 0.56, 7.6, 7);
      fbTrunkGeo.translate(0, 3.8, 0);
      var fbCrownGeo = buildBoughClusterGeometry(THREE, 6.2, 5.2, 10, 9311);
      geos.push(fbTrunkGeo, fbCrownGeo);

      var trunkInst = new THREE.InstancedMesh(fbTrunkGeo, mats.woodlandBarkMat, fbSpots.length);
      var crownInst = new THREE.InstancedMesh(fbCrownGeo, mats.woodlandCanopyMat, fbSpots.length);
      crownInst.castShadow = false;
      crownInst.receiveShadow = true;

      var dum = new THREE.Object3D();
      for (var fi = 0; fi < fbSpots.length; fi++) {
        var fs = fbSpots[fi];
        dum.position.set(fs.x, fs.y, fs.z);
        dum.rotation.set(0, fs.rotY, 0);
        dum.scale.setScalar(fs.scale);
        dum.updateMatrix();
        trunkInst.setMatrixAt(fi, dum.matrix);

        dum.position.set(fs.x, fs.y + 6.4 * fs.scale, fs.z);
        dum.updateMatrix();
        crownInst.setMatrixAt(fi, dum.matrix);
      }
      trunkInst.instanceMatrix.needsUpdate = true;
      crownInst.instanceMatrix.needsUpdate = true;
      root.add(trunkInst, crownInst);
    }

    /* --- E. 820+ GPU-WIND MEADOW GRASS, SWORD FERNS & WILDFLOWERS --- */
    var grassSpots = [];
    var fernSpots = [];
    var flowerSpots = [];

    function isClearYardZone(x, z) {
      var r = Math.hypot(x, z);
      if (r < 4.5) return false;
      if (Math.hypot(x - anchors.havanKundSpot.x, z - anchors.havanKundSpot.z) < 4.2) return false;
      if (Math.hypot(x - anchors.hutLeft.x, z - anchors.hutLeft.z) < 4.4) return false;
      if (Math.hypot(x - anchors.hutRight.x, z - anchors.hutRight.z) < 4.4) return false;
      if (Math.hypot(x - anchors.hutCenterBack.x, z - anchors.hutCenterBack.z) < 2.8) return false;
      if (Math.hypot(x - anchors.gaushalaSpot.x, z - anchors.gaushalaSpot.z) < 3.6) return false;
      if (Math.hypot(x - anchors.banyanChabutraSpot.x, z - anchors.banyanChabutraSpot.z) < 3.6) return false;
      if (anchors.getPondDistance(x, z) < 0.94) return false;
      if (Math.hypot(x - anchors.ghatSpot.x, z - anchors.ghatSpot.z) < 2.3) return false;
      if (Math.hypot(x - anchors.brandStele.x, z - anchors.brandStele.z) < 1.9) return false;
      return true;
    }

    var tries = 0;
    while ((grassSpots.length < 400 || fernSpots.length < 240 || flowerSpots.length < 180) && tries < 6000) {
      tries++;
      var ang = prng() * Math.PI * 2;
      var rad = 4.5 + Math.pow(prng(), 0.78) * 24.5;
      var gx = Math.cos(ang) * rad;
      var gz = Math.sin(ang) * rad;
      if (!isClearYardZone(gx, gz)) continue;

      var gy = anchors.getElevation(gx, gz) - 0.03;
      var item = {
        x: gx, y: gy, z: gz,
        rotY: prng() * Math.PI * 2,
        scale: 0.80 + prng() * 0.56
      };

      var nearPond = anchors.getPondDistance(gx, gz) < 1.35;
      var roll = prng();
      if ((nearPond || roll < 0.32) && fernSpots.length < 240) {
        fernSpots.push(item);
      } else if (roll < 0.78 && grassSpots.length < 400) {
        grassSpots.push(item);
      } else if (flowerSpots.length < 180) {
        flowerSpots.push(item);
      }
    }

    var grassGeo = buildCrossedFloraTuftGeometry(THREE, 1.22, 0.74);
    var fernGeo = buildCrossedFloraTuftGeometry(THREE, 1.30, 0.94);
    var flowerGeo = buildCrossedFloraTuftGeometry(THREE, 1.14, 0.78);
    geos.push(grassGeo, fernGeo, flowerGeo);

    function spawnInst(geo, mat, spots) {
      if (!spots.length) return;
      var inst = new THREE.InstancedMesh(geo, mat, spots.length);
      inst.castShadow = false;
      inst.receiveShadow = true;
      var dum = new THREE.Object3D();
      for (var i = 0; i < spots.length; i++) {
        dum.position.set(spots[i].x, spots[i].y, spots[i].z);
        dum.rotation.set(0, spots[i].rotY, 0);
        dum.scale.setScalar(spots[i].scale);
        dum.updateMatrix();
        inst.setMatrixAt(i, dum.matrix);
      }
      inst.instanceMatrix.needsUpdate = true;
      root.add(inst);
    }

    spawnInst(grassGeo, mats.meadowGrassMat, grassSpots);
    spawnInst(fernGeo, mats.swordFernMat, fernSpots);
    spawnInst(flowerGeo, mats.wildFlowerMat, flowerSpots);

    /* --- F. GOLDEN MORNING SUNBEAMS (renderOrder = 1) & VALLEY MIST (renderOrder = 0) --- */
    var godRayMat = createGodRayMaterial(THREE, utils.lin3);
    var mistMat = createSoftMistMaterial(THREE, texKit.tex.mistPuffTex, utils.lin3);
    localMats.push(godRayMat, mistMat);

    var rayGeo = new THREE.PlaneGeometry(4.4, 21.0);
    var mistGeo = new THREE.PlaneGeometry(24.0, 11.0);
    geos.push(rayGeo, mistGeo);

    [
      { x: -1.8, y: 8.6, z: -2.4, w: 1.25, rx: 0.42, rz: -0.26, ry: 0.25 },
      { x: 2.2,  y: 8.8, z: -5.2, w: 1.15, rx: 0.42, rz: -0.26, ry: 0.42 },
      { x: -6.2, y: 8.8, z: 1.2,  w: 1.10, rx: 0.44, rz: -0.24, ry: -0.35 },
      { x: 9.2,  y: 8.4, z: 5.8,  w: 1.15, rx: 0.42, rz: -0.26, ry: 0.52 }
    ].forEach(function (rs) {
      var rayGrp = new THREE.Group();
      rayGrp.position.set(rs.x, rs.y, rs.z);
      rayGrp.rotation.set(rs.rx, rs.ry, rs.rz);
      for (var c = 0; c < 2; c++) {
        var rMesh = new THREE.Mesh(rayGeo, godRayMat);
        rMesh.rotation.y = c * Math.PI * 0.5;
        rMesh.scale.set(rs.w, 1.0, 1.0);
        rMesh.renderOrder = 1;
        rayGrp.add(rMesh);
      }
      root.add(rayGrp);
    });

    var valleyMists = [];
    [
      { x: -24.0, y: 8.5,  z: -54.0, sx: 2.4, sy: 1.5, ry: 0.14 },
      { x: 18.0,  y: 9.5,  z: -62.0, sx: 2.6, sy: 1.6, ry: -0.16 },
      { x: -2.0,  y: 11.5, z: -84.0, sx: 3.4, sy: 1.8, ry: 0.05 },
      { x: 52.0,  y: 10.5, z: -78.0, sx: 2.8, sy: 1.6, ry: -0.35 },
      { x: -56.0, y: 10.0, z: -72.0, sx: 2.8, sy: 1.6, ry: 0.38 }
    ].forEach(function (mc, idx) {
      var mm = new THREE.Mesh(mistGeo, mistMat);
      mm.position.set(mc.x, mc.y, mc.z);
      mm.rotation.y = mc.ry;
      mm.scale.set(mc.sx, mc.sy, 1.0);
      mm.renderOrder = 0;
      root.add(mm);
      valleyMists.push({ mesh: mm, baseX: mc.x, baseY: mc.y, phase: idx * 1.37 });
    });

    /* --- G. MOOD SYNC & DETERMINISTIC LIVE ANIMATION --- */
    var moodConfigs = {
      pratah_yajna: {
        deep: [0.015, 0.130, 0.118], shallow: [0.088, 0.195, 0.110],
        sky: [0.42, 0.64, 0.78], sun: [1.00, 0.88, 0.58], sunInt: 1.05,
        rayCol: [1.00, 0.84, 0.48], rayOp: 0.18,
        mistCol: [0.92, 0.94, 0.96], mistOp: 0.28
      },
      madhyahna_tapovan: {
        deep: [0.012, 0.155, 0.165], shallow: [0.080, 0.230, 0.145],
        sky: [0.34, 0.68, 0.88], sun: [1.00, 0.96, 0.86], sunInt: 1.12,
        rayCol: [0.98, 0.96, 0.78], rayOp: 0.12,
        mistCol: [0.88, 0.94, 0.98], mistOp: 0.18
      },
      sandhya_aarti: {
        deep: [0.012, 0.055, 0.095], shallow: [0.045, 0.095, 0.110],
        sky: [0.36, 0.28, 0.46], sun: [1.00, 0.62, 0.34], sunInt: 0.80,
        rayCol: [0.96, 0.58, 0.32], rayOp: 0.09,
        mistCol: [0.56, 0.58, 0.76], mistOp: 0.30
      }
    };

    function setMood(moodKey) {
      var cfg = moodConfigs[moodKey] || moodConfigs.pratah_yajna;
      var d = utils.lin3(cfg.deep[0], cfg.deep[1], cfg.deep[2]);
      var sh = utils.lin3(cfg.shallow[0], cfg.shallow[1], cfg.shallow[2]);
      var sk = utils.lin3(cfg.sky[0], cfg.sky[1], cfg.sky[2]);
      var su = utils.lin3(cfg.sun[0], cfg.sun[1], cfg.sun[2]);
      var rc = utils.lin3(cfg.rayCol[0], cfg.rayCol[1], cfg.rayCol[2]);
      var mc = utils.lin3(cfg.mistCol[0], cfg.mistCol[1], cfg.mistCol[2]);

      pondMat.uniforms.uDeepColor.value.set(d[0], d[1], d[2]);
      pondMat.uniforms.uShallowColor.value.set(sh[0], sh[1], sh[2]);
      pondMat.uniforms.uSkyColor.value.set(sk[0], sk[1], sk[2]);
      pondMat.uniforms.uSunColor.value.set(su[0], su[1], su[2]);
      pondMat.uniforms.uSunIntensity.value = cfg.sunInt;

      godRayMat.uniforms.uRayColor.value.set(rc[0], rc[1], rc[2]);
      godRayMat.uniforms.uOpacity.value = cfg.rayOp;

      mistMat.uniforms.uColor.value.set(mc[0], mc[1], mc[2]);
      mistMat.uniforms.uOpacity.value = cfg.mistOp;
    }

    function update(t, moodKey, windStrength) {
      var wStr = windStrength !== undefined ? windStrength : 1.0;
      pondMat.uniforms.uTime.value = t;
      godRayMat.uniforms.uTime.value = t;

      for (var i = 0; i < lotusPads.length; i++) {
        lotusPads[i].mesh.position.y = lotusPads[i].baseY + Math.sin(t * 1.4 + lotusPads[i].phase) * 0.008;
      }

      for (var p = 0; p < peacocks.length; p++) {
        var pk = peacocks[p];
        pk.data.headGrp.rotation.y = Math.sin(t * 1.2 + pk.phase) * 0.24;
        pk.data.headGrp.rotation.x = Math.sin(t * 2.2 + pk.phase) * 0.08;
        pk.data.train.rotation.x = Math.sin(t * 1.6 + pk.phase) * 0.035 * wStr;
      }

      for (var d = 0; d < deerList.length; d++) {
        var dr = deerList[d];
        dr.data.torso.scale.y = 0.94 + Math.sin(t * 2.2 + dr.phase) * 0.025;
        dr.data.headPivot.rotation.y = Math.sin(t * 0.75 + dr.phase) * 0.22;
        dr.data.earL.rotation.z = 0.85 + Math.sin(t * 4.5 + dr.phase) * 0.08;
      }

      for (var c = 0; c < cowList.length; c++) {
        var cw = cowList[c];
        cw.data.tailPivot.rotation.z = Math.sin(t * 2.6 + cw.phase) * 0.24;
        cw.data.headGrp.rotation.x = Math.sin(t * 0.9 + cw.phase) * 0.06;
      }

      for (var m = 0; m < valleyMists.length; m++) {
        var vm = valleyMists[m];
        vm.mesh.position.x = vm.baseX + Math.sin(t * 0.10 + vm.phase) * 2.0;
        vm.mesh.position.y = vm.baseY + Math.sin(t * 0.22 + vm.phase) * 0.25;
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
      setMood: setMood,
      update: update,
      dispose: dispose
    };
  }

  /* --------------------------------------------------------------------------
   * 5. REGISTER SUBMODULE (Acode HTTP + MT Manager Auto-Loader Compatible!)
   * -------------------------------------------------------------------------- */
  var api = {
    version: '2.0.0',
    build: build
  };

  STUDIO._AashramRiverLife = api;

  if (typeof STUDIO.registerModule === 'function') {
    STUDIO.registerModule('world_08d_aashram_river_life', api);
  } else if (STUDIO.events && typeof STUDIO.events.emit === 'function') {
    STUDIO.events.emit('module:registered', { id: 'world_08d_aashram_river_life', module: api });
  }
})(window);