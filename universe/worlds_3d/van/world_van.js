/* ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO
 * WORLD #7: PHAL-VAN / ANJANERI-KISHKINDHA SACRED ANCIENT FRUIT FOREST
 * FILE 5 OF 5: world_van.js (v2.1 — Synchronous Dual-Loader World Coordinator)
 * ----------------------------------------------------------------------------
 * Path: universe/worlds_3d/van/world_van.js
 * World ID: 'world_van'
 *
 * COORDINATES ALL 4 v2.1 SUBMODULES SYNCHRONOUSLY:
 *   • world_07a_van_textures.js         (STUDIO._VanTextures v2.1 — GPU Wind!)
 *   • world_07b_van_terrain.js          (STUDIO._VanTerrain v2.0)
 *   • world_07c_van_trees_shrine.js     (STUDIO._VanTreesShrine v2.1)
 *   • world_07d_van_water_atmosphere.js (STUDIO._VanWaterAtmos v2.0)
 *
 * v2.1 LIVING WIND AMBIENCE OVERHAUL:
 *   • Dynamic Mountain Breeze Gust Curve (uWindTime + uWindStrength) driving
 *     ALL 11 GPU foliage materials + swaying bamboo culms + hanging fruits +
 *     tilting Diya flame + diagonal Dhoop incense smoke!
 *   • 140 Swirling Wind-Swept Palash, Ashoka & Champa Blossom Petals
 *     gliding deterministically across the sunlit glade & emerald river!
 *   • Breeze-Carried Sunbeam Pollen / Twilight Fireflies (renderOrder = 1)!
 * ============================================================================ */
(function (global) {
  'use strict';

  var STUDIO = global.UNTOLD_STUDIO;
  if (!STUDIO) {
    throw new Error('[world_van] UNTOLD_STUDIO core not loaded!');
  }

  var WORLD_ID = 'world_van';
  var WORLD_LABEL = 'Phal-Van (Sacred Fruit Forest)';

  var SUBMODULE_SCRIPTS = [
    './universe/worlds_3d/van/world_07a_van_textures.js',
    './universe/worlds_3d/van/world_07b_van_terrain.js',
    './universe/worlds_3d/van/world_07c_van_trees_shrine.js',
    './universe/worlds_3d/van/world_07d_van_water_atmosphere.js'
  ];

  function wrapCentered(val, span) {
    var m = ((val % span) + span) % span;
    return m - span * 0.5;
  }

  function wrapPositive(val, span) {
    return ((val % span) + span) % span;
  }

  /* --------------------------------------------------------------------------
   * 1. STORY MOOD LIGHTING PRESETS
   * -------------------------------------------------------------------------- */
  var MOODS = {
    pratah_kiran: {
      label: 'Pratah Kiran (Golden Himalayan Dawn)',
      keyColor: 0xffd58e,
      keyIntensity: 2.65,
      keyOffset: [-24, 34, -44],
      hemiSky: 0x8cc2eb,
      hemiGround: 0x284d22,
      hemiIntensity: 0.86,
      fillColor: 0x629674,
      fillIntensity: 0.64,
      rimColor: 0xffe4a8,
      rimIntensity: 0.62,
      fogHex: 0x9eb8b6,
      fogDensity: 0.0022,
      envIntensity: 0.62,
      particleColor: 0xffe89c,
      particleSize: 0.22,
      particleOpacity: 0.76
    },
    madhyahna_deep: {
      label: 'Madhyahna Tapovan (Vibrant Midday)',
      keyColor: 0xfff6e0,
      keyIntensity: 2.75,
      keyOffset: [-14, 46, -26],
      hemiSky: 0x7fd2f2,
      hemiGround: 0x245220,
      hemiIntensity: 0.96,
      fillColor: 0x5ea276,
      fillIntensity: 0.68,
      rimColor: 0xd8f6d2,
      rimIntensity: 0.50,
      fogHex: 0x94c4cf,
      fogDensity: 0.0019,
      envIntensity: 0.68,
      particleColor: 0xf6fad0,
      particleSize: 0.18,
      particleOpacity: 0.58
    },
    shraap_eclipse: {
      label: 'Sandhya Rahasya (Twilight Fireflies)',
      keyColor: 0x8ab8e6,
      keyIntensity: 1.12,
      keyOffset: [-22, 30, -40],
      hemiSky: 0x385882,
      hemiGround: 0x12261c,
      hemiIntensity: 0.60,
      fillColor: 0x32526a,
      fillIntensity: 0.50,
      rimColor: 0x8cc8ec,
      rimIntensity: 0.66,
      fogHex: 0x20384e,
      fogDensity: 0.0052,
      envIntensity: 0.40,
      particleColor: 0xffe45a,
      particleSize: 0.36,
      particleOpacity: 0.94
    }
  };

  /* --------------------------------------------------------------------------
   * 2. SYNCHRONOUS WORLD FACTORY (Engine3D Contract)
   * -------------------------------------------------------------------------- */
  function createWorld(THREE, engine) {
    var rootGroup = new THREE.Group();
    rootGroup.name = 'World_Van_Root';

    var texKit = STUDIO._VanTextures.createKit(THREE);
    var terrainMod = STUDIO._VanTerrain.build(THREE, texKit);
    var treesMod = STUDIO._VanTreesShrine.build(THREE, texKit, terrainMod.anchors);
    var waterMod = STUDIO._VanWaterAtmos.build(THREE, texKit, terrainMod.anchors);

    rootGroup.add(terrainMod.group);
    rootGroup.add(treesMod.group);
    rootGroup.add(waterMod.group);

    /* --- A. 285m MICRO-DITHERED SKY SPHERE + PMREM IBL --- */
    var skyGeo = new THREE.SphereGeometry(285, 48, 32);
    var skyMat = new THREE.MeshBasicMaterial({
      map: texKit.tex.getSkyTexture('pratah_kiran'),
      side: THREE.BackSide,
      depthWrite: false,
      fog: false
    });
    var skyMesh = new THREE.Mesh(skyGeo, skyMat);
    skyMesh.rotation.y = 2.573;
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

    /* --- B. 300 BREEZE-CARRIED SUNBEAM POLLEN / FIREFLY MOTES --- */
    var pCount = 300;
    var prng = STUDIO.MathKit.mulberry32(9701);
    var pPos = new Float32Array(pCount * 3);
    var pBaseX = new Float32Array(pCount);
    var pBaseY = new Float32Array(pCount);
    var pBaseZ = new Float32Array(pCount);
    var pPhase = new Float32Array(pCount);
    var pSpeed = new Float32Array(pCount);

    for (var i = 0; i < pCount; i++) {
      var bx = (prng() - 0.5) * 34.0;
      var bz = (prng() - 0.5) * 30.0;
      var by = 0.55 + prng() * 5.8;

      pBaseX[i] = pPos[i * 3] = bx;
      pBaseY[i] = pPos[i * 3 + 1] = by;
      pBaseZ[i] = pPos[i * 3 + 2] = bz;
      pPhase[i] = prng() * Math.PI * 2;
      pSpeed[i] = 0.40 + prng() * 0.65;
    }

    var pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    var pMat = new THREE.PointsMaterial({
      color: 0xffe89c,
      map: texKit.tex.gaussianSpriteTex,
      size: 0.22,
      transparent: true,
      opacity: 0.76,
      alphaTest: 0.01,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    var particles = new THREE.Points(pGeo, pMat);
    particles.renderOrder = 1;
    rootGroup.add(particles);

    /* --- C. 140 WIND-SWEPT SWIRLING BLOSSOM PETALS (PALASH / ASHOKA / CHAMPA!) --- */
    var petCount = 140;
    var petPos = new Float32Array(petCount * 3);
    var petCol = new Float32Array(petCount * 3);
    var petBaseX = new Float32Array(petCount);
    var petBaseY = new Float32Array(petCount);
    var petBaseZ = new Float32Array(petCount);
    var petPhase = new Float32Array(petCount);
    var petSpeed = new Float32Array(petCount);

    var petalPalette = [
      [0.95, 0.38, 0.16], // Fiery Saffron-Vermilion Palash
      [0.96, 0.60, 0.72], // Rose-Pink Ashoka Blossom
      [0.98, 0.84, 0.34]  // Sunlit Golden Champa / Amaltas
    ];

    for (var pk = 0; pk < petCount; pk++) {
      var px = (prng() - 0.5) * 32.0;
      var py = prng() * 7.5;
      var pz = (prng() - 0.5) * 26.0;

      petBaseX[pk] = petPos[pk * 3] = px;
      petBaseY[pk] = petPos[pk * 3 + 1] = 0.35 + py;
      petBaseZ[pk] = petPos[pk * 3 + 2] = pz;
      petPhase[pk] = prng() * Math.PI * 2;
      petSpeed[pk] = 0.65 + prng() * 0.75;

      var cChoice = petalPalette[pk % petalPalette.length];
      petCol[pk * 3] = cChoice[0];
      petCol[pk * 3 + 1] = cChoice[1];
      petCol[pk * 3 + 2] = cChoice[2];
    }

    var petGeo = new THREE.BufferGeometry();
    petGeo.setAttribute('position', new THREE.BufferAttribute(petPos, 3));
    petGeo.setAttribute('color', new THREE.BufferAttribute(petCol, 3));
    var petMat = new THREE.PointsMaterial({
      map: texKit.tex.petalSpriteTex,
      size: 0.23,
      vertexColors: true,
      transparent: true,
      opacity: 0.90,
      alphaTest: 0.05,
      depthWrite: false
    });
    var petalPoints = new THREE.Points(petGeo, petMat);
    petalPoints.renderOrder = 1;
    rootGroup.add(petalPoints);

    /* --- D. SAVE PREVIOUS ENGINE STATE & INSTALL CUSTOM LANDMARKS / PRESETS --- */
    var prevFog = engine && engine.scene ? engine.scene.fog : null;
    var prevEnv = engine && engine.scene ? engine.scene.environment : null;
    var prevEnvInt = engine && engine.scene && engine.scene.environmentIntensity !== undefined
      ? engine.scene.environmentIntensity
      : 1.0;

    var prevLandmarks = STUDIO.WORLD_LANDMARKS ? Object.assign({}, STUDIO.WORLD_LANDMARKS) : null;
    var prevPresets = STUDIO.CAMERA_PRESETS ? Object.assign({}, STUDIO.CAMERA_PRESETS) : null;

    if (STUDIO.WORLD_LANDMARKS) {
      STUDIO.WORLD_LANDMARKS.van_glade_hero = {
        label: 'Sunlit Meadow Glade (Hero Vista)',
        target: [0.0, 1.35, 0.0],
        zoomPercent: 68,
        yaw: -0.06,
        pitch: 0.07
      };
      STUDIO.WORLD_LANDMARKS.van_banyan_shrine = {
        label: 'Sacred Banyan & Shiva Shrine',
        target: [-5.8, 1.5, -7.2],
        zoomPercent: 58,
        yaw: 0.52,
        pitch: 0.10
      };
      STUDIO.WORLD_LANDMARKS.van_waterfall_peaks = {
        label: 'Waterfall Cliff & Himalayan Peaks',
        target: [9.8, 1.8, -14.5],
        zoomPercent: 46,
        yaw: -0.22,
        pitch: 0.06
      };
      STUDIO.WORLD_LANDMARKS.van_stream_eddy = {
        label: 'Emerald River & Lotus Eddy',
        target: [10.4, 0.4, -6.5],
        zoomPercent: 54,
        yaw: -0.58,
        pitch: 0.15
      };
      STUDIO.WORLD_LANDMARKS.van_fruit_basket = {
        label: 'Anjana Fruit Basket & Mango Grove',
        target: [-2.6, 0.9, -2.8],
        zoomPercent: 80,
        yaw: 0.36,
        pitch: 0.14
      };
      STUDIO.WORLD_LANDMARKS.van_shilalekh = {
        label: 'Untold Verse Stone Shilalekh',
        target: [4.4, 0.8, -5.8],
        zoomPercent: 78,
        yaw: -0.42,
        pitch: 0.10
      };
      STUDIO.WORLD_LANDMARKS.van_canopy_panorama = {
        label: '360° Forest & Himalayan Peaks',
        target: [0.0, 3.2, -4.0],
        zoomPercent: 18,
        yaw: 0.12,
        pitch: 0.24
      };
    }

    if (STUDIO.CAMERA_PRESETS) {
      STUDIO.CAMERA_PRESETS.van_morning_reveal = {
        label: 'Dawn Mountain Vista Into Glade',
        fov: 44,
        pos: [1.6, 2.8, 13.8],
        endPos: [-1.4, 1.9, 6.8],
        target: [1.2, 2.2, -12.0],
        endTarget: [0.0, 1.35, -1.0],
        curveOffset: [-2.0, 0.7, 0.0]
      };
      STUDIO.CAMERA_PRESETS.van_waterfall_glide = {
        label: 'Waterfall & Lotus Eddy Glide',
        fov: 46,
        pos: [10.2, 1.4, 11.2],
        endPos: [6.4, 2.4, -4.4],
        target: [10.6, 0.8, -12.0],
        endTarget: [0.0, 1.4, -2.0],
        curveOffset: [2.0, 0.8, -1.5]
      };
      STUDIO.CAMERA_PRESETS.van_banyan_crane = {
        label: 'Banyan Shrine & Himalaya Reveal',
        fov: 48,
        pos: [-3.4, 1.5, -1.8],
        endPos: [-11.8, 8.8, 5.2],
        target: [-5.8, 1.4, -7.2],
        endTarget: [1.5, 4.2, -18.0],
        curveOffset: [-2.2, 2.0, 1.0]
      };
      STUDIO.CAMERA_PRESETS.van_birdseye_tour = {
        label: 'Forest & Himalayan Valley Tour',
        fov: 50,
        pos: [-24.0, 22.0, 22.0],
        endPos: [24.0, 18.0, -14.0],
        target: [0.0, 2.0, -8.0],
        endTarget: [0.0, 2.2, -12.0],
        curveOffset: [0.0, 7.5, 20.0]
      };
    }

    /* --- E. MOOD SWITCHER & ENGINE LIGHT SYNC --- */
    var currentMood = 'pratah_kiran';

    function setMood(moodKey, targetEngine) {
      var key = MOODS[moodKey] ? moodKey : 'pratah_kiran';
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

      petalPoints.visible = key !== 'shraap_eclipse';

      waterMod.setMood(key);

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

    /* --- F. DETERMINISTIC WIND-DRIVEN FRAME-ACCURATE UPDATE --- */
    function update(t) {
      // Natural Himalayan Breeze Gust Envelope (slow rolling gusts + lively ripples!)
      var windStrength = 0.85 + 0.36 * Math.sin(t * 0.62) + 0.18 * Math.cos(t * 1.28);
      if (texKit.windUniforms) {
        texKit.windUniforms.uWindTime.value = t;
        texKit.windUniforms.uWindStrength.value = windStrength;
      }

      treesMod.update(t, currentMood, windStrength);
      waterMod.update(t, currentMood);

      // Breeze-carried Sunbeam Pollen / Fireflies
      var posAttr = pGeo.attributes.position;
      var arr = posAttr.array;
      var isFirefly = currentMood === 'shraap_eclipse';
      var driftSpeed = isFirefly ? 0.25 : 0.62;

      for (var i = 0; i < pCount; i++) {
        var ph = pPhase[i];
        var sp = pSpeed[i];
        var i3 = i * 3;
        arr[i3] = wrapCentered(pBaseX[i] + t * sp * driftSpeed * 0.86, 34.0) + Math.sin(t * sp + ph) * 0.35;
        arr[i3 + 1] = pBaseY[i] + Math.sin(t * (sp * 0.78) + ph * 1.4) * (isFirefly ? 0.48 : 0.32);
        arr[i3 + 2] = wrapCentered(pBaseZ[i] + t * sp * driftSpeed * 0.51, 30.0) + Math.cos(t * sp + ph * 0.8) * 0.35;
      }
      posAttr.needsUpdate = true;

      if (isFirefly) {
        pMat.opacity = 0.74 + 0.18 * Math.sin(t * 4.2);
      }

      // Wind-swept Swirling Flower Petals across Glade & River!
      if (petalPoints.visible) {
        var petArr = petGeo.attributes.position.array;
        for (var k = 0; k < petCount; k++) {
          var kPh = petPhase[k];
          var kSp = petSpeed[k];
          var k3 = k * 3;
          var travel = t * kSp * 1.55;
          petArr[k3] = wrapCentered(petBaseX[k] + travel * 0.86, 32.0) + Math.sin(t * 1.6 + kPh) * 0.55;
          petArr[k3 + 1] = 0.28 + wrapPositive(petBaseY[k] - t * (0.28 + kSp * 0.15), 7.5) + Math.sin(t * 2.5 + kPh) * 0.24;
          petArr[k3 + 2] = wrapCentered(petBaseZ[k] + travel * 0.51, 26.0) + Math.cos(t * 1.4 + kPh) * 0.55;
        }
        petGeo.attributes.position.needsUpdate = true;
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
      petGeo.dispose();
      petMat.dispose();

      waterMod.dispose();
      treesMod.dispose();
      terrainMod.dispose();
      texKit.dispose();
    }

    setMood('pratah_kiran', engine);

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
      STUDIO._VanTextures &&
      STUDIO._VanTerrain &&
      STUDIO._VanTreesShrine &&
      STUDIO._VanWaterAtmos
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
      if (STUDIO.log) STUDIO.log('warn', '[world_van] Optional submodule fetch fallback: ' + urls[idx]);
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