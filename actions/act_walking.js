/**
 * ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO (v6.3 Sync)
 * PHASE 2 — ACTION #2: actions/act_walking.js (v2.0 — Tall Natural Human Gait)
 * ----------------------------------------------------------------------------
 * Hand-Crafted 4-View Walking Action Pack (`hero`, `front`, `side`, `back`):
 *  2 Real-Life Biomechanical Variants:
 *   1. `walk_calm`       — Graceful serene stroll (Anjana, Swarglok, Megh-Shikhar)
 *   2. `walk_purposeful` — Weighted determined stride (Jambavan, Kesari, Hanuman)
 *
 * v2.0 Refinements (Synced with rig_skeleton.js v6.3 tucked hip sockets):
 *  - Eliminates bent-knee crouch: Pelvis stays TALL (`2px..7px` gentle bob)
 *    peaking at exact stride contact -> 98.3%–99.2% tall straight stance legs!
 *  - Natural ground-skimming swing arc (~20–26px clearance, ZERO high-marching!)
 *  - Dignified relaxed pendulum FK arms with soft inertial forearm lag!
 *  - Front & Back foot tracks aligned cleanly to v6.3 tucked hips (`±0.31*hipW`)
 *    with authentic Z-depth perspective foot & arm foreshortening (`bendDir: 0`)!
 * ============================================================================
 */
(function (global) {
  'use strict';

  var STUDIO = global.UNTOLD_STUDIO;
  if (!STUDIO || !STUDIO.ActionManager || !STUDIO.RigSkeleton) {
    throw new Error('UNTOLD_STUDIO: core modules must be loaded before actions/act_walking.js');
  }
  var M = STUDIO.MathKit;

  // ==========================================================================
  // SHARED REAL-LIFE WALKING BIOMECHANICS ENGINE (100% SMOOTH & TALL!)
  // ==========================================================================

  /**
   * Computes exact tall noble pelvis bob (`highY` at Passing, `lowY` at Contact)
   * so stance leg stays ~98.5%–99.2% tall & straight (ZERO crouch, ZERO snap!).
   */
  function computeTallStrideBob(profile, maxFootDxFromHip, minLowY) {
    var L = profile.thighLen + profile.shinLen;
    var safeReach = L * 0.992;
    var dx = Math.min(Math.abs(maxFootDxFromHip || 0), safeReach * 0.42);
    var dyAtContact = Math.sqrt(Math.max(1, safeReach * safeReach - dx * dx));
    var standingDy = L * 0.992;
    var neededLow = (standingDy - dyAtContact) + 1.0;
    var lowY = Math.max(minLowY || 6.4, neededLow);
    var highY = 1.8;
    return { highY: highY, lowY: lowY };
  }

  /**
   * Evaluates one leg's continuous 2D stride foot target (`hero` & `side` views).
   *   phase = 0      -> Heel-strike forward (+strideAmp)
   *   phase = PI/2   -> Mid-stance directly under hip (tall straight support!)
   *   phase = PI     -> Toe-off push behind (-strideAmp)
   *   phase = 3PI/2  -> Smooth low ground-skimming swing forward!
   */
  function sampleSideFoot(phase, centerOffsetX, strideAmp, liftH, profile) {
    var cosP = Math.cos(phase);
    var sinP = Math.sin(phase);

    // Linear-like stance travel backward -> brisk smooth swing forward
    var footX = centerOffsetX + strideAmp * (cosP + 0.08 * Math.sin(2 * phase));

    // Smooth C1-continuous low ground-skimming swing lift (peaks just after toe-off passing)
    var swingRaw = Math.max(0, -sinP);
    // Slightly fuller lift right behind-to-under hip so trailing shin folds gracefully
    var swingShape = Math.pow(swingRaw, 1.45) * (1.0 + 0.14 * Math.max(0, -cosP));
    var lift = swingShape * liftH;
    var footY = -profile.ankleH - lift;

    var grounded = swingRaw < 0.06;
    // Authentic smooth ankle roll: subtle heel-strike -> flat stance -> graceful push-off heel lift
    var heelStrike = Math.pow(Math.max(0, cosP), 2.0) * (1 - Math.max(0, sinP));
    var pushOff = Math.pow(Math.max(0, Math.sin(phase - 0.92)), 1.8);
    var footAngle = -0.14 * heelStrike + 0.22 * pushOff + 0.09 * swingRaw;

    return {
      mode: 'ik',
      targetX: footX,
      targetY: footY,
      bendDir: 1,
      thighScale: 1.0,
      shinScale: 1.0,
      footAngle: footAngle,
      heelLift: M.clamp(pushOff * 0.85, 0, 1),
      grounded: grounded
    };
  }

  /**
   * Evaluates one dignified pendulum FK arm for `hero` & `side` views.
   * Natural shoulder swing + soft inertial forearm follow-through (ZERO stiff march!).
   */
  function samplePendulumArm(armPhase, baseUpper, amp, flexBase, flexAmp, gesture) {
    var swing = Math.cos(armPhase);            // +1 forward, -1 backward
    var swingLag = Math.cos(armPhase - 0.58);  // natural relaxed forearm follow-through
    var upper = baseUpper + swing * amp;
    // Elbow stays gently relaxed on backswing (~7 deg) and curves softly forward (~18-24 deg)
    var elbowFlex = flexBase + (0.5 + 0.5 * swingLag) * flexAmp;
    var lower = upper + elbowFlex;
    return {
      mode: 'fk',
      upperAngle: upper,
      lowerAngle: lower,
      upperScale: 1.0,
      lowerScale: 1.0,
      handGesture: gesture || 'relaxed',
      handAngleOffset: 0.04 * swingLag
    };
  }

  /**
   * Evaluates one perspective-foreshortened in-line leg for `front` or `back` views.
   * Aligned directly under v6.3 tucked hip sockets (`bendDir: 0` -> ZERO crab knees!).
   * Uses true Z-depth Y-perspective (closer foot sits slightly lower & larger,
   * farther trailing foot rises softly & shrinks) instead of stiff marching!
   */
  function sampleDepthLeg(phase, trackX, liftH, isBackView, profile) {
    var cosP = Math.cos(phase);                // +1 forward step, -1 backward trailing step
    var sinP = Math.sin(phase);                // -1 swinging forward, +1 grounded mid-stance
    var swingRaw = Math.max(0, -sinP);
    var swingLift = Math.pow(swingRaw, 1.55);

    // +1 = closer to camera, -1 = farther away from camera
    var towardCam = isBackView ? -cosP : cosP;

    // Perspective ground-plane depth: closer foot lands slightly lower (+Y), farther foot slightly higher (-Y)
    var depthPerspectiveY = towardCam * 5.5;
    // Subtle natural swing clearance (NOT high-knee marching!)
    var footLift = swingLift * liftH;

    // In back view, trailing push-off toward camera shows natural rising heel
    if (isBackView) {
      var backHeel = Math.pow(Math.max(0, Math.sin(phase - 0.85)), 2.2);
      footLift = Math.max(footLift, backHeel * liftH * 0.72);
    }

    var targetY = -profile.ankleH - footLift + depthPerspectiveY * (1 - swingLift * 0.8);

    // Subtle inward tracking during swing (real humans bring swinging foot slightly near centerline)
    var centerPull = (trackX >= 0 ? -1 : 1) * swingLift * 3.5;

    // Authentic Z-foreshortening on thigh & shin
    var thighScale = 1.0 - swingLift * 0.14 - Math.max(0, towardCam) * 0.05;
    var shinScale = isBackView
      ? (1.0 - swingLift * 0.22 - Math.max(0, towardCam) * 0.05)
      : (1.0 - swingLift * 0.12 - Math.max(0, -towardCam) * 0.07);
    var footScale = M.clamp(1.0 + towardCam * 0.09 + (isBackView ? swingLift * 0.06 : 0), 0.88, 1.13);

    return {
      mode: 'ik',
      targetX: trackX + centerPull,
      targetY: targetY,
      bendDir: 0, // NON-NEGOTIABLE: Straight in-line legs (0.00% crab/frog knees!)
      midOffsetX: 0,
      midOffsetY: -swingLift * (profile.thighLen * 0.055),
      thighScale: M.clamp(thighScale, 0.78, 1.04),
      shinScale: M.clamp(shinScale, 0.74, 1.04),
      footScale: footScale,
      footAngle: 0,
      grounded: footLift < 2.5
    };
  }

  /**
   * Evaluates one clearly readable foreshortened swinging FK arm for `front` or `back` views.
   * Forward swing: forearm visibly foreshortens & rises gently with natural inward grace + larger hand.
   * Backward swing: arm lengthens slightly lower behind outer hip with smaller hand.
   */
  function sampleDepthArm(armPhase, outSign, ampFactor, isBackView, gesture) {
    // outSign: +1 = viewer's right (+X), -1 = viewer's left (-X)
    var swing = Math.cos(armPhase);            // +1 forward, -1 backward
    var swingLag = Math.cos(armPhase - 0.50);
    var towardCam = isBackView ? -swing : swing; // +1 swinging toward viewer, -1 swinging away

    var fwdAmt = Math.max(0, swing);           // 0..1 when swinging forward
    var backAmt = Math.max(0, -swing);         // 0..1 when swinging backward
    var fwdLag = Math.max(0, swingLag);

    // Natural clear-of-hip posture that subtly draws inward on forward swing and clears outward on backswing
    var upperOut = outSign * (0.175 + backAmt * 0.045 * ampFactor - fwdAmt * 0.045 * ampFactor);
    var lowerOut = outSign * (0.105 + backAmt * 0.035 * ampFactor - fwdLag * 0.075 * ampFactor);

    // Visible vertical foreshortening as arm swings forward/back in Z-depth!
    var upperScale = M.clamp(0.95 - fwdAmt * 0.14 * ampFactor - backAmt * 0.07 * ampFactor, 0.74, 1.0);
    var lowerScale = M.clamp(0.93 - fwdLag * 0.25 * ampFactor - backAmt * 0.10 * ampFactor, 0.60, 1.0);
    var handScale = M.clamp(1.0 + towardCam * 0.13 * ampFactor, 0.85, 1.16);

    return {
      mode: 'fk',
      upperAngle: upperOut,
      lowerAngle: lowerOut,
      upperScale: upperScale,
      lowerScale: lowerScale,
      handScale: handScale,
      handGesture: gesture || 'relaxed'
    };
  }

  // ==========================================================================
  // BUILDER FOR BOTH NATURAL WALKING VARIANTS (`walk_calm`, `walk_purposeful`)
  // ==========================================================================
  function createWalkVariant(cfg) {
    return {
      label: cfg.label,
      views: {
        // --------------------------------------------------------------------
        // VIEW 1: HERO 3/4 DIAGONAL WALK (TALL, REGAL, ZERO CROUCH!)
        // --------------------------------------------------------------------
        hero: function (t, ctx) {
          var p = ctx.profile;
          var L = p.thighLen + p.shinLen;
          var k = M.clamp(ctx.intensity !== undefined ? ctx.intensity : 1.0, 0.35, 1.35);
          var phase = t * cfg.omega;
          var phaseR = phase + Math.PI;

          var strideAmp = L * cfg.heroStrideFrac * k;
          var liftH = L * cfg.liftFrac * k;

          // Match v6.3 tucked hip socket centers (`+0.24*hipW` & `-0.26*hipW` * 0.88)
          var trackCenterL = p.hipW * 0.10;
          var trackCenterR = -p.hipW * 0.10;
          var maxFootDx = strideAmp + p.hipW * 0.14;
          var bob = computeTallStrideBob(p, maxFootDx, cfg.minLowY);

          // CRITICAL: Peak `lowY` at EXACT Contact (`cos(2*phase) = +1`),
          // peak `highY` at EXACT Passing (`cos(2*phase) = -1`) -> TALL STRAIGHT STANCE!
          var contactWave = 0.5 + 0.5 * Math.cos(2 * phase);
          var rootY = M.lerp(bob.highY, bob.lowY, contactWave);
          var breath = Math.sin(t * 1.75) * 0.5 + 0.5;

          return {
            view: 'hero',
            rootX: Math.sin(phase) * 2.5 * k,
            rootY: rootY,
            airLiftY: 0,
            pelvisAngle: cfg.lean * 0.40 + Math.cos(phase) * 0.016 * k,
            spineAngle: cfg.lean + Math.cos(phase - 0.30) * 0.014 * k,
            chestAngle: -0.016 + Math.cos(2 * phase - 0.45) * 0.012 * k,
            neckAngle: -cfg.lean * 0.55,
            // Smooth horizon-stabilized head gaze
            headAngle: -cfg.lean * 0.35 - Math.cos(2 * phase - 0.75) * 0.012 * k,
            breath: breath,

            armLFront: false,
            armRFront: true,
            legLFront: false,
            legRFront: true,
            tailMode: cfg.tailMode,
            propMode: 'hidden',

            // Natural counter-phase pendulum FK arms
            armL: samplePendulumArm(phaseR, 0.06, cfg.armAmp * k, 0.13, cfg.elbowFlex * k, cfg.armLGesture),
            armR: samplePendulumArm(phase, -0.03, cfg.armAmp * k, 0.12, cfg.elbowFlex * k, cfg.armRGesture),

            // Ground-locked IK stride legs (tall straight stance + low skimming swing!)
            legL: sampleSideFoot(phase, trackCenterL, strideAmp, liftH, p),
            legR: sampleSideFoot(phaseR, trackCenterR, strideAmp, liftH, p)
          };
        },

        // --------------------------------------------------------------------
        // VIEW 2: SIDE 90° CLASSIC PROFILE WALK (TALL & FLUID!)
        // --------------------------------------------------------------------
        side: function (t, ctx) {
          var p = ctx.profile;
          var L = p.thighLen + p.shinLen;
          var k = M.clamp(ctx.intensity !== undefined ? ctx.intensity : 1.0, 0.35, 1.35);
          var phase = t * cfg.omega;
          var phaseR = phase + Math.PI;

          var strideAmp = L * cfg.sideStrideFrac * k;
          var liftH = L * (cfg.liftFrac * 1.05) * k;
          var bob = computeTallStrideBob(p, strideAmp + 8, cfg.minLowY + 0.5);

          var contactWave = 0.5 + 0.5 * Math.cos(2 * phase);
          var rootY = M.lerp(bob.highY, bob.lowY, contactWave);
          var breath = Math.sin(t * 1.75) * 0.5 + 0.5;

          return {
            view: 'side',
            rootX: Math.sin(phase) * 2.2 * k,
            rootY: rootY,
            airLiftY: 0,
            pelvisAngle: cfg.lean * 0.45 + Math.cos(phase) * 0.018 * k,
            spineAngle: cfg.lean * 1.10 + Math.cos(phase - 0.30) * 0.015 * k,
            chestAngle: -0.018 + Math.cos(2 * phase - 0.45) * 0.012 * k,
            neckAngle: -cfg.lean * 0.60,
            headAngle: -cfg.lean * 0.40 - Math.cos(2 * phase - 0.75) * 0.014 * k,
            breath: breath,

            armLFront: false,
            armRFront: true,
            legLFront: false,
            legRFront: true,
            tailMode: cfg.tailMode,
            propMode: 'hidden',

            armL: samplePendulumArm(phaseR, 0.04, cfg.armAmp * 1.06 * k, 0.13, cfg.elbowFlex * k, cfg.armLGesture),
            armR: samplePendulumArm(phase, -0.01, cfg.armAmp * 1.06 * k, 0.12, cfg.elbowFlex * k, cfg.armRGesture),

            legL: sampleSideFoot(phase, 3, strideAmp, liftH, p),
            legR: sampleSideFoot(phaseR, -3, strideAmp, liftH, p)
          };
        },

        // --------------------------------------------------------------------
        // VIEW 3: FRONT VIEW (WALKING TOWARD CAMERA — ALIGNED TO v6.3 HIPS!)
        // --------------------------------------------------------------------
        front: function (t, ctx) {
          var p = ctx.profile;
          var L = p.thighLen + p.shinLen;
          var k = M.clamp(ctx.intensity !== undefined ? ctx.intensity : 1.0, 0.35, 1.35);
          var phase = t * cfg.omega;
          var phaseR = phase + Math.PI;

          // Subtle dignified weight-shift onto whichever foot is planted
          var weightShiftX = Math.sin(phase) * (p.hipW * cfg.lateralShiftFrac) * k;
          var contactWave = 0.5 + 0.5 * Math.cos(2 * phase);
          var rootY = M.lerp(2.0, 6.2 * k, contactWave);
          var liftH = L * (cfg.liftFrac * 0.78) * k;
          var breath = Math.sin(t * 1.75) * 0.5 + 0.5;

          // Exact vertical alignment directly beneath v6.3 tucked hip sockets (`0.28 * hipW * 1.02`)!
          var trackLX = p.hipW * 0.31;   // viewer's right (+X)
          var trackRX = -p.hipW * 0.31;  // viewer's left (-X)

          return {
            view: 'front',
            rootX: weightShiftX,
            rootY: rootY,
            airLiftY: 0,
            pelvisAngle: -Math.sin(phase) * 0.024 * k,
            spineAngle: Math.sin(phase - 0.25) * 0.018 * k,
            chestAngle: Math.sin(phase - 0.45) * 0.014 * k,
            neckAngle: -Math.sin(phase - 0.35) * 0.012 * k,
            headAngle: -Math.sin(phase - 0.60) * 0.010 * k,
            headOffsetY: (contactWave - 0.5) * 2.2 * k,
            breath: breath,

            armLFront: false,
            armRFront: false,
            legLFront: false,
            legRFront: false,
            tailMode: cfg.tailMode,
            propMode: 'hidden',

            armL: sampleDepthArm(phaseR, 1, cfg.depthArmAmp * k, false, cfg.armLGesture),
            armR: sampleDepthArm(phase, -1, cfg.depthArmAmp * k, false, cfg.armRGesture),

            legL: sampleDepthLeg(phase, trackLX, liftH, false, p),
            legR: sampleDepthLeg(phaseR, trackRX, liftH, false, p)
          };
        },

        // --------------------------------------------------------------------
        // VIEW 4: BACK VIEW (WALKING AWAY FROM CAMERA — ALIGNED TO v6.3 HIPS!)
        // --------------------------------------------------------------------
        back: function (t, ctx) {
          var p = ctx.profile;
          var L = p.thighLen + p.shinLen;
          var k = M.clamp(ctx.intensity !== undefined ? ctx.intensity : 1.0, 0.35, 1.35);
          var phase = t * cfg.omega;
          var phaseR = phase + Math.PI;

          // Back view: legL is viewer's LEFT (-X), legR is viewer's RIGHT (+X)
          var weightShiftX = -Math.sin(phase) * (p.hipW * cfg.lateralShiftFrac) * k;
          var contactWave = 0.5 + 0.5 * Math.cos(2 * phase);
          var rootY = M.lerp(2.0, 6.2 * k, contactWave);
          var liftH = L * (cfg.liftFrac * 0.82) * k;
          var breath = Math.sin(t * 1.75) * 0.5 + 0.5;

          var trackLX = -p.hipW * 0.31;  // viewer's left (-X)
          var trackRX = p.hipW * 0.31;   // viewer's right (+X)

          return {
            view: 'back',
            rootX: weightShiftX,
            rootY: rootY,
            airLiftY: 0,
            pelvisAngle: Math.sin(phase) * 0.024 * k,
            spineAngle: -Math.sin(phase - 0.25) * 0.018 * k,
            chestAngle: -Math.sin(phase - 0.45) * 0.014 * k,
            neckAngle: Math.sin(phase - 0.35) * 0.012 * k,
            headAngle: Math.sin(phase - 0.60) * 0.010 * k,
            headOffsetY: (contactWave - 0.5) * 2.2 * k,
            breath: breath,

            armLFront: false,
            armRFront: false,
            legLFront: false,
            legRFront: false,
            hairOverBack: true,
            tailOverBack: true,
            tailMode: cfg.tailMode,
            propMode: 'hidden',

            // Back view: armL is viewer's LEFT (-1), armR is viewer's RIGHT (+1)
            armL: sampleDepthArm(phaseR, -1, cfg.depthArmAmp * k, true, cfg.armLGesture),
            armR: sampleDepthArm(phase, 1, cfg.depthArmAmp * k, true, cfg.armRGesture),

            legL: sampleDepthLeg(phase, trackLX, liftH, true, p),
            legR: sampleDepthLeg(phaseR, trackRX, liftH, true, p)
          };
        }
      }
    };
  }

  // ==========================================================================
  // 2 DISTINCT NATURAL WALKING VARIANTS
  // ==========================================================================
  var WALK_CALM = createWalkVariant({
    label: 'Calm Graceful Walk',
    omega: 4.35,              // ~1.44s per full 2-step cycle (serene dignified gait)
    heroStrideFrac: 0.175,    // Tall natural stride (~58px on Mahabali)
    sideStrideFrac: 0.200,
    liftFrac: 0.062,          // Realistic low ground-skimming foot clearance (~21px!)
    minLowY: 6.4,
    lateralShiftFrac: 0.055,
    lean: 0.026,
    armAmp: 0.21,
    elbowFlex: 0.20,
    depthArmAmp: 0.95,
    armLGesture: 'relaxed',
    armRGesture: 'relaxed',
    tailMode: 'calm_curve'
  });

  var WALK_PURPOSEFUL = createWalkVariant({
    label: 'Purposeful Elder / Warrior Stride',
    omega: 5.15,              // ~1.22s per full 2-step cycle (weighted confident stride)
    heroStrideFrac: 0.210,    // Confident stride (~70px on Mahabali)
    sideStrideFrac: 0.235,
    liftFrac: 0.076,          // Natural brisk clearance (~25px!)
    minLowY: 8.6,
    lateralShiftFrac: 0.068,
    lean: 0.044,
    armAmp: 0.29,
    elbowFlex: 0.26,
    depthArmAmp: 1.15,
    armLGesture: 'fist',
    armRGesture: 'relaxed',
    tailMode: 'heroic_up'
  });

  // ==========================================================================
  // REGISTER ATOMIC ACTION PACK ON `window.UNTOLD_STUDIO`
  // ==========================================================================
  STUDIO.ActionManager.register('walking', {
    label: 'Walking',
    category: 'locomotion',
    defaultVariant: 'walk_calm',
    aliases: ['walk', 'stride', 'stroll'],
    variants: {
      walk_calm: WALK_CALM,
      walk_purposeful: WALK_PURPOSEFUL
    }
  });
})(window);