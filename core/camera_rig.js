/**
 * ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO (v6.5 Cinema Pro)
 * FILE #2: core/camera_rig.js (v6.5 — Full World Drone Explore & Custom Shot Builder)
 * ----------------------------------------------------------------------------
 * Preserves 100% of v6.4 Cinema Pro Features + Adds:
 *  1. 19 Mythological Cinema Shot Presets (16 v6.4 + 3 Full-World Aerial Tours:
 *     `world_grand_tour`, `palace_vista_glide`, `water_skim_flythrough`).
 *  2. Full 3D World Zoom (`14% – 420%` = `45m` Panorama down to `1.5m` Eye Macro!).
 *  3. Free-Roam Drone World Explore (`moveLocal(fwd, right, up)` + expanded
 *     `[-55m..+55m]` pan/target bounds + 5 Instant World Landmarks!).
 *  4. Custom Director Shot Builder (`captureCurrentKeyframe()`, `playCustomShot()`,
 *     `exportCustomShotCode()` -> fly camera anywhere & turn it into a custom shot!).
 *  5. Live Rig-Joint Accurate Focus (`resolveActorZoneWorldPos`), Multi-Actor
 *     2-Shot Auto-Framing, 3D Curved Bezier Jib Paths (`curveOffset`),
 *     Auto 9:16 Vertical Framing & 100% Deterministic Breathing/Shakes!
 * ============================================================================
 */
(function (global) {
  'use strict';

  var STUDIO = global.UNTOLD_STUDIO;
  if (!STUDIO || !STUDIO.MathKit) {
    throw new Error('UNTOLD_STUDIO: core/engine_3d.js must be loaded before core/camera_rig.js');
  }
  var M = STUDIO.MathKit;

  // ==========================================================================
  // 1. 19 MYTHOLOGICAL CINEMA SHOT PRESETS (16 v6.4 + 3 FULL-WORLD TOURS)
  // ==========================================================================
  var CAMERA_PRESETS = {
    hero_medium: {
      label: 'Hero Medium',
      fov: 40,
      pos: [0.22, 2.08, 6.25],
      endPos: [0.0, 2.05, 5.95],
      target: [0.0, 1.88, 0.0],
      endTarget: [0.0, 1.90, 0.0],
      orbitArcDeg: 0,
      breathAmp: 0.018,
      breathFreq: 0.35,
      rollDeg: 0,
      verticalPullback: 1.38,
      verticalTargetYOffset: -0.10,
      trackActorLift: true
    },
    establishing_wide: {
      label: 'Establishing Wide',
      fov: 46,
      pos: [-0.8, 4.15, 13.4],
      endPos: [0.85, 3.55, 12.1],
      target: [0.0, 2.25, -1.2],
      endTarget: [0.0, 2.10, -0.8],
      orbitArcDeg: 0,
      breathAmp: 0.012,
      breathFreq: 0.22,
      rollDeg: 0,
      verticalPullback: 1.48,
      verticalTargetYOffset: -0.14,
      trackActorLift: false
    },
    dramatic_low_angle: {
      label: 'Dramatic Low Angle',
      fov: 38,
      pos: [-0.85, 0.92, 4.95],
      endPos: [-0.35, 1.04, 4.45],
      target: [0.0, 2.28, 0.0],
      endTarget: [0.0, 2.34, 0.0],
      orbitArcDeg: 0,
      breathAmp: 0.022,
      breathFreq: 0.42,
      rollDeg: -0.6,
      verticalPullback: 1.35,
      verticalTargetYOffset: -0.06,
      trackActorLift: true
    },
    closeup_portrait: {
      label: 'Close-Up Portrait',
      fov: 34,
      pos: [0.16, 2.74, 2.75],
      endPos: [0.04, 2.70, 2.48],
      target: [0.0, 2.62, 0.0],
      endTarget: [0.0, 2.60, 0.0],
      focusZone: 'head',
      orbitArcDeg: 0,
      breathAmp: 0.010,
      breathFreq: 0.38,
      rollDeg: 0,
      verticalPullback: 1.24,
      verticalTargetYOffset: -0.08,
      trackActorLift: true
    },
    extreme_closeup_eyes: {
      label: 'Extreme Close-Up (Kamal Eyes)',
      fov: 28,
      pos: [0.06, 2.95, 1.75],
      endPos: [0.0, 2.94, 1.52],
      target: [0.0, 2.94, 0.0],
      endTarget: [0.0, 2.94, 0.0],
      focusZone: 'eyes',
      orbitArcDeg: 0,
      breathAmp: 0.006,
      breathFreq: 0.32,
      rollDeg: 0,
      verticalPullback: 1.15,
      verticalTargetYOffset: -0.03,
      trackActorLift: true
    },
    slow_dolly_in: {
      label: 'Slow Dolly In',
      fov: 40,
      pos: [0.0, 2.25, 8.75],
      endPos: [0.0, 2.12, 4.55],
      target: [0.0, 1.96, 0.0],
      endTarget: [0.0, 2.02, 0.0],
      orbitArcDeg: 0,
      breathAmp: 0.015,
      breathFreq: 0.30,
      rollDeg: 0,
      verticalPullback: 1.38,
      verticalTargetYOffset: -0.10,
      trackActorLift: true
    },
    cliffhanger_push_fast: {
      label: 'Cliffhanger Dramatic Push',
      fov: 42,
      endFov: 32,
      pos: [0.35, 2.15, 7.60],
      endPos: [0.0, 2.65, 2.35],
      target: [0.0, 2.05, 0.0],
      endTarget: [0.0, 2.68, 0.0],
      ease: 'easeOutQuart',
      orbitArcDeg: 0,
      breathAmp: 0.028,
      breathFreq: 0.72,
      rollDeg: 1.2,
      verticalPullback: 1.28,
      verticalTargetYOffset: -0.06,
      trackActorLift: true
    },
    epic_pullback_reveal: {
      label: 'Epic Pullback World Reveal',
      fov: 36,
      endFov: 48,
      pos: [0.0, 2.45, 3.20],
      endPos: [0.85, 5.20, 16.50],
      target: [0.0, 2.35, 0.0],
      endTarget: [0.0, 2.45, -2.5],
      curveOffset: [-1.8, 1.4, 1.0],
      orbitArcDeg: 0,
      breathAmp: 0.014,
      breathFreq: 0.26,
      rollDeg: 0,
      verticalPullback: 1.45,
      verticalTargetYOffset: -0.12,
      trackActorLift: false
    },
    crane_reveal: {
      label: 'Divine Crane Reveal',
      fov: 42,
      pos: [0.65, 6.25, 9.85],
      endPos: [0.0, 2.18, 6.45],
      target: [0.0, 2.55, 0.0],
      endTarget: [0.0, 1.90, 0.0],
      curveOffset: [1.1, 0.9, 0.6],
      orbitArcDeg: 0,
      breathAmp: 0.014,
      breathFreq: 0.25,
      rollDeg: 0,
      verticalPullback: 1.42,
      verticalTargetYOffset: -0.12,
      trackActorLift: true
    },
    orbit_arc: {
      label: 'Majestic Orbit Arc',
      fov: 40,
      pos: [-2.85, 2.35, 6.10],
      endPos: [-2.85, 2.15, 6.10],
      target: [0.0, 1.95, 0.0],
      endTarget: [0.0, 1.95, 0.0],
      orbitArcDeg: 44,
      breathAmp: 0.014,
      breathFreq: 0.28,
      rollDeg: 0,
      verticalPullback: 1.40,
      verticalTargetYOffset: -0.10,
      trackActorLift: true
    },
    heroic_orbit_low: {
      label: 'Heroic Low Power Orbit',
      fov: 38,
      pos: [-2.65, 1.05, 4.95],
      endPos: [-2.65, 1.18, 4.65],
      target: [0.0, 2.18, 0.0],
      endTarget: [0.0, 2.25, 0.0],
      orbitArcDeg: 52,
      breathAmp: 0.022,
      breathFreq: 0.45,
      rollDeg: -0.8,
      verticalPullback: 1.38,
      verticalTargetYOffset: -0.08,
      trackActorLift: true
    },
    sky_flight_track: {
      label: 'Sky Flight Track',
      fov: 44,
      pos: [-2.35, 2.45, 7.85],
      endPos: [1.55, 4.65, 6.75],
      target: [0.0, 2.55, 0.0],
      endTarget: [0.0, 3.65, 0.0],
      curveOffset: [-1.2, 1.1, 1.2],
      orbitArcDeg: 0,
      breathAmp: 0.032,
      breathFreq: 0.65,
      rollDeg: 1.4,
      verticalPullback: 1.45,
      verticalTargetYOffset: -0.10,
      trackActorLift: true
    },
    surya_leap_vertical: {
      label: 'Surya Chhalang Ascent (Ep 2)',
      fov: 46,
      pos: [0.45, 1.35, 6.40],
      endPos: [-0.85, 5.85, 7.80],
      target: [0.0, 2.10, 0.0],
      endTarget: [0.0, 5.20, -1.5],
      curveOffset: [1.5, 0.8, 0.8],
      orbitArcDeg: 0,
      breathAmp: 0.036,
      breathFreq: 0.82,
      rollDeg: 1.8,
      verticalPullback: 1.35,
      verticalTargetYOffset: -0.08,
      trackActorLift: true
    },
    divine_high_angle: {
      label: 'Dev-Darshan High Angle',
      fov: 42,
      pos: [0.45, 5.45, 5.65],
      endPos: [-0.35, 4.85, 5.25],
      target: [0.0, 1.70, 0.0],
      endTarget: [0.0, 1.80, 0.0],
      orbitArcDeg: 18,
      breathAmp: 0.012,
      breathFreq: 0.24,
      rollDeg: 0,
      verticalPullback: 1.40,
      verticalTargetYOffset: -0.10,
      trackActorLift: true
    },
    sanctum_cradle_intimate: {
      label: 'Gufa Sanctum Intimate',
      fov: 36,
      pos: [-0.95, 1.55, 4.35],
      endPos: [0.65, 1.45, 3.85],
      target: [0.0, 1.35, 0.0],
      endTarget: [0.0, 1.30, 0.0],
      orbitArcDeg: 0,
      breathAmp: 0.010,
      breathFreq: 0.28,
      rollDeg: 0,
      verticalPullback: 1.28,
      verticalTargetYOffset: -0.06,
      trackActorLift: true
    },
    over_shoulder_two_shot: {
      label: 'Two-Shot Dialogue',
      fov: 40,
      pos: [-2.05, 2.22, 6.55],
      endPos: [-1.45, 2.18, 6.05],
      target: [0.25, 1.95, 0.0],
      endTarget: [0.15, 1.95, 0.0],
      autoTwoShot: true,
      orbitArcDeg: 0,
      breathAmp: 0.016,
      breathFreq: 0.34,
      rollDeg: 0,
      verticalPullback: 1.54,
      verticalTargetYOffset: -0.12,
      trackActorLift: false
    },
    // --- NEW v6.5 FULL-WORLD AERIAL TOUR PRESETS ---
    world_grand_tour: {
      label: '🌍 Full World Aerial Tour',
      fov: 48,
      pos: [-18.0, 13.5, 18.0],
      endPos: [16.5, 9.5, 15.5],
      target: [0.0, 3.2, -12.0],
      endTarget: [0.0, 2.8, -6.0],
      curveOffset: [0.0, 4.5, 9.5],
      orbitArcDeg: 0,
      breathAmp: 0.016,
      breathFreq: 0.22,
      rollDeg: 0,
      verticalPullback: 1.42,
      verticalTargetYOffset: -0.12,
      trackActorLift: false
    },
    palace_vista_glide: {
      label: '🏛️ Rear Palace & Branding Glide',
      fov: 42,
      pos: [-6.5, 5.2, 6.5],
      endPos: [0.0, 7.6, -11.5],
      target: [0.0, 5.5, -23.5],
      endTarget: [0.0, 7.8, -24.2],
      curveOffset: [-3.5, 1.8, -2.0],
      orbitArcDeg: 0,
      breathAmp: 0.012,
      breathFreq: 0.24,
      rollDeg: 0,
      verticalPullback: 1.38,
      verticalTargetYOffset: -0.06,
      trackActorLift: false
    },
    water_skim_flythrough: {
      label: '🌊 Low Water-Skim Flythrough',
      fov: 44,
      pos: [-9.5, 1.35, 12.0],
      endPos: [3.2, 2.15, 5.8],
      target: [0.0, 1.85, -14.0],
      endTarget: [0.0, 2.05, 0.0],
      curveOffset: [-4.0, -0.4, 2.5],
      orbitArcDeg: 0,
      breathAmp: 0.018,
      breathFreq: 0.36,
      rollDeg: 0.8,
      verticalPullback: 1.40,
      verticalTargetYOffset: -0.08,
      trackActorLift: false
    }
  };

  var LAB_FOCUS_ZONES = {
    full:  { label: 'Full Body (100%)',      targetY: 1.88, zoomPercent: 100, useJoint: false },
    head:  { label: 'Face & Mukut (340%)',   targetY: 3.05, zoomPercent: 340, useJoint: true },
    eyes:  { label: 'Kamal Eyes (390%)',     targetY: 3.02, zoomPercent: 390, useJoint: true },
    chest: { label: 'Chest & Jewelry (240%)',targetY: 2.34, zoomPercent: 240, useJoint: true },
    hands: { label: 'Hands & Arms (260%)',   targetY: 1.82, zoomPercent: 260, useJoint: true },
    hips:  { label: 'Dhoti & Waist (230%)',  targetY: 1.42, zoomPercent: 230, useJoint: true },
    feet:  { label: 'Barefoot & Floor (300%)',targetY: 0.42, zoomPercent: 300, useJoint: true }
  };

  // Instant 3D World Explore Landmarks (for inspecting entire environment in Lab!)
  var WORLD_LANDMARKS = {
    hero_stage:  { label: '🧍 Back to Hero',     target: [0, 1.88, 0],     zoomPercent: 100, yaw: 0,     pitch: 0.05 },
    full_world:  { label: '🌍 Full World (22%)', target: [0, 3.20, -10.0], zoomPercent: 22,  yaw: 0.14,  pitch: 0.34 },
    rear_palace: { label: '🏛️ Rear Palace',      target: [0, 7.60, -23.5], zoomPercent: 52,  yaw: 0,     pitch: 0.06 },
    water_level: { label: '🌊 Sarovar Vista',    target: [0, 1.65, -8.5],  zoomPercent: 38,  yaw: -0.22, pitch: 0.08 },
    top_down:    { label: '🛰️ Top-Down Map',     target: [0, 0.50, -8.0],  zoomPercent: 20,  yaw: 0,     pitch: 1.40 }
  };

  var LAB_BASE_DISTANCE = 6.4;

  function resolveEase(easeName) {
    if (typeof easeName === 'function') return easeName;
    if (easeName && typeof M[easeName] === 'function') return M[easeName];
    return M.easeInOutCubic;
  }

  function cloneVec3(arr, fallback) {
    var src = Array.isArray(arr) && arr.length >= 3 ? arr : fallback;
    return [Number(src[0]) || 0, Number(src[1]) || 0, Number(src[2]) || 0];
  }

  function round2(n) {
    return Math.round((Number(n) || 0) * 100) / 100;
  }

  function resolveActorZoneWorldPos(actor, zoneKey) {
    if (!actor) return null;
    if (typeof actor.getWorldFocus === 'function') {
      var wf = actor.getWorldFocus(zoneKey || 'chest');
      if (wf) return wf;
    }
    var pos = actor.group ? actor.group.position : { x: 0, y: 0, z: 0 };
    var lift = typeof actor.getAirLiftY === 'function' ? actor.getAirLiftY() : 0;
    var zDef = LAB_FOCUS_ZONES[zoneKey] || LAB_FOCUS_ZONES.full;
    return { x: pos.x, y: pos.y + zDef.targetY + lift, z: pos.z };
  }

  // ==========================================================================
  // 2. CAMERA RIG CLASS (v6.5 CINEMA PRO)
  // ==========================================================================
  function CameraRig(engine, options) {
    this.engine = engine || null;
    this.options = Object.assign({
      mode: 'cinema',
      autoVerticalFraming: true,
      labFreeOrbit: false,
      worldExploreMode: false,      // true = full [-55..+55m] free-roam drone explore!
      minZoomPercent: 14,           // 14% = ~45.7m distance (sees ENTIRE 3D world!)
      maxZoomPercent: 420,          // 420% = ~1.52m macro close-up!
      seed: 108
    }, options || {});

    this.mode = this.options.mode === 'lab' ? 'lab' : 'cinema';
    this.autoVerticalFraming = !!this.options.autoVerticalFraming;
    this.labFreeOrbit = !!this.options.labFreeOrbit;
    this.worldExploreMode = !!this.options.worldExploreMode;

    this.activeShot = this._buildShotSpec('hero_medium', {});
    this.cueTrack = [];
    this.shakes = [];

    // Custom Director Shot Builder Storage
    this.customKeyA = null;
    this.customKeyB = null;

    this.lab = {
      yaw: 0,
      pitch: 0.05,
      zoomPercent: 100,
      distance: LAB_BASE_DISTANCE,
      targetX: 0,
      targetY: 1.88,
      targetZ: 0,
      fov: 40
    };

    this.lastComputed = {
      pos: [0, 2.08, 6.25],
      target: [0, 1.88, 0],
      fov: 40,
      rollDeg: 0,
      preset: 'hero_medium'
    };

    this._touchEl = null;
    this._pointers = new Map();
    this._gesture = {
      active: false,
      lastSingleX: 0,
      lastSingleY: 0,
      lastPinchDist: 0,
      lastMidX: 0,
      lastMidY: 0,
      lastTapTime: 0
    };
    this._boundHandlers = null;
  }

  CameraRig.prototype._buildShotSpec = function (presetOrConfig, overrides) {
    var baseName = typeof presetOrConfig === 'string'
      ? presetOrConfig
      : (presetOrConfig && presetOrConfig.preset) || 'hero_medium';
    var base = CAMERA_PRESETS[baseName] || CAMERA_PRESETS.hero_medium;
    var cfg = typeof presetOrConfig === 'object' && presetOrConfig !== null ? presetOrConfig : {};
    var ov = overrides || {};

    var pos = cloneVec3(ov.pos || cfg.pos, base.pos);
    var endPos = cloneVec3(ov.endPos || cfg.endPos || ov.pos || cfg.pos, base.endPos || pos);
    var target = cloneVec3(ov.target || cfg.target, base.target);
    var endTarget = cloneVec3(ov.endTarget || cfg.endTarget || ov.target || cfg.target, base.endTarget || target);

    var fov = ov.fov !== undefined ? ov.fov : (cfg.fov !== undefined ? cfg.fov : base.fov);
    var endFov = ov.endFov !== undefined ? ov.endFov : (cfg.endFov !== undefined ? cfg.endFov : (base.endFov !== undefined ? base.endFov : fov));

    return {
      preset: CAMERA_PRESETS[baseName] ? baseName : 'custom',
      start: Number(ov.start !== undefined ? ov.start : (cfg.start !== undefined ? cfg.start : 0)),
      duration: Math.max(0.01, Number(ov.duration !== undefined ? ov.duration : (cfg.duration !== undefined ? cfg.duration : 6.0))),
      end: ov.end !== undefined ? Number(ov.end) : (cfg.end !== undefined ? Number(cfg.end) : null),
      ease: ov.ease || cfg.ease || base.ease || 'easeInOutCubic',
      blendIn: Math.max(0, Number(ov.blendIn !== undefined ? ov.blendIn : (cfg.blendIn || 0))),
      pos: pos,
      endPos: endPos,
      target: target,
      endTarget: endTarget,
      curveOffset: ov.curveOffset || cfg.curveOffset || base.curveOffset || null,
      fov: fov,
      endFov: endFov,
      orbitArcDeg: ov.orbitArcDeg !== undefined ? ov.orbitArcDeg : (cfg.orbitArcDeg !== undefined ? cfg.orbitArcDeg : base.orbitArcDeg),
      breathAmp: ov.breathAmp !== undefined ? ov.breathAmp : (cfg.breathAmp !== undefined ? cfg.breathAmp : base.breathAmp),
      breathFreq: ov.breathFreq !== undefined ? ov.breathFreq : (cfg.breathFreq !== undefined ? cfg.breathFreq : base.breathFreq),
      rollDeg: ov.rollDeg !== undefined ? ov.rollDeg : (cfg.rollDeg !== undefined ? cfg.rollDeg : base.rollDeg),
      verticalPullback: ov.verticalPullback !== undefined ? ov.verticalPullback : (cfg.verticalPullback !== undefined ? cfg.verticalPullback : base.verticalPullback),
      verticalTargetYOffset: ov.verticalTargetYOffset !== undefined ? ov.verticalTargetYOffset : (cfg.verticalTargetYOffset !== undefined ? cfg.verticalTargetYOffset : base.verticalTargetYOffset),
      verticalOverride: ov.verticalOverride || cfg.verticalOverride || null,
      focusActorId: ov.focusActorId || cfg.focusActorId || null,
      focusActors: ov.focusActors || cfg.focusActors || null,
      autoTwoShot: ov.autoTwoShot !== undefined ? !!ov.autoTwoShot : (cfg.autoTwoShot !== undefined ? !!cfg.autoTwoShot : !!base.autoTwoShot),
      focusZone: ov.focusZone || cfg.focusZone || base.focusZone || null,
      trackActorLift: ov.trackActorLift !== undefined ? !!ov.trackActorLift : (cfg.trackActorLift !== undefined ? !!cfg.trackActorLift : !!base.trackActorLift),
      seed: ov.seed !== undefined ? ov.seed : (cfg.seed !== undefined ? cfg.seed : this.options.seed)
    };
  };

  // --- Mode, Free-Roam World Explore & Preset Controls ----------------------
  CameraRig.prototype.setMode = function (mode) {
    this.mode = mode === 'lab' ? 'lab' : 'cinema';
    STUDIO.events.emit('camera:modeChanged', this.mode);
    this._requestRedraw();
    return this.mode;
  };

  CameraRig.prototype.setLabFreeOrbit = function (enabled) {
    this.labFreeOrbit = !!enabled;
    if (!this.labFreeOrbit && !this.worldExploreMode) {
      this.lab.yaw = M.clamp(this.lab.yaw, -0.96, 0.96);
    }
    this._requestRedraw();
  };

  CameraRig.prototype.setWorldExploreMode = function (enabled) {
    this.worldExploreMode = !!enabled;
    if (this.worldExploreMode) {
      this.labFreeOrbit = true;
    }
    STUDIO.events.emit('camera:exploreChanged', this.worldExploreMode);
    this._requestRedraw();
    return this.worldExploreMode;
  };

  CameraRig.prototype.setAutoVerticalFraming = function (enabled) {
    this.autoVerticalFraming = !!enabled;
    this._requestRedraw();
  };

  CameraRig.prototype.getPresetNames = function () {
    return Object.keys(CAMERA_PRESETS);
  };

  CameraRig.prototype.setShot = function (presetOrConfig, overrides) {
    this.activeShot = this._buildShotSpec(presetOrConfig, overrides);
    this.cueTrack = [];
    STUDIO.events.emit('camera:shotChanged', this.activeShot);
    this._requestRedraw();
    return this.activeShot;
  };

  CameraRig.prototype.setCueTrack = function (cues) {
    var self = this;
    var list = Array.isArray(cues) ? cues : [];
    this.cueTrack = list.map(function (c) {
      var spec = self._buildShotSpec(c, {});
      if (spec.end !== null && spec.end > spec.start) {
        spec.duration = spec.end - spec.start;
      } else {
        spec.end = spec.start + spec.duration;
      }
      return spec;
    }).sort(function (a, b) {
      return a.start - b.start;
    });
    this._requestRedraw();
  };

  // ==========================================================================
  // 3. CUSTOM DIRECTOR SHOT BUILDER (FLY ANYWHERE -> KEY A -> KEY B -> PLAY!)
  // ==========================================================================
  CameraRig.prototype.captureCurrentKeyframe = function () {
    var lc = this.lastComputed;
    return {
      pos: [round2(lc.pos[0]), round2(lc.pos[1]), round2(lc.pos[2])],
      target: [round2(lc.target[0]), round2(lc.target[1]), round2(lc.target[2])],
      fov: round2(lc.fov)
    };
  };

  CameraRig.prototype.setCustomKeyA = function (keyObj) {
    this.customKeyA = keyObj || this.captureCurrentKeyframe();
    STUDIO.log('CAMERA', 'Captured Custom Key A: pos[' + this.customKeyA.pos.join(', ') + ']', 'ok');
    STUDIO.events.emit('camera:customKeysChanged', { keyA: this.customKeyA, keyB: this.customKeyB });
    return this.customKeyA;
  };

  CameraRig.prototype.setCustomKeyB = function (keyObj) {
    this.customKeyB = keyObj || this.captureCurrentKeyframe();
    STUDIO.log('CAMERA', 'Captured Custom Key B: pos[' + this.customKeyB.pos.join(', ') + ']', 'ok');
    STUDIO.events.emit('camera:customKeysChanged', { keyA: this.customKeyA, keyB: this.customKeyB });
    return this.customKeyB;
  };

  CameraRig.prototype.playCustomShot = function (keyA, keyB, opts) {
    var a = keyA || this.customKeyA || this.captureCurrentKeyframe();
    var b = keyB || this.customKeyB || a;
    var o = opts || {};
    var dur = o.duration || (this.engine && this.engine.state ? this.engine.state.duration : 8.0);
    this.mode = 'cinema';
    this.setShot({
      preset: 'custom',
      start: o.start || 0,
      duration: dur,
      pos: a.pos,
      endPos: b.pos,
      target: a.target,
      endTarget: b.target,
      fov: a.fov || 40,
      endFov: b.fov || a.fov || 40,
      ease: o.ease || 'easeInOutCubic',
      curveOffset: o.curveOffset || null,
      breathAmp: o.breathAmp !== undefined ? o.breathAmp : 0.012,
      trackActorLift: false
    });
    STUDIO.events.emit('camera:modeChanged', 'cinema');
    STUDIO.log('CAMERA', 'Playing Custom Director Shot (Key A -> Key B, ' + dur.toFixed(1) + 's)', 'ok');
    return this.activeShot;
  };

  CameraRig.prototype.exportCustomShotCode = function (keyA, keyB, opts) {
    var a = keyA || this.customKeyA || this.captureCurrentKeyframe();
    var b = keyB || this.customKeyB || a;
    var o = opts || {};
    var obj = {
      preset: 'custom',
      start: o.start || 0,
      duration: o.duration || 6.0,
      pos: a.pos,
      endPos: b.pos,
      target: a.target,
      endTarget: b.target,
      fov: a.fov || 40,
      endFov: b.fov || a.fov || 40,
      ease: o.ease || 'easeInOutCubic'
    };
    return JSON.stringify(obj, null, 2);
  };

  // ==========================================================================
  // 4. DRONE FREE-FLY MOVEMENT & WORLD LANDMARKS (FOR XIAOMI PAD 6 TOUCH!)
  // ==========================================================================
  CameraRig.prototype.moveLocal = function (forwardM, rightM, upM) {
    this.mode = 'lab';
    var f = Number(forwardM) || 0;
    var r = Number(rightM) || 0;
    var u = Number(upM) || 0;

    // Camera looks along (-sin(yaw), -cos(yaw)) in XZ plane
    var fwdX = -Math.sin(this.lab.yaw);
    var fwdZ = -Math.cos(this.lab.yaw);
    var rightX = Math.cos(this.lab.yaw);
    var rightZ = -Math.sin(this.lab.yaw);

    var limX = this.worldExploreMode ? 55.0 : 12.0;
    var limZMin = this.worldExploreMode ? -65.0 : -28.0;
    var limZMax = this.worldExploreMode ? 45.0 : 18.0;
    var limYMin = this.worldExploreMode ? -3.0 : 0.10;
    var limYMax = this.worldExploreMode ? 28.0 : 12.0;

    this.lab.targetX = M.clamp(this.lab.targetX + fwdX * f + rightX * r, -limX, limX);
    this.lab.targetZ = M.clamp(this.lab.targetZ + fwdZ * f + rightZ * r, limZMin, limZMax);
    this.lab.targetY = M.clamp(this.lab.targetY + u, limYMin, limYMax);

    STUDIO.events.emit('camera:labChanged', this.lab);
    this._requestRedraw();
  };

  CameraRig.prototype.jumpToLandmark = function (landmarkKey) {
    var lm = WORLD_LANDMARKS[landmarkKey] || WORLD_LANDMARKS.hero_stage;
    this.mode = 'lab';
    if (landmarkKey !== 'hero_stage') {
      this.worldExploreMode = true;
      this.labFreeOrbit = true;
    }
    this.lab.targetX = lm.target[0];
    this.lab.targetY = lm.target[1];
    this.lab.targetZ = lm.target[2];
    this.lab.yaw = lm.yaw || 0;
    this.lab.pitch = lm.pitch !== undefined ? lm.pitch : 0.05;
    this.setZoomPercent(lm.zoomPercent || 100);
    STUDIO.events.emit('camera:modeChanged', 'lab');
    return lm;
  };

  // --- Deterministic Impact Shakes ------------------------------------------
  CameraRig.prototype.addShake = function (startTime, duration, amplitude, freq, seed) {
    this.shakes.push({
      start: Number(startTime) || 0,
      duration: Math.max(0.05, Number(duration) || 0.6),
      amplitude: Math.max(0, Number(amplitude) || 0.14),
      freq: Math.max(1, Number(freq) || 18),
      seed: (seed | 0) || (this.options.seed + this.shakes.length * 37)
    });
  };

  CameraRig.prototype.clearShakes = function () {
    this.shakes.length = 0;
  };

  CameraRig.prototype._evalShakes = function (timeSec) {
    var dx = 0, dy = 0, dRoll = 0;
    for (var i = 0; i < this.shakes.length; i++) {
      var s = this.shakes[i];
      var dt = timeSec - s.start;
      if (dt < 0 || dt > s.duration) continue;
      var u = dt / s.duration;
      var env = Math.exp(-u * 4.2) * (1 - u);
      var phase = dt * s.freq;
      dx += M.valueNoise1D(phase, s.seed + 11) * s.amplitude * env;
      dy += M.valueNoise1D(phase * 1.17 + 7.3, s.seed + 29) * s.amplitude * 0.85 * env;
      dRoll += M.valueNoise1D(phase * 0.91 + 13.7, s.seed + 53) * (s.amplitude * 7.5) * env;
    }
    return { x: dx, y: dy, rollDeg: dRoll };
  };

  // --- Lab Mode Zoom / Pan / Focus Controls ---------------------------------
  CameraRig.prototype.setZoomPercent = function (pct) {
    var z = M.clamp(Number(pct) || 100, this.options.minZoomPercent, this.options.maxZoomPercent);
    this.lab.zoomPercent = z;
    this.lab.distance = LAB_BASE_DISTANCE * (100 / z);
    STUDIO.events.emit('camera:labChanged', this.lab);
    this._requestRedraw();
    return z;
  };

  CameraRig.prototype.focusLabZone = function (zoneKey, actorId) {
    var z = LAB_FOCUS_ZONES[zoneKey] || LAB_FOCUS_ZONES.full;
    this.mode = 'lab';
    var eng = this.engine;
    var targetActor = null;
    if (eng && eng.actors) {
      if (actorId) targetActor = eng.getActor(actorId);
      else if (eng.actors.size > 0) targetActor = eng.actors.values().next().value;
    }

    if (z.useJoint && targetActor) {
      var wf = resolveActorZoneWorldPos(targetActor, zoneKey);
      this.lab.targetX = wf.x;
      this.lab.targetY = wf.y;
      this.lab.targetZ = wf.z;
    } else if (targetActor && targetActor.group) {
      var lift = typeof targetActor.getAirLiftY === 'function' ? targetActor.getAirLiftY() : 0;
      this.lab.targetX = targetActor.group.position.x;
      this.lab.targetY = targetActor.group.position.y + z.targetY + lift * 0.85;
      this.lab.targetZ = targetActor.group.position.z;
    } else {
      this.lab.targetX = 0;
      this.lab.targetY = z.targetY;
      this.lab.targetZ = 0;
    }

    this.lab.yaw = 0;
    this.lab.pitch = 0.04;
    this.setZoomPercent(z.zoomPercent);
    return z;
  };

  CameraRig.prototype.resetLabView = function () {
    this.lab.yaw = 0;
    this.lab.pitch = 0.05;
    this.lab.targetX = 0;
    this.lab.targetY = 1.88;
    this.lab.targetZ = 0;
    this.lab.fov = 40;
    this.setZoomPercent(100);
  };

  // --- Evaluate Single Shot Deterministically at Time `t` -------------------
  CameraRig.prototype._evalShotPose = function (shot, timeSec, engine) {
    var isVertical = engine && engine.state && engine.state.format === '9:16';
    var localT = timeSec - shot.start;
    var uRaw = shot.duration > 0 ? M.clamp(localT / shot.duration, 0, 1) : 0;
    var easeFn = resolveEase(shot.ease);
    var u = easeFn(uRaw);

    var usePos = shot.pos;
    var useEndPos = shot.endPos;
    var useTarget = shot.target;
    var useEndTarget = shot.endTarget;
    var useFov = shot.fov;
    var useEndFov = shot.endFov;

    if (isVertical && shot.verticalOverride) {
      var vo = shot.verticalOverride;
      if (vo.pos) usePos = cloneVec3(vo.pos, usePos);
      if (vo.endPos) useEndPos = cloneVec3(vo.endPos, useEndPos);
      if (vo.target) useTarget = cloneVec3(vo.target, useTarget);
      if (vo.endTarget) useEndTarget = cloneVec3(vo.endTarget, useEndTarget);
      if (vo.fov !== undefined) useFov = vo.fov;
      if (vo.endFov !== undefined) useEndFov = vo.endFov;
    }

    var px, py, pz;
    if (Array.isArray(shot.curveOffset) && shot.curveOffset.length >= 3) {
      var ctrlX = (usePos[0] + useEndPos[0]) * 0.5 + shot.curveOffset[0];
      var ctrlY = (usePos[1] + useEndPos[1]) * 0.5 + shot.curveOffset[1];
      var ctrlZ = (usePos[2] + useEndPos[2]) * 0.5 + shot.curveOffset[2];
      var omt = 1 - u;
      px = omt * omt * usePos[0] + 2 * omt * u * ctrlX + u * u * useEndPos[0];
      py = omt * omt * usePos[1] + 2 * omt * u * ctrlY + u * u * useEndPos[1];
      pz = omt * omt * usePos[2] + 2 * omt * u * ctrlZ + u * u * useEndPos[2];
    } else {
      px = M.lerp(usePos[0], useEndPos[0], u);
      py = M.lerp(usePos[1], useEndPos[1], u);
      pz = M.lerp(usePos[2], useEndPos[2], u);
    }

    var tx = M.lerp(useTarget[0], useEndTarget[0], u);
    var ty = M.lerp(useTarget[1], useEndTarget[1], u);
    var tz = M.lerp(useTarget[2], useEndTarget[2], u);
    var fov = M.lerp(useFov, useEndFov, u);

    if (shot.orbitArcDeg && Math.abs(shot.orbitArcDeg) > 0.001) {
      var arcRad = M.degToRad(shot.orbitArcDeg) * u;
      var rx = px - tx;
      var rz = pz - tz;
      var cosA = Math.cos(arcRad);
      var sinA = Math.sin(arcRad);
      px = tx + (rx * cosA + rz * sinA);
      pz = tz + (-rx * sinA + rz * cosA);
    }

    // Multi-Actor 2-Shot Auto Framing
    var twoShotActors = null;
    if (engine && engine.actors) {
      if (Array.isArray(shot.focusActors) && shot.focusActors.length >= 2) {
        twoShotActors = shot.focusActors.map(function (id) { return engine.getActor(id); }).filter(Boolean);
      } else if (shot.autoTwoShot && engine.actors.size >= 2) {
        twoShotActors = Array.from(engine.actors.values()).filter(function (a) { return a && a.state && a.state.visible; });
      }
    }

    if (twoShotActors && twoShotActors.length >= 2) {
      var a1 = resolveActorZoneWorldPos(twoShotActors[0], shot.focusZone || 'chest');
      var a2 = resolveActorZoneWorldPos(twoShotActors[1], shot.focusZone || 'chest');
      var midX = (a1.x + a2.x) * 0.5;
      var midY = (a1.y + a2.y) * 0.5;
      var midZ = (a1.z + a2.z) * 0.5;
      var spread = Math.hypot(a2.x - a1.x, a2.z - a1.z);
      var extraDist = Math.max(0, spread - 2.2) * (isVertical ? 1.45 : 0.85);
      tx = midX;
      ty = midY;
      tz = midZ;
      px += midX;
      pz += midZ + extraDist;
    } else if (engine && shot.focusActorId) {
      var actor = engine.getActor(shot.focusActorId);
      if (actor) {
        var wf = resolveActorZoneWorldPos(actor, shot.focusZone || 'chest');
        var ax = actor.group ? actor.group.position.x : 0;
        var az = actor.group ? actor.group.position.z : 0;
        var liftY = shot.trackActorLift && typeof actor.getAirLiftY === 'function' ? actor.getAirLiftY() : 0;
        px += ax;
        pz += az;
        tx += ax;
        tz += az;
        if (shot.focusZone && wf) {
          var dyJoint = wf.y - ty;
          ty = wf.y;
          py += dyJoint * 0.85;
        } else {
          ty += liftY;
          py += liftY * 0.85;
        }
      }
    } else if (engine && shot.trackActorLift && engine.actors && engine.actors.size === 1) {
      var singleActor = engine.actors.values().next().value;
      if (singleActor) {
        if (shot.focusZone) {
          var sWf = resolveActorZoneWorldPos(singleActor, shot.focusZone);
          if (sWf) {
            var sDy = sWf.y - ty;
            ty = sWf.y;
            py += sDy * 0.88;
            tx = sWf.x;
            px += sWf.x * 0.85;
          }
        } else if (typeof singleActor.getAirLiftY === 'function') {
          var singleLift = singleActor.getAirLiftY();
          if (Math.abs(singleLift) > 0.001) {
            ty += singleLift * 0.88;
            py += singleLift * 0.72;
          }
        }
      }
    }

    if (isVertical && this.autoVerticalFraming && !(shot.verticalOverride && shot.verticalOverride.pos)) {
      var pullback = shot.verticalPullback || 1.38;
      var dx = px - tx;
      var dy = py - ty;
      var dz = pz - tz;
      px = tx + dx * pullback;
      py = ty + dy * (1 + (pullback - 1) * 0.35);
      pz = tz + dz * pullback;
      ty += (shot.verticalTargetYOffset || -0.10);
    }

    var breathAmp = shot.breathAmp || 0;
    var rollDeg = shot.rollDeg || 0;
    if (breathAmp > 0) {
      var bf = shot.breathFreq || 0.35;
      var bx = M.fbm1D(timeSec * bf, 2, shot.seed + 3) * breathAmp;
      var by = M.fbm1D(timeSec * bf * 0.85 + 19.1, 2, shot.seed + 17) * breathAmp * 1.15;
      px += bx;
      py += by;
      rollDeg += M.fbm1D(timeSec * bf * 0.6 + 5.7, 2, shot.seed + 41) * (breathAmp * 14);
    }

    return {
      pos: [px, py, pz],
      target: [tx, ty, tz],
      fov: fov,
      rollDeg: rollDeg,
      preset: shot.preset
    };
  };

  // --- Main Per-Frame Deterministic Update ----------------------------------
  CameraRig.prototype.update = function (timeSec, engine) {
    var eng = engine || this.engine;
    if (!eng || !eng.camera) return;
    var cam = eng.camera;
    var pose;

    if (this.mode === 'lab') {
      var isVertLab = eng.state && eng.state.format === '9:16' && this.autoVerticalFraming;
      var effDist = this.lab.distance * (isVertLab ? 1.32 : 1.0);
      var cosP = Math.cos(this.lab.pitch);
      var sinP = Math.sin(this.lab.pitch);
      var sinY = Math.sin(this.lab.yaw);
      var cosY = Math.cos(this.lab.yaw);

      var tx = this.lab.targetX;
      var ty = this.lab.targetY;
      var tz = this.lab.targetZ;

      pose = {
        pos: [
          tx + effDist * cosP * sinY,
          ty + effDist * sinP,
          tz + effDist * cosP * cosY
        ],
        target: [tx, ty, tz],
        fov: this.lab.fov,
        rollDeg: 0,
        preset: this.worldExploreMode ? 'lab_world_explore' : 'lab_interactive'
      };
    } else {
      if (this.cueTrack.length > 0) {
        var activeIdx = 0;
        for (var i = 0; i < this.cueTrack.length; i++) {
          if (timeSec >= this.cueTrack[i].start) activeIdx = i;
          else break;
        }
        var curCue = this.cueTrack[activeIdx];
        pose = this._evalShotPose(curCue, timeSec, eng);

        if (activeIdx > 0 && curCue.blendIn > 0) {
          var elapsed = timeSec - curCue.start;
          if (elapsed >= 0 && elapsed < curCue.blendIn) {
            var prevPose = this._evalShotPose(this.cueTrack[activeIdx - 1], timeSec, eng);
            var bAlpha = M.easeInOutCubic(elapsed / curCue.blendIn);
            pose = {
              pos: [
                M.lerp(prevPose.pos[0], pose.pos[0], bAlpha),
                M.lerp(prevPose.pos[1], pose.pos[1], bAlpha),
                M.lerp(prevPose.pos[2], pose.pos[2], bAlpha)
              ],
              target: [
                M.lerp(prevPose.target[0], pose.target[0], bAlpha),
                M.lerp(prevPose.target[1], pose.target[1], bAlpha),
                M.lerp(prevPose.target[2], pose.target[2], bAlpha)
              ],
              fov: M.lerp(prevPose.fov, pose.fov, bAlpha),
              rollDeg: M.lerp(prevPose.rollDeg, pose.rollDeg, bAlpha),
              preset: curCue.preset
            };
          }
        }
      } else {
        pose = this._evalShotPose(this.activeShot, timeSec, eng);
      }

      var sh = this._evalShakes(timeSec);
      pose.pos[0] += sh.x;
      pose.pos[1] += sh.y;
      pose.target[0] += sh.x * 0.45;
      pose.target[1] += sh.y * 0.45;
      pose.rollDeg += sh.rollDeg;
    }

    if (Math.abs(cam.fov - pose.fov) > 0.01) {
      cam.fov = pose.fov;
      cam.updateProjectionMatrix();
    }
    cam.up.set(0, 1, 0);
    cam.position.set(pose.pos[0], pose.pos[1], pose.pos[2]);
    cam.lookAt(pose.target[0], pose.target[1], pose.target[2]);
    if (Math.abs(pose.rollDeg) > 0.001) {
      cam.rotateZ(M.degToRad(pose.rollDeg));
    }
    cam.updateMatrixWorld();

    this.lastComputed = pose;
  };

  // ==========================================================================
  // 5. TABLET MULTI-TOUCH & MOUSE QC CONTROLS (ORBIT / FREE PAN / 14%–420% ZOOM)
  // ==========================================================================
  CameraRig.prototype.attachTouchControls = function (domElement) {
    this.detachTouchControls();
    if (!domElement) return;
    this._touchEl = domElement;
    domElement.style.touchAction = 'none';

    var self = this;

    function getTwoPointerMetrics() {
      var iter = self._pointers.values();
      var p1 = iter.next().value;
      var p2 = iter.next().value;
      var dx = p2.x - p1.x;
      var dy = p2.y - p1.y;
      return {
        dist: Math.max(8, Math.hypot(dx, dy)),
        midX: (p1.x + p2.x) * 0.5,
        midY: (p1.y + p2.y) * 0.5
      };
    }

    function onPointerDown(e) {
      if (self.mode !== 'lab') return;
      try { domElement.setPointerCapture(e.pointerId); } catch (err) {}
      self._pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, button: e.button, shift: e.shiftKey });

      if (self._pointers.size === 1) {
        var now = performance.now();
        if (now - self._gesture.lastTapTime < 280 && e.pointerType === 'touch') {
          self.resetLabView();
          self._gesture.lastTapTime = 0;
          return;
        }
        self._gesture.lastTapTime = now;
        self._gesture.lastSingleX = e.clientX;
        self._gesture.lastSingleY = e.clientY;
      } else if (self._pointers.size === 2) {
        var m = getTwoPointerMetrics();
        self._gesture.lastPinchDist = m.dist;
        self._gesture.lastMidX = m.midX;
        self._gesture.lastMidY = m.midY;
      }
    }

    function onPointerMove(e) {
      if (self.mode !== 'lab' || !self._pointers.has(e.pointerId)) return;
      var rec = self._pointers.get(e.pointerId);
      rec.x = e.clientX;
      rec.y = e.clientY;
      rec.shift = e.shiftKey;

      if (self._pointers.size === 1) {
        var dx = e.clientX - self._gesture.lastSingleX;
        var dy = e.clientY - self._gesture.lastSingleY;
        self._gesture.lastSingleX = e.clientX;
        self._gesture.lastSingleY = e.clientY;

        if (rec.button === 2 || e.shiftKey) {
          self._applyPanPixels(dx, dy);
        } else {
          self.lab.yaw -= dx * 0.0062;
          self.lab.pitch = M.clamp(self.lab.pitch + dy * 0.0052, -0.35, 1.48);
          if (!self.labFreeOrbit && !self.worldExploreMode) {
            self.lab.yaw = M.clamp(self.lab.yaw, -0.96, 0.96);
          }
          STUDIO.events.emit('camera:labChanged', self.lab);
          self._requestRedraw();
        }
      } else if (self._pointers.size >= 2) {
        var m = getTwoPointerMetrics();
        if (self._gesture.lastPinchDist > 0) {
          var ratio = m.dist / self._gesture.lastPinchDist;
          if (Math.abs(ratio - 1) > 0.002) {
            self.setZoomPercent(self.lab.zoomPercent * ratio);
          }
        }
        var panDx = m.midX - self._gesture.lastMidX;
        var panDy = m.midY - self._gesture.lastMidY;
        self._applyPanPixels(panDx, panDy);

        self._gesture.lastPinchDist = m.dist;
        self._gesture.lastMidX = m.midX;
        self._gesture.lastMidY = m.midY;
      }
    }

    function onPointerUp(e) {
      self._pointers.delete(e.pointerId);
      if (self._pointers.size === 1) {
        var rem = self._pointers.values().next().value;
        self._gesture.lastSingleX = rem.x;
        self._gesture.lastSingleY = rem.y;
      }
    }

    function onWheel(e) {
      if (self.mode !== 'lab') return;
      e.preventDefault();
      var factor = e.deltaY < 0 ? 1.12 : 0.89;
      self.setZoomPercent(self.lab.zoomPercent * factor);
    }

    function onContextMenu(e) {
      if (self.mode === 'lab') e.preventDefault();
    }

    domElement.addEventListener('pointerdown', onPointerDown);
    domElement.addEventListener('pointermove', onPointerMove);
    domElement.addEventListener('pointerup', onPointerUp);
    domElement.addEventListener('pointercancel', onPointerUp);
    domElement.addEventListener('wheel', onWheel, { passive: false });
    domElement.addEventListener('contextmenu', onContextMenu);

    this._boundHandlers = {
      onPointerDown: onPointerDown,
      onPointerMove: onPointerMove,
      onPointerUp: onPointerUp,
      onWheel: onWheel,
      onContextMenu: onContextMenu
    };
  };

  CameraRig.prototype._applyPanPixels = function (dx, dy) {
    var scale = (this.lab.distance / LAB_BASE_DISTANCE) * 0.0068;
    var cosY = Math.cos(this.lab.yaw);
    var sinY = Math.sin(this.lab.yaw);

    var limX = this.worldExploreMode ? 55.0 : 12.0;
    var limZMin = this.worldExploreMode ? -65.0 : -28.0;
    var limZMax = this.worldExploreMode ? 45.0 : 18.0;
    var limYMin = this.worldExploreMode ? -3.0 : 0.10;
    var limYMax = this.worldExploreMode ? 28.0 : 12.0;

    this.lab.targetX = M.clamp(this.lab.targetX - dx * scale * cosY, -limX, limX);
    this.lab.targetZ = M.clamp(this.lab.targetZ + dx * scale * sinY, limZMin, limZMax);
    this.lab.targetY = M.clamp(this.lab.targetY + dy * scale, limYMin, limYMax);
    STUDIO.events.emit('camera:labChanged', this.lab);
    this._requestRedraw();
  };

  CameraRig.prototype.detachTouchControls = function () {
    if (!this._touchEl || !this._boundHandlers) return;
    var el = this._touchEl;
    var h = this._boundHandlers;
    el.removeEventListener('pointerdown', h.onPointerDown);
    el.removeEventListener('pointermove', h.onPointerMove);
    el.removeEventListener('pointerup', h.onPointerUp);
    el.removeEventListener('pointercancel', h.onPointerUp);
    el.removeEventListener('wheel', h.onWheel);
    el.removeEventListener('contextmenu', h.onContextMenu);
    this._pointers.clear();
    this._touchEl = null;
    this._boundHandlers = null;
  };

  CameraRig.prototype._requestRedraw = function () {
    if (this.engine && this.engine.state && this.engine.state.initialized && !this.engine.state.playing && !this.engine.state.exportMode) {
      this.engine.renderAt(this.engine.state.time);
    }
  };

  CameraRig.prototype.getDebugState = function () {
    return {
      mode: this.mode,
      worldExploreMode: this.worldExploreMode,
      preset: this.lastComputed.preset,
      pos: this.lastComputed.pos.slice(),
      target: this.lastComputed.target.slice(),
      fov: Number(this.lastComputed.fov.toFixed(1)),
      zoomPercent: Math.round(this.lab.zoomPercent),
      yawDeg: Math.round(M.radToDeg(this.lab.yaw)),
      pitchDeg: Math.round(M.radToDeg(this.lab.pitch))
    };
  };

  CameraRig.prototype.destroy = function () {
    this.detachTouchControls();
    this.engine = null;
  };

  // ==========================================================================
  // 6. REGISTER MODULE ON `window.UNTOLD_STUDIO`
  // ==========================================================================
  var CameraRigAPI = {
    CameraRig: CameraRig,
    CAMERA_PRESETS: CAMERA_PRESETS,
    LAB_FOCUS_ZONES: LAB_FOCUS_ZONES,
    WORLD_LANDMARKS: WORLD_LANDMARKS,
    createCameraRig: function (engine, options) {
      return new CameraRig(engine, options);
    }
  };

  STUDIO.CameraRig = CameraRig;
  STUDIO.CAMERA_PRESETS = CAMERA_PRESETS;
  STUDIO.WORLD_LANDMARKS = WORLD_LANDMARKS;
  STUDIO.registerModule('camera_rig', CameraRigAPI, { version: '6.5.0', phase: 1 });
})(window);