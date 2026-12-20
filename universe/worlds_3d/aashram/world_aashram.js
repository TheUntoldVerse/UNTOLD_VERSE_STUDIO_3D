/* ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO
 * WORLD #8: VEDIC RISHI TAPOVAN AASHRAM
 * FILE 5 OF 5: world_aashram.js (v2.0 — Synchronous Dual-Loader World Coordinator)
 * ----------------------------------------------------------------------------
 * Path: universe/worlds_3d/aashram/world_aashram.js
 * World ID: 'world_aashram'
 *
 * COORDINATES ALL 4 v2.0 SUBMODULES SYNCHRONOUSLY:
 *   • world_08a_aashram_textures.js   (STUDIO._AashramTextures v2.0)
 *   • world_08b_aashram_terrain.js    (STUDIO._AashramTerrain v2.0)
 *   • world_08c_aashram_huts_shrine.js(STUDIO._AashramHuts v2.0)
 *   • world_08d_aashram_river_life.js (STUDIO._AashramRiverLife v2.0)
 *
 * v2.0 REAL-LIFE CINEMA LIGHTING & VISTA OVERHAUL:
 *   • Crisp Himalayan Dawn Atmospheric Haze (fogDensity: 0.0017) keeping the
 *     190m distant sun-kissed Himalayan peaks razor-clear above the huts!
 *   • Updated Landmarks & Flythroughs matched to v2.0 Courtyard, Inward
 *     Havan-Kund Chowkis, Narrow Angled Ghat, Clean Shilalekh & Gaushala!
 * ============================================================================ */
(function (global) {
  'use strict';

  var STUDIO = global.UNTOLD_STUDIO;
  if (!STUDIO) {
    throw new Error('[world_aashram] UNTOLD_STUDIO core not loaded!');
  }

  var WORLD_ID = 'world_aashram';
  var WORLD_LABEL = 'Tapovan Aashram (Vedic Hermitage)';

  var SUBMODULE_SCRIPTS = [
    './universe/worlds_3d/aashram/world_08a_aashram_textures.js',
    './universe/worlds_3d/aashram/world_08b_aashram_terrain.js',
    './universe/worlds_3d/aashram/world_08c_aashram_huts_shrine.js',
    './universe/worlds_3d/aashram/world_08d_aashram_river_life.js'
  ];

  function wrapCentered(val, span) {
    var m = ((val % span) + span) % span;
    return m - span * 0.5;
  }

  /* --------------------------------------------------------------------------
   * 1. STORY MOOD LIGHTING PRESETS
   * -------------------------------------------------------------------------- */
  var MOODS = {
    pratah_yajna: {
      label: 'Pratah Yajna (Golden Himalayan Dawn)',
      keyColor: 0xffd58e,
      keyIntensity: 2.65,
      keyOffset: [-24, 34, -44],
      hemiSky: 0x9ac6ea,
      hemiGround: 0x2e4a22,
      hemiIntensity: 0.86,
      fillColor: 0x709670,
      fillIntensity: 0.64,
      rimColor: 0xffe4ad,
      rimIntensity: 0.60,
      fogHex: 0xbad0cf,
      fogDensity: 0.0017,
      envIntensity: 0.60,
      particleColor: 0xffe696,
      particleSize: 0.20,
      particleOpacity: 0.72
    },
    madhyahna_tapovan: {
      label: 'Madhyahna Tapovan (Sunlit Midday)',
      keyColor: 0xfff7e2,
      keyIntensity: 2.75,
      keyOffset: [-14, 46, -26],
      hemiSky: 0x86d2f2,
      hemiGround: 0x2c4e24,
      hemiIntensity: 0.94,
      fillColor: 0x6ea07c,
      fillIntensity: 0.66,
      rimColor: 0xe2f6da,
      rimIntensity: 0.48,
      fogHex: 0x9ccad8,
      fogDensity: 0.0015,
      envIntensity: 0.66,
      particleColor: 0xf8fad2,
      particleSize: 0.17,
      particleOpacity: 0.55
    },
    sandhya_aarti: {
      label: 'Sandhya Aarti (Sacred Twilight Deepas)',
      keyColor: 0x869ed8,
      keyIntensity: 0.98,
      keyOffset: [-22, 28, -42],
      hemiSky: 0x3c4a78,
      hemiGround: 0x1a2218,
      hemiIntensity: 0.54,
      fillColor: 0x484664,
      fillIntensity: 0.46,
      rimColor: 0xffa85e,
      rimIntensity: 0.64,
      fogHex: 0x262e48,
      fogDensity: 0.0044,
      envIntensity: 0.38,
      particleColor: 0xffb84a,
      particleSize: 0.32,
      particleOpacity: 0.92
    }
  };

  /* --------------------------------------------------------------------------
   * 2. SYNCHRONOUS WORLD FACTORY (Engine3D Contract)
   * -------------------------------------------------------------------------- */
  function createWorld(THREE, engine) {
    var rootGroup = new THREE.Group();
    rootGroup.name = 'World_Aashram_Root';

    var texKit = STUDIO._AashramTextures.createKit(THREE);
    var terrainMod = STUDIO._AashramTerrain.build(THREE, texKit);
    var hutsMod = STUDIO._AashramHuts.build(THREE, texKit, terrainMod.anchors);
    var riverLifeMod = STUDIO._AashramRiverLife.build(THREE, texKit, terrainMod.anchors);

    rootGroup.add(terrainMod.group);
    rootGroup.add(hutsMod.group);
    rootGroup.add(riverLifeMod.group);

    /* --- A. 285m MICRO-DITHERED SKY SPHERE + PMREM IBL --- */
    var skyGeo = new THREE.SphereGeometry(285, 48, 32);
    var skyMat = new THREE.MeshBasicMaterial({
      map: texKit.tex.getSkyTexture('pratah_yajna'),
      side: THREE.BackSide,
      depthWrite: false,
      fog: false
    });
    var skyMesh = new THREE.Mesh(skyGeo, skyMat);
    skyMesh.rotation.y = 2.447;
    rootGroup.add(skyMesh);

    var pmremGen = engine && engine.renderer ? new THREE.PMREMGenerator(engine.renderer) : null;
    if (pmremGen && pmremGen.compileEquirectangularShader) {
      pmremGen.compileEquirectangularShader();
    }
    var pmremCache = {};

    function getEnvForMood(moodKey) {
      if (!pmremGen) return null;
      if (!pmremCache[moodKey]) {
        var skyTex = texKit.tex.getSkyTexture(moodKey);
        pmremCache[moodKey] = pmremGen.fromEquirectangular(skyTex);
      }
      return pmremCache[moodKey].texture;
    }

    /* --- B. 260 BREEZE-CARRIED POLLEN / YAJNA SPARK / TWILIGHT FIREFLY MOTES --- */
    var pCount = 260;
    var prng = STUDIO.MathKit.mulberry32(9801);
    var pPos = new Float32Array(pCount * 3);
    var pBaseX = new Float32Array(pCount);
    var pBaseY = new Float32Array(pCount);
    var pBaseZ = new Float32Array(pCount);
    var pPhase = new Float32Array(pCount);
    var pSpeed = new Float32Array(pCount);

    for (var i = 0; i < pCount; i++) {
      var bx = (prng() - 0.5) * 30.0;
      var bz = (prng() - 0.5) * 26.0;
      var by = 0.55 + prng() * 5.2;

      pBaseX[i] = pPos[i * 3] = bx;
      pBaseY[i] = pPos[i * 3 + 1] = by;
      pBaseZ[i] = pPos[i * 3 + 2] = bz;
      pPhase[i] = prng() * Math.PI * 2;
      pSpeed[i] = 0.36 + prng() * 0.56;
    }

    var pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    var pMat = new THREE.PointsMaterial({
      color: 0xffe696,
      map: texKit.tex.gaussianSpriteTex,
      size: 0.20,
      transparent: true,
      opacity: 0.72,
      alphaTest: 0.01,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    var particles = new THREE.Points(pGeo, pMat);
    particles.renderOrder = 1;
    rootGroup.add(particles);

    /* --- C. SAVE PREVIOUS ENGINE STATE & INSTALL CUSTOM LANDMARKS / PRESETS --- */
    var prevFog = engine && engine.scene ? engine.scene.fog : null;
    var prevEnv = engine && engine.scene ? engine.scene.environment : null;
    var prevEnvInt = engine && engine.scene && engine.scene.environmentIntensity !== undefined
      ? engine.scene.environmentIntensity
      : 1.0;

    var prevLandmarks = STUDIO.WORLD_LANDMARKS ? Object.assign({}, STUDIO.WORLD_LANDMARKS) : null;
    var prevPresets = STUDIO.CAMERA_PRESETS ? Object.assign({}, STUDIO.CAMERA_PRESETS) : null;

    if (STUDIO.WORLD_LANDMARKS) {
      STUDIO.WORLD_LANDMARKS.aashram_courtyard_hero = {
        label: 'Tapovan Courtyard & Himalayan Vista (Hero)',
        target: [0.0, 1.45, -1.8],
        zoomPercent: 54,
        yaw: -0.05,
        pitch: 0.07
      };
      STUDIO.WORLD_LANDMARKS.aashram_havan_kund = {
        label: 'Sacred Havan-Kund & Inward Chowkis',
        target: [0.0, 0.9, -5.4],
        zoomPercent: 72,
        yaw: 0.38,
        pitch: 0.16
      };
      STUDIO.WORLD_LANDMARKS.aashram_banyan_chabutra = {
        label: 'Rustic Banyan Chabutra & Granth Scrolls',
        target: [-7.4, 1.2, 1.2],
        zoomPercent: 64,
        yaw: 0.56,
        pitch: 0.12
      };
      STUDIO.WORLD_LANDMARKS.aashram_ghat_lotus = {
        label: 'Granite Ghat Steps & Lotus Pond',
        target: [8.8, 0.3, 6.2],
        zoomPercent: 62,
        yaw: -0.58,
        pitch: 0.16
      };
      STUDIO.WORLD_LANDMARKS.aashram_wildlife_gaushala = {
        label: 'Gau-Mata Cows, Chital & Peacocks',
        target: [12.4, 0.9, -2.6],
        zoomPercent: 64,
        yaw: -0.72,
        pitch: 0.12
      };
      STUDIO.WORLD_LANDMARKS.aashram_shilalekh = {
        label: 'Untold Verse Courtyard Shilalekh',
        target: [4.1, 0.8, 1.3],
        zoomPercent: 78,
        yaw: -0.36,
        pitch: 0.10
      };
      STUDIO.WORLD_LANDMARKS.aashram_valley_panorama = {
        label: '360° Himalayan Tapovan Panorama',
        target: [0.0, 2.8, -6.0],
        zoomPercent: 18,
        yaw: 0.10,
        pitch: 0.22
      };
    }

    if (STUDIO.CAMERA_PRESETS) {
      STUDIO.CAMERA_PRESETS.aashram_dawn_reveal = {
        label: 'Dawn Tapovan & Himalaya Reveal',
        fov: 44,
        pos: [1.8, 2.6, 13.8],
        endPos: [-1.2, 1.9, 7.6],
        target: [0.4, 2.6, -16.0],
        endTarget: [0.0, 1.4, -2.2],
        curveOffset: [-1.8, 0.7, 0.0]
      };
      STUDIO.CAMERA_PRESETS.aashram_ghat_to_yajna = {
        label: 'Lotus Ghat Glide to Havan-Kund',
        fov: 46,
        pos: [10.6, 1.5, 10.6],
        endPos: [2.4, 2.0, 0.8],
        target: [7.2, 0.4, 4.8],
        endTarget: [0.0, 1.0, -5.4],
        curveOffset: [2.0, 0.8, -1.0]
      };
      STUDIO.CAMERA_PRESETS.aashram_banyan_glide = {
        label: 'Banyan Chabutra to Parna-Kuti Crane',
        fov: 46,
        pos: [-3.2, 1.4, 4.2],
        endPos: [-9.8, 6.2, 7.6],
        target: [-7.4, 1.1, 1.2],
        endTarget: [0.0, 2.6, -11.5],
        curveOffset: [-2.2, 1.6, 0.8]
      };
      STUDIO.CAMERA_PRESETS.aashram_valley_tour = {
        label: 'Himalayan Aashram Aerial Tour',
        fov: 50,
        pos: [-22.0, 19.0, 20.0],
        endPos: [22.0, 16.0, 14.0],
        target: [0.0, 1.8, -5.0],
        endTarget: [0.0, 2.2, -7.0],
        curveOffset: [0.0, 6.5, 18.0]
      };
    }

    /* --- D. MOOD SWITCHER & ENGINE LIGHT SYNC --- */
    var currentMood = 'pratah_yajna';

    function setMood(moodKey, targetEngine) {
      var key = MOODS[moodKey] ? moodKey : 'pratah_yajna';
      var m = MOODS[key];
      currentMood = key;

      var eng = targetEngine || engine;

      skyMat.map = texKit.tex.getSkyTexture(key);
      skyMat.needsUpdate = true;

      if (eng && eng.scene) {
        var envTex = getEnvForMood(key);
        if (envTex) {
          eng.scene.environment = envTex;
          if (eng.scene.environmentIntensity !== undefined) {
            eng.scene.environmentIntensity = m.envIntensity;
          }
        }
        eng.scene.fog = new THREE.FogExp2(m.fogHex, m.fogDensity);
      }

      if (eng && eng.lights) {
        if (eng.lights.key) {
          eng.lights.key.color.setHex(m.keyColor);
          eng.lights.key.intensity = m.keyIntensity;
          eng.lights.key.position.set(m.keyOffset[0], m.keyOffset[1], m.keyOffset[2]);
        }
        eng._keyBaseOffset = m.keyOffset.slice();

        if (eng.lights.hemi) {
          eng.lights.hemi.color.setHex(m.hemiSky);
          eng.lights.hemi.groundColor.setHex(m.hemiGround);
          eng.lights.hemi.intensity = m.hemiIntensity;
        }
        if (eng.lights.fill) {
          eng.lights.fill.color.setHex(m.fillColor);
          eng.lights.fill.intensity = m.fillIntensity;
        }
        if (eng.lights.rim) {
          eng.lights.rim.color.setHex(m.rimColor);
          eng.lights.rim.intensity = m.rimIntensity;
        }
      }

      pMat.color.setHex(m.particleColor);
      pMat.size = m.particleSize;
      pMat.opacity = m.particleOpacity;

      riverLifeMod.setMood(key);

      if (STUDIO.events && typeof STUDIO.events.emit === 'function') {
        STUDIO.events.emit(
          'engine:lightingChanged',
          (eng && typeof eng.getLightingState === 'function') ? eng.getLightingState() : { world: WORLD_ID, mood: key }
        );
      }
    }

    function getMood() {
      return currentMood;
    }

    function update(t) {
      var windStrength = 0.84 + 0.34 * Math.sin(t * 0.58) + 0.16 * Math.cos(t * 1.18);
      if (texKit.windUniforms) {
        texKit.windUniforms.uWindTime.value = t;
        texKit.windUniforms.uWindStrength.value = windStrength;
      }

      hutsMod.update(t, currentMood, windStrength);
      riverLifeMod.update(t, currentMood, windStrength);

      var posAttr = pGeo.attributes.position;
      var arr = posAttr.array;
      var isSandhya = currentMood === 'sandhya_aarti';
      var driftSpeed = isSandhya ? 0.28 : 0.52;

      for (var i = 0; i < pCount; i++) {
        var ph = pPhase[i];
        var sp = pSpeed[i];
        var i3 = i * 3;
        arr[i3] = wrapCentered(pBaseX[i] + t * sp * driftSpeed * 0.85, 30.0) + Math.sin(t * sp + ph) * 0.32;
        arr[i3 + 1] = pBaseY[i] + Math.sin(t * (sp * 0.78) + ph * 1.4) * (isSandhya ? 0.44 : 0.26);
        arr[i3 + 2] = wrapCentered(pBaseZ[i] + t * sp * driftSpeed * 0.52, 26.0) + Math.cos(t * sp + ph * 0.8) * 0.32;
      }
      posAttr.needsUpdate = true;

      if (isSandhya) {
        pMat.opacity = 0.74 + 0.18 * Math.sin(t * 4.0);
      }
    }

    function dispose() {
      if (engine && engine.scene) {
        engine.scene.fog = prevFog;
        engine.scene.environment = prevEnv;
        if (engine.scene.environmentIntensity !== undefined) {
          engine.scene.environmentIntensity = prevEnvInt;
        }
      }

      if (STUDIO.WORLD_LANDMARKS) {
        if (prevLandmarks) {
          Object.keys(STUDIO.WORLD_LANDMARKS).forEach(function (k) {
            if (!Object.prototype.hasOwnProperty.call(prevLandmarks, k)) {
              delete STUDIO.WORLD_LANDMARKS[k];
            }
          });
          Object.assign(STUDIO.WORLD_LANDMARKS, prevLandmarks);
        }
      }

      if (STUDIO.CAMERA_PRESETS) {
        if (prevPresets) {
          Object.keys(STUDIO.CAMERA_PRESETS).forEach(function (k) {
            if (!Object.prototype.hasOwnProperty.call(prevPresets, k)) {
              delete STUDIO.CAMERA_PRESETS[k];
            }
          });
          Object.assign(STUDIO.CAMERA_PRESETS, prevPresets);
        }
      }

      Object.keys(pmremCache).forEach(function (k) {
        if (pmremCache[k] && typeof pmremCache[k].dispose === 'function') {
          pmremCache[k].dispose();
        }
      });
      pmremCache = {};
      if (pmremGen && typeof pmremGen.dispose === 'function') {
        pmremGen.dispose();
      }

      skyGeo.dispose();
      skyMat.dispose();
      pGeo.dispose();
      pMat.dispose();

      riverLifeMod.dispose();
      hutsMod.dispose();
      terrainMod.dispose();
      texKit.dispose();
    }

    setMood('pratah_yajna', engine);

    return {
      id: WORLD_ID,
      group: rootGroup,
      moods: Object.keys(MOODS),
      update: update,
      setMood: setMood,
      getMood: getMood,
      dispose: dispose
    };
  }

  /* --------------------------------------------------------------------------
   * 3. DUAL-LOADER REGISTRATION (HTTP/HTTPS Sequential + MT Manager Events)
   * -------------------------------------------------------------------------- */
  function allSubmodulesReady() {
    return !!(
      STUDIO._AashramTextures &&
      STUDIO._AashramTerrain &&
      STUDIO._AashramHuts &&
      STUDIO._AashramRiverLife
    );
  }

  var registered = false;
  function registerNow() {
    if (registered || !allSubmodulesReady()) return;
    registered = true;
    STUDIO.registerWorld(WORLD_ID, {
      label: WORLD_LABEL,
      defaultLighting: null,
      create: createWorld
    });
  }

  function loadScriptSeq(urls, idx, onDone) {
    if (idx >= urls.length) {
      if (onDone) onDone();
      return;
    }
    var doc = global.document;
    if (!doc) return;
    var s = doc.createElement('script');
    s.src = urls[idx];
    s.async = false;
    s.onload = function () { loadScriptSeq(urls, idx + 1, onDone); };
    s.onerror = function () {
      if (STUDIO.log) STUDIO.log('warn', '[world_aashram] Optional submodule fetch fallback: ' + urls[idx]);
      loadScriptSeq(urls, idx + 1, onDone);
    };
    doc.head.appendChild(s);
  }

  if (allSubmodulesReady()) {
    registerNow();
  } else {
    if (STUDIO.events && typeof STUDIO.events.on === 'function') {
      STUDIO.events.on('module:registered', function () {
        registerNow();
      });
    }
    var proto = global.location && global.location.protocol;
    if (proto === 'http:' || proto === 'https:') {
      loadScriptSeq(SUBMODULE_SCRIPTS, 0, registerNow);
    }
  }
})(window);