/**
 * ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO (v6.4 Cinema Pro)
 * FILE #2: core/camera_rig.js
 * ----------------------------------------------------------------------------
 * Deterministic Cinema Shot Director & Tablet Multi-Touch QC Lab Controller:
 *  1. 16 Mythological Cinema Shot Presets (Hero, Wide, Low-Angle, Portrait,
 *     Extreme Eye Macro, Fast Cliffhanger Push, Ocean Pullback Reveal,
 *     Cave Newborn Cradle, Surya Vertical Leap, Divine High-Angle, 2-Shot, etc.)
 *  2. Live Rig-Joint Accurate Focus Tracking (`_resolveActorZoneWorldPos`):
 *     Reads actual solved 2D rig joints (`head`, `eyes`, `chest`, `hands`,
 *     `hips`, `feet`) -> `Face 340%` & Close-Up shots lock DEAD-CENTER on the
 *     face even when character is Kneeling, Meditating, Seated, Flying, or
 *     tiny Bal/Newborn Hanuman!
 *  3. Multi-Actor 2-Shot Auto-Framing (`focusActors: ['id1', 'id2']`) with
 *     smart `16:9` & `9:16` Shorts spread pullback!
 *  4. 3D Quadratic Bezier Curved Camera Jib Paths (`curveOffset: [x,y,z]`)
 *  5. 100% Deterministic Handheld Breathing & Multi-Impact Camera Shakes
 *  6. Tablet Multi-Touch Orbit, 2-Finger Pan & 45%–420% Pinch-Zoom QC Controls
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
  // 1. 16 MYTHOLOGICAL CINEMA SHOT PRESETS (EPISODE 1 TO EPISODE 100+ READY!)
  // ==========================================================================
  var CAMERA_PRESETS = {
    hero_medium: {
      label: 'Hero Medium',
      fov: 40,
      pos: [0.22, 2.08, 6.25],
      endPos: [0.0, 2.05, 5.85],
      target: [0.0, 1.88, 0.0],
      endTarget: [0.0, 1.90, 0.0],
      curveOffset: [0.15, 0.05, 0.0],
      orbitArcDeg: 0,
      breathAmp: 0.016,
      breathFreq: 0.35,
      rollDeg: 0,
      verticalPullback: 1.38,
      verticalTargetYOffset: -0.10,
      trackActorLift: true
    },
    establishing_wide: {
      label: 'Establishing Wide Panorama',
      fov: 46,
      pos: [-0.95, 4.15, 13.5],
      endPos: [0.95, 3.55, 12.1],
      target: [0.0, 2.25, -1.2],
      endTarget: [0.0, 2.10, -0.8],
      curveOffset: [0.0, 0.35, 0.4],
      orbitArcDeg: 0,
      breathAmp: 0.012,
      breathFreq: 0.22,
      rollDeg: 0,
      verticalPullback: 1.48,
      verticalTargetYOffset: -0.14,
      trackActorLift: false
    },
    dramatic_low_angle: {
      label: 'Dramatic Low Angle (Hero Power)',
      fov: 38,
      pos: [-0.85, 0.92, 4.95],
      endPos: [-0.30, 1.04, 4.40],
      target: [0.0, 2.28, 0.0],
      endTarget: [0.0, 2.35, 0.0],
      curveOffset: [0.18, -0.06, 0.1],
      orbitArcDeg: 0,
      breathAmp: 0.020,
      breathFreq: 0.40,
      rollDeg: -0.6,
      verticalPullback: 1.35,
      verticalTargetYOffset: -0.06,
      trackActorLift: true
    },
    closeup_portrait: {
      label: 'Close-Up Portrait (Face Auto-Lock)',
      fov: 34,
      pos: [0.16, 2.86, 2.72],
      endPos: [0.04, 2.84, 2.44],
      target: [0.0, 2.76, 0.0],
      endTarget: [0.0, 2.76, 0.0],
      autoTrackZone: 'head',
      refZoneY: 2.76,
      orbitArcDeg: 0,
      breathAmp: 0.009,
      breathFreq: 0.36,
      rollDeg: 0,
      verticalPullback: 1.24,
      verticalTargetYOffset: -0.06,
      trackActorLift: true
    },
    extreme_closeup_eyes: {
      label: 'Extreme Close-Up (Kamal-Nayan Eyes)',
      fov: 28,
      pos: [0.08, 2.84, 1.92],
      endPos: [0.0, 2.83, 1.68],
      target: [0.0, 2.81, 0.0],
      endTarget: [0.0, 2.81, 0.0],
      autoTrackZone: 'eyes',
      refZoneY: 2.81,
      orbitArcDeg: 0,
      breathAmp: 0.006,
      breathFreq: 0.32,
      rollDeg: 0,
      verticalPullback: 1.20,
      verticalTargetYOffset: -0.03,
      trackActorLift: true
    },
    slow_dolly_in: {
      label: 'Slow Dolly In (Mystery / Emotion)',
      fov: 40,
      pos: [0.0, 2.25, 8.75],
      endPos: [0.0, 2.15, 4.50],
      target: [0.0, 1.96, 0.0],
      endTarget: [0.0, 2.05, 0.0],
      autoTrackZone: 'chest',
      refZoneY: 2.00,
      orbitArcDeg: 0,
      breathAmp: 0.014,
      breathFreq: 0.30,
      rollDeg: 0,
      verticalPullback: 1.38,
      verticalTargetYOffset: -0.10,
      trackActorLift: true
    },
    cliffhanger_push_fast: {
      label: 'Cliffhanger Fast Push-In (Hook / Climax)',
      fov: 38,
      pos: [0.35, 2.35, 7.40],
      endPos: [0.0, 2.80, 2.35],
      target: [0.0, 2.10, 0.0],
      endTarget: [0.0, 2.76, 0.0],
      curveOffset: [-0.25, 0.15, 0.0],
      autoTrackZone: 'head',
      refZoneY: 2.76,
      ease: 'easeOutQuart',
      orbitArcDeg: 0,
      breathAmp: 0.018,
      breathFreq: 0.52,
      rollDeg: 0.5,
      verticalPullback: 1.28,
      verticalTargetYOffset: -0.06,
      trackActorLift: true
    },
    crane_reveal: {
      label: 'Divine Crane Reveal (Sky to Hero)',
      fov: 42,
      pos: [0.65, 6.25, 9.85],
      endPos: [0.0, 2.15, 6.35],
      target: [0.0, 2.55, 0.0],
      endTarget: [0.0, 1.90, 0.0],
      curveOffset: [-0.35, -0.45, 0.3],
      orbitArcDeg: 0,
      breathAmp: 0.014,
      breathFreq: 0.25,
      rollDeg: 0,
      verticalPullback: 1.42,
      verticalTargetYOffset: -0.12,
      trackActorLift: true
    },
    epic_pullback_reveal: {
      label: 'Epic Pullback Reveal (Hero to Vast World)',
      fov: 42,
      pos: [0.12, 2.10, 3.85],
      endPos: [-0.75, 4.10, 12.20],
      target: [0.0, 1.95, 0.0],
      endTarget: [0.0, 2.15, -0.8],
      curveOffset: [-0.40, 0.35, 0.0],
      orbitArcDeg: 0,
      breathAmp: 0.014,
      breathFreq: 0.26,
      rollDeg: 0,
      verticalPullback: 1.44,
      verticalTargetYOffset: -0.12,
      trackActorLift: true
    },
    orbit_arc: {
      label: 'Majestic Orbit Arc (3D Semicircle)',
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
      label: 'Heroic Low-Angle Orbit (Mahabali Reveal)',
      fov: 38,
      pos: [-2.35, 1.05, 5.15],
      endPos: [-2.10, 1.25, 4.85],
      target: [0.0, 2.18, 0.0],
      endTarget: [0.0, 2.25, 0.0],
      orbitArcDeg: 38,
      breathAmp: 0.018,
      breathFreq: 0.34,
      rollDeg: -0.5,
      verticalPullback: 1.36,
      verticalTargetYOffset: -0.08,
      trackActorLift: true
    },
    sky_flight_track: {
      label: 'Sky Flight Track (Aerial Ascent)',
      fov: 44,
      pos: [-2.35, 2.45, 7.85],
      endPos: [1.55, 4.65, 6.75],
      target: [0.0, 2.55, 0.0],
      endTarget: [0.0, 3.65, 0.0],
      curveOffset: [0.0, -0.35, 0.45],
      orbitArcDeg: 0,
      breathAmp: 0.028,
      breathFreq: 0.62,
      rollDeg: 1.2,
      verticalPullback: 1.45,
      verticalTargetYOffset: -0.10,
      trackActorLift: true
    },
    surya_leap_vertical: {
      label: 'Surya Chhalang Vertical Ascent (Ep 1/2)',
      fov: 45,
      pos: [0.35, 1.15, 6.20],
      endPos: [-0.25, 4.85, 5.45],
      target: [0.0, 1.85, 0.0],
      endTarget: [0.0, 4.45, -1.5],
      curveOffset: [0.30, -0.40, 0.35],
      ease: 'easeInOutCubic',
      orbitArcDeg: 0,
      breathAmp: 0.030,
      breathFreq: 0.68,
      rollDeg: -1.0,
      verticalPullback: 1.42,
      verticalTargetYOffset: -0.08,
      trackActorLift: true
    },
    over_shoulder_two_shot: {
      label: 'Two-Shot Dialogue (Auto-Spread)',
      fov: 40,
      pos: [-1.95, 2.20, 6.55],
      endPos: [-1.35, 2.16, 6.05],
      target: [0.15, 1.95, 0.0],
      endTarget: [0.08, 1.95, 0.0],
      autoTwoShot: true,
      orbitArcDeg: 0,
      breathAmp: 0.015,
      breathFreq: 0.32,
      rollDeg: 0,
      verticalPullback: 1.54,
      verticalTargetYOffset: -0.12,
      trackActorLift: false
    },
    divine_high_angle: {
      label: 'Divine High-Angle (Vayudev Sky Perspective)',
      fov: 44,
      pos: [-1.85, 5.85, 7.65],
      endPos: [0.85, 4.75, 6.65],
      target: [0.0, 1.75, 0.0],
      endTarget: [0.0, 1.85, 0.0],
      curveOffset: [0.0, 0.30, 0.25],
      orbitArcDeg: 0,
      breathAmp: 0.016,
      breathFreq: 0.28,
      rollDeg: 0,
      verticalPullback: 1.42,
      verticalTargetYOffset: -0.10,
      trackActorLift: true
    },
    sanctum_cradle_intimate: {
      label: 'Sanctum Cradle Intimate (Gufa Cave Birth)',
      fov: 36,
      pos: [-0.65, 1.75, 3.85],
      endPos: [0.45, 1.65, 3.25],
      target: [0.0, 1.55, 0.0],
      endTarget: [0.0, 1.52, 0.0],
      curveOffset: [0.0, -0.08, 0.18],
      autoTrackZone: 'chest',
      refZoneY: 1.65,
      orbitArcDeg: 0,
      breathAmp: 0.010,
      breathFreq: 0.26,
      rollDeg: 0,
      verticalPullback: 1.32,
      verticalTargetYOffset: -0.08,
      trackActorLift: true
    }
  };

  // Fallback baseline heights when no actor rig is active yet
  var LAB_FOCUS_ZONES = {
    full:  { label: 'Full Body (100%)',    targetY: 1.88, zoomPercent: 100 },
    head:  { label: 'Face & Mukut (340%)', targetY: 2.86, zoomPercent: 340 },
    eyes:  { label: 'Kamal Eyes (390%)',   targetY: 2.81, zoomPercent: 390 },
    chest: { label: 'Chest & Haar (240%)', targetY: 2.28, zoomPercent: 240 },
    hands: { label: 'Hands & Mudra (260%)',targetY: 1.82, zoomPercent: 260 },
    hips:  { label: 'Dhoti & Waist (230%)',targetY: 1.42, zoomPercent: 230 },
    feet:  { label: 'Barefoot (300%)',     targetY: 0.32, zoomPercent: 300 }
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

  // Quadratic Bezier 3D interpolation (`curveOffset` adds smooth jib arc at mid-shot u=0.5)
  function evalBezierVec3(a, b, curveOffset, u) {
    var lx = M.lerp(a[0], b[0], u);
    var ly = M.lerp(a[1], b[1], u);
    var lz = M.lerp(a[2], b[2], u);
    if (!curveOffset) return [lx, ly, lz];
    var arch = 4 * u * (1 - u); // 0 at start, 1.0 at u=0.5, 0 at end
    return [
      lx + (Number(curveOffset[0]) || 0) * arch,
      ly + (Number(curveOffset[1]) || 0) * arch,
      lz + (Number(curveOffset[2]) || 0) * arch
    ];
  }

  // ==========================================================================
  // 2. LIVE RIG-JOINT TO 3D WORLD COORDINATE RESOLVER
  // ==========================================================================
  /**
   * Converts an Actor3D's live solved 2D rig joint (`lastRig.head`, `chest`,
   * `handR`, `pelvis`, `footR`) into exact 3D World Meters so Close-Up shots &
   * Lab 400% Focus Zones lock onto the true anatomical feature even when the
   * character is Kneeling, Meditating in Padmasana, Seated, Flying, or a Child!
   */
  function resolveActorZoneWorldPos(actor, zoneKey) {
    var zKey = zoneKey || 'full';
    var baseDef = LAB_FOCUS_ZONES[zKey] || LAB_FOCUS_ZONES.full;
    if (!actor || !actor.group) {
      return { x: 0, y: baseDef.targetY, z: 0 };
    }

    var wx = actor.group.position.x;
    var wy = actor.group.position.y;
    var wz = actor.group.position.z;
    var liftY = typeof actor.getAirLiftY === 'function' ? actor.getAirLiftY() : 0;
    var facing = (actor.state && actor.state.facing === -1) ? -1 : 1;

    var charDef = typeof actor._getCharacterDef === 'function' ? actor._getCharacterDef() : null;
    var effWorldH = typeof actor._getEffectiveWorldSize === 'function'
      ? actor._getEffectiveWorldSize(charDef)
      : (4.20 * ((actor.state && actor.state.scale) || 1.0));
    var pxToM = effWorldH / 960;
    var soleClearance = 0.018;

    var rig = actor.lastRig;
    if (!rig || !rig.head) {
      var scale = (actor.state && actor.state.scale) || 1.0;
      return { x: wx, y: wy + liftY + baseDef.targetY * scale, z: wz };
    }

    var jx = 0;
    var jy = -420; // canvas canonical Y (0 = sole on ground, negative = upward)

    if (zKey === 'head') {
      jx = rig.head.x;
      jy = rig.head.y - (rig.head.ry || 38) * 0.16;
    } else if (zKey === 'eyes') {
      jx = rig.head.x;
      jy = rig.head.y - (rig.head.ry || 38) * 0.02;
    } else if (zKey === 'chest') {
      jx = rig.chest ? rig.chest.x : 0;
      jy = rig.chest ? rig.chest.y : -480;
    } else if (zKey === 'hands') {
      if (rig.handL && rig.handR) {
        jx = (rig.handL.x + rig.handR.x) * 0.5;
        jy = (rig.handL.y + rig.handR.y) * 0.5;
      } else if (rig.handR) {
        jx = rig.handR.x;
        jy = rig.handR.y;
      }
    } else if (zKey === 'hips') {
      jx = rig.pelvis ? rig.pelvis.x : 0;
      jy = rig.pelvis ? (rig.pelvis.y + 12) : -340;
    } else if (zKey === 'feet') {
      if (rig.footL && rig.footR) {
        jx = (rig.footL.ankleX + rig.footR.ankleX) * 0.5;
        jy = Math.min(rig.footL.ankleY, rig.footR.ankleY) - 10;
      } else {
        jy = -35;
      }
    } else {
      // 'full': geometric vertical center between crown and lowest foot
      var topPx = rig.head.y - (rig.head.ry || 38) * 1.45;
      var botPx = (rig.footL && rig.footR) ? Math.max(rig.footL.ankleY, rig.footR.ankleY) + 18 : 0;
      jx = rig.pelvis ? rig.pelvis.x * 0.5 : 0;
      jy = (topPx + botPx) * 0.5;
    }

    return {
      x: wx + (jx * pxToM * facing),
      y: wy + liftY + (-jy * pxToM) + soleClearance,
      z: wz
    };
  }

  // ==========================================================================
  // 3. CAMERA RIG CLASS
  // ==========================================================================
  function CameraRig(engine, options) {
    this.engine = engine || null;
    this.options = Object.assign({
      mode: 'cinema',               // 'cinema' | 'lab'
      autoVerticalFraming: true,    // Auto pullback in 9:16 Shorts mode
      labFreeOrbit: false,          // false = safe [-55,+55] deg for 2.5D actor; true = full 360 for 3D World QC
      minZoomPercent: 45,
      maxZoomPercent: 420,
      seed: 108
    }, options || {});

    this.mode = this.options.mode === 'lab' ? 'lab' : 'cinema';
    this.autoVerticalFraming = !!this.options.autoVerticalFraming;
    this.labFreeOrbit = !!this.options.labFreeOrbit;

    // Active Cinema Shot State
    this.activeShot = this._buildShotSpec('hero_medium', {});
    this.cueTrack = [];
    this.shakes = [];

    // Interactive Lab Spherical Camera State
    this.lab = {
      yaw: 0,
      pitch: 0.05,
      zoomPercent: 100,
      distance: LAB_BASE_DISTANCE,
      targetX: 0,
      targetY: 1.88,
      targetZ: 0,
      activeZone: 'full',
      fov: 40
    };

    // Computed final camera telemetry
    this.lastComputed = {
      pos: [0, 2.08, 6.25],
      target: [0, 1.88, 0],
      fov: 40,
      rollDeg: 0,
      preset: 'hero_medium'
    };

    // Multi-touch pointer state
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

  // --- Build Normalized Shot Config -----------------------------------------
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
    var curveOffset = (ov.curveOffset || cfg.curveOffset || base.curveOffset)
      ? cloneVec3(ov.curveOffset || cfg.curveOffset || base.curveOffset, [0, 0, 0])
      : null;

    var fov = ov.fov !== undefined ? ov.fov : (cfg.fov !== undefined ? cfg.fov : base.fov);
    var endFov = ov.endFov !== undefined ? ov.endFov : (cfg.endFov !== undefined ? cfg.endFov : fov);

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
      curveOffset: curveOffset,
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
      focusZone: ov.focusZone || cfg.focusZone || base.autoTrackZone || null,
      refZoneY: ov.refZoneY !== undefined ? ov.refZoneY : (cfg.refZoneY !== undefined ? cfg.refZoneY : (base.refZoneY || null)),
      trackActorLift: ov.trackActorLift !== undefined ? !!ov.trackActorLift : (cfg.trackActorLift !== undefined ? !!cfg.trackActorLift : !!base.trackActorLift),
      seed: ov.seed !== undefined ? ov.seed : (cfg.seed !== undefined ? cfg.seed : this.options.seed)
    };
  };

  // --- Mode & Preset Controls -----------------------------------------------
  CameraRig.prototype.setMode = function (mode) {
    this.mode = mode === 'lab' ? 'lab' : 'cinema';
    STUDIO.events.emit('camera:modeChanged', this.mode);
    this._requestRedraw();
    return this.mode;
  };

  CameraRig.prototype.setLabFreeOrbit = function (enabled) {
    this.labFreeOrbit = !!enabled;
    if (!this.labFreeOrbit) {
      this.lab.yaw = M.clamp(this.lab.yaw, -0.96, 0.96);
    }
    this._requestRedraw();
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

  // --- Lab Mode Zoom / Pan / Live Rig-Joint Focus Controls ------------------
  CameraRig.prototype.setZoomPercent = function (pct) {
    var z = M.clamp(Number(pct) || 100, this.options.minZoomPercent, this.options.maxZoomPercent);
    this.lab.zoomPercent = z;
    this.lab.distance = LAB_BASE_DISTANCE * (100 / z);
    STUDIO.events.emit('camera:labChanged', this.lab);
    this._requestRedraw();
    return z;
  };

  CameraRig.prototype._getPrimaryActor = function (engine) {
    var eng = engine || this.engine;
    if (!eng || !eng.actors || eng.actors.size === 0) return null;
    return eng.actors.values().next().value;
  };

  CameraRig.prototype.focusLabZone = function (zoneKey) {
    var zKey = LAB_FOCUS_ZONES[zoneKey] ? zoneKey : 'full';
    var z = LAB_FOCUS_ZONES[zKey];
    this.mode = 'lab';
    this.lab.activeZone = zKey;

    var primaryActor = this._getPrimaryActor(this.engine);
    var worldPos = resolveActorZoneWorldPos(primaryActor, zKey);

    this.lab.targetX = worldPos.x;
    this.lab.targetY = worldPos.y;
    this.lab.targetZ = worldPos.z;
    this.lab.pitch = 0.04;
    this.setZoomPercent(z.zoomPercent);
    return z;
  };

  CameraRig.prototype.resetLabView = function () {
    this.lab.yaw = 0;
    this.lab.pitch = 0.05;
    this.lab.activeZone = 'full';
    var primaryActor = this._getPrimaryActor(this.engine);
    var worldPos = resolveActorZoneWorldPos(primaryActor, 'full');
    this.lab.targetX = worldPos.x;
    this.lab.targetY = worldPos.y;
    this.lab.targetZ = worldPos.z;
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

    // 3D Curved Bezier Jib Path
    var pVec = evalBezierVec3(usePos, useEndPos, shot.curveOffset, u);
    var px = pVec[0], py = pVec[1], pz = pVec[2];

    var tx = M.lerp(useTarget[0], useEndTarget[0], u);
    var ty = M.lerp(useTarget[1], useEndTarget[1], u);
    var tz = M.lerp(useTarget[2], useEndTarget[2], u);

    var fov = M.lerp(useFov, useEndFov, u);

    // Optional deterministic orbit arc around target
    if (shot.orbitArcDeg && Math.abs(shot.orbitArcDeg) > 0.001) {
      var arcRad = M.degToRad(shot.orbitArcDeg) * u;
      var rx = px - tx;
      var rz = pz - tz;
      var cosA = Math.cos(arcRad);
      var sinA = Math.sin(arcRad);
      px = tx + (rx * cosA + rz * sinA);
      pz = tz + (-rx * sinA + rz * cosA);
    }

    // --- A. Multi-Actor Two-Shot Auto-Framing -------------------------------
    var twoShotSpreadFactor = 1.0;
    if (engine && (Array.isArray(shot.focusActors) || (shot.autoTwoShot && engine.actors && engine.actors.size >= 2))) {
      var list = [];
      if (Array.isArray(shot.focusActors)) {
        for (var k = 0; k < shot.focusActors.length; k++) {
          var a = engine.getActor(shot.focusActors[k]);
          if (a && a.group && a.state && a.state.visible) list.push(a);
        }
      } else {
        engine.actors.forEach(function (a) {
          if (a && a.group && a.state && a.state.visible) list.push(a);
        });
      }

      if (list.length >= 2) {
        var minX = Infinity, maxX = -Infinity, sumZ = 0, sumHeadY = 0;
        for (var m = 0; m < list.length; m++) {
          var ax = list[m].group.position.x;
          if (ax < minX) minX = ax;
          if (ax > maxX) maxX = ax;
          sumZ += list[m].group.position.z;
          sumHeadY += resolveActorZoneWorldPos(list[m], 'chest').y;
        }
        var midX = (minX + maxX) * 0.5;
        var midZ = sumZ / list.length;
        var avgChestY = sumHeadY / list.length;
        var spanX = maxX - minX;

        px += midX;
        tx += midX;
        pz += midZ;
        tz += midZ;

        var yDelta2 = avgChestY - 1.95;
        ty += yDelta2;
        py += yDelta2 * 0.85;

        var safeSpan = isVertical ? 1.75 : 3.25;
        if (spanX > safeSpan) {
          twoShotSpreadFactor = M.clamp(spanX / safeSpan, 1.0, 2.2);
        }
      }
    }
    // --- B. Single Actor Focus + Live Rig-Joint & 3D airLiftY Tracking ------
    else if (engine) {
      var targetActor = shot.focusActorId
        ? engine.getActor(shot.focusActorId)
        : (engine.actors && engine.actors.size === 1 ? this._getPrimaryActor(engine) : null);

      if (targetActor && targetActor.group) {
        var ax1 = targetActor.group.position.x;
        var az1 = targetActor.group.position.z;
        if (shot.focusActorId) {
          tx += ax1;
          tz += az1;
          px += ax1;
          pz += az1;
        }

        // If shot locks onto a specific anatomical zone ('head', 'eyes', 'chest'),
        // adapt camera & target Y dynamically to the character's actual pose height!
        if (shot.focusZone) {
          var zPos = resolveActorZoneWorldPos(targetActor, shot.focusZone);
          var refY = shot.refZoneY || (LAB_FOCUS_ZONES[shot.focusZone] ? LAB_FOCUS_ZONES[shot.focusZone].targetY : 1.95);
          var zoneShiftY = zPos.y - refY;
          ty += zoneShiftY;
          py += zoneShiftY;
          if (!shot.focusActorId) {
            tx += zPos.x * 0.65;
            px += zPos.x * 0.45;
          }
        } else if (shot.trackActorLift && typeof targetActor.getAirLiftY === 'function') {
          var lift = targetActor.getAirLiftY();
          if (Math.abs(lift) > 0.001) {
            ty += lift * 0.88;
            py += lift * 0.76;
          }
        }
      }
    }

    // Apply Two-Shot horizontal spread pullback if needed
    if (twoShotSpreadFactor > 1.001) {
      px = tx + (px - tx) * twoShotSpreadFactor;
      py = ty + (py - ty) * (1 + (twoShotSpreadFactor - 1) * 0.35);
      pz = tz + (pz - tz) * twoShotSpreadFactor;
    }

    // Smart Auto 9:16 Shorts Pullback Framing (if no manual verticalOverride pos provided)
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

    // Subtle deterministic documentary breathing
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
        preset: 'lab_interactive'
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
  // 4. TABLET MULTI-TOUCH & MOUSE QC CONTROLS (ORBIT / PAN / 400% PINCH ZOOM)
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
          self.lab.pitch = M.clamp(self.lab.pitch + dy * 0.0052, -0.22, 1.18);
          if (!self.labFreeOrbit) {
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
    var scale = (this.lab.distance / LAB_BASE_DISTANCE) * 0.0055;
    var cosY = Math.cos(this.lab.yaw);
    var sinY = Math.sin(this.lab.yaw);
    this.lab.targetX = M.clamp(this.lab.targetX - dx * scale * cosY, -4.5, 4.5);
    this.lab.targetZ = M.clamp(this.lab.targetZ + dx * scale * sinY, -4.5, 4.5);
    this.lab.targetY = M.clamp(this.lab.targetY + dy * scale, 0.12, 5.8);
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
  // 5. REGISTER MODULE ON `window.UNTOLD_STUDIO`
  // ==========================================================================
  var CameraRigAPI = {
    CameraRig: CameraRig,
    CAMERA_PRESETS: CAMERA_PRESETS,
    LAB_FOCUS_ZONES: LAB_FOCUS_ZONES,
    resolveActorZoneWorldPos: resolveActorZoneWorldPos,
    createCameraRig: function (engine, options) {
      return new CameraRig(engine, options);
    }
  };

  STUDIO.CameraRig = CameraRig;
  STUDIO.CAMERA_PRESETS = CAMERA_PRESETS;
  STUDIO.registerModule('camera_rig', CameraRigAPI, { version: '6.4.0', phase: 1 });
})(window);