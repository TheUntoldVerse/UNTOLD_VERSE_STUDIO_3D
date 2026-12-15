/* ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO
 * WORLD #3 (MASTER ASSEMBLER 5 OF 5):
 *   universe/worlds_3d/sumeru/world_sumeru.js (v3.0 — Grand Imperial Edition)
 * ----------------------------------------------------------------------------
 * Master 7-Layer Photorealistic Scene Assembler for:
 *   "SWARNA SUMERU PARVAT — MAHARAJA KESARI GRAND 3-STORY IMPERIAL RAJMAHAL"
 *   (Valmiki Ramayana Uttara Kanda / Episode 1 Part 4 + Reusable Royal Mountain Set!)
 *
 * v3.0 GRAND IMPERIAL 5-FILE ARCHITECTURE:
 *   1. world_03a_sumeru_textures.js    (Warm-Lit Multi-Arch Jali Palace Gallery,
 *                                       Ribbed Golden Swarna Raj-Gumbad Dome,
 *                                       Kangura Battlements, Crimson Silk Drapes,
 *                                       Marigold Torans, Blooming Flower Vines,
 *                                       Smooth Vertex-Welder & Clean Branding ZERO ✦)
 *   2. world_03b_sumeru_terrain.js     (Widened ±20.5m Citadel Bedrock, Strict
 *                                       Staircase Clearance, Roaring 20m Twin
 *                                       Waterfall V-Clefts, Sweeping Side Riverbeds,
 *                                       +60.5m Smooth Welded Golden Sumeru Summit)
 *   3. world_03c_sumeru_palace.js      (38m-Wide 3-Story Imperial Rajmahal:
 *                                       Cusped-Arch Durbar + Silk Drapes + Marigold
 *                                       Torans, Level 2 Antahpur/Rani Mahal + 3
 *                                       Jharokha Balconies, Level 3 Ribbed Golden
 *                                       Palace Dome + 4 Chhatris + Twin Swarna Burj
 *                                       Bastion Towers, Exact y=0.000m Stage!)
 *   4. world_03d_sumeru_water_flora.js (Roaring 20m Waterfalls, 100% Opaque Flowing
 *                                       Side Mountain Rivers + 18 Alpine Lotuses,
 *                                       14 Dense Deodar/Champa Trees, Cliff Vines,
 *                                       ~270 Wildflowers, Valley Clouds & Eagles)
 *   5. world_sumeru.js                 (Master Assembler, IBL, Surya Sun & God-Rays,
 *                                       Tight Plunge Mist, Prana Motes, Camera Sync)
 *
 * 100% Adreno 650 Bloom-ON Safe (ZERO normalMap, ZERO pow(0.0, float)!).
 * 100% Deterministic (STUDIO.MathKit + pure timeSec — ZERO Math.random()!).
 * ============================================================================ */
(function (global) {
  'use strict';

  var STUDIO = global.UNTOLD_STUDIO;
  if (!STUDIO || !STUDIO.MathKit) {
    throw new Error('UNTOLD_STUDIO: core/engine_3d.js must be loaded before world_sumeru.js');
  }
  var M = STUDIO.MathKit;

  var SUBMODULE_PATHS = [
    './universe/worlds_3d/sumeru/world_03a_sumeru_textures.js',
    './universe/worlds_3d/sumeru/world_03b_sumeru_terrain.js',
    './universe/worlds_3d/sumeru/world_03c_sumeru_palace.js',
    './universe/worlds_3d/sumeru/world_03d_sumeru_water_flora.js'
  ];

  function areSubmodulesReady() {
    return !!(
      STUDIO._SumeruTextures &&
      STUDIO._SumeruTerrain &&
      STUDIO._SumeruPalace &&
      STUDIO._SumeruWaterFlora
    );
  }

  /* ==========================================================================
   * SECTION 1: camera_rig.js LANDMARK & PRESET SYNC (v3.0 Grand Imperial Scale!)
   * ========================================================================== */
  function syncCameraLandmarksForSumeru() {
    var saved = { landmarks: null, palaceGlide: null, waterSkim: null };
    var camMod = STUDIO.getModule ? STUDIO.getModule('camera_rig') : null;
    var landmarks = (camMod && camMod.WORLD_LANDMARKS) || STUDIO.WORLD_LANDMARKS;
    var presets = STUDIO.CAMERA_PRESETS;

    if (landmarks && landmarks.rear_palace) {
      saved.landmarks = {
        rear_palace: Object.assign({}, landmarks.rear_palace),
        full_world: landmarks.full_world ? Object.assign({}, landmarks.full_world) : null
      };
      // Frames Grand Durbar Cusped-Arch Portico, Engraved Architrave & Kesari's Simhasana!
      landmarks.rear_palace.pos = [0.0, 5.2, -10.8];
      landmarks.rear_palace.target = [0.0, 5.4, -22.2];

      if (landmarks.full_world) {
        // Sweeping IMAX establishing vista capturing full 38m 3-Story Rajmahal, Waterfalls, Side Rivers & +60m Peak!
        landmarks.full_world.pos = [0.0, 17.5, 31.0];
        landmarks.full_world.target = [0.0, 6.8, -22.5];
      }
    }

    if (presets) {
      if (presets.palace_vista_glide) {
        saved.palaceGlide = Object.assign({}, presets.palace_vista_glide);
        presets.palace_vista_glide.pos = [0.0, 2.3, 6.6];
        presets.palace_vista_glide.endPos = [0.0, 5.2, -11.4];
        presets.palace_vista_glide.target = [0.0, 5.2, -22.2];
        presets.palace_vista_glide.endTarget = [0.0, 4.9, -22.8];
      }
      if (presets.water_skim_flythrough) {
        saved.waterSkim = Object.assign({}, presets.water_skim_flythrough);
        // Skims directly upstream along the Flowing Turquoise Side River & Lotuses toward 20m Waterfall & Rajmahal!
        presets.water_skim_flythrough.pos = [-10.4, 1.15, 5.4];
        presets.water_skim_flythrough.endPos = [-15.2, 4.4, -12.6];
        presets.water_skim_flythrough.target = [-19.5, 4.5, -17.5];
        presets.water_skim_flythrough.endTarget = [0.0, 7.8, -22.2];
      }
    }

    return function restoreLandmarks() {
      if (saved.landmarks && landmarks) {
        if (saved.landmarks.rear_palace) Object.assign(landmarks.rear_palace, saved.landmarks.rear_palace);
        if (saved.landmarks.full_world && landmarks.full_world) {
          Object.assign(landmarks.full_world, saved.landmarks.full_world);
        }
      }
      if (presets) {
        if (saved.palaceGlide && presets.palace_vista_glide) {
          Object.assign(presets.palace_vista_glide, saved.palaceGlide);
        }
        if (saved.waterSkim && presets.water_skim_flythrough) {
          Object.assign(presets.water_skim_flythrough, saved.waterSkim);
        }
      }
    };
  }

  /* ==========================================================================
   * SECTION 2: 3 ANTI-GLARE CINEMA LIGHTING MOODS (BLOOM-ON CALIBRATED!)
   * ========================================================================== */
  var LIGHTING_MOODS = {
    surya_swarna: {
      id: 'surya_swarna',
      bgHex: 0x3b6fa8,
      fogHex: 0xe0caa0,
      fogDensity: 0.0024,
      exposure: 0.96,
      envIntensity: 0.68,
      key:  { color: 0xffe4b2, intensity: 2.18, pos: [-18.0, 24.0, -26.0] },
      hemi: { sky: 0x8ebde2, ground: 0x5c4f38, intensity: 0.98 },
      rim:  { color: 0xffd27c, intensity: 1.30, pos: [-16.0, 18.0, -24.0] },
      fill: { color: 0xfff3de, intensity: 0.74, pos: [10.0, 7.4, 15.0] },
      bloom: { strength: 0.15, radius: 0.42, threshold: 0.91 },
      sunColor: 0xffe6a8,
      sunCore: 0xfff7dc,
      rayColor: 0xffdfa0,
      rayOpacity: 0.105
    },

    sandhya_gold: {
      id: 'sandhya_gold',
      bgHex: 0x45283d,
      fogHex: 0xa66244,
      fogDensity: 0.0026,
      exposure: 0.96,
      envIntensity: 0.64,
      key:  { color: 0xffa452, intensity: 2.04, pos: [-22.0, 15.0, -28.0] },
      hemi: { sky: 0xa86b68, ground: 0x473024, intensity: 0.88 },
      rim:  { color: 0xffb85c, intensity: 1.44, pos: [-18.0, 12.0, -24.0] },
      fill: { color: 0xffdfbd, intensity: 0.66, pos: [9.0, 6.2, 14.0] },
      bloom: { strength: 0.16, radius: 0.44, threshold: 0.90 },
      sunColor: 0xff9d4a,
      sunCore: 0xffe8b0,
      rayColor: 0xffa858,
      rayOpacity: 0.12
    },

    shraap_eclipse: {
      id: 'shraap_eclipse',
      bgHex: 0x162038,
      fogHex: 0x48566e,
      fogDensity: 0.0032,
      exposure: 0.95,
      envIntensity: 0.56,
      key:  { color: 0xc2d4ed, intensity: 1.70, pos: [-16.0, 19.0, -22.0] },
      hemi: { sky: 0x526a8f, ground: 0x262f3b, intensity: 0.84 },
      rim:  { color: 0x8bb6db, intensity: 1.18, pos: [12.0, 13.0, -18.0] },
      fill: { color: 0xd0ddef, intensity: 0.58, pos: [-4.0, 6.0, 13.0] },
      bloom: { strength: 0.15, radius: 0.42, threshold: 0.91 },
      sunColor: 0xaac0de,
      sunCore: 0xdce8f8,
      rayColor: 0xa4bcd9,
      rayOpacity: 0.055
    }
  };

  function applyLightingMood(engine, moodKey) {
    if (!engine || !engine.scene || !engine.lights || !engine.lights.key) return;
    var p = LIGHTING_MOODS[moodKey] || LIGHTING_MOODS.surya_swarna;

    engine.scene.background.setHex(p.bgHex);
    if (engine.scene.fog) {
      engine.scene.fog.color.setHex(p.fogHex);
      engine.scene.fog.density = p.fogDensity;
    }
    engine.renderer.toneMappingExposure = p.exposure;
    if ('environmentIntensity' in engine.scene) {
      engine.scene.environmentIntensity = p.envIntensity;
    }

    engine.lights.key.color.setHex(p.key.color);
    engine.lights.key.intensity = p.key.intensity;
    engine.lights.key.position.set(p.key.pos[0], p.key.pos[1], p.key.pos[2]);

    engine.lights.hemi.color.setHex(p.hemi.sky);
    engine.lights.hemi.groundColor.setHex(p.hemi.ground);
    engine.lights.hemi.intensity = p.hemi.intensity;

    engine.lights.rim.color.setHex(p.rim.color);
    engine.lights.rim.intensity = p.rim.intensity;
    engine.lights.rim.position.set(p.rim.pos[0], p.rim.pos[1], p.rim.pos[2]);

    engine.lights.fill.color.setHex(p.fill.color);
    engine.lights.fill.intensity = p.fill.intensity;
    engine.lights.fill.position.set(p.fill.pos[0], p.fill.pos[1], p.fill.pos[2]);

    if (engine.bloomPass) {
      engine.bloomPass.strength = p.bloom.strength;
      engine.bloomPass.radius = p.bloom.radius;
      engine.bloomPass.threshold = p.bloom.threshold;
    }

    STUDIO.events.emit('engine:lightingChanged', {
      preset: p.id,
      config: {
        exposure: p.exposure,
        bloom: Object.assign({}, p.bloom)
      }
    });
  }

  /* ==========================================================================
   * SECTION 3: LAYER 1B — ADRENO-SAFE GLSL SURYA-DEV SUN DISC & SOFT CORONA
   * ========================================================================== */
  function buildSuryaSunDisc(THREE, localGeos, localMats) {
    var geo = new THREE.PlaneGeometry(58.0, 58.0);
    localGeos.push(geo);

    var mat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0.0 },
        uSunColor: { value: new THREE.Color(0xffe6a8) },
        uCoreColor: { value: new THREE.Color(0xfff7dc) }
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
        'uniform vec3 uSunColor;',
        'uniform vec3 uCoreColor;',
        'varying vec2 vUv;',
        'void main() {',
        '  vec2 p = (vUv - 0.5) * 2.0;',
        '  float r = length(p);',
        '  if (r > 1.0) discard;',
        '  float inv = clamp(1.0 - r, 0.0, 1.0);',
        '  float haloWide = inv * inv * inv * 0.52;',
        '  float haloMid = inv * inv * inv * inv * inv * 0.80;',
        '  float disc = 1.0 - smoothstep(0.095, 0.155, r);',
        '  float ang = atan(p.y, p.x);',
        '  float rays = 0.93 + 0.07 * sin(ang * 12.0 + uTime * 0.35);',
        '  vec3 col = uSunColor * (haloWide + haloMid) * rays + uCoreColor * disc * 1.12;',
        '  float alpha = clamp((haloWide * 0.78 + haloMid + disc) * rays, 0.0, 1.0);',
        '  gl_FragColor = vec4(clamp(col, 0.0, 1.32), alpha);',
        '}'
      ].join('\n'),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false
    });
    localMats.push(mat);

    var mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(-34.0, 49.0, -142.0);
    mesh.lookAt(0.0, 5.0, 0.0);
    mesh.renderOrder = 0;

    return { mesh: mesh, mat: mat };
  }

  /* ==========================================================================
   * SECTION 4: LAYER 6 — CREPUSCULAR VOLUMETRIC SURYA MORNING GOD-RAYS
   * ========================================================================== */
  function buildSuryaGodRays(THREE, localGeos, localMats) {
    var group = new THREE.Group();
    group.name = 'L6_SURYA_VOLUMETRIC_GOD_RAYS';

    var rayMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0.0 },
        uColor: { value: new THREE.Color(0xffdfa0) },
        uOpacity: { value: 0.105 }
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
        'uniform vec3 uColor;',
        'uniform float uOpacity;',
        'varying vec2 vUv;',
        'void main() {',
        '  float dx = abs(vUv.x - 0.5) * 2.0;',
        '  float across = clamp(1.0 - dx, 0.0, 1.0);',
        '  float softX = across * across * (3.0 - 2.0 * across);',
        '  float along = smoothstep(0.0, 0.35, vUv.y) * (1.0 - smoothstep(0.72, 1.0, vUv.y));',
        '  float shimmer = 0.86 + 0.14 * sin(vUv.x * 14.0 + uTime * 0.45 + vUv.y * 4.0);',
        '  float a = clamp(softX * along * shimmer * uOpacity, 0.0, 0.32);',
        '  if (a < 0.002) discard;',
        '  gl_FragColor = vec4(clamp(uColor, 0.0, 1.22), a);',
        '}'
      ].join('\n'),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide
    });
    localMats.push(rayMat);

    var rayGeo = new THREE.PlaneGeometry(1.0, 1.0);
    localGeos.push(rayGeo);

    // 6 Wide Majestic Morning Sunbeam Shafts sweeping across the 38m Rajmahal & Waterfalls!
    [
      { x: -19.0, y: 20.0, z: -26.0, w: 13.0, h: 48.0, rz: -0.44, ry:  0.28 },
      { x: -8.0,  y: 19.0, z: -22.0, w: 12.0, h: 46.0, rz: -0.42, ry:  0.16 },
      { x:  4.5,  y: 18.0, z: -24.0, w: 12.5, h: 46.0, rz: -0.45, ry: -0.08 },
      { x:  16.5, y: 18.5, z: -24.0, w: 12.0, h: 44.0, rz: -0.46, ry: -0.24 },
      { x: -22.5, y: 13.5, z: -15.5, w: 10.0, h: 36.0, rz: -0.40, ry:  0.38 },
      { x:  21.5, y: 14.0, z: -16.0, w: 10.0, h: 36.0, rz: -0.45, ry: -0.32 }
    ].forEach(function (sf) {
      var m = new THREE.Mesh(rayGeo, rayMat);
      m.position.set(sf.x, sf.y, sf.z);
      m.scale.set(sf.w, sf.h, 1.0);
      m.rotation.order = 'YXZ';
      m.rotation.y = sf.ry;
      m.rotation.z = sf.rz;
      m.renderOrder = 3;
      group.add(m);
    });

    return { group: group, mat: rayMat };
  }

  /* ==========================================================================
   * SECTION 5: LAYER 7 — TIGHT GROUNDED WATERFALL MIST & GOLDEN PRANA MOTES
   * ========================================================================== */
  function buildAtmosphericParticles(THREE, texKit, anchors, localGeos, localMats) {
    var group = new THREE.Group();
    group.name = 'L7_SUMERU_MIST_AND_PRANA';
    var spriteTex = texKit.tex.gaussianSpriteTex;

    // A. TIGHT LOW-ALTITUDE WATERFALL PLUNGE MIST SPRAY (Anchored cleanly at x ≈ ±19m!)
    var MIST_COUNT = 104;
    var mistGeo = new THREE.BufferGeometry();
    var mistPos = new Float32Array(MIST_COUNT * 3);
    var mistData = [];
    var rngMist = M.mulberry32(99101);

    var leftImpact = anchors.waterfalls.leftUpper.bottom;
    var rightImpact = anchors.waterfalls.rightUpper.bottom;

    for (var i = 0; i < MIST_COUNT; i++) {
      var isLeft = i < (MIST_COUNT * 0.5);
      var src = isLeft ? leftImpact : rightImpact;
      mistData.push({
        cx: src.x + (rngMist() - 0.5) * 3.4,
        cy: src.y + 0.05,
        cz: src.z + (rngMist() - 0.5) * 2.8 + 0.35,
        maxRise: 1.55 + rngMist() * 1.20,
        spdY: 0.44 + rngMist() * 0.48,
        driftX: (isLeft ? -0.18 : 0.18) + (rngMist() - 0.5) * 0.25,
        phase: rngMist() * Math.PI * 2
      });
    }
    mistGeo.setAttribute('position', new THREE.BufferAttribute(mistPos, 3));
    localGeos.push(mistGeo);

    var mistMat = new THREE.PointsMaterial({
      map: spriteTex,
      color: 0xf4f8fc,
      size: 1.65,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.22,
      depthWrite: false
    });
    localMats.push(mistMat);

    var mistPts = new THREE.Points(mistGeo, mistMat);
    mistPts.renderOrder = 5;
    group.add(mistPts);

    // B. DELICATE GOLDEN SURYA-PRANA MOTES (136 Fine Sunlit Specks across Courtyard & Palace!)
    var PRANA_COUNT = 136;
    var pranaGeo = new THREE.BufferGeometry();
    var pranaPos = new Float32Array(PRANA_COUNT * 3);
    var pranaData = [];
    var rngPrana = M.mulberry32(99409);

    for (var j = 0; j < PRANA_COUNT; j++) {
      pranaData.push({
        x0: (rngPrana() - 0.5) * 36.0,
        y0: 0.35 + rngPrana() * 10.5,
        z0: -24.0 + rngPrana() * 31.0,
        spdY: 0.14 + rngPrana() * 0.20,
        swayX: 0.32 + rngPrana() * 0.48,
        swayZ: 0.24 + rngPrana() * 0.40,
        phase: rngPrana() * Math.PI * 2
      });
    }
    pranaGeo.setAttribute('position', new THREE.BufferAttribute(pranaPos, 3));
    localGeos.push(pranaGeo);

    var pranaMat = new THREE.PointsMaterial({
      map: spriteTex,
      color: 0xffe29a,
      size: 0.17,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.48,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    localMats.push(pranaMat);

    var pranaPts = new THREE.Points(pranaGeo, pranaMat);
    pranaPts.renderOrder = 5;
    group.add(pranaPts);

    function setMood(moodKey) {
      if (moodKey === 'sandhya_gold') {
        mistMat.color.setHex(0xffe0c2);
        pranaMat.color.setHex(0xffb566);
        pranaMat.opacity = 0.56;
      } else if (moodKey === 'shraap_eclipse') {
        mistMat.color.setHex(0xbdcce0);
        mistMat.opacity = 0.26;
        pranaMat.color.setHex(0xbfd4f0);
        pranaMat.opacity = 0.34;
      } else {
        mistMat.color.setHex(0xf4f8fc);
        mistMat.opacity = 0.22;
        pranaMat.color.setHex(0xffe29a);
        pranaMat.opacity = 0.48;
      }
    }

    function update(t) {
      var mArr = mistGeo.attributes.position.array;
      for (var i = 0; i < MIST_COUNT; i++) {
        var md = mistData[i];
        var cycle = ((t * md.spdY + md.phase) % md.maxRise);
        var riseNorm = cycle / md.maxRise;
        var idx = i * 3;
        mArr[idx]     = md.cx + md.driftX * cycle + Math.sin(t * 0.9 + md.phase) * 0.32 * riseNorm;
        mArr[idx + 1] = md.cy + cycle;
        mArr[idx + 2] = md.cz + Math.cos(t * 0.75 + md.phase) * 0.36 * riseNorm + riseNorm * 0.9;
      }
      mistGeo.attributes.position.needsUpdate = true;

      var pArr = pranaGeo.attributes.position.array;
      for (var j = 0; j < PRANA_COUNT; j++) {
        var pd = pranaData[j];
        var pIdx = j * 3;
        pArr[pIdx]     = pd.x0 + Math.sin(t * 0.62 + pd.phase) * pd.swayX;
        pArr[pIdx + 1] = 0.35 + ((pd.y0 + t * pd.spdY) % 10.5);
        pArr[pIdx + 2] = pd.z0 + Math.cos(t * 0.54 + pd.phase) * pd.swayZ;
      }
      pranaGeo.attributes.position.needsUpdate = true;
    }

    return { group: group, setMood: setMood, update: update };
  }

  /* ==========================================================================
   * SECTION 6: MASTER 7-LAYER SWARNA SUMERU GRAND IMPERIAL WORLD BUILDER (v3.0)
   * ========================================================================== */
  function buildSumeruWorld(THREE, engine, config) {
    var cfg = config || {};
    var texMod = STUDIO._SumeruTextures;
    var terrainMod = STUDIO._SumeruTerrain;
    var palaceMod = STUDIO._SumeruPalace;
    var waterFloraMod = STUDIO._SumeruWaterFlora;

    if (!texMod || !terrainMod || !palaceMod || !waterFloraMod) {
      throw new Error('UNTOLD_STUDIO: All 4 sumeru submodules (03a..03d) must be loaded first.');
    }

    var texKit = texMod.createKit(THREE);
    var root = new THREE.Group();
    root.name = 'WORLD_SWARNA_SUMERU_IMPERIAL_V30';

    var localGeos = [];
    var localMats = [];

    var restoreLandmarks = syncCameraLandmarksForSumeru();

    function normalizeMood(name) {
      if (name === 'sandhya_gold' || name === 'twilight_sunset') return 'sandhya_gold';
      if (name === 'shraap_eclipse' || name === 'storm_eclipse') return 'shraap_eclipse';
      return 'surya_swarna';
    }
    var activeMood = normalizeMood(cfg.mood || 'surya_swarna');

    // LAYER 1A: 2048x1024 MICRO-DITHERED SKY DOME
    var skyGeo = new THREE.SphereGeometry(188.0, 48, 32);
    localGeos.push(skyGeo);
    var initSkyTex = texKit.tex.getSkyTexture(activeMood);
    var skyMat = new THREE.MeshBasicMaterial({
      map: initSkyTex,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false
    });
    localMats.push(skyMat);

    var skyDome = new THREE.Mesh(skyGeo, skyMat);
    skyDome.rotation.y = Math.PI * 0.5 + 0.14;
    root.add(skyDome);

    // PMREM Equirectangular IBL
    var envRenderTarget = null;
    var prevSceneEnv = (engine && engine.scene) ? engine.scene.environment : null;

    function applySkyIBL(skyTexture, envIntensity) {
      if (!engine || !engine.renderer || !engine.scene || !THREE.PMREMGenerator) return;
      try {
        var pmrem = new THREE.PMREMGenerator(engine.renderer);
        pmrem.compileEquirectangularShader();
        var nextRT = pmrem.fromEquirectangular(skyTexture);
        pmrem.dispose();
        if (envRenderTarget) envRenderTarget.dispose();
        envRenderTarget = nextRT;
        engine.scene.environment = envRenderTarget.texture;
        if ('environmentIntensity' in engine.scene) {
          engine.scene.environmentIntensity = envIntensity;
        }
      } catch (e) {}
    }
    applySkyIBL(initSkyTex, LIGHTING_MOODS[activeMood].envIntensity);

    // LAYER 1B: PROCEDURAL ADRENO-SAFE GLSL SURYA-DEV SUN DISC
    var suryaSun = buildSuryaSunDisc(THREE, localGeos, localMats);
    root.add(suryaSun.mesh);

    // LAYER 2: WIDE IMPERIAL AMPHITHEATER GEOLOGY & +60.5m SMOOTH SUMMIT (03b)
    var terrainSys = terrainMod.build(THREE, texKit);
    root.add(terrainSys.group);

    // LAYER 3: EXACT y=0.000m STAGE & 38m 3-STORY IMPERIAL RAJMAHAL (03c)
    var palaceSys = palaceMod.build(THREE, texKit);
    root.add(palaceSys.group);

    // LAYER 4 & 5: 20m WATERFALLS, FLOWING SIDE RIVERS, ROYAL GARDENS & EAGLES (03d)
    var waterFloraSys = waterFloraMod.build(THREE, texKit, terrainSys.anchors);
    root.add(waterFloraSys.group);

    // LAYER 6: CREPUSCULAR VOLUMETRIC SURYA MORNING GOD-RAYS
    var godRays = buildSuryaGodRays(THREE, localGeos, localMats);
    root.add(godRays.group);

    // LAYER 7: TIGHT PLUNGE MIST SPRAY & DELICATE GOLDEN PRANA MOTES
    var particles = buildAtmosphericParticles(THREE, texKit, terrainSys.anchors, localGeos, localMats);
    root.add(particles.group);

    function syncAllSubsystemsMood(moodKey, updateIBL) {
      var m = LIGHTING_MOODS[moodKey] || LIGHTING_MOODS.surya_swarna;
      var skyTex = texKit.tex.getSkyTexture(moodKey);
      if (skyMat.map !== skyTex) {
        skyMat.map = skyTex;
        skyMat.needsUpdate = true;
        if (updateIBL) applySkyIBL(skyTex, m.envIntensity);
      }

      suryaSun.mat.uniforms.uSunColor.value.setHex(m.sunColor);
      suryaSun.mat.uniforms.uCoreColor.value.setHex(m.sunCore);
      godRays.mat.uniforms.uColor.value.setHex(m.rayColor);
      godRays.mat.uniforms.uOpacity.value = m.rayOpacity;

      palaceSys.setMood(moodKey);
      waterFloraSys.setMood(moodKey);
      particles.setMood(moodKey);
    }

    syncAllSubsystemsMood(activeMood, false);
    applyLightingMood(engine, activeMood);

    palaceSys.update(0);
    waterFloraSys.update(0);
    particles.update(0);

    if (typeof STUDIO.log === 'function') {
      STUDIO.log(
        'SUMERU',
        'Mounted v3.0 Grand Imperial Swarna Sumeru Parvat (38m 3-Story Rajmahal, Swarna Raj-Gumbad Dome, Twin Swarna Burj Bastions, 20m Waterfalls, Flowing Side Rivers & Royal Gardens!).',
        'ok'
      );
    }

    return {
      id: 'world_sumeru',
      group: root,

      setMood: function (moodName, blendAlpha) {
        var alpha = blendAlpha !== undefined ? M.clamp(blendAlpha, 0.0, 1.0) : 1.0;
        var moodKey = normalizeMood(moodName);
        var changed = (moodKey !== activeMood);
        activeMood = moodKey;

        syncAllSubsystemsMood(moodKey, changed);
        if (engine && alpha >= 0.98) {
          applyLightingMood(engine, moodKey);
        }
      },

      update: function (timeSec) {
        var t = Math.max(0, timeSec || 0);
        suryaSun.mat.uniforms.uTime.value = t;
        godRays.mat.uniforms.uTime.value = t;
        palaceSys.update(t);
        waterFloraSys.update(t);
        particles.update(t);
      },

      dispose: function () {
        if (typeof restoreLandmarks === 'function') restoreLandmarks();

        if (engine && engine.scene && envRenderTarget) {
          if (engine.scene.environment === envRenderTarget.texture) {
            engine.scene.environment = prevSceneEnv || null;
          }
          envRenderTarget.dispose();
          envRenderTarget = null;
        }

        terrainSys.dispose();
        palaceSys.dispose();
        waterFloraSys.dispose();
        texKit.dispose();

        for (var i = 0; i < localGeos.length; i++) {
          if (localGeos[i] && typeof localGeos[i].dispose === 'function') localGeos[i].dispose();
        }
        for (var j = 0; j < localMats.length; j++) {
          if (localMats[j] && typeof localMats[j].dispose === 'function') localMats[j].dispose();
        }
        localGeos.length = 0;
        localMats.length = 0;
      }
    };
  }

  /* ==========================================================================
   * SECTION 7: REGISTRATION & 4-SUBMODULE ACODE HTTP / MT MANAGER DUAL-LOADER
   * ========================================================================== */
  var _registered = false;

  function registerSumeruWorld() {
    if (_registered || !areSubmodulesReady()) return false;
    _registered = true;
    STUDIO.registerWorld('world_sumeru', {
      id: 'world_sumeru',
      label: 'Swarna Sumeru Parvat — Maharaja Kesari Grand Imperial Rajmahal',
      defaultLighting: 'surya_swarna',
      build: buildSumeruWorld
    });
    return true;
  }

  if (!registerSumeruWorld()) {
    STUDIO.events.on('module:registered', function () {
      registerSumeruWorld();
    });

    var isHttp = global.location && (global.location.protocol === 'http:' || global.location.protocol === 'https:');
    if (isHttp && typeof global.fetch === 'function') {
      (async function autoFetchSubmodules() {
        for (var i = 0; i < SUBMODULE_PATHS.length; i++) {
          var p = SUBMODULE_PATHS[i];
          try {
            var res = await global.fetch(p, { cache: 'no-store' });
            if (res.ok) {
              var code = await res.text();
              var fn = new Function(code + '\n//# sourceURL=' + p);
              fn.call(global);
            }
          } catch (err) {
            if (typeof STUDIO.log === 'function') {
              STUDIO.log('SUMERU', 'Submodule auto-fetch failed for ' + p + ': ' + err.message, 'warn');
            }
          }
        }
        registerSumeruWorld();
      })();
    }
  }
})(window);