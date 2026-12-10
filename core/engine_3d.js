/**
 * ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO v5.0
 * FILE 1: core/engine_3d.js
 * ----------------------------------------------------------------------------
 * Master Universal Registry + Three.js r187 Cinema Renderer (WebGL2 + ACES
 * Filmic + Unreal HDR Bloom + PCFShadowMap) + Dual Format (16:9 / 9:16) +
 * Mythological Lighting Presets + Composite HUD/Export Bridge + 4K PNG Capture
 *
 * Compatible with BOTH:
 *  - Acode Local Server (Auto-load)
 *  - MT Manager / Android Chrome content:// (Dynamic File Picker Loader)
 * ============================================================================
 */
(function (global) {
  'use strict';

  // --------------------------------------------------------------------------
  // 1. GLOBAL STUDIO REGISTRY & EVENT BUS (window.UNTOLD_STUDIO)
  // --------------------------------------------------------------------------
  const STUDIO = (global.UNTOLD_STUDIO = global.UNTOLD_STUDIO || {});

  STUDIO.version = '5.0.0-3D';
  STUDIO.brand = 'THE UNTOLD VERSE';
  STUDIO.modules = STUDIO.modules || {};
  STUDIO.worlds = STUDIO.worlds || {};
  STUDIO.characters = STUDIO.characters || {};
  STUDIO.parts = STUDIO.parts || {};
  STUDIO._listeners = STUDIO._listeners || {};
  STUDIO._logs = STUDIO._logs || [];

  STUDIO.on = function (eventName, fn) {
    if (!this._listeners[eventName]) this._listeners[eventName] = [];
    this._listeners[eventName].push(fn);
    return () => this.off(eventName, fn);
  };

  STUDIO.off = function (eventName, fn) {
    const arr = this._listeners[eventName];
    if (!arr) return;
    const idx = arr.indexOf(fn);
    if (idx !== -1) arr.splice(idx, 1);
  };

  STUDIO.emit = function (eventName, payload) {
    const arr = this._listeners[eventName];
    if (!arr) return;
    for (let i = 0; i < arr.length; i++) {
      try {
        arr[i](payload);
      } catch (err) {
        console.error('[UNTOLD_STUDIO event error:', eventName, ']', err);
      }
    }
  };

  STUDIO.log = function (message, level = 'info') {
    const now = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    const ts = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
    const entry = { ts, level, message: String(message) };
    this._logs.push(entry);
    if (this._logs.length > 250) this._logs.shift();
    if (level === 'error') console.error(`[${ts}] ${message}`);
    else if (level === 'warn') console.warn(`[${ts}] ${message}`);
    else console.log(`[${ts}] ${message}`);
    this.emit('telemetry', entry);
    return entry;
  };

  STUDIO.registerWorld = function (id, factoryFn, meta = {}) {
    this.worlds[id] = {
      id,
      name: meta.name || id,
      defaultLighting: meta.defaultLighting || 'studio_neutral',
      meta,
      create: factoryFn
    };
    this.log(`🏛️ 3D World Registered: "${meta.name || id}" (${id})`, 'success');
    this.emit('registry:updated', this.getCounts());
  };

  STUDIO.registerCharacter = function (id, factoryFn, meta = {}) {
    this.characters[id] = {
      id,
      name: meta.name || id,
      forms: meta.forms || ['default'],
      views: meta.views || ['hero'],
      meta,
      create: factoryFn
    };
    this.log(`🧍 Character Rig Registered: "${meta.name || id}" (${id})`, 'success');
    this.emit('registry:updated', this.getCounts());
  };

  STUDIO.registerPart = function (partId, partDef) {
    this.parts[partId] = partDef;
    this.log(`🎞️ Episode Part Registered: "${partDef.title || partId}" (${partId})`, 'success');
    this.emit('registry:updated', this.getCounts());
  };

  STUDIO.getCounts = function () {
    return {
      engineReady: Boolean(this.modules.engine),
      worlds: Object.keys(this.worlds).length,
      characters: Object.keys(this.characters).length,
      parts: Object.keys(this.parts).length
    };
  };

  // --------------------------------------------------------------------------
  // 2. RESOLUTION & DUAL FORMAT MATRIX (16:9 LONG <-> 9:16 SHORT)
  // --------------------------------------------------------------------------
  const RESOLUTION_MATRIX = {
    '16:9': {
      '720p':  { w: 1280, h: 720,  label: '720p HD (1280×720)' },
      '1080p': { w: 1920, h: 1080, label: '1080p Full HD (1920×1080)' },
      '2k':    { w: 2560, h: 1440, label: '2K QHD (2560×1440)' },
      '4k':    { w: 3840, h: 2160, label: '4K UHD (3840×2160)' }
    },
    '9:16': {
      '720p':  { w: 720,  h: 1280, label: '720p Short (720×1280)' },
      '1080p': { w: 1080, h: 1920, label: '1080p Short (1080×1920)' },
      '2k':    { w: 1440, h: 2560, label: '2K Short (1440×2560)' },
      '4k':    { w: 2160, h: 3840, label: '4K Short (2160×3840)' }
    }
  };

  // --------------------------------------------------------------------------
  // 3. MYTHOLOGICAL 3D LIGHTING & ATMOSPHERE PRESETS
  // --------------------------------------------------------------------------
  const LIGHTING_PRESETS = {
    studio_neutral: {
      name: 'Studio Lab Neutral',
      bgColor: 0x0d1220,
      fogColor: 0x0d1220,
      fogDensity: 0.012,
      exposure: 1.08,
      bloomStrength: 0.42,
      bloomRadius: 0.55,
      bloomThreshold: 0.82,
      keyColor: 0xfff3dc,
      keyIntensity: 2.6,
      keyAzimuth: 38,     // degrees (+ right, - left)
      keyElevation: 42,   // degrees above horizon
      rimColor: 0x7cb8ff,
      rimIntensity: 1.35,
      hemiSky: 0x89b4ff,
      hemiGround: 0x2a1f1a,
      hemiIntensity: 0.85,
      accentColor: 0xffb347,
      accentIntensity: 0.6,
      vignette: 0.28,
      gradeTint: 'rgba(255, 210, 140, 0.03)',
      wind: { strength: 0.25, directionX: 1.0, directionZ: 0.1, turbulence: 0.15 }
    },
    swarglok_gold: {
      name: 'Swarglok — Celestial Gold',
      bgColor: 0x1e2b4d,
      fogColor: 0xd9a76a,
      fogDensity: 0.014,
      exposure: 1.15,
      bloomStrength: 0.72,
      bloomRadius: 0.68,
      bloomThreshold: 0.72,
      keyColor: 0xffe09e,
      keyIntensity: 3.1,
      keyAzimuth: 30,
      keyElevation: 48,
      rimColor: 0x8ef0ff,
      rimIntensity: 1.7,
      hemiSky: 0xffe7b8,
      hemiGround: 0x5c3e6b,
      hemiIntensity: 1.15,
      accentColor: 0xffd56b,
      accentIntensity: 1.4,
      vignette: 0.24,
      gradeTint: 'rgba(255, 200, 95, 0.07)',
      wind: { strength: 0.3, directionX: 0.9, directionZ: 0.2, turbulence: 0.12 }
    },
    samudra_sunset: {
      name: 'Samudra Tat — 100 Yojan Sunset',
      bgColor: 0x1a1426,
      fogColor: 0x7c443b,
      fogDensity: 0.016,
      exposure: 1.06,
      bloomStrength: 0.62,
      bloomRadius: 0.6,
      bloomThreshold: 0.75,
      keyColor: 0xff8a47,
      keyIntensity: 3.2,
      keyAzimuth: -52,
      keyElevation: 18,
      rimColor: 0xffb970,
      rimIntensity: 2.1,
      hemiSky: 0x826196,
      hemiGround: 0x162438,
      hemiIntensity: 0.75,
      accentColor: 0xff6b35,
      accentIntensity: 0.9,
      vignette: 0.38,
      gradeTint: 'rgba(255, 115, 50, 0.08)',
      wind: { strength: 0.75, directionX: -1.0, directionZ: 0.25, turbulence: 0.4 }
    },
    megh_monsoon: {
      name: 'Megh Shikhar — Monsoon Peak',
      bgColor: 0x162231,
      fogColor: 0x3b5268,
      fogDensity: 0.022,
      exposure: 1.04,
      bloomStrength: 0.45,
      bloomRadius: 0.55,
      bloomThreshold: 0.8,
      keyColor: 0xd9ecff,
      keyIntensity: 2.4,
      keyAzimuth: 25,
      keyElevation: 55,
      rimColor: 0x99e0ff,
      rimIntensity: 1.85,
      hemiSky: 0x7ea5c4,
      hemiGround: 0x1e2c26,
      hemiIntensity: 0.95,
      accentColor: 0xa6f4ff,
      accentIntensity: 0.7,
      vignette: 0.34,
      gradeTint: 'rgba(95, 165, 220, 0.06)',
      wind: { strength: 0.62, directionX: 1.0, directionZ: -0.15, turbulence: 0.32 }
    },
    sumeru_dawn: {
      name: 'Sumeru Parvat — Golden Dawn',
      bgColor: 0x291d14,
      fogColor: 0xd4964c,
      fogDensity: 0.015,
      exposure: 1.18,
      bloomStrength: 0.78,
      bloomRadius: 0.7,
      bloomThreshold: 0.68,
      keyColor: 0xffcf70,
      keyIntensity: 3.4,
      keyAzimuth: 48,
      keyElevation: 26,
      rimColor: 0xfff0b3,
      rimIntensity: 2.2,
      hemiSky: 0xffd28a,
      hemiGround: 0x4a2f15,
      hemiIntensity: 1.0,
      accentColor: 0xffaa2b,
      accentIntensity: 1.5,
      vignette: 0.26,
      gradeTint: 'rgba(255, 185, 65, 0.09)',
      wind: { strength: 0.35, directionX: 0.85, directionZ: 0.1, turbulence: 0.18 }
    },
    gufa_warm: {
      name: 'Parvatiya Gufa — Sacred Cave Birth',
      bgColor: 0x0c0806,
      fogColor: 0x26180f,
      fogDensity: 0.028,
      exposure: 1.05,
      bloomStrength: 0.75,
      bloomRadius: 0.72,
      bloomThreshold: 0.65,
      keyColor: 0xffd07a,
      keyIntensity: 2.5,
      keyAzimuth: -30,
      keyElevation: 38,
      rimColor: 0xff9d42,
      rimIntensity: 1.9,
      hemiSky: 0x6b4b32,
      hemiGround: 0x1a0e08,
      hemiIntensity: 0.55,
      accentColor: 0xffbf47,
      accentIntensity: 2.4,
      vignette: 0.48,
      gradeTint: 'rgba(255, 165, 65, 0.08)',
      wind: { strength: 0.12, directionX: 0.6, directionZ: 0.05, turbulence: 0.08 }
    },
    divine_vayu: {
      name: 'Pavandev — Celestial Wind Aura',
      bgColor: 0x0e1f2b,
      fogColor: 0x4a7d8c,
      fogDensity: 0.018,
      exposure: 1.14,
      bloomStrength: 0.82,
      bloomRadius: 0.75,
      bloomThreshold: 0.65,
      keyColor: 0xd6fff9,
      keyIntensity: 2.9,
      keyAzimuth: 18,
      keyElevation: 52,
      rimColor: 0x66ffe8,
      rimIntensity: 2.4,
      hemiSky: 0x99f2ea,
      hemiGround: 0x1f3640,
      hemiIntensity: 1.05,
      accentColor: 0x7affea,
      accentIntensity: 2.1,
      vignette: 0.30,
      gradeTint: 'rgba(90, 235, 220, 0.06)',
      wind: { strength: 1.0, directionX: 1.0, directionZ: 0.3, turbulence: 0.55 }
    },
    akash_crimson: {
      name: 'Akash — Rising Crimson Surya',
      bgColor: 0x240b0e,
      fogColor: 0x993524,
      fogDensity: 0.013,
      exposure: 1.16,
      bloomStrength: 0.9,
      bloomRadius: 0.8,
      bloomThreshold: 0.62,
      keyColor: 0xff6a33,
      keyIntensity: 3.6,
      keyAzimuth: 0,
      keyElevation: 22,
      rimColor: 0xffd266,
      rimIntensity: 2.5,
      hemiSky: 0xff7f50,
      hemiGround: 0x261018,
      hemiIntensity: 0.85,
      accentColor: 0xff451a,
      accentIntensity: 2.2,
      vignette: 0.36,
      gradeTint: 'rgba(255, 80, 30, 0.09)',
      wind: { strength: 0.85, directionX: -0.7, directionZ: 0.4, turbulence: 0.45 }
    }
  };

  // Helper: linear interpolation
  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  // Helper: clamp
  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }

  // --------------------------------------------------------------------------
  // 4. MASTER 3D CINEMA ENGINE CLASS
  // --------------------------------------------------------------------------
  class Engine3D {
    constructor(options = {}) {
      const kit = global.THREE_KIT;
      if (!kit || !kit.THREE) {
        throw new Error(
          'THREE_KIT not found! Ensure Three.js r187 is loaded onto window.THREE_KIT before initializing Engine3D.'
        );
      }

      this.THREE = kit.THREE;
      this.kit = kit;

      // Target display canvas (2D Composite Output — displays 3D + Subtitles + Watermark + Bars)
      this.outputCanvas = options.canvas || document.createElement('canvas');
      this.outputCtx = this.outputCanvas.getContext('2d', { alpha: false });

      // Dedicated offscreen WebGL canvas for Three.js r187
      this.webglCanvas = document.createElement('canvas');

      // Dual-format & resolution state
      this.aspectMode = options.aspectMode === '9:16' ? '9:16' : '16:9';
      this.previewQuality = options.previewQuality || '720p';
      this.width = RESOLUTION_MATRIX[this.aspectMode][this.previewQuality].w;
      this.height = RESOLUTION_MATRIX[this.aspectMode][this.previewQuality].h;
      this.previewMaxWidth = options.previewMaxWidth || 1280; // Keeps Android Tablet GPU ultra-smooth
      this.isExporting = false;

      // Cinema Display Flags (mirroring studio UI controls)
      this.flags = {
        letterbox239: false,
        showGuides: false,
        showTiles: true,
        showSubtitles: true,
        showWatermark: true,
        lipSyncEnabled: true,
        cleanThumbnailMode: false,
        bloomEnabled: true,
        shadowsEnabled: true
      };

      // Deterministic Clock State
      this.time = 0;
      this.lastTime = 0;
      this.isPlaying = false;
      this._rafId = null;
      this._playStartPerf = 0;
      this._playStartTime = 0;
      this.duration = 0;
      this.fpsStats = { fps: 60, _frames: 0, _lastCheck: performance.now() };

      // Active Scene Entities
      this.activeWorldId = null;
      this.worldCache = new Map();
      this.actors = new Map(); // id -> Actor3D instance
      this.frameHooks = [];    // Custom callbacks: fn(t, dt, engine)
      this.overlayHooks = [];  // Custom 2D HUD overlays: fn(ctx, w, h, t, engine)

      // Environment / Wind State (shared with Worlds, Actors & VFX)
      this.envState = {
        presetName: 'studio_neutral',
        wind: { strength: 0.25, directionX: 1.0, directionZ: 0.1, turbulence: 0.15 },
        vignette: 0.28,
        gradeTint: 'rgba(255, 210, 140, 0.03)',
        keyAzimuthDeg: 38,
        keyElevationDeg: 42
      };

      // Build Three.js Core
      this._initThree();
      this._initLightingRig();
      this._initPostProcessing();
      this.applyLightingPreset(options.lighting || 'studio_neutral');
      this.setFormat(this.aspectMode, this.previewQuality);

      // Register active instance globally
      STUDIO.modules.engine = this;
      STUDIO.log(
        `⚡ Engine3D Initialized (Three.js r${this.THREE.REVISION} | ${this.aspectMode} ${this.width}×${this.height} | ACES + Bloom)`,
        'success'
      );
      STUDIO.emit('engine:ready', this);
      STUDIO.emit('registry:updated', STUDIO.getCounts());
    }

    // ------------------------------------------------------------------------
    // THREE.JS INITIALIZATION (r187 Safe — PCFShadowMap + ACESFilmic)
    // ------------------------------------------------------------------------
    _initThree() {
      const THREE = this.THREE;

      this.scene = new THREE.Scene();
      this.scene.background = new THREE.Color(0x0d1220);
      this.scene.fog = new THREE.FogExp2(0x0d1220, 0.012);

      // Organize clean hierarchical scene roots
      this.worldRoot = new THREE.Group();
      this.worldRoot.name = 'WORLD_ROOT';
      this.actorRoot = new THREE.Group();
      this.actorRoot.name = 'ACTOR_ROOT';
      this.vfxRoot = new THREE.Group();
      this.vfxRoot.name = 'VFX_ROOT';

      this.scene.add(this.worldRoot);
      this.scene.add(this.actorRoot);
      this.scene.add(this.vfxRoot);

      // Perspective Cinema Camera (Auto-FOV switches between 16:9 and 9:16)
      this.camera = new THREE.PerspectiveCamera(42, this.width / this.height, 0.1, 1200);
      this.camera.position.set(0, 2.2, 9.5);
      this.camera.lookAt(0, 1.8, 0);

      // High-Performance WebGL2 Renderer (Tablet & Desktop Safe)
      this.renderer = new THREE.WebGLRenderer({
        canvas: this.webglCanvas,
        antialias: true,
        powerPreference: 'high-performance',
        preserveDrawingBuffer: true, // Prevents blank frames during 4K PNG / paused capture
        alpha: false
      });

      this.renderer.outputColorSpace = THREE.SRGBColorSpace;
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.08;

      // IMPORTANT (Three.js r186+): PCFSoftShadowMap was removed -> Use PCFShadowMap!
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFShadowMap;

      // Handle Android Chrome backgrounding gracefully
      this.webglCanvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        STUDIO.log('⚠️ WebGL Context Lost (Android memory pressure) — attempting restore...', 'warn');
        this.pause();
      });
      this.webglCanvas.addEventListener('webglcontextrestored', () => {
        STUDIO.log('✅ WebGL Context Restored!', 'success');
        this.renderAt(this.time);
      });
    }

    // ------------------------------------------------------------------------
    // MASTER 3D LIGHTING RIG (Key + Rim + Hemisphere + Accent)
    // ------------------------------------------------------------------------
    _initLightingRig() {
      const THREE = this.THREE;
      this.lightGroup = new THREE.Group();
      this.lightGroup.name = 'CINEMA_LIGHT_RIG';

      // 1. Key Light (Sun / Primary Shadow Caster)
      this.keyLight = new THREE.DirectionalLight(0xfff3dc, 2.6);
      this.keyLight.castShadow = true;
      this.keyLight.shadow.mapSize.set(2048, 2048);
      this.keyLight.shadow.camera.near = 1;
      this.keyLight.shadow.camera.far = 80;
      const d = 16;
      this.keyLight.shadow.camera.left = -d;
      this.keyLight.shadow.camera.right = d;
      this.keyLight.shadow.camera.top = d;
      this.keyLight.shadow.camera.bottom = -d;
      this.keyLight.shadow.bias = -0.0005;
      this.keyLight.shadow.normalBias = 0.025;
      this.lightGroup.add(this.keyLight);
      this.lightGroup.add(this.keyLight.target);

      // 2. Cinema Rim Light (Back-edge separation glow)
      this.rimLight = new THREE.DirectionalLight(0x7cb8ff, 1.35);
      this.rimLight.position.set(-10, 8, -14);
      this.lightGroup.add(this.rimLight);

      // 3. Hemisphere Fill Light (Sky + Ground bounce)
      this.hemiLight = new THREE.HemisphereLight(0x89b4ff, 0x2a1f1a, 0.85);
      this.lightGroup.add(this.hemiLight);

      // 4. Local Accent Light (Cave fire / Divine Aura / Surya bounce)
      this.accentLight = new THREE.PointLight(0xffb347, 0.6, 25, 1.5);
      this.accentLight.position.set(0, 2.8, 2.5);
      this.lightGroup.add(this.accentLight);

      this.scene.add(this.lightGroup);
    }

    // ------------------------------------------------------------------------
    // POST-PROCESSING (EffectComposer + UnrealBloomPass + OutputPass)
    // ------------------------------------------------------------------------
    _initPostProcessing() {
      const { EffectComposer, RenderPass, UnrealBloomPass, OutputPass } = this.kit;
      if (EffectComposer && RenderPass && UnrealBloomPass) {
        this.composer = new EffectComposer(this.renderer);
        this.renderPass = new RenderPass(this.scene, this.camera);
        this.bloomPass = new UnrealBloomPass(
          new this.THREE.Vector2(this.width, this.height),
          0.45,
          0.55,
          0.8
        );
        this.composer.addPass(this.renderPass);
        this.composer.addPass(this.bloomPass);
        if (OutputPass) {
          this.outputPass = new OutputPass();
          this.composer.addPass(this.outputPass);
        }
        this.hasPostProcessing = true;
      } else {
        this.hasPostProcessing = false;
        STUDIO.log('ℹ️ Post-processing addons not attached — using direct WebGLRenderer.', 'warn');
      }
    }

    // ------------------------------------------------------------------------
    // FORMAT & RESOLUTION MANAGEMENT (16:9 LONG <-> 9:16 SHORT + 4K EXPORT)
    // ------------------------------------------------------------------------
    setFormat(aspectMode = '16:9', quality = '720p', isExport = false) {
      const mode = aspectMode === '9:16' ? '9:16' : '16:9';
      const qual = RESOLUTION_MATRIX[mode][quality] ? quality : '720p';
      const spec = RESOLUTION_MATRIX[mode][qual];

      this.aspectMode = mode;
      if (!isExport) this.previewQuality = qual;
      this.isExporting = Boolean(isExport);

      let targetW = spec.w;
      let targetH = spec.h;

      // During interactive preview on tablet, cap internal render width to keep 60fps smooth
      if (!isExport && Math.max(targetW, targetH) > this.previewMaxWidth) {
        const scale = this.previewMaxWidth / Math.max(targetW, targetH);
        targetW = Math.round(targetW * scale);
        targetH = Math.round(targetH * scale);
      }

      this._resizeInternal(targetW, targetH);

      // Auto-FOV adjustment: Portrait 9:16 gets wider vertical FOV so characters stay comfortably framed!
      const baseFov = mode === '9:16' ? 56 : 42;
      this.camera.fov = baseFov;
      this.camera.aspect = targetW / targetH;
      this.camera.updateProjectionMatrix();

      STUDIO.emit('engine:format', {
        aspectMode: this.aspectMode,
        quality: qual,
        width: this.width,
        height: this.height,
        isExport: this.isExporting
      });

      this.renderAt(this.time);
    }

    setExactResolution(width, height, isExport = true) {
      this.isExporting = isExport;
      this._resizeInternal(Math.round(width), Math.round(height));
      this.camera.aspect = this.width / this.height;
      this.camera.fov = this.height > this.width ? 56 : 42;
      this.camera.updateProjectionMatrix();
    }

    _resizeInternal(w, h) {
      this.width = w;
      this.height = h;

      // Always keep pixelRatio = 1 for deterministic 1:1 pixel export & crisp compositing
      this.renderer.setPixelRatio(1);
      this.renderer.setSize(w, h, false);

      this.outputCanvas.width = w;
      this.outputCanvas.height = h;

      if (this.hasPostProcessing && this.composer) {
        this.composer.setPixelRatio(1);
        this.composer.setSize(w, h);
        if (this.bloomPass) {
          this.bloomPass.resolution.set(w, h);
        }
      }
    }

    // ------------------------------------------------------------------------
    // LIGHTING PRESETS & SMOOTH MOOD INTERPOLATION
    // ------------------------------------------------------------------------
    applyLightingPreset(presetId, overrides = {}) {
      const base = LIGHTING_PRESETS[presetId] || LIGHTING_PRESETS.studio_neutral;
      const p = Object.assign({}, base, overrides);
      const THREE = this.THREE;

      this.scene.background.setHex(p.bgColor);
      if (this.scene.fog) {
        this.scene.fog.color.setHex(p.fogColor);
        this.scene.fog.density = p.fogDensity;
      }

      this.renderer.toneMappingExposure = p.exposure;

      if (this.bloomPass) {
        this.bloomPass.strength = p.bloomStrength;
        this.bloomPass.radius = p.bloomRadius;
        this.bloomPass.threshold = p.bloomThreshold;
      }

      // Convert azimuth/elevation to 3D directional vector
      this._positionKeyLight(p.keyAzimuth, p.keyElevation);
      this.keyLight.color.setHex(p.keyColor);
      this.keyLight.intensity = p.keyIntensity;

      // Rim light sits opposite azimuth to separate character silhouettes cleanly
      const rimAzRad = ((p.keyAzimuth + 165) * Math.PI) / 180;
      const rimElRad = (28 * Math.PI) / 180;
      const rDist = 22;
      this.rimLight.position.set(
        Math.sin(rimAzRad) * Math.cos(rimElRad) * rDist,
        Math.sin(rimElRad) * rDist,
        Math.cos(rimAzRad) * Math.cos(rimElRad) * rDist
      );
      this.rimLight.color.setHex(p.rimColor);
      this.rimLight.intensity = p.rimIntensity;

      this.hemiLight.color.setHex(p.hemiSky);
      this.hemiLight.groundColor.setHex(p.hemiGround);
      this.hemiLight.intensity = p.hemiIntensity;

      this.accentLight.color.setHex(p.accentColor);
      this.accentLight.intensity = p.accentIntensity;

      // Update shared envState (consumed by 2.5D Characters + 3D VFX)
      this.envState.presetName = presetId;
      this.envState.keyAzimuthDeg = p.keyAzimuth;
      this.envState.keyElevationDeg = p.keyElevation;
      this.envState.vignette = p.vignette;
      this.envState.gradeTint = p.gradeTint;
      if (p.wind) {
        this.envState.wind = Object.assign({}, p.wind);
      }

      STUDIO.emit('engine:lighting', { presetId, state: this.getLightingState() });
    }

    _positionKeyLight(azimuthDeg, elevationDeg, dist = 26) {
      const az = (azimuthDeg * Math.PI) / 180;
      const el = (elevationDeg * Math.PI) / 180;
      this.keyLight.position.set(
        Math.sin(az) * Math.cos(el) * dist,
        Math.sin(el) * dist,
        Math.cos(az) * Math.cos(el) * dist
      );
      this.keyLight.target.position.set(0, 1.5, 0);
      this.keyLight.target.updateMatrixWorld();
    }

    /**
     * Smoothly blends two lighting presets (t: 0..1) for live cinematic transitions!
     */
    blendLighting(presetIdA, presetIdB, tRaw) {
      const t = clamp(tRaw, 0, 1);
      const a = LIGHTING_PRESETS[presetIdA] || LIGHTING_PRESETS.studio_neutral;
      const b = LIGHTING_PRESETS[presetIdB] || LIGHTING_PRESETS.studio_neutral;
      const THREE = this.THREE;

      const mixHex = (h1, h2) => {
        const c1 = new THREE.Color(h1);
        const c2 = new THREE.Color(h2);
        return c1.lerp(c2, t).getHex();
      };

      this.applyLightingPreset(presetIdA, {
        bgColor: mixHex(a.bgColor, b.bgColor),
        fogColor: mixHex(a.fogColor, b.fogColor),
        fogDensity: lerp(a.fogDensity, b.fogDensity, t),
        exposure: lerp(a.exposure, b.exposure, t),
        bloomStrength: lerp(a.bloomStrength, b.bloomStrength, t),
        bloomRadius: lerp(a.bloomRadius, b.bloomRadius, t),
        bloomThreshold: lerp(a.bloomThreshold, b.bloomThreshold, t),
        keyColor: mixHex(a.keyColor, b.keyColor),
        keyIntensity: lerp(a.keyIntensity, b.keyIntensity, t),
        keyAzimuth: lerp(a.keyAzimuth, b.keyAzimuth, t),
        keyElevation: lerp(a.keyElevation, b.keyElevation, t),
        rimColor: mixHex(a.rimColor, b.rimColor),
        rimIntensity: lerp(a.rimIntensity, b.rimIntensity, t),
        hemiSky: mixHex(a.hemiSky, b.hemiSky),
        hemiGround: mixHex(a.hemiGround, b.hemiGround),
        hemiIntensity: lerp(a.hemiIntensity, b.hemiIntensity, t),
        accentColor: mixHex(a.accentColor, b.accentColor),
        accentIntensity: lerp(a.accentIntensity, b.accentIntensity, t),
        vignette: lerp(a.vignette, b.vignette, t),
        wind: {
          strength: lerp(a.wind.strength, b.wind.strength, t),
          directionX: lerp(a.wind.directionX, b.wind.directionX, t),
          directionZ: lerp(a.wind.directionZ, b.wind.directionZ, t),
          turbulence: lerp(a.wind.turbulence, b.wind.turbulence, t)
        }
      });
    }

    /**
     * Returns unified Lighting & Wind state for 2.5D Characters (Smart Flip + Auto Rim Light!)
     */
    getLightingState() {
      return {
        preset: this.envState.presetName,
        keyColor: '#' + this.keyLight.color.getHexString(),
        keyIntensity: this.keyLight.intensity,
        // Normalized horizontal light side: +1 = light from right, -1 = light from left
        lightDirX: Math.sin((this.envState.keyAzimuthDeg * Math.PI) / 180),
        lightDirY: Math.sin((this.envState.keyElevationDeg * Math.PI) / 180),
        rimColor: '#' + this.rimLight.color.getHexString(),
        rimIntensity: this.rimLight.intensity,
        ambientColor: '#' + this.hemiLight.color.getHexString(),
        ambientIntensity: this.hemiLight.intensity,
        accentColor: '#' + this.accentLight.color.getHexString(),
        accentIntensity: this.accentLight.intensity,
        wind: Object.assign({}, this.envState.wind)
      };
    }

    setWind(strength, directionX = 1, turbulence = 0.25) {
      this.envState.wind.strength = clamp(strength, 0, 2.5);
      this.envState.wind.directionX = clamp(directionX, -1, 1);
      this.envState.wind.turbulence = clamp(turbulence, 0, 1);
    }

    // ------------------------------------------------------------------------
    // 3D WORLD & 2.5D ACTOR SCENE MANAGEMENT
    // ------------------------------------------------------------------------
    setWorld(worldId, worldConfig = {}) {
      // Hide previously active world (kept cached for zero-stutter 4-6s cuts!)
      if (this.activeWorldId && this.worldCache.has(this.activeWorldId)) {
        const prev = this.worldCache.get(this.activeWorldId);
        if (prev && prev.group) prev.group.visible = false;
      }

      if (!worldId) {
        this.activeWorldId = null;
        return null;
      }

      let instance = this.worldCache.get(worldId);
      if (!instance) {
        const entry = STUDIO.worlds[worldId];
        if (!entry) {
          STUDIO.log(`⚠️ World "${worldId}" not registered yet!`, 'warn');
          return null;
        }
        instance = entry.create(this.THREE, this, worldConfig);
        if (instance && instance.group) {
          this.worldRoot.add(instance.group);
        }
        this.worldCache.set(worldId, instance);
      }

      if (instance && instance.group) {
        instance.group.visible = true;
      }
      if (instance && typeof instance.applyConfig === 'function') {
        instance.applyConfig(worldConfig);
      }

      this.activeWorldId = worldId;

      // Auto-apply default world lighting unless disabled
      const metaLighting = STUDIO.worlds[worldId]?.defaultLighting;
      if (worldConfig.lighting) {
        this.applyLightingPreset(worldConfig.lighting);
      } else if (metaLighting && worldConfig.autoLighting !== false) {
        this.applyLightingPreset(metaLighting);
      }

      STUDIO.emit('engine:world', { worldId, instance });
      return instance;
    }

    getActiveWorld() {
      return this.activeWorldId ? this.worldCache.get(this.activeWorldId) : null;
    }

    addActor(id, actorInstance) {
      if (this.actors.has(id)) {
        this.removeActor(id);
      }
      this.actors.set(id, actorInstance);
      if (actorInstance && actorInstance.mesh) {
        this.actorRoot.add(actorInstance.mesh);
      }
      return actorInstance;
    }

    removeActor(id) {
      const actor = this.actors.get(id);
      if (!actor) return;
      if (actor.mesh) this.actorRoot.remove(actor.mesh);
      if (typeof actor.dispose === 'function') actor.dispose();
      this.actors.delete(id);
    }

    clearActors() {
      for (const id of Array.from(this.actors.keys())) {
        this.removeActor(id);
      }
    }

    addFrameHook(fn) {
      if (typeof fn === 'function' && !this.frameHooks.includes(fn)) {
        this.frameHooks.push(fn);
      }
    }

    removeFrameHook(fn) {
      const idx = this.frameHooks.indexOf(fn);
      if (idx !== -1) this.frameHooks.splice(idx, 1);
    }

    addOverlayHook(fn) {
      if (typeof fn === 'function' && !this.overlayHooks.includes(fn)) {
        this.overlayHooks.push(fn);
      }
    }

    // ------------------------------------------------------------------------
    // DETERMINISTIC FRAME RENDERER (Live 60fps + Exact MP4 Export!)
    // ------------------------------------------------------------------------
    renderAt(timeSec, renderOptions = {}) {
      const t = Math.max(0, Number(timeSec) || 0);
      const rawDt = t - this.lastTime;
      const dt = rawDt > 0 && rawDt < 0.15 ? rawDt : 1 / 30;
      this.time = t;
      this.lastTime = t;

      const lightState = this.getLightingState();

      // 1. Run registered Timeline / Episode Director hooks
      for (let i = 0; i < this.frameHooks.length; i++) {
        this.frameHooks[i](t, dt, this);
      }

      // 2. Update Active 3D World
      const activeWorld = this.getActiveWorld();
      if (activeWorld && typeof activeWorld.update === 'function') {
        activeWorld.update(t, dt, lightState, this);
      }

      // 3. Update Cinema Camera Rig (if loaded)
      if (STUDIO.modules.cameraRig && typeof STUDIO.modules.cameraRig.update === 'function') {
        STUDIO.modules.cameraRig.update(t, dt, this);
      }

      // 4. Update all 2.5D Rigged Actors inside 3D World
      this.actors.forEach((actor) => {
        if (actor && actor.visible !== false && typeof actor.update === 'function') {
          actor.update(t, dt, lightState, this.camera);
        }
      });

      // 5. Update 3D Z-Space VFX Engine (if loaded)
      if (STUDIO.modules.vfx && typeof STUDIO.modules.vfx.update === 'function') {
        STUDIO.modules.vfx.update(t, dt, lightState, this);
      }

      // 6. Render 3D Scene (With HDR Bloom or Direct)
      this.renderer.shadowMap.enabled = this.flags.shadowsEnabled;
      if (this.hasPostProcessing && this.flags.bloomEnabled && this.composer) {
        this.composer.render();
      } else {
        this.renderer.render(this.scene, this.camera);
      }

      // 7. Composite onto Master 2D Output Canvas (3D + Grade + Vignette + HUD/Subtitles/Watermark)
      this._compositeFrame(t, renderOptions);
    }

    _compositeFrame(t, renderOptions = {}) {
      const ctx = this.outputCtx;
      const w = this.width;
      const h = this.height;

      // Blit 3D WebGL frame at exact 1:1 resolution
      ctx.save();
      ctx.globalCompositeOperation = 'source-over';
      ctx.drawImage(this.webglCanvas, 0, 0, w, h);

      // Subtle atmospheric film tint
      if (this.envState.gradeTint) {
        ctx.fillStyle = this.envState.gradeTint;
        ctx.fillRect(0, 0, w, h);
      }

      // Cinematic Radial Vignette
      const vig = clamp(this.envState.vignette || 0, 0, 0.85);
      if (vig > 0.01) {
        const grad = ctx.createRadialGradient(
          w * 0.5,
          h * 0.48,
          Math.min(w, h) * 0.3,
          w * 0.5,
          h * 0.5,
          Math.max(w, h) * 0.72
        );
        grad.addColorStop(0, 'rgba(0,0,0,0)');
        grad.addColorStop(1, `rgba(0,0,0,${vig.toFixed(3)})`);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
      }

      const cleanMode = Boolean(renderOptions.cleanThumbnailMode);

      // 2.39:1 Anamorphic Cinema Bars (Landscape only, hidden in Clean 4K Thumbnail Mode)
      if (this.flags.letterbox239 && !cleanMode && this.aspectMode === '16:9') {
        const activeHeight = w / 2.39;
        const barH = Math.max(0, Math.round((h - activeHeight) * 0.5));
        if (barH > 0) {
          ctx.fillStyle = '#000000';
          ctx.fillRect(0, 0, w, barH);
          ctx.fillRect(0, h - barH, w, barH);
        }
      }

      // Cinema UI Overlay (Subtitles, Bilingual Tiles, 4K Vector Watermark)
      if (STUDIO.modules.cinemaUI && typeof STUDIO.modules.cinemaUI.render === 'function') {
        STUDIO.modules.cinemaUI.render(ctx, w, h, t, {
          cleanThumbnailMode: cleanMode,
          flags: this.flags,
          aspectMode: this.aspectMode
        });
      }

      // Custom overlay hooks
      for (let i = 0; i < this.overlayHooks.length; i++) {
        this.overlayHooks[i](ctx, w, h, t, this, cleanMode);
      }

      // Safe-Zone & Rule-of-Thirds Guides (NEVER burned into MP4 Export or Clean PNG!)
      if (this.flags.showGuides && !this.isExporting && !cleanMode) {
        this._drawCompositionGuides(ctx, w, h);
      }

      ctx.restore();
    }

    _drawCompositionGuides(ctx, w, h) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 212, 102, 0.38)';
      ctx.lineWidth = Math.max(1, Math.round(w / 960));
      ctx.setLineDash([6, 6]);

      // Rule of thirds
      ctx.beginPath();
      ctx.moveTo(w / 3, 0); ctx.lineTo(w / 3, h);
      ctx.moveTo((w * 2) / 3, 0); ctx.lineTo((w * 2) / 3, h);
      ctx.moveTo(0, h / 3); ctx.lineTo(w, h / 3);
      ctx.moveTo(0, (h * 2) / 3); ctx.lineTo(w, (h * 2) / 3);
      ctx.stroke();

      // Safe Title Margin (5%)
      ctx.strokeStyle = 'rgba(100, 220, 255, 0.35)';
      ctx.strokeRect(w * 0.05, h * 0.05, w * 0.9, h * 0.9);

      // If in 16:9 mode, show 9:16 Center Shorts Crop Safe Box!
      if (this.aspectMode === '16:9') {
        const shortW = (h * 9) / 16;
        const shortX = (w - shortW) * 0.5;
        ctx.strokeStyle = 'rgba(255, 110, 110, 0.55)';
        ctx.setLineDash([10, 5]);
        ctx.strokeRect(shortX, 0, shortW, h);
        ctx.fillStyle = 'rgba(255, 110, 110, 0.85)';
        ctx.font = `bold ${Math.max(12, Math.round(h * 0.022))}px sans-serif`;
        ctx.fillText('9:16 SHORTS SAFE', shortX + 10, Math.round(h * 0.045));
      }

      ctx.restore();
    }

    // ------------------------------------------------------------------------
    // PLAYBACK LOOP (Audio-Master Sync Ready + Free-Run Fallback)
    // ------------------------------------------------------------------------
    play(externalTimeProvider = null) {
      if (this.isPlaying) return;
      this.isPlaying = true;
      this._externalTimeProvider = externalTimeProvider;
      this._playStartPerf = performance.now();
      this._playStartTime = this.time;

      const tick = (now) => {
        if (!this.isPlaying) return;

        let t;
        if (typeof this._externalTimeProvider === 'function') {
          t = this._externalTimeProvider();
        } else {
          t = this._playStartTime + (now - this._playStartPerf) / 1000;
        }

        if (this.duration > 0 && t >= this.duration) {
          t = this.duration;
          this.renderAt(t);
          this.pause();
          STUDIO.emit('engine:ended', { time: t });
          return;
        }

        this.renderAt(t);
        this._updateFps(now);
        STUDIO.emit('engine:tick', { time: t, fps: this.fpsStats.fps });

        this._rafId = requestAnimationFrame(tick);
      };

      this._rafId = requestAnimationFrame(tick);
      STUDIO.emit('engine:play', { time: this.time });
    }

    pause() {
      if (!this.isPlaying) return;
      this.isPlaying = false;
      if (this._rafId) {
        cancelAnimationFrame(this._rafId);
        this._rafId = null;
      }
      STUDIO.emit('engine:pause', { time: this.time });
    }

    seek(timeSec) {
      const clamped = this.duration > 0 ? clamp(timeSec, 0, this.duration) : Math.max(0, timeSec);
      this._playStartTime = clamped;
      this._playStartPerf = performance.now();
      this.renderAt(clamped);
      STUDIO.emit('engine:seek', { time: clamped });
    }

    _updateFps(now) {
      this.fpsStats._frames++;
      const elapsed = now - this.fpsStats._lastCheck;
      if (elapsed >= 500) {
        this.fpsStats.fps = Math.round((this.fpsStats._frames * 1000) / elapsed);
        this.fpsStats._frames = 0;
        this.fpsStats._lastCheck = now;
      }
    }

    // ------------------------------------------------------------------------
    // CLEAN 4K PNG THUMBNAIL SNAPSHOT (3840×2160 or 2160×3840)
    // ------------------------------------------------------------------------
    async capturePNG(options = {}) {
      const cleanMode =
        options.cleanThumbnailMode !== undefined
          ? options.cleanThumbnailMode
          : this.flags.cleanThumbnailMode;
      const targetQuality = options.quality || (cleanMode ? '4k' : this.previewQuality);
      const spec = RESOLUTION_MATRIX[this.aspectMode][targetQuality] || {
        w: this.width,
        h: this.height
      };

      const prevW = this.width;
      const prevH = this.height;
      const prevExport = this.isExporting;
      const wasPlaying = this.isPlaying;
      if (wasPlaying) this.pause();

      STUDIO.log(
        `📸 Rendering ${cleanMode ? 'CLEAN 4K THUMBNAIL' : 'SNAPSHOT'} (${spec.w}×${spec.h})...`
      );

      this.setExactResolution(spec.w, spec.h, true);
      this.renderAt(this.time, { cleanThumbnailMode: cleanMode });

      const blob = await new Promise((resolve) =>
        this.outputCanvas.toBlob((b) => resolve(b), 'image/png', 1.0)
      );

      // Restore interactive preview resolution cleanly
      this.setExactResolution(prevW, prevH, prevExport);
      this.renderAt(this.time);
      if (wasPlaying) this.play(this._externalTimeProvider);

      STUDIO.log(`✅ PNG Captured (${(blob.size / 1024 / 1024).toFixed(2)} MB)`, 'success');
      return blob;
    }

    dispose() {
      this.pause();
      this.clearActors();
      this.worldCache.forEach((world) => {
        if (world && typeof world.dispose === 'function') world.dispose();
      });
      this.worldCache.clear();
      if (this.composer) this.composer.dispose();
      if (this.renderer) this.renderer.dispose();
      STUDIO.log('🧹 Engine3D Disposed cleanly.');
    }
  }

  // Expose constants & class cleanly on global registry
  STUDIO.RESOLUTION_MATRIX = RESOLUTION_MATRIX;
  STUDIO.LIGHTING_PRESETS = LIGHTING_PRESETS;
  STUDIO.Engine3D = Engine3D;

  STUDIO.log('📦 Module Loaded: core/engine_3d.js (v5.0-3D Ready)');
})(window);
