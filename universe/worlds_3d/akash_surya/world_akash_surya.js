/* ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO
 * WORLD #6: ANTARIKSHA SURYA-CHHALANG — REALISTIC SKY, CLOUDS & EARTH
 * FILE 5 OF 5: world_akash_surya.js (v5.2 — Master Real-Life Sky Director)
 * ----------------------------------------------------------------------------
 * Path: universe/worlds_3d/akash_surya/world_akash_surya.js
 * World Registry ID: 'akash_surya'
 *
 * v5.2 REAL-LIFE FINISH:
 *   • Cool Cobalt-Twilight fog (0x1e2238, 0.00085) + crisp exposure (1.02)
 *   • Syncs real-life continuous Storm Overcast, Valley Clouds & Curving Earth
 *   • ZERO comic swoosh trails, ZERO sponge blobs, ZERO stage!
 * ============================================================================ */
(function (global) {
  'use strict';

  var STUDIO = global.UNTOLD_STUDIO;
  if (!STUDIO) {
    throw new Error('[world_akash_surya] UNTOLD_STUDIO core not loaded!');
  }

  /* --------------------------------------------------------------------------
   * 1. DUAL-LOADER SUBMODULE DEPENDENCIES (ACODE HTTP + MT MANAGER SAFE)
   * -------------------------------------------------------------------------- */
  var SUBMODULE_DEPS = [
    {
      id: 'world_06a_akash_textures',
      check: function () { return !!STUDIO._AkashTextures; },
      path: './universe/worlds_3d/akash_surya/world_06a_akash_textures.js'
    },
    {
      id: 'world_06b_akash_surya_orb',
      check: function () { return !!STUDIO._AkashSuryaOrb; },
      path: './universe/worlds_3d/akash_surya/world_06b_akash_surya_orb.js'
    },
    {
      id: 'world_06c_akash_clouds_earth',
      check: function () { return !!STUDIO._AkashCloudsEarth; },
      path: './universe/worlds_3d/akash_surya/world_06c_akash_clouds_earth.js'
    },
    {
      id: 'world_06d_akash_celestial_vfx',
      check: function () { return !!STUDIO._AkashCelestialVfx; },
      path: './universe/worlds_3d/akash_surya/world_06d_akash_celestial_vfx.js'
    }
  ];

  function allSubmodulesReady() {
    for (var i = 0; i < SUBMODULE_DEPS.length; i++) {
      if (!SUBMODULE_DEPS[i].check()) return false;
    }
    return true;
  }

  function loadScriptSequential(url) {
    return new Promise(function (resolve, reject) {
      var s = global.document.createElement('script');
      s.src = url;
      s.async = false;
      s.onload = function () { resolve(url); };
      s.onerror = function () { reject(new Error('Failed to load ' + url)); };
      global.document.head.appendChild(s);
    });
  }

  var _subLoadPromise = null;
  function ensureSubmodules() {
    if (allSubmodulesReady()) return Promise.resolve();
    if (_subLoadPromise) return _subLoadPromise;
    var chain = Promise.resolve();
    SUBMODULE_DEPS.forEach(function (dep) {
      chain = chain.then(function () {
        if (dep.check()) return Promise.resolve();
        return loadScriptSequential(dep.path);
      });
    });
    _subLoadPromise = chain;
    return _subLoadPromise;
  }

  /* --------------------------------------------------------------------------
   * 2. REALISTIC SKY & STORM LIGHTING MOODS + CAMERA RIG v6.5 PRESETS
   * -------------------------------------------------------------------------- */
  var LIGHT_MOODS = {
    pratah_surya: {
      label: 'Pratah-Surya (Real Dawn & Storm)',
      fogHex: 0x1e2238,
      fogDensity: 0.00085,
      keyCol: 0xffa654,
      keyInt: 2.95,
      keyOffset: [22, 22, -24],
      fillCol: 0x8ea6e0,
      fillInt: 1.18,
      hemiSky: 0xdca482,
      hemiGnd: 0x1a2238,
      hemiInt: 1.02,
      exposure: 1.02,
      bloomStrength: 0.30,
      bloomThreshold: 0.86,
      bloomRadius: 0.45,
      iblIntensity: 0.46
    },
    swarna_tejas: {
      label: 'Swarna-Tejas (Radiant Ascent)',
      fogHex: 0x383444,
      fogDensity: 0.00080,
      keyCol: 0xffd284,
      keyInt: 3.15,
      keyOffset: [24, 24, -20],
      fillCol: 0xb2c4ea,
      fillInt: 1.24,
      hemiSky: 0xf4cfa0,
      hemiGnd: 0x2c2e48,
      hemiInt: 1.10,
      exposure: 1.04,
      bloomStrength: 0.32,
      bloomThreshold: 0.86,
      bloomRadius: 0.46,
      iblIntensity: 0.52
    },
    shraap_eclipse: {
      label: 'Rahu Grahan & Indra Storm',
      fogHex: 0x0e1022,
      fogDensity: 0.00130,
      keyCol: 0xe66248,
      keyInt: 1.85,
      keyOffset: [18, 20, -24],
      fillCol: 0x6272c4,
      fillInt: 1.05,
      hemiSky: 0x524076,
      hemiGnd: 0x0a0c1a,
      hemiInt: 0.86,
      exposure: 0.98,
      bloomStrength: 0.38,
      bloomThreshold: 0.82,
      bloomRadius: 0.50,
      iblIntensity: 0.38
    }
  };

  function normalizeMood(name) {
    if (name === 'shraap_eclipse' || name === 'storm_eclipse' || name === 'rahu_grahan') return 'shraap_eclipse';
    if (name === 'swarna_tejas' || name === 'golden_blaze' || name === 'morning_dawn') return 'swarna_tejas';
    return 'pratah_surya';
  }

  var CUSTOM_LANDMARKS = {
    rear_palace: {
      label: '☀️ Cosmic Sun & Storm Sky',
      target: [4, 4.0, -14],
      zoomPercent: 52,
      yaw: 0.0,
      pitch: 0.04
    },
    water_level: {
      label: '🌍 Curving Earth & Himalayas',
      target: [4, -30, -52],
      zoomPercent: 34,
      yaw: 0.08,
      pitch: 0.56
    },
    full_world: {
      label: '🌌 Antariksha Expanse 360°',
      target: [4, 4, -30],
      zoomPercent: 20,
      yaw: 0.18,
      pitch: 0.10
    }
  };

  var CUSTOM_CAMERA_PRESETS = {
    palace_vista_glide: {
      label: '🚀 Surya Chhalang Flight Glide',
      fov: 46,
      pos: [-10, -1.5, 13.0],
      endPos: [14, 14.0, -86.0],
      target: [0, 0.8, 0],
      endTarget: [26, 20.0, -155.0],
      curveOffset: [-4.0, 2.5, 0]
    },
    water_skim_flythrough: {
      label: '⚡ Indra Storm & Valley Plunge',
      fov: 48,
      pos: [-30, 16.0, -24.0],
      endPos: [18, -20.0, -64.0],
      target: [-54, 32.0, -112.0],
      endTarget: [12, -40.0, -64.0],
      curveOffset: [12.0, 8.0, -10.0]
    },
    world_grand_tour: {
      label: '✨ Cosmic Sky 360° Grand Tour',
      fov: 46,
      pos: [-44, 16.0, 30.0],
      endPos: [52, 18.0, 18.0],
      target: [0, 2.0, -16.0],
      endTarget: [18, 14.0, -118.0],
      curveOffset: [14.0, 10.0, 22.0]
    }
  };

  /* --------------------------------------------------------------------------
   * 3. SYNCHRONOUS ENGINE_3D WORLD FACTORY: create(THREE, engine)
   * -------------------------------------------------------------------------- */
  function createWorld(THREE, engine) {
    var activeEngine = engine || STUDIO.engine || null;
    var activeScene = (activeEngine && activeEngine.scene) || null;

    var rootGroup = new THREE.Group();
    rootGroup.name = 'World_Akash_Surya';

    var texKit = null;
    var suryaSys = null;
    var cloudsArch = null;
    var vfxSys = null;

    var skyGeo = null;
    var skyMat = null;
    var skyMesh = null;
    var pmremGen = null;
    var iblCache = {};

    var prevSceneEnv = activeScene ? (activeScene.environment || null) : null;
    var prevSceneFog = activeScene ? (activeScene.fog || null) : null;
    var savedLandmarks = {};
    var savedPresets = {};
    var currentMood = 'pratah_surya';
    var disposed = false;

    function installCameraPresets() {
      if (STUDIO.WORLD_LANDMARKS) {
        Object.keys(CUSTOM_LANDMARKS).forEach(function (k) {
          if (STUDIO.WORLD_LANDMARKS[k] && !savedLandmarks[k]) {
            savedLandmarks[k] = Object.assign({}, STUDIO.WORLD_LANDMARKS[k]);
          }
          STUDIO.WORLD_LANDMARKS[k] = Object.assign({}, CUSTOM_LANDMARKS[k]);
        });
      }
      if (STUDIO.CAMERA_PRESETS) {
        Object.keys(CUSTOM_CAMERA_PRESETS).forEach(function (k) {
          if (STUDIO.CAMERA_PRESETS[k] && !savedPresets[k]) {
            savedPresets[k] = Object.assign({}, STUDIO.CAMERA_PRESETS[k]);
          }
          STUDIO.CAMERA_PRESETS[k] = Object.assign({}, CUSTOM_CAMERA_PRESETS[k]);
        });
      }
    }

    function restoreCameraPresets() {
      if (STUDIO.WORLD_LANDMARKS) {
        Object.keys(CUSTOM_LANDMARKS).forEach(function (k) {
          if (savedLandmarks[k]) {
            STUDIO.WORLD_LANDMARKS[k] = savedLandmarks[k];
          } else {
            delete STUDIO.WORLD_LANDMARKS[k];
          }
        });
      }
      if (STUDIO.CAMERA_PRESETS) {
        Object.keys(CUSTOM_CAMERA_PRESETS).forEach(function (k) {
          if (savedPresets[k]) {
            STUDIO.CAMERA_PRESETS[k] = savedPresets[k];
          } else {
            delete STUDIO.CAMERA_PRESETS[k];
          }
        });
      }
      savedLandmarks = {};
      savedPresets = {};
    }

    function getIBL(renderer, moodKey) {
      if (!renderer || !texKit) return null;
      if (iblCache[moodKey]) return iblCache[moodKey];
      try {
        if (!pmremGen) {
          pmremGen = new THREE.PMREMGenerator(renderer);
          pmremGen.compileEquirectangularShader();
        }
        var skyTex = texKit.tex.getSkyTexture(moodKey);
        skyTex.mapping = THREE.EquirectangularReflectionMapping;
        var rt = pmremGen.fromEquirectangular(skyTex);
        iblCache[moodKey] = rt;
        return rt;
      } catch (e) {
        return null;
      }
    }

    function applyMood(moodName, eng) {
      var targetEngine = eng || activeEngine || STUDIO.engine || null;
      if (targetEngine) {
        activeEngine = targetEngine;
        if (targetEngine.scene) activeScene = targetEngine.scene;
      }

      var mKey = normalizeMood(moodName);
      currentMood = mKey;
      var cfg = LIGHT_MOODS[mKey] || LIGHT_MOODS.pratah_surya;

      if (skyMat && texKit) {
        skyMat.map = texKit.tex.getSkyTexture(mKey);
        skyMat.needsUpdate = true;
      }

      if (suryaSys) suryaSys.setMood(mKey);
      if (cloudsArch) cloudsArch.setMood(mKey);
      if (vfxSys) vfxSys.setMood(mKey);

      if (activeScene) {
        activeScene.fog = new THREE.FogExp2(cfg.fogHex, cfg.fogDensity);
        if (targetEngine && targetEngine.renderer) {
          var rt = getIBL(targetEngine.renderer, mKey);
          if (rt && rt.texture) {
            activeScene.environment = rt.texture;
            if ('environmentIntensity' in activeScene) {
              activeScene.environmentIntensity = cfg.iblIntensity;
            }
          }
        }
      }

      if (targetEngine) {
        if (targetEngine.keyLight) {
          targetEngine.keyLight.color.setHex(cfg.keyCol);
          targetEngine.keyLight.intensity = cfg.keyInt;
          targetEngine.keyLight.position.set(cfg.keyOffset[0], cfg.keyOffset[1], cfg.keyOffset[2]);
        }
        targetEngine._keyBaseOffset = [cfg.keyOffset[0], cfg.keyOffset[1], cfg.keyOffset[2]];

        if (targetEngine.fillLight) {
          targetEngine.fillLight.color.setHex(cfg.fillCol);
          targetEngine.fillLight.intensity = cfg.fillInt;
        }
        if (targetEngine.hemiLight) {
          targetEngine.hemiLight.color.setHex(cfg.hemiSky);
          targetEngine.hemiLight.groundColor.setHex(cfg.hemiGnd);
          targetEngine.hemiLight.intensity = cfg.hemiInt;
        }
        if (targetEngine.renderer) {
          targetEngine.renderer.toneMappingExposure = cfg.exposure;
        }
        if (targetEngine.bloomPass) {
          targetEngine.bloomPass.strength = cfg.bloomStrength;
          targetEngine.bloomPass.threshold = cfg.bloomThreshold;
          targetEngine.bloomPass.radius = cfg.bloomRadius;
        }

        if (STUDIO.events && typeof STUDIO.events.emit === 'function') {
          STUDIO.events.emit('engine:lightingChanged', {
            preset: 'world_' + mKey,
            mood: mKey,
            exposure: cfg.exposure,
            bloomStrength: cfg.bloomStrength,
            bloomThreshold: cfg.bloomThreshold,
            bloomRadius: cfg.bloomRadius
          });
        }
      }
    }

    function buildIntoRootGroup() {
      if (disposed || texKit) return;
      if (!allSubmodulesReady()) return;

      texKit = STUDIO._AkashTextures.createKit(THREE);

      skyGeo = new THREE.SphereGeometry(285, 48, 32);
      skyMat = new THREE.MeshBasicMaterial({
        map: texKit.tex.getSkyTexture('pratah_surya'),
        side: THREE.BackSide,
        depthWrite: false,
        fog: false
      });
      skyMesh = new THREE.Mesh(skyGeo, skyMat);
      skyMesh.name = 'AkashSkyDome';
      skyMesh.rotation.y = Math.PI * 0.5;
      skyMesh.renderOrder = -1;
      rootGroup.add(skyMesh);

      suryaSys = STUDIO._AkashSuryaOrb.createSuryaSystem(THREE, texKit, {
        position: [26, 20, -155],
        radius: 27.0
      });
      rootGroup.add(suryaSys.group);

      cloudsArch = STUDIO._AkashCloudsEarth.createCloudsAndArchitecture(THREE, texKit);
      rootGroup.add(cloudsArch.group);

      vfxSys = STUDIO._AkashCelestialVfx.createCelestialVfx(THREE, texKit);
      rootGroup.add(vfxSys.group);

      applyMood(currentMood, activeEngine);
    }

    installCameraPresets();

    if (allSubmodulesReady()) {
      buildIntoRootGroup();
    } else if (global.location && String(global.location.protocol).indexOf('http') === 0) {
      ensureSubmodules().then(function () {
        if (!disposed) buildIntoRootGroup();
      });
    }

    function update(t, eng) {
      var targetEngine = eng || activeEngine || STUDIO.engine || null;
      var cam = (targetEngine && targetEngine.camera) || null;
      if (suryaSys) suryaSys.update(t, cam);
      if (vfxSys) vfxSys.update(t);
      if (cloudsArch) {
        if (vfxSys && typeof vfxSys.getStormFlash === 'function' && typeof cloudsArch.setStormFlash === 'function') {
          cloudsArch.setStormFlash(vfxSys.getStormFlash());
        }
        cloudsArch.update(t);
      }
    }

    function setMood(moodName, eng) {
      applyMood(moodName, eng);
    }

    function dispose() {
      disposed = true;
      restoreCameraPresets();

      if (activeScene) {
        activeScene.environment = prevSceneEnv;
        activeScene.fog = prevSceneFog;
      }
      if (rootGroup.parent) {
        rootGroup.parent.remove(rootGroup);
      }

      if (vfxSys) { vfxSys.dispose(); vfxSys = null; }
      if (cloudsArch) { cloudsArch.dispose(); cloudsArch = null; }
      if (suryaSys) { suryaSys.dispose(); suryaSys = null; }
      if (texKit) { texKit.dispose(); texKit = null; }

      if (skyGeo) { skyGeo.dispose(); skyGeo = null; }
      if (skyMat) { skyMat.dispose(); skyMat = null; }
      skyMesh = null;

      Object.keys(iblCache).forEach(function (k) {
        if (iblCache[k] && typeof iblCache[k].dispose === 'function') iblCache[k].dispose();
      });
      iblCache = {};
      if (pmremGen) { pmremGen.dispose(); pmremGen = null; }

      activeEngine = null;
      activeScene = null;
    }

    return {
      id: 'akash_surya',
      group: rootGroup,
      update: update,
      setMood: setMood,
      getMood: function () { return currentMood; },
      dispose: dispose
    };
  }

  /* --------------------------------------------------------------------------
   * 4. WORLD REGISTRATION
   * -------------------------------------------------------------------------- */
  var registered = false;

  function registerWorldNow() {
    if (registered) return;
    if (!allSubmodulesReady()) return;
    registered = true;
    STUDIO.registerWorld('akash_surya', {
      label: 'Akash & Pratah-Surya (Surya-Lok)',
      defaultLighting: null,
      create: createWorld
    });
  }

  if (allSubmodulesReady()) {
    registerWorldNow();
  } else {
    if (STUDIO.events && typeof STUDIO.events.on === 'function') {
      STUDIO.events.on('module:registered', function () {
        if (!registered && allSubmodulesReady()) {
          registerWorldNow();
        }
      });
    }
    if (global.location && String(global.location.protocol).indexOf('http') === 0) {
      ensureSubmodules().then(function () {
        registerWorldNow();
      }).catch(function (err) {
        if (STUDIO.log) STUDIO.log('WARN', '[akash_surya] Submodule fetch warning: ' + (err && err.message));
      });
    }
  }
})(window);