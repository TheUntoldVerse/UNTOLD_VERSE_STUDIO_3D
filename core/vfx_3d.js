/**
 * ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO (v6.0)
 * FILE #7: core/vfx_3d.js
 * ----------------------------------------------------------------------------
 * True 3D Z-Space Deterministic Special Effects Engine (ZERO Math.random()!):
 *  6 Real 3D Layers Wrapping Physically BEHIND & IN FRONT of 2.5D Actors:
 *   1. `wind_ribbons`    - 3D Helical Swirling Wind Ribbons around Actor/Focus
 *   2. `pushpa_varsha`   - GPU-Instanced 3D Falling & Fluttering Lotus Petals
 *   3. `divine_embers`   - HDR-Blooming 3D Golden Embers & Cosmic Dust
 *   4. `volumetric_mist` - Layered 3D Drifting Mountain Mist / Ocean Sea-Spray
 *   5. `god_rays`        - Diagonal Additive 3D Volumetric Light Shafts
 *   6. `aura_rings`      - Expanding 3D Ground Sacred Rings & Rising Energy Halos
 *  + 8 Instant Mythological Director Presets + Actor Focus Tracking!
 * ============================================================================
 */
(function (global) {
  'use strict';

  var STUDIO = global.UNTOLD_STUDIO;
  if (!STUDIO || !STUDIO.MathKit) {
    throw new Error('UNTOLD_STUDIO: core/engine_3d.js must be loaded before core/vfx_3d.js');
  }
  var M = STUDIO.MathKit;

  // ==========================================================================
  // 1. 8 DIRECTOR VFX PRESETS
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
      colors: {
        ribbon: 0x98ffe8,
        ember: 0xffd978,
        mist: 0xc9dced,
        ray: 0xffe4a0,
        aura: 0xffd266
      }
    },
    swarglok_blessing: {
      label: 'Swarglok Pushpa Varsha',
      wind_ribbons: 0.25,
      pushpa_varsha: 0.95,
      divine_embers: 0.80,
      volumetric_mist: 0.35,
      god_rays: 0.72,
      aura_rings: 0.35,
      colors: {
        ribbon: 0xffe6b3,
        ember: 0xffe08a,
        mist: 0xe6d4ff,
        ray: 0xffe8b0,
        aura: 0xffd878
      }
    },
    vayu_arrival: {
      label: 'Vayudev Divine Wind',
      wind_ribbons: 1.0,
      pushpa_varsha: 0.20,
      divine_embers: 0.75,
      volumetric_mist: 0.78,
      god_rays: 0.52,
      aura_rings: 0.88,
      colors: {
        ribbon: 0x8efce2,
        ember: 0xb8fff0,
        mist: 0xb4d9e8,
        ray: 0xb0ffec,
        aura: 0x7cf5d6
      }
    },
    samudra_spray: {
      label: 'Samudra Ocean Spray',
      wind_ribbons: 0.32,
      pushpa_varsha: 0,
      divine_embers: 0.42,
      volumetric_mist: 0.85,
      god_rays: 0.38,
      aura_rings: 0,
      colors: {
        ribbon: 0xffc68a,
        ember: 0xffa852,
        mist: 0x99bfd6,
        ray: 0xffb366,
        aura: 0xffb454
      }
    },
    sumeru_radiance: {
      label: 'Sumeru Solar Splendor',
      wind_ribbons: 0.20,
      pushpa_varsha: 0.38,
      divine_embers: 0.85,
      volumetric_mist: 0.25,
      god_rays: 0.88,
      aura_rings: 0.30,
      colors: {
        ribbon: 0xffe082,
        ember: 0xffd666,
        mist: 0xffe4b8,
        ray: 0xffdf80,
        aura: 0xffcc4d
      }
    },
    gufa_sanctum: {
      label: 'Gufa Sacred Birth',
      wind_ribbons: 0,
      pushpa_varsha: 0.32,
      divine_embers: 0.78,
      volumetric_mist: 0.34,
      god_rays: 0.94,
      aura_rings: 0.70,
      colors: {
        ribbon: 0xffdf8c,
        ember: 0xffcf60,
        mist: 0xd9b38c,
        ray: 0xffd98a,
        aura: 0xffd15c
      }
    },
    hanuman_awakening: {
      label: 'Mahabali Awakening Surge',
      wind_ribbons: 0.92,
      pushpa_varsha: 0,
      divine_embers: 1.0,
      volumetric_mist: 0.42,
      god_rays: 0.68,
      aura_rings: 1.0,
      colors: {
        ribbon: 0xffb347,
        ember: 0xffca54,
        mist: 0xd6a67c,
        ray: 0xffcb66,
        aura: 0xff9b26
      }
    },
    surya_chhalang: {
      label: 'Surya Chhalang Ascent',
      wind_ribbons: 1.0,
      pushpa_varsha: 0,
      divine_embers: 1.0,
      volumetric_mist: 0.56,
      god_rays: 0.95,
      aura_rings: 0.65,
      colors: {
        ribbon: 0xff9248,
        ember: 0xffb84d,
        mist: 0xffc699,
        ray: 0xff8c42,
        aura: 0xff702b
      }
    }
  };

  // ==========================================================================
  // 2. SHARED PROCEDURAL VFX TEXTURES (GENERATED ONCE, DETERMINISTIC!)
  // ==========================================================================
  var _texCache = Object.create(null);

  function markShared(tex, THREE) {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    tex.__studioShared = true;
    return tex;
  }

  function getEmberTexture(THREE) {
    if (_texCache.ember) return _texCache.ember;
    var c = document.createElement('canvas');
    c.width = 64; c.height = 64;
    var ctx = c.getContext('2d');
    var g = ctx.createRadialGradient(32, 32, 1, 32, 32, 30);
    g.addColorStop(0.00, 'rgba(255, 255, 255, 1.0)');
    g.addColorStop(0.25, 'rgba(255, 244, 200, 0.92)');
    g.addColorStop(0.58, 'rgba(255, 200, 110, 0.36)');
    g.addColorStop(1.00, 'rgba(255, 160, 60, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    _texCache.ember = markShared(new THREE.CanvasTexture(c), THREE);
    return _texCache.ember;
  }

  function getMistTexture(THREE) {
    if (_texCache.mist) return _texCache.mist;
    var c = document.createElement('canvas');
    c.width = 256; c.height = 128;
    var ctx = c.getContext('2d');
    var rng = M.mulberry32(7731);
    for (var i = 0; i < 14; i++) {
      var px = 54 + rng() * 148;
      var py = 36 + rng() * 56;
      var rad = 26 + rng() * 34;
      var g = ctx.createRadialGradient(px, py, 2, px, py, rad);
      g.addColorStop(0.0, 'rgba(255, 255, 255, 0.24)');
      g.addColorStop(0.55, 'rgba(255, 255, 255, 0.10)');
      g.addColorStop(1.0, 'rgba(255, 255, 255, 0.0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(px, py, rad, 0, M.TAU);
      ctx.fill();
    }
    _texCache.mist = markShared(new THREE.CanvasTexture(c), THREE);
    return _texCache.mist;
  }

  function getGodRayTexture(THREE) {
    if (_texCache.godRay) return _texCache.godRay;
    var c = document.createElement('canvas');
    c.width = 128; c.height = 256;
    var ctx = c.getContext('2d');
    // Soft vertical fade
    var vg = ctx.createLinearGradient(0, 0, 0, 256);
    vg.addColorStop(0.00, 'rgba(255, 255, 255, 0.0)');
    vg.addColorStop(0.18, 'rgba(255, 255, 255, 0.85)');
    vg.addColorStop(0.68, 'rgba(255, 255, 255, 0.38)');
    vg.addColorStop(1.00, 'rgba(255, 255, 255, 0.0)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, 128, 256);

    // Mask horizontally so side edges feather seamlessly to zero!
    ctx.globalCompositeOperation = 'destination-in';
    var hg = ctx.createLinearGradient(0, 0, 128, 0);
    hg.addColorStop(0.00, 'rgba(255, 255, 255, 0.0)');
    hg.addColorStop(0.32, 'rgba(255, 255, 255, 0.85)');
    hg.addColorStop(0.50, 'rgba(255, 255, 255, 1.0)');
    hg.addColorStop(0.68, 'rgba(255, 255, 255, 0.85)');
    hg.addColorStop(1.00, 'rgba(255, 255, 255, 0.0)');
    ctx.fillStyle = hg;
    ctx.fillRect(0, 0, 128, 256);
    ctx.globalCompositeOperation = 'source-over';

    _texCache.godRay = markShared(new THREE.CanvasTexture(c), THREE);
    return _texCache.godRay;
  }

  function getAuraRingTexture(THREE) {
    if (_texCache.auraRing) return _texCache.auraRing;
    var c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    var ctx = c.getContext('2d');
    var cx = 128, cy = 128;

    // Soft radiant ring glow
    var rg = ctx.createRadialGradient(cx, cy, 74, cx, cy, 124);
    rg.addColorStop(0.00, 'rgba(255, 255, 255, 0.0)');
    rg.addColorStop(0.38, 'rgba(255, 255, 255, 0.16)');
    rg.addColorStop(0.62, 'rgba(255, 255, 255, 0.95)');
    rg.addColorStop(0.76, 'rgba(255, 255, 255, 0.34)');
    rg.addColorStop(1.00, 'rgba(255, 255, 255, 0.0)');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, 256, 256);

    // Subtle sacred geometric inner ring & 16 lotus ticks
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.82)';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(cx, cy, 94, 0, M.TAU);
    ctx.stroke();

    ctx.lineWidth = 1.6;
    for (var i = 0; i < 16; i++) {
      var a = (i / 16) * M.TAU;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 86, cy + Math.sin(a) * 86);
      ctx.lineTo(cx + Math.cos(a) * 108, cy + Math.sin(a) * 108);
      ctx.stroke();
    }

    _texCache.auraRing = markShared(new THREE.CanvasTexture(c), THREE);
    return _texCache.auraRing;
  }

  function getWindRibbonTexture(THREE) {
    if (_texCache.windRibbon) return _texCache.windRibbon;
    var c = document.createElement('canvas');
    c.width = 256; c.height = 64;
    var ctx = c.getContext('2d');
    // Longitudinal fade (head & tail taper softly)
    var lg = ctx.createLinearGradient(0, 0, 256, 0);
    lg.addColorStop(0.00, 'rgba(255, 255, 255, 0.0)');
    lg.addColorStop(0.16, 'rgba(255, 255, 255, 0.88)');
    lg.addColorStop(0.55, 'rgba(255, 255, 255, 1.0)');
    lg.addColorStop(0.86, 'rgba(255, 255, 255, 0.72)');
    lg.addColorStop(1.00, 'rgba(255, 255, 255, 0.0)');
    ctx.fillStyle = lg;
    ctx.fillRect(0, 0, 256, 64);

    // Transverse silky filament mask
    ctx.globalCompositeOperation = 'destination-in';
    var tg = ctx.createLinearGradient(0, 0, 0, 64);
    tg.addColorStop(0.00, 'rgba(255, 255, 255, 0.0)');
    tg.addColorStop(0.28, 'rgba(255, 255, 255, 0.45)');
    tg.addColorStop(0.50, 'rgba(255, 255, 255, 1.0)');
    tg.addColorStop(0.72, 'rgba(255, 255, 255, 0.45)');
    tg.addColorStop(1.00, 'rgba(255, 255, 255, 0.0)');
    ctx.fillStyle = tg;
    ctx.fillRect(0, 0, 256, 64);
    ctx.globalCompositeOperation = 'source-over';

    _texCache.windRibbon = markShared(new THREE.CanvasTexture(c), THREE);
    return _texCache.windRibbon;
  }

  // Sculpted Cupped 3D Lotus Petal Geometry for GPU InstancedMesh
  function createPetalGeometry(THREE) {
    var geo = new THREE.BufferGeometry();
    // 5-vertex cupped teardrop lotus petal (2 triangles left + 2 right)
    var verts = new Float32Array([
       0.00, -0.09,  0.00,   // 0: base stem
      -0.065, 0.00,  0.022,  // 1: left cupped lobe
       0.065, 0.00,  0.022,  // 2: right cupped lobe
       0.00,  0.11, -0.012,  // 3: pointed tip curling slightly
       0.00,  0.00, -0.010   // 4: recessed center cup
    ]);
    var indices = [
      0, 4, 1,
      0, 2, 4,
      1, 4, 3,
      4, 2, 3
    ];
    geo.setAttribute('position', new THREE.BufferAttribute(verts, 3));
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
      aura_rings: 0
    };
    this.colors = Object.assign({}, VFX_PRESETS.none.colors);

    // Reusable scratch transform objects (zero GC per frame!)
    this._dummy = new THREE.Object3D();
    this._tmpColor = new THREE.Color();
    this._disposed = false;

    // Build all 6 true 3D Z-space layers cleanly
    this._buildWindRibbons();
    this._buildPushpaVarsha();
    this._buildDivineEmbers();
    this._buildVolumetricMist();
    this._buildGodRays();
    this._buildAuraRings();

    this.setPreset((options && options.preset) || 'none');
  }

  // --- Layer 1: 3D Helical Swirling Wind Ribbons ----------------------------
  VFX3D.prototype._buildWindRibbons = function () {
    var THREE = this.THREE;
    var rng = M.mulberry32(this.seed + 101);
    var grp = new THREE.Group();
    grp.name = 'VFX_WIND_RIBBONS';
    var tex = getWindRibbonTexture(THREE);

    var SEGS = 42;
    var COUNT = 7;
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
        opacity: 0.62,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide
      });

      var mesh = new THREE.Mesh(geo, mat);
      mesh.frustumCulled = false;
      mesh.renderOrder = 4;
      grp.add(mesh);

      this._ribbons.push({
        mesh: mesh,
        geo: geo,
        mat: mat,
        segs: SEGS,
        radius: 1.05 + rng() * 1.45,        // Wraps z = -2.5m (behind) to +2.5m (in front!)
        baseY: 0.45 + rng() * 2.55,
        riseSpan: 0.9 + rng() * 1.35,
        arcLen: 2.6 + rng() * 2.1,
        speed: (1.15 + rng() * 1.15) * (r % 2 === 0 ? 1 : -0.82),
        phase: rng() * M.TAU,
        width: 0.08 + rng() * 0.11,
        waveAmp: 0.12 + rng() * 0.14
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
      rb.mat.opacity = M.clamp(0.58 * intensity, 0, 0.92);

      var posArr = rb.geo.attributes.position.array;
      var segs = rb.segs;
      var headAngle = rb.phase + t * rb.speed * spdScale;

      for (var i = 0; i <= segs; i++) {
        var u = i / segs; // 0 = head, 1 = tail
        var ang = headAngle - u * rb.arcLen;
        var radPulse = rb.radius + Math.sin(t * 1.6 + u * 4.5 + rb.phase) * 0.18;

        var cx = fx + Math.cos(ang) * radPulse;
        var cz = fz + Math.sin(ang) * radPulse;
        var cy = fy + rb.baseY + (u - 0.5) * rb.riseSpan + Math.sin(ang * 2.0 + t * 2.2) * rb.waveAmp;

        var taper = Math.sin(u * Math.PI);
        var hw = rb.width * (0.28 + 0.72 * taper);

        var idx = i * 6;
        posArr[idx + 0] = cx;
        posArr[idx + 1] = cy + hw;
        posArr[idx + 2] = cz;

        posArr[idx + 3] = cx;
        posArr[idx + 4] = cy - hw;
        posArr[idx + 5] = cz;
      }
      rb.geo.attributes.position.needsUpdate = true;
    }
  };

  // --- Layer 2: GPU-Instanced 3D Falling Lotus Petals (`pushpa_varsha`) -----
  VFX3D.prototype._buildPushpaVarsha = function () {
    var THREE = this.THREE;
    var rng = M.mulberry32(this.seed + 202);
    var COUNT = 140;
    var geo = createPetalGeometry(THREE);
    var mat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.92,
      depthWrite: false
    });

    var inst = new THREE.InstancedMesh(geo, mat, COUNT);
    inst.name = 'VFX_PUSHPA_VARSHA';
    inst.frustumCulled = false;
    inst.renderOrder = 3;

    var petalPalette = [0xffa3c8, 0xff70a6, 0xffc048, 0xfff0d4, 0xff85b3];
    this._petalData = [];

    for (var i = 0; i < COUNT; i++) {
      var colHex = petalPalette[Math.floor(rng() * petalPalette.length)];
      this._tmpColor.setHex(colHex);
      inst.setColorAt(i, this._tmpColor);

      this._petalData.push({
        x0: (rng() - 0.5) * 14.0,
        y0: rng() * 9.0,
        z0: -3.8 + rng() * 7.2,             // Spans behind (-3.8m) and in front (+3.4m) of actors!
        fallSpeed: 0.65 + rng() * 0.95,
        swayAmp: 0.35 + rng() * 0.55,
        swayFreq: 0.9 + rng() * 1.4,
        phase: rng() * M.TAU,
        spinX: (rng() - 0.5) * 3.2,
        spinY: (rng() - 0.5) * 2.8,
        spinZ: (rng() - 0.5) * 2.4,
        scale: 0.68 + rng() * 0.85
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
    this._petalMat.opacity = M.clamp(0.92 * intensity, 0, 0.96);

    var activeCount = Math.max(8, Math.round(this._petalCount * M.clamp(intensity, 0.1, 1.0)));
    var dummy = this._dummy;
    var spanY = 9.2;
    var windDrift = this.windX * 0.65;

    for (var i = 0; i < this._petalCount; i++) {
      if (i >= activeCount) {
        dummy.scale.set(0, 0, 0);
        dummy.updateMatrix();
        inst.setMatrixAt(i, dummy.matrix);
        continue;
      }
      var d = this._petalData[i];
      var y = ((d.y0 - t * d.fallSpeed) % spanY + spanY) % spanY - 0.2;
      var x = d.x0 + Math.sin(t * d.swayFreq + d.phase) * d.swayAmp + windDrift * ((spanY - y) * 0.38);
      // Wrap X smoothly inside stage bounds
      x = ((x + 7.5) % 15.0 + 15.0) % 15.0 - 7.5;
      var z = d.z0 + Math.cos(t * d.swayFreq * 0.7 + d.phase) * 0.28;

      // Soft scale-in at ceiling and fade-out at ground
      var edgeFade = M.smoothstep(-0.2, 0.6, y) * M.smoothstep(9.0, 7.6, y);
      var sc = d.scale * edgeFade;

      dummy.position.set(x + this.focusPos.x * 0.35, y, z + this.focusPos.z * 0.35);
      dummy.rotation.set(
        d.phase + t * d.spinX,
        d.phase * 1.3 + t * d.spinY,
        d.phase * 0.7 + t * d.spinZ
      );
      dummy.scale.set(sc, sc, sc);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
  };

  // --- Layer 3: HDR-Blooming 3D Embers / Sacred Fireflies -------------------
  VFX3D.prototype._buildDivineEmbers = function () {
    var THREE = this.THREE;
    var rng = M.mulberry32(this.seed + 303);
    var COUNT = 170;
    var geo = new THREE.BufferGeometry();
    var pos = new Float32Array(COUNT * 3);
    this._emberData = [];

    for (var i = 0; i < COUNT; i++) {
      this._emberData.push({
        x0: (rng() - 0.5) * 14.0,
        y0: rng() * 7.2,
        z0: -4.2 + rng() * 7.6,
        riseSpeed: 0.28 + rng() * 0.65,
        orbitR: 0.18 + rng() * 0.55,
        freq: 0.6 + rng() * 1.3,
        phase: rng() * M.TAU
      });
    }

    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    var mat = new THREE.PointsMaterial({
      map: getEmberTexture(THREE),
      color: new THREE.Color(this.colors.ember),
      size: 0.24,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.88,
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
    this._emberMat.opacity = M.clamp(0.88 * intensity, 0, 1.0);
    this._emberMat.size = 0.21 + 0.08 * intensity;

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
      var x = d.x0 + Math.sin(t * d.freq + d.phase) * d.orbitR + this.windX * y * 0.22;
      var z = d.z0 + Math.cos(t * d.freq * 0.8 + d.phase) * d.orbitR;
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
      var w = (isFore ? 5.2 : 7.8) + rng() * 4.5;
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
        baseOpacity: isFore ? 0.20 : 0.30,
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
      // Smooth edge fade at left/right wrap limits so puffs never pop!
      var edgeFade = M.smoothstep(-spanX * 0.5, -spanX * 0.32, x) * M.smoothstep(spanX * 0.5, spanX * 0.32, x);

      p.mesh.position.set(x, y, p.z);
      p.mat.color.setHex(this.colors.mist);
      p.mat.opacity = p.baseOpacity * intensity * edgeFade;
    }
  };

  // --- Layer 5: Diagonal Additive 3D Volumetric God-Rays --------------------
  VFX3D.prototype._buildGodRays = function () {
    var THREE = this.THREE;
    var rng = M.mulberry32(this.seed + 505);
    var grp = new THREE.Group();
    grp.name = 'VFX_GOD_RAYS';
    var tex = getGodRayTexture(THREE);
    var geo = new THREE.PlaneGeometry(1, 1);

    this._godRays = [];
    var COUNT = 7;
    for (var i = 0; i < COUNT; i++) {
      var mat = new THREE.MeshBasicMaterial({
        map: tex,
        color: new THREE.Color(this.colors.ray),
        transparent: true,
        opacity: 0.22,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide
      });
      var mesh = new THREE.Mesh(geo, mat);
      var w = 1.65 + rng() * 1.95;
      var h = 9.5 + rng() * 3.8;
      mesh.scale.set(w, h, 1);
      mesh.renderOrder = 3;
      grp.add(mesh);

      this._godRays.push({
        mesh: mesh,
        mat: mat,
        x0: -4.8 + (i / (COUNT - 1)) * 9.6 + (rng() - 0.5) * 0.8,
        y0: 4.3 + rng() * 1.2,
        z: -3.2 + rng() * 4.4,
        tiltZ: -0.30 + (rng() - 0.5) * 0.14,
        rotY: (rng() - 0.5) * 0.45,
        baseOpacity: 0.16 + rng() * 0.14,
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

  // --- Layer 6: Expanding 3D Ground Sacred Aura Rings & Rising Halos --------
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
        opacity: 0.55,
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
        opacity: 0.42,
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

    // Ground expanding sacred ripples
    for (var i = 0; i < this._groundRings.length; i++) {
      var gr = this._groundRings[i];
      var u = (t * 0.34 + gr.phaseOffset) % 1.0;
      var sc = M.lerp(0.55, 2.75, u);
      var fade = Math.sin(u * Math.PI);
      gr.mesh.position.set(fx, 0.04 + i * 0.004, fz);
      gr.mesh.scale.set(sc, sc, 1);
      gr.mesh.rotation.z = t * (i % 2 === 0 ? 0.25 : -0.22);
      gr.mat.color.setHex(this.colors.aura);
      gr.mat.opacity = 0.65 * intensity * fade;
    }

    // Vertical ascending divine energy halos wrapping around standing/hovering hero
    for (var j = 0; j < this._risingRings.length; j++) {
      var rr = this._risingRings[j];
      var v = (t * 0.42 + rr.phaseOffset) % 1.0;
      var y = fy + M.lerp(0.15, 3.35, v);
      var rsc = M.lerp(1.15, 0.62, v);
      var rFade = Math.sin(v * Math.PI);
      rr.mesh.position.set(fx, y, fz);
      rr.mesh.scale.set(rsc, rsc, 1);
      rr.mesh.rotation.z = -t * 0.45 + j;
      rr.mat.color.setHex(this.colors.aura);
      rr.mat.opacity = 0.46 * intensity * rFade;
    }
  };

  // ==========================================================================
  // 4. PUBLIC DIRECTOR CONTROLS
  // ==========================================================================
  VFX3D.prototype.getPresetNames = function () {
    return Object.keys(VFX_PRESETS);
  };

  VFX3D.prototype.setPreset = function (presetName, overrides) {
    var p = VFX_PRESETS[presetName] || VFX_PRESETS.none;
    this.presetName = VFX_PRESETS[presetName] ? presetName : 'none';
    this.layers.wind_ribbons = p.wind_ribbons;
    this.layers.pushpa_varsha = p.pushpa_varsha;
    this.layers.divine_embers = p.divine_embers;
    this.layers.volumetric_mist = p.volumetric_mist;
    this.layers.god_rays = p.god_rays;
    this.layers.aura_rings = p.aura_rings;
    this.colors = Object.assign({}, p.colors);

    if (overrides && typeof overrides === 'object') {
      var keys = Object.keys(this.layers);
      for (var i = 0; i < keys.length; i++) {
        if (overrides[keys[i]] !== undefined) {
          this.layers[keys[i]] = M.clamp(Number(overrides[keys[i]]) || 0, 0, 1.5);
        }
      }
      if (overrides.colors) {
        Object.assign(this.colors, overrides.colors);
      }
    }
    STUDIO.events.emit('vfx:presetChanged', { preset: this.presetName, layers: Object.assign({}, this.layers) });
    return this;
  };

  VFX3D.prototype.setLayer = function (layerName, intensity, colorHex) {
    if (this.layers[layerName] !== undefined) {
      this.layers[layerName] = M.clamp(Number(intensity) || 0, 0, 1.5);
    }
    if (colorHex !== undefined) {
      if (layerName === 'wind_ribbons') this.colors.ribbon = colorHex;
      else if (layerName === 'divine_embers') this.colors.ember = colorHex;
      else if (layerName === 'volumetric_mist') this.colors.mist = colorHex;
      else if (layerName === 'god_rays') this.colors.ray = colorHex;
      else if (layerName === 'aura_rings') this.colors.aura = colorHex;
    }
    return this;
  };

  VFX3D.prototype.setFocusPosition = function (x, y, z) {
    this.focusPos.x = Number(x) || 0;
    this.focusPos.y = Number(y) || 0;
    this.focusPos.z = Number(z) || 0;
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

    // Optional live tracking of actor X/Z + airLiftY
    if (this.trackActorId && eng) {
      var actor = eng.getActor(this.trackActorId);
      if (actor && actor.group) {
        this.focusPos.x = actor.group.position.x;
        this.focusPos.y = actor.group.position.y + (typeof actor.getAirLiftY === 'function' ? actor.getAirLiftY() : 0);
        this.focusPos.z = actor.group.position.z;
      }
    }

    this._updateWindRibbons(t, this.layers.wind_ribbons);
    this._updatePushpaVarsha(t, this.layers.pushpa_varsha);
    this._updateDivineEmbers(t, this.layers.divine_embers);
    this._updateVolumetricMist(t, this.layers.volumetric_mist);
    this._updateGodRays(t, this.layers.god_rays);
    this._updateAuraRings(t, this.layers.aura_rings);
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
    this.engine = null;
  };

  // ==========================================================================
  // 5. EXPORT & REGISTER MODULE ON `window.UNTOLD_STUDIO`
  // ==========================================================================
  var VFX3DAPI = {
    VFX3D: VFX3D,
    VFX_PRESETS: VFX_PRESETS,
    createVFX: function (engine, options) {
      return new VFX3D(engine, options);
    }
  };

  STUDIO.VFX3D = VFX3D;
  STUDIO.VFX_PRESETS = VFX_PRESETS;
  STUDIO.registerModule('vfx_3d', VFX3DAPI, { version: '6.0.0', phase: 1 });
})(window);