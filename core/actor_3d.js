/**
 * ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO (v6.4 Cinema Pro)
 * FILE #6: core/actor_3d.js
 * ----------------------------------------------------------------------------
 * HD-2.5D Actor Bridge Standing Inside Real 3D Three.js World:
 *  1. Zero-Pixelation Adaptive Vector Super-Sampling (`1024` live full-body ->
 *     `2048` live close-up / 1080p export -> `2560`/`3072` 4K UHD & macro!)
 *     with WebGL2 r187-safe CanvasTexture replacement.
 *  2. Calibrated Cinema PBR Material (`color: 0xd8d8d8`, `map` + `emissiveMap`
 *     with `emissiveIntensity: 0.32 + aura * 0.22`) -> rich painted contrast!
 *  3. Real 3D RGBA Silhouette Shadows (`MeshDepthMaterial`, `alphaTest: 0.42`)
 *     + Dynamic Ground Contact Shadow Disc that shrinks/fades with `airLiftY`!
 *  4. v6.4 Pro Upgrades:
 *     - Per-Actor Isolated Smooth Transition ID (`actorId: this.id`)
 *     - Deterministic 3D Stage Locomotion (`setMotion` / `moveFrom -> moveTo`)
 *       so characters walk & fly across real 3D space with moving 3D shadows!
 *     - Celestial Translucency & Materialization (`setOpacity` / `setFade`)
 *       for Pavandev / Vayudev manifesting from invisible air in Part 5!
 *     - Action-Coupled Natural Eye Gaze (`_resolveAutoGaze`)
 *     - Live Rig-Joint Accurate `getWorldFocus(zone)`
 * ============================================================================
 */
(function (global) {
  'use strict';

  var STUDIO = global.UNTOLD_STUDIO;
  if (!STUDIO || !STUDIO.MathKit || !STUDIO.RigSkeleton || !STUDIO.ActionManager || !STUDIO.SacredArt) {
    throw new Error('UNTOLD_STUDIO: engine_3d, rig_skeleton, action_manager & sacred_art must be loaded before core/actor_3d.js');
  }

  var M = STUDIO.MathKit;
  var Rig = STUDIO.RigSkeleton;
  var ActMgr = STUDIO.ActionManager;
  var Art = STUDIO.SacredArt;
  var CM = Rig.CANVAS_METRICS;

  var BASE_WORLD_SIZE = 4.20;
  var GROUND_NORM_OFFSET = (CM.groundY / CM.size) - 0.5;
  var SOLE_CLEARANCE_M = 0.018;

  // ==========================================================================
  // 1. SHARED PROCEDURAL GROUND CONTACT SHADOW DISC TEXTURE
  // ==========================================================================
  var _sharedContactTex = null;

  function getContactShadowTexture(THREE) {
    if (_sharedContactTex) return _sharedContactTex;
    var c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    var ctx = c.getContext('2d');
    var g = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
    g.addColorStop(0.00, 'rgba(6, 4, 8, 0.88)');
    g.addColorStop(0.45, 'rgba(10, 6, 12, 0.52)');
    g.addColorStop(0.78, 'rgba(12, 8, 16, 0.16)');
    g.addColorStop(1.00, 'rgba(12, 8, 16, 0.00)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);

    var tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    tex.__studioShared = true;
    _sharedContactTex = tex;
    return tex;
  }

  // ==========================================================================
  // 2. ACTION-COUPLED NATURAL EYE GAZE HELPER
  // ==========================================================================
  function resolveAutoGaze(actionId, variant, view) {
    if (view === 'back') return { x: 0, y: 0 };
    var key = (String(actionId || '') + ':' + String(variant || '')).toLowerCase();
    var dirSign = (view === 'front') ? 0 : 1;

    if (key.indexOf('ocean_gaze') !== -1 || key.indexOf('peak_serenity') !== -1) {
      return { x: dirSign * 0.22, y: -0.14 };
    }
    if (key.indexOf('flying') !== -1 || key.indexOf('surya') !== -1) {
      return { x: dirSign * 0.26, y: -0.30 };
    }
    if (key.indexOf('kneel_bhakti') !== -1 || key.indexOf('deep_bow') !== -1 || key.indexOf('rock_contemplate') !== -1) {
      return { x: dirSign * 0.08, y: 0.18 };
    }
    if (key.indexOf('hover_abhaya') !== -1 || key.indexOf('elder_preach') !== -1) {
      return { x: dirSign * 0.14, y: 0.14 };
    }
    if (key.indexOf('fearless_challenge') !== -1) {
      return { x: dirSign * 0.20, y: -0.08 };
    }
    return { x: 0, y: 0 };
  }

  // ==========================================================================
  // 3. ACTOR 3D CLASS
  // ==========================================================================
  function Actor3D(engine, options) {
    var THREE = (engine && engine.THREE) || (global.THREE_KIT && global.THREE_KIT.THREE);
    if (!THREE) {
      throw new Error('UNTOLD_STUDIO: THREE is required to instantiate Actor3D.');
    }

    this.THREE = THREE;
    this.engine = engine || null;
    var o = Object.assign({
      id: 'actor_' + Date.now(),
      character: '__calibration_hero',
      profile: null,
      action: '__default_idle',
      variant: null,
      view: 'hero',
      facing: 1,
      expression: 'calm',
      x: 0,
      y: 0,
      z: 0,
      scale: 1.0,
      worldSize: BASE_WORLD_SIZE,
      aura: 0.48,
      opacity: 1.0,
      windX: -0.45,
      windStrength: 0.35,
      gazeX: 0,
      gazeY: 0,
      testLipSync: false,
      lipSync: null,
      showBones: false,
      billboardY: false,
      billboardStrength: 0.72,
      visible: true,
      seed: 108,
      paletteOverrides: null,
      characterParams: null
    }, options || {});

    this.id = o.id;
    this.state = {
      character: o.character,
      profileOverride: o.profile,
      action: o.action,
      variant: o.variant,
      blendFrom: null,
      blendFromVariant: null,
      blendAlpha: 1,
      speed: 1.0,
      phaseOffset: 0,
      intensity: 1.0,
      actionParams: {},
      poseOverrides: null,
      view: o.view,
      facing: o.facing === -1 ? -1 : 1,
      expression: o.expression,
      x: Number(o.x) || 0,
      y: Number(o.y) || 0,
      z: Number(o.z) || 0,
      scale: Math.max(0.15, Number(o.scale) || 1.0),
      worldSizeOverride: o.worldSize !== BASE_WORLD_SIZE ? o.worldSize : null,
      aura: M.clamp(Number(o.aura) !== undefined ? Number(o.aura) : 0.48, 0, 1.8),
      opacity: M.clamp(o.opacity !== undefined ? Number(o.opacity) : 1.0, 0, 1.0),
      windX: Number(o.windX) || -0.45,
      windStrength: M.clamp(Number(o.windStrength) || 0.35, 0, 2.0),
      gazeX: Number(o.gazeX) || 0,
      gazeY: Number(o.gazeY) || 0,
      testLipSync: !!o.testLipSync,
      lipSync: o.lipSync || null,
      showBones: !!o.showBones,
      billboardY: !!o.billboardY,
      billboardStrength: M.clamp(Number(o.billboardStrength) || 0.72, 0, 1),
      visible: !!o.visible,
      seed: (o.seed | 0) || 108,
      propMode: null,
      paletteOverrides: o.paletteOverrides || null,
      characterParams: o.characterParams || {},
      motion: null,
      fade: null
    };

    var initTexSize = 1024;
    this._texSize = initTexSize;
    this.canvas = document.createElement('canvas');
    this.canvas.width = initTexSize;
    this.canvas.height = initTexSize;
    this.ctx = this.canvas.getContext('2d');

    var maxAniso = (engine && engine.renderer && engine.renderer.capabilities && engine.renderer.capabilities.getMaxAnisotropy)
      ? engine.renderer.capabilities.getMaxAnisotropy()
      : 4;
    this._anisotropy = Math.min(8, maxAniso);

    var tex = this._createCanvasTexture(this.canvas);
    this.texture = tex;

    var mat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(0xd8d8d8),
      map: tex,
      emissive: new THREE.Color(0xffffff),
      emissiveMap: tex,
      emissiveIntensity: 0.32 + this.state.aura * 0.22,
      roughness: 0.85,
      metalness: 0.02,
      transparent: true,
      opacity: this.state.opacity,
      alphaTest: 0.012,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    this.material = mat;

    var depthMat = new THREE.MeshDepthMaterial({
      depthPacking: THREE.RGBADepthPacking,
      map: tex,
      alphaTest: 0.42
    });
    this.depthMaterial = depthMat;

    this.group = new THREE.Group();
    this.group.name = 'ACTOR_' + this.id;
    this.group.position.set(this.state.x, this.state.y, this.state.z);

    var planeGeo = new THREE.PlaneGeometry(BASE_WORLD_SIZE, BASE_WORLD_SIZE);
    var planeMesh = new THREE.Mesh(planeGeo, mat);
    planeMesh.name = 'ACTOR_PLANE_' + this.id;
    planeMesh.castShadow = this.state.opacity >= 0.28;
    planeMesh.receiveShadow = false;
    planeMesh.customDepthMaterial = depthMat;
    planeMesh.renderOrder = 2;
    this.planeMesh = planeMesh;
    this.group.add(planeMesh);

    var contactGeo = new THREE.PlaneGeometry(1.85, 1.12);
    var contactMat = new THREE.MeshBasicMaterial({
      map: getContactShadowTexture(THREE),
      transparent: true,
      opacity: 0.50 * this.state.opacity,
      depthWrite: false
    });
    var contactMesh = new THREE.Mesh(contactGeo, contactMat);
    contactMesh.name = 'ACTOR_CONTACT_SHADOW_' + this.id;
    contactMesh.rotation.x = -Math.PI * 0.5;
    contactMesh.position.set(0, 0.012, 0);
    contactMesh.renderOrder = 1;
    this.contactShadowMesh = contactMesh;
    this.contactShadowMat = contactMat;
    this.group.add(contactMesh);

    this.lastRig = null;
    this.lastExpression = null;
    this._currentAirLiftY = 0;
    this._revision = 1;
    this._lastRenderSig = '';
    this._disposed = false;

    this._syncPlaneTransform(0, 0);
  }

  // ==========================================================================
  // 4. ADAPTIVE SUPER-SAMPLING & METRICS
  // ==========================================================================
  Actor3D.prototype._createCanvasTexture = function (canvasEl) {
    var THREE = this.THREE;
    var tex = new THREE.CanvasTexture(canvasEl);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.anisotropy = this._anisotropy || 4;
    return tex;
  };

  Actor3D.prototype._ensureTextureResolution = function (eng, exportMode) {
    var camDist = 6.4;
    if (eng && eng.camera && this.group) {
      var dx = eng.camera.position.x - this.group.position.x;
      var dy = eng.camera.position.y - (this.group.position.y + 1.85);
      var dz = eng.camera.position.z - this.group.position.z;
      camDist = Math.max(0.5, Math.hypot(dx, dy, dz));
    }

    var maxTex = (eng && eng.renderer && eng.renderer.capabilities && eng.renderer.capabilities.maxTextureSize) || 4096;
    var targetSize = 1024;

    if (exportMode) {
      var is4KExport = eng && eng.state && Math.max(eng.state.width, eng.state.height) >= 2500;
      if (camDist < 4.4) {
        targetSize = Math.min(3072, maxTex);
      } else if (is4KExport) {
        targetSize = Math.min(2560, maxTex);
      } else {
        targetSize = Math.min(2048, maxTex);
      }
    } else {
      if (camDist < 4.0) {
        targetSize = Math.min(2048, maxTex);
      } else {
        targetSize = 1024;
      }
    }

    if (this._texSize !== targetSize) {
      this._texSize = targetSize;
      this.canvas.width = targetSize;
      this.canvas.height = targetSize;
      this.ctx = this.canvas.getContext('2d');

      var oldTex = this.texture;
      var newTex = this._createCanvasTexture(this.canvas);
      this.texture = newTex;

      if (this.material) {
        this.material.map = newTex;
        this.material.emissiveMap = newTex;
        this.material.needsUpdate = true;
      }
      if (this.depthMaterial) {
        this.depthMaterial.map = newTex;
        this.depthMaterial.needsUpdate = true;
      }
      if (oldTex) oldTex.dispose();
      this._lastRenderSig = '';
    }
    return this._texSize;
  };

  Actor3D.prototype._getCharacterDef = function () {
    var cid = this.state.character;
    if (cid && cid !== '__calibration_hero' && STUDIO.characters[cid]) {
      return STUDIO.characters[cid];
    }
    return null;
  };

  Actor3D.prototype._getEffectiveWorldSize = function (charDef) {
    if (this.state.worldSizeOverride) return this.state.worldSizeOverride * this.state.scale;
    var baseW = (charDef && charDef.worldSize) ? charDef.worldSize : BASE_WORLD_SIZE;
    return baseW * this.state.scale;
  };

  Actor3D.prototype._syncPlaneTransform = function (airLiftY, pelvisOffsetPx) {
    var charDef = this._getCharacterDef();
    var effWorldH = this._getEffectiveWorldSize(charDef);
    var meshScale = effWorldH / BASE_WORLD_SIZE;
    var lift = Math.max(0, Number(airLiftY) || 0);
    this._currentAirLiftY = lift;

    var basePlaneY = effWorldH * GROUND_NORM_OFFSET + SOLE_CLEARANCE_M;

    this.planeMesh.scale.set(meshScale, meshScale, 1);
    this.planeMesh.position.set(0, basePlaneY + lift, 0);

    var op = M.clamp(this.state.opacity, 0, 1);
    this.material.opacity = op;
    this.planeMesh.castShadow = op >= 0.28;

    var pxToMeters = effWorldH / CM.size;
    var swayX = (pelvisOffsetPx || 0) * pxToMeters * this.state.facing;
    var liftFactor = M.clamp(1 / (1 + lift * 0.78), 0.22, 1.0);
    var shadowScale = meshScale * (0.52 + 0.48 * liftFactor);

    this.contactShadowMesh.position.set(swayX, 0.012, 0);
    this.contactShadowMesh.scale.set(shadowScale, shadowScale, 1);
    this.contactShadowMat.opacity = 0.52 * liftFactor * liftFactor * op;

    this.group.position.set(this.state.x, this.state.y, this.state.z);
    this.group.visible = !!this.state.visible && op > 0.005;

    this.material.emissiveIntensity = 0.32 + this.state.aura * 0.22;
  };

  // ==========================================================================
  // 5. DIRECTOR & LAB MUTATION API (CHAINABLE!)
  // ==========================================================================
  Actor3D.prototype._markDirty = function () {
    this._revision++;
    return this;
  };

  Actor3D.prototype.setCharacter = function (charId, params) {
    this.state.character = charId || '__calibration_hero';
    if (params) this.state.characterParams = Object.assign({}, params);
    var def = this._getCharacterDef();
    if (def && def.defaultAura !== undefined && this.state.aura === 0.48) {
      this.state.aura = def.defaultAura;
    }
    return this._markDirty();
  };

  Actor3D.prototype.setAction = function (actionId, opts) {
    var o = opts || {};
    this.state.action = actionId || '__default_idle';
    this.state.variant = o.variant !== undefined ? o.variant : null;
    this.state.blendFrom = o.blendFrom || null;
    this.state.blendFromVariant = o.blendFromVariant || null;
    this.state.blendAlpha = o.blendAlpha !== undefined ? M.clamp(o.blendAlpha, 0, 1) : 1;
    if (o.speed !== undefined) this.state.speed = o.speed;
    if (o.phaseOffset !== undefined) this.state.phaseOffset = o.phaseOffset;
    if (o.intensity !== undefined) this.state.intensity = o.intensity;
    if (o.params !== undefined) this.state.actionParams = o.params || {};
    if (o.poseOverrides !== undefined) this.state.poseOverrides = o.poseOverrides;
    return this._markDirty();
  };

  Actor3D.prototype.setView = function (viewId) {
    if (viewId === 'hero' || viewId === 'front' || viewId === 'side' || viewId === 'back') {
      this.state.view = viewId;
      this._markDirty();
    }
    return this;
  };

  Actor3D.prototype.setFacing = function (facing) {
    this.state.facing = facing === -1 ? -1 : 1;
    return this._markDirty();
  };

  Actor3D.prototype.toggleFacing = function () {
    return this.setFacing(this.state.facing === 1 ? -1 : 1);
  };

  Actor3D.prototype.setExpression = function (expr) {
    this.state.expression = expr || 'calm';
    return this._markDirty();
  };

  Actor3D.prototype.setPosition = function (x, y, z) {
    this.state.x = Number(x) || 0;
    this.state.y = Number(y) || 0;
    this.state.z = Number(z) || 0;
    this.state.motion = null;
    this.group.position.set(this.state.x, this.state.y, this.state.z);
    return this;
  };

  // Deterministic 3D World Locomotion Path (Walk / Fly across stage!)
  Actor3D.prototype.setMotion = function (motionSpec) {
    if (!motionSpec) {
      this.state.motion = null;
      return this;
    }
    var from = Array.isArray(motionSpec.from) ? motionSpec.from : [this.state.x, this.state.y, this.state.z];
    var to = Array.isArray(motionSpec.to) ? motionSpec.to : from;
    this.state.motion = {
      from: [Number(from[0]) || 0, Number(from[1]) || 0, Number(from[2]) || 0],
      to: [Number(to[0]) || 0, Number(to[1]) || 0, Number(to[2]) || 0],
      start: Number(motionSpec.start) || 0,
      duration: Math.max(0.01, Number(motionSpec.duration) || 3.0),
      ease: motionSpec.ease || 'easeInOutSine'
    };
    return this;
  };

  Actor3D.prototype.clearMotion = function () {
    this.state.motion = null;
    return this;
  };

  Actor3D.prototype.setOpacity = function (opacityVal) {
    this.state.opacity = M.clamp(Number(opacityVal), 0, 1);
    this.state.fade = null;
    this.material.opacity = this.state.opacity;
    this.planeMesh.castShadow = this.state.opacity >= 0.28;
    return this;
  };

  // Deterministic Celestial Materialization / Fade (Vayudev Part 5!)
  Actor3D.prototype.setFade = function (fadeSpec) {
    if (!fadeSpec) {
      this.state.fade = null;
      return this;
    }
    this.state.fade = {
      from: M.clamp(fadeSpec.from !== undefined ? Number(fadeSpec.from) : this.state.opacity, 0, 1),
      to: M.clamp(fadeSpec.to !== undefined ? Number(fadeSpec.to) : 1.0, 0, 1),
      start: Number(fadeSpec.start) || 0,
      duration: Math.max(0.01, Number(fadeSpec.duration) || 1.5),
      ease: fadeSpec.ease || 'easeInOutCubic'
    };
    return this;
  };

  Actor3D.prototype.setScale = function (scale) {
    this.state.scale = Math.max(0.15, Number(scale) || 1.0);
    return this._markDirty();
  };

  Actor3D.prototype.setAura = function (auraVal) {
    this.state.aura = M.clamp(Number(auraVal) || 0, 0, 1.8);
    this.material.emissiveIntensity = 0.32 + this.state.aura * 0.22;
    return this._markDirty();
  };

  Actor3D.prototype.setWind = function (windX, windStrength) {
    if (windX !== undefined) this.state.windX = Number(windX) || 0;
    if (windStrength !== undefined) this.state.windStrength = M.clamp(Number(windStrength) || 0, 0, 2.0);
    return this._markDirty();
  };

  Actor3D.prototype.setLipSync = function (lipPayload) {
    this.state.lipSync = lipPayload || null;
    return this._markDirty();
  };

  Actor3D.prototype.setTestLipSync = function (enabled) {
    this.state.testLipSync = !!enabled;
    return this._markDirty();
  };

  Actor3D.prototype.setShowBones = function (enabled) {
    this.state.showBones = !!enabled;
    return this._markDirty();
  };

  Actor3D.prototype.setVisible = function (visible) {
    this.state.visible = !!visible;
    this.group.visible = this.state.visible;
    return this;
  };

  Actor3D.prototype.setBillboardY = function (enabled, strength) {
    this.state.billboardY = !!enabled;
    if (strength !== undefined) this.state.billboardStrength = M.clamp(strength, 0, 1);
    if (!this.state.billboardY) this.planeMesh.rotation.y = 0;
    return this;
  };

  Actor3D.prototype.applyState = function (cue) {
    if (!cue || typeof cue !== 'object') return this;
    var s = this.state;
    if (cue.character !== undefined) s.character = cue.character;
    if (cue.profile !== undefined) s.profileOverride = cue.profile;
    if (cue.action !== undefined) s.action = cue.action;
    if (cue.variant !== undefined) s.variant = cue.variant;
    if (cue.blendFrom !== undefined) s.blendFrom = cue.blendFrom;
    if (cue.blendFromVariant !== undefined) s.blendFromVariant = cue.blendFromVariant;
    if (cue.blendAlpha !== undefined) s.blendAlpha = M.clamp(cue.blendAlpha, 0, 1);
    if (cue.speed !== undefined) s.speed = cue.speed;
    if (cue.phaseOffset !== undefined) s.phaseOffset = cue.phaseOffset;
    if (cue.intensity !== undefined) s.intensity = cue.intensity;
    if (cue.actionParams !== undefined) s.actionParams = cue.actionParams || {};
    if (cue.poseOverrides !== undefined) s.poseOverrides = cue.poseOverrides;
    if (cue.view !== undefined) s.view = cue.view;
    if (cue.facing !== undefined) s.facing = cue.facing === -1 ? -1 : 1;
    if (cue.expression !== undefined) s.expression = cue.expression;
    if (cue.x !== undefined) { s.x = Number(cue.x) || 0; s.motion = null; }
    if (cue.y !== undefined) { s.y = Number(cue.y) || 0; s.motion = null; }
    if (cue.z !== undefined) { s.z = Number(cue.z) || 0; s.motion = null; }
    if (cue.motion !== undefined) this.setMotion(cue.motion);
    if (cue.moveFrom && cue.moveTo) {
      this.setMotion({
        from: cue.moveFrom,
        to: cue.moveTo,
        start: cue.moveStart || 0,
        duration: cue.moveDuration || 3.0,
        ease: cue.moveEase || 'easeInOutSine'
      });
    }
    if (cue.scale !== undefined) s.scale = Math.max(0.15, Number(cue.scale) || 1.0);
    if (cue.aura !== undefined) s.aura = M.clamp(Number(cue.aura) || 0, 0, 1.8);
    if (cue.opacity !== undefined) { s.opacity = M.clamp(Number(cue.opacity), 0, 1); s.fade = null; }
    if (cue.fade !== undefined) this.setFade(cue.fade);
    if (cue.windX !== undefined) s.windX = Number(cue.windX) || 0;
    if (cue.windStrength !== undefined) s.windStrength = M.clamp(Number(cue.windStrength) || 0, 0, 2.0);
    if (cue.gazeX !== undefined) s.gazeX = Number(cue.gazeX) || 0;
    if (cue.gazeY !== undefined) s.gazeY = Number(cue.gazeY) || 0;
    if (cue.lipSync !== undefined) s.lipSync = cue.lipSync;
    if (cue.testLipSync !== undefined) s.testLipSync = !!cue.testLipSync;
    if (cue.propMode !== undefined) s.propMode = cue.propMode;
    if (cue.visible !== undefined) s.visible = !!cue.visible;
    if (cue.billboardY !== undefined) s.billboardY = !!cue.billboardY;
    if (cue.characterParams !== undefined) s.characterParams = cue.characterParams || {};
    return this._markDirty();
  };

  Actor3D.prototype.getAirLiftY = function () {
    return this._currentAirLiftY;
  };

  Actor3D.prototype.getWorldFocus = function (zone) {
    if (STUDIO.CameraRig && typeof STUDIO.CameraRig.resolveActorZoneWorldPos === 'function') {
      return STUDIO.CameraRig.resolveActorZoneWorldPos(this, zone);
    }
    var lift = this._currentAirLiftY;
    var sc = this.state.scale;
    var localY = 1.85 * sc;
    if (zone === 'head' || zone === 'eyes') localY = 2.84 * sc;
    else if (zone === 'chest') localY = 2.28 * sc;
    else if (zone === 'hands') localY = 1.80 * sc;
    else if (zone === 'feet') localY = 0.35 * sc;
    return {
      x: this.state.x,
      y: this.state.y + localY + lift,
      z: this.state.z
    };
  };

  // ==========================================================================
  // 6. DETERMINISTIC PER-FRAME UPDATE & SUPER-SAMPLED 2.5D RENDER PIPELINE
  // ==========================================================================
  Actor3D.prototype.update = function (timeSec, engine, opts) {
    if (this._disposed) return;
    var eng = engine || this.engine;
    var o = opts || {};
    var s = this.state;
    var t = Math.max(0, timeSec || 0);

    // 1. Evaluate Deterministic 3D Stage Locomotion (`s.motion`)
    if (s.motion) {
      var m = s.motion;
      var uRaw = M.clamp((t - m.start) / m.duration, 0, 1);
      var easeFn = typeof M[m.ease] === 'function' ? M[m.ease] : M.easeInOutSine;
      var u = easeFn(uRaw);
      s.x = M.lerp(m.from[0], m.to[0], u);
      s.y = M.lerp(m.from[1], m.to[1], u);
      s.z = M.lerp(m.from[2], m.to[2], u);
    }

    // 2. Evaluate Deterministic Celestial Opacity Fade (`s.fade`)
    if (s.fade) {
      var f = s.fade;
      var fRaw = M.clamp((t - f.start) / f.duration, 0, 1);
      var fEase = typeof M[f.ease] === 'function' ? M[f.ease] : M.easeInOutCubic;
      s.opacity = M.lerp(f.from, f.to, fEase(fRaw));
    }

    this.group.visible = !!s.visible && s.opacity > 0.005;
    if (!this.group.visible) return;

    if (s.billboardY && eng && eng.camera) {
      var dx = eng.camera.position.x - s.x;
      var dz = eng.camera.position.z - s.z;
      var targetYaw = Math.atan2(dx, dz);
      this.planeMesh.rotation.y = M.clamp(targetYaw * s.billboardStrength, -0.85, 0.85);
    } else {
      this.planeMesh.rotation.y = 0;
    }

    var sun = (eng && typeof eng.getSunInfo === 'function')
      ? eng.getSunInfo()
      : { dirX: 0.55, dirY: 0.72, keyColor: '#fff5e0', rimColor: '#b8e0ff' };

    var exportMode = !!(o.exportMode || (eng && eng.state && eng.state.exportMode));
    var targetTexSize = this._ensureTextureResolution(eng, exportMode);
    var texScale = targetTexSize / CM.size;

    var lipSig = s.lipSync
      ? (typeof s.lipSync === 'number' ? s.lipSync.toFixed(2) : (Number(s.lipSync.open) || 0).toFixed(2))
      : (s.testLipSync ? 'test' : '0');
    var exprSig = typeof s.expression === 'string'
      ? s.expression
      : ((s.expression && s.expression.to) ? (s.expression.from + '>' + s.expression.to + ':' + (s.expression.alpha || 0).toFixed(2)) : 'obj');

    var sig = [
      Math.round(t * 1000),
      this._revision,
      targetTexSize,
      s.character,
      s.action,
      s.variant || '',
      s.blendFrom || '',
      s.blendAlpha.toFixed(2),
      s.view,
      s.facing,
      exprSig,
      lipSig,
      s.windX.toFixed(2),
      s.windStrength.toFixed(2),
      sun.dirX.toFixed(2),
      s.aura.toFixed(2),
      s.showBones ? 1 : 0,
      exportMode ? 1 : 0
    ].join('|');

    if (sig === this._lastRenderSig && !o.forceRedraw) {
      this._syncPlaneTransform(this._currentAirLiftY, this.lastRig ? this.lastRig.pelvis.x : 0);
      return;
    }
    this._lastRenderSig = sig;

    var charDef = this._getCharacterDef();
    var profileName = s.profileOverride || (charDef && charDef.profile) || 'hero_male_muscular';
    var profileOverrides = (charDef && charDef.profileOverrides) || null;

    var rigEnv = {
      timeSec: t,
      facing: s.facing,
      windX: s.windX,
      windStrength: s.windStrength,
      lightDirX: sun.dirX,
      lightDirY: sun.dirY,
      seed: s.seed,
      profileOverrides: profileOverrides
    };

    // 3. Solve Rig (Passes `actorId: this.id` for Isolated Smooth Action Cross-Fades!)
    var rig;
    if (charDef && typeof charDef.solveCustomRig === 'function') {
      rig = charDef.solveCustomRig(t, s, rigEnv);
    } else {
      rig = ActMgr.solveActionRig({
        actorId: this.id,
        profile: profileName,
        action: s.action,
        variant: s.variant,
        blendFrom: s.blendFrom,
        blendFromVariant: s.blendFromVariant,
        blendAlpha: s.blendAlpha,
        view: s.view,
        speed: s.speed,
        phaseOffset: s.phaseOffset,
        intensity: s.intensity,
        params: s.actionParams,
        poseOverrides: s.poseOverrides
      }, t, rigEnv);
    }

    if (s.propMode) rig.propMode = s.propMode;
    this.lastRig = rig;

    // 4. Solve Decoupled Facial Expression + Action-Coupled Natural Eye Gaze + Lip-Sync
    var autoGaze = (Math.abs(s.gazeX) < 0.001 && Math.abs(s.gazeY) < 0.001)
      ? resolveAutoGaze(s.action, s.variant, rig.view)
      : { x: s.gazeX, y: s.gazeY };

    var expr = ActMgr.solveExpression(s.expression, t, {
      seed: s.seed,
      gazeX: autoGaze.x,
      gazeY: autoGaze.y,
      lipSync: s.lipSync,
      testLipSync: s.testLipSync
    });
    this.lastExpression = expr;

    // 5. Apply REAL 3D airLiftY & Floor-Flush Alignment
    this._syncPlaneTransform(rig.airLiftY || 0, rig.pelvis ? rig.pelvis.x : 0);

    // 6. Paint Super-Sampled Transparent Character Canvas
    var ctx = this.ctx;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, targetTexSize, targetTexSize);

    ctx.save();
    ctx.scale(texScale, texScale);
    ctx.translate(CM.originX, CM.groundY);
    if (s.facing === -1) {
      ctx.scale(-1, 1);
    }

    var drawOpts = {
      exportMode: exportMode,
      texSize: targetTexSize,
      texScale: texScale,
      aura: s.aura,
      opacity: s.opacity,
      sun: sun,
      timeSec: t,
      params: s.characterParams || {},
      palette: s.paletteOverrides || (charDef && charDef.palette) || null
    };

    try {
      if (charDef && charDef.views && typeof charDef.views[rig.view] === 'function') {
        charDef.views[rig.view](ctx, rig, expr, drawOpts);
      } else if (charDef && typeof charDef.draw === 'function') {
        charDef.draw(ctx, rig, expr, drawOpts);
      } else {
        Art.drawCalibrationHero(ctx, rig, expr, drawOpts);
      }
    } catch (err) {
      STUDIO.log('ACTOR', 'Draw error on "' + s.character + '" [' + rig.view + ']: ' + err.message, 'error');
    }

    if (s.showBones && !exportMode) {
      Rig.drawSkeletonDebug(ctx, rig);
    }

    ctx.restore();
    this.texture.needsUpdate = true;
  };

  // ==========================================================================
  // 7. CLEAN GPU DISPOSAL
  // ==========================================================================
  Actor3D.prototype.dispose = function () {
    if (this._disposed) return;
    this._disposed = true;
    if (this.planeMesh && this.planeMesh.geometry) this.planeMesh.geometry.dispose();
    if (this.contactShadowMesh && this.contactShadowMesh.geometry) this.contactShadowMesh.geometry.dispose();
    if (this.material) this.material.dispose();
    if (this.depthMaterial) this.depthMaterial.dispose();
    if (this.contactShadowMat) this.contactShadowMat.dispose();
    if (this.texture) this.texture.dispose();
    this.canvas.width = 1;
    this.canvas.height = 1;
    this.engine = null;
  };

  // ==========================================================================
  // 8. EXPORT & REGISTER MODULE ON `window.UNTOLD_STUDIO`
  // ==========================================================================
  var Actor3DAPI = {
    Actor3D: Actor3D,
    BASE_WORLD_SIZE: BASE_WORLD_SIZE,
    createActor: function (engine, options) {
      return new Actor3D(engine, options);
    }
  };

  STUDIO.Actor3D = Actor3D;
  STUDIO.registerModule('actor_3d', Actor3DAPI, { version: '6.4.0', phase: 1 });
})(window);