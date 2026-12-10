/**
 * ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO (v6.1)
 * FILE #1: core/engine_3d.js
 * ----------------------------------------------------------------------------
 * Permanent Studio Core:
 *  1. Global Zero-CORS Registry (`window.UNTOLD_STUDIO`) + Smart File Sorter
 *  2. 100% Deterministic Math & Seeded PRNG Kit (ZERO Math.random()!)
 *  3. Three.js r187 Renderer + EffectComposer + UnrealBloomPass + OutputPass
 *     (Strictly THREE.PCFShadowMap, ACESFilmicToneMapping, SRGBColorSpace)
 *  4. Dual Format Engine (16:9 Long <-> 9:16 Short) + Safe-Zone Guides
 *  5. 8 Mythological Cinema Lighting Presets (Refined QC Daylight!) + Sun Sync
 *  6. Active 3D World, Actor3D, CameraRig & VFX3D Deterministic Pipeline
 *  7. Adreno-Safe Lossless 4K PNG Exporter (`gl.finish()` + Non-Black FBO
 *     Verification + Blob Download — ZERO blank black 4K captures!)
 * ============================================================================
 */
(function (global) {
  'use strict';

  // ==========================================================================
  // 1. MASTER GLOBAL REGISTRY (`window.UNTOLD_STUDIO`)
  // ==========================================================================
  var EXISTING = global.UNTOLD_STUDIO || {};

  var STUDIO = global.UNTOLD_STUDIO = {
    version: '6.1.0',
    brand: 'THE UNTOLD VERSE — 3D CINEMA STUDIO',
    modules: EXISTING.modules || Object.create(null),
    actions: EXISTING.actions || Object.create(null),
    worlds: EXISTING.worlds || Object.create(null),
    characters: EXISTING.characters || Object.create(null),
    parts: EXISTING.parts || Object.create(null),
    episodes: EXISTING.episodes || Object.create(null),
    logs: EXISTING.logs || [],
    _listeners: EXISTING._listeners || Object.create(null),
    activeEngine: EXISTING.activeEngine || null
  };

  STUDIO.events = {
    on: function (eventName, fn) {
      if (typeof fn !== 'function') return function () {};
      if (!STUDIO._listeners[eventName]) STUDIO._listeners[eventName] = [];
      STUDIO._listeners[eventName].push(fn);
      return function unsubscribe() {
        STUDIO.events.off(eventName, fn);
      };
    },
    once: function (eventName, fn) {
      var off = STUDIO.events.on(eventName, function wrapper(payload) {
        off();
        fn(payload);
      });
      return off;
    },
    off: function (eventName, fn) {
      var list = STUDIO._listeners[eventName];
      if (!list) return;
      for (var i = list.length - 1; i >= 0; i--) {
        if (list[i] === fn) list.splice(i, 1);
      }
    },
    emit: function (eventName, payload) {
      var list = STUDIO._listeners[eventName];
      if (!list || !list.length) return;
      var snap = list.slice();
      for (var i = 0; i < snap.length; i++) {
        try {
          snap[i](payload);
        } catch (err) {
          if (global.console && console.error) {
            console.error('[UNTOLD_STUDIO Event Error][' + eventName + ']', err);
          }
        }
      }
    }
  };

  STUDIO.log = function (tag, message, level) {
    var lvl = level || 'info';
    var now = new Date();
    var hh = String(now.getHours()).padStart(2, '0');
    var mm = String(now.getMinutes()).padStart(2, '0');
    var ss = String(now.getSeconds()).padStart(2, '0');
    var entry = {
      ts: hh + ':' + mm + ':' + ss,
      level: lvl,
      tag: String(tag || 'STUDIO'),
      msg: String(message || '')
    };
    STUDIO.logs.push(entry);
    if (STUDIO.logs.length > 300) STUDIO.logs.shift();
    STUDIO.events.emit('log', entry);
    if (global.console) {
      var prefix = '[' + entry.ts + '][' + entry.tag + '] ' + entry.msg;
      if (lvl === 'error' && console.error) console.error(prefix);
      else if (lvl === 'warn' && console.warn) console.warn(prefix);
      else if (console.log) console.log(prefix);
    }
    return entry;
  };

  STUDIO.clearLogs = function () {
    STUDIO.logs.length = 0;
    STUDIO.events.emit('log:cleared', null);
  };

  STUDIO.registerModule = function (name, api, meta) {
    if (!name) return null;
    STUDIO.modules[name] = {
      name: name,
      api: api,
      meta: meta || {},
      registeredAt: Date.now()
    };
    STUDIO.log('REGISTRY', 'Module loaded: ' + name, 'ok');
    STUDIO.events.emit('module:registered', { name: name, api: api, meta: meta || {} });
    return api;
  };

  STUDIO.getModule = function (name) {
    return STUDIO.modules[name] ? STUDIO.modules[name].api : null;
  };

  STUDIO.registerAction = function (id, def) {
    if (!id || !def) return null;
    def.id = id;
    STUDIO.actions[id] = def;
    STUDIO.log('ACTION', 'Registered action: ' + id + (def.label ? ' (' + def.label + ')' : ''), 'ok');
    STUDIO.events.emit('action:registered', { id: id, def: def });
    return def;
  };

  STUDIO.registerWorld = function (id, def) {
    if (!id || !def) return null;
    def.id = id;
    STUDIO.worlds[id] = def;
    STUDIO.log('WORLD', 'Registered 3D world: ' + id + (def.label ? ' (' + def.label + ')' : ''), 'ok');
    STUDIO.events.emit('world:registered', { id: id, def: def });
    return def;
  };

  STUDIO.registerCharacter = function (id, def) {
    if (!id || !def) return null;
    def.id = id;
    STUDIO.characters[id] = def;
    STUDIO.log('CHAR', 'Registered 4-side character: ' + id + (def.label ? ' (' + def.label + ')' : ''), 'ok');
    STUDIO.events.emit('character:registered', { id: id, def: def });
    return def;
  };

  STUDIO.registerPart = function (id, def) {
    if (!id || !def) return null;
    def.id = id;
    STUDIO.parts[id] = def;
    STUDIO.log('PART', 'Registered episode part: ' + id, 'ok');
    STUDIO.events.emit('part:registered', { id: id, def: def });
    return def;
  };

  STUDIO.registerEpisode = function (id, def) {
    if (!id || !def) return null;
    def.id = id;
    STUDIO.episodes[id] = def;
    STUDIO.log('EPISODE', 'Registered episode: ' + id, 'ok');
    STUDIO.events.emit('episode:registered', { id: id, def: def });
    return def;
  };

  STUDIO.getModuleLoadPriority = function (filename) {
    var name = String(filename || '').toLowerCase().replace(/^.*[\\/]/, '');
    if (name === 'engine_3d.js') return 10;
    if (name === 'camera_rig.js') return 20;
    if (name === 'rig_skeleton.js') return 30;
    if (name === 'action_manager.js') return 40;
    if (name === 'sacred_art.js') return 50;
    if (name === 'actor_3d.js') return 60;
    if (name === 'vfx_3d.js') return 70;
    if (name === 'audio_sync.js') return 80;
    if (name === 'cinema_ui.js') return 85;
    if (name === 'mp4_exporter.js') return 90;
    if (name.indexOf('act_') === 0) return 200;
    if (name.indexOf('world_') === 0) return 300;
    if (name.indexOf('char_') === 0) return 400;
    if (name.indexOf('sync') !== -1) return 500;
    if (name.indexOf('part') !== -1) return 600;
    return 900;
  };

  STUDIO.sortModuleFiles = function (files) {
    var arr = Array.prototype.slice.call(files || []);
    arr.sort(function (a, b) {
      var nameA = typeof a === 'string' ? a : (a && a.name ? a.name : '');
      var nameB = typeof b === 'string' ? b : (b && b.name ? b.name : '');
      var pA = STUDIO.getModuleLoadPriority(nameA);
      var pB = STUDIO.getModuleLoadPriority(nameB);
      if (pA !== pB) return pA - pB;
      return nameA.localeCompare(nameB);
    });
    return arr;
  };

  // ==========================================================================
  // 2. 100% DETERMINISTIC MATH & SEEDED PRNG KIT (ZERO Math.random()!)
  // ==========================================================================
  var MathKit = {
    TAU: Math.PI * 2,
    DEG2RAD: Math.PI / 180,
    RAD2DEG: 180 / Math.PI,

    clamp: function (v, min, max) {
      return v < min ? min : (v > max ? max : v);
    },

    lerp: function (a, b, t) {
      return a + (b - a) * t;
    },

    invLerp: function (a, b, v) {
      if (Math.abs(b - a) < 1e-8) return 0;
      return (v - a) / (b - a);
    },

    remap: function (v, inA, inB, outA, outB, shouldClamp) {
      var t = MathKit.invLerp(inA, inB, v);
      if (shouldClamp) t = MathKit.clamp(t, 0, 1);
      return MathKit.lerp(outA, outB, t);
    },

    smoothstep: function (edge0, edge1, x) {
      var t = MathKit.clamp(MathKit.invLerp(edge0, edge1, x), 0, 1);
      return t * t * (3 - 2 * t);
    },

    smootherstep: function (edge0, edge1, x) {
      var t = MathKit.clamp(MathKit.invLerp(edge0, edge1, x), 0, 1);
      return t * t * t * (t * (t * 6 - 15) + 10);
    },

    degToRad: function (deg) { return deg * MathKit.DEG2RAD; },
    radToDeg: function (rad) { return rad * MathKit.RAD2DEG; },

    wrapAngle: function (rad) {
      var a = (rad + Math.PI) % MathKit.TAU;
      return a < 0 ? a + Math.PI : a - Math.PI;
    },

    lerpAngle: function (a, b, t) {
      var diff = MathKit.wrapAngle(b - a);
      return a + diff * t;
    },

    easeInQuad: function (t) { return t * t; },
    easeOutQuad: function (t) { return 1 - (1 - t) * (1 - t); },
    easeInOutQuad: function (t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; },
    easeInCubic: function (t) { return t * t * t; },
    easeOutCubic: function (t) { return 1 - Math.pow(1 - t, 3); },
    easeInOutCubic: function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; },
    easeOutQuart: function (t) { return 1 - Math.pow(1 - t, 4); },
    easeInOutSine: function (t) { return -(Math.cos(Math.PI * t) - 1) / 2; },
    easeOutExpo: function (t) { return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t); },
    easeOutBack: function (t) {
      var c1 = 1.70158;
      var c3 = c1 + 1;
      return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
    },

    mulberry32: function (seed) {
      var a = (seed >>> 0) || 0x6D2B79F5;
      return function next() {
        a |= 0;
        a = (a + 0x6D2B79F5) | 0;
        var t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    },

    hash1D: function (n, seed) {
      var x = Math.imul((n | 0) ^ ((seed | 0) + 0x9E3779B9), 0x45D9F3B);
      x = Math.imul(x ^ (x >>> 16), 0x45D9F3B);
      x = x ^ (x >>> 16);
      return (x >>> 0) / 4294967296;
    },

    hash2D: function (ix, iy, seed) {
      var h = Math.imul(ix | 0, 374761393) + Math.imul(iy | 0, 668265263) + Math.imul((seed | 0) + 1, 1442695041);
      h = Math.imul(h ^ (h >>> 13), 1274126177);
      return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
    },

    valueNoise1D: function (x, seed) {
      var s = seed | 0;
      var i = Math.floor(x);
      var f = x - i;
      var u = f * f * f * (f * (f * 6 - 15) + 10);
      var a = MathKit.hash1D(i, s) * 2 - 1;
      var b = MathKit.hash1D(i + 1, s) * 2 - 1;
      return a + (b - a) * u;
    },

    fbm1D: function (x, octaves, seed) {
      var oct = octaves || 3;
      var s = seed | 0;
      var sum = 0;
      var amp = 0.5;
      var freq = 1.0;
      var norm = 0;
      for (var i = 0; i < oct; i++) {
        sum += amp * MathKit.valueNoise1D(x * freq, s + i * 97);
        norm += amp;
        amp *= 0.5;
        freq *= 2.03;
      }
      return norm > 0 ? sum / norm : 0;
    },

    deterministicBlink: function (timeSec, seed, avgPeriod, blinkDur) {
      var period = avgPeriod || 3.8;
      var dur = blinkDur || 0.14;
      var cycle = Math.floor(timeSec / period);
      var localT = timeSec - cycle * period;
      var triggerOffset = 0.35 + MathKit.hash1D(cycle, (seed | 0) + 131) * (period - 0.7 - dur);
      var dt = localT - triggerOffset;
      if (dt < 0 || dt > dur) return 0;
      var u = dt / dur;
      return Math.sin(u * Math.PI);
    }
  };

  STUDIO.MathKit = MathKit;

  // ==========================================================================
  // 3. FORMAT & RESOLUTION SPECIFICATIONS (16:9 LONG <-> 9:16 SHORT)
  // ==========================================================================
  var FORMAT_SPECS = {
    '16:9': {
      id: '16:9',
      label: '16:9 Long',
      aspect: 16 / 9,
      previewMaxW: 1280,
      previewMaxH: 720,
      resolutions: {
        '720p': [1280, 720],
        '1080p': [1920, 1080],
        '2K': [2560, 1440],
        '4K': [3840, 2160]
      }
    },
    '9:16': {
      id: '9:16',
      label: '9:16 Short',
      aspect: 9 / 16,
      previewMaxW: 720,
      previewMaxH: 1280,
      resolutions: {
        '720p': [720, 1280],
        '1080p': [1080, 1920],
        '2K': [1440, 2560],
        '4K': [2160, 3840]
      }
    }
  };

  // ==========================================================================
  // 4. 8 MYTHOLOGICAL CINEMA LIGHTING PRESETS (CALIBRATED FOR RICH SKIN!)
  // ==========================================================================
  var LIGHTING_PRESETS = {
    swarglok_divine: {
      label: 'Swarglok Divine',
      background: 0x261d46,
      fogColor: 0x3f2f66,
      fogDensity: 0.011,
      exposure: 1.06,
      key: { color: 0xffe4a8, intensity: 2.05, pos: [11, 16, 10] },
      hemi: { skyColor: 0xd5c4ff, groundColor: 0x6b4738, intensity: 0.92 },
      rim: { color: 0x7ef3ff, intensity: 1.15, pos: [-10, 9, -12] },
      fill: { color: 0xffd7b0, intensity: 0.42, pos: [-8, 5, 9] },
      bloom: { strength: 0.40, radius: 0.56, threshold: 0.80 }
    },
    samudra_sunset: {
      label: 'Samudra Sunset',
      background: 0x241428,
      fogColor: 0x5c2b34,
      fogDensity: 0.013,
      exposure: 1.04,
      key: { color: 0xff9248, intensity: 2.25, pos: [-14, 7.5, -9] },
      hemi: { skyColor: 0xffa66e, groundColor: 0x16364d, intensity: 0.82 },
      rim: { color: 0xffcf70, intensity: 1.40, pos: [8, 8, -14] },
      fill: { color: 0x4f84a8, intensity: 0.48, pos: [10, 6, 11] },
      bloom: { strength: 0.46, radius: 0.60, threshold: 0.78 }
    },
    sumeru_golden: {
      label: 'Sumeru Golden',
      background: 0x3b2412,
      fogColor: 0x805122,
      fogDensity: 0.010,
      exposure: 1.06,
      key: { color: 0xffd878, intensity: 2.30, pos: [12, 15, 9] },
      hemi: { skyColor: 0xffeab8, groundColor: 0x7a4817, intensity: 0.90 },
      rim: { color: 0xfff0b5, intensity: 1.20, pos: [-11, 10, -10] },
      fill: { color: 0xffb86b, intensity: 0.45, pos: [-7, 4, 10] },
      bloom: { strength: 0.44, radius: 0.55, threshold: 0.80 }
    },
    megh_monsoon: {
      label: 'Megh Shikhar Monsoon',
      background: 0x131d2d,
      fogColor: 0x22334a,
      fogDensity: 0.016,
      exposure: 1.02,
      key: { color: 0xb9d8ff, intensity: 1.85, pos: [9, 14, 11] },
      hemi: { skyColor: 0x6b8eb5, groundColor: 0x1c2c38, intensity: 0.86 },
      rim: { color: 0x7cf5d4, intensity: 1.18, pos: [-10, 9, -11] },
      fill: { color: 0x89a9cc, intensity: 0.42, pos: [-9, 6, 8] },
      bloom: { strength: 0.36, radius: 0.52, threshold: 0.82 }
    },
    gufa_sanctum: {
      label: 'Gufa Sacred Sanctum',
      background: 0x140d0a,
      fogColor: 0x2b1912,
      fogDensity: 0.018,
      exposure: 1.05,
      key: { color: 0xffc97a, intensity: 2.10, pos: [8, 12, 7] },
      hemi: { skyColor: 0x8f5b38, groundColor: 0x29160d, intensity: 0.68 },
      rim: { color: 0xffe48a, intensity: 1.30, pos: [-7, 7, -9] },
      fill: { color: 0xd9874c, intensity: 0.42, pos: [-6, 3.5, 8] },
      bloom: { strength: 0.48, radius: 0.60, threshold: 0.76 }
    },
    akash_dawn: {
      label: 'Akash Surya Dawn',
      background: 0x1d1130,
      fogColor: 0x6e2b33,
      fogDensity: 0.009,
      exposure: 1.06,
      key: { color: 0xff6b3d, intensity: 2.40, pos: [0, 6.5, -16] },
      hemi: { skyColor: 0x7352a6, groundColor: 0x993e24, intensity: 0.88 },
      rim: { color: 0xffd269, intensity: 1.55, pos: [4, 9, -14] },
      fill: { color: 0xff9f66, intensity: 0.54, pos: [6, 5, 12] },
      bloom: { strength: 0.52, radius: 0.64, threshold: 0.75 }
    },
    studio_qc_day: {
      label: 'Studio QC Daylight',
      background: 0x161b26,
      fogColor: 0x161b26,
      fogDensity: 0.003,
      exposure: 1.00,
      key: { color: 0xfff5e4, intensity: 1.72, pos: [9, 14, 12] },
      hemi: { skyColor: 0xd4e2ff, groundColor: 0x3b3f4a, intensity: 0.84 },
      rim: { color: 0xbfe2ff, intensity: 0.72, pos: [-10, 8, -11] },
      fill: { color: 0xffeede, intensity: 0.44, pos: [-8, 5, 10] },
      bloom: { strength: 0.16, radius: 0.34, threshold: 0.88 }
    },
    dramatic_rim: {
      label: 'Epic Dramatic Rim',
      background: 0x0b0e18,
      fogColor: 0x13192b,
      fogDensity: 0.014,
      exposure: 1.04,
      key: { color: 0xffbe66, intensity: 2.15, pos: [11, 11, 7] },
      hemi: { skyColor: 0x3b4d78, groundColor: 0x17141f, intensity: 0.58 },
      rim: { color: 0x69c7ff, intensity: 1.65, pos: [-11, 9, -10] },
      fill: { color: 0xffa65e, intensity: 0.34, pos: [6, 4, 11] },
      bloom: { strength: 0.50, radius: 0.60, threshold: 0.76 }
    }
  };

  // ==========================================================================
  // 5. GPU DISPOSAL HELPER
  // ==========================================================================
  var TEXTURE_MAP_KEYS = [
    'map', 'emissiveMap', 'normalMap', 'bumpMap', 'roughnessMap',
    'metalnessMap', 'aoMap', 'alphaMap', 'lightMap', 'envMap',
    'displacementMap', 'specularMap'
  ];

  function disposeMaterial(mat) {
    if (!mat) return;
    if (Array.isArray(mat)) {
      for (var i = 0; i < mat.length; i++) disposeMaterial(mat[i]);
      return;
    }
    for (var k = 0; k < TEXTURE_MAP_KEYS.length; k++) {
      var tex = mat[TEXTURE_MAP_KEYS[k]];
      if (tex && typeof tex.dispose === 'function' && !tex.__studioShared) {
        tex.dispose();
      }
    }
    if (typeof mat.dispose === 'function') mat.dispose();
  }

  function disposeObject3D(root) {
    if (!root) return;
    root.traverse(function (obj) {
      if (obj.geometry && typeof obj.geometry.dispose === 'function') {
        obj.geometry.dispose();
      }
      if (obj.material) {
        disposeMaterial(obj.material);
      }
      if (obj.customDepthMaterial) {
        disposeMaterial(obj.customDepthMaterial);
      }
    });
    if (typeof root.dispose === 'function') {
      try { root.dispose(); } catch (e) {}
    }
  }

  // Helper: Samples 9 points across a canvas to detect a blank/black FBO readback!
  function isCanvasMostlyBlack(ctx, w, h) {
    try {
      var pts = [
        [0.5, 0.5], [0.5, 0.35], [0.5, 0.65],
        [0.35, 0.5], [0.65, 0.5], [0.25, 0.25],
        [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]
      ];
      var maxLuma = 0;
      for (var i = 0; i < pts.length; i++) {
        var px = Math.min(w - 1, Math.max(0, Math.floor(w * pts[i][0])));
        var py = Math.min(h - 1, Math.max(0, Math.floor(h * pts[i][1])));
        var d = ctx.getImageData(px, py, 1, 1).data;
        var luma = d[0] + d[1] + d[2];
        if (luma > maxLuma) maxLuma = luma;
        if (maxLuma > 18) return false;
      }
      return maxLuma <= 18;
    } catch (e) {
      return false;
    }
  }

  // ==========================================================================
  // 6. CORE 3D ENGINE CLASS (`Engine3D`)
  // ==========================================================================
  function Engine3D(options) {
    this.options = Object.assign({
      format: '16:9',
      lighting: 'studio_qc_day',
      bloomEnabled: true,
      guidesEnabled: false,
      letterboxEnabled: false,
      previewQuality: 'balanced',
      shadowMapSize: 2048,
      fov: 42
    }, options || {});

    this.THREE = null;
    this.kit = null;
    this.container = null;
    this.stageEl = null;
    this.webglCanvas = null;
    this.overlayCanvas = null;
    this.overlayCtx = null;

    this.renderer = null;
    this.scene = null;
    this.camera = null;
    this.composer = null;
    this.renderPass = null;
    this.bloomPass = null;
    this.outputPass = null;

    this.worldRoot = null;
    this.actorRoot = null;
    this.vfxRoot = null;
    this.lightRoot = null;

    this.lights = { key: null, hemi: null, rim: null, fill: null };

    this.activeWorld = null;
    this.activeWorldId = null;
    this.actors = new Map();
    this.cameraRig = null;
    this.vfx = null;
    this.directorHook = null;
    this.overlayHooks = [];

    this.state = {
      initialized: false,
      format: this.options.format === '9:16' ? '9:16' : '16:9',
      lightingPreset: this.options.lighting || 'studio_qc_day',
      bloomEnabled: !!this.options.bloomEnabled,
      guidesEnabled: !!this.options.guidesEnabled,
      letterboxEnabled: !!this.options.letterboxEnabled,
      previewQuality: this.options.previewQuality || 'balanced',
      exportMode: false,
      width: 1280,
      height: 720,
      pixelRatio: 1,
      time: 0,
      duration: 60,
      playing: false,
      loop: true,
      playbackRate: 1.0,
      fps: 0,
      frameCount: 0
    };

    this._tmpColorA = null;
    this._tmpColorB = null;
    this._sunDir = null;
    this._rafId = 0;
    this._lastWallMs = 0;
    this._fpsAccumTime = 0;
    this._fpsAccumFrames = 0;
    this._resizeObserver = null;
    this._boundWindowResize = null;
  }

  Engine3D.prototype.init = function (containerEl) {
    var kit = global.THREE_KIT;
    if (!kit || !kit.THREE) {
      STUDIO.log('ENGINE', 'THREE_KIT not found on window! Load Three.js r187 module script first.', 'error');
      throw new Error('UNTOLD_STUDIO: window.THREE_KIT.THREE is required before engine.init()');
    }

    var THREE = kit.THREE;
    this.kit = kit;
    this.THREE = THREE;
    this._tmpColorA = new THREE.Color();
    this._tmpColorB = new THREE.Color();
    this._sunDir = new THREE.Vector3(0.5, 0.7, 0.5).normalize();

    if (!containerEl) {
      throw new Error('UNTOLD_STUDIO: engine.init(containerEl) requires a valid DOM element.');
    }
    this.container = containerEl;
    this.container.innerHTML = '';

    var stage = document.createElement('div');
    stage.className = 'untold-stage-box';
    stage.style.cssText = [
      'position:relative',
      'margin:auto',
      'overflow:hidden',
      'background:#08090e',
      'user-select:none',
      '-webkit-user-select:none',
      'touch-action:none'
    ].join(';');
    this.container.appendChild(stage);
    this.stageEl = stage;

    var glCanvas = document.createElement('canvas');
    glCanvas.className = 'untold-webgl-canvas';
    glCanvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;';
    stage.appendChild(glCanvas);
    this.webglCanvas = glCanvas;

    var ovCanvas = document.createElement('canvas');
    ovCanvas.className = 'untold-overlay-canvas';
    ovCanvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;';
    stage.appendChild(ovCanvas);
    this.overlayCanvas = ovCanvas;
    this.overlayCtx = ovCanvas.getContext('2d');

    var renderer = new THREE.WebGLRenderer({
      canvas: glCanvas,
      antialias: true,
      alpha: false,
      stencil: false,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.00;
    renderer.shadowMap.enabled = true;
    // Strictly THREE.PCFShadowMap (PCFSoftShadowMap removed in Three.js r186!)
    renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer = renderer;

    var scene = new THREE.Scene();
    scene.background = new THREE.Color(0x161b26);
    scene.fog = new THREE.FogExp2(0x161b26, 0.003);
    this.scene = scene;

    this.worldRoot = new THREE.Group();
    this.worldRoot.name = 'WORLD_ROOT';
    this.actorRoot = new THREE.Group();
    this.actorRoot.name = 'ACTOR_ROOT';
    this.vfxRoot = new THREE.Group();
    this.vfxRoot.name = 'VFX_ROOT';
    this.lightRoot = new THREE.Group();
    this.lightRoot.name = 'LIGHT_ROOT';

    scene.add(this.lightRoot);
    scene.add(this.worldRoot);
    scene.add(this.actorRoot);
    scene.add(this.vfxRoot);

    var spec = FORMAT_SPECS[this.state.format];
    var camera = new THREE.PerspectiveCamera(this.options.fov, spec.aspect, 0.1, 350);
    camera.position.set(0, 2.15, 7.6);
    camera.lookAt(0, 1.85, 0);
    this.camera = camera;

    this._setupLights();
    this._setupComposer();

    this.applyLightingPreset(this.state.lightingPreset);
    this.state.initialized = true;
    STUDIO.activeEngine = this;

    this.resizeToContainer();
    this._attachResizeWatchers();

    STUDIO.log(
      'ENGINE',
      'Three.js r' + (THREE.REVISION || '187') + ' initialized (' + this.state.format + ', PCFShadowMap, ACESFilmic, Bloom ' + (this.composer ? 'ON' : 'FALLBACK') + ')',
      'ok'
    );
    STUDIO.events.emit('engine:ready', this);

    this.renderAt(0);
    return this;
  };

  Engine3D.prototype._setupLights = function () {
    var THREE = this.THREE;
    var maxTex = (this.renderer && this.renderer.capabilities && this.renderer.capabilities.maxTextureSize) || 2048;
    var shadowSize = Math.min(this.options.shadowMapSize || 2048, maxTex);

    var key = new THREE.DirectionalLight(0xfff5e4, 1.72);
    key.name = 'KEY_SUN_LIGHT';
    key.position.set(9, 14, 12);
    key.castShadow = true;
    key.shadow.mapSize.set(shadowSize, shadowSize);
    key.shadow.camera.near = 0.5;
    key.shadow.camera.far = 65;
    key.shadow.camera.left = -13;
    key.shadow.camera.right = 13;
    key.shadow.camera.top = 13;
    key.shadow.camera.bottom = -13;
    key.shadow.bias = -0.00045;
    key.shadow.normalBias = 0.022;
    key.shadow.radius = 2.6;
    this.lightRoot.add(key);
    this.lightRoot.add(key.target);

    var hemi = new THREE.HemisphereLight(0xd4e2ff, 0x3b3f4a, 0.84);
    hemi.name = 'HEMI_BOUNCE_LIGHT';
    this.lightRoot.add(hemi);

    var rim = new THREE.DirectionalLight(0xbfe2ff, 0.72);
    rim.name = 'RIM_LIGHT';
    rim.position.set(-10, 8, -11);
    rim.castShadow = false;
    this.lightRoot.add(rim);

    var fill = new THREE.DirectionalLight(0xffeede, 0.44);
    fill.name = 'FILL_LIGHT';
    fill.position.set(-8, 5, 10);
    fill.castShadow = false;
    this.lightRoot.add(fill);

    this.lights.key = key;
    this.lights.hemi = hemi;
    this.lights.rim = rim;
    this.lights.fill = fill;
  };

  Engine3D.prototype._setupComposer = function () {
    var THREE = this.THREE;
    var kit = this.kit;

    if (kit.EffectComposer && kit.RenderPass && kit.UnrealBloomPass && kit.OutputPass) {
      var composer = new kit.EffectComposer(this.renderer);
      var renderPass = new kit.RenderPass(this.scene, this.camera);
      var bloomPass = new kit.UnrealBloomPass(
        new THREE.Vector2(this.state.width, this.state.height),
        0.35,
        0.5,
        0.82
      );
      bloomPass.enabled = this.state.bloomEnabled;
      var outputPass = new kit.OutputPass();

      composer.addPass(renderPass);
      composer.addPass(bloomPass);
      composer.addPass(outputPass);

      this.composer = composer;
      this.renderPass = renderPass;
      this.bloomPass = bloomPass;
      this.outputPass = outputPass;
    } else {
      STUDIO.log('ENGINE', 'Post-processing addons missing on THREE_KIT — using direct WebGLRenderer fallback.', 'warn');
      this.composer = null;
    }
  };

  Engine3D.prototype._getTargetPreviewDPR = function () {
    var nativeDpr = global.devicePixelRatio || 1;
    if (this.state.previewQuality === 'performance') return Math.min(nativeDpr, 1.0);
    if (this.state.previewQuality === 'high') return Math.min(nativeDpr, 2.0);
    return Math.min(nativeDpr, 1.5);
  };

  Engine3D.prototype.setPreviewQuality = function (quality) {
    if (quality !== 'performance' && quality !== 'balanced' && quality !== 'high') return;
    this.state.previewQuality = quality;
    if (!this.state.exportMode) this.resizeToContainer();
    STUDIO.events.emit('engine:qualityChanged', quality);
  };

  Engine3D.prototype._attachResizeWatchers = function () {
    var self = this;
    this._boundWindowResize = function () {
      if (!self.state.exportMode) self.resizeToContainer();
    };
    global.addEventListener('resize', this._boundWindowResize);

    if (typeof global.ResizeObserver === 'function' && this.container) {
      this._resizeObserver = new global.ResizeObserver(function () {
        if (!self.state.exportMode) self.resizeToContainer();
      });
      this._resizeObserver.observe(this.container);
    }
  };

  Engine3D.prototype.resizeToContainer = function () {
    if (!this.state.initialized || !this.container || !this.stageEl) return;
    var rect = this.container.getBoundingClientRect();
    var availW = Math.max(240, Math.floor(rect.width || 640));
    var availH = Math.max(200, Math.floor(rect.height || 360));
    var spec = FORMAT_SPECS[this.state.format] || FORMAT_SPECS['16:9'];
    var aspect = spec.aspect;

    var cssW = availW;
    var cssH = Math.round(cssW / aspect);
    if (cssH > availH) {
      cssH = availH;
      cssW = Math.round(cssH * aspect);
    }
    cssW = Math.max(160, cssW);
    cssH = Math.max(160, cssH);

    this.stageEl.style.width = cssW + 'px';
    this.stageEl.style.height = cssH + 'px';

    var dpr = this._getTargetPreviewDPR();
    this._applyRenderBufferSize(cssW, cssH, dpr);

    if (!this.state.playing) {
      this.renderAt(this.state.time);
    }
  };

  Engine3D.prototype._applyRenderBufferSize = function (logicalW, logicalH, pixelRatio) {
    var w = Math.max(2, Math.round(logicalW));
    var h = Math.max(2, Math.round(logicalH));
    var pr = Math.max(0.5, pixelRatio || 1);
    var bufW = Math.max(2, Math.round(w * pr));
    var bufH = Math.max(2, Math.round(h * pr));

    this.state.width = bufW;
    this.state.height = bufH;
    this.state.pixelRatio = pr;

    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();

    this.renderer.setRenderTarget(null);
    this.renderer.setPixelRatio(pr);
    this.renderer.setSize(w, h, false);

    if (this.composer) {
      this.composer.setPixelRatio(pr);
      this.composer.setSize(w, h);
    }
    if (this.bloomPass && this.bloomPass.resolution) {
      this.bloomPass.resolution.set(bufW, bufH);
    }

    if (this.overlayCanvas) {
      this.overlayCanvas.width = bufW;
      this.overlayCanvas.height = bufH;
    }

    STUDIO.events.emit('engine:resized', {
      width: bufW,
      height: bufH,
      logicalW: w,
      logicalH: h,
      pixelRatio: pr,
      format: this.state.format
    });
  };

  Engine3D.prototype.setFormat = function (formatId) {
    var fmt = formatId === '9:16' ? '9:16' : '16:9';
    if (this.state.format === fmt && this.state.initialized) return fmt;
    this.state.format = fmt;
    if (this.state.initialized && !this.state.exportMode) {
      this.resizeToContainer();
    }
    STUDIO.log('ENGINE', 'Format switched to ' + FORMAT_SPECS[fmt].label, 'info');
    STUDIO.events.emit('engine:formatChanged', {
      format: fmt,
      spec: FORMAT_SPECS[fmt]
    });
    if (this.state.initialized && !this.state.playing) {
      this.renderAt(this.state.time);
    }
    return fmt;
  };

  Engine3D.prototype.toggleFormat = function () {
    return this.setFormat(this.state.format === '16:9' ? '9:16' : '16:9');
  };

  Engine3D.prototype.getResolutionForPreset = function (resKey, formatOverride) {
    var fmt = formatOverride || this.state.format;
    var spec = FORMAT_SPECS[fmt] || FORMAT_SPECS['16:9'];
    var pair = spec.resolutions[resKey] || spec.resolutions['1080p'];
    return { width: pair[0], height: pair[1], format: fmt };
  };

  Engine3D.prototype.getSafeZones = function () {
    var w = this.state.width;
    var h = this.state.height;
    var isLong = this.state.format === '16:9';
    var vCropW = isLong ? Math.round(h * (9 / 16)) : w;
    var vCropX = Math.round((w - vCropW) * 0.5);
    var cinemaBarH = isLong ? Math.max(0, Math.round((h - w / 2.39) * 0.5)) : Math.round(h * 0.055);
    return {
      width: w,
      height: h,
      format: this.state.format,
      verticalSafeRect: { x: vCropX, y: 0, w: vCropW, h: h },
      actionSafeMarginX: Math.round(w * 0.05),
      actionSafeMarginY: Math.round(h * 0.05),
      titleSafeMarginX: Math.round(w * 0.10),
      titleSafeMarginY: Math.round(h * 0.10),
      letterboxBarH: cinemaBarH
    };
  };

  // --- Lighting Presets & Sun Sync API --------------------------------------
  Engine3D.prototype.getLightingPresetNames = function () {
    return Object.keys(LIGHTING_PRESETS);
  };

  Engine3D.prototype.applyLightingPreset = function (presetName, overrides) {
    var p = LIGHTING_PRESETS[presetName] || LIGHTING_PRESETS.studio_qc_day;
    var resolvedName = LIGHTING_PRESETS[presetName] ? presetName : 'studio_qc_day';
    this.state.lightingPreset = resolvedName;

    if (!this.scene || !this.lights.key) return;
    var ov = overrides || {};

    this.scene.background.setHex(ov.background !== undefined ? ov.background : p.background);
    if (this.scene.fog) {
      this.scene.fog.color.setHex(ov.fogColor !== undefined ? ov.fogColor : p.fogColor);
      this.scene.fog.density = ov.fogDensity !== undefined ? ov.fogDensity : p.fogDensity;
    }

    this.renderer.toneMappingExposure = ov.exposure !== undefined ? ov.exposure : p.exposure;

    var key = this.lights.key;
    key.color.setHex(p.key.color);
    key.intensity = p.key.intensity;
    key.position.set(p.key.pos[0], p.key.pos[1], p.key.pos[2]);

    this.lights.hemi.color.setHex(p.hemi.skyColor);
    this.lights.hemi.groundColor.setHex(p.hemi.groundColor);
    this.lights.hemi.intensity = p.hemi.intensity;

    this.lights.rim.color.setHex(p.rim.color);
    this.lights.rim.intensity = p.rim.intensity;
    this.lights.rim.position.set(p.rim.pos[0], p.rim.pos[1], p.rim.pos[2]);

    this.lights.fill.color.setHex(p.fill.color);
    this.lights.fill.intensity = p.fill.intensity;
    this.lights.fill.position.set(p.fill.pos[0], p.fill.pos[1], p.fill.pos[2]);

    if (this.bloomPass) {
      this.bloomPass.strength = ov.bloomStrength !== undefined ? ov.bloomStrength : p.bloom.strength;
      this.bloomPass.radius = ov.bloomRadius !== undefined ? ov.bloomRadius : p.bloom.radius;
      this.bloomPass.threshold = ov.bloomThreshold !== undefined ? ov.bloomThreshold : p.bloom.threshold;
    }

    STUDIO.events.emit('engine:lightingChanged', { preset: resolvedName, config: p });
  };

  Engine3D.prototype.lerpLightingPresets = function (fromName, toName, alpha) {
    var a = LIGHTING_PRESETS[fromName] || LIGHTING_PRESETS.studio_qc_day;
    var b = LIGHTING_PRESETS[toName] || LIGHTING_PRESETS.studio_qc_day;
    var t = MathKit.clamp(alpha, 0, 1);
    if (!this.scene || !this.lights.key) return;

    var cA = this._tmpColorA;
    var cB = this._tmpColorB;

    cA.setHex(a.background); cB.setHex(b.background);
    this.scene.background.copy(cA).lerp(cB, t);

    if (this.scene.fog) {
      cA.setHex(a.fogColor); cB.setHex(b.fogColor);
      this.scene.fog.color.copy(cA).lerp(cB, t);
      this.scene.fog.density = MathKit.lerp(a.fogDensity, b.fogDensity, t);
    }

    this.renderer.toneMappingExposure = MathKit.lerp(a.exposure, b.exposure, t);

    cA.setHex(a.key.color); cB.setHex(b.key.color);
    this.lights.key.color.copy(cA).lerp(cB, t);
    this.lights.key.intensity = MathKit.lerp(a.key.intensity, b.key.intensity, t);
    this.lights.key.position.set(
      MathKit.lerp(a.key.pos[0], b.key.pos[0], t),
      MathKit.lerp(a.key.pos[1], b.key.pos[1], t),
      MathKit.lerp(a.key.pos[2], b.key.pos[2], t)
    );

    cA.setHex(a.hemi.skyColor); cB.setHex(b.hemi.skyColor);
    this.lights.hemi.color.copy(cA).lerp(cB, t);
    cA.setHex(a.hemi.groundColor); cB.setHex(b.hemi.groundColor);
    this.lights.hemi.groundColor.copy(cA).lerp(cB, t);
    this.lights.hemi.intensity = MathKit.lerp(a.hemi.intensity, b.hemi.intensity, t);

    cA.setHex(a.rim.color); cB.setHex(b.rim.color);
    this.lights.rim.color.copy(cA).lerp(cB, t);
    this.lights.rim.intensity = MathKit.lerp(a.rim.intensity, b.rim.intensity, t);
    this.lights.rim.position.set(
      MathKit.lerp(a.rim.pos[0], b.rim.pos[0], t),
      MathKit.lerp(a.rim.pos[1], b.rim.pos[1], t),
      MathKit.lerp(a.rim.pos[2], b.rim.pos[2], t)
    );

    cA.setHex(a.fill.color); cB.setHex(b.fill.color);
    this.lights.fill.color.copy(cA).lerp(cB, t);
    this.lights.fill.intensity = MathKit.lerp(a.fill.intensity, b.fill.intensity, t);

    if (this.bloomPass) {
      this.bloomPass.strength = MathKit.lerp(a.bloom.strength, b.bloom.strength, t);
      this.bloomPass.radius = MathKit.lerp(a.bloom.radius, b.bloom.radius, t);
      this.bloomPass.threshold = MathKit.lerp(a.bloom.threshold, b.bloom.threshold, t);
    }
  };

  Engine3D.prototype.getSunInfo = function () {
    var key = this.lights.key;
    var rim = this.lights.rim;
    if (!key) {
      return { dirX: 0.5, dirY: 0.7, dirZ: 0.5, keyColor: '#fff5e0', rimColor: '#99d8ff', intensity: 1.72 };
    }
    this._sunDir.copy(key.position).normalize();
    return {
      dirX: this._sunDir.x,
      dirY: this._sunDir.y,
      dirZ: this._sunDir.z,
      keyColor: '#' + key.color.getHexString(),
      rimColor: rim ? ('#' + rim.color.getHexString()) : '#b8e0ff',
      intensity: key.intensity
    };
  };

  Engine3D.prototype.setBloomEnabled = function (enabled) {
    this.state.bloomEnabled = !!enabled;
    if (this.bloomPass) this.bloomPass.enabled = this.state.bloomEnabled;
    if (this.state.initialized && !this.state.playing) this.renderAt(this.state.time);
  };

  Engine3D.prototype.setGuidesEnabled = function (enabled) {
    this.state.guidesEnabled = !!enabled;
    if (this.state.initialized && !this.state.playing) this.renderAt(this.state.time);
  };

  Engine3D.prototype.setLetterboxEnabled = function (enabled) {
    this.state.letterboxEnabled = !!enabled;
    if (this.state.initialized && !this.state.playing) this.renderAt(this.state.time);
  };

  // --- Active 3D World Management -------------------------------------------
  Engine3D.prototype.unmountWorld = function () {
    if (this.activeWorld) {
      if (typeof this.activeWorld.dispose === 'function') {
        try { this.activeWorld.dispose(this); } catch (e) {}
      }
      if (this.activeWorld.group) {
        this.worldRoot.remove(this.activeWorld.group);
        disposeObject3D(this.activeWorld.group);
      }
      this.activeWorld = null;
      this.activeWorldId = null;
    }
    while (this.worldRoot && this.worldRoot.children.length > 0) {
      var child = this.worldRoot.children[0];
      this.worldRoot.remove(child);
      disposeObject3D(child);
    }
  };

  Engine3D.prototype.mountWorld = function (worldId, config) {
    var def = STUDIO.worlds[worldId];
    if (!def) {
      STUDIO.log('ENGINE', 'World not registered: ' + worldId, 'warn');
      return null;
    }
    this.unmountWorld();

    var instance = null;
    if (typeof def.build === 'function') {
      instance = def.build(this.THREE, this, config || {});
    } else if (typeof def.create === 'function') {
      instance = def.create(this.THREE, this, config || {});
    }

    if (instance && instance.group) {
      this.worldRoot.add(instance.group);
    }
    this.activeWorld = instance || { id: worldId };
    this.activeWorldId = worldId;

    var autoLighting = (config && config.lightingPreset) || def.defaultLighting;
    if (autoLighting && !(config && config.keepCurrentLighting)) {
      this.applyLightingPreset(autoLighting);
    }

    STUDIO.log('ENGINE', 'Mounted 3D World: ' + worldId, 'ok');
    STUDIO.events.emit('engine:worldMounted', { id: worldId, world: this.activeWorld });
    if (!this.state.playing) this.renderAt(this.state.time);
    return this.activeWorld;
  };

  Engine3D.prototype.addActor = function (id, actor) {
    if (!id || !actor) return null;
    if (this.actors.has(id)) this.removeActor(id);
    this.actors.set(id, actor);
    if (actor.group && this.actorRoot) {
      this.actorRoot.add(actor.group);
    }
    STUDIO.events.emit('engine:actorAdded', { id: id, actor: actor });
    return actor;
  };

  Engine3D.prototype.removeActor = function (id) {
    var actor = this.actors.get(id);
    if (!actor) return;
    if (actor.group && this.actorRoot) {
      this.actorRoot.remove(actor.group);
    }
    if (typeof actor.dispose === 'function') {
      try { actor.dispose(); } catch (e) {}
    }
    this.actors.delete(id);
    STUDIO.events.emit('engine:actorRemoved', { id: id });
  };

  Engine3D.prototype.getActor = function (id) {
    return this.actors.get(id) || null;
  };

  Engine3D.prototype.clearActors = function () {
    var keys = Array.from(this.actors.keys());
    for (var i = 0; i < keys.length; i++) this.removeActor(keys[i]);
  };

  Engine3D.prototype.setCameraRig = function (rig) {
    this.cameraRig = rig || null;
    return this.cameraRig;
  };

  Engine3D.prototype.setVFX = function (vfxInstance) {
    if (this.vfx && this.vfx.group && this.vfxRoot) {
      this.vfxRoot.remove(this.vfx.group);
    }
    this.vfx = vfxInstance || null;
    if (this.vfx && this.vfx.group && this.vfxRoot) {
      this.vfxRoot.add(this.vfx.group);
    }
    return this.vfx;
  };

  Engine3D.prototype.setDirectorHook = function (fn) {
    this.directorHook = typeof fn === 'function' ? fn : null;
  };

  Engine3D.prototype.registerOverlayHook = function (id, drawFn, priority) {
    this.unregisterOverlayHook(id);
    this.overlayHooks.push({
      id: id,
      draw: drawFn,
      priority: priority || 50
    });
    this.overlayHooks.sort(function (a, b) { return a.priority - b.priority; });
  };

  Engine3D.prototype.unregisterOverlayHook = function (id) {
    for (var i = this.overlayHooks.length - 1; i >= 0; i--) {
      if (this.overlayHooks[i].id === id) this.overlayHooks.splice(i, 1);
    }
  };

  // --- 2D Composite Overlay Renderer ----------------------------------------
  Engine3D.prototype._renderOverlayToCtx = function (ctx, w, h, timeSec, opts) {
    if (!ctx) return;
    var o = opts || {};
    var cleanThumb = !!o.cleanThumbnail;
    var isLong = this.state.format === '16:9';
    var vCropW = isLong ? Math.round(h * (9 / 16)) : w;
    var zones = {
      width: w,
      height: h,
      format: this.state.format,
      verticalSafeRect: { x: Math.round((w - vCropW) * 0.5), y: 0, w: vCropW, h: h },
      actionSafeMarginX: Math.round(w * 0.05),
      actionSafeMarginY: Math.round(h * 0.05),
      titleSafeMarginX: Math.round(w * 0.10),
      titleSafeMarginY: Math.round(h * 0.10),
      letterboxBarH: isLong ? Math.max(0, Math.round((h - w / 2.39) * 0.5)) : Math.round(h * 0.055)
    };

    ctx.save();
    if (!o.preserveBackground) {
      ctx.clearRect(0, 0, w, h);
    }

    var drawLetterbox = (o.letterbox !== undefined ? o.letterbox : this.state.letterboxEnabled) && !cleanThumb;
    if (drawLetterbox && zones.letterboxBarH > 0) {
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, w, zones.letterboxBarH);
      ctx.fillRect(0, h - zones.letterboxBarH, w, zones.letterboxBarH);
    }

    for (var i = 0; i < this.overlayHooks.length; i++) {
      try {
        this.overlayHooks[i].draw(ctx, w, h, timeSec, {
          engine: this,
          zones: zones,
          cleanThumbnail: cleanThumb,
          exportMode: !!o.exportMode || this.state.exportMode
        });
      } catch (err) {
        STUDIO.log('OVERLAY', 'Hook "' + this.overlayHooks[i].id + '" error: ' + err.message, 'error');
      }
    }

    var drawGuides = (o.guides !== undefined ? o.guides : this.state.guidesEnabled) && !cleanThumb && !this.state.exportMode && !o.exportMode;
    if (drawGuides) {
      this._drawGuides(ctx, w, h, zones);
    }

    ctx.restore();
  };

  Engine3D.prototype._drawGuides = function (ctx, w, h, zones) {
    var scale = Math.max(1, w / 1280);
    ctx.save();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.24)';
    ctx.lineWidth = 1 * scale;
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(w / 3, 0); ctx.lineTo(w / 3, h);
    ctx.moveTo((w * 2) / 3, 0); ctx.lineTo((w * 2) / 3, h);
    ctx.moveTo(0, h / 3); ctx.lineTo(w, h / 3);
    ctx.moveTo(0, (h * 2) / 3); ctx.lineTo(w, (h * 2) / 3);
    ctx.stroke();

    var cx = w * 0.5;
    var cy = h * 0.5;
    var cr = 14 * scale;
    ctx.strokeStyle = 'rgba(255, 215, 110, 0.65)';
    ctx.beginPath();
    ctx.moveTo(cx - cr, cy); ctx.lineTo(cx + cr, cy);
    ctx.moveTo(cx, cy - cr); ctx.lineTo(cx, cy + cr);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(120, 220, 255, 0.35)';
    ctx.setLineDash([6 * scale, 6 * scale]);
    ctx.strokeRect(
      zones.titleSafeMarginX,
      zones.titleSafeMarginY,
      w - zones.titleSafeMarginX * 2,
      h - zones.titleSafeMarginY * 2
    );

    if (this.state.format === '16:9') {
      var vr = zones.verticalSafeRect;
      ctx.strokeStyle = 'rgba(255, 200, 70, 0.78)';
      ctx.lineWidth = 1.6 * scale;
      ctx.setLineDash([10 * scale, 6 * scale]);
      ctx.strokeRect(vr.x, vr.y + 1, vr.w, vr.h - 2);

      ctx.fillStyle = 'rgba(255, 200, 70, 0.9)';
      ctx.font = 'bold ' + Math.round(11 * scale) + 'px system-ui, sans-serif';
      ctx.fillText('9:16 SHORTS SAFE', vr.x + 8 * scale, 18 * scale);
    }

    ctx.restore();
  };

  // ==========================================================================
  // 7. 100% DETERMINISTIC SINGLE-FRAME PIPELINE (`renderAt(timeSec)`)
  // ==========================================================================
  Engine3D.prototype.renderAt = function (timeSec, renderOpts) {
    if (!this.state.initialized) return;
    var opts = renderOpts || {};
    var t = typeof timeSec === 'number' && isFinite(timeSec) ? Math.max(0, timeSec) : 0;
    this.state.time = t;
    this.state.frameCount++;

    if (this.directorHook) {
      try {
        this.directorHook(t, this, opts);
      } catch (err) {
        STUDIO.log('DIRECTOR', err.message, 'error');
      }
    }

    if (this.activeWorld && typeof this.activeWorld.update === 'function') {
      this.activeWorld.update(t, this, opts);
    }

    if (this.cameraRig && typeof this.cameraRig.update === 'function') {
      this.cameraRig.update(t, this, opts);
    }

    var self = this;
    this.actors.forEach(function (actor) {
      if (actor && typeof actor.update === 'function') {
        actor.update(t, self, opts);
      }
    });

    if (this.vfx && typeof this.vfx.update === 'function') {
      this.vfx.update(t, this, opts);
    }

    if (this.composer && !opts.forceDirectRender) {
      this.composer.render();
    } else {
      this.renderer.setRenderTarget(null);
      this.renderer.render(this.scene, this.camera);
    }

    if (!opts.skipLiveOverlay && this.overlayCtx) {
      this._renderOverlayToCtx(
        this.overlayCtx,
        this.overlayCanvas.width,
        this.overlayCanvas.height,
        t,
        opts
      );
    }

    STUDIO.events.emit('engine:frameRendered', { time: t, frame: this.state.frameCount });
  };

  // --- Adreno-Safe Frame Composite (VERIFIED NON-BLACK 4K PNG & MP4!) -------
  Engine3D.prototype.composeFrameToCanvas = function (targetCanvas, timeSec, opts) {
    var o = opts || {};
    var w = targetCanvas.width;
    var h = targetCanvas.height;
    var ctx = targetCanvas.getContext('2d');
    var gl = this.renderer ? this.renderer.getContext() : null;

    // Step 1: Deterministic render at target export resolution
    this.renderAt(timeSec, Object.assign({}, o, {
      exportMode: true,
      skipLiveOverlay: true
    }));
    if (gl && typeof gl.finish === 'function') gl.finish();

    ctx.save();
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(this.webglCanvas, 0, 0, w, h);
    ctx.restore();

    // Step 2: Adreno GPU Safety Check — if 4K HalfFloat EffectComposer FBO returned black,
    // immediately recover with crisp native-4K direct ACESFilmic WebGL render!
    if (isCanvasMostlyBlack(ctx, w, h)) {
      STUDIO.log('EXPORT', 'Post-process FBO exceeded mobile GPU VRAM at ' + w + 'x' + h + ' — rendering crisp direct ACESFilmic 4K frame!', 'warn');
      this.renderAt(timeSec, Object.assign({}, o, {
        exportMode: true,
        skipLiveOverlay: true,
        forceDirectRender: true
      }));
      if (gl && typeof gl.finish === 'function') gl.finish();

      ctx.save();
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(this.webglCanvas, 0, 0, w, h);
      ctx.restore();
    }

    // Step 3: Draw crisp 2D overlays (Subtitles, Tiles, Watermark, 2.39:1 bars) OVER 3D image!
    // CRITICAL: `preserveBackground: true` so overlay NEVER clears our 3D WebGL pixels!
    this._renderOverlayToCtx(ctx, w, h, timeSec, Object.assign({}, o, {
      exportMode: true,
      preserveBackground: true
    }));
    return targetCanvas;
  };

  Engine3D.prototype.beginExportSession = function (width, height) {
    if (!this.state.initialized) return;
    this._savedPlaying = this.state.playing;
    this.pause();
    this.state.exportMode = true;

    // Respect GPU max viewport/renderbuffer limits safely (NEVER dispose shadow map mid-capture!)
    var gl = this.renderer.getContext();
    var maxDims = gl ? gl.getParameter(gl.MAX_VIEWPORT_DIMS) : [4096, 4096];
    var safeW = Math.min(width, (maxDims && maxDims[0]) || 4096);
    var safeH = Math.min(height, (maxDims && maxDims[1]) || 4096);

    this._applyRenderBufferSize(safeW, safeH, 1);
    STUDIO.log('EXPORT', 'Export session started at ' + safeW + 'x' + safeH, 'info');
  };

  Engine3D.prototype.endExportSession = function () {
    if (!this.state.initialized) return;
    this.state.exportMode = false;
    this.resizeToContainer();
    this.renderAt(this.state.time);
    if (this._savedPlaying) {
      this._savedPlaying = false;
      this.play();
    }
    STUDIO.log('EXPORT', 'Export session ended — restored live preview.', 'info');
  };

  // --- Adreno-Safe Lossless 4K PNG Clean Snapshot Exporter (Blob Download!) -
  Engine3D.prototype.capturePNG = function (opts) {
    var o = Object.assign({
      resolution: '4K',
      cleanThumbnail: true,
      time: this.state.time,
      download: true,
      filename: null
    }, opts || {});

    var targetW, targetH;
    var needsSession = o.resolution !== 'preview';
    if (needsSession) {
      var dims = this.getResolutionForPreset(o.resolution, this.state.format);
      targetW = dims.width;
      targetH = dims.height;
      this.beginExportSession(targetW, targetH);
    } else {
      targetW = this.state.width;
      targetH = this.state.height;
    }

    var snapCanvas = document.createElement('canvas');
    snapCanvas.width = targetW;
    snapCanvas.height = targetH;

    try {
      this.composeFrameToCanvas(snapCanvas, o.time, {
        cleanThumbnail: o.cleanThumbnail,
        exportMode: true
      });
    } finally {
      if (needsSession) {
        this.endExportSession();
      }
    }

    if (o.download) {
      var fname = o.filename || (
        'untold_verse_' + this.state.format.replace(':', 'x') + '_' +
        o.resolution + '_t' + o.time.toFixed(2).replace('.', '_') + '.png'
      );

      // Blob download avoids Android Chrome Base64 URL truncation on large 4K PNGs!
      if (typeof snapCanvas.toBlob === 'function') {
        snapCanvas.toBlob(function (blob) {
          if (!blob) {
            STUDIO.log('PNG', 'toBlob returned null — retrying via dataURL.', 'warn');
            var fallbackA = document.createElement('a');
            fallbackA.href = snapCanvas.toDataURL('image/png');
            fallbackA.download = fname;
            document.body.appendChild(fallbackA);
            fallbackA.click();
            document.body.removeChild(fallbackA);
            return;
          }
          var url = URL.createObjectURL(blob);
          var a = document.createElement('a');
          a.href = url;
          a.download = fname;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
          STUDIO.log('PNG', 'Saved verified ' + targetW + 'x' + targetH + ' PNG (' + (blob.size / 1048576).toFixed(2) + ' MB) -> ' + fname, 'ok');
        }, 'image/png');
      } else {
        var a2 = document.createElement('a');
        a2.href = snapCanvas.toDataURL('image/png');
        a2.download = fname;
        document.body.appendChild(a2);
        a2.click();
        document.body.removeChild(a2);
        STUDIO.log('PNG', 'Captured ' + targetW + 'x' + targetH + ' PNG -> ' + fname, 'ok');
      }
    }
    return snapCanvas;
  };

  // --- Playback Transport & FPS Telemetry -----------------------------------
  Engine3D.prototype.play = function () {
    if (this.state.playing || !this.state.initialized) return;
    this.state.playing = true;
    this._lastWallMs = performance.now();
    this._fpsAccumTime = 0;
    this._fpsAccumFrames = 0;

    var self = this;
    function tick(nowMs) {
      if (!self.state.playing) return;
      var dt = Math.min(0.1, Math.max(0, (nowMs - self._lastWallMs) / 1000));
      self._lastWallMs = nowMs;

      var nextTime = self.state.time + dt * self.state.playbackRate;
      if (self.state.duration > 0 && nextTime >= self.state.duration) {
        if (self.state.loop) {
          nextTime = nextTime % self.state.duration;
        } else {
          nextTime = self.state.duration;
          self.renderAt(nextTime);
          self.pause();
          STUDIO.events.emit('engine:ended', { time: nextTime });
          return;
        }
      }

      self.renderAt(nextTime);

      self._fpsAccumTime += dt;
      self._fpsAccumFrames++;
      if (self._fpsAccumTime >= 0.5) {
        self.state.fps = Math.round(self._fpsAccumFrames / self._fpsAccumTime);
        self._fpsAccumTime = 0;
        self._fpsAccumFrames = 0;
        STUDIO.events.emit('engine:fps', self.state.fps);
      }

      self._rafId = global.requestAnimationFrame(tick);
    }

    this._rafId = global.requestAnimationFrame(tick);
    STUDIO.events.emit('engine:play', { time: this.state.time });
  };

  Engine3D.prototype.pause = function () {
    if (!this.state.playing) return;
    this.state.playing = false;
    if (this._rafId) {
      global.cancelAnimationFrame(this._rafId);
      this._rafId = 0;
    }
    STUDIO.events.emit('engine:pause', { time: this.state.time });
  };

  Engine3D.prototype.togglePlay = function () {
    if (this.state.playing) this.pause();
    else this.play();
    return this.state.playing;
  };

  Engine3D.prototype.seek = function (timeSec) {
    var clamped = MathKit.clamp(timeSec || 0, 0, Math.max(0, this.state.duration || 3600));
    this.renderAt(clamped);
    STUDIO.events.emit('engine:seek', { time: clamped });
    return clamped;
  };

  Engine3D.prototype.setDuration = function (durationSec) {
    this.state.duration = Math.max(0.1, Number(durationSec) || 60);
    STUDIO.events.emit('engine:durationChanged', this.state.duration);
  };

  Engine3D.prototype.setLoop = function (loop) {
    this.state.loop = !!loop;
  };

  Engine3D.prototype.setPlaybackRate = function (rate) {
    this.state.playbackRate = MathKit.clamp(Number(rate) || 1, 0.1, 4.0);
  };

  Engine3D.prototype.getFPS = function () {
    return this.state.fps;
  };

  Engine3D.prototype.destroy = function () {
    this.pause();
    if (this._resizeObserver) {
      this._resizeObserver.disconnect();
      this._resizeObserver = null;
    }
    if (this._boundWindowResize) {
      global.removeEventListener('resize', this._boundWindowResize);
      this._boundWindowResize = null;
    }
    this.clearActors();
    this.unmountWorld();
    if (this.composer && typeof this.composer.dispose === 'function') {
      this.composer.dispose();
    }
    if (this.renderer) {
      this.renderer.dispose();
    }
    this.state.initialized = false;
    if (STUDIO.activeEngine === this) STUDIO.activeEngine = null;
    STUDIO.log('ENGINE', 'Engine3D cleanly destroyed.', 'info');
  };

  // ==========================================================================
  // 8. EXPORT & REGISTER MODULE ON `window.UNTOLD_STUDIO`
  // ==========================================================================
  var EngineAPI = {
    Engine3D: Engine3D,
    FORMAT_SPECS: FORMAT_SPECS,
    LIGHTING_PRESETS: LIGHTING_PRESETS,
    MathKit: MathKit,
    disposeObject3D: disposeObject3D,
    disposeMaterial: disposeMaterial,
    createEngine: function (options) {
      return new Engine3D(options);
    }
  };

  STUDIO.Engine3D = Engine3D;
  STUDIO.LIGHTING_PRESETS = LIGHTING_PRESETS;
  STUDIO.FORMAT_SPECS = FORMAT_SPECS;
  STUDIO.disposeObject3D = disposeObject3D;
  STUDIO.registerModule('engine_3d', EngineAPI, { version: '6.1.0', phase: 1 });
})(window);