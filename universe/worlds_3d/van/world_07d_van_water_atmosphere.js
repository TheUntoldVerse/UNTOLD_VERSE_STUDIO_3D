/* ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO
 * WORLD #7: PHAL-VAN / ANJANERI-KISHKINDHA SACRED ANCIENT FRUIT FOREST
 * FILE 4 OF 5: world_07d_van_water_atmosphere.js (v2.1 — Realistic Butterflies)
 * ----------------------------------------------------------------------------
 * Path: universe/worlds_3d/van/world_07d_van_water_atmosphere.js
 * Namespace: STUDIO._VanWaterAtmos
 *
 * v2.1 REALISTIC BUTTERFLIES + FULL v2.0 RIVER & FLORA SUITE:
 *   • Replaces flat rectangular planes w/ 3 Species of Intricate Scalloped
 *     128x128 alphaTest Butterfly Wings (Saffron Tiger Monarch, Himalayan
 *     Azure Swallowtail, & Rose-Crimson Forest Butterfly) + 3D Thorax/Abdomen
 *     & V-Antennae + Horizontal XZ Wing Hinges w/ Natural Flutter-Glide Motion!
 *   • 100% Opaque Crystal Emerald-Teal River & 4.4m Waterfall Curtain
 *   • 960+ Instanced Meadow Ferns, Grasses, Multi-Color Wildflowers & Reeds
 *   • Vivid Golden Canopy God-Rays (renderOrder = 1) & Soft Valley Mist (0)
 * ============================================================================ */
(function (global) {
  'use strict';

  var STUDIO = global.UNTOLD_STUDIO;
  if (!STUDIO) {
    throw new Error('[world_07d_van_water_atmosphere] UNTOLD_STUDIO core not loaded!');
  }
  var M = STUDIO.MathKit;

  function clamp01(v) {
    return v < 0 ? 0 : (v > 1 ? 1 : v);
  }

  function smoothstep(e0, e1, x) {
    var t = clamp01((x - e0) / (e1 - e0));
    return t * t * (3 - 2 * t);
  }

  /* --------------------------------------------------------------------------
   * 1. CRYSTAL-CLEAR OPAQUE EMERALD-TEAL FOREST RIVER & WATERFALL SHADER
   * -------------------------------------------------------------------------- */
  function buildForestStreamGeometry(THREE, anchors) {
    var zStart = -27.5;
    var zEnd = 68.0;
    var segsZ = 180;
    var segsX = 16;

    var positions = [];
    var uvs = [];
    var cascadeAttr = [];
    var acrossAttr = [];
    var indices = [];

    for (var iz = 0; iz <= segsZ; iz++) {
      var tz = iz / segsZ;
      var z = zStart + (zEnd - zStart) * tz;
      var cx = anchors.streamCenterX(z);
      var hw = anchors.streamHalfWidth(z) + 1.05;
      var wy = anchors.streamWaterY(z);

      var casc = 1.0 - smoothstep(0.0, 2.35, Math.abs(z + 18.3));

      for (var ix = 0; ix <= segsX; ix++) {
        var tx = ix / segsX;
        var across = tx * 2.0 - 1.0;
        var x = cx + across * hw;

        positions.push(x, wy, z);
        uvs.push(tx * 2.0, z * 0.22);
        cascadeAttr.push(casc);
        acrossAttr.push(across);
      }
    }

    for (var r = 0; r < segsZ; r++) {
      for (var c = 0; c < segsX; c++) {
        var a = r * (segsX + 1) + c;
        var b = (r + 1) * (segsX + 1) + c;
        var d = (r + 1) * (segsX + 1) + (c + 1);
        var e = r * (segsX + 1) + (c + 1);
        indices.push(a, b, e);
        indices.push(b, d, e);
      }
    }

    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setAttribute('aCascade', new THREE.Float32BufferAttribute(cascadeAttr, 1));
    geo.setAttribute('aAcross', new THREE.Float32BufferAttribute(acrossAttr, 1));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }

  function createStreamWaterMaterial(THREE, lin3) {
    var colDeep = lin3(0.015, 0.145, 0.135);
    var colShallow = lin3(0.095, 0.225, 0.115);
    var colSky = lin3(0.28, 0.56, 0.72);
    var colFoam = lin3(0.84, 0.94, 0.95);
    var colSun = lin3(1.00, 0.88, 0.56);

    return new THREE.ShaderMaterial({
      transparent: false,
      depthWrite: true,
      uniforms: {
        uTime: { value: 0 },
        uDeepColor: { value: new THREE.Vector3(colDeep[0], colDeep[1], colDeep[2]) },
        uShallowColor: { value: new THREE.Vector3(colShallow[0], colShallow[1], colShallow[2]) },
        uSkyColor: { value: new THREE.Vector3(colSky[0], colSky[1], colSky[2]) },
        uFoamColor: { value: new THREE.Vector3(colFoam[0], colFoam[1], colFoam[2]) },
        uSunColor: { value: new THREE.Vector3(colSun[0], colSun[1], colSun[2]) },
        uSunDir: { value: new THREE.Vector3(-0.38, 0.54, -0.75).normalize() },
        uFlowSpeed: { value: 0.46 },
        uSunIntensity: { value: 1.12 }
      },
      vertexShader: [
        'attribute float aCascade;',
        'attribute float aAcross;',
        'varying vec2 vUv;',
        'varying vec3 vWorldPos;',
        'varying vec3 vNormalW;',
        'varying float vCascade;',
        'varying float vAcross;',
        'uniform float uTime;',
        'uniform float uFlowSpeed;',
        'void main() {',
        '  vUv = uv;',
        '  vCascade = aCascade;',
        '  vAcross = aAcross;',
        '  vec3 p = position;',
        '  float flowT = uTime * uFlowSpeed;',
        '  float ripple = sin(p.z * 2.6 - flowT * 6.5 + p.x * 1.6) * 0.014',
        '               + cos(p.x * 3.8 + p.z * 1.9 - flowT * 5.0) * 0.010;',
        '  p.y += ripple * (1.0 - abs(aAcross) * 0.45) + aCascade * sin(p.z * 10.0 - flowT * 16.0) * 0.04;',
        '  vec4 wp = modelMatrix * vec4(p, 1.0);',
        '  vWorldPos = wp.xyz;',
        '  vNormalW = normalize(mat3(modelMatrix) * normal);',
        '  gl_Position = projectionMatrix * viewMatrix * wp;',
        '}'
      ].join('\n'),
      fragmentShader: [
        'varying vec2 vUv;',
        'varying vec3 vWorldPos;',
        'varying vec3 vNormalW;',
        'varying float vCascade;',
        'varying float vAcross;',
        'uniform float uTime;',
        'uniform float uFlowSpeed;',
        'uniform float uSunIntensity;',
        'uniform vec3 uDeepColor;',
        'uniform vec3 uShallowColor;',
        'uniform vec3 uSkyColor;',
        'uniform vec3 uFoamColor;',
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
        '  float flow = uTime * uFlowSpeed;',
        '  vec2 p1 = vWorldPos.xz * vec2(3.6, 2.2) - vec2(0.0, flow * 3.4);',
        '  vec2 p2 = vWorldPos.xz * vec2(6.8, 4.4) - vec2(0.6, flow * 4.8);',
        '  float n1 = noise2(p1);',
        '  float n2 = noise2(p2);',
        '  float nx = (n1 - 0.5) * 0.28 + (n2 - 0.5) * 0.22;',
        '  float nz = (noise2(p1 + vec2(0.35, 0.18)) - 0.5) * 0.26 + (n2 - 0.5) * 0.16;',
        '  vec3 N = normalize(vNormalW + vec3(nx, 0.0, nz));',
        '  vec3 V = normalize(cameraPosition - vWorldPos);',
        '',
        '  float ndotv = clamp(dot(N, V), 0.0, 1.0);',
        '  float oneMinus = 1.0 - ndotv;',
        '  float fresnel = 0.03 + 0.97 * (oneMinus * oneMinus * oneMinus * oneMinus);',
        '',
        '  float bankShallow = smoothstep(0.45, 0.96, abs(vAcross));',
        '  vec3 baseWater = mix(uDeepColor, uShallowColor, bankShallow * 0.85);',
        '  float caustic = smoothstep(0.62, 0.88, n1 * 0.5 + n2 * 0.5) * (1.0 - bankShallow * 0.4);',
        '  baseWater += uShallowColor * caustic * 0.28;',
        '',
        '  vec3 col = mix(baseWater, uSkyColor, clamp(fresnel * 0.36, 0.0, 0.42));',
        '',
        '  vec3 H = normalize(uSunDir + V);',
        '  float s = clamp(dot(N, H), 0.0, 1.0);',
        '  float s2 = s * s;',
        '  float s4 = s2 * s2;',
        '  float s8 = s4 * s4;',
        '  float s32 = s8 * s8 * s8 * s8;',
        '  col += uSunColor * (s32 * 1.35 + s8 * 0.12) * uSunIntensity;',
        '',
        '  float streak = smoothstep(0.48, 0.84, noise2(vWorldPos.xz * vec2(5.5, 1.2) - vec2(0.0, flow * 9.5)));',
        '  float cascadeFoam = clamp(vCascade * (0.48 + 0.62 * streak), 0.0, 1.0);',
        '  float plungeZone = (1.0 - smoothstep(0.0, 2.2, abs(vWorldPos.z + 15.6))) * smoothstep(0.62, 0.86, n2) * 0.52;',
        '  float bankRipple = smoothstep(0.76, 0.98, abs(vAcross)) * smoothstep(0.68, 0.88, n2) * 0.26;',
        '  float fordRiffle = (1.0 - smoothstep(0.0, 1.1, abs(vWorldPos.z - 2.1))) * smoothstep(0.66, 0.86, n2) * 0.36;',
        '  float foam = clamp(cascadeFoam + plungeZone + bankRipple + fordRiffle, 0.0, 1.0);',
        '  col = mix(col, uFoamColor, foam * 0.84);',
        '',
        '  gl_FragColor = vec4(clamp(col, 0.0, 1.38), 1.0);',
        '}'
      ].join('\n')
    });
  }

  /* --------------------------------------------------------------------------
   * 2. VOLUMETRIC CANOPY GOD-RAYS & SOFT RADIAL-FEATHERED VALLEY MIST SHADERS
   * -------------------------------------------------------------------------- */
  function createGodRayMaterial(THREE, lin3) {
    var colGold = lin3(1.00, 0.84, 0.46);
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uRayColor: { value: new THREE.Vector3(colGold[0], colGold[1], colGold[2]) },
        uOpacity: { value: 0.24 }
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
        '  float dapple = 0.74 + 0.26 * sin(vUv.x * 20.0 + uTime * 0.45) * cos(vUv.y * 5.0 - uTime * 0.30);',
        '  float alpha = edgeFade * topFade * botFade * dapple * uOpacity;',
        '  gl_FragColor = vec4(clamp(uRayColor * alpha, 0.0, 1.38), alpha);',
        '}'
      ].join('\n')
    });
  }

  function createSoftMistMaterial(THREE, mistTex, lin3) {
    var col = lin3(0.86, 0.94, 0.96);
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
   * 3. CROSSED BOTANICAL CLUMP & INTRICATE BUTTERFLY WING PAINTER (NO RECTANGLES!)
   * -------------------------------------------------------------------------- */
  function buildCrossedFloraTuftGeometry(THREE, width, height) {
    var halfW = width * 0.5;
    var positions = [];
    var normals = [];
    var uvs = [];
    var indices = [];
    var vOff = 0;

    var angles = [0, Math.PI * 0.34, Math.PI * 0.68];
    for (var k = 0; k < angles.length; k++) {
      var c = Math.cos(angles[k]) * halfW;
      var s = Math.sin(angles[k]) * halfW;

      positions.push(
        -c, 0, -s,
         c, 0,  s,
         c, height,  s,
        -c, height, -s
      );
      for (var n = 0; n < 4; n++) normals.push(0, 1, 0);
      uvs.push(0, 0, 1, 0, 1, 1, 0, 1);

      indices.push(vOff, vOff + 1, vOff + 2);
      indices.push(vOff, vOff + 2, vOff + 3);
      vOff += 4;
    }

    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    return geo;
  }

  /* 128x128 Authentic Scalloped Forewing + Hindwing Butterfly Texture (alphaTest!) */
  function buildButterflyWingTexture(THREE, species, localTexList) {
    var s = 128;
    var c = global.document.createElement('canvas');
    c.width = s;
    c.height = s;
    var g = c.getContext('2d');

    var pal;
    if (species === 'azure') {
      pal = {
        inner: '#68e2f6', mid: '#1f8ac2', outer: '#0e2848',
        border: '#10141c', spots: '#b8f4ff', veins: 'rgba(12, 24, 42, 0.72)'
      };
    } else if (species === 'rose') {
      pal = {
        inner: '#fde2ea', mid: '#eb6c94', outer: '#7a2244',
        border: '#201018', spots: '#fff0f4', veins: 'rgba(42, 16, 26, 0.68)'
      };
    } else {
      // 'monarch': Saffron-Gold Tiger Butterfly
      pal = {
        inner: '#ffd142', mid: '#f2781e', outer: '#b83c10',
        border: '#16120e', spots: '#fff4d4', veins: 'rgba(20, 14, 10, 0.82)'
      };
    }

    function drawWingPath(ctx) {
      ctx.beginPath();
      // Hinge starts at left edge (x = 2, y = 44) -> swept Forewing apex -> scalloped Hindwing tail -> inner margin
      ctx.moveTo(2, 44);
      ctx.bezierCurveTo(28, 12, 92, 2, 122, 16);
      ctx.bezierCurveTo(126, 36, 110, 56, 94, 62);
      // Hindwing w/ delicate scalloped lobes & swallowtail extension
      ctx.bezierCurveTo(106, 72, 104, 92, 86, 102);
      ctx.bezierCurveTo(88, 116, 78, 124, 70, 114);
      ctx.bezierCurveTo(56, 120, 32, 110, 14, 90);
      ctx.quadraticCurveTo(4, 74, 2, 58);
      ctx.closePath();
    }

    // 1. Crisp Velvet Black Outer Wing Silhouette
    drawWingPath(g);
    g.fillStyle = pal.border;
    g.fill();

    // 2. Clip inside wing to paint iridescent scales, veins & marginal spots cleanly!
    g.save();
    drawWingPath(g);
    g.clip();

    var grad = g.createRadialGradient(14, 54, 6, 48, 56, 94);
    grad.addColorStop(0.0, pal.inner);
    grad.addColorStop(0.55, pal.mid);
    grad.addColorStop(0.84, pal.outer);
    grad.addColorStop(1.0, pal.border);

    // Inset bright painted inner cells leaving dark border rim
    g.fillStyle = grad;
    g.beginPath();
    g.moveTo(6, 46);
    g.bezierCurveTo(32, 20, 82, 12, 108, 22);
    g.bezierCurveTo(110, 38, 96, 54, 82, 59);
    g.bezierCurveTo(92, 68, 90, 88, 72, 96);
    g.bezierCurveTo(52, 106, 30, 98, 14, 82);
    g.closePath();
    g.fill();

    // Delicate dark wing veins radiating from thorax hinge (x = 4, y = 52)
    g.strokeStyle = pal.veins;
    g.lineWidth = 2.0;
    var veinTargets = [
      [110, 18], [116, 32], [108, 46], [90, 56],
      [96, 76], [86, 96], [66, 106], [42, 102]
    ];
    veinTargets.forEach(function (vt) {
      g.beginPath();
      g.moveTo(4, 52);
      g.quadraticCurveTo(vt[0] * 0.45, (52 + vt[1]) * 0.48, vt[0], vt[1]);
      g.stroke();
    });

    // Tiny marginal pearl spots along outer dark wing border!
    g.fillStyle = pal.spots;
    var spots = [
      [115, 22, 2.4], [113, 34, 2.4], [104, 46, 2.2], [93, 56, 2.0],
      [96, 78, 2.2], [88, 92, 2.2], [75, 104, 2.2], [58, 108, 2.0]
    ];
    spots.forEach(function (sp) {
      g.beginPath();
      g.arc(sp[0], sp[1], sp[2], 0, Math.PI * 2);
      g.fill();
    });

    g.restore();

    var tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.needsUpdate = true;
    localTexList.push(tex);
    return tex;
  }

  /* --------------------------------------------------------------------------
   * 4. BUILD RIVER, LOTUSES, 960+ MEADOW FLORA, LIANAS, GOD-RAYS, MIST & BUTTERFLIES
   * -------------------------------------------------------------------------- */
  function build(THREE, texKit, anchors) {
    var root = new THREE.Group();
    root.name = 'Van_Water_Atmosphere_System';
    var geos = [];
    var localMats = [];
    var localTex = [];
    var mats = texKit.mats;
    var utils = texKit.utils;
    var prng = M.mulberry32(9401);

    /* --- A. 100% OPAQUE CRYSTAL EMERALD RIVER & WATERFALL --- */
    var streamGeo = buildForestStreamGeometry(THREE, anchors);
    geos.push(streamGeo);
    var streamMat = createStreamWaterMaterial(THREE, utils.lin3);
    localMats.push(streamMat);

    var streamMesh = new THREE.Mesh(streamGeo, streamMat);
    streamMesh.receiveShadow = false;
    root.add(streamMesh);

    /* --- B. CALM-EDDY LOTUS PADS & PINK / IVORY KAMAL WATER-LILIES --- */
    var eddy = anchors.lotusEddy;
    var padGeo = new THREE.PlaneGeometry(0.68, 0.68);
    geos.push(padGeo);
    var lotusPads = [];

    for (var lp = 0; lp < 12; lp++) {
      var pAng = (lp / 12) * Math.PI * 2 + prng() * 0.45;
      var pRad = 0.25 + prng() * 1.35;
      var px = eddy.x + Math.cos(pAng) * pRad;
      var pz = eddy.z + Math.sin(pAng) * (pRad * 1.35);
      var py = anchors.streamWaterY(pz) + 0.018;

      var pad = new THREE.Mesh(padGeo, mats.lotusPadMat);
      pad.rotation.order = 'YXZ';
      pad.rotation.set(-Math.PI * 0.5, prng() * Math.PI * 2, 0);
      var pSc = 0.72 + prng() * 0.50;
      pad.scale.set(pSc, pSc, 1.0);
      pad.position.set(px, py, pz);
      pad.renderOrder = 0;
      root.add(pad);
      lotusPads.push({ mesh: pad, baseY: py, phase: prng() * Math.PI * 2 });
    }

    var petalGeo = new THREE.ConeGeometry(0.062, 0.14, 5);
    petalGeo.translate(0, 0.07, 0);
    geos.push(petalGeo);
    for (var lb = 0; lb < 6; lb++) {
      var bPad = lotusPads[lb * 2];
      var flowerGrp = new THREE.Group();
      flowerGrp.position.set(bPad.mesh.position.x + 0.04, bPad.baseY + 0.02, bPad.mesh.position.z - 0.03);
      for (var pt = 0; pt < 7; pt++) {
        var pet = new THREE.Mesh(petalGeo, mats.lotusBloomMat);
        pet.rotation.y = (pt / 7) * Math.PI * 2;
        pet.rotation.x = 0.58;
        flowerGrp.add(pet);
      }
      root.add(flowerGrp);
    }

    /* --- C. 960+ DENSE MULTI-HUE MEADOW FLORA, FERNS, WILDFLOWERS & REEDS --- */
    var fernSpots = [];
    var grassSpots = [];
    var flowerSpots = [];
    var reedSpots = [];

    function isClearDryGround(x, z, allowRim) {
      var r = Math.sqrt(x * x + z * z);
      var minR = allowRim ? 4.4 : 5.1;
      if (r < minR) return false;

      var sx = anchors.streamCenterX(z);
      var hw = anchors.streamHalfWidth(z);
      if (Math.abs(x - sx) < hw + 0.55) return false;

      if (Math.hypot(x - anchors.shrineSpot.x, z - anchors.shrineSpot.z) < 1.85) return false;
      if (Math.hypot(x - anchors.brandStele.x, z - anchors.brandStele.z) < 2.15) return false;
      if (z > 0.6 && z < 2.8 && x > 3.6 && x < 12.6) return false;
      return true;
    }

    var reedTries = 0;
    while (reedSpots.length < 100 && reedTries < 900) {
      reedTries++;
      var rz = -17.5 + prng() * 52.0;
      var rxCenter = anchors.streamCenterX(rz);
      var rhw = anchors.streamHalfWidth(rz);
      var side = prng() > 0.5 ? 1 : -1;
      var rx = rxCenter + side * (rhw + 0.55 + prng() * 1.35);
      if (Math.hypot(rx - anchors.brandStele.x, rz - anchors.brandStele.z) < 2.1) continue;
      if (rz > 0.5 && rz < 3.0) continue;
      reedSpots.push({
        x: rx,
        y: anchors.getElevation(rx, rz) - 0.05,
        z: rz,
        rotY: prng() * Math.PI * 2,
        scale: 0.90 + prng() * 0.55
      });
    }

    var tries = 0;
    while ((fernSpots.length < 300 || grassSpots.length < 340 || flowerSpots.length < 220) && tries < 6000) {
      tries++;
      var ang = prng() * Math.PI * 2;
      var rad = 4.5 + Math.pow(prng(), 0.78) * 32.0;
      var fx = Math.cos(ang) * rad;
      var fz = Math.sin(ang) * rad;

      var sx = anchors.streamCenterX(fz);
      var nearStream = Math.abs(fx - sx) < anchors.streamHalfWidth(fz) + 4.2;

      var roll = prng();
      if ((nearStream || roll < 0.34) && fernSpots.length < 300) {
        if (!isClearDryGround(fx, fz, false)) continue;
        fernSpots.push({
          x: fx, y: anchors.getElevation(fx, fz) - 0.04, z: fz,
          rotY: prng() * Math.PI * 2,
          scale: (0.85 + prng() * 0.78) * (nearStream ? 1.18 : 1.0)
        });
      } else if (roll < 0.72 && grassSpots.length < 340) {
        if (!isClearDryGround(fx, fz, false)) continue;
        grassSpots.push({
          x: fx, y: anchors.getElevation(fx, fz) - 0.04, z: fz,
          rotY: prng() * Math.PI * 2,
          scale: 0.92 + prng() * 0.68
        });
      } else if (flowerSpots.length < 220) {
        var flRad = 4.4 + Math.pow(prng(), 0.88) * 18.0;
        var flx = Math.cos(ang) * flRad;
        var flz = Math.sin(ang) * flRad;
        if (!isClearDryGround(flx, flz, true)) continue;
        flowerSpots.push({
          x: flx, y: anchors.getElevation(flx, flz) - 0.03, z: flz,
          rotY: prng() * Math.PI * 2,
          scale: 0.88 + prng() * 0.65
        });
      }
    }

    var fernGeo = buildCrossedFloraTuftGeometry(THREE, 1.48, 1.08);
    var grassGeo = buildCrossedFloraTuftGeometry(THREE, 1.36, 0.96);
    var flowerGeo = buildCrossedFloraTuftGeometry(THREE, 1.24, 0.88);
    var reedGeo = buildCrossedFloraTuftGeometry(THREE, 1.38, 1.56);
    geos.push(fernGeo, grassGeo, flowerGeo, reedGeo);

    function spawnInstancedFlora(geo, mat, spots) {
      if (spots.length === 0) return;
      var inst = new THREE.InstancedMesh(geo, mat, spots.length);
      inst.castShadow = false;
      inst.receiveShadow = true;
      var dum = new THREE.Object3D();
      for (var i = 0; i < spots.length; i++) {
        var sp = spots[i];
        dum.position.set(sp.x, sp.y, sp.z);
        dum.rotation.set(0, sp.rotY, 0);
        dum.scale.setScalar(sp.scale);
        dum.updateMatrix();
        inst.setMatrixAt(i, dum.matrix);
      }
      inst.instanceMatrix.needsUpdate = true;
      root.add(inst);
    }

    spawnInstancedFlora(fernGeo, mats.swordFernMat, fernSpots);
    spawnInstancedFlora(grassGeo, mats.forestGrassMat, grassSpots);
    spawnInstancedFlora(flowerGeo, mats.wildFlowerMat, flowerSpots);
    spawnInstancedFlora(reedGeo, mats.riverReedMat, reedSpots);

    /* --- D. HANGING SWAYING MADHAVI-LATA LIANA VINES --- */
    var vineGeo = new THREE.PlaneGeometry(1.45, 3.6);
    vineGeo.translate(0, -1.8, 0);
    geos.push(vineGeo);

    var vineSpecs = [
      { x: -5.4,  y: 7.4, z: -8.2,  s: 1.02, ry: 0.4 },
      { x: -3.8,  y: 6.9, z: -6.8,  s: 0.90, ry: 1.1 },
      { x: -10.8, y: 7.6, z: -7.8,  s: 1.08, ry: -0.5 },
      { x: -8.4,  y: 5.8, z: 0.9,   s: 0.85, ry: 0.8 },
      { x: 5.2,   y: 5.9, z: -12.6, s: 0.94, ry: -0.9 },
      { x: -4.8,  y: 6.1, z: -12.2, s: 0.90, ry: 0.2 },
      { x: 13.8,  y: 6.2, z: -6.4,  s: 1.00, ry: 0.6 },
      { x: -7.6,  y: 5.9, z: 7.8,   s: 0.90, ry: -1.2 },
      { x: 13.4,  y: 6.0, z: 7.4,   s: 0.95, ry: 1.4 },
      { x: -12.2, y: 6.5, z: -4.4,  s: 1.04, ry: -0.3 }
    ];

    var lianaVines = [];
    vineSpecs.forEach(function (vs, idx) {
      var vm = new THREE.Mesh(vineGeo, mats.lianaVineMat);
      vm.position.set(vs.x, vs.y, vs.z);
      vm.rotation.y = vs.ry;
      vm.scale.setScalar(vs.s);
      vm.castShadow = false;
      root.add(vm);
      lianaVines.push({ mesh: vm, phase: idx * 0.92, amp: 0.036 + (idx % 3) * 0.01 });
    });

    /* --- E. VIVID GOLDEN VOLUMETRIC CANOPY GOD-RAYS (renderOrder = 1) --- */
    var godRayMat = createGodRayMaterial(THREE, utils.lin3);
    localMats.push(godRayMat);

    var rayGeo = new THREE.PlaneGeometry(4.6, 23.0);
    geos.push(rayGeo);

    var raySpecs = [
      { x: -0.6, y: 8.6, z: -0.8, w: 1.35, rx: 0.42, rz: -0.26, ry: 0.20 },
      { x: 3.0,  y: 8.8, z: 1.8,  w: 1.15, rx: 0.42, rz: -0.26, ry: 0.45 },
      { x: -4.6, y: 8.8, z: -5.8, w: 1.18, rx: 0.44, rz: -0.24, ry: -0.35 },
      { x: 10.2, y: 8.6, z: -6.2, w: 1.25, rx: 0.42, rz: -0.26, ry: 0.65 },
      { x: 9.8,  y: 8.4, z: 2.2,  w: 1.05, rx: 0.42, rz: -0.26, ry: 0.15 },
      { x: -6.4, y: 8.8, z: 3.8,  w: 1.00, rx: 0.42, rz: -0.26, ry: -0.50 },
      { x: 10.6, y: 9.6, z: -15.4,w: 1.42, rx: 0.44, rz: -0.24, ry: 0.30 }
    ];

    raySpecs.forEach(function (rs) {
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

    /* --- F. SOFT FEATHERED WATERFALL SPRAY & DISTANT HIMALAYAN VALLEY MIST --- */
    var mistMat = createSoftMistMaterial(THREE, texKit.tex.mistPuffTex, utils.lin3);
    localMats.push(mistMat);

    var mistBillowGeo = new THREE.PlaneGeometry(18.0, 10.0);
    geos.push(mistBillowGeo);

    var softMists = [];
    var mistCoords = [
      { x: 10.4, y: 1.1, z: -15.8, sx: 0.52, sy: 0.55, ry: 0.25 },
      { x: 11.4, y: 1.5, z: -16.8, sx: 0.48, sy: 0.50, ry: -0.30 },
      { x: -32.0, y: 9.5,  z: -86.0,  sx: 4.2, sy: 2.2, ry: 0.12 },
      { x: 24.0,  y: 10.5, z: -98.0,  sx: 4.6, sy: 2.4, ry: -0.18 },
      { x: -4.0,  y: 12.0, z: -116.0, sx: 5.4, sy: 2.8, ry: 0.05 },
      { x: 74.0,  y: 11.0, z: -102.0, sx: 4.2, sy: 2.2, ry: -0.45 },
      { x: -78.0, y: 11.0, z: -94.0,  sx: 4.2, sy: 2.2, ry: 0.48 }
    ];

    mistCoords.forEach(function (mc, idx) {
      var mm = new THREE.Mesh(mistBillowGeo, mistMat);
      mm.position.set(mc.x, mc.y, mc.z);
      mm.rotation.y = mc.ry;
      mm.scale.set(mc.sx, mc.sy, 1.0);
      mm.renderOrder = 0;
      root.add(mm);
      softMists.push({ mesh: mm, baseX: mc.x, baseY: mc.y, phase: idx * 1.41 });
    });

    /* --- G. 14 REALISTIC SCALLOPED-WING FOREST BUTTERFLIES (ZERO RECTANGLES!) --- */
    var wingGeo = new THREE.PlaneGeometry(0.072, 0.098);
    wingGeo.rotateX(-Math.PI * 0.5); // Flat horizontal XZ wing plane w/ +Y upward normal!
    // Flip V so top of canvas (Forewing) points toward +Z (flight forward!) & Hindwing tail points toward -Z!
    var wUv = wingGeo.attributes.uv;
    for (var ui = 0; ui < wUv.count; ui++) {
      wUv.setY(ui, 1.0 - wUv.getY(ui));
    }
    wingGeo.translate(0.036, 0, 0); // Pin u=0 wing root neatly at x=0 thorax hinge!

    var bodyGeo = new THREE.CylinderGeometry(0.004, 0.006, 0.068, 6);
    bodyGeo.rotateX(Math.PI * 0.5);
    var antennaGeo = new THREE.CylinderGeometry(0.0012, 0.0012, 0.024, 4);
    antennaGeo.translate(0, 0.012, 0);
    geos.push(wingGeo, bodyGeo, antennaGeo);

    var bFlyMats = [
      new THREE.MeshBasicMaterial({
        map: buildButterflyWingTexture(THREE, 'monarch', localTex),
        alphaTest: 0.42,
        transparent: false,
        side: THREE.DoubleSide
      }),
      new THREE.MeshBasicMaterial({
        map: buildButterflyWingTexture(THREE, 'azure', localTex),
        alphaTest: 0.42,
        transparent: false,
        side: THREE.DoubleSide
      }),
      new THREE.MeshBasicMaterial({
        map: buildButterflyWingTexture(THREE, 'rose', localTex),
        alphaTest: 0.42,
        transparent: false,
        side: THREE.DoubleSide
      })
    ];
    var bFlyBodyMat = new THREE.MeshBasicMaterial({ color: 0x161412 });
    localMats.push(bFlyMats[0], bFlyMats[1], bFlyMats[2], bFlyBodyMat);

    var butterflies = [];
    var bCenters = [
      { x: -2.6, y: 1.25, z: -2.8 },
      { x: -4.8, y: 1.15, z: -6.2 },
      { x: 10.6, y: 0.55, z: -6.5 },
      { x: 10.2, y: 0.62, z: -7.4 },
      { x: 4.0,  y: 1.35, z: -4.8 },
      { x: -5.4, y: 1.20, z: 3.4 },
      { x: 6.2,  y: 1.18, z: 3.8 },
      { x: 1.2,  y: 1.45, z: -7.2 },
      { x: -1.8, y: 1.10, z: 4.4 },
      { x: 4.8,  y: 1.05, z: 5.2 },
      { x: -6.8, y: 1.40, z: -2.2 },
      { x: 8.6,  y: 0.85, z: -11.4 },
      { x: -3.2, y: 1.30, z: -8.6 },
      { x: 2.2,  y: 1.20, z: 2.6 }
    ];

    bCenters.forEach(function (bc, idx) {
      var bGrp = new THREE.Group();
      var wingMat = bFlyMats[idx % 3];

      var body = new THREE.Mesh(bodyGeo, bFlyBodyMat);
      var antL = new THREE.Mesh(antennaGeo, bFlyBodyMat);
      antL.position.set(0.002, 0.002, 0.030);
      antL.rotation.set(0.95, 0, -0.38);
      var antR = new THREE.Mesh(antennaGeo, bFlyBodyMat);
      antR.position.set(-0.002, 0.002, 0.030);
      antR.rotation.set(0.95, 0, 0.38);

      var wL = new THREE.Mesh(wingGeo, wingMat);
      var wR = new THREE.Mesh(wingGeo, wingMat);
      wR.scale.x = -1;

      bGrp.add(body, antL, antR, wL, wR);
      bGrp.position.set(bc.x, bc.y, bc.z);
      bGrp.scale.setScalar(0.92 + (idx % 3) * 0.14);
      root.add(bGrp);

      butterflies.push({
        group: bGrp,
        wL: wL,
        wR: wR,
        cx: bc.x,
        cy: bc.y,
        cz: bc.z,
        rx: 1.0 + (idx % 3) * 0.45,
        rz: 1.1 + ((idx + 1) % 3) * 0.42,
        speed: 0.42 + (idx % 4) * 0.08,
        phase: idx * 1.45
      });
    });

    /* --- H. MOOD CONTROL + FRAME-ACCURATE DETERMINISTIC ANIMATION --- */
    var moodConfigs = {
      pratah_kiran: {
        deep: [0.015, 0.145, 0.135],
        shallow: [0.095, 0.225, 0.115],
        sky: [0.28, 0.56, 0.72],
        sun: [1.00, 0.88, 0.56],
        flow: 0.46,
        sunInt: 1.12,
        rayCol: [1.00, 0.84, 0.46],
        rayOp: 0.24,
        mistCol: [0.88, 0.94, 0.98],
        mistOp: 0.28
      },
      madhyahna_deep: {
        deep: [0.012, 0.165, 0.175],
        shallow: [0.085, 0.255, 0.155],
        sky: [0.26, 0.64, 0.84],
        sun: [1.00, 0.96, 0.86],
        flow: 0.48,
        sunInt: 1.18,
        rayCol: [0.98, 0.96, 0.78],
        rayOp: 0.18,
        mistCol: [0.84, 0.94, 0.98],
        mistOp: 0.20
      },
      shraap_eclipse: {
        deep: [0.012, 0.065, 0.105],
        shallow: [0.045, 0.110, 0.125],
        sky: [0.16, 0.28, 0.46],
        sun: [0.64, 0.78, 0.96],
        flow: 0.40,
        sunInt: 0.68,
        rayCol: [0.54, 0.74, 0.96],
        rayOp: 0.12,
        mistCol: [0.46, 0.60, 0.78],
        mistOp: 0.34
      }
    };

    function setMood(moodKey) {
      var cfg = moodConfigs[moodKey] || moodConfigs.pratah_kiran;
      var d = utils.lin3(cfg.deep[0], cfg.deep[1], cfg.deep[2]);
      var sh = utils.lin3(cfg.shallow[0], cfg.shallow[1], cfg.shallow[2]);
      var sk = utils.lin3(cfg.sky[0], cfg.sky[1], cfg.sky[2]);
      var su = utils.lin3(cfg.sun[0], cfg.sun[1], cfg.sun[2]);
      var rc = utils.lin3(cfg.rayCol[0], cfg.rayCol[1], cfg.rayCol[2]);
      var mc = utils.lin3(cfg.mistCol[0], cfg.mistCol[1], cfg.mistCol[2]);

      streamMat.uniforms.uDeepColor.value.set(d[0], d[1], d[2]);
      streamMat.uniforms.uShallowColor.value.set(sh[0], sh[1], sh[2]);
      streamMat.uniforms.uSkyColor.value.set(sk[0], sk[1], sk[2]);
      streamMat.uniforms.uSunColor.value.set(su[0], su[1], su[2]);
      streamMat.uniforms.uFlowSpeed.value = cfg.flow;
      streamMat.uniforms.uSunIntensity.value = cfg.sunInt;

      godRayMat.uniforms.uRayColor.value.set(rc[0], rc[1], rc[2]);
      godRayMat.uniforms.uOpacity.value = cfg.rayOp;

      mistMat.uniforms.uColor.value.set(mc[0], mc[1], mc[2]);
      mistMat.uniforms.uOpacity.value = cfg.mistOp;
    }

    function update(t, moodKey) {
      streamMat.uniforms.uTime.value = t;
      godRayMat.uniforms.uTime.value = t;

      for (var i = 0; i < lotusPads.length; i++) {
        var lp = lotusPads[i];
        lp.mesh.position.y = lp.baseY + Math.sin(t * 1.4 + lp.phase) * 0.008;
      }

      for (var v = 0; v < lianaVines.length; v++) {
        var lv = lianaVines[v];
        lv.mesh.rotation.z = Math.sin(t * 0.92 + lv.phase) * lv.amp;
      }

      for (var m = 0; m < softMists.length; m++) {
        var sm = softMists[m];
        sm.mesh.position.x = sm.baseX + Math.sin(t * 0.12 + sm.phase) * 1.8;
        sm.mesh.position.y = sm.baseY + Math.sin(t * 0.25 + sm.phase) * 0.25;
      }

      var hideButterflies = moodKey === 'shraap_eclipse';
      for (var b = 0; b < butterflies.length; b++) {
        var bf = butterflies[b];
        bf.group.visible = !hideButterflies;
        if (hideButterflies) continue;

        var bt = t * bf.speed + bf.phase;
        var nx = bf.cx + Math.sin(bt) * bf.rx;
        var nz = bf.cz + Math.sin(bt * 1.5 + 0.6) * bf.rz;
        var ny = bf.cy + Math.sin(t * 2.4 + bf.phase) * 0.18;

        var dx = Math.cos(bt) * bf.rx * bf.speed;
        var dz = Math.cos(bt * 1.5 + 0.6) * bf.rz * bf.speed * 1.5;

        bf.group.position.set(nx, ny, nz);
        bf.group.rotation.y = Math.atan2(dx, dz);
        bf.group.rotation.x = -0.14 + Math.cos(t * 2.4 + bf.phase) * 0.10;

        // Natural butterfly wing flutter + brief soaring glides!
        var glideEnv = 0.52 + 0.48 * Math.sin(t * 2.1 + bf.phase * 0.7);
        var flap = 0.30 + Math.sin(t * 15.0 + bf.phase) * (0.76 * glideEnv);
        bf.wL.rotation.z = flap;
        bf.wR.rotation.z = -flap;
      }
    }

    function dispose() {
      for (var i = 0; i < geos.length; i++) {
        if (geos[i] && typeof geos[i].dispose === 'function') geos[i].dispose();
      }
      for (var j = 0; j < localMats.length; j++) {
        if (localMats[j] && typeof localMats[j].dispose === 'function') localMats[j].dispose();
      }
      for (var k = 0; k < localTex.length; k++) {
        if (localTex[k] && typeof localTex[k].dispose === 'function') localTex[k].dispose();
      }
      geos.length = 0;
      localMats.length = 0;
      localTex.length = 0;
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
    version: '2.1.0',
    build: build
  };

  STUDIO._VanWaterAtmos = api;

  if (typeof STUDIO.registerModule === 'function') {
    STUDIO.registerModule('world_07d_van_water_atmosphere', api);
  } else if (STUDIO.events && typeof STUDIO.events.emit === 'function') {
    STUDIO.events.emit('module:registered', { id: 'world_07d_van_water_atmosphere', module: api });
  }
})(window);