/**
 * ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO (v8.1 — Final Cinema Photoreal Polish)
 * WORLD #2 (MASTER ASSEMBLER 5 OF 5):
 *   universe/worlds_3d/samudra_tat/world_samudra_tat.js
 * ----------------------------------------------------------------------------
 * Master 7-Layer Photorealistic Scene Assembler for:
 *  "DAKSHIN SAMUDRA TAT — 100-YOJAN TWILIGHT MAHASAGAR & DISTANT SWARNA LANKA"
 *  (Episode 1 Part 1 Hook, Part 2 Jambavan-Hanuman Awakening & Part 7 Climax)
 *
 *  v8.1 COMPLETE POLISH SUITE:
 *   1. `world_02a_samudra_textures.js`      (Dry Matte Sand ZERO reflection,
 *                                            Lush Emerald Palms/Grass, Pure Text
 *                                            `THE UNTOLD VERSE` ZERO stars,
 *                                            1024px Clouds, Dithered Sky!)
 *   2. `world_02b_samudra_ocean.js`         (100% Opaque Organic Cross-Chop 3D
 *                                            Ocean, Frothy Shoreline Swash,
 *                                            SUN_X=-5.5m Golden Ladder!)
 *   3. `world_02c_samudra_shore_props.js`   (High-Poly `detail=5` Smooth Rocks,
 *                                            3.2x Sharp Matte Sand, Wider 9.1m
 *                                            Lush Palms, 18-Ribbon Fine Grass,
 *                                            Wider Mirror Sunset Tidal Pools!)
 *   4. `world_02d_samudra_horizon_lanka.js` (Crisp Procedural GLSL Horizon Sun,
 *                                            Zero-Collision 100-Yojan Swarna
 *                                            Lanka at x=+34m z=-118m!)
 *   5. `world_samudra_tat.js`               (This Master Assembler & Sync!)
 *
 * 100% Adreno `Bloom ON`-Safe (ZERO normalMap, ZERO pow(0.0, float)!).
 * 100% Deterministic (`timeSec` + `Mulberry32` — ZERO Math.random()!).
 * ============================================================================
 */
(function (global) {
  'use strict';

  var STUDIO = global.UNTOLD_STUDIO;
  if (!STUDIO || !STUDIO.MathKit) {
    throw new Error('UNTOLD_STUDIO: core/engine_3d.js must be loaded before world_samudra_tat.js');
  }
  var M = STUDIO.MathKit;

  var SUBMODULE_PATHS = [
    './universe/worlds_3d/samudra_tat/world_02a_samudra_textures.js',
    './universe/worlds_3d/samudra_tat/world_02b_samudra_ocean.js',
    './universe/worlds_3d/samudra_tat/world_02c_samudra_shore_props.js',
    './universe/worlds_3d/samudra_tat/world_02d_samudra_horizon_lanka.js'
  ];

  function areSubmodulesReady() {
    return !!(
      STUDIO._SamudraTextures &&
      STUDIO._SamudraOcean &&
      STUDIO._SamudraShoreProps &&
      STUDIO._SamudraHorizonLanka
    );
  }

  // ==========================================================================
  // SECTION 1: `camera_rig.js` (v6.5) SYNC FOR `x = +34.0m, z = -118.0m` LANKA
  // ==========================================================================
  function syncCameraLandmarksFor100YojanOcean() {
    var saved = { landmarks: null, palaceGlide: null, waterSkim: null };
    var camMod = STUDIO.getModule ? STUDIO.getModule('camera_rig') : null;
    var landmarks = (camMod && camMod.WORLD_LANDMARKS) || STUDIO.WORLD_LANDMARKS;
    var presets = STUDIO.CAMERA_PRESETS;

    if (landmarks && landmarks.rear_palace) {
      saved.landmarks = {
        rear_palace: Object.assign({}, landmarks.rear_palace),
        full_world: landmarks.full_world ? Object.assign({}, landmarks.full_world) : null
      };
      // Approach Distant Swarna Lanka cleanly across 100m of rolling ocean (`x=+34m, z=-118m`)!
      landmarks.rear_palace.pos = [34.0, 4.0, -99.5];
      landmarks.rear_palace.target = [34.0, 3.6, -115.5];
      if (landmarks.full_world) {
        landmarks.full_world.pos = [0.0, 18.0, 26.0];
        landmarks.full_world.target = [4.0, 1.0, -34.0];
      }
    }

    if (presets) {
      if (presets.palace_vista_glide) {
        saved.palaceGlide = Object.assign({}, presets.palace_vista_glide);
        presets.palace_vista_glide.pos = [0.0, 2.3, 6.2];
        presets.palace_vista_glide.endPos = [34.0, 4.0, -99.5];
        presets.palace_vista_glide.target = [8.0, 2.4, -115.0];
        presets.palace_vista_glide.endTarget = [34.0, 3.6, -115.5];
      }
      if (presets.water_skim_flythrough) {
        saved.waterSkim = Object.assign({}, presets.water_skim_flythrough);
        presets.water_skim_flythrough.pos = [-4.2, 1.15, 4.5];
        presets.water_skim_flythrough.endPos = [23.0, 2.55, -88.0];
        presets.water_skim_flythrough.target = [12.0, 2.4, -116.0];
        presets.water_skim_flythrough.endTarget = [34.0, 3.5, -115.5];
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
          Object.assign(presets.waterSkim, saved.waterSkim);
        }
      }
    };
  }

  // ==========================================================================
  // SECTION 2: BALANCED TWILIGHT LIGHTING PRESERVING LUSH GREEN FOLIAGE
  // ==========================================================================
  var LIGHTING_MOODS = {
    // Primary Default (`☀️ Divine Mood`): Sun aligned to `SUN_X = -5.5m`, vibrant lush greens!
    twilight_sunset: {
      id: 'twilight_sunset',
      bgHex: 0x1c0f2b,
      fogHex: 0x3b2340,
      fogDensity: 0.0017,
      exposure: 0.98,
      key:  { color: 0xffc275, intensity: 2.08, pos: [-5.5, 9.8, -18.0] },
      hemi: { sky: 0x7d5885, ground: 0x454a3d, intensity: 1.04 },
      rim:  { color: 0xffd278, intensity: 1.38, pos: [-7.0, 7.6, -16.0] },
      fill: { color: 0xfff0de, intensity: 0.78, pos: [2.0, 5.8, 12.5] },
      bloom: { strength: 0.14, radius: 0.42, threshold: 0.91 }
    },

    coastal_daylight: {
      id: 'coastal_daylight',
      bgHex: 0x7db3d9,
      fogHex: 0xa2c6db,
      fogDensity: 0.0015,
      exposure: 0.98,
      key:  { color: 0xfff2d2, intensity: 2.05, pos: [-4.0, 15.0, -14.0] },
      hemi: { sky: 0x8cc2eb, ground: 0x888a68, intensity: 1.06 },
      rim:  { color: 0xffe296, intensity: 0.92, pos: [-8.0, 9.0, -14.0] },
      fill: { color: 0xfff7e8, intensity: 0.72, pos: [0.0, 5.6, 12.0] },
      bloom: { strength: 0.13, radius: 0.40, threshold: 0.92 }
    },

    storm_eclipse: {
      id: 'storm_eclipse',
      bgHex: 0x0b0c1e,
      fogHex: 0x1c1d38,
      fogDensity: 0.0028,
      exposure: 0.95,
      key:  { color: 0xff824c, intensity: 1.98, pos: [-6.5, 10.5, -16.0] },
      hemi: { sky: 0x3b487d, ground: 0x1a222e, intensity: 0.82 },
      rim:  { color: 0x5ce6d8, intensity: 1.32, pos: [8.5, 8.2, -13.0] },
      fill: { color: 0x8ca2d1, intensity: 0.58, pos: [-2.0, 5.0, 11.0] },
      bloom: { strength: 0.16, radius: 0.44, threshold: 0.90 }
    }
  };

  function applyLightingMood(engine, moodKey) {
    if (!engine || !engine.scene || !engine.lights || !engine.lights.key) return;
    var p = LIGHTING_MOODS[moodKey] || LIGHTING_MOODS.twilight_sunset;

    engine.scene.background.setHex(p.bgHex);
    if (engine.scene.fog) {
      engine.scene.fog.color.setHex(p.fogHex);
      engine.scene.fog.density = p.fogDensity;
    }
    engine.renderer.toneMappingExposure = p.exposure;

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

  // ==========================================================================
  // SECTION 3: SOFT GAUSSIAN TWILIGHT SEA-SPRAY & ATMOSPHERIC SUNSET MOTES
  // ==========================================================================
  function buildTwilightSeaSprayMotes(THREE) {
    var c = document.createElement('canvas'); c.width = 64; c.height = 64;
    var ctx = c.getContext('2d');
    var g = ctx.createRadialGradient(32, 32, 1, 32, 32, 30);
    g.addColorStop(0.00, 'rgba(255, 246, 222, 1.00)');
    g.addColorStop(0.30, 'rgba(255, 206, 134, 0.68)');
    g.addColorStop(0.68, 'rgba(225, 132, 86, 0.20)');
    g.addColorStop(1.00, 'rgba(180, 90, 75, 0.00)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 64);

    var tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.__studioShared = true;

    var COUNT = 160;
    var geo = new THREE.BufferGeometry();
    var pos = new Float32Array(COUNT * 3);
    var data = [];
    var rng = M.mulberry32(89801);

    for (var i = 0; i < COUNT; i++) {
      data.push({
        x0: (rng() - 0.5) * 26.0, y0: 0.22 + rng() * 4.8, z0: -14.0 + rng() * 19.0,
        spdY: 0.14 + rng() * 0.26, sway: 0.26 + rng() * 0.42, phase: rng() * M.TAU
      });
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));

    var mat = new THREE.PointsMaterial({
      map: tex, color: 0xffd496, size: 0.14, sizeAttenuation: true,
      transparent: true, opacity: 0.46, blending: THREE.AdditiveBlending, depthWrite: false
    });

    var pts = new THREE.Points(geo, mat);
    pts.name = 'L7_TWILIGHT_SEA_SPRAY_MOTES';
    pts.renderOrder = 4;

    return {
      points: pts,
      update: function (t) {
        var arr = geo.attributes.position.array;
        for (var i = 0; i < COUNT; i++) {
          var d = data[i], idx = i * 3;
          var y = 0.20 + ((d.y0 + t * d.spdY) % 4.8);
          var x = d.x0 + Math.sin(t * 0.85 + d.phase) * d.sway - t * 0.22;
          x = ((x + 13.0) % 26.0 + 26.0) % 26.0 - 13.0;
          var z = d.z0 + Math.cos(t * 0.72 + d.phase) * 0.28;
          arr[idx + 0] = x; arr[idx + 1] = y; arr[idx + 2] = z;
        }
        geo.attributes.position.needsUpdate = true;
      }
    };
  }

  // ==========================================================================
  // SECTION 4: MASTER 7-LAYER PHOTOREALISTIC SAMUDRA TAT WORLD BUILDER (`v8.1`)
  // ==========================================================================
  function buildSamudraTatWorld(THREE, engine, config) {
    var cfg = config || {};
    var texMod = STUDIO._SamudraTextures;
    var oceanMod = STUDIO._SamudraOcean;
    var shoreMod = STUDIO._SamudraShoreProps;
    var horizonMod = STUDIO._SamudraHorizonLanka;

    if (!texMod || !oceanMod || !shoreMod || !horizonMod) {
      throw new Error('UNTOLD_STUDIO: All 4 samudra_tat v8.1 submodules (02a..02d) must be loaded first.');
    }

    var mats = texMod.createSharedMaterials(THREE);
    var root = new THREE.Group();
    root.name = 'WORLD_SAMUDRA_TAT_PHOTOREAL_V81';

    var restoreLandmarks = syncCameraLandmarksFor100YojanOcean();

    // LAYER 1: MICRO-DITHERED 2K TWILIGHT SKY DOME (Aligned cleanly to SUN_X = -5.5m!)
    var skyMat = new THREE.MeshBasicMaterial({
      map: mats.textures.twilightSky,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false
    });
    var skyDome = new THREE.Mesh(new THREE.SphereGeometry(148.0, 48, 32), skyMat);
    skyDome.rotation.y = Math.PI * 0.5 + 0.044;
    root.add(skyDome);

    var envRenderTarget = null;
    var prevSceneEnv = null;
    if (engine && engine.renderer && engine.scene && THREE.PMREMGenerator) {
      try {
        prevSceneEnv = engine.scene.environment;
        var pmrem = new THREE.PMREMGenerator(engine.renderer);
        pmrem.compileEquirectangularShader();
        envRenderTarget = pmrem.fromEquirectangular(mats.textures.twilightSky);
        engine.scene.environment = envRenderTarget.texture;
        if ('environmentIntensity' in engine.scene) engine.scene.environmentIntensity = 0.68;
        pmrem.dispose();
      } catch (e) {}
    }

    // LAYER 2: 100% OPAQUE ORGANIC CROSS-CHOP 3D OCEAN + FROTHY SWASH + SUN LADDER
    var oceanSystem = oceanMod.build100YojanTwilightOcean(THREE, mats);
    root.add(oceanSystem.group);

    // LAYER 3 & 4: MATTE GRANULAR DUSK BEACH, WIDER MIRROR POOLS, HIGH-POLY SMOOTH ROCKS & LUSH GREEN PALMS
    var shoreProps = shoreMod.buildDuskShoreAndProps(THREE, mats, oceanMod);
    shoreProps.attachSurfCollars(oceanSystem);
    root.add(shoreProps.group);

    // LAYER 5 & 6: CRISP GLSL SUNSET SUN, ZERO-COLLISION SWARNA LANKA (`x=+34m, z=-118m`), 1024px CLOUDS & BIRDS
    var horizonLanka = horizonMod.buildHorizonAndLanka(THREE, mats);
    root.add(horizonLanka.group);

    // LAYER 7: SOFT GAUSSIAN TWILIGHT SEA-SPRAY MOTES
    var sprayMotes = buildTwilightSeaSprayMotes(THREE);
    root.add(sprayMotes.points);

    var activeMood = cfg.mood || 'twilight_sunset';
    if (activeMood === 'divine_sabha') activeMood = 'twilight_sunset';
    if (activeMood === 'shraap_eclipse') activeMood = 'storm_eclipse';

    applyLightingMood(engine, activeMood);
    oceanSystem.setMood(activeMood, 1.0);
    horizonLanka.setMood(activeMood);

    STUDIO.log('SAMUDRA', 'Mounted v8.1 Final Cinema Polish Samudra Tat (Matte Sand, Lush Green Palms, Clean Text, GLSL Sun, Lanka x=+34m z=-118m!).', 'ok');

    return {
      id: 'world_samudra_tat',
      group: root,

      setMood: function (moodName, blendAlpha) {
        var alpha = blendAlpha !== undefined ? M.clamp(blendAlpha, 0.0, 1.0) : 1.0;
        var moodKey = 'twilight_sunset';
        if (moodName === 'shraap_eclipse' || moodName === 'storm_eclipse') moodKey = 'storm_eclipse';
        else if (moodName === 'coastal_daylight' || moodName === 'daylight') moodKey = 'coastal_daylight';

        activeMood = moodKey;
        oceanSystem.setMood(moodKey, alpha);
        horizonLanka.setMood(moodKey);

        if (moodKey === 'coastal_daylight') {
          skyMat.map = mats.textures.daylightSky;
          skyMat.color.setHex(0xffffff);
        } else if (moodKey === 'storm_eclipse') {
          skyMat.map = mats.textures.twilightSky;
          skyMat.color.setHex(0x635982);
        } else {
          skyMat.map = mats.textures.twilightSky;
          skyMat.color.setHex(0xffffff);
        }
        skyMat.needsUpdate = true;

        if (engine && alpha >= 0.98) applyLightingMood(engine, moodKey);
      },

      update: function (timeSec) {
        var t = Math.max(0, timeSec || 0);
        oceanSystem.update(t);
        shoreProps.update(t);
        horizonLanka.update(t);
        sprayMotes.update(t);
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
      }
    };
  }

  // ==========================================================================
  // SECTION 5: REGISTRATION & 4-SUBMODULE ACODE / MT MANAGER AUTO-LOADER
  // ==========================================================================
  var _registered = false;

  function registerSamudraWorld() {
    if (_registered || !areSubmodulesReady()) return false;
    _registered = true;
    STUDIO.registerWorld('world_samudra_tat', {
      id: 'world_samudra_tat',
      label: 'Samudra Tat — 100-Yojan Twilight Mahasagar & Distant Lanka',
      defaultLighting: 'samudra_sunset',
      build: buildSamudraTatWorld
    });
    return true;
  }

  if (!registerSamudraWorld()) {
    STUDIO.events.on('module:registered', function () {
      registerSamudraWorld();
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
            STUDIO.log('SAMUDRA', 'Submodule auto-fetch failed for ' + p + ': ' + err.message, 'warn');
          }
        }
        registerSamudraWorld();
      })();
    }
  }
})(window);