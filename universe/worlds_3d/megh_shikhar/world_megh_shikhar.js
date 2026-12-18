/* ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO
 * WORLD #4: MEGH-SHIKHAR PARVAT — SHANT HIMALAYAN MONSOON-CLOUD PEAK
 * FILE 5 OF 5: world_megh_shikhar.js (v2.0 — Extreme IMAX Contrast & V-Gorge)
 * ----------------------------------------------------------------------------
 * Path: universe/worlds_3d/megh_shikhar/world_megh_shikhar.js
 * World ID: world_megh_shikhar
 *
 * ASSEMBLES ALL 7 CINEMA LAYERS FROM 5 MODULES:
 *   • world_04a_megh_textures.js   -> STUDIO._MeghTextures (v2.0)
 *   • world_04b_megh_terrain.js    -> STUDIO._MeghTerrain (v2.0)
 *   • world_04c_megh_shrine_props  -> STUDIO._MeghProps (v2.0)
 *   • world_04d_megh_clouds_flora  -> STUDIO._MeghCloudsFlora (v2.0)
 *   • world_megh_shikhar.js        -> Sky Dome, IBL, GLSL Sun & Gorge Rays,
 *                                     Calibrated Pollen/Prana & 3 Moods
 *
 * EXTREME ATMOSPHERIC UPGRADES OVER v1.1.1:
 *   • Rich Monsoon-Slate Shadow Depth: Lower fogDensity (0.0025) & stronger
 *     Key-to-Fill sun contrast eliminate washed-out chalky grey mountains!
 *   • Subtle Sunlit Pollen Glints (size:0.085, opacity:0.24) in calm mood ->
 *     ZERO distracting white snow-dots; scales into Prana streams in Gale!
 *   • Soft V-Gorge Diagonal Sunbeams + Safe 285m Sky Dome inside far=350!
 * ============================================================================ */
(function (global) {
  'use strict';

  var STUDIO = global.UNTOLD_STUDIO;
  if (!STUDIO) {
    throw new Error('[world_megh_shikhar] UNTOLD_STUDIO core not loaded!');
  }
  var M = STUDIO.MathKit;

  var SUBMODULE_PATHS = [
    'universe/worlds_3d/megh_shikhar/world_04a_megh_textures.js',
    'universe/worlds_3d/megh_shikhar/world_04b_megh_terrain.js',
    'universe/worlds_3d/megh_shikhar/world_04c_megh_shrine_props.js',
    'universe/worlds_3d/megh_shikhar/world_04d_megh_clouds_flora.js'
  ];

  var _subLoadPromise = null;
  var _registered = false;

  function hasSubmodules() {
    return !!(
      STUDIO._MeghTextures &&
      STUDIO._MeghTerrain &&
      STUDIO._MeghProps &&
      STUDIO._MeghCloudsFlora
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
      if (STUDIO.log) STUDIO.log('WORLD', 'Megh-Shikhar sub-load info: ' + err.message, 'warn');
    });

    return _subLoadPromise;
  }

  /* --------------------------------------------------------------------------
   * 2. ADRENO-SAFE GLSL HIGH-ALTITUDE SUN DISC & V-GORGE MOUNTAIN RAYS
   *    (STRICTLY ZERO pow(0.0, float) -> pure algebraic multiplications!)
   * -------------------------------------------------------------------------- */
  function createMountainSunMaterial(THREE) {
    return new THREE.ShaderMaterial({
      uniforms: {
        uCoreColor: { value: new THREE.Color(0xfff9ea) },
        uHaloColor: { value: new THREE.Color(0x9bd2ff) },
        uIntensity: { value: 0.90 }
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
        'uniform vec3 uHaloColor;',
        'uniform float uIntensity;',
        'varying vec2 vUv;',
        'void main() {',
        '  vec2 p = vUv * 2.0 - 1.0;',
        '  float d = length(p);',
        '  float inv = clamp(1.0 - d, 0.0, 1.0);',
        '  float inv2 = inv * inv;',
        '  float inv4 = inv2 * inv2;',
        '  float disc = smoothstep(0.22, 0.07, d);',
        '  float corona = inv4 * 0.56 + inv2 * 0.16;',
        '  vec3 col = mix(uHaloColor, uCoreColor, clamp(disc * 0.90 + inv4 * 0.35, 0.0, 1.0));',
        '  float alpha = clamp((disc * 0.90 + corona) * uIntensity, 0.0, 1.0) * smoothstep(1.0, 0.72, d);',
        '  gl_FragColor = clamp(vec4(col, alpha), 0.0, 1.38);',
        '}'
      ].join('\n'),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide
    });
  }

  function createMountainRayMaterial(THREE) {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uRayColor: { value: new THREE.Color(0xfff1d4) },
        uAlpha: { value: 0.048 }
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
        '  float vert = smoothstep(0.0, 0.28, vUv.y) * (1.0 - smoothstep(0.55, 1.0, vUv.y));',
        '  float shimmer = 0.86 + 0.14 * sin(uTime * 0.50 + vUv.x * 4.5);',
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
   * 3. 3 SCRIPT-SYNCED MOUNTAIN LIGHTING, CONTRAST & WIND MOODS
   * -------------------------------------------------------------------------- */
  var MOOD_CONFIGS = {
    shant_neel: {
      // Deep Moody Himalayan Monsoon Slate + Crisp Sunlit Ridge Contrast!
      keyColor: 0xffefd4,
      keyIntensity: 2.68,
      keyOffset: [-26, 30, 14],
      fillColor: 0x6eaee8,
      fillIntensity: 0.68,
      fillPos: [22, 14, -18],
      hemiSky: 0x84bcf0,
      hemiGround: 0x263426,
      hemiIntensity: 0.74,
      fogColor: 0x84b4de,
      fogDensity: 0.0025, // Crisp foreground & mid V-gorge contrast; soft aerial distant mist!
      envIntensity: 0.52,
      exposure: 0.96,
      bloomStr: 0.15,
      bloomThr: 0.91,
      bloomRad: 0.42,
      sunCore: 0xfff9ea,
      sunHalo: 0x90caf8,
      sunInt: 0.88,
      rayColor: 0xfff0d0,
      rayAlpha: 0.048,
      moteColor: 0xffe8ba,
      moteOpacity: 0.24, // Subtle sunlit golden dust, ZERO white snow speckles!
      moteSize: 0.085,
      baseWind: 0.28
    },
    vayudev_gale: {
      // Vayudev Arrival & Divine Boon — Sapphire-Emerald Prana Gale!
      keyColor: 0xffe8c6,
      keyIntensity: 2.75,
      keyOffset: [-26, 26, 10],
      fillColor: 0x5fe2ca,
      fillIntensity: 0.96,
      fillPos: [20, 12, -20],
      hemiSky: 0x76d6c8,
      hemiGround: 0x223630,
      hemiIntensity: 0.84,
      fogColor: 0x7cb8be,
      fogDensity: 0.0028,
      envIntensity: 0.64,
      exposure: 0.97,
      bloomStr: 0.19,
      bloomThr: 0.89,
      bloomRad: 0.46,
      sunCore: 0xfffcf0,
      sunHalo: 0x70e8d6,
      sunInt: 1.02,
      rayColor: 0xdafef4,
      rayAlpha: 0.082,
      moteColor: 0xa4ffec,
      moteOpacity: 0.68,
      moteSize: 0.145,
      baseWind: 0.95
    },
    shraap_eclipse: {
      // Stormy Monsoon Thunderhead Squall
      keyColor: 0xa8c2e2,
      keyIntensity: 1.72,
      keyOffset: [-22, 26, 16],
      fillColor: 0x3e5e8c,
      fillIntensity: 0.64,
      fillPos: [18, 10, -18],
      hemiSky: 0x43587a,
      hemiGround: 0x161c26,
      hemiIntensity: 0.62,
      fogColor: 0x34435a,
      fogDensity: 0.0042,
      envIntensity: 0.40,
      exposure: 0.94,
      bloomStr: 0.17,
      bloomThr: 0.90,
      bloomRad: 0.44,
      sunCore: 0xd2e2fa,
      sunHalo: 0x5678b0,
      sunInt: 0.58,
      rayColor: 0x96b6e0,
      rayAlpha: 0.045,
      moteColor: 0xb6ccf0,
      moteOpacity: 0.36,
      moteSize: 0.10,
      baseWind: 0.82
    }
  };

  function normalizeMood(name) {
    if (name === 'shraap_eclipse' || name === 'storm_eclipse') return 'shraap_eclipse';
    if (name === 'vayudev_gale' || name === 'vayu_gale' || name === 'gale') return 'vayudev_gale';
    return 'shant_neel';
  }

  /* --------------------------------------------------------------------------
   * 4. WORLD BUILDER
   * -------------------------------------------------------------------------- */
  function buildWorld(THREE, engine) {
    var root = new THREE.Group();
    root.name = 'WORLD_MEGH_SHIKHAR_ROOT';

    var localGeos = [];
    var localMats = [];
    var envRTCache = {};
    var prevSceneEnv = engine.scene.environment;
    var prevSceneEnvInt = engine.scene.environmentIntensity;
    var prevSceneBg = engine.scene.background ? engine.scene.background.clone() : null;

    // 1. Build Textures, Terrain, Sacred Summit Shrine & Clouds/Water/Flora
    var texKit = STUDIO._MeghTextures.createKit(THREE);
    var terrainMod = STUDIO._MeghTerrain.build(THREE, texKit);
    var propsMod = STUDIO._MeghProps.build(THREE, texKit, terrainMod.anchors);
    var floraMod = STUDIO._MeghCloudsFlora.build(THREE, texKit, terrainMod.anchors);

    root.add(terrainMod.group);
    root.add(propsMod.group);
    root.add(floraMod.group);

    // 2. Boundless 2048x1024 Micro-Dithered Sky Dome (r=285 wraps outer peaks inside far=350!)
    var skyGeo = new THREE.SphereGeometry(285, 48, 28);
    localGeos.push(skyGeo);
    var skyMat = new THREE.MeshBasicMaterial({
      map: texKit.tex.getSkyTexture('shant_neel'),
      side: THREE.BackSide,
      fog: false,
      depthWrite: false
    });
    localMats.push(skyMat);
    var skyMesh = new THREE.Mesh(skyGeo, skyMat);
    skyMesh.rotation.y = 0.25;
    skyMesh.renderOrder = -2;
    root.add(skyMesh);

    // 3. PMREM Equirectangular IBL Environment Reflections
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

    // 4. High-Altitude Sun Orb & Soft Atmospheric Corona (renderOrder=0!)
    var sunGeo = new THREE.PlaneGeometry(58, 58);
    localGeos.push(sunGeo);
    var sunMat = createMountainSunMaterial(THREE);
    localMats.push(sunMat);
    var sunMesh = new THREE.Mesh(sunGeo, sunMat);
    sunMesh.position.set(-78, 64, -118);
    sunMesh.lookAt(0, 2, 0);
    sunMesh.renderOrder = 0;
    root.add(sunMesh);

    // 5. Soft Diagonal Mountain Rays Slanting Into Open V-Gorge (renderOrder=1!)
    var rayGeo = new THREE.PlaneGeometry(18, 68);
    localGeos.push(rayGeo);
    var rayMat = createMountainRayMaterial(THREE);
    localMats.push(rayMat);

    var raySpecs = [
      { x: -24, y: 14, z: -36, rz: -0.34, ry: 0.28, s: 1.05 },
      { x: -4,  y: 15, z: -44, rz: -0.36, ry: 0.08, s: 1.15 },
      { x: 16,  y: 14, z: -40, rz: -0.35, ry: -0.16, s: 1.02 }
    ];
    raySpecs.forEach(function (rs) {
      var rMesh = new THREE.Mesh(rayGeo, rayMat);
      rMesh.position.set(rs.x, rs.y, rs.z);
      rMesh.rotation.order = 'YXZ';
      rMesh.rotation.y = rs.ry;
      rMesh.rotation.z = rs.rz;
      rMesh.scale.setScalar(rs.s);
      rMesh.renderOrder = 1;
      root.add(rMesh);
    });

    // 6. Subtle Sunlit Golden Pollen & Prana Wind Motes (ZERO White Snow Dots!)
    var moteCount = 180;
    var motePos = new Float32Array(moteCount * 3);
    var moteMeta = [];
    var prng = M.mulberry32(4099);

    for (var i = 0; i < moteCount; i++) {
      var ang = prng() * Math.PI * 2;
      var rad = 3.8 + Math.sqrt(prng()) * 20.0;
      var bx = Math.cos(ang) * rad;
      var by = 0.35 + prng() * 7.5;
      var bz = Math.sin(ang) * rad;

      motePos[i * 3] = bx;
      motePos[i * 3 + 1] = by;
      motePos[i * 3 + 2] = bz;
      moteMeta.push({
        bx: bx,
        by: by,
        bz: bz,
        speed: 0.45 + prng() * 0.95,
        phase: prng() * Math.PI * 2
      });
    }

    var moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
    localGeos.push(moteGeo);

    var moteMat = new THREE.PointsMaterial({
      map: texKit.tex.gaussianSpriteTex,
      color: 0xffe8ba,
      size: 0.085,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    localMats.push(moteMat);

    var motePoints = new THREE.Points(moteGeo, moteMat);
    motePoints.renderOrder = 1;
    root.add(motePoints);

    // 7. Camera Rig v6.5 Landmarks & Flythrough Presets Sync (Exact Schema!)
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
        label: '🛕 Vayu-Vedi Shrine',
        target: [-3.2, 1.55, -6.6],
        zoomPercent: 54,
        yaw: 0.28,
        pitch: 0.12
      };
      STUDIO.WORLD_LANDMARKS.water_level = {
        label: '🌊 Valley & Cloud Sea',
        target: [4.0, -19.0, -56.0],
        zoomPercent: 22,
        yaw: 0.0,
        pitch: 0.18
      };
      STUDIO.WORLD_LANDMARKS.full_world = {
        label: '🏔️ Megh-Shikhar 360°',
        target: [0.0, 0.2, -10.0],
        zoomPercent: 18,
        yaw: 0.18,
        pitch: 0.30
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
        pv.label = '🛕 Vayu-Vedi & V-Gorge Glide';
        pv.fov = 44;
        pv.pos = [8.5, 4.2, 9.2];
        pv.endPos = [-3.2, 4.8, 3.8];
        pv.target = [-2.4, 1.6, -7.0];
        pv.endTarget = [-6.4, 1.8, -7.2];
        pv.curveOffset = [0.0, 2.2, 3.5];
      }
      if (STUDIO.CAMERA_PRESETS.water_skim_flythrough) {
        var ws = STUDIO.CAMERA_PRESETS.water_skim_flythrough;
        ws.label = '☁️ Monsoon Cloud-Sea & Valley Skim';
        ws.fov = 46;
        ws.pos = [-28.0, -10.5, -34.0];
        ws.endPos = [28.0, -9.0, -30.0];
        ws.target = [6.0, -22.0, -56.0];
        ws.endTarget = [-6.0, -19.0, -58.0];
        ws.curveOffset = [0.0, -3.5, 10.0];
      }
    }

    // 8. Lighting & Wind State Management
    var activeMood = 'shant_neel';
    var manualWind = null;
    var activeWind = MOOD_CONFIGS.shant_neel.baseWind;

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
      sunMat.uniforms.uHaloColor.value.setHex(cfg.sunHalo);
      sunMat.uniforms.uIntensity.value = cfg.sunInt;

      rayMat.uniforms.uRayColor.value.setHex(cfg.rayColor);
      rayMat.uniforms.uAlpha.value = cfg.rayAlpha;

      moteMat.color.setHex(cfg.moteColor);
      moteMat.opacity = cfg.moteOpacity;
      moteMat.size = cfg.moteSize;

      floraMod.setMoodPalette(mKey);
      if (manualWind === null) {
        activeWind = cfg.baseWind;
      }

      if (engine.state) engine.state.lightingPreset = 'world_' + mKey;
      if (STUDIO.events && typeof STUDIO.events.emit === 'function') {
        STUDIO.events.emit('engine:lightingChanged', { preset: 'world_' + mKey });
      }
    }

    function setWindIntensity(val) {
      if (val === null || val === undefined) {
        manualWind = null;
        return;
      }
      manualWind = Math.max(0.0, Math.min(1.5, Number(val) || 0));
      activeWind = manualWind;
    }

    // Apply initial Part 4 Serene Monsoon-Cloud Peak lighting right away!
    applyMood('shant_neel');

    function update(t) {
      var timeSec = t || 0;

      var targetWind = MOOD_CONFIGS[activeMood].baseWind;
      if (manualWind !== null) {
        targetWind = manualWind;
      } else if (engine.actors) {
        var firstActor = Array.isArray(engine.actors)
          ? engine.actors[0]
          : (typeof engine.actors.values === 'function' ? engine.actors.values().next().value : null);
        if (firstActor && firstActor.state) {
          var labWind = Number(firstActor.state.windStrength);
          if (isFinite(labWind)) {
            var labScaled = Math.max(0.0, Math.min(1.4, (labWind - 0.12) * 0.92));
            targetWind = Math.max(targetWind * 0.72, labScaled);
          }
        }
      }
      activeWind += (targetWind - activeWind) * 0.12;

      propsMod.update(timeSec, activeWind);
      floraMod.update(timeSec, activeWind);
      rayMat.uniforms.uTime.value = timeSec;

      var pArr = moteGeo.attributes.position.array;
      var windMove = 0.65 + activeWind * 3.8;
      for (var i = 0; i < moteCount; i++) {
        var mt = moteMeta[i];
        var travelX = ((mt.bx + timeSec * mt.speed * windMove + 24.0) % 48.0) - 24.0;
        var swirlY = Math.sin(timeSec * (1.1 + activeWind * 1.6) + mt.phase) * (0.45 + activeWind * 0.55);
        var swirlZ = Math.cos(timeSec * (0.85 + activeWind * 1.2) + mt.phase) * (0.55 + activeWind * 0.85);
        pArr[i * 3] = travelX;
        pArr[i * 3 + 1] = mt.by + swirlY;
        pArr[i * 3 + 2] = mt.bz + swirlZ;
      }
      moteGeo.attributes.position.needsUpdate = true;
    }

    function dispose() {
      terrainMod.dispose();
      propsMod.dispose();
      floraMod.dispose();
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
      id: 'world_megh_shikhar',
      group: root,
      anchors: terrainMod.anchors,
      update: update,
      setMood: applyMood,
      setWindIntensity: setWindIntensity,
      setWind: setWindIntensity,
      dispose: dispose
    };
  }

  /* --------------------------------------------------------------------------
   * 5. REGISTER WORLD #4 (defaultLighting: null!)
   * -------------------------------------------------------------------------- */
  function tryRegister() {
    if (_registered || !hasSubmodules()) return false;
    _registered = true;

    STUDIO.registerWorld('world_megh_shikhar', {
      id: 'world_megh_shikhar',
      label: 'Megh-Shikhar Parvat (Monsoon Cloud Peak)',
      defaultLighting: null,
      build: buildWorld
    });

    if (STUDIO.log) {
      STUDIO.log('WORLD', 'Registered World #4: Megh-Shikhar Parvat (v2.0 — Extreme IMAX Overhaul)', 'ok');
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