/**
 * ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO v5.0
 * FILE 7: core/vfx_3d.js
 * ----------------------------------------------------------------------------
 * True 3D Z-Space VFX Engine (100% Deterministic for Lossless MP4 Export!):
 *  1. wind_ribbons   — Swirling 3D Celestial Wind Ribbons (wraps BEHIND & IN FRONT!)
 *  2. pushpa_varsha  — GPU Instanced 3D Falling Lotus Petals
 *  3. divine_embers  — 3D Rising Golden Sparks / Luminous Dust Motes (HDR Bloom!)
 *  4. ocean_spray    — 3D Volumetric Drifting Mountain Mist / Sea Spray
 *  5. god_rays       — 3D Additive Volumetric Sun / Cave Light Shafts
 *  6. aura_rings     — Expanding 3D Ground & Hero Energy Shockwave Rings
 *
 * Includes 8 Reusable Director Presets (Episode 1 -> Episode 100 Ready!)
 * ============================================================================
 */
(function (global) {
  'use strict';

  const STUDIO = (global.UNTOLD_STUDIO = global.UNTOLD_STUDIO || {});
  STUDIO.modules = STUDIO.modules || {};

  // Deterministic Seeded PRNG (Mulberry32 — Zero Math.random() flicker!)
  function createRNG(seed = 108) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }

  // --------------------------------------------------------------------------
  // 1. PROCEDURAL SOFT VFX CANVAS TEXTURES (Baked Once — Zero External PNGs!)
  // --------------------------------------------------------------------------
  function makeGlowDotTexture(THREE) {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
    g.addColorStop(0.0, 'rgba(255, 255, 255, 1.0)');
    g.addColorStop(0.25, 'rgba(255, 245, 210, 0.85)');
    g.addColorStop(0.6, 'rgba(255, 210, 120, 0.25)');
    g.addColorStop(1.0, 'rgba(0, 0, 0, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  function makeMistPuffTexture(THREE) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    const rng = createRNG(404);
    for (let i = 0; i < 9; i++) {
      const x = 128 + (rng() - 0.5) * 84;
      const y = 128 + (rng() - 0.5) * 68;
      const r = 48 + rng() * 54;
      const g = ctx.createRadialGradient(x, y, 4, x, y, r);
      g.addColorStop(0.0, 'rgba(255, 255, 255, 0.22)');
      g.addColorStop(0.55, 'rgba(255, 255, 255, 0.09)');
      g.addColorStop(1.0, 'rgba(255, 255, 255, 0.0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  function makeWindRibbonTexture(THREE) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 64;
    const ctx = c.getContext('2d');
    // Horizontal fade at tail & head + bright luminous center streak!
    const hGrad = ctx.createLinearGradient(0, 0, 256, 0);
    hGrad.addColorStop(0.0, 'rgba(255, 255, 255, 0.0)');
    hGrad.addColorStop(0.18, 'rgba(255, 255, 255, 0.72)');
    hGrad.addColorStop(0.55, 'rgba(255, 255, 255, 1.0)');
    hGrad.addColorStop(0.88, 'rgba(255, 255, 255, 0.65)');
    hGrad.addColorStop(1.0, 'rgba(255, 255, 255, 0.0)');
    ctx.fillStyle = hGrad;
    ctx.fillRect(0, 0, 256, 64);

    // Multiply vertical softness
    ctx.globalCompositeOperation = 'destination-in';
    const vGrad = ctx.createLinearGradient(0, 0, 0, 64);
    vGrad.addColorStop(0.0, 'rgba(0,0,0,0)');
    vGrad.addColorStop(0.35, 'rgba(0,0,0,0.85)');
    vGrad.addColorStop(0.5, 'rgba(0,0,0,1)');
    vGrad.addColorStop(0.65, 'rgba(0,0,0,0.85)');
    vGrad.addColorStop(1.0, 'rgba(0,0,0,0)');
    ctx.fillStyle = vGrad;
    ctx.fillRect(0, 0, 256, 64);

    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  function makeGodRayTexture(THREE) {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 512;
    const ctx = c.getContext('2d');

    const vGrad = ctx.createLinearGradient(0, 0, 0, 512);
    vGrad.addColorStop(0.0, 'rgba(255, 250, 220, 0.0)');
    vGrad.addColorStop(0.15, 'rgba(255, 245, 200, 0.75)');
    vGrad.addColorStop(0.65, 'rgba(255, 225, 160, 0.28)');
    vGrad.addColorStop(1.0, 'rgba(255, 200, 120, 0.0)');
    ctx.fillStyle = vGrad;
    ctx.fillRect(0, 0, 128, 512);

    ctx.globalCompositeOperation = 'destination-in';
    const hGrad = ctx.createLinearGradient(0, 0, 128, 0);
    hGrad.addColorStop(0.0, 'rgba(0,0,0,0)');
    hGrad.addColorStop(0.5, 'rgba(0,0,0,1)');
    hGrad.addColorStop(1.0, 'rgba(0,0,0,0)');
    ctx.fillStyle = hGrad;
    ctx.fillRect(0, 0, 128, 512);

    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  function makeAuraRingTexture(THREE) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(128, 128, 62, 128, 128, 124);
    g.addColorStop(0.0, 'rgba(255, 230, 140, 0.0)');
    g.addColorStop(0.55, 'rgba(255, 210, 95, 0.12)');
    g.addColorStop(0.78, 'rgba(255, 245, 190, 0.92)');
    g.addColorStop(0.88, 'rgba(255, 165, 45, 0.55)');
    g.addColorStop(1.0, 'rgba(255, 120, 20, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  // --------------------------------------------------------------------------
  // 2. 8 REUSABLE DIRECTOR VFX PRESETS (EP 01 -> EP 100!)
  // --------------------------------------------------------------------------
  const VFX_PRESETS = {
    none: {
      wind_ribbons: { enabled: false },
      pushpa_varsha: { enabled: false },
      divine_embers: { enabled: false },
      ocean_spray: { enabled: false },
      god_rays: { enabled: false },
      aura_rings: { enabled: false }
    },
    studio_subtle: {
      wind_ribbons: { enabled: false },
      pushpa_varsha: { enabled: false },
      divine_embers: { enabled: true, intensity: 0.45, color: 0xffdf8e, speed: 0.35 },
      ocean_spray: { enabled: false },
      god_rays: { enabled: true, intensity: 0.22, color: 0xffe4a8, tiltDeg: -16 },
      aura_rings: { enabled: false }
    },
    swarglok_divine: {
      wind_ribbons: { enabled: true, intensity: 0.35, color: 0xffe9a6, speed: 0.55, radius: 3.4 },
      pushpa_varsha: { enabled: true, intensity: 0.95, speed: 0.85 },
      divine_embers: { enabled: true, intensity: 0.9, color: 0xffe699, speed: 0.45 },
      ocean_spray: { enabled: true, intensity: 0.35, color: 0xffecd2, speed: 0.35 },
      god_rays: { enabled: true, intensity: 0.55, color: 0xffe299, tiltDeg: -18 },
      aura_rings: { enabled: false }
    },
    samudra_mist: {
      wind_ribbons: { enabled: false },
      pushpa_varsha: { enabled: false },
      divine_embers: { enabled: true, intensity: 0.4, color: 0xffa65c, speed: 0.5 },
      ocean_spray: { enabled: true, intensity: 0.88, color: 0xd6b4a8, speed: 1.35 },
      god_rays: { enabled: true, intensity: 0.32, color: 0xff9d5c, tiltDeg: 28 },
      aura_rings: { enabled: false }
    },
    megh_monsoon: {
      wind_ribbons: { enabled: true, intensity: 0.42, color: 0xb8eeff, speed: 0.9, radius: 3.2 },
      pushpa_varsha: { enabled: false },
      divine_embers: { enabled: true, intensity: 0.32, color: 0xc9f2ff, speed: 0.4 },
      ocean_spray: { enabled: true, intensity: 0.95, color: 0x9cb9cf, speed: 1.1 },
      god_rays: { enabled: true, intensity: 0.28, color: 0xc2e6ff, tiltDeg: -12 },
      aura_rings: { enabled: false }
    },
    vayu_swirl: {
      wind_ribbons: { enabled: true, intensity: 1.0, color: 0x7affea, speed: 1.65, radius: 2.35 },
      pushpa_varsha: { enabled: true, intensity: 0.45, speed: 1.2 },
      divine_embers: { enabled: true, intensity: 1.0, color: 0x9effef, speed: 1.25 },
      ocean_spray: { enabled: true, intensity: 0.65, color: 0x9de6e0, speed: 1.6 },
      god_rays: { enabled: true, intensity: 0.45, color: 0xa6fff2, tiltDeg: -10 },
      aura_rings: { enabled: true, intensity: 0.72, color: 0x66ffe8, speed: 0.95 }
    },
    gufa_rays: {
      wind_ribbons: { enabled: false },
      pushpa_varsha: { enabled: true, intensity: 0.35, speed: 0.55 },
      divine_embers: { enabled: true, intensity: 0.85, color: 0xffd36b, speed: 0.32 },
      ocean_spray: { enabled: true, intensity: 0.3, color: 0xd9b082, speed: 0.2 },
      god_rays: { enabled: true, intensity: 0.78, color: 0xffcf73, tiltDeg: 26 },
      aura_rings: { enabled: true, intensity: 0.55, color: 0xffd566, speed: 0.55 }
    },
    awakening_surge: {
      wind_ribbons: { enabled: true, intensity: 0.85, color: 0xffb347, speed: 1.85, radius: 2.2 },
      pushpa_varsha: { enabled: false },
      divine_embers: { enabled: true, intensity: 1.15, color: 0xffaa33, speed: 1.75 },
      ocean_spray: { enabled: true, intensity: 0.4, color: 0xffb87a, speed: 1.2 },
      god_rays: { enabled: true, intensity: 0.65, color: 0xffbd4a, tiltDeg: 0 },
      aura_rings: { enabled: true, intensity: 1.0, color: 0xffb833, speed: 1.35 }
    }
  };

  // --------------------------------------------------------------------------
  // 3. VFX3D ENGINE CLASS
  // --------------------------------------------------------------------------
  class VFX3D {
    constructor(engine) {
      if (!engine || !engine.THREE || !engine.vfxRoot) {
        throw new Error('VFX3D requires an initialized Engine3D instance!');
      }

      this.engine = engine;
      this.THREE = engine.THREE;
      this.root = engine.vfxRoot;

      this.focus = new this.THREE.Vector3(0, 1.8, 0);
      this._dummy = new this.THREE.Object3D(); // Zero GC allocation in update loop!

      // Shared baked textures
      this.texGlow = makeGlowDotTexture(this.THREE);
      this.texMist = makeMistPuffTexture(this.THREE);
      this.texRibbon = makeWindRibbonTexture(this.THREE);
      this.texRay = makeGodRayTexture(this.THREE);
      this.texRing = makeAuraRingTexture(this.THREE);

      // Active layer configurations
      this.config = {};
      this.activePreset = 'studio_subtle';

      // Build all 6 3D Z-Space VFX Systems once (toggled cleanly by `.visible`)
      this._buildWindRibbons();
      this._buildPushpaVarsha();
      this._buildDivineEmbers();
      this._buildOceanSpray();
      this._buildGodRays();
      this._buildAuraRings();

      this.setPreset('studio_subtle');

      STUDIO.modules.vfx = this;
      STUDIO.log('✨ Module Ready: core/vfx_3d.js (6 Real 3D Z-Space VFX Systems)');
    }

    // ------------------------------------------------------------------------
    // LAYER 1: SWIRLING 3D WIND RIBBONS (Wraps BEHIND & IN FRONT of Characters!)
    // ------------------------------------------------------------------------
    _buildWindRibbons() {
      const THREE = this.THREE;
      const group = new THREE.Group();
      group.name = 'VFX_WIND_RIBBONS';

      const ribbonCount = 6;
      const segs = 36;
      const rng = createRNG(1001);
      const ribbons = [];

      const mat = new THREE.MeshBasicMaterial({
        map: this.texRibbon,
        color: new THREE.Color(0x7affea),
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide
      });

      for (let r = 0; r < ribbonCount; r++) {
        const vertCount = (segs + 1) * 2;
        const positions = new Float32Array(vertCount * 3);
        const uvs = new Float32Array(vertCount * 2);
        const indices = [];

        for (let i = 0; i <= segs; i++) {
          const u = i / segs;
          uvs[i * 4 + 0] = u;
          uvs[i * 4 + 1] = 0;
          uvs[i * 4 + 2] = u;
          uvs[i * 4 + 3] = 1;
          if (i < segs) {
            const a = i * 2;
            const b = a + 1;
            const c = a + 2;
            const d = a + 3;
            indices.push(a, b, c, b, d, c);
          }
        }

        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
        geo.setIndex(indices);

        const mesh = new THREE.Mesh(geo, mat);
        mesh.frustumCulled = false;
        mesh.renderOrder = 14;
        group.add(mesh);

        ribbons.push({
          mesh,
          geo,
          segs,
          phase: rng() * Math.PI * 2,
          radiusMul: 0.72 + rng() * 0.65,
          baseY: -1.1 + rng() * 2.6,
          climb: 0.6 + rng() * 1.1,
          speedMul: 0.75 + rng() * 0.55,
          width: 0.14 + rng() * 0.16,
          arcLen: 2.3 + rng() * 1.4
        });
      }

      this.windGroup = group;
      this.windMat = mat;
      this.ribbons = ribbons;
      this.root.add(group);
    }

    // ------------------------------------------------------------------------
    // LAYER 2: 3D PUSHPA-VARSHA (GPU Instanced Falling Lotus Petals)
    // ------------------------------------------------------------------------
    _buildPushpaVarsha() {
      const THREE = this.THREE;
      const count = 130;

      // Delicate curved lotus petal geometry
      const shape = new THREE.Shape();
      shape.moveTo(0, -0.09);
      shape.quadraticCurveTo(0.065, -0.02, 0.04, 0.06);
      shape.quadraticCurveTo(0, 0.11, -0.04, 0.06);
      shape.quadraticCurveTo(-0.065, -0.02, 0, -0.09);

      const geo = new THREE.ShapeGeometry(shape, 5);
      const mat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.88,
        side: THREE.DoubleSide,
        depthWrite: false
      });

      const inst = new THREE.InstancedMesh(geo, mat, count);
      inst.name = 'VFX_PUSHPA_VARSHA';
      inst.frustumCulled = false;
      inst.renderOrder = 15;

      const rng = createRNG(2002);
      const palette = [
        new THREE.Color(0xff9ec4), // Lotus pink
        new THREE.Color(0xffcfe0), // Soft pearl pink
        new THREE.Color(0xffb84d), // Marigold saffron
        new THREE.Color(0xffe680), // Golden jasmine
        new THREE.Color(0xfff5f8)  // White lotus
      ];

      const seeds = [];
      for (let i = 0; i < count; i++) {
        inst.setColorAt(i, palette[Math.floor(rng() * palette.length)]);
        seeds.push({
          x0: (rng() - 0.5) * 16,
          y0: rng() * 11,
          z0: (rng() - 0.5) * 10, // Spans behind (-5) AND in front (+5) of actors!
          fallSpeed: 0.55 + rng() * 0.75,
          swayAmp: 0.4 + rng() * 0.85,
          swayFreq: 0.8 + rng() * 1.4,
          rotSpeedX: (rng() - 0.5) * 3.2,
          rotSpeedY: (rng() - 0.5) * 3.2,
          rotSpeedZ: (rng() - 0.5) * 2.4,
          scale: 0.75 + rng() * 0.95,
          phase: rng() * Math.PI * 2
        });
      }
      if (inst.instanceColor) inst.instanceColor.needsUpdate = true;

      this.petalMesh = inst;
      this.petalMat = mat;
      this.petalSeeds = seeds;
      this.root.add(inst);
    }

    // ------------------------------------------------------------------------
    // LAYER 3: 3D DIVINE EMBERS / LUMINOUS GOLDEN DUST MOTES (HDR Bloom!)
    // ------------------------------------------------------------------------
    _buildDivineEmbers() {
      const THREE = this.THREE;
      const count = 240;
      const positions = new Float32Array(count * 3);
      const rng = createRNG(3003);
      const seeds = [];

      for (let i = 0; i < count; i++) {
        seeds.push({
          x0: (rng() - 0.5) * 15,
          y0: rng() * 8.5,
          z0: (rng() - 0.5) * 11,
          riseSpeed: 0.25 + rng() * 0.85,
          curlAmp: 0.2 + rng() * 0.7,
          curlFreq: 0.7 + rng() * 1.6,
          phase: rng() * Math.PI * 2
        });
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

      const mat = new THREE.PointsMaterial({
        map: this.texGlow,
        color: 0xffdf8e,
        size: 0.22,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        sizeAttenuation: true
      });

      const pts = new THREE.Points(geo, mat);
      pts.name = 'VFX_DIVINE_EMBERS';
      pts.frustumCulled = false;
      pts.renderOrder = 16;

      this.emberPoints = pts;
      this.emberGeo = geo;
      this.emberMat = mat;
      this.emberSeeds = seeds;
      this.root.add(pts);
    }

    // ------------------------------------------------------------------------
    // LAYER 4: 3D VOLUMETRIC DRIFTING MIST / OCEAN SPRAY
    // ------------------------------------------------------------------------
    _buildOceanSpray() {
      const THREE = this.THREE;
      const group = new THREE.Group();
      group.name = 'VFX_OCEAN_SPRAY';

      const count = 24;
      const rng = createRNG(4004);
      const geo = new THREE.PlaneGeometry(5.5, 3.2);
      const mat = new THREE.MeshBasicMaterial({
        map: this.texMist,
        color: 0xb8d4e8,
        transparent: true,
        opacity: 0.24,
        depthWrite: false,
        side: THREE.DoubleSide
      });

      const puffs = [];
      for (let i = 0; i < count; i++) {
        const m = new THREE.Mesh(geo, mat);
        const s = 0.75 + rng() * 1.45;
        m.scale.set(s * 1.35, s * 0.85, 1);
        m.renderOrder = i % 3 === 0 ? 12 : 4; // Mix behind AND in front of actors!
        group.add(m);
        puffs.push({
          mesh: m,
          x0: (rng() - 0.5) * 24,
          y0: 0.4 + rng() * 3.8,
          z0: i % 3 === 0 ? 1.4 + rng() * 2.8 : -1.8 - rng() * 6.5,
          speedMul: 0.55 + rng() * 0.85,
          bobAmp: 0.12 + rng() * 0.28,
          phase: rng() * Math.PI * 2
        });
      }

      this.mistGroup = group;
      this.mistGeo = geo;
      this.mistMat = mat;
      this.mistPuffs = puffs;
      this.root.add(group);
    }

    // ------------------------------------------------------------------------
    // LAYER 5: 3D ADDITIVE VOLUMETRIC GOD-RAYS (Swarglok / Gufa / Sumeru)
    // ------------------------------------------------------------------------
    _buildGodRays() {
      const THREE = this.THREE;
      const group = new THREE.Group();
      group.name = 'VFX_GOD_RAYS';

      const geo = new THREE.PlaneGeometry(2.6, 13.0);
      const mat = new THREE.MeshBasicMaterial({
        map: this.texRay,
        color: 0xffe49e,
        transparent: true,
        opacity: 0.26,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide
      });

      const rays = [];
      const offsets = [-4.2, -1.9, 0.2, 2.3, 4.6];
      const depths = [-3.5, -1.8, -2.6, -1.4, -4.0];

      for (let i = 0; i < offsets.length; i++) {
        const m = new THREE.Mesh(geo, mat);
        m.position.set(offsets[i], 5.2, depths[i]);
        m.scale.set(0.85 + (i % 3) * 0.35, 1.0, 1.0);
        m.renderOrder = 6;
        group.add(m);
        rays.push({ mesh: m, baseX: offsets[i], phase: i * 1.37 });
      }

      this.rayGroup = group;
      this.rayGeo = geo;
      this.rayMat = mat;
      this.rays = rays;
      this.root.add(group);
    }

    // ------------------------------------------------------------------------
    // LAYER 6: EXPANDING 3D DIVINE AURA RINGS (Awakening / Vardaan!)
    // ------------------------------------------------------------------------
    _buildAuraRings() {
      const THREE = this.THREE;
      const group = new THREE.Group();
      group.name = 'VFX_AURA_RINGS';

      const geo = new THREE.PlaneGeometry(1, 1);
      const rings = [];

      for (let i = 0; i < 3; i++) {
        const mat = new THREE.MeshBasicMaterial({
          map: this.texRing,
          color: 0xffc84d,
          transparent: true,
          opacity: 0.7,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          side: THREE.DoubleSide
        });
        const m = new THREE.Mesh(geo, mat);
        m.rotation.x = -Math.PI * 0.5;
        m.position.y = 0.06 + i * 0.03;
        m.renderOrder = 8;
        group.add(m);
        rings.push({ mesh: m, mat, phase: i / 3 });
      }

      this.ringGroup = group;
      this.ringGeo = geo;
      this.rings = rings;
      this.root.add(group);
    }

    // ------------------------------------------------------------------------
    // DIRECTOR CONTROL API
    // ------------------------------------------------------------------------
    setFocus(x = 0, y = 1.8, z = 0) {
      this.focus.set(x, y, z);
      return this;
    }

    setPreset(presetName, overrides = {}) {
      const base = VFX_PRESETS[presetName] || VFX_PRESETS.none;
      this.activePreset = presetName;

      // Deep-clone preset cleanly
      this.config = {
        wind_ribbons: Object.assign({ enabled: false, intensity: 0.7, color: 0x7affea, speed: 1.2, radius: 2.5 }, base.wind_ribbons, overrides.wind_ribbons),
        pushpa_varsha: Object.assign({ enabled: false, intensity: 0.8, speed: 0.8 }, base.pushpa_varsha, overrides.pushpa_varsha),
        divine_embers: Object.assign({ enabled: false, intensity: 0.7, color: 0xffdf8e, speed: 0.6 }, base.divine_embers, overrides.divine_embers),
        ocean_spray: Object.assign({ enabled: false, intensity: 0.6, color: 0xb8d4e8, speed: 0.9 }, base.ocean_spray, overrides.ocean_spray),
        god_rays: Object.assign({ enabled: false, intensity: 0.4, color: 0xffe49e, tiltDeg: -16 }, base.god_rays, overrides.god_rays),
        aura_rings: Object.assign({ enabled: false, intensity: 0.8, color: 0xffc84d, speed: 1.0 }, base.aura_rings, overrides.aura_rings)
      };

      STUDIO.emit('vfx:preset', { presetName, config: this.config });
      return this;
    }

    setLayer(layerName, layerOverrides = {}) {
      if (!this.config[layerName]) return this;
      Object.assign(this.config[layerName], layerOverrides);
      return this;
    }

    // ------------------------------------------------------------------------
    // DETERMINISTIC PER-FRAME UPDATE (Called Automatically by Engine3D!)
    // ------------------------------------------------------------------------
    update(t, dt, lightState) {
      const windX = (lightState?.wind?.directionX ?? 1) * (lightState?.wind?.strength ?? 0.3);

      this._updateWindRibbons(t);
      this._updatePushpaVarsha(t, windX);
      this._updateDivineEmbers(t, windX);
      this._updateOceanSpray(t, windX);
      this._updateGodRays(t);
      this._updateAuraRings(t);
    }

    _updateWindRibbons(t) {
      const cfg = this.config.wind_ribbons;
      this.windGroup.visible = Boolean(cfg && cfg.enabled);
      if (!this.windGroup.visible) return;

      this.windMat.color.setHex(cfg.color);
      this.windMat.opacity = clamp(cfg.intensity * 0.78, 0.05, 0.95);

      const fx = this.focus.x;
      const fy = this.focus.y;
      const fz = this.focus.z;
      const baseR = cfg.radius || 2.5;
      const spd = cfg.speed || 1.2;

      for (let r = 0; r < this.ribbons.length; r++) {
        const rb = this.ribbons[r];
        const posArr = rb.geo.attributes.position.array;
        const headAng = t * spd * rb.speedMul + rb.phase;
        const rad = baseR * rb.radiusMul;

        for (let i = 0; i <= rb.segs; i++) {
          const u = i / rb.segs; // 0 = tail, 1 = head
          const ang = headAng - (1 - u) * rb.arcLen;
          const rMod = rad * (0.85 + 0.25 * Math.sin(u * Math.PI + t * 1.4 + rb.phase));
          const cx = fx + Math.cos(ang) * rMod;
          const cz = fz + Math.sin(ang) * rMod;
          const cy =
            fy +
            rb.baseY +
            (u - 0.5) * rb.climb +
            Math.sin(ang * 2.0 + t * 2.2) * 0.26;

          // Taper ribbon smoothly at head & tail
          const halfW = rb.width * Math.sin(u * Math.PI) * (0.65 + cfg.intensity * 0.45);

          const vIdx = i * 6;
          posArr[vIdx + 0] = cx;
          posArr[vIdx + 1] = cy + halfW;
          posArr[vIdx + 2] = cz;

          posArr[vIdx + 3] = cx;
          posArr[vIdx + 4] = cy - halfW;
          posArr[vIdx + 5] = cz;
        }
        rb.geo.attributes.position.needsUpdate = true;
      }
    }

    _updatePushpaVarsha(t, windX) {
      const cfg = this.config.pushpa_varsha;
      this.petalMesh.visible = Boolean(cfg && cfg.enabled);
      if (!this.petalMesh.visible) return;

      this.petalMat.opacity = clamp(cfg.intensity * 0.9, 0.1, 0.95);
      const spd = cfg.speed || 0.8;
      const spanY = 11.0;
      const spanX = 16.0;
      const D = this._dummy;

      for (let i = 0; i < this.petalSeeds.length; i++) {
        const s = this.petalSeeds[i];
        // Deterministic downward wrap
        let y = (s.y0 - t * s.fallSpeed * spd) % spanY;
        if (y < 0) y += spanY;
        y -= 0.8;

        let x = (s.x0 + t * windX * 1.4 + Math.sin(t * s.swayFreq + s.phase) * s.swayAmp + spanX * 0.5) % spanX;
        if (x < 0) x += spanX;
        x -= spanX * 0.5;

        const z = s.z0 + Math.cos(t * s.swayFreq * 0.7 + s.phase) * 0.45;

        D.position.set(x, y, z);
        D.rotation.set(
          t * s.rotSpeedX + s.phase,
          t * s.rotSpeedY + s.phase * 0.7,
          t * s.rotSpeedZ
        );
        D.scale.setScalar(s.scale);
        D.updateMatrix();
        this.petalMesh.setMatrixAt(i, D.matrix);
      }
      this.petalMesh.instanceMatrix.needsUpdate = true;
    }

    _updateDivineEmbers(t, windX) {
      const cfg = this.config.divine_embers;
      this.emberPoints.visible = Boolean(cfg && cfg.enabled);
      if (!this.emberPoints.visible) return;

      this.emberMat.color.setHex(cfg.color);
      this.emberMat.opacity = clamp(cfg.intensity * 0.88, 0.08, 1.0);
      this.emberMat.size = 0.16 + cfg.intensity * 0.1;

      const arr = this.emberGeo.attributes.position.array;
      const spd = cfg.speed || 0.6;
      const spanY = 8.5;
      const spanX = 15.0;

      for (let i = 0; i < this.emberSeeds.length; i++) {
        const s = this.emberSeeds[i];
        let y = (s.y0 + t * s.riseSpeed * spd) % spanY;
        if (y < 0) y += spanY;

        let x = (s.x0 + t * windX * 0.8 + Math.sin(t * s.curlFreq + s.phase) * s.curlAmp + spanX * 0.5) % spanX;
        if (x < 0) x += spanX;
        x -= spanX * 0.5;

        const z = s.z0 + Math.cos(t * s.curlFreq * 0.8 + s.phase) * s.curlAmp;

        arr[i * 3 + 0] = x;
        arr[i * 3 + 1] = y;
        arr[i * 3 + 2] = z;
      }
      this.emberGeo.attributes.position.needsUpdate = true;
    }

    _updateOceanSpray(t, windX) {
      const cfg = this.config.ocean_spray;
      this.mistGroup.visible = Boolean(cfg && cfg.enabled);
      if (!this.mistGroup.visible) return;

      this.mistMat.color.setHex(cfg.color);
      this.mistMat.opacity = clamp(cfg.intensity * 0.28, 0.04, 0.42);

      const spd = cfg.speed || 0.9;
      const driftDir = windX >= 0 ? Math.max(0.35, windX) : Math.min(-0.35, windX);
      const spanX = 24.0;

      for (let i = 0; i < this.mistPuffs.length; i++) {
        const p = this.mistPuffs[i];
        let x = (p.x0 + t * driftDir * spd * p.speedMul + spanX * 0.5) % spanX;
        if (x < 0) x += spanX;
        x -= spanX * 0.5;

        const y = p.y0 + Math.sin(t * 0.6 + p.phase) * p.bobAmp;
        p.mesh.position.set(x, y, p.z0);
      }
    }

    _updateGodRays(t) {
      const cfg = this.config.god_rays;
      this.rayGroup.visible = Boolean(cfg && cfg.enabled);
      if (!this.rayGroup.visible) return;

      this.rayMat.color.setHex(cfg.color);
      const pulse = 0.88 + 0.12 * Math.sin(t * 0.9);
      this.rayMat.opacity = clamp(cfg.intensity * 0.34 * pulse, 0.04, 0.55);

      const tiltRad = ((cfg.tiltDeg ?? -16) * Math.PI) / 180;
      for (let i = 0; i < this.rays.length; i++) {
        const r = this.rays[i];
        r.mesh.rotation.z = tiltRad + Math.sin(t * 0.35 + r.phase) * 0.03;
        r.mesh.position.x = r.baseX + Math.sin(t * 0.28 + r.phase) * 0.35;
      }
    }

    _updateAuraRings(t) {
      const cfg = this.config.aura_rings;
      this.ringGroup.visible = Boolean(cfg && cfg.enabled);
      if (!this.ringGroup.visible) return;

      const spd = cfg.speed || 1.0;
      for (let i = 0; i < this.rings.length; i++) {
        const r = this.rings[i];
        const cycle = (t * 0.45 * spd + r.phase) % 1.0;
        const scale = 1.2 + cycle * 6.4;
        const fade = Math.sin(cycle * Math.PI); // Smooth fade-in & fade-out

        r.mesh.position.x = this.focus.x;
        r.mesh.position.z = this.focus.z;
        r.mesh.scale.set(scale, scale, 1);
        r.mat.color.setHex(cfg.color);
        r.mat.opacity = clamp(fade * cfg.intensity * 0.78, 0, 0.95);
      }
    }

    dispose() {
      [this.texGlow, this.texMist, this.texRibbon, this.texRay, this.texRing].forEach((tx) => tx && tx.dispose());
      this.ribbons.forEach((rb) => rb.geo.dispose());
      this.windMat.dispose();
      this.petalMesh.geometry.dispose();
      this.petalMat.dispose();
      this.emberGeo.dispose();
      this.emberMat.dispose();
      this.mistGeo.dispose();
      this.mistMat.dispose();
      this.rayGeo.dispose();
      this.rayMat.dispose();
      this.ringGeo.dispose();
      this.rings.forEach((r) => r.mat.dispose());
    }
  }

  STUDIO.VFX_PRESETS = VFX_PRESETS;
  STUDIO.VFX3D = VFX3D;

  STUDIO.log('📦 Module Loaded: core/vfx_3d.js (8 Presets + True 3D Z-Space VFX)');
})(window);