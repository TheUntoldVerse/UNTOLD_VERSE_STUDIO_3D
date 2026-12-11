/**
 * ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO (v6.4 Cinema Pro)
 * FILE #7: core/vfx_3d.js
 * ----------------------------------------------------------------------------
 * True 3D Z-Space Deterministic Special Effects Engine (ZERO Math.random()!):
 *  7 Real 3D Layers Wrapping Physically BEHIND & IN FRONT of 2.5D Actors:
 *   1. `wind_ribbons`    - 9 Helical 3D-Twisted Multi-Filament Prana Wind Ribbons
 *   2. `pushpa_varsha`   - 180 GPU-Instanced Textured 3D Cupped Lotus & Marigold
 *                          Petals with realistic aerodynamic leaf-pendulum flutter!
 *   3. `divine_embers`   - 220 HDR-Blooming Star-Core Embers with smooth birth/death
 *   4. `volumetric_mist` - 18 Layered 3D Drifting Mountain Mist / Ocean Spray Puffs
 *   5. `god_rays`        - 9 Crepuscular Multi-Streak Diagonal 3D Light Shafts
 *   6. `aura_rings`      - 24-Petal Vedic Padma-Chakra Ground Rings & Rising Halos
 *   7. `cosmic_bolts`    - 3D Jagged Vajra Lightning / Shraap / Sonic Shockwave Arcs
 *  + 10 Art-Directed Mythological Presets + Automatic Smooth Cross-Fading!
 * ============================================================================
 */
(function (global) {
  'use strict';

  var STUDIO = global.UNTOLD_STUDIO;
  if (!STUDIO || !STUDIO.MathKit) {
    throw new Error('UNTOLD_STUDIO: core/engine_3d.js must be loaded before core/vfx_3d.js');
  }
  var M = STUDIO.MathKit;

  var LAYER_KEYS = [
    'wind_ribbons',
    'pushpa_varsha',
    'divine_embers',
    'volumetric_mist',
    'god_rays',
    'aura_rings',
    'cosmic_bolts'
  ];

  // ==========================================================================
  // 1. 10 ART-DIRECTED MYTHOLOGICAL DIRECTOR VFX PRESETS
  // ==========================================================================
  var VFX_PRESETS = {
    none: {
      label: 'None (Clean QC)',
      wind_ribbons: 0,
      pushpa_varsha: 0,
      divine_embers: 0,
      volumetric_mist: 0,
      god_rays: 0,
      aura_rings: 0,
      cosmic_bolts: 0,
      colors: {
        ribbon: 0x98ffe8,
        ember: 0xffd978,
        mist: 0xc9dced,
        ray: 0xffe4a0,
        aura: 0xffd266,
        bolt: 0x80ecff
      }
    },
    swarglok_blessing: {
      label: 'Swarglok Pushpa Varsha (Celestial Lotus Rain)',
      wind_ribbons: 0.30,
      pushpa_varsha: 1.00,
      divine_embers: 0.86,
      volumetric_mist: 0.38,
      god_rays: 0.82,
      aura_rings: 0.44,
      cosmic_bolts: 0,
      colors: {
        ribbon: 0xffe8b8,
        ember: 0xffe294,
        mist: 0xead8ff,
        ray: 0xffecb8,
        aura: 0xffd97a,
        bolt: 0xffe6a3
      }
    },
    vayu_arrival: {
      label: 'Vayudev Divine Prana Wind (Part 5/6)',
      wind_ribbons: 1.00,
      pushpa_varsha: 0.28,
      divine_embers: 0.80,
      volumetric_mist: 0.82,
      god_rays: 0.56,
      aura_rings: 0.92,
      cosmic_bolts: 0,
      colors: {
        ribbon: 0x8efce2,
        ember: 0xc2fff2,
        mist: 0xb8e0ee,
        ray: 0xb4ffed,
        aura: 0x7cf5d6,
        bolt: 0x9effea
      }
    },
    samudra_spray: {
      label: 'Samudra 100-Yojan Ocean Spray (Part 1/2)',
      wind_ribbons: 0.42,
      pushpa_varsha: 0,
      divine_embers: 0.50,
      volumetric_mist: 0.92,
      god_rays: 0.46,
      aura_rings: 0,
      cosmic_bolts: 0,
      colors: {
        ribbon: 0xffcc94,
        ember: 0xffae58,
        mist: 0xa2c8e0,
        ray: 0xffb86c,
        aura: 0xffb454,
        bolt: 0xffc278
      }
    },
    sumeru_radiance: {
      label: 'Sumeru Solar Gold Splendor (Part 4)',
      wind_ribbons: 0.24,
      pushpa_varsha: 0.56,
      divine_embers: 0.90,
      volumetric_mist: 0.28,
      god_rays: 0.95,
      aura_rings: 0.45,
      cosmic_bolts: 0,
      colors: {
        ribbon: 0xffe48c,
        ember: 0xffda6e,
        mist: 0xffe8be,
        ray: 0xffe288,
        aura: 0xffce52,
        bolt: 0xffe082
      }
    },
    gufa_sanctum: {
      label: 'Gufa Sacred Newborn Birth (Part 7)',
      wind_ribbons: 0.18,
      pushpa_varsha: 0.50,
      divine_embers: 0.92,
      volumetric_mist: 0.35,
      god_rays: 1.00,
      aura_rings: 0.85,
      cosmic_bolts: 0,
      colors: {
        ribbon: 0xffe296,
        ember: 0xffd468,
        mist: 0xdeb892,
        ray: 0xffde94,
        aura: 0xffd462,
        bolt: 0xffe28a
      }
    },
    hanuman_awakening: {
      label: 'Mahabali Awakening Power Surge (Part 2/7)',
      wind_ribbons: 0.96,
      pushpa_varsha: 0,
      divine_embers: 1.00,
      volumetric_mist: 0.45,
      god_rays: 0.75,
      aura_rings: 1.00,
      cosmic_bolts: 0.65,
      colors: {
        ribbon: 0xffb84d,
        ember: 0xffce5c,
        mist: 0xdca97e,
        ray: 0xffcf70,
        aura: 0xff9e2c,
        bolt: 0xffc857
      }
    },
    surya_chhalang: {
      label: 'Surya Chhalang Skyward Leap (Part 7 / Ep 2)',
      wind_ribbons: 1.00,
      pushpa_varsha: 0,
      divine_embers: 1.00,
      volumetric_mist: 0.60,
      god_rays: 1.00,
      aura_rings: 0.72,
      cosmic_bolts: 0.55,
      colors: {
        ribbon: 0xff964c,
        ember: 0xffbe54,
        mist: 0xffca9e,
        ray: 0xff9046,
        aura: 0xff7430,
        bolt: 0xffb347
      }
    },
    shraap_eclipse: {
      label: 'Shraap Celestial Eclipse (Part 3 Curse)',
      wind_ribbons: 0.52,
      pushpa_varsha: 0.25,
      divine_embers: 0.45,
      volumetric_mist: 0.85,
      god_rays: 0.32,
      aura_rings: 0.40,
      cosmic_bolts: 0.78,
      colors: {
        ribbon: 0xc87aff,
        ember: 0xff6b8b,
        mist: 0x4b3366,
        ray: 0xb566ff,
        aura: 0xd94b78,
        bolt: 0xff4d79
      }
    },
    vajra_thunder: {
      label: 'Indra Amogh Vajra Thunder (Part 7 / Ep 2)',
      wind_ribbons: 0.95,
      pushpa_varsha: 0,
      divine_embers: 0.96,
      volumetric_mist: 0.88,
      god_rays: 0.65,
      aura_rings: 0.90,
      cosmic_bolts: 1.00,
      colors: {
        ribbon: 0x99ebff,
        ember: 0xffe484,
        mist: 0x5c7699,
        ray: 0xb8f2ff,
        aura: 0x70e0ff,
        bolt: 0xb8f6ff
      }
    }
  };

  // ==========================================================================
  // 2. HIGH-DETAIL PROCEDURAL VFX TEXTURES (GENERATED ONCE, DETERMINISTIC!)
  // ==========================================================================
  var _texCache = Object.create(null);

  function markShared(tex, THREE) {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    tex.__studioShared = true;
    return tex;
  }

  // Painted Velvety Lotus Petal Texture (`128x128` with veins & golden stem base!)
  function getLotusPetalTexture(THREE) {
    if (_texCache.lotusPetal) return _texCache.lotusPetal;
    var c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    var ctx = c.getContext('2d');

    ctx.save();
    ctx.translate(64, 68);

    // Sculpted lotus-petal silhouette path
    ctx.beginPath();
    ctx.moveTo(0, 52); // stem base
    ctx.bezierCurveTo(-48, 36, -58, -18, -22, -46);
    ctx.quadraticCurveTo(0, -62, 0, -62);
    ctx.quadraticCurveTo(0, -62, 22, -46);
    ctx.bezierCurveTo(58, -18, 48, 36, 0, 52);
    ctx.closePath();

    // Velvety gradient (warm golden stem -> luminous white-tinted body -> soft tip)
    var pg = ctx.createLinearGradient(0, 52, 0, -62);
    pg.addColorStop(0.00, 'rgba(255, 232, 140, 0.98)');
    pg.addColorStop(0.24, 'rgba(255, 245, 248, 1.0)');
    pg.addColorStop(0.75, 'rgba(255, 255, 255, 1.0)');
    pg.addColorStop(1.00, 'rgba(255, 230, 240, 0.96)');
    ctx.fillStyle = pg;
    ctx.fill();

    // Clip delicate organic petal veins inside petal
    ctx.clip();
    var rg = ctx.createRadialGradient(0, 0, 6, 0, -8, 56);
    rg.addColorStop(0.0, 'rgba(255, 255, 255, 0.35)');
    rg.addColorStop(0.7, 'rgba(220, 180, 200, 0.0)');
    rg.addColorStop(1.0, 'rgba(160, 90, 120, 0.28)');
    ctx.fillStyle = rg;
    ctx.fillRect(-64, -64, 128, 128);

    ctx.strokeStyle = 'rgba(210, 130, 160, 0.32)';
    ctx.lineWidth = 1.3;
    for (var v = -3; v <= 3; v++) {
      ctx.beginPath();
      ctx.moveTo(0, 48);
      ctx.quadraticCurveTo(v * 14, 4, v * 11, -54 + Math.abs(v) * 6);
      ctx.stroke();
    }
    ctx.restore();

    _texCache.lotusPetal = markShared(new THREE.CanvasTexture(c), THREE);
    return _texCache.lotusPetal;
  }

  // Star-Core HDR Ember Sprite (`64x64`)
  function getEmberTexture(THREE) {
    if (_texCache.ember) return _texCache.ember;
    var c = document.createElement('canvas');
    c.width = 64; c.height = 64;
    var ctx = c.getContext('2d');
    var g = ctx.createRadialGradient(32, 32, 1, 32, 32, 30);
    g.addColorStop(0.00, 'rgba(255, 255, 255, 1.0)');
    g.addColorStop(0.22, 'rgba(255, 248, 210, 0.95)');
    g.addColorStop(0.55, 'rgba(255, 205, 115, 0.40)');
    g.addColorStop(1.00, 'rgba(255, 160, 60, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);

    // Subtle 4-point cinema sparkle flare
    ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.beginPath();
    ctx.ellipse(32, 32, 22, 1.8, 0, 0, M.TAU);
    ctx.ellipse(32, 32, 1.8, 22, 0, 0, M.TAU);
    ctx.fill();

    _texCache.ember = markShared(new THREE.CanvasTexture(c), THREE);
    return _texCache.ember;
  }

  function getMistTexture(THREE) {
    if (_texCache.mist) return _texCache.mist;
    var c = document.createElement('canvas');
    c.width = 256; c.height = 128;
    var ctx = c.getContext('2d');
    var rng = M.mulberry32(7731);
    for (var i = 0; i < 16; i++) {
      var px = 50 + rng() * 156;
      var py = 34 + rng() * 60;
      var rad = 26 + rng() * 36;
      var g = ctx.createRadialGradient(px, py, 2, px, py, rad);
      g.addColorStop(0.0, 'rgba(255, 255, 255, 0.25)');
      g.addColorStop(0.55, 'rgba(255, 255, 255, 0.11)');
      g.addColorStop(1.0, 'rgba(255, 255, 255, 0.0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(px, py, rad, 0, M.TAU);
      ctx.fill();
    }
    _texCache.mist = markShared(new THREE.CanvasTexture(c), THREE);
    return _texCache.mist;
  }

  // Multi-Streak Crepuscular God-Ray Shaft Texture (`128x256`)
  function getGodRayTexture(THREE) {
    if (_texCache.godRay) return _texCache.godRay;
    var c = document.createElement('canvas');
    c.width = 128; c.height = 256;
    var ctx = c.getContext('2d');

    var vg = ctx.createLinearGradient(0, 0, 0, 256);
    vg.addColorStop(0.00, 'rgba(255, 255, 255, 0.0)');
    vg.addColorStop(0.16, 'rgba(255, 255, 255, 0.90)');
    vg.addColorStop(0.66, 'rgba(255, 255, 255, 0.42)');
    vg.addColorStop(1.00, 'rgba(255, 255, 255, 0.0)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, 128, 256);

    ctx.globalCompositeOperation = 'destination-in';
    var hg = ctx.createLinearGradient(0, 0, 128, 0);
    hg.addColorStop(0.00, 'rgba(255, 255, 255, 0.0)');
    hg.addColorStop(0.22, 'rgba(255, 255, 255, 0.55)');
    hg.addColorStop(0.38, 'rgba(255, 255, 255, 0.95)');
    hg.addColorStop(0.50, 'rgba(255, 255, 255, 0.65)');
    hg.addColorStop(0.64, 'rgba(255, 255, 255, 1.0)');
    hg.addColorStop(0.78, 'rgba(255, 255, 255, 0.50)');
    hg.addColorStop(1.00, 'rgba(255, 255, 255, 0.0)');
    ctx.fillStyle = hg;
    ctx.fillRect(0, 0, 128, 256);
    ctx.globalCompositeOperation = 'source-over';

    _texCache.godRay = markShared(new THREE.CanvasTexture(c), THREE);
    return _texCache.godRay;
  }

  // 24-Petal Vedic Padma-Chakra Mandala Ring Texture (`256x256`)
  function getAuraRingTexture(THREE) {
    if (_texCache.auraRing) return _texCache.auraRing;
    var c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    var ctx = c.getContext('2d');
    var cx = 128, cy = 128;

    var rg = ctx.createRadialGradient(cx, cy, 68, cx, cy, 125);
    rg.addColorStop(0.00, 'rgba(255, 255, 255, 0.0)');
    rg.addColorStop(0.36, 'rgba(255, 255, 255, 0.18)');
    rg.addColorStop(0.62, 'rgba(255, 255, 255, 0.95)');
    rg.addColorStop(0.78, 'rgba(255, 255, 255, 0.36)');
    rg.addColorStop(1.00, 'rgba(255, 255, 255, 0.0)');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, 256, 256);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(cx, cy, 96, 0, M.TAU);
    ctx.arc(cx, cy, 80, 0, M.TAU);
    ctx.stroke();

    // 24 Carved Vedic Lotus Petals around the Chakra ring
    ctx.lineWidth = 1.5;
    var petals = 24;
    for (var i = 0; i < petals; i++) {
      var a1 = (i / petals) * M.TAU;
      var aMid = ((i + 0.5) / petals) * M.TAU;
      var a2 = ((i + 1) / petals) * M.TAU;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a1) * 80, cy + Math.sin(a1) * 80);
      ctx.quadraticCurveTo(cx + Math.cos(aMid) * 116, cy + Math.sin(aMid) * 116, cx + Math.cos(a2) * 80, cy + Math.sin(a2) * 80);
      ctx.stroke();
    }

    _texCache.auraRing = markShared(new THREE.CanvasTexture(c), THREE);
    return _texCache.auraRing;
  }

  // Multi-Filament Silky Prana Wind Ribbon Texture (`256x64`)
  function getWindRibbonTexture(THREE) {
    if (_texCache.windRibbon) return _texCache.windRibbon;
    var c = document.createElement('canvas');
    c.width = 256; c.height = 64;
    var ctx = c.getContext('2d');

    var lg = ctx.createLinearGradient(0, 0, 256, 0);
    lg.addColorStop(0.00, 'rgba(255, 255, 255, 0.0)');
    lg.addColorStop(0.14, 'rgba(255, 255, 255, 0.92)');
    lg.addColorStop(0.55, 'rgba(255, 255, 255, 1.0)');
    lg.addColorStop(0.86, 'rgba(255, 255, 255, 0.76)');
    lg.addColorStop(1.00, 'rgba(255, 255, 255, 0.0)');
    ctx.fillStyle = lg;
    ctx.fillRect(0, 0, 256, 64);

    // 3 Silky parallel wind filaments inside each ribbon
    ctx.globalCompositeOperation = 'destination-in';
    var tg = ctx.createLinearGradient(0, 0, 0, 64);
    tg.addColorStop(0.00, 'rgba(255, 255, 255, 0.0)');
    tg.addColorStop(0.18, 'rgba(255, 255, 255, 0.72)');
    tg.addColorStop(0.32, 'rgba(255, 255, 255, 0.30)');
    tg.addColorStop(0.50, 'rgba(255, 255, 255, 1.0)');
    tg.addColorStop(0.68, 'rgba(255, 255, 255, 0.30)');
    tg.addColorStop(0.82, 'rgba(255, 255, 255, 0.72)');
    tg.addColorStop(1.00, 'rgba(255, 255, 255, 0.0)');
    ctx.fillStyle = tg;
    ctx.fillRect(0, 0, 256, 64);
    ctx.globalCompositeOperation = 'source-over';

    _texCache.windRibbon = markShared(new THREE.CanvasTexture(c), THREE);
    return _texCache.windRibbon;
  }

  // Smoothly Curved 9-Vertex 3D Cupped Lotus Petal Geometry with UVs!
  function createPetalGeometry(THREE) {
    var geo = new THREE.BufferGeometry();
    // 3x3 curved grid forming a natural spoon-cupped lotus petal
    var verts = new Float32Array([
      -0.06, -0.10,  0.010,   0.00, -0.11,  0.000,   0.06, -0.10,  0.010, // row 0: stem base
      -0.09,  0.00,  0.028,   0.00,  0.00, -0.016,   0.09,  0.00,  0.028, // row 1: cupped belly
      -0.05,  0.10,  0.008,   0.00,  0.13, -0.020,   0.05,  0.10,  0.008  // row 2: curled tip
    ]);
    var uvs = new Float32Array([
      0.15, 0.08,   0.50, 0.05,   0.85, 0.08,
      0.04, 0.52,   0.50, 0.52,   0.96, 0.52,
      0.20, 0.92,   0.50, 0.98,   0.80, 0.92
    ]);
    var indices = [
      0, 1, 4,   0, 4, 3,
      1, 2, 5,   1, 5, 4,
      3, 4, 7,   3, 7, 6,
      4, 5, 8,   4, 8, 7
    ];
    geo.setAttribute('position', new THREE.BufferAttribute(verts, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }

  // ==========================================================================
  // 3. VFX 3D MASTER CLASS
  // ==========================================================================
  function VFX3D(engine, options) {
    var THREE = (engine && engine.THREE) || (global.THREE_KIT && global.THREE_KIT.THREE);
    if (!THREE) {
      throw new Error('UNTOLD_STUDIO: THREE is required to instantiate VFX3D.');
    }

    this.THREE = THREE;
    this.engine = engine || null;
    this.seed = (options && options.seed) || 1080;

    this.group = new THREE.Group();
    this.group.name = 'VFX_3D_ROOT';

    this.focusPos = { x: 0, y: 0, z: 0 };
    this.groundY = 0;
    this.airLiftY = 0;
    this.trackActorId = null;
    this.windX = -0.6;
    this.windSpeed = 1.0;

    this.presetName = 'none';
    this.layers = {
      wind_ribbons: 0,
      pushpa_varsha: 0,
      divine_embers: 0,
      volumetric_mist: 0,
      god_rays: 0,
      aura_rings: 0,
      cosmic_bolts: 0
    };
    this.colors = Object.assign({}, VFX_PRESETS.none.colors);

    // Smooth Preset Cross-Fade State
    this._transition = null;
    this._liveCrossFade = null;

    this._dummy = new THREE.Object3D();
    this._tmpColor = new THREE.Color();
    this._tmpColorB = new THREE.Color();
    this._disposed = false;

    // Build all 7 true 3D Z-space layers
    this._buildWindRibbons();
    this._buildPushpaVarsha();
    this._buildDivineEmbers();
    this._buildVolumetricMist();
    this._buildGodRays();
    this._buildAuraRings();
    this._buildCosmicBolts();

    this.setPreset((options && options.preset) || 'none', { immediate: true });
  }

  // --- Layer 1: 9 Helical 3D-Twisted Multi-Filament Wind Ribbons ------------
  VFX3D.prototype._buildWindRibbons = function () {
    var THREE = this.THREE;
    var rng = M.mulberry32(this.seed + 101);
    var grp = new THREE.Group();
    grp.name = 'VFX_WIND_RIBBONS';
    var tex = getWindRibbonTexture(THREE);

    var SEGS = 46;
    var COUNT = 9;
    this._ribbons = [];

    for (var r = 0; r < COUNT; r++) {
      var geo = new THREE.BufferGeometry();
      var positions = new Float32Array((SEGS + 1) * 2 * 3);
      var uvs = new Float32Array((SEGS + 1) * 2 * 2);
      var indices = [];

      for (var i = 0; i <= SEGS; i++) {
        var u = i / SEGS;
        uvs[i * 4 + 0] = u; uvs[i * 4 + 1] = 0;
        uvs[i * 4 + 2] = u; uvs[i * 4 + 3] = 1;
        if (i < SEGS) {
          var a = i * 2;
          var b = a + 1;
          var c = a + 2;
          var d = a + 3;
          indices.push(a, c, b, b, c, d);
        }
      }

      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
      geo.setIndex(indices);

      var mat = new THREE.MeshBasicMaterial({
        map: tex,
        color: new THREE.Color(this.colors.ribbon),
        transparent: true,
        opacity: 0.65,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide
      });

      var mesh = new THREE.Mesh(geo, mat);
      mesh.frustumCulled = false;
      mesh.renderOrder = 4;
      grp.add(mesh);

      var isInner = r < 4;
      this._ribbons.push({
        mesh: mesh,
        geo: geo,
        mat: mat,
        segs: SEGS,
        radius: isInner ? (0.90 + rng() * 0.65) : (1.55 + rng() * 1.25),
        baseY: 0.40 + (r / COUNT) * 2.55,
        riseSpan: 0.95 + rng() * 1.45,
        arcLen: 2.8 + rng() * 2.3,
        speed: (1.25 + rng() * 1.15) * (r % 2 === 0 ? 1 : -0.85),
        phase: rng() * M.TAU,
        width: 0.095 + rng() * 0.12,
        waveAmp: 0.12 + rng() * 0.15,
        twistFreq: 2.4 + rng() * 1.8
      });
    }

    this._ribbonGroup = grp;
    this.group.add(grp);
  };

  VFX3D.prototype._updateWindRibbons = function (t, intensity) {
    var grp = this._ribbonGroup;
    if (intensity <= 0.005) {
      grp.visible = false;
      return;
    }
    grp.visible = true;
    var fx = this.focusPos.x;
    var fy = this.focusPos.y;
    var fz = this.focusPos.z;
    var spdScale = this.windSpeed;

    for (var r = 0; r < this._ribbons.length; r++) {
      var rb = this._ribbons[r];
      rb.mat.color.setHex(this.colors.ribbon);
      rb.mat.opacity = M.clamp(0.64 * intensity, 0, 0.95);

      var posArr = rb.geo.attributes.position.array;
      var segs = rb.segs;
      var headAngle = rb.phase + t * rb.speed * spdScale;

      for (var i = 0; i <= segs; i++) {
        var u = i / segs;
        var ang = headAngle - u * rb.arcLen;
        var radPulse = rb.radius + Math.sin(t * 1.6 + u * 4.5 + rb.phase) * 0.18;

        var cosA = Math.cos(ang);
        var sinA = Math.sin(ang);
        var cx = fx + cosA * radPulse;
        var cz = fz + sinA * radPulse;
        var cy = fy + rb.baseY + (u - 0.5) * rb.riseSpan + Math.sin(ang * 2.0 + t * 2.2) * rb.waveAmp;

        var taper = Math.sin(u * Math.PI);
        var hw = rb.width * (0.26 + 0.74 * taper);

        // 3D Helical Banking & Radial Twist (prevents edge-on paper-thin disappearance!)
        var twist = u * rb.twistFreq + t * 1.8 + rb.phase;
        var bankR = Math.sin(twist) * 0.55;
        var bankY = Math.cos(twist);
        var ox = cosA * bankR * hw;
        var oy = bankY * hw;
        var oz = sinA * bankR * hw;

        var idx = i * 6;
        posArr[idx + 0] = cx + ox;
        posArr[idx + 1] = cy + oy;
        posArr[idx + 2] = cz + oz;

        posArr[idx + 3] = cx - ox;
        posArr[idx + 4] = cy - oy;
        posArr[idx + 5] = cz - oz;
      }
      rb.geo.attributes.position.needsUpdate = true;
    }
  };

  // --- Layer 2: 180 Textured 3D Cupped Lotus Petals (`pushpa_varsha`) -------
  VFX3D.prototype._buildPushpaVarsha = function () {
    var THREE = this.THREE;
    var rng = M.mulberry32(this.seed + 202);
    var COUNT = 180;
    var geo = createPetalGeometry(THREE);
    var mat = new THREE.MeshBasicMaterial({
      map: getLotusPetalTexture(THREE),
      color: 0xffffff,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.96,
      alphaTest: 0.08,
      depthWrite: false
    });

    var inst = new THREE.InstancedMesh(geo, mat, COUNT);
    inst.name = 'VFX_PUSHPA_VARSHA';
    inst.frustumCulled = false;
    inst.renderOrder = 3;

    // Rich Indian Pushpa palette: Kamal Pink, Rose Lotus, Kesari Marigold, Golden Parijat, Ivory Mogra
    var petalPalette = [0xff8eb8, 0xff5c96, 0xffb62e, 0xffe066, 0xfff2e2, 0xff77a8];
    this._petalData = [];

    for (var i = 0; i < COUNT; i++) {
      var colHex = petalPalette[Math.floor(rng() * petalPalette.length)];
      this._tmpColor.setHex(colHex);
      inst.setColorAt(i, this._tmpColor);

      var z0 = -3.8 + rng() * 7.3; // Spans behind (-3.8m) to foreground (+3.5m)
      var isForeground = z0 > 2.1;

      this._petalData.push({
        x0: (rng() - 0.5) * 14.5,
        y0: rng() * 9.5,
        z0: z0,
        fallSpeed: 0.55 + rng() * 0.78,
        swayAmp: 0.42 + rng() * 0.65,
        swayFreq: 1.15 + rng() * 1.45,
        phase: rng() * M.TAU,
        yawSpeed: (rng() - 0.5) * 1.4,
        flutterFreq: 2.2 + rng() * 2.4,
        scale: (isForeground ? 1.35 : 0.95) + rng() * 0.72
      });
    }
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;

    this._petalMesh = inst;
    this._petalMat = mat;
    this._petalCount = COUNT;
    this.group.add(inst);
  };

  VFX3D.prototype._updatePushpaVarsha = function (t, intensity) {
    var inst = this._petalMesh;
    if (intensity <= 0.005) {
      inst.visible = false;
      return;
    }
    inst.visible = true;
    this._petalMat.opacity = M.clamp(0.96 * Math.min(1, intensity * 1.15), 0, 0.98);

    var activeCount = Math.max(12, Math.round(this._petalCount * M.clamp(intensity, 0.1, 1.0)));
    var dummy = this._dummy;
    var spanY = 9.5;
    var windDrift = this.windX * 0.58;

    for (var i = 0; i < this._petalCount; i++) {
      if (i >= activeCount) {
        dummy.scale.set(0, 0, 0);
        dummy.updateMatrix();
        inst.setMatrixAt(i, dummy.matrix);
        continue;
      }
      var d = this._petalData[i];
      var y = ((d.y0 - t * d.fallSpeed) % spanY + spanY) % spanY - 0.25;

      // Realistic Aerodynamic Leaf-Pendulum Glide & Rocking!
      var swingArg = t * d.swayFreq + d.phase;
      var glideX = Math.sin(swingArg) * d.swayAmp;
      var x = d.x0 + glideX + windDrift * ((spanY - y) * 0.36);
      x = ((x + 7.5) % 15.0 + 15.0) % 15.0 - 7.5;
      var z = d.z0 + Math.cos(swingArg * 0.75) * 0.32;

      var edgeFade = M.smoothstep(-0.25, 0.55, y) * M.smoothstep(9.25, 7.8, y);
      var sc = d.scale * edgeFade;

      // Natural leaf banking (tilts into the direction of horizontal glide!)
      var bankZ = -Math.cos(swingArg) * 0.65;
      var pitchX = 0.42 + Math.sin(t * d.flutterFreq + d.phase) * 0.45;
      var yawY = d.phase + t * d.yawSpeed + Math.sin(swingArg * 0.5) * 0.5;

      dummy.position.set(x + this.focusPos.x * 0.35, y, z + this.focusPos.z * 0.35);
      dummy.rotation.set(pitchX, yawY, bankZ);
      dummy.scale.set(sc, sc, sc);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
  };

  // --- Layer 3: 220 HDR-Blooming Star-Core Embers (`divine_embers`) ---------
  VFX3D.prototype._buildDivineEmbers = function () {
    var THREE = this.THREE;
    var rng = M.mulberry32(this.seed + 303);
    var COUNT = 220;
    var geo = new THREE.BufferGeometry();
    var pos = new Float32Array(COUNT * 3);
    this._emberData = [];

    for (var i = 0; i < COUNT; i++) {
      this._emberData.push({
        x0: (rng() - 0.5) * 14.0,
        y0: rng() * 7.4,
        z0: -4.2 + rng() * 7.6,
        riseSpeed: 0.26 + rng() * 0.62,
        orbitR: 0.20 + rng() * 0.58,
        freq: 0.65 + rng() * 1.35,
        phase: rng() * M.TAU
      });
    }

    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    var mat = new THREE.PointsMaterial({
      map: getEmberTexture(THREE),
      color: new THREE.Color(this.colors.ember),
      size: 0.26,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.90,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    var pts = new THREE.Points(geo, mat);
    pts.name = 'VFX_DIVINE_EMBERS';
    pts.frustumCulled = false;
    pts.renderOrder = 4;

    this._emberPoints = pts;
    this._emberGeo = geo;
    this._emberMat = mat;
    this._emberCount = COUNT;
    this.group.add(pts);
  };

  VFX3D.prototype._updateDivineEmbers = function (t, intensity) {
    var pts = this._emberPoints;
    if (intensity <= 0.005) {
      pts.visible = false;
      return;
    }
    pts.visible = true;
    this._emberMat.color.setHex(this.colors.ember);
    this._emberMat.opacity = M.clamp(0.90 * intensity, 0, 1.0);
    this._emberMat.size = 0.22 + 0.09 * intensity;

    var arr = this._emberGeo.attributes.position.array;
    var spanY = 7.4;
    var activeCount = Math.round(this._emberCount * M.clamp(intensity, 0.15, 1.0));

    for (var i = 0; i < this._emberCount; i++) {
      var idx = i * 3;
      if (i >= activeCount) {
        arr[idx] = 0; arr[idx + 1] = -999; arr[idx + 2] = 0;
        continue;
      }
      var d = this._emberData[i];
      var y = ((d.y0 + t * d.riseSpeed) % spanY + spanY) % spanY;
      var env = Math.sin((y / spanY) * Math.PI); // 0 at floor/ceiling, 1 in mid-air
      var x = d.x0 + Math.sin(t * d.freq + d.phase) * d.orbitR * env + this.windX * y * 0.20;
      var z = d.z0 + Math.cos(t * d.freq * 0.8 + d.phase) * d.orbitR * env;
      arr[idx + 0] = x;
      arr[idx + 1] = y;
      arr[idx + 2] = z;
    }
    this._emberGeo.attributes.position.needsUpdate = true;
  };

  // --- Layer 4: Volumetric 3D Drifting Mountain Mist / Ocean Spray ----------
  VFX3D.prototype._buildVolumetricMist = function () {
    var THREE = this.THREE;
    var rng = M.mulberry32(this.seed + 404);
    var grp = new THREE.Group();
    grp.name = 'VFX_VOLUMETRIC_MIST';
    var tex = getMistTexture(THREE);
    var geo = new THREE.PlaneGeometry(1, 1);

    this._mistPuffs = [];
    var COUNT = 18;
    for (var i = 0; i < COUNT; i++) {
      var isFore = i < 6;
      var z = isFore ? (1.35 + rng() * 2.15) : (-1.25 - rng() * 4.5);
      var mat = new THREE.MeshBasicMaterial({
        map: tex,
        color: new THREE.Color(this.colors.mist),
        transparent: true,
        opacity: 0.24,
        depthWrite: false
      });
      var mesh = new THREE.Mesh(geo, mat);
      var w = (isFore ? 5.4 : 8.0) + rng() * 4.5;
      var h = w * (0.42 + rng() * 0.16);
      mesh.scale.set(w, h, 1);
      mesh.renderOrder = isFore ? 5 : 1;
      grp.add(mesh);

      this._mistPuffs.push({
        mesh: mesh,
        mat: mat,
        x0: (rng() - 0.5) * 22.0,
        y0: (isFore ? 0.65 : 1.15) + rng() * 2.6,
        z: z,
        speed: (0.45 + rng() * 0.72) * (isFore ? 1.25 : 0.85),
        baseOpacity: isFore ? 0.22 : 0.32,
        bobAmp: 0.12 + rng() * 0.20,
        phase: rng() * M.TAU
      });
    }

    this._mistGeo = geo;
    this._mistGroup = grp;
    this.group.add(grp);
  };

  VFX3D.prototype._updateVolumetricMist = function (t, intensity) {
    var grp = this._mistGroup;
    if (intensity <= 0.005) {
      grp.visible = false;
      return;
    }
    grp.visible = true;
    var spanX = 24.0;
    var dir = this.windX >= 0 ? 1 : -1;
    var windMag = Math.max(0.45, Math.abs(this.windX)) * this.windSpeed;

    for (var i = 0; i < this._mistPuffs.length; i++) {
      var p = this._mistPuffs[i];
      var rawX = p.x0 + dir * t * p.speed * windMag;
      var x = ((rawX + spanX * 0.5) % spanX + spanX) % spanX - spanX * 0.5;
      var y = p.y0 + Math.sin(t * 0.45 + p.phase) * p.bobAmp;
      var edgeFade = M.smoothstep(-spanX * 0.5, -spanX * 0.32, x) * M.smoothstep(spanX * 0.5, spanX * 0.32, x);

      p.mesh.position.set(x, y, p.z);
      p.mat.color.setHex(this.colors.mist);
      p.mat.opacity = p.baseOpacity * intensity * edgeFade;
    }
  };

  // --- Layer 5: 9 Crepuscular Diagonal Additive 3D God-Rays -----------------
  VFX3D.prototype._buildGodRays = function () {
    var THREE = this.THREE;
    var rng = M.mulberry32(this.seed + 505);
    var grp = new THREE.Group();
    grp.name = 'VFX_GOD_RAYS';
    var tex = getGodRayTexture(THREE);
    var geo = new THREE.PlaneGeometry(1, 1);

    this._godRays = [];
    var COUNT = 9;
    for (var i = 0; i < COUNT; i++) {
      var mat = new THREE.MeshBasicMaterial({
        map: tex,
        color: new THREE.Color(this.colors.ray),
        transparent: true,
        opacity: 0.24,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide
      });
      var mesh = new THREE.Mesh(geo, mat);
      var w = 1.75 + rng() * 2.15;
      var h = 9.8 + rng() * 3.8;
      mesh.scale.set(w, h, 1);
      mesh.renderOrder = 3;
      grp.add(mesh);

      this._godRays.push({
        mesh: mesh,
        mat: mat,
        x0: -5.2 + (i / (COUNT - 1)) * 10.4 + (rng() - 0.5) * 0.8,
        y0: 4.3 + rng() * 1.2,
        z: -3.4 + rng() * 4.6,
        tiltZ: -0.30 + (rng() - 0.5) * 0.14,
        rotY: (rng() - 0.5) * 0.45,
        baseOpacity: 0.17 + rng() * 0.15,
        freq: 0.35 + rng() * 0.45,
        phase: rng() * M.TAU
      });
    }

    this._godRayGeo = geo;
    this._godRayGroup = grp;
    this.group.add(grp);
  };

  VFX3D.prototype._updateGodRays = function (t, intensity) {
    var grp = this._godRayGroup;
    if (intensity <= 0.005) {
      grp.visible = false;
      return;
    }
    grp.visible = true;

    for (var i = 0; i < this._godRays.length; i++) {
      var r = this._godRays[i];
      var pulse = 0.68 + 0.32 * Math.sin(t * r.freq + r.phase);
      r.mesh.position.set(r.x0 + Math.sin(t * 0.22 + r.phase) * 0.35, r.y0, r.z);
      r.mesh.rotation.set(0, r.rotY, r.tiltZ + Math.sin(t * 0.18 + r.phase) * 0.03);
      r.mat.color.setHex(this.colors.ray);
      r.mat.opacity = r.baseOpacity * intensity * pulse;
    }
  };

  // --- Layer 6: 24-Petal Vedic Ground Aura Rings & Rising Energy Halos ------
  VFX3D.prototype._buildAuraRings = function () {
    var THREE = this.THREE;
    var grp = new THREE.Group();
    grp.name = 'VFX_AURA_RINGS';
    var tex = getAuraRingTexture(THREE);
    var geo = new THREE.PlaneGeometry(2, 2);

    this._groundRings = [];
    for (var i = 0; i < 4; i++) {
      var mat = new THREE.MeshBasicMaterial({
        map: tex,
        color: new THREE.Color(this.colors.aura),
        transparent: true,
        opacity: 0.58,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide
      });
      var mesh = new THREE.Mesh(geo, mat);
      mesh.rotation.x = -Math.PI * 0.5;
      mesh.renderOrder = 2;
      grp.add(mesh);
      this._groundRings.push({ mesh: mesh, mat: mat, phaseOffset: i / 4 });
    }

    this._risingRings = [];
    for (var j = 0; j < 3; j++) {
      var rMat = new THREE.MeshBasicMaterial({
        map: tex,
        color: new THREE.Color(this.colors.aura),
        transparent: true,
        opacity: 0.45,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide
      });
      var rMesh = new THREE.Mesh(geo, rMat);
      rMesh.rotation.x = -Math.PI * 0.5;
      rMesh.renderOrder = 3;
      grp.add(rMesh);
      this._risingRings.push({ mesh: rMesh, mat: rMat, phaseOffset: j / 3 });
    }

    this._auraGeo = geo;
    this._auraGroup = grp;
    this.group.add(grp);
  };

  VFX3D.prototype._updateAuraRings = function (t, intensity) {
    var grp = this._auraGroup;
    if (intensity <= 0.005) {
      grp.visible = false;
      return;
    }
    grp.visible = true;
    var fx = this.focusPos.x;
    var fy = this.focusPos.y;
    var fz = this.focusPos.z;
    var gY = this.groundY || 0;
    var altScale = 1 + Math.min(0.6, (this.airLiftY || 0) * 0.35);

    for (var i = 0; i < this._groundRings.length; i++) {
      var gr = this._groundRings[i];
      var u = (t * 0.34 + gr.phaseOffset) % 1.0;
      var sc = M.lerp(0.60, 2.85 * altScale, u);
      var fade = Math.sin(u * Math.PI);
      gr.mesh.position.set(fx, gY + 0.04 + i * 0.004, fz);
      gr.mesh.scale.set(sc, sc, 1);
      gr.mesh.rotation.z = t * (i % 2 === 0 ? 0.25 : -0.22);
      gr.mat.color.setHex(this.colors.aura);
      gr.mat.opacity = 0.68 * intensity * fade;
    }

    for (var j = 0; j < this._risingRings.length; j++) {
      var rr = this._risingRings[j];
      var v = (t * 0.42 + rr.phaseOffset) % 1.0;
      var y = fy + M.lerp(0.18, 3.35, v);
      var rsc = M.lerp(1.22, 0.64, v);
      var rFade = Math.sin(v * Math.PI);
      rr.mesh.position.set(fx, y, fz);
      rr.mesh.scale.set(rsc, rsc, 1);
      rr.mesh.rotation.z = -t * 0.48 + j;
      rr.mat.color.setHex(this.colors.aura);
      rr.mat.opacity = 0.48 * intensity * rFade;
    }
  };

  // --- Layer 7: 3D Jagged Vajra Lightning & Shraap Energy Arcs (`cosmic_bolts`)
  VFX3D.prototype._buildCosmicBolts = function () {
    var THREE = this.THREE;
    var rng = M.mulberry32(this.seed + 707);
    var grp = new THREE.Group();
    grp.name = 'VFX_COSMIC_BOLTS';
    var tex = getWindRibbonTexture(THREE);

    var SEGS = 24;
    var COUNT = 6;
    this._bolts = [];

    for (var b = 0; b < COUNT; b++) {
      var geo = new THREE.BufferGeometry();
      var positions = new Float32Array((SEGS + 1) * 2 * 3);
      var uvs = new Float32Array((SEGS + 1) * 2 * 2);
      var indices = [];

      for (var i = 0; i <= SEGS; i++) {
        var u = i / SEGS;
        uvs[i * 4 + 0] = u; uvs[i * 4 + 1] = 0;
        uvs[i * 4 + 2] = u; uvs[i * 4 + 3] = 1;
        if (i < SEGS) {
          var a = i * 2, c = a + 2;
          indices.push(a, c, a + 1, a + 1, c, a + 3);
        }
      }

      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
      geo.setIndex(indices);

      var mat = new THREE.MeshBasicMaterial({
        map: tex,
        color: new THREE.Color(this.colors.bolt || 0x99f2ff),
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide
      });

      var mesh = new THREE.Mesh(geo, mat);
      mesh.frustumCulled = false;
      mesh.renderOrder = 5;
      grp.add(mesh);

      this._bolts.push({
        mesh: mesh,
        geo: geo,
        mat: mat,
        segs: SEGS,
        baseAngle: (b / COUNT) * M.TAU,
        radius: 0.95 + rng() * 1.15,
        heightSpan: 3.4 + rng() * 1.6,
        seed: (this.seed + 811 + b * 43) | 0,
        width: 0.065 + rng() * 0.055
      });
    }

    this._boltGroup = grp;
    this.group.add(grp);
  };

  VFX3D.prototype._updateCosmicBolts = function (t, intensity) {
    var grp = this._boltGroup;
    if (intensity <= 0.005) {
      grp.visible = false;
      return;
    }
    grp.visible = true;
    var fx = this.focusPos.x;
    var fy = this.focusPos.y;
    var fz = this.focusPos.z;
    var snapStep = Math.floor(t * 14); // Crisp 14 Hz deterministic lightning crackle!

    for (var b = 0; b < this._bolts.length; b++) {
      var bt = this._bolts[b];
      var flicker = M.hash1D(snapStep + b * 17, bt.seed);
      bt.mat.color.setHex(this.colors.bolt || 0x99f2ff);
      bt.mat.opacity = (0.35 + 0.65 * flicker) * intensity;

      var posArr = bt.geo.attributes.position.array;
      var segs = bt.segs;
      var ang0 = bt.baseAngle + t * 0.65;

      for (var i = 0; i <= segs; i++) {
        var u = i / segs;
        var envelope = Math.sin(u * Math.PI);
        var jagX = (M.hash1D(i * 13 + snapStep, bt.seed + 3) - 0.5) * 0.62 * envelope;
        var jagZ = (M.hash1D(i * 19 + snapStep, bt.seed + 11) - 0.5) * 0.62 * envelope;

        var a = ang0 + u * 1.4;
        var cx = fx + Math.cos(a) * bt.radius + jagX;
        var cz = fz + Math.sin(a) * bt.radius + jagZ;
        var cy = fy + 0.25 + u * bt.heightSpan;

        var hw = bt.width * (0.35 + 0.65 * envelope);
        var idx = i * 6;
        posArr[idx + 0] = cx + hw;
        posArr[idx + 1] = cy;
        posArr[idx + 2] = cz;

        posArr[idx + 3] = cx - hw;
        posArr[idx + 4] = cy;
        posArr[idx + 5] = cz;
      }
      bt.geo.attributes.position.needsUpdate = true;
    }
  };

  // ==========================================================================
  // 4. PUBLIC DIRECTOR CONTROLS & SMOOTH PRESET CROSS-FADING
  // ==========================================================================
  VFX3D.prototype.getPresetNames = function () {
    return Object.keys(VFX_PRESETS);
  };

  VFX3D.prototype._captureCurrentSpec = function () {
    return {
      wind_ribbons: this.layers.wind_ribbons,
      pushpa_varsha: this.layers.pushpa_varsha,
      divine_embers: this.layers.divine_embers,
      volumetric_mist: this.layers.volumetric_mist,
      god_rays: this.layers.god_rays,
      aura_rings: this.layers.aura_rings,
      cosmic_bolts: this.layers.cosmic_bolts,
      colors: Object.assign({}, this.colors)
    };
  };

  VFX3D.prototype._buildPresetSpec = function (presetName, overrides) {
    var p = VFX_PRESETS[presetName] || VFX_PRESETS.none;
    var spec = {
      wind_ribbons: p.wind_ribbons || 0,
      pushpa_varsha: p.pushpa_varsha || 0,
      divine_embers: p.divine_embers || 0,
      volumetric_mist: p.volumetric_mist || 0,
      god_rays: p.god_rays || 0,
      aura_rings: p.aura_rings || 0,
      cosmic_bolts: p.cosmic_bolts || 0,
      colors: Object.assign({}, VFX_PRESETS.none.colors, p.colors)
    };
    if (overrides && typeof overrides === 'object') {
      for (var i = 0; i < LAYER_KEYS.length; i++) {
        var k = LAYER_KEYS[i];
        if (overrides[k] !== undefined) {
          spec[k] = M.clamp(Number(overrides[k]) || 0, 0, 1.5);
        }
      }
      if (overrides.colors) Object.assign(spec.colors, overrides.colors);
    }
    return spec;
  };

  VFX3D.prototype._applyInterpolatedSpec = function (specA, specB, alpha) {
    var t = M.clamp(alpha, 0, 1);
    for (var i = 0; i < LAYER_KEYS.length; i++) {
      var k = LAYER_KEYS[i];
      this.layers[k] = M.lerp(specA[k] || 0, specB[k] || 0, t);
    }
    var cKeys = Object.keys(this.colors);
    for (var c = 0; c < cKeys.length; c++) {
      var ck = cKeys[c];
      this._tmpColor.setHex(specA.colors[ck] !== undefined ? specA.colors[ck] : 0xffffff);
      this._tmpColorB.setHex(specB.colors[ck] !== undefined ? specB.colors[ck] : 0xffffff);
      this.colors[ck] = this._tmpColor.lerp(this._tmpColorB, t).getHex();
    }
  };

  VFX3D.prototype.setPreset = function (presetName, overrides) {
    var resolved = VFX_PRESETS[presetName] ? presetName : 'none';
    var targetSpec = this._buildPresetSpec(resolved, overrides);
    var immediate = overrides && overrides.immediate;
    var eng = this.engine || STUDIO.activeEngine;
    var isExport = !!(eng && eng.state && eng.state.exportMode);

    this.presetName = resolved;
    this._transition = null;

    if (!immediate && !isExport && eng && eng.state && eng.state.initialized) {
      this._liveCrossFade = {
        fromSpec: this._captureCurrentSpec(),
        toSpec: targetSpec,
        startWallMs: performance.now(),
        durationSec: 0.65
      };
    } else {
      this._liveCrossFade = null;
      this._applyInterpolatedSpec(targetSpec, targetSpec, 1);
    }

    STUDIO.events.emit('vfx:presetChanged', { preset: this.presetName, layers: Object.assign({}, this.layers) });
    return this;
  };

  // Deterministic Timeline VFX Cross-Fade (e.g., Calm Megh-Shikhar -> Vayudev Arrival!)
  VFX3D.prototype.setTransition = function (fromPreset, toPreset, startTime, durationSec, overrides) {
    this._liveCrossFade = null;
    this._transition = {
      fromSpec: this._buildPresetSpec(fromPreset),
      toSpec: this._buildPresetSpec(toPreset, overrides),
      start: Number(startTime) || 0,
      duration: Math.max(0.05, Number(durationSec) || 2.0)
    };
    this.presetName = VFX_PRESETS[toPreset] ? toPreset : 'none';
    return this;
  };

  VFX3D.prototype.setLayer = function (layerName, intensity, colorHex) {
    this._liveCrossFade = null;
    this._transition = null;
    if (this.layers[layerName] !== undefined) {
      this.layers[layerName] = M.clamp(Number(intensity) || 0, 0, 1.5);
    }
    if (colorHex !== undefined) {
      if (layerName === 'wind_ribbons') this.colors.ribbon = colorHex;
      else if (layerName === 'divine_embers') this.colors.ember = colorHex;
      else if (layerName === 'volumetric_mist') this.colors.mist = colorHex;
      else if (layerName === 'god_rays') this.colors.ray = colorHex;
      else if (layerName === 'aura_rings') this.colors.aura = colorHex;
      else if (layerName === 'cosmic_bolts') this.colors.bolt = colorHex;
    }
    return this;
  };

  VFX3D.prototype.setFocusPosition = function (x, y, z) {
    this.focusPos.x = Number(x) || 0;
    this.focusPos.y = Number(y) || 0;
    this.focusPos.z = Number(z) || 0;
    this.groundY = this.focusPos.y;
    this.airLiftY = 0;
    this.trackActorId = null;
    return this;
  };

  VFX3D.prototype.trackActor = function (actorId) {
    this.trackActorId = actorId || null;
    return this;
  };

  VFX3D.prototype.setWind = function (windX, windSpeed) {
    if (windX !== undefined) this.windX = Number(windX) || 0;
    if (windSpeed !== undefined) this.windSpeed = M.clamp(Number(windSpeed) || 1, 0.1, 3.0);
    return this;
  };

  // --- Per-Frame Deterministic Update (called by Engine3D.renderAt) ---------
  VFX3D.prototype.update = function (timeSec, engine) {
    if (this._disposed) return;
    var t = Math.max(0, timeSec || 0);
    var eng = engine || this.engine;

    // 1. Evaluate Timeline or Live Cross-Fade
    if (this._transition) {
      var tr = this._transition;
      var u = M.smootherstep(0, 1, M.clamp((t - tr.start) / tr.duration, 0, 1));
      this._applyInterpolatedSpec(tr.fromSpec, tr.toSpec, u);
    } else if (this._liveCrossFade) {
      var lf = this._liveCrossFade;
      var elapsed = (performance.now() - lf.startWallMs) / 1000;
      if (elapsed >= lf.durationSec) {
        this._applyInterpolatedSpec(lf.toSpec, lf.toSpec, 1);
        this._liveCrossFade = null;
      } else {
        var lu = M.smootherstep(0, 1, elapsed / lf.durationSec);
        this._applyInterpolatedSpec(lf.fromSpec, lf.toSpec, lu);
      }
    }

    // 2. Track Actor X/Z, Ground Y & Live 3D airLiftY
    if (this.trackActorId && eng) {
      var actor = eng.getActor(this.trackActorId);
      if (actor && actor.group) {
        this.groundY = actor.group.position.y;
        this.airLiftY = typeof actor.getAirLiftY === 'function' ? actor.getAirLiftY() : 0;
        this.focusPos.x = actor.group.position.x;
        this.focusPos.y = this.groundY + this.airLiftY;
        this.focusPos.z = actor.group.position.z;
      }
    }

    // 3. Update All 7 True 3D Z-Space Layers
    this._updateWindRibbons(t, this.layers.wind_ribbons);
    this._updatePushpaVarsha(t, this.layers.pushpa_varsha);
    this._updateDivineEmbers(t, this.layers.divine_embers);
    this._updateVolumetricMist(t, this.layers.volumetric_mist);
    this._updateGodRays(t, this.layers.god_rays);
    this._updateAuraRings(t, this.layers.aura_rings);
    this._updateCosmicBolts(t, this.layers.cosmic_bolts);
  };

  // --- Clean GPU Disposal ---------------------------------------------------
  VFX3D.prototype.dispose = function () {
    if (this._disposed) return;
    this._disposed = true;
    for (var i = 0; i < this._ribbons.length; i++) {
      this._ribbons[i].geo.dispose();
      this._ribbons[i].mat.dispose();
    }
    if (this._petalMesh) {
      this._petalMesh.geometry.dispose();
      this._petalMat.dispose();
    }
    if (this._emberGeo) this._emberGeo.dispose();
    if (this._emberMat) this._emberMat.dispose();
    if (this._mistGeo) this._mistGeo.dispose();
    for (var m = 0; m < this._mistPuffs.length; m++) this._mistPuffs[m].mat.dispose();
    if (this._godRayGeo) this._godRayGeo.dispose();
    for (var g = 0; g < this._godRays.length; g++) this._godRays[g].mat.dispose();
    if (this._auraGeo) this._auraGeo.dispose();
    for (var a = 0; a < this._groundRings.length; a++) this._groundRings[a].mat.dispose();
    for (var r = 0; r < this._risingRings.length; r++) this._risingRings[r].mat.dispose();
    for (var b = 0; b < this._bolts.length; b++) {
      this._bolts[b].geo.dispose();
      this._bolts[b].mat.dispose();
    }
    this.engine = null;
  };

  // ==========================================================================
  // 5. EXPORT & REGISTER MODULE ON `window.UNTOLD_STUDIO`
  // ==========================================================================
  var VFX3DAPI = {
    VFX3D: VFX3D,
    VFX_PRESETS: VFX_PRESETS,
    LAYER_KEYS: LAYER_KEYS,
    createVFX: function (engine, options) {
      return new VFX3D(engine, options);
    }
  };

  STUDIO.VFX3D = VFX3D;
  STUDIO.VFX_PRESETS = VFX_PRESETS;
  STUDIO.registerModule('vfx_3d', VFX3DAPI, { version: '6.4.0', phase: 1 });
})(window);