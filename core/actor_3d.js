/**
 * ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO (v6.2)
 * FILE #6: core/actor_3d.js
 * ----------------------------------------------------------------------------
 * HD-2.5D Actor Bridge Standing Inside Real 3D Three.js World:
 *  1. Zero-Pixelation Adaptive Vector Super-Sampling (`1024` Live Full-Body ->
 *     `2048` Live Close-Up / 1080p Export -> `2560/3072` 4K UHD & Close-Up!)
 *     with WebGL2 r187-safe CanvasTexture recreation & anisotropy: 8!
 *  2. Rich Calibrated Cinema PBR Material (`color: 0xd8d8d8`, `emissiveMap`
 *     with `emissiveIntensity: 0.32 + aura * 0.22`) -> preserves sculpted
 *     3D painted muscle shading & gold reflections with ZERO wash-out!
 *  3. Real 3D RGBA Silhouette Shadows (`MeshDepthMaterial`, `alphaTest: 0.42`)
 *     + Dynamic Ground Contact Shadow Disc that shrinks/fades with `airLiftY`!
 *  4. Real 3D `airLiftY` Elevation (`planeMesh.position.y = basePlaneY + lift`)
 *     -> 0.00% top-edge Halo/Fist clipping EVER!
 *  5. Smart Flip (`facing: +1|-1`) strictly inside 2D canvas + auto 3D Sun &
 *     Wind synchronization + Smart Dirty-Check Cache (60 FPS tablet orbit!)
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
  var GROUND_NORM_OFFSET = (CM.groundY / CM.size) - 0.5; // +0.390625 -> feet sit dead-flush on y=0!
  var SOLE_CLEARANCE_M = 0.018;

  // ==========================================================================
  // 1. SHARED PROCEDURAL GROUND CONTACT SHADOW DISC TEXTURE (ZERO BLOAT!)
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
  // 2. ACTOR 3D CLASS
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
      aura: 0.45,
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
      aura: M.clamp(Number(o.aura) || 0, 0, 1.8),
      windX: Number(o.windX) || -0.45,
      windStrength: M.clamp(Number(o.windStrength) || 0, 0, 2.0),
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
      characterParams: o.characterParams || {}
    };

    // Dedicated Adaptive-Resolution Square Transparent 2D Paint Canvas
    this._texSize = 1024;
    this._maxGpuTex = (engine && engine.renderer && engine.renderer.capabilities && engine.renderer.capabilities.maxTextureSize)
      ? Math.min(4096, engine.renderer.capabilities.maxTextureSize)
      : 2048;
    this._maxAniso = (engine && engine.renderer && engine.renderer.capabilities && engine.renderer.capabilities.getMaxAnisotropy)
      ? Math.min(8, engine.renderer.capabilities.getMaxAnisotropy())
      : 4;

    this.canvas = document.createElement('canvas');
    this.canvas.width = this._texSize;
    this.canvas.height = this._texSize;
    this.ctx = this.canvas.getContext('2d');

    this.texture = this._createCanvasTexture();

    // Calibrated Rich Cinema PBR Material
    var mat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(0xd8d8d8),
      map: this.texture,
      emissive: new THREE.Color(0xffffff),
      emissiveMap: this.texture,
      emissiveIntensity: 0.32 + this.state.aura * 0.22,
      roughness: 0.86,
      metalness: 0.02,
      transparent: true,
      alphaTest: 0.012,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    this.material = mat;

    // REAL 3D RGBA Silhouette Shadow Material
    var depthMat = new THREE.MeshDepthMaterial({
      depthPacking: THREE.RGBADepthPacking,
      map: this.texture,
      alphaTest: 0.42
    });
    this.depthMaterial = depthMat;

    // Root 3D Group sitting at actor's ground world coordinates (x, y, z)
    this.group = new THREE.Group();
    this.group.name = 'ACTOR_' + this.id;
    this.group.position.set(this.state.x, this.state.y, this.state.z);

    var planeGeo = new THREE.PlaneGeometry(BASE_WORLD_SIZE, BASE_WORLD_SIZE);
    var planeMesh = new THREE.Mesh(planeGeo, mat);
    planeMesh.name = 'ACTOR_PLANE_' + this.id;
    planeMesh.castShadow = true;
    planeMesh.receiveShadow = false;
    planeMesh.customDepthMaterial = depthMat;
    planeMesh.renderOrder = 2;
    this.planeMesh = planeMesh;
    this.group.add(planeMesh);

    // Soft Procedural Ground Contact Shadow Disc
    var contactGeo = new THREE.PlaneGeometry(1.85, 1.12);
    var contactMat = new THREE.MeshBasicMaterial({
      map: getContactShadowTexture(THREE),
      transparent: true,
      opacity: 0.50,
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
  // 3. ZERO-PIXELATION ADAPTIVE VECTOR RESOLUTION & WEBGL2-SAFE TEXTURE SWAP
  // ==========================================================================
  Actor3D.prototype._createCanvasTexture = function () {
    var THREE = this.THREE;
    var tex = new THREE.CanvasTexture(this.canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.anisotropy = this._maxAniso;
    return tex;
  };

  Actor3D.prototype._computeDesiredTexSize = function (engine, exportMode) {
    var camDist = 6.2;
    if (engine && engine.camera) {
      var cp = engine.camera.position;
      var ay = this.state.y + 1.85 * this.state.scale + this._currentAirLiftY;
      camDist = Math.hypot(cp.x - this.state.x, cp.y - ay, cp.z - this.state.z);
    }

    var target;
    if (exportMode) {
      var outMax = engine && engine.state ? Math.max(engine.state.width || 1920, engine.state.height || 1080) : 1920;
      if (camDist < 3.6 && outMax >= 2000) {
        target = 3072; // Ultra-crisp 4K UHD Close-Up (ZERO pixelation at 350% zoom!)
      } else if (outMax >= 2400 || camDist < 4.5) {
        target = 2560; // Razor-sharp 2K / 4K Export!
      } else {
        target = 2048; // Crystal-clear 720p / 1080p MP4 Export!
      }
    } else {
      // Live preview with smooth hysteresis so zooming around 150% never flickers
      if (this._texSize >= 2048) {
        target = camDist > 4.75 ? 1024 : 2048;
      } else {
        target = camDist < 4.25 ? 2048 : 1024;
      }
    }

    return Math.min(target, this._maxGpuTex);
  };

  Actor3D.prototype._ensureTextureSize = function (desiredSize) {
    if (desiredSize === this._texSize) return;
    this._texSize = desiredSize;
    this.canvas.width = desiredSize;
    this.canvas.height = desiredSize;

    // WebGL2 r187 Safe: Dispose old immutable-storage texture and bind fresh CanvasTexture!
    if (this.texture) {
      this.texture.dispose();
    }
    this.texture = this._createCanvasTexture();
    this.material.map = this.texture;
    this.material.emissiveMap = this.texture;
    this.material.needsUpdate = true;
    this.depthMaterial.map = this.texture;
    this.depthMaterial.needsUpdate = true;
    this._lastRenderSig = '';
  };

  // ==========================================================================
  // 4. CHARACTER RESOLUTION & FLOOR-FLUSH METRICS
  // ==========================================================================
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

    var pxToMeters = effWorldH / CM.size;
    var swayX = (pelvisOffsetPx || 0) * pxToMeters * this.state.facing;
    var liftFactor = M.clamp(1 / (1 + lift * 0.78), 0.22, 1.0);
    var shadowScale = meshScale * (0.52 + 0.48 * liftFactor);

    this.contactShadowMesh.position.set(swayX, 0.012, 0);
    this.contactShadowMesh.scale.set(shadowScale, shadowScale, 1);
    this.contactShadowMat.opacity = 0.52 * liftFactor * liftFactor;

    this.group.position.set(this.state.x, this.state.y, this.state.z);
    this.group.visible = !!this.state.visible;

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
    if (def && def.defaultAura !== undefined && this.state.aura === 0.45) {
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
    this.group.position.set(this.state.x, this.state.y, this.state.z);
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
    if (cue.x !== undefined) s.x = Number(cue.x) || 0;
    if (cue.y !== undefined) s.y = Number(cue.y) || 0;
    if (cue.z !== undefined) s.z = Number(cue.z) || 0;
    if (cue.scale !== undefined) s.scale = Math.max(0.15, Number(cue.scale) || 1.0);
    if (cue.aura !== undefined) s.aura = M.clamp(Number(cue.aura) || 0, 0, 1.8);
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
    var lift = this._currentAirLiftY;
    var sc = this.state.scale;
    var localY = 1.85 * sc;
    if (zone === 'head') localY = 3.05 * sc;
    else if (zone === 'chest') localY = 2.35 * sc;
    else if (zone === 'hands') localY = 1.80 * sc;
    else if (zone === 'feet') localY = 0.40 * sc;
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

    this.group.visible = !!s.visible;
    if (!s.visible) return;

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
    // Dynamically select crystal-clear vector resolution (1024 / 2048 / 2560 / 3072!)
    var desiredTexSize = this._computeDesiredTexSize(eng, exportMode);
    this._ensureTextureSize(desiredTexSize);

    var lipSig = s.lipSync
      ? (typeof s.lipSync === 'number' ? s.lipSync.toFixed(2) : (Number(s.lipSync.open) || 0).toFixed(2))
      : (s.testLipSync ? 'test' : '0');
    var exprSig = typeof s.expression === 'string'
      ? s.expression
      : ((s.expression && s.expression.to) ? (s.expression.from + '>' + s.expression.to + ':' + (s.expression.alpha || 0).toFixed(2)) : 'obj');

    var sig = [
      Math.round((timeSec || 0) * 1000),
      this._revision,
      this._texSize,
      s.character,
      s.profileOverride || '',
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
      timeSec: timeSec || 0,
      facing: s.facing,
      windX: s.windX,
      windStrength: s.windStrength,
      lightDirX: sun.dirX,
      lightDirY: sun.dirY,
      seed: s.seed,
      profileOverrides: profileOverrides
    };

    var rig;
    if (charDef && typeof charDef.solveCustomRig === 'function') {
      rig = charDef.solveCustomRig(timeSec || 0, s, rigEnv);
    } else {
      rig = ActMgr.solveActionRig({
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
      }, timeSec || 0, rigEnv);
    }

    if (s.propMode) rig.propMode = s.propMode;
    this.lastRig = rig;

    var expr = ActMgr.solveExpression(s.expression, timeSec || 0, {
      seed: s.seed,
      gazeX: s.gazeX,
      gazeY: s.gazeY,
      lipSync: s.lipSync,
      testLipSync: s.testLipSync
    });
    this.lastExpression = expr;

    this._syncPlaneTransform(rig.airLiftY || 0, rig.pelvis ? rig.pelvis.x : 0);

    // Super-Sampled Pure Vector Render Transform (`texScale` = 1.07x / 2.13x / 2.67x / 3.20x!)
    var texScale = this._texSize / CM.size;
    var ctx = this.ctx;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this._texSize, this._texSize);

    ctx.save();
    ctx.scale(texScale, texScale);
    ctx.translate(CM.originX, CM.groundY);
    if (s.facing === -1) {
      ctx.scale(-1, 1);
    }

    var drawOpts = {
      exportMode: exportMode,
      texSize: this._texSize,
      texScale: texScale,
      aura: s.aura,
      sun: sun,
      timeSec: timeSec || 0,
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
  // 7. CLEAN GPU DISPOSAL (ZERO MEMORY LEAKS ON TABLET!)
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
  STUDIO.registerModule('actor_3d', Actor3DAPI, { version: '6.2.0', phase: 1 });
})(window);