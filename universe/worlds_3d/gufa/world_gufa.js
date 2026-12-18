/* ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO
 * WORLD #5: ANJANI PARVATIYA GUFA — 3X COMPLETE CAVERN & SURYA LEAP CLIFF
 * FILE 5 OF 5: world_gufa.js (v2.0 — Complete 34m Cave, Cliff & Gate Fly)
 * ----------------------------------------------------------------------------
 * Path: universe/worlds_3d/gufa/world_gufa.js
 * World ID: world_gufa
 *
 * ASSEMBLES ALL 7 CINEMA LAYERS FROM 5 MODULES:
 *   • world_05a_gufa_textures.js       -> STUDIO._GufaTextures (v1.0)
 *   • world_05b_gufa_terrain.js        -> STUDIO._GufaTerrain (v2.0)
 *   • world_05c_gufa_sanctum_props.js  -> STUDIO._GufaProps (v2.0)
 *   • world_05d_gufa_vines_rays.js     -> STUDIO._GufaVinesRays (v2.0)
 *   • world_gufa.js                    -> Dawn Sky Dome, IBL, Rising Pratah-Surya,
 *                                         Gate-Pass Sun & Cliff-to-Cave Camera!
 *
 * STRICT ADRENO 650 + BLOOM-ON + ENGINE v6.4 + CAMERA RIG v6.5 CONTRACTS:
 *   • defaultLighting: null (prevents studio_qc_day override!)
 *   • Syncs engine._keyBaseOffset = [-5, 11, -26] -> passes cleanly through
 *     9.6m tall Gufa Dwar Gate onto Hero AND lights entire Launch Cliff!
 *   • ZERO pow(0.0, float) in GLSL, ZERO normalMap, renderOrder <= 1 on all VFX
 * ============================================================================ */
(function (global) {
  'use strict';

  var STUDIO = global.UNTOLD_STUDIO;
  if (!STUDIO) {
    throw new Error('[world_gufa] UNTOLD_STUDIO core not loaded!');
  }
  var M = STUDIO.MathKit;

  var SUBMODULE_PATHS = [
    'universe/worlds_3d/gufa/world_05a_gufa_textures.js',
    'universe/worlds_3d/gufa/world_05b_gufa_terrain.js',
    'universe/worlds_3d/gufa/world_05c_gufa_sanctum_props.js',
    'universe/worlds_3d/gufa/world_05d_gufa_vines_rays.js'
  ];

  var _subLoadPromise = null;
  var _registered = false;

  function hasSubmodules() {
    return !!(
      STUDIO._GufaTextures &&
      STUDIO._GufaTerrain &&
      STUDIO._GufaProps &&
      STUDIO._GufaVinesRays
    );
  }

  /* --------------------------------------------------------------------------
   * 1. DUAL-LOADER: AUTO-FETCH IN ACODE HTTP MODE / EVENT SYNC IN MT MANAGER
   * -------------------------------------------------------------------------- */
  function ensureSubmodules(onReady) {
    if (hasSubmodules()) {
      if (onReady) onReady();
      return Promise.resolve();
    }
    if (typeof global.fetch !== 'function' || global.location.protocol === 'content:') {
      return Promise.resolve();
    }
    if (_subLoadPromise) {
      return _subLoadPromise.then(function () { if (onReady) onReady(); });
    }

    _subLoadPromise = Promise.all(SUBMODULE_PATHS.map(function (relPath) {
      return global.fetch('./' + relPath)
        .then(function (res) {
          if (!res.ok) throw new Error('HTTP ' + res.status + ' loading ' + relPath);
          return res.text();
        })
        .then(function (code) {
          var fn = new Function(code + '\n//# sourceURL=' + relPath);
          fn.call(global);
        });
    })).then(function () {
      if (onReady) onReady();
    }).catch(function (err) {
      if (STUDIO.log) STUDIO.log('WORLD', 'Gufa sub-load info: ' + err.message, 'warn');
    });

    return _subLoadPromise;
  }

  /* --------------------------------------------------------------------------
   * 2. ADRENO-SAFE GLSL RISING RED-GOLD MORNING SUN ORB (PRATAH-SURYA)
   *    (STRICTLY ZERO pow(0.0, float) -> pure algebraic multiplications!)
   * -------------------------------------------------------------------------- */
  function createDawnSunMaterial(THREE) {
    return new THREE.ShaderMaterial({
      uniforms: {
        uCoreColor: { value: new THREE.Color(0xffe09c) },
        uDiscRim:   { value: new THREE.Color(0xff5e22) },
        uHaloColor: { value: new THREE.Color(0xff8e42) },
        uIntensity: { value: 1.05 }
      },
      vertexShader: [
        'varying vec2 vUv;',
        'void main() {',
        '  vUv = uv;',
        '  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);',
        '}'
      ].join('\n'),
      fragmentShader: [
        'uniform vec3 uCoreColor;',
        'uniform vec3 uDiscRim;',
        'uniform vec3 uHaloColor;',
        'uniform float uIntensity;',
        'varying vec2 vUv;',
        'void main() {',
        '  vec2 p = vUv * 2.0 - 1.0;',
        '  float d = length(p);',
        '  float inv = clamp(1.0 - d, 0.0, 1.0);',
        '  float inv2 = inv * inv;',
        '  float inv4 = inv2 * inv2;',
        '  float disc = smoothstep(0.30, 0.20, d);',
        '  float innerCore = smoothstep(0.24, 0.04, d);',
        '  float corona = inv4 * 0.56 + inv2 * 0.22;',
        '  vec3 discCol = mix(uDiscRim, uCoreColor, innerCore);',
        '  vec3 col = mix(uHaloColor, discCol, clamp(disc * 0.94 + inv4 * 0.30, 0.0, 1.0));',
        '  float alpha = clamp((disc * 0.96 + corona) * uIntensity, 0.0, 1.0) * smoothstep(1.0, 0.70, d);',
        '  gl_FragColor = clamp(vec4(col, alpha), 0.0, 1.38);',
        '}'
      ].join('\n'),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide
    });
  }

  /* --------------------------------------------------------------------------
   * 3. 3 SCRIPT-SYNCED CAVERN + CLIFF LIGHTING & ATMOSPHERE MOODS
   * -------------------------------------------------------------------------- */
  var MOOD_CONFIGS = {
    pratah_surya: {
      // Part 7 Default: Sunrise Key streams through 9.6m Gufa Dwar Gate + lights Cliff!
      keyColor: 0xffd296,
      keyIntensity: 2.38,
      keyOffset: [-5, 11, -26], // Geometrically passes cleanly under 9.6m Gate onto (0,0,0)!
      fillColor: 0xffba7a,
      fillIntensity: 1.38,
      fillPos: [8, 9, 14],      // Warm interior +Z sanctuary bounce keeps Hero front bright!
      hemiSky: 0xefb484,
      hemiGround: 0x3e2c20,
      hemiIntensity: 0.84,
      fogColor: 0xc29270,
      fogDensity: 0.0024,
      envIntensity: 0.54,
      exposure: 0.96,
      bloomStr: 0.17,
      bloomThr: 0.90,
      bloomRad: 0.44,
      sunCore: 0xffe4a8,
      sunRim: 0xff5a1e,
      sunHalo: 0xff9246,
      sunInt: 1.05,
      moteColor: 0xffe4a8,
      moteOpacity: 0.28,
      moteSize: 0.08,
      breeze: 0.22
    },
    divya_janm: {
      // Sacred Birth Radiance — Golden Paddy Aura (पके हुए सुनहरे धान जैसी आभा)!
      keyColor: 0xffe29a,
      keyIntensity: 2.60,
      keyOffset: [-5, 12, -26],
      fillColor: 0xffca7a,
      fillIntensity: 1.58,
      fillPos: [8, 10, 14],
      hemiSky: 0xffcf88,
      hemiGround: 0x4f361e,
      hemiIntensity: 0.94,
      fogColor: 0xd4a46a,
      fogDensity: 0.0023,
      envIntensity: 0.62,
      exposure: 0.98,
      bloomStr: 0.21,
      bloomThr: 0.88,
      bloomRad: 0.48,
      sunCore: 0xfff2c2,
      sunRim: 0xff842c,
      sunHalo: 0xffba5c,
      sunInt: 1.14,
      moteColor: 0xffe892,
      moteOpacity: 0.44,
      moteSize: 0.10,
      breeze: 0.32
    },
    shraap_eclipse: {
      // Moonlit Cavern & Dramatic Stormy Dawn Cliff
      keyColor: 0x90b2e6,
      keyIntensity: 1.52,
      keyOffset: [-5, 11, -26],
      fillColor: 0x6286c6,
      fillIntensity: 0.96,
      fillPos: [8, 9, 14],
      hemiSky: 0x4c6294,
      hemiGround: 0x261d18,
      hemiIntensity: 0.62,
      fogColor: 0x2b3752,
      fogDensity: 0.0038,
      envIntensity: 0.40,
      exposure: 0.94,
      bloomStr: 0.18,
      bloomThr: 0.89,
      bloomRad: 0.44,
      sunCore: 0xd6e6ff,
      sunRim: 0x6e94d4,
      sunHalo: 0x4666a2,
      sunInt: 0.58,
      moteColor: 0xc2d8ff,
      moteOpacity: 0.24,
      moteSize: 0.08,
      breeze: 0.46
    }
  };

  function normalizeMood(name) {
    if (name === 'shraap_eclipse' || name === 'storm_eclipse') return 'shraap_eclipse';
    if (name === 'divya_janm' || name === 'golden_birth') return 'divya_janm';
    return 'pratah_surya';
  }

  /* --------------------------------------------------------------------------
   * 4. WORLD BUILDER
   * -------------------------------------------------------------------------- */
  function buildWorld(THREE, engine) {
    var root = new THREE.Group();
    root.name = 'WORLD_GUFA_ROOT';

    var localGeos = [];
    var localMats = [];
    var envRTCache = {};
    var prevSceneEnv = engine.scene.environment;
    var prevSceneEnvInt = engine.scene.environmentIntensity;
    var prevSceneBg = engine.scene.background ? engine.scene.background.clone() : null;

    var texKit = STUDIO._GufaTextures.createKit(THREE);
    var terrainMod = STUDIO._GufaTerrain.build(THREE, texKit);
    var propsMod = STUDIO._GufaProps.build(THREE, texKit, terrainMod.anchors);
    var vinesMod = STUDIO._GufaVinesRays.build(THREE, texKit, terrainMod.anchors);

    root.add(terrainMod.group);
    root.add(propsMod.group);
    root.add(vinesMod.group);

    // Micro-Dithered 2048x1024 Dawn Sunrise Sky Dome (r=285 inside camera.far=350!)
    var skyGeo = new THREE.SphereGeometry(285, 48, 28);
    localGeos.push(skyGeo);
    var skyMat = new THREE.MeshBasicMaterial({
      map: texKit.tex.getSkyTexture('pratah_surya'),
      side: THREE.BackSide,
      fog: false,
      depthWrite: false
    });
    localMats.push(skyMat);
    var skyMesh = new THREE.Mesh(skyGeo, skyMat);
    skyMesh.rotation.y = Math.PI * 0.5;
    skyMesh.renderOrder = -2;
    root.add(skyMesh);

    // PMREM Equirectangular IBL Environment Reflections
    function applyEnvForMood(moodKey, envIntensity) {
      if (!engine || !engine.renderer || !engine.scene || !THREE.PMREMGenerator) return;
      try {
        if (!envRTCache[moodKey]) {
          var skyTex = texKit.tex.getSkyTexture(moodKey);
          var pmrem = new THREE.PMREMGenerator(engine.renderer);
          pmrem.compileEquirectangularShader();
          envRTCache[moodKey] = pmrem.fromEquirectangular(skyTex);
          pmrem.dispose();
        }
        engine.scene.environment = envRTCache[moodKey].texture;
        engine.scene.environmentIntensity = envIntensity;
      } catch (e) {
        if (STUDIO.log) STUDIO.log('WORLD', 'IBL skipped: ' + e.message, 'warn');
      }
    }

    // Rising Red-Gold Morning Sun Orb (Pratah-Surya) visible from Cave & Launch Cliff!
    var sunGeo = new THREE.PlaneGeometry(52, 52);
    localGeos.push(sunGeo);
    var sunMat = createDawnSunMaterial(THREE);
    localMats.push(sunMat);
    var sunMesh = new THREE.Mesh(sunGeo, sunMat);
    sunMesh.position.set(-6, 22.0, -188);
    sunMesh.lookAt(0, 1.8, -16);
    sunMesh.renderOrder = 0;
    root.add(sunMesh);

    // Subtle Golden Sunbeam Dust Motes across 34m Cave & Gate Threshold (renderOrder=1!)
    var moteCount = 190;
    var motePos = new Float32Array(moteCount * 3);
    var moteMeta = [];
    var prng = M.mulberry32(5099);

    for (var i = 0; i < moteCount; i++) {
      var bx = (prng() - 0.5) * 20.0;
      var by = 0.4 + prng() * 8.2;
      var bz = -24.0 + prng() * 36.0;

      motePos[i * 3] = bx;
      motePos[i * 3 + 1] = by;
      motePos[i * 3 + 2] = bz;
      moteMeta.push({
        bx: bx,
        by: by,
        bz: bz,
        speed: 0.14 + prng() * 0.28,
        phase: prng() * Math.PI * 2
      });
    }

    var moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
    localGeos.push(moteGeo);

    var moteMat = new THREE.PointsMaterial({
      map: texKit.tex.gaussianSpriteTex,
      color: 0xffe4a8,
      size: 0.08,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    localMats.push(moteMat);

    var motePoints = new THREE.Points(moteGeo, moteMat);
    motePoints.renderOrder = 1;
    root.add(motePoints);

    // Camera Rig v6.5 Landmarks & Fly-Through-Gate Presets (Exact Schema!)
    var savedLandmarks = {};
    var savedPresets = {};
    if (STUDIO.WORLD_LANDMARKS) {
      ['rear_palace', 'water_level', 'full_world'].forEach(function (k) {
        var lm = STUDIO.WORLD_LANDMARKS[k];
        if (lm && Array.isArray(lm.target)) {
          savedLandmarks[k] = {
            label: lm.label,
            target: lm.target.slice(),
            zoomPercent: lm.zoomPercent,
            yaw: lm.yaw,
            pitch: lm.pitch
          };
        }
      });
      STUDIO.WORLD_LANDMARKS.rear_palace = {
        label: '🌅 Gate & Launch Cliff',
        target: [0.0, 2.2, -20.0],
        zoomPercent: 52,
        yaw: 0.42,
        pitch: 0.14
      };
      STUDIO.WORLD_LANDMARKS.water_level = {
        label: '🪨 Surya Leap Cliff Edge',
        target: [0.0, 1.4, -31.8],
        zoomPercent: 60,
        yaw: 0.18,
        pitch: 0.06
      };
      STUDIO.WORLD_LANDMARKS.full_world = {
        label: '🏔️ Full Mountain & Cliff',
        target: [0.0, 4.0, -14.0],
        zoomPercent: 18,
        yaw: 0.78,
        pitch: 0.22
      };
    }

    if (STUDIO.CAMERA_PRESETS) {
      ['palace_vista_glide', 'water_skim_flythrough'].forEach(function (k) {
        if (STUDIO.CAMERA_PRESETS[k]) {
          savedPresets[k] = JSON.parse(JSON.stringify(STUDIO.CAMERA_PRESETS[k]));
        }
      });
      if (STUDIO.CAMERA_PRESETS.palace_vista_glide) {
        var pv = STUDIO.CAMERA_PRESETS.palace_vista_glide;
        pv.label = '🎥 Fly Through Gate Into Gufa!';
        pv.fov = 46;
        pv.pos = [0.0, 2.8, -32.2];     // Starts OUTSIDE on the Surya Leap Cliff!
        pv.endPos = [2.2, 2.3, 5.4];    // Flies straight THROUGH the Gufa Dwar Gate into Cave!
        pv.target = [0.0, 3.2, -16.5];
        pv.endTarget = [0.0, 1.8, -2.5];
        pv.curveOffset = [0.0, 1.0, 0.0];
      }
      if (STUDIO.CAMERA_PRESETS.water_skim_flythrough) {
        var ws = STUDIO.CAMERA_PRESETS.water_skim_flythrough;
        ws.label = '🦅 Surya Cliff Abyss & Valley Skim';
        ws.fov = 46;
        ws.pos = [-22.0, -5.0, -42.0];
        ws.endPos = [22.0, 3.5, -38.0];
        ws.target = [0.0, -1.0, -28.0];
        ws.endTarget = [0.0, 4.0, -16.0];
        ws.curveOffset = [0.0, -2.5, -8.0];
      }
    }

    // Lighting & Mood Control
    var activeMood = 'pratah_surya';
    var activeBreeze = MOOD_CONFIGS.pratah_surya.breeze;

    function applyMood(moodName) {
      var mKey = normalizeMood(moodName);
      activeMood = mKey;
      var cfg = MOOD_CONFIGS[mKey];

      skyMat.map = texKit.tex.getSkyTexture(mKey);
      skyMat.needsUpdate = true;

      applyEnvForMood(mKey, cfg.envIntensity);

      if (engine.lights) {
        var L = engine.lights;
        if (L.key) {
          L.key.color.setHex(cfg.keyColor);
          L.key.intensity = cfg.keyIntensity;
          engine._keyBaseOffset = [cfg.keyOffset[0], cfg.keyOffset[1], cfg.keyOffset[2]];
          L.key.position.set(cfg.keyOffset[0], cfg.keyOffset[1], cfg.keyOffset[2]);
        }
        if (L.fill) {
          L.fill.color.setHex(cfg.fillColor);
          L.fill.intensity = cfg.fillIntensity;
          L.fill.position.set(cfg.fillPos[0], cfg.fillPos[1], cfg.fillPos[2]);
        }
        if (L.hemi) {
          L.hemi.color.setHex(cfg.hemiSky);
          L.hemi.groundColor.setHex(cfg.hemiGround);
          L.hemi.intensity = cfg.hemiIntensity;
        }
      }

      if (engine.scene.background && typeof engine.scene.background.setHex === 'function') {
        engine.scene.background.setHex(cfg.fogColor);
      } else {
        engine.scene.background = new THREE.Color(cfg.fogColor);
      }
      engine.scene.fog = new THREE.FogExp2(cfg.fogColor, cfg.fogDensity);

      if (engine.renderer) {
        engine.renderer.toneMappingExposure = cfg.exposure;
      }
      if (engine.bloomPass) {
        engine.bloomPass.strength = cfg.bloomStr;
        engine.bloomPass.threshold = cfg.bloomThr;
        engine.bloomPass.radius = cfg.bloomRad;
      }

      sunMat.uniforms.uCoreColor.value.setHex(cfg.sunCore);
      sunMat.uniforms.uDiscRim.value.setHex(cfg.sunRim);
      sunMat.uniforms.uHaloColor.value.setHex(cfg.sunHalo);
      sunMat.uniforms.uIntensity.value = cfg.sunInt;

      moteMat.color.setHex(cfg.moteColor);
      moteMat.opacity = cfg.moteOpacity;
      moteMat.size = cfg.moteSize;

      vinesMod.setMoodPalette(mKey);
      activeBreeze = cfg.breeze;

      if (engine.state) engine.state.lightingPreset = 'world_' + mKey;
      if (STUDIO.events && typeof STUDIO.events.emit === 'function') {
        STUDIO.events.emit('engine:lightingChanged', { preset: 'world_' + mKey });
      }
    }

    applyMood('pratah_surya');

    function update(t) {
      var timeSec = t || 0;
      propsMod.update(timeSec, activeBreeze);
      vinesMod.update(timeSec, activeBreeze);

      var pArr = moteGeo.attributes.position.array;
      for (var i = 0; i < moteCount; i++) {
        var mt = moteMeta[i];
        pArr[i * 3] = mt.bx + Math.sin(timeSec * mt.speed + mt.phase) * 0.55;
        pArr[i * 3 + 1] = mt.by + Math.cos(timeSec * (mt.speed * 1.2) + mt.phase) * 0.35;
        pArr[i * 3 + 2] = mt.bz + Math.sin(timeSec * (mt.speed * 0.85) + mt.phase * 1.4) * 0.55;
      }
      moteGeo.attributes.position.needsUpdate = true;
    }

    function dispose() {
      terrainMod.dispose();
      propsMod.dispose();
      vinesMod.dispose();
      texKit.dispose();

      for (var i = 0; i < localGeos.length; i++) {
        if (localGeos[i] && typeof localGeos[i].dispose === 'function') localGeos[i].dispose();
      }
      for (var j = 0; j < localMats.length; j++) {
        if (localMats[j] && typeof localMats[j].dispose === 'function') localMats[j].dispose();
      }
      Object.keys(envRTCache).forEach(function (k) {
        if (envRTCache[k] && typeof envRTCache[k].dispose === 'function') envRTCache[k].dispose();
      });
      envRTCache = {};

      if (engine && engine.scene) {
        engine.scene.environment = prevSceneEnv || null;
        engine.scene.environmentIntensity = prevSceneEnvInt !== undefined ? prevSceneEnvInt : 1.0;
        if (prevSceneBg) engine.scene.background = prevSceneBg;
        engine.scene.fog = null;
      }

      if (STUDIO.WORLD_LANDMARKS) {
        Object.keys(savedLandmarks).forEach(function (k) {
          STUDIO.WORLD_LANDMARKS[k] = savedLandmarks[k];
        });
      }
      if (STUDIO.CAMERA_PRESETS) {
        Object.keys(savedPresets).forEach(function (k) {
          STUDIO.CAMERA_PRESETS[k] = savedPresets[k];
        });
      }
    }

    return {
      id: 'world_gufa',
      group: root,
      anchors: terrainMod.anchors,
      update: update,
      setMood: applyMood,
      dispose: dispose
    };
  }

  /* --------------------------------------------------------------------------
   * 5. REGISTER WORLD #5 (defaultLighting: null!)
   * -------------------------------------------------------------------------- */
  function tryRegister() {
    if (_registered || !hasSubmodules()) return false;
    _registered = true;

    STUDIO.registerWorld('world_gufa', {
      id: 'world_gufa',
      label: 'Anjani Parvatiya Gufa (Sacred Dawn Cavern)',
      defaultLighting: null,
      build: buildWorld
    });

    if (STUDIO.log) {
      STUDIO.log('WORLD', 'Registered World #5: Anjani Parvatiya Gufa (v2.0 — 3X Cave & Cliff)', 'ok');
    }
    return true;
  }

  if (!tryRegister()) {
    if (STUDIO.events && typeof STUDIO.events.on === 'function') {
      STUDIO.events.on('module:registered', function () {
        tryRegister();
      });
    }
    ensureSubmodules(tryRegister);
  }
})(window);