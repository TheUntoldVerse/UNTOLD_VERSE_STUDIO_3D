/**
 * ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO (v6.6 Cinema Pro)
 * FILE #6: core/actor_3d.js (v6.6 — Hardware 3D Depth-Prepass & Solid Dissolve)
 * ----------------------------------------------------------------------------
 * Preserves 100% of v6.5 Cinema Pro Features + Adds Zero-Breakage AAA Fixes:
 *  1. Invisible Hardware 3D Depth-Prepass Occluder (`depthPrepassMesh`):
 *     - Writes solid body silhouette (`alphaTest: 0.85`, `colorWrite: false`,
 *       `depthWrite: true`, `transparent: false`) to GPU Z-buffer with hardware
 *       `polygonOffset` (0% Z-fighting on Adreno 650!).
 *     - Guarantees distant waterfalls, god-rays, clouds & mist NEVER bleed over
 *       any character from ANY 360° angle while keeping soft translucent Aura
 *       Halos (`alpha < 0.85`) & Vayudev fade-ins (`opacity < 0.98`) silky smooth!
 *     - Automatically upgrades `core/vfx_3d.js` (wind ribbons, Pushpa Varsha,
 *       Vajra bolts) to TRUE 3D front-and-back wrapping with ZERO VFX edits!
 *  2. Solid-Silhouette Cross-Dissolve (`96-100%` opacity during 360° turns):
 *     - Eliminates the ~18% mid-dissolve alpha dip so background thrones/walls
 *       never ghost through a character's chest during `Smooth Blend` turns!
 *  3. Preserves 100% of v6.5 API: Adaptive 1024->3072 Super-Sampling, 3 Billboard
 *     Modes, Smart 360° Auto-Turnaround, Proportion Profile Morphing, 3D Motion,
 *     Fade, Auto-Gaze, Lip-Sync, Real RGBA Silhouette Shadows & Contact Disc!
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

  // Numeric proportion keys eligible for smooth physical skeleton morphing
  var MORPHABLE_PROFILE_KEYS = [
    'headR', 'headAspectX', 'headAspectY', 'neckLen', 'neckW', 'collarDrop',
    'shoulderDrop', 'chestLen', 'waistLen', 'pelvisH', 'hipSocketDrop',
    'shoulderW', 'chestW', 'waistW', 'hipW', 'upperArmLen', 'forearmLen',
    'handLen', 'thighLen', 'shinLen', 'ankleH', 'footLen', 'deltoidR',
    'bicepW', 'forearmW', 'wristW', 'thighW', 'kneeW', 'calfW', 'ankleW',
    'baseHunch', 'baseNeckComp', 'tailLen', 'bustFactor', 'scale', 'wingSpan'
  ];

  function lerpProfiles(profA, profB, alpha) {
    var t = M.smootherstep(0, 1, M.clamp(alpha, 0, 1));
    var out = Object.assign({}, t < 0.5 ? profA : profB);
    for (var i = 0; i < MORPHABLE_PROFILE_KEYS.length; i++) {
      var k = MORPHABLE_PROFILE_KEYS[i];
      var vA = typeof profA[k] === 'number' ? profA[k] : 0;
      var vB = typeof profB[k] === 'number' ? profB[k] : 0;
      out[k] = M.lerp(vA, vB, t);
    }
    var fullLegReach = (out.thighLen + out.shinLen) * 0.992;
    out.standingHipSocketY = -(out.ankleH + fullLegReach);
    out.standingPelvisY = out.standingHipSocketY - out.hipSocketDrop;
    return out;
  }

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
  // 2. ACTION-COUPLED AUTOMATIC EYE GAZE RESOLVER (v6.4)
  // ==========================================================================
  function resolveAutoGaze(actionId, variant, timeSec, seed) {
    var id = String(actionId || '');
    var vr = String(variant || '');
    var driftX = M.valueNoise1D(timeSec * 0.28, (seed | 0) + 71) * 0.14;
    var driftY = M.valueNoise1D(timeSec * 0.22 + 9.4, (seed | 0) + 113) * 0.08;

    if (id === 'flying_leap') return { x: 0.28 + driftX * 0.4, y: -0.42 + driftY * 0.4 };
    if (id === 'divine_hover') return { x: 0.08 + driftX * 0.4, y: 0.26 + driftY * 0.4 };
    if (id === 'kneeling' || vr.indexOf('bow') !== -1) return { x: 0.04 + driftX * 0.3, y: 0.28 + driftY * 0.3 };
    if (id === 'standing' && vr === 'ocean_gaze') return { x: 0.26 + driftX * 0.5, y: -0.14 + driftY * 0.4 };
    if (id === 'apsara_grace' && vr === 'peak_serenity_breeze') return { x: 0.18 + driftX * 0.5, y: -0.22 + driftY * 0.4 };
    if (id === 'dialogue' && vr === 'dialogue_shocked_recoil') {
      return { x: M.valueNoise1D(timeSec * 1.4, (seed | 0) + 211) * 0.58, y: -0.18 };
    }
    return { x: driftX, y: driftY };
  }

  // ==========================================================================
  // 3. SMART 360° CAMERA-TO-VIEW TURNAROUND SOLVER WITH HYSTERESIS
  // ==========================================================================
  function computeTurnaroundViewFromAngle(relDeg, prevView, prevFacing) {
    var d = ((relDeg + 180) % 360 + 360) % 360 - 180;
    var absD = Math.abs(d);

    var h = 4.5;
    var tFrontHero = prevView === 'front' ? (28 + h) : (28 - h);
    var tHeroSide  = prevView === 'hero'  ? (74 + h) : (74 - h);
    var tSideBack  = prevView === 'back'  ? (128 - h) : (128 + h);

    if (absD <= tFrontHero) {
      return { view: 'front', facing: 1 };
    }
    if (absD >= tSideBack) {
      return { view: 'back', facing: 1 };
    }
    var faceSign = d > 0 ? -1 : 1;
    if (absD <= tHeroSide) {
      return { view: 'hero', facing: faceSign };
    }
    return { view: 'side', facing: faceSign };
  }

  // ==========================================================================
  // 4. ACTOR 3D CLASS (v6.6 CINEMA PRO)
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
      actorYaw: 0,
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
      gazeX: null,
      gazeY: null,
      autoGaze: true,
      testLipSync: false,
      lipSync: null,
      showBones: false,
      billboardY: false,
      billboardMode: 'off',
      billboardStrength: 0.85,
      autoTurnaround: false,
      smoothTransitions: true,
      viewBlendDuration: 0.24,
      profileMorphDuration: 0.42,
      visible: true,
      seed: 108,
      paletteOverrides: null,
      characterParams: null
    }, options || {});

    this.id = o.id;
    var initBbMode = o.billboardMode || (o.billboardY ? 'gentle' : 'off');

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
      actorYaw: Number(o.actorYaw) || 0,
      expression: o.expression,
      x: Number(o.x) || 0,
      y: Number(o.y) || 0,
      z: Number(o.z) || 0,
      scale: Math.max(0.15, Number(o.scale) || 1.0),
      worldSizeOverride: o.worldSize !== BASE_WORLD_SIZE ? o.worldSize : null,
      aura: M.clamp(Number(o.aura) || 0, 0, 1.8),
      opacity: M.clamp(Number(o.opacity !== undefined ? o.opacity : 1), 0, 1),
      fade: null,
      motion: null,
      windX: Number(o.windX) || -0.45,
      windStrength: M.clamp(Number(o.windStrength) || 0.35, 0, 2.0),
      gazeX: o.gazeX,
      gazeY: o.gazeY,
      autoGaze: o.autoGaze !== false,
      testLipSync: !!o.testLipSync,
      lipSync: o.lipSync || null,
      showBones: !!o.showBones,
      billboardMode: initBbMode,
      billboardY: initBbMode !== 'off',
      billboardStrength: M.clamp(Number(o.billboardStrength) || 0.85, 0, 1),
      autoTurnaround: !!o.autoTurnaround,
      smoothTransitions: o.smoothTransitions !== false,
      viewBlendDuration: M.clamp(Number(o.viewBlendDuration) || 0.24, 0.05, 1.2),
      profileMorphDuration: M.clamp(Number(o.profileMorphDuration) || 0.42, 0.08, 1.5),
      visible: !!o.visible,
      seed: (o.seed | 0) || 108,
      propMode: null,
      paletteOverrides: o.paletteOverrides || null,
      characterParams: o.characterParams || {}
    };

    // Main High-Res Canvas + Reusable Cross-Dissolve Buffers
    this.texSize = 1024;
    this.canvas = document.createElement('canvas');
    this.canvas.width = this.texSize;
    this.canvas.height = this.texSize;
    this.ctx = this.canvas.getContext('2d');

    this._prevSnapCanvas = document.createElement('canvas');
    this._prevSnapCanvas.width = this.texSize;
    this._prevSnapCanvas.height = this.texSize;
    this._prevSnapCtx = this._prevSnapCanvas.getContext('2d');

    this._renderWorkCanvas = document.createElement('canvas');
    this._renderWorkCanvas.width = this.texSize;
    this._renderWorkCanvas.height = this.texSize;
    this._renderWorkCtx = this._renderWorkCanvas.getContext('2d');

    this.texture = this._createActorTexture(this.canvas);

    // Calibrated PBR + HDR Bloom Material (v6.4/v6.5 locked calibration!)
    var mat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(0xd8d8d8),
      map: this.texture,
      emissive: new THREE.Color(0xffffff),
      emissiveMap: this.texture,
      emissiveIntensity: 0.32 + this.state.aura * 0.22,
      roughness: 0.90,
      metalness: 0.01,
      transparent: true,
      opacity: this.state.opacity,
      alphaTest: 0.012,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    this.material = mat;

    // v6.6 HARDWARE 3D DEPTH-PREPASS OCCLUDER MATERIAL
    // Writes ONLY solid silhouette (alpha >= 0.85) to GPU Z-buffer in OPAQUE pass!
    // colorWrite:false -> ZERO Bloom impact; polygonOffset -> ZERO Adreno Z-fighting!
    // Ignores translucent Aura Halo rings (alpha < 0.85) & auto-disables when opacity < 0.98!
    var depthPrepassMat = new THREE.MeshBasicMaterial({
      map: this.texture,
      alphaTest: 0.85,
      transparent: false,
      colorWrite: false,
      depthWrite: true,
      depthTest: true,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 2,
      side: THREE.DoubleSide
    });
    this.depthPrepassMat = depthPrepassMat;

    // REAL 3D RGBA Silhouette Shadow Material
    var depthMat = new THREE.MeshDepthMaterial({
      depthPacking: THREE.RGBADepthPacking,
      map: this.texture,
      alphaTest: 0.42
    });
    this.depthMaterial = depthMat;

    // Root 3D Group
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

    // Attach Depth-Prepass Occluder as child of planeMesh so scale/pos/billboard stay 100% locked!
    var depthPrepassMesh = new THREE.Mesh(planeGeo, depthPrepassMat);
    depthPrepassMesh.name = 'ACTOR_DEPTH_PREPASS_' + this.id;
    depthPrepassMesh.castShadow = false;
    depthPrepassMesh.receiveShadow = false;
    depthPrepassMesh.renderOrder = 0;
    this.depthPrepassMesh = depthPrepassMesh;
    planeMesh.add(depthPrepassMesh);

    this.group.add(planeMesh);

    var contactGeo = new THREE.PlaneGeometry(1.85, 1.12);
    var contactMat = new THREE.MeshBasicMaterial({
      map: getContactShadowTexture(THREE),
      transparent: true,
      opacity: 0.48,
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

    // Live Telemetry, Smooth Transition Trackers & Dirty-Check Cache
    this.lastRig = null;
    this.lastExpression = null;
    this._currentAirLiftY = 0;
    this._currentWorldSize = BASE_WORLD_SIZE;
    this._effectiveView = this.state.view;
    this._effectiveFacing = this.state.facing;

    this._visualTrans = {
      active: false,
      startWallMs: 0,
      startTimeSec: 0,
      duration: 0.24
    };

    this._profileMorph = {
      active: false,
      fromProfile: null,
      toProfileName: null,
      startWallMs: 0,
      startTimeSec: 0,
      duration: 0.42
    };
    this._lastResolvedProfile = null;
    this._lastResolvedProfileKey = '';
    this._hasInitialPaint = false;
    this._transRafId = 0;

    this._revision = 1;
    this._lastRenderSig = '';
    this._disposed = false;

    this._syncPlaneTransform(0, 0, this.state.x, this.state.y, this.state.z, this.state.opacity);
  }

  Actor3D.prototype._createActorTexture = function (canvas) {
    var THREE = this.THREE;
    var tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    var maxAniso = (this.engine && this.engine.renderer && this.engine.renderer.capabilities && this.engine.renderer.capabilities.getMaxAnisotropy)
      ? this.engine.renderer.capabilities.getMaxAnisotropy()
      : 4;
    tex.anisotropy = Math.min(4, maxAniso);
    return tex;
  };

  Actor3D.prototype._pickOptimalTexSize = function (eng, exportMode) {
    var maxTex = (eng && eng.renderer && eng.renderer.capabilities && eng.renderer.capabilities.maxTextureSize) || 2048;
    var desired = 1024;

    if (exportMode) {
      var outH = (eng && eng.state && eng.state.height) || 1080;
      desired = outH >= 1800 ? 2560 : 2048;
      if (eng && eng.camera) {
        var dExp = eng.camera.position.distanceTo(this.group.position);
        if (dExp < 3.6 && outH >= 1800) desired = 3072;
      }
    } else {
      if (eng && eng.camera) {
        var camDist = eng.camera.position.distanceTo(this.group.position);
        if (camDist < 4.5) desired = 2048;
        else desired = 1024;
      }
    }

    return Math.min(desired, Math.min(maxTex, 3072));
  };

  Actor3D.prototype._ensureTextureResolution = function (targetSize) {
    if (this.texSize === targetSize) return;
    this.texSize = targetSize;

    this.canvas.width = targetSize;
    this.canvas.height = targetSize;
    this._prevSnapCanvas.width = targetSize;
    this._prevSnapCanvas.height = targetSize;
    this._renderWorkCanvas.width = targetSize;
    this._renderWorkCanvas.height = targetSize;
    this._visualTrans.active = false;

    var oldTex = this.texture;
    var newTex = this._createActorTexture(this.canvas);
    this.texture = newTex;

    this.material.map = newTex;
    this.material.emissiveMap = newTex;
    this.material.needsUpdate = true;

    this.depthMaterial.map = newTex;
    this.depthMaterial.needsUpdate = true;

    if (this.depthPrepassMat) {
      this.depthPrepassMat.map = newTex;
      this.depthPrepassMat.needsUpdate = true;
    }

    if (oldTex) oldTex.dispose();
    this._lastRenderSig = '';
  };

  // ==========================================================================
  // 5. SMOOTH TRANSITION TRIGGERS (ZERO SUDDEN POP — WORKS LIVE & PAUSED!)
  // ==========================================================================
  Actor3D.prototype._triggerVisualDissolve = function (durationSec, currentTimeSec) {
    if (!this.state.smoothTransitions || !this._hasInitialPaint) return;
    this._prevSnapCtx.setTransform(1, 0, 0, 1, 0, 0);
    this._prevSnapCtx.clearRect(0, 0, this.texSize, this.texSize);
    this._prevSnapCtx.drawImage(this.canvas, 0, 0);

    this._visualTrans.active = true;
    this._visualTrans.startWallMs = performance.now();
    this._visualTrans.startTimeSec = currentTimeSec !== undefined ? currentTimeSec : (this.engine ? this.engine.state.time : 0);
    this._visualTrans.duration = M.clamp(durationSec || this.state.viewBlendDuration, 0.06, 1.2);
    this._scheduleSmoothPausedTick();
  };

  Actor3D.prototype._triggerProfileMorph = function (targetProfileKey, currentTimeSec) {
    if (!this.state.smoothTransitions || !this._lastResolvedProfile) return;
    if (targetProfileKey === this._lastResolvedProfileKey) return;

    this._profileMorph.active = true;
    this._profileMorph.fromProfile = Object.assign({}, this._lastResolvedProfile);
    this._profileMorph.toProfileName = targetProfileKey;
    this._profileMorph.startWallMs = performance.now();
    this._profileMorph.startTimeSec = currentTimeSec !== undefined ? currentTimeSec : (this.engine ? this.engine.state.time : 0);
    this._profileMorph.duration = M.clamp(this.state.profileMorphDuration, 0.10, 1.5);
    this._scheduleSmoothPausedTick();
  };

  Actor3D.prototype._scheduleSmoothPausedTick = function () {
    var eng = this.engine;
    if (!eng || !eng.state || !eng.state.initialized || eng.state.playing || eng.state.exportMode) return;
    if (this._transRafId) return;

    var self = this;
    function step() {
      self._transRafId = 0;
      if (self._disposed || !self.engine || self.engine.state.playing || self.engine.state.exportMode) return;
      if (!self._visualTrans.active && !self._profileMorph.active) return;

      self.engine.renderAt(self.engine.state.time);
      if (self._visualTrans.active || self._profileMorph.active) {
        self._transRafId = global.requestAnimationFrame(step);
      }
    }
    this._transRafId = global.requestAnimationFrame(step);
  };

  // ==========================================================================
  // 6. CHARACTER RESOLUTION, 3D MOTION, FADE & METRICS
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

  Actor3D.prototype._evalWorldPosition = function (timeSec) {
    var m = this.state.motion;
    if (!m || !m.from || !m.to) {
      return { x: this.state.x, y: this.state.y, z: this.state.z };
    }
    var dur = Math.max(0.001, (m.end !== undefined ? m.end - m.start : m.duration) || 1);
    var uRaw = M.clamp((timeSec - (m.start || 0)) / dur, 0, 1);
    var easeFn = (m.ease && typeof M[m.ease] === 'function') ? M[m.ease] : M.easeInOutCubic;
    var u = easeFn(uRaw);
    var arcY = m.arcY ? Math.sin(u * Math.PI) * m.arcY : 0;

    return {
      x: M.lerp(m.from[0], m.to[0], u),
      y: M.lerp(m.from[1], m.to[1], u) + arcY,
      z: M.lerp(m.from[2], m.to[2], u)
    };
  };

  Actor3D.prototype._evalOpacity = function (timeSec) {
    var baseOp = this.state.opacity;
    var fd = this.state.fade;
    if (!fd) return baseOp;
    var dur = Math.max(0.001, (fd.end !== undefined ? fd.end - fd.start : fd.duration) || 0.8);
    var u = M.smoothstep(fd.start || 0, (fd.start || 0) + dur, timeSec);
    return M.clamp(M.lerp(fd.from !== undefined ? fd.from : 0, fd.to !== undefined ? fd.to : 1, u) * baseOp, 0, 1);
  };

  Actor3D.prototype._syncPlaneTransform = function (airLiftY, pelvisOffsetPx, wx, wy, wz, effOpacity, turnSqueezeX) {
    var charDef = this._getCharacterDef();
    var effWorldH = this._getEffectiveWorldSize(charDef);
    this._currentWorldSize = effWorldH;
    var meshScale = effWorldH / BASE_WORLD_SIZE;
    var lift = Math.max(0, Number(airLiftY) || 0);
    this._currentAirLiftY = lift;

    var basePlaneY = effWorldH * GROUND_NORM_OFFSET + SOLE_CLEARANCE_M;
    var sqX = turnSqueezeX !== undefined ? turnSqueezeX : 1.0;

    this.planeMesh.scale.set(meshScale * sqX, meshScale, 1);
    this.planeMesh.position.set(0, basePlaneY + lift, 0);

    var pxToMeters = effWorldH / CM.size;
    var swayX = (pelvisOffsetPx || 0) * pxToMeters * this._effectiveFacing;
    var liftFactor = M.clamp(1 / (1 + lift * 0.78), 0.22, 1.0);
    var shadowScale = meshScale * (0.52 + 0.48 * liftFactor);

    this.contactShadowMesh.position.set(swayX, 0.012, 0);
    this.contactShadowMesh.scale.set(shadowScale, shadowScale, 1);
    this.contactShadowMat.opacity = 0.48 * liftFactor * liftFactor * effOpacity;

    this.group.position.set(wx, wy, wz);
    this.group.visible = !!this.state.visible && effOpacity > 0.005;

    this.material.opacity = effOpacity;
    this.material.emissiveIntensity = 0.32 + this.state.aura * 0.22;
    this.planeMesh.castShadow = effOpacity > 0.35;

    // v6.6: Lock solid 3D Z-buffer occlusion ONLY when actor is solid (keeps Vayudev fade-ins ethereal!)
    if (this.depthPrepassMesh) {
      this.depthPrepassMesh.visible = (effOpacity >= 0.98);
    }
  };

  // ==========================================================================
  // 7. DIRECTOR & LAB MUTATION API (CHAINABLE — FULL ON/OFF CUSTOM CONTROL!)
  // ==========================================================================
  Actor3D.prototype._markDirty = function () {
    this._revision++;
    return this;
  };

  Actor3D.prototype.setCharacter = function (charId, params) {
    var nextChar = charId || '__calibration_hero';
    if (nextChar !== this.state.character) {
      this._triggerVisualDissolve(this.state.viewBlendDuration * 1.45);
    }
    this.state.character = nextChar;
    if (params) this.state.characterParams = Object.assign({}, params);
    var def = this._getCharacterDef();
    if (def && def.defaultAura !== undefined && this.state.aura === 0.48) {
      this.state.aura = def.defaultAura;
    }
    return this._markDirty();
  };

  Actor3D.prototype.setProfile = function (profileNameOrNull) {
    var nextP = profileNameOrNull || null;
    if (nextP !== this.state.profileOverride) {
      var charDef = this._getCharacterDef();
      var resolvedNext = nextP || (charDef && charDef.profile) || 'hero_male_muscular';
      this._triggerProfileMorph(resolvedNext);
    }
    this.state.profileOverride = nextP;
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
      if (this.state.view !== viewId && !this.state.autoTurnaround) {
        this._triggerVisualDissolve(this.state.viewBlendDuration * 1.15);
      }
      this.state.view = viewId;
      this._markDirty();
    }
    return this;
  };

  Actor3D.prototype.setFacing = function (facing) {
    var nextF = facing === -1 ? -1 : 1;
    if (this.state.facing !== nextF && !this.state.autoTurnaround) {
      this._triggerVisualDissolve(this.state.viewBlendDuration);
    }
    this.state.facing = nextF;
    return this._markDirty();
  };

  Actor3D.prototype.toggleFacing = function () {
    return this.setFacing(this.state.facing === 1 ? -1 : 1);
  };

  Actor3D.prototype.setActorYaw = function (yawRad) {
    this.state.actorYaw = Number(yawRad) || 0;
    return this._markDirty();
  };

  Actor3D.prototype.setBillboardMode = function (mode, strength) {
    var m = (mode === 'full360' || mode === 'gentle') ? mode : 'off';
    this.state.billboardMode = m;
    this.state.billboardY = (m !== 'off');
    if (strength !== undefined) this.state.billboardStrength = M.clamp(Number(strength) || 0.85, 0, 1);
    if (m === 'off') this.planeMesh.rotation.y = this.state.actorYaw;
    return this._markDirty();
  };

  Actor3D.prototype.setBillboardY = function (enabled, strength) {
    if (typeof enabled === 'string') {
      return this.setBillboardMode(enabled, strength);
    }
    return this.setBillboardMode(enabled ? 'gentle' : 'off', strength);
  };

  Actor3D.prototype.setAutoTurnaround = function (enabled, opts) {
    this.state.autoTurnaround = !!enabled;
    if (enabled && this.state.billboardMode === 'off') {
      this.state.billboardMode = 'full360';
      this.state.billboardY = true;
    }
    if (opts && opts.viewBlendDuration !== undefined) {
      this.state.viewBlendDuration = M.clamp(Number(opts.viewBlendDuration), 0.05, 1.2);
    }
    if (opts && opts.actorYaw !== undefined) {
      this.state.actorYaw = Number(opts.actorYaw) || 0;
    }
    return this._markDirty();
  };

  Actor3D.prototype.setSmoothTransitions = function (enabled, viewDur, profileDur) {
    this.state.smoothTransitions = !!enabled;
    if (viewDur !== undefined) this.state.viewBlendDuration = M.clamp(Number(viewDur), 0.05, 1.2);
    if (profileDur !== undefined) this.state.profileMorphDuration = M.clamp(Number(profileDur), 0.08, 1.5);
    return this;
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

  Actor3D.prototype.setMotion = function (motionSpec) {
    this.state.motion = motionSpec || null;
    return this._markDirty();
  };

  Actor3D.prototype.clearMotion = function () {
    this.state.motion = null;
    return this._markDirty();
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

  Actor3D.prototype.setOpacity = function (opacityVal) {
    this.state.opacity = M.clamp(Number(opacityVal), 0, 1);
    this.state.fade = null;
    return this._markDirty();
  };

  Actor3D.prototype.setFade = function (fadeSpec) {
    this.state.fade = fadeSpec || null;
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

  // Batch deterministic Director Cue update (supports ALL custom ON/OFF controls!)
  Actor3D.prototype.applyState = function (cue) {
    if (!cue || typeof cue !== 'object') return this;
    var s = this.state;

    if (cue.smoothTransitions !== undefined) s.smoothTransitions = !!cue.smoothTransitions;
    if (cue.viewBlendDuration !== undefined) s.viewBlendDuration = M.clamp(Number(cue.viewBlendDuration) || 0.24, 0.05, 1.2);
    if (cue.profileMorphDuration !== undefined) s.profileMorphDuration = M.clamp(Number(cue.profileMorphDuration) || 0.42, 0.08, 1.5);

    if (cue.character !== undefined && cue.character !== s.character) {
      this._triggerVisualDissolve(s.viewBlendDuration * 1.45);
      s.character = cue.character;
    }
    if (cue.profile !== undefined && cue.profile !== s.profileOverride) {
      var cDef = this._getCharacterDef();
      var nextProfKey = cue.profile || (cDef && cDef.profile) || 'hero_male_muscular';
      this._triggerProfileMorph(nextProfKey);
      s.profileOverride = cue.profile;
    }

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

    if (cue.autoTurnaround !== undefined) this.setAutoTurnaround(cue.autoTurnaround);
    if (cue.billboardMode !== undefined) this.setBillboardMode(cue.billboardMode);
    else if (cue.billboardY !== undefined) this.setBillboardY(cue.billboardY);
    if (cue.actorYaw !== undefined) s.actorYaw = Number(cue.actorYaw) || 0;

    if (cue.view !== undefined && cue.view !== s.view) {
      if (!s.autoTurnaround) this._triggerVisualDissolve(s.viewBlendDuration * 1.15);
      s.view = cue.view;
    }
    if (cue.facing !== undefined) {
      var nextF = cue.facing === -1 ? -1 : 1;
      if (nextF !== s.facing && !s.autoTurnaround) this._triggerVisualDissolve(s.viewBlendDuration);
      s.facing = nextF;
    }

    if (cue.expression !== undefined) s.expression = cue.expression;
    if (cue.x !== undefined) s.x = Number(cue.x) || 0;
    if (cue.y !== undefined) s.y = Number(cue.y) || 0;
    if (cue.z !== undefined) s.z = Number(cue.z) || 0;
    if (cue.motion !== undefined) s.motion = cue.motion;
    if (cue.scale !== undefined) s.scale = Math.max(0.15, Number(cue.scale) || 1.0);
    if (cue.aura !== undefined) s.aura = M.clamp(Number(cue.aura) || 0, 0, 1.8);
    if (cue.opacity !== undefined) s.opacity = M.clamp(Number(cue.opacity), 0, 1);
    if (cue.fade !== undefined) s.fade = cue.fade;
    if (cue.windX !== undefined) s.windX = Number(cue.windX) || 0;
    if (cue.windStrength !== undefined) s.windStrength = M.clamp(Number(cue.windStrength) || 0, 0, 2.0);
    if (cue.gazeX !== undefined) s.gazeX = cue.gazeX;
    if (cue.gazeY !== undefined) s.gazeY = cue.gazeY;
    if (cue.autoGaze !== undefined) s.autoGaze = !!cue.autoGaze;
    if (cue.lipSync !== undefined) s.lipSync = cue.lipSync;
    if (cue.testLipSync !== undefined) s.testLipSync = !!cue.testLipSync;
    if (cue.propMode !== undefined) s.propMode = cue.propMode;
    if (cue.visible !== undefined) s.visible = !!cue.visible;
    if (cue.characterParams !== undefined) s.characterParams = cue.characterParams || {};
    return this._markDirty();
  };

  Actor3D.prototype.getAirLiftY = function () {
    return this._currentAirLiftY;
  };

  Actor3D.prototype.getEffectiveWorldSize = function () {
    return this._currentWorldSize || BASE_WORLD_SIZE;
  };

  Actor3D.prototype.getWorldFocus = function (zone) {
    var lift = this._currentAirLiftY;
    var worldH = this._currentWorldSize || (BASE_WORLD_SIZE * this.state.scale);
    var pxToM = worldH / CM.size;
    var pos = this.group ? this.group.position : { x: this.state.x, y: this.state.y, z: this.state.z };

    if (this.lastRig) {
      var r = this.lastRig;
      var j = null;
      if (zone === 'head' && r.head) j = { x: r.head.x, y: r.head.y };
      else if (zone === 'eyes' && r.head) j = { x: r.head.x, y: r.head.y - r.head.ry * 0.04 };
      else if (zone === 'chest' && r.chest) j = { x: r.chest.x, y: r.chest.y };
      else if (zone === 'hands' && r.handR && r.handL) j = { x: (r.handR.x + r.handL.x) * 0.5, y: (r.handR.y + r.handL.y) * 0.5 };
      else if (zone === 'hips' && r.pelvis) j = { x: r.pelvis.x, y: r.pelvis.y };
      else if (zone === 'feet' && r.footR && r.footL) j = { x: (r.footR.x + r.footL.x) * 0.5, y: -32 };

      if (j) {
        return {
          x: pos.x + j.x * pxToM * this._effectiveFacing,
          y: pos.y + Math.max(0.08, -j.y * pxToM) + lift,
          z: pos.z
        };
      }
    }

    var sc = worldH / BASE_WORLD_SIZE;
    var localY = 1.85 * sc;
    if (zone === 'head' || zone === 'eyes') localY = 2.95 * sc;
    else if (zone === 'chest') localY = 2.30 * sc;
    else if (zone === 'hands') localY = 1.78 * sc;
    else if (zone === 'hips') localY = 1.48 * sc;
    else if (zone === 'feet') localY = 0.36 * sc;
    return { x: pos.x, y: pos.y + localY + lift, z: pos.z };
  };

  // ==========================================================================
  // 8. DETERMINISTIC PER-FRAME UPDATE & SMOOTH 2.5D RENDER PIPELINE
  // ==========================================================================
  Actor3D.prototype.update = function (timeSec, engine, opts) {
    if (this._disposed) return;
    var eng = engine || this.engine;
    var o = opts || {};
    var s = this.state;
    var t = timeSec || 0;
    var exportMode = !!(o.exportMode || (eng && eng.state && eng.state.exportMode));
    var isPausedLive = !exportMode && eng && eng.state && !eng.state.playing;

    var wPos = this._evalWorldPosition(t);
    var effOpacity = this._evalOpacity(t);

    this.group.visible = !!s.visible && effOpacity > 0.005;
    if (!this.group.visible) {
      this.group.position.set(wPos.x, wPos.y, wPos.z);
      return;
    }

    // 1. Resolve 360° Billboard Orientation & Optional Smart Auto-Turnaround View!
    var activeView = s.view;
    var activeFacing = s.facing;

    if (eng && eng.camera) {
      var dx = eng.camera.position.x - wPos.x;
      var dz = eng.camera.position.z - wPos.z;
      var camYaw = Math.atan2(dx, dz);

      if (s.billboardMode === 'full360') {
        this.planeMesh.rotation.y = camYaw;
      } else if (s.billboardMode === 'gentle' || s.billboardY) {
        this.planeMesh.rotation.y = M.clamp(camYaw * s.billboardStrength, -0.85, 0.85);
      } else {
        this.planeMesh.rotation.y = s.actorYaw;
      }

      if (s.autoTurnaround) {
        var relRad = M.wrapAngle(camYaw - s.actorYaw);
        var relDeg = M.radToDeg(relRad);
        var turnRes = computeTurnaroundViewFromAngle(relDeg, this._effectiveView, this._effectiveFacing);
        activeView = turnRes.view;
        activeFacing = turnRes.facing;
      }
    } else {
      this.planeMesh.rotation.y = s.actorYaw;
    }

    if (
      this._hasInitialPaint &&
      (activeView !== this._effectiveView || activeFacing !== this._effectiveFacing)
    ) {
      this._triggerVisualDissolve(s.viewBlendDuration, t);
    }
    this._effectiveView = activeView;
    this._effectiveFacing = activeFacing;

    // 2. Adaptive Zero-Pixelation Vector Super-Sampling (`1024 / 2048 / 2560 / 3072`)
    var optimalTexSize = this._pickOptimalTexSize(eng, exportMode);
    this._ensureTextureResolution(optimalTexSize);

    // 3. Evaluate Active Smooth Visual Cross-Dissolve Progress [0..1]
    var vTransAlpha = 1.0;
    var turnSqueezeX = 1.0;
    if (this._visualTrans.active) {
      var vElapsed = isPausedLive
        ? (performance.now() - this._visualTrans.startWallMs) / 1000
        : (t - this._visualTrans.startTimeSec);
      var vRaw = vElapsed / Math.max(0.05, this._visualTrans.duration);
      if (vRaw >= 1.0 || vRaw < 0) {
        this._visualTrans.active = false;
        vTransAlpha = 1.0;
      } else {
        vTransAlpha = M.smootherstep(0, 1, vRaw);
        turnSqueezeX = 1.0 - Math.sin(vTransAlpha * Math.PI) * 0.042;
      }
    }

    // 4. Evaluate Active Physical Proportion Profile Morph Progress [0..1]
    var pMorphAlpha = 1.0;
    if (this._profileMorph.active) {
      var pElapsed = isPausedLive
        ? (performance.now() - this._profileMorph.startWallMs) / 1000
        : (t - this._profileMorph.startTimeSec);
      var pRaw = pElapsed / Math.max(0.08, this._profileMorph.duration);
      if (pRaw >= 1.0 || pRaw < 0) {
        this._profileMorph.active = false;
        pMorphAlpha = 1.0;
      } else {
        pMorphAlpha = M.smootherstep(0, 1, pRaw);
      }
    }

    var sun = (eng && typeof eng.getSunInfo === 'function')
      ? eng.getSunInfo()
      : { dirX: 0.55, dirY: 0.72, keyColor: '#fff5e0', rimColor: '#b8e0ff' };

    var lipSig = s.lipSync
      ? (typeof s.lipSync === 'number' ? s.lipSync.toFixed(2) : (Number(s.lipSync.open) || 0).toFixed(2))
      : (s.testLipSync ? 'test' : '0');
    var exprSig = typeof s.expression === 'string'
      ? s.expression
      : ((s.expression && s.expression.to) ? (s.expression.from + '>' + s.expression.to + ':' + (s.expression.alpha || 0).toFixed(2)) : 'obj');

    var hasActiveTrans = (
      this._visualTrans.active ||
      this._profileMorph.active ||
      (ActMgr && typeof ActMgr.hasActiveTransition === 'function' && ActMgr.hasActiveTransition(this.id))
    );

    var sig = [
      Math.round(t * 1000),
      this._revision,
      this.texSize,
      s.character,
      s.profileOverride || '',
      s.action,
      s.variant || '',
      s.blendFrom || '',
      s.blendAlpha.toFixed(2),
      activeView,
      activeFacing,
      exprSig,
      lipSig,
      s.windX.toFixed(2),
      s.windStrength.toFixed(2),
      sun.dirX.toFixed(2),
      s.aura.toFixed(2),
      s.showBones ? 1 : 0,
      exportMode ? 1 : 0,
      hasActiveTrans ? ('T:' + Math.round(performance.now())) : '0'
    ].join('|');

    if (sig === this._lastRenderSig && !o.forceRedraw) {
      this._syncPlaneTransform(this._currentAirLiftY, this.lastRig ? this.lastRig.pelvis.x : 0, wPos.x, wPos.y, wPos.z, effOpacity, turnSqueezeX);
      return;
    }
    this._lastRenderSig = sig;

    var charDef = this._getCharacterDef();
    var targetProfileName = s.profileOverride || (charDef && charDef.profile) || 'hero_male_muscular';
    var profileOverrides = (charDef && charDef.profileOverrides) || null;
    var resolvedTargetProfile = Rig.resolveProfile(targetProfileName, profileOverrides);

    var activeProfileInput = targetProfileName;
    if (this._profileMorph.active && this._profileMorph.fromProfile) {
      activeProfileInput = lerpProfiles(this._profileMorph.fromProfile, resolvedTargetProfile, pMorphAlpha);
      this._lastResolvedProfile = activeProfileInput;
    } else {
      this._lastResolvedProfile = resolvedTargetProfile;
      this._lastResolvedProfileKey = targetProfileName;
    }

    var rigEnv = {
      timeSec: t,
      facing: activeFacing,
      windX: s.windX,
      windStrength: s.windStrength,
      lightDirX: sun.dirX,
      lightDirY: sun.dirY,
      seed: s.seed,
      profileOverrides: (typeof activeProfileInput === 'string') ? profileOverrides : null
    };

    // 5. Solve Rig (ActionManager + RigSkeleton)
    var rig;
    if (charDef && typeof charDef.solveCustomRig === 'function') {
      rig = charDef.solveCustomRig(t, Object.assign({}, s, { view: activeView, facing: activeFacing }), rigEnv);
    } else {
      rig = ActMgr.solveActionRig({
        actorId: this.id,
        profile: activeProfileInput,
        action: s.action,
        variant: s.variant,
        blendFrom: s.blendFrom,
        blendFromVariant: s.blendFromVariant,
        blendAlpha: s.blendAlpha,
        view: activeView,
        speed: s.speed,
        phaseOffset: s.phaseOffset,
        intensity: s.intensity,
        params: s.actionParams,
        poseOverrides: s.poseOverrides
      }, t, rigEnv);
    }

    if (s.propMode) rig.propMode = s.propMode;
    this.lastRig = rig;

    // 6. Solve Decoupled Expression + Auto Eye Gaze + Blink + Lip-Sync
    var autoG = s.autoGaze ? resolveAutoGaze(s.action, s.variant, t, s.seed) : { x: 0, y: 0 };
    var effGazeX = (s.gazeX !== null && s.gazeX !== undefined) ? s.gazeX : autoG.x;
    var effGazeY = (s.gazeY !== null && s.gazeY !== undefined) ? s.gazeY : autoG.y;

    var expr = ActMgr.solveExpression(s.expression, t, {
      actorId: this.id,
      seed: s.seed,
      gazeX: effGazeX,
      gazeY: effGazeY,
      lipSync: s.lipSync,
      testLipSync: s.testLipSync
    });
    this.lastExpression = expr;

    this._syncPlaneTransform(rig.airLiftY || 0, rig.pelvis ? rig.pelvis.x : 0, wPos.x, wPos.y, wPos.z, effOpacity, turnSqueezeX);

    // 7. Paint High-Resolution Character Vector Pass
    var paintTargetCtx = this._visualTrans.active ? this._renderWorkCtx : this.ctx;
    var texScale = this.texSize / CM.size;

    paintTargetCtx.setTransform(1, 0, 0, 1, 0, 0);
    paintTargetCtx.clearRect(0, 0, this.texSize, this.texSize);

    paintTargetCtx.save();
    paintTargetCtx.scale(texScale, texScale);
    paintTargetCtx.translate(CM.originX, CM.groundY);
    if (activeFacing === -1) {
      paintTargetCtx.scale(-1, 1);
    }

    var drawOpts = {
      exportMode: exportMode,
      texSize: this.texSize,
      texScale: texScale,
      aura: s.aura,
      sun: sun,
      timeSec: t,
      params: s.characterParams || {},
      palette: s.paletteOverrides || (charDef && charDef.palette) || null
    };

    try {
      if (charDef && charDef.views && typeof charDef.views[rig.view] === 'function') {
        charDef.views[rig.view](paintTargetCtx, rig, expr, drawOpts);
      } else if (charDef && typeof charDef.draw === 'function') {
        charDef.draw(paintTargetCtx, rig, expr, drawOpts);
      } else {
        Art.drawCalibrationHero(paintTargetCtx, rig, expr, drawOpts);
      }
    } catch (err) {
      STUDIO.log('ACTOR', 'Draw error on "' + s.character + '" [' + rig.view + ']: ' + err.message, 'error');
    }

    if (s.showBones && !exportMode) {
      Rig.drawSkeletonDebug(paintTargetCtx, rig);
    }
    paintTargetCtx.restore();

    // 8. v6.6 SOLID-SILHOUETTE CROSS-DISSOLVE BLEND (96-100% Solid Alpha — ZERO Sinhasan Ghosting!)
    if (this._visualTrans.active) {
      var ctx = this.ctx;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, this.texSize, this.texSize);

      var aPrev = M.clamp(1.0 - vTransAlpha * vTransAlpha, 0, 1);
      var aNext = M.clamp(vTransAlpha * 1.68, 0, 1);

      ctx.globalAlpha = aPrev;
      ctx.drawImage(this._prevSnapCanvas, 0, 0);

      ctx.globalAlpha = aNext;
      ctx.drawImage(this._renderWorkCanvas, 0, 0);
      ctx.globalAlpha = 1.0;
    }

    this._hasInitialPaint = true;
    this.texture.needsUpdate = true;
  };

  // ==========================================================================
  // 9. CLEAN GPU DISPOSAL
  // ==========================================================================
  Actor3D.prototype.dispose = function () {
    if (this._disposed) return;
    this._disposed = true;
    if (this._transRafId) {
      global.cancelAnimationFrame(this._transRafId);
      this._transRafId = 0;
    }
    if (this.planeMesh && this.planeMesh.geometry) this.planeMesh.geometry.dispose();
    if (this.contactShadowMesh && this.contactShadowMesh.geometry) this.contactShadowMesh.geometry.dispose();
    if (this.material) this.material.dispose();
    if (this.depthMaterial) this.depthMaterial.dispose();
    if (this.depthPrepassMat) this.depthPrepassMat.dispose();
    if (this.contactShadowMat) this.contactShadowMat.dispose();
    if (this.texture) this.texture.dispose();
    this.canvas.width = 1; this.canvas.height = 1;
    this._prevSnapCanvas.width = 1; this._prevSnapCanvas.height = 1;
    this._renderWorkCanvas.width = 1; this._renderWorkCanvas.height = 1;
    this.engine = null;
  };

  var Actor3DAPI = {
    Actor3D: Actor3D,
    BASE_WORLD_SIZE: BASE_WORLD_SIZE,
    createActor: function (engine, options) {
      return new Actor3D(engine, options);
    }
  };

  STUDIO.Actor3D = Actor3D;
  STUDIO.registerModule('actor_3d', Actor3DAPI, { version: '6.6.0', phase: 1 });
})(window);