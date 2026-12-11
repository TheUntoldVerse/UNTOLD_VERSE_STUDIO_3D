/**
 * ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO (v6.4 / v6.6 Sync)
 * PHASE 2 — ACTION #2: actions/act_walking.js (v3.0 — True Human Gait & Sync)
 * ----------------------------------------------------------------------------
 * Hand-Crafted 4-View Walking Action Pack (`hero`, `front`, `side`, `back`):
 *  2 Real-Life Biomechanical Variants:
 *   1. `walk_calm`       — Graceful serene stroll (Anjana, Swarglok, Megh-Shikhar)
 *   2. `walk_purposeful` — Weighted determined stride (Jambavan, Kesari, Hanuman)
 *
 * v3.0 Video-QC Surgical Enhancements:
 *  1. 100% Contralateral Hand-to-Foot Synchronization: Left Leg (`legL`) and
 *     Right Arm (`armR`) hit forward peak & reverse at the EXACT same instant!
 *  2. True Knee-Leading Swing Fold (`Hero` & `Side`): Ankle trails behind knee
 *     during swing (`-0.26 * strideAmp`), creating a real ~36° knee bend that
 *     visibly moves the Dhoti thigh-drape and unfolds into a crisp Heel-Strike!
 *  3. Quadrature Elbow Flex (`cos` shoulder + `-sin` forearm): Eliminates stiff
 *     wire elbows AND prevents `sacred_art v6.6` `hideSideTwinArmL` from ever
 *     blinking/popping `armL` mid-swing in `Side 90°` view!
 *  4. True 2.5D Dhoti-Knee Foreshortening & Contrapposto in `Front` & `Back`:
 *     Dhoti knee-hem rises/falls with each advancing thigh in sync with
 *     contralateral arm depth-swing and hip-shoulder counter-balance!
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
  // SHARED REAL-LIFE WALKING BIOMECHANICS ENGINE
  // ==========================================================================

  /**
   * Computes tall noble pelvis vertical bob (`highY` at Passing, `lowY` at Contact)
   * so stance leg stays ~98.6%–99.3% tall & straight (ZERO crouch!).
   */
  function computeTallStrideBob(profile, maxFootDxFromHip, minLowY) {
    var L = profile.thighLen + profile.shinLen;
    var safeReach = L * 0.992;
    var dx = Math.min(Math.abs(maxFootDxFromHip || 0), safeReach * 0.42);
    var dyAtContact = Math.sqrt(Math.max(1, safeReach * safeReach - dx * dx));
    var standingDy = L * 0.992;
    var neededLow = (standingDy - dyAtContact) + 1.0;
    var lowY = Math.max(minLowY || 6.8, neededLow);
    return { highY: 1.8, lowY: lowY };
  }

  /**
   * Evaluates one leg's true Knee-Leading 2D stride (`hero` & `side` views).
   *   phase = 0      -> Heel-strike forward (+strideAmp), knee unfolds straight!
   *   phase = PI/2   -> Mid-stance directly under hip (tall straight support!)
   *   phase = PI     -> Toe-off push behind (-strideAmp)
   *   phase = 3PI/2  -> Knee leads forward while ankle trails & lifts (~36° fold)!
   */
  function sampleSideFoot(phase, centerOffsetX, strideAmp, liftH, profile) {
    var cosP = Math.cos(phase);
    var sinP = Math.sin(phase);

    // Swing phase occurs when sinP < 0 (phase = PI -> 2PI, foot moving back-to-front)
    var swingRaw = Math.max(0, -sinP);

    // ANKLE PHASE-LAG BEHIND KNEE:
    // During swing forward, the knee drives ahead while the ankle trails `-0.26 * strideAmp`
    // at mid-swing and then whips forward into a full straight-leg heel-strike at phase = 2PI!
    var ankleTrail = -swingRaw * (1 - 0.25 * cosP) * strideAmp * 0.26;
    var footX = centerOffsetX + strideAmp * cosP + ankleTrail;

    // Lift peaks right between toe-off and passing (phase ~ 1.38*PI) for authentic knee fold!
    var earlySwingBias = 1.0 + 0.32 * Math.max(0, -cosP);
    var liftShape = Math.pow(swingRaw, 1.35) * earlySwingBias;
    var lift = liftShape * liftH;
    var footY = -profile.ankleH - lift;

    var grounded = swingRaw < 0.05;

    // 3-Stage Natural Ankle Roll:
    //  1. Heel-Strike (phase ~ 0): toes tilted UP (`-0.20 rad`)
    //  2. Toe-Off Push (phase ~ 0.85*PI..1.15*PI): heel lifted (`+0.26 rad`)
    //  3. Swing Pass (phase ~ 1.4*PI): foot dorsiflexed after trailing toe-drag (`+0.14 rad`)
    var heelStrike = Math.pow(Math.max(0, cosP), 2.2) * (1 - Math.max(0, sinP));
    var pushOff = Math.pow(Math.max(0, Math.sin(phase - 0.88)), 1.8);
    var footAngle = -0.20 * heelStrike + 0.24 * pushOff + 0.12 * swingRaw;

    return {
      mode: 'ik',
      targetX: footX,
      targetY: footY,
      bendDir: 1,
      thighScale: 1.0,
      shinScale: 1.0,
      footAngle: footAngle,
      heelLift: M.clamp(pushOff * 0.90, 0, 1),
      grounded: grounded
    };
  }

  /**
   * Evaluates one Contralateral Pendulum FK Arm (`hero` & `side` views).
   * - `cos(armPhase)` drives shoulder swing in 100% EXACT phase with opposite foot (`cos(legPhase)`)!
   * - Quadrature elbow flex (`-sin(armPhase)` + forward peak) bends the forearm naturally as it
   *   swings forward and straightens it as it swings back — ZERO fixed-wire look AND guarantees
   *   `|uL - uR|` and `|lL - lR|` are NEVER zero simultaneously (0% `Side` view arm blinking!).
   */
  function samplePendulumArm(armPhase, baseUpper, amp, flexBase, flexAmp, gesture) {
    var swing = Math.cos(armPhase);            // +1 at exact forward heel-strike, -1 at exact back toe-off!
    var forwardVel = -Math.sin(armPhase);      // +1 while swinging forward through midline, -1 while swinging back!

    var upper = baseUpper + swing * amp;

    // Quadrature human elbow physics:
    //  - Straightens on backswing (`swing = -1, forwardVel = -1` -> ~0.04 rad)
    //  - Bends gracefully as arm accelerates forward (`forwardVel = +1` -> +0.34 rad)
    //  - Holds natural poise at forward peak (`swing = +1`)
    var dynamicFlex = flexBase +
                      Math.max(0, swing) * (flexAmp * 0.52) +
                      (0.5 + 0.5 * forwardVel) * (flexAmp * 0.68);

    var lower = upper + dynamicFlex;

    return {
      mode: 'fk',
      upperAngle: upper,
      lowerAngle: lower,
      upperScale: 1.0,
      lowerScale: 1.0,
      handGesture: gesture || 'relaxed',
      handAngleOffset: 0.05 * swing
    };
  }

  /**
   * Evaluates one 2.5D Depth-Striding Leg for `front` or `back` views.
   * - Visibly foreshortens `thighScale` during knee-lift & forward step so the
   *   DHOTI KNEE-HEM rises and falls with each stride (eliminates piston-hopping!).
   * - Strictly `bendDir: 0` aligned under v6.4 tucked hips (0.00% crab knees!).
   */
  function sampleDepthLeg(phase, trackX, liftH, isBackView, profile) {
    var cosP = Math.cos(phase);                // +1 forward contact, -1 rear toe-off
    var sinP = Math.sin(phase);                // -1 swinging forward, +1 grounded mid-stance
    var swingRaw = Math.max(0, -sinP);
    var swingLift = Math.pow(swingRaw, 1.35);

    // +1 = moving/positioned closer to camera, -1 = moving/positioned farther from camera
    var towardCam = isBackView ? -cosP : cosP;

    // Advancing knee-drive envelope (peaks during forward swing into forward contact!)
    var kneeDrive = M.clamp(swingLift * 0.72 + Math.max(0, cosP) * 0.38, 0, 1);

    // Perspective ground-plane depth: closer foot lands lower (+4.5px), farther foot higher (-8.5px)
    var depthPerspectiveY = towardCam >= 0 ? (towardCam * 4.5) : (towardCam * 8.5);
    var footLift = swingLift * liftH;

    // In Back view, trailing push-off toward camera shows clear rising heel & sole!
    var backPushHeel = 0;
    if (isBackView) {
      backPushHeel = Math.pow(Math.max(0, Math.sin(phase - 0.85)), 1.9);
      footLift = Math.max(footLift, backPushHeel * liftH * 0.82);
    }

    var targetY = -profile.ankleH - footLift + depthPerspectiveY * (1 - swingLift * 0.75);

    // Perspective track convergence: farther foot converges ~3.5px toward centerline
    var perspectivePullX = (trackX >= 0 ? -1 : 1) * (Math.max(0, -towardCam) * 3.5 + swingLift * 2.5);

    // VISIBLE DHOTI KNEE-HEM FORESHORTENING:
    // Advancing/lifting thigh shortens (`thighScale ~ 0.79`) so dhoti knee hem lifts cleanly,
    // while supporting stance thigh extends full length (`1.00`)!
    var thighScale = 1.00 - kneeDrive * 0.21;
    var shinScale = isBackView
      ? (1.00 - swingLift * 0.20 - backPushHeel * 0.14)
      : (1.00 - swingLift * 0.12 - Math.max(0, -towardCam) * 0.08);

    var footScale = M.clamp(1.0 + towardCam * 0.11 + (isBackView ? backPushHeel * 0.06 : 0), 0.86, 1.14);

    return {
      mode: 'ik',
      targetX: trackX + perspectivePullX,
      targetY: targetY,
      bendDir: 0, // NON-NEGOTIABLE: Straight in-line legs (0.00% crab/frog knees!)
      midOffsetX: 0,
      midOffsetY: -kneeDrive * (profile.thighLen * 0.085),
      thighScale: M.clamp(thighScale, 0.76, 1.02),
      shinScale: M.clamp(shinScale, 0.72, 1.02),
      footScale: footScale,
      footAngle: 0,
      heelLift: isBackView ? backPushHeel : 0,
      grounded: footLift < 2.2
    };
  }

  /**
   * Evaluates one Contralateral Depth-Swinging Arm for `front` or `back` views.
   * Synchronized 1-to-1 with `sampleDepthLeg`:
   *  - Forward swing (`cos(armPhase) = +1`): forearm bends & foreshortens upward,
   *    hand curves slightly inward toward front hip-pocket (`handScale: 1.14` in Front, `0.86` in Back).
   *  - Backward swing (`cos(armPhase) = -1`): arm extends longer & slightly outward
   *    past hip silhouette (`handScale: 0.86` in Front, `1.13` in Back).
   */
  function sampleDepthArm(armPhase, outSign, ampFactor, isBackView, gesture) {
    // outSign: +1 = viewer's right (+X), -1 = viewer's left (-X)
    var swing = Math.cos(armPhase);            // +1 anatomical forward swing, -1 anatomical backward swing
    var forwardVel = -Math.sin(armPhase);
    var towardCam = isBackView ? -swing : swing;

    var fwdAmt = Math.max(0, swing);           // 0..1 when swinging forward in front of body
    var backAmt = Math.max(0, -swing);         // 0..1 when swinging backward behind body
    var bendWave = M.clamp(fwdAmt * 0.75 + Math.max(0, forwardVel) * 0.35, 0, 1);

    // Natural inward curve toward front hip pocket on forward swing, slight outward clearance on backswing
    var upperOut = outSign * (0.11 + backAmt * 0.055 * ampFactor - fwdAmt * 0.035 * ampFactor);
    var lowerOut = outSign * (0.06 + backAmt * 0.050 * ampFactor - bendWave * 0.095 * ampFactor);

    // Clear vertical foreshortening so hand visibly rises/falls in rhythm with the opposite foot!
    var upperScale = M.clamp(0.97 - bendWave * 0.14 * ampFactor - backAmt * 0.04 * ampFactor, 0.76, 1.0);
    var lowerScale = M.clamp(0.96 - bendWave * 0.28 * ampFactor - backAmt * 0.06 * ampFactor, 0.62, 1.0);
    var handScale = M.clamp(1.0 + towardCam * 0.14 * ampFactor, 0.85, 1.16);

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
        // VIEW 1: HERO 3/4 DIAGONAL WALK (KNEE-LEADING STRIDE + SYNCED ARMS!)
        // --------------------------------------------------------------------
        hero: function (t, ctx) {
          var p = ctx.profile;
          var L = p.thighLen + p.shinLen;
          var k = M.clamp(ctx.intensity !== undefined ? ctx.intensity : 1.0, 0.35, 1.35);

          // Master Contralateral Phase Clock:
          //   `phase`  drives `legL` AND `armR` (Left Leg forward === Right Arm forward!)
          //   `phaseR` drives `legR` AND `armL` (Right Leg forward === Left Arm forward!)
          var phase = t * cfg.omega;
          var phaseR = phase + Math.PI;

          var strideAmp = L * cfg.heroStrideFrac * k;
          var liftH = L * cfg.liftFrac * k;

          var trackCenterL = p.hipW * 0.10;
          var trackCenterR = -p.hipW * 0.10;
          var bob = computeTallStrideBob(p, strideAmp + p.hipW * 0.12, cfg.minLowY);

          var contactWave = 0.5 + 0.5 * Math.cos(2 * phase);
          var rootY = M.lerp(bob.highY, bob.lowY, contactWave);
          var breath = Math.sin(t * 1.65) * 0.5 + 0.5;

          return {
            view: 'hero',
            rootX: Math.sin(phase) * 2.0 * k,
            rootY: rootY,
            airLiftY: 0,
            pelvisAngle: cfg.lean * 0.40 + Math.cos(phase) * 0.018 * k,
            spineAngle: cfg.lean + Math.cos(phase) * 0.014 * k,
            // Subtle torso counter-rotation as opposite arm & leg stride forward
            chestAngle: -0.014 - Math.cos(phase) * 0.012 * k,
            neckAngle: -cfg.lean * 0.55,
            headAngle: -cfg.lean * 0.35 - Math.cos(2 * phase) * 0.010 * k,
            breath: breath,

            armLFront: false,
            armRFront: true,
            legLFront: false,
            legRFront: true,
            tailMode: cfg.tailMode,
            propMode: 'hidden',

            // 100% Contralateral Sync: `armL` uses `phaseR` (matches `legR`), `armR` uses `phase` (matches `legL`)!
            armL: samplePendulumArm(phaseR, 0.05, cfg.armAmp * k, 0.05, cfg.elbowFlex * k, cfg.armLGesture),
            armR: samplePendulumArm(phase, -0.04, cfg.armAmp * k, 0.04, cfg.elbowFlex * k, cfg.armRGesture),

            legL: sampleSideFoot(phase, trackCenterL, strideAmp, liftH, p),
            legR: sampleSideFoot(phaseR, trackCenterR, strideAmp, liftH, p)
          };
        },

        // --------------------------------------------------------------------
        // VIEW 2: SIDE 90° PROFILE WALK (ZERO FAR-ARM BLINK + KNEE-LEADING!)
        // --------------------------------------------------------------------
        side: function (t, ctx) {
          var p = ctx.profile;
          var L = p.thighLen + p.shinLen;
          var k = M.clamp(ctx.intensity !== undefined ? ctx.intensity : 1.0, 0.35, 1.35);

          var phase = t * cfg.omega;
          var phaseR = phase + Math.PI;

          var strideAmp = L * cfg.sideStrideFrac * k;
          var liftH = L * (cfg.liftFrac * 1.06) * k;
          var bob = computeTallStrideBob(p, strideAmp + 6, cfg.minLowY + 0.5);

          var contactWave = 0.5 + 0.5 * Math.cos(2 * phase);
          var rootY = M.lerp(bob.highY, bob.lowY, contactWave);
          var breath = Math.sin(t * 1.65) * 0.5 + 0.5;

          return {
            view: 'side',
            rootX: Math.sin(phase) * 1.8 * k,
            rootY: rootY,
            airLiftY: 0,
            pelvisAngle: cfg.lean * 0.45 + Math.cos(phase) * 0.018 * k,
            spineAngle: cfg.lean * 1.08 + Math.cos(phase) * 0.014 * k,
            chestAngle: -0.016 - Math.cos(phase) * 0.012 * k,
            neckAngle: -cfg.lean * 0.60,
            headAngle: -cfg.lean * 0.40 - Math.cos(2 * phase) * 0.012 * k,
            breath: breath,

            armLFront: false,
            armRFront: true,
            legLFront: false,
            legRFront: true,
            tailMode: cfg.tailMode,
            propMode: 'hidden',

            // Quadrature flex guarantees |uL - uR| & |lL - lR| NEVER both drop below threshold -> 0% blink!
            armL: samplePendulumArm(phaseR, 0.04, Math.max(0.23, cfg.armAmp * 1.08 * k), 0.05, Math.max(0.32, cfg.elbowFlex * 1.15 * k), cfg.armLGesture),
            armR: samplePendulumArm(phase, -0.02, Math.max(0.23, cfg.armAmp * 1.08 * k), 0.04, Math.max(0.32, cfg.elbowFlex * 1.15 * k), cfg.armRGesture),

            legL: sampleSideFoot(phase, 3, strideAmp, liftH, p),
            legR: sampleSideFoot(phaseR, -3, strideAmp, liftH, p)
          };
        },

        // --------------------------------------------------------------------
        // VIEW 3: FRONT VIEW (DHOTI-KNEE STRIDE + CONTRALATERAL ARMS & HIPS!)
        // --------------------------------------------------------------------
        front: function (t, ctx) {
          var p = ctx.profile;
          var L = p.thighLen + p.shinLen;
          var k = M.clamp(ctx.intensity !== undefined ? ctx.intensity : 1.0, 0.35, 1.35);

          var phase = t * cfg.omega;
          var phaseR = phase + Math.PI;

          // Weight shifts over planted stance leg (`sin(phase) = +1` -> weight on legL (+X); `-1` -> legR (-X))
          var stanceBalance = Math.sin(phase);
          var contactWave = 0.5 + 0.5 * Math.cos(2 * phase);
          var rootY = M.lerp(1.8, 5.8 * k, contactWave);
          var liftH = L * (cfg.liftFrac * 0.72) * k;
          var breath = Math.sin(t * 1.65) * 0.5 + 0.5;

          var trackLX = p.hipW * 0.305;   // viewer's right (+X)
          var trackRX = -p.hipW * 0.305;  // viewer's left (-X)

          return {
            view: 'front',
            rootX: stanceBalance * (p.hipW * cfg.lateralShiftFrac) * k,
            rootY: rootY,
            airLiftY: 0,
            // Contrapposto: hip tilts toward swinging leg, chest/shoulders counter-balance opposite!
            pelvisAngle: -stanceBalance * 0.032 * k,
            spineAngle: stanceBalance * 0.020 * k,
            chestAngle: stanceBalance * 0.022 * k,
            neckAngle: -stanceBalance * 0.016 * k,
            headAngle: -stanceBalance * 0.012 * k,
            headOffsetY: (contactWave - 0.5) * 2.0 * k,
            breath: breath,

            armLFront: false,
            armRFront: false,
            legLFront: false,
            legRFront: false,
            tailMode: cfg.tailMode,
            propMode: 'hidden',

            // Contralateral Sync: `armL` (right of screen) swings forward with `legR` (`phaseR`),
            // `armR` (left of screen) swings forward with `legL` (`phase`)!
            armL: sampleDepthArm(phaseR, 1, cfg.depthArmAmp * k, false, cfg.armLGesture),
            armR: sampleDepthArm(phase, -1, cfg.depthArmAmp * k, false, cfg.armRGesture),

            legL: sampleDepthLeg(phase, trackLX, liftH, false, p),
            legR: sampleDepthLeg(phaseR, trackRX, liftH, false, p)
          };
        },

        // --------------------------------------------------------------------
        // VIEW 4: BACK VIEW (3D WALK AWAY + CONTRALATERAL ARMS & HEEL LIFT!)
        // --------------------------------------------------------------------
        back: function (t, ctx) {
          var p = ctx.profile;
          var L = p.thighLen + p.shinLen;
          var k = M.clamp(ctx.intensity !== undefined ? ctx.intensity : 1.0, 0.35, 1.35);

          var phase = t * cfg.omega;
          var phaseR = phase + Math.PI;

          // Back view: legL is viewer's LEFT (-X), legR is viewer's RIGHT (+X)
          var stanceBalance = Math.sin(phase);
          var contactWave = 0.5 + 0.5 * Math.cos(2 * phase);
          var rootY = M.lerp(1.8, 5.8 * k, contactWave);
          var liftH = L * (cfg.liftFrac * 0.76) * k;
          var breath = Math.sin(t * 1.65) * 0.5 + 0.5;

          var trackLX = -p.hipW * 0.305;  // viewer's left (-X)
          var trackRX = p.hipW * 0.305;   // viewer's right (+X)

          return {
            view: 'back',
            rootX: -stanceBalance * (p.hipW * cfg.lateralShiftFrac) * k,
            rootY: rootY,
            airLiftY: 0,
            pelvisAngle: stanceBalance * 0.032 * k,
            spineAngle: -stanceBalance * 0.020 * k,
            chestAngle: -stanceBalance * 0.022 * k,
            neckAngle: stanceBalance * 0.016 * k,
            headAngle: stanceBalance * 0.012 * k,
            headOffsetY: (contactWave - 0.5) * 2.0 * k,
            breath: breath,

            armLFront: false,
            armRFront: false,
            legLFront: false,
            legRFront: false,
            hairOverBack: true,
            tailOverBack: true,
            tailMode: cfg.tailMode,
            propMode: 'hidden',

            // Contralateral Sync in Back view: `armL` (-X) matches `legR` (`phaseR`), `armR` (+X) matches `legL` (`phase`)!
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
    omega: 4.30,              // ~1.46s per full 2-step cycle (serene dignified gait)
    heroStrideFrac: 0.195,    // Full knee-leading stride (~65px on Mahabali)
    sideStrideFrac: 0.215,
    liftFrac: 0.088,          // ~29px swing lift with ankle lag -> crisp ~36° knee fold!
    minLowY: 7.4,
    lateralShiftFrac: 0.038,
    lean: 0.024,
    armAmp: 0.24,
    elbowFlex: 0.30,
    depthArmAmp: 1.0,
    armLGesture: 'relaxed',
    armRGesture: 'relaxed',
    tailMode: 'calm_curve'
  });

  var WALK_PURPOSEFUL = createWalkVariant({
    label: 'Purposeful Elder / Warrior Stride',
    omega: 5.05,              // ~1.24s per full 2-step cycle (weighted confident stride)
    heroStrideFrac: 0.225,    // Commanding warrior stride (~75px on Mahabali)
    sideStrideFrac: 0.245,
    liftFrac: 0.098,          // ~33px brisk knee-leading clearance!
    minLowY: 9.4,
    lateralShiftFrac: 0.046,
    lean: 0.042,
    armAmp: 0.31,
    elbowFlex: 0.36,
    depthArmAmp: 1.18,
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