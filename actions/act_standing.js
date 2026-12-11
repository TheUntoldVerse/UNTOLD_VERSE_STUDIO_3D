/**
 * ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO (v6.0)
 * PHASE 2 — ACTION #1: actions/act_standing.js
 * ----------------------------------------------------------------------------
 * Hand-Crafted 4-View Standing Action Pack (`hero`, `front`, `side`, `back`):
 *  3 Distinct Natural Real-Life Variants (ZERO sudden motion, ZERO squat!):
 *   1. `idle_calm`   — Serene noble living stance (Anjana, Vayudev, calm beats)
 *   2. `heroic_gada` — Commanding warrior stance + Upright 24K Gold Gada
 *   3. `ocean_gaze`  — Contemplative horizon watch (Samudra Tat / Megh-Shikhar)
 *
 * Technical Guarantees:
 *  - Ground-Locked IK Feet -> 0.0mm foot sliding during breathing/weight-shift!
 *  - Pythagorean `computeStraightRootY` -> ~99% tall straight legs across ALL
 *    7 proportion profiles (Mahabali to Bear-King to Bal Child)!
 *  - Front & Back strictly use `bendDir: 0` -> 0.00% splayed crab/frog knees!
 *  - Smooth continuous harmonic follow-through (ZERO sudden jumps/snaps!).
 * ============================================================================
 */
(function (global) {
  'use strict';

  var STUDIO = global.UNTOLD_STUDIO;
  if (!STUDIO || !STUDIO.ActionManager || !STUDIO.RigSkeleton) {
    throw new Error('UNTOLD_STUDIO: core modules must be loaded before actions/act_standing.js');
  }

  // ==========================================================================
  // SHARED REAL-LIFE STANDING BIOMECHANICS HELPERS
  // ==========================================================================

  /**
   * Computes exact `rootY` so legs remain ~99.0% tall & straight (ZERO squat!)
   * while feet stay 100% grounded even with wider heroic stances on ANY profile.
   */
  function computeStraightRootY(profile, maxFootDx, straightRatio) {
    var L = profile.thighLen + profile.shinLen;
    var targetRatio = straightRatio || 0.990;
    var desiredReach = L * targetRatio;
    var dx = Math.min(Math.abs(maxFootDx || 0), desiredReach * 0.42);
    var dyNeed = Math.sqrt(Math.max(1, desiredReach * desiredReach - dx * dx));
    var standingDy = L * 0.992;
    return Math.max(2.2, standingDy - dyNeed);
  }

  /**
   * Smooth, organic, real-life breathing & micro weight-shift curves with
   * natural anatomical phase lag (pelvis -> spine -> chest -> arms -> head).
   * Pure continuous C-infinity harmonics of `t` (ZERO sudden movements!).
   */
  function sampleLivingBreath(t, breathRate, swayRate, intensity) {
    var k = intensity !== undefined ? intensity : 1.0;
    var brPhase = t * (breathRate || 1.48);    // ~4.25s natural calm breath cycle
    var swPhase = t * (swayRate || 0.72);      // ~8.7s gentle real-life weight shift

    var breath = (Math.sin(brPhase) * 0.5 + 0.5);
    var breathSmooth = breath * breath * (3 - 2 * breath); // softer inhale/exhale pause
    var breathFollow = (Math.sin(brPhase - 0.55) * 0.5 + 0.5);

    var swayPelvis = Math.sin(swPhase) * k;
    var swaySpine = Math.sin(swPhase - 0.35) * k;
    var swayChest = Math.sin(swPhase - 0.65) * k;
    var swayHead = Math.sin(swPhase - 0.95) * k;

    return {
      breath: breathSmooth,
      breathFollow: breathFollow,
      swayPelvis: swayPelvis,
      swaySpine: swaySpine,
      swayChest: swayChest,
      swayHead: swayHead
    };
  }

  // Helper to construct a cleanly grounded IK leg
  function groundedLegIK(footX, profile, bendDir, footAngle) {
    return {
      mode: 'ik',
      targetX: footX,
      targetY: -profile.ankleH,
      bendDir: bendDir,
      thighScale: 1.0,
      shinScale: 1.0,
      footAngle: footAngle || 0,
      grounded: true
    };
  }

  // ==========================================================================
  // VARIANT 1: `idle_calm` — SERENE NOBLE LIVING STANCE (ALL 4 VIEWS!)
  // ==========================================================================
  var IDLE_CALM = {
    label: 'Idle Calm (Noble Living Stance)',
    views: {
      hero: function (t, ctx) {
        var p = ctx.profile;
        var b = sampleLivingBreath(t, 1.48, 0.70, ctx.intensity);
        var footLX = p.hipW * 0.52;
        var footRX = -p.hipW * 0.48;
        var baseRootY = computeStraightRootY(p, p.hipW * 0.16, 0.990);

        return {
          view: 'hero',
          rootX: b.swayPelvis * 2.2,
          rootY: baseRootY + (1 - b.breath) * 1.1,
          airLiftY: 0,
          pelvisAngle: b.swayPelvis * 0.010,
          spineAngle: b.swaySpine * 0.012,
          chestAngle: -0.014 + b.breath * 0.016 + b.swayChest * 0.008,
          neckAngle: -b.swaySpine * 0.008,
          headAngle: b.swayHead * 0.018 + (b.breathFollow - 0.5) * 0.012,
          breath: b.breath,

          armLFront: false,
          armRFront: true,
          legLFront: false,
          legRFront: true,
          tailMode: 'calm_curve',
          propMode: 'hidden',

          // Relaxed natural arms cleanly OUTSIDE torso/hip silhouette (0% chicken-wing!)
          armL: {
            mode: 'fk',
            upperAngle: 0.16 + b.breathFollow * 0.022 + b.swayChest * 0.012,
            lowerAngle: 0.27 + b.breathFollow * 0.026 + b.swayChest * 0.014,
            handGesture: 'relaxed',
            handAngleOffset: -0.04
          },
          armR: {
            mode: 'fk',
            upperAngle: -0.15 - b.breathFollow * 0.018 + b.swayChest * 0.010,
            lowerAngle: -0.02 + b.breathFollow * 0.016 + b.swayChest * 0.012,
            handGesture: 'relaxed',
            handAngleOffset: 0.04
          },

          // Planted bare feet (0mm floor slide while swaying!)
          legL: groundedLegIK(footLX, p, 1, 0),
          legR: groundedLegIK(footRX, p, 1, 0)
        };
      },

      front: function (t, ctx) {
        var p = ctx.profile;
        var b = sampleLivingBreath(t, 1.48, 0.68, ctx.intensity);
        var footLX = p.hipW * 0.52;   // viewer's right (+X)
        var footRX = -p.hipW * 0.52;  // viewer's left (-X)
        var baseRootY = computeStraightRootY(p, p.hipW * 0.08, 0.991);

        return {
          view: 'front',
          rootX: b.swayPelvis * 1.8,
          rootY: baseRootY + (1 - b.breath) * 1.1,
          airLiftY: 0,
          pelvisAngle: b.swayPelvis * 0.008,
          spineAngle: b.swaySpine * 0.010,
          chestAngle: b.swayChest * 0.008,
          neckAngle: -b.swaySpine * 0.006,
          headAngle: b.swayHead * 0.015,
          breath: b.breath,

          armLFront: false,
          armRFront: false,
          legLFront: false,
          legRFront: false,
          tailMode: 'calm_curve',
          propMode: 'hidden',

          // Symmetrical natural vertical arm drape cleanly outside hips
          armL: {
            mode: 'fk',
            upperAngle: 0.14 + b.breathFollow * 0.018 + b.swayChest * 0.008,
            lowerAngle: 0.07 + b.breathFollow * 0.012 + b.swayChest * 0.008,
            handGesture: 'relaxed',
            handAngleOffset: -0.03
          },
          armR: {
            mode: 'fk',
            upperAngle: -0.14 - b.breathFollow * 0.018 + b.swayChest * 0.008,
            lowerAngle: -0.07 - b.breathFollow * 0.012 + b.swayChest * 0.008,
            handGesture: 'relaxed',
            handAngleOffset: 0.03
          },

          // Strictly bendDir: 0 in Front view -> 0.00% crab/frog knees!
          legL: groundedLegIK(footLX, p, 0, 0),
          legR: groundedLegIK(footRX, p, 0, 0)
        };
      },

      side: function (t, ctx) {
        var p = ctx.profile;
        var b = sampleLivingBreath(t, 1.48, 0.70, ctx.intensity);
        var footLX = p.hipW * 0.30;   // far leg subtly ahead
        var footRX = -p.hipW * 0.24;  // near leg subtly poised back
        var baseRootY = computeStraightRootY(p, p.hipW * 0.20, 0.990);

        return {
          view: 'side',
          rootX: b.swayPelvis * 1.6,
          rootY: baseRootY + (1 - b.breath) * 1.1,
          airLiftY: 0,
          pelvisAngle: b.swayPelvis * 0.008,
          spineAngle: 0.012 + b.swaySpine * 0.010,
          chestAngle: -0.016 + b.breath * 0.020,
          neckAngle: -0.006,
          headAngle: (b.breathFollow - 0.5) * 0.018,
          breath: b.breath,

          armLFront: false,
          armRFront: true,
          legLFront: false,
          legRFront: true,
          tailMode: 'calm_curve',
          propMode: 'hidden',

          // Authentic relaxed side-profile arm hang (slight forward forearm repose)
          armL: {
            mode: 'fk',
            upperAngle: 0.08 + b.breathFollow * 0.018,
            lowerAngle: 0.21 + b.breathFollow * 0.022,
            handGesture: 'relaxed'
          },
          armR: {
            mode: 'fk',
            upperAngle: -0.05 - b.breathFollow * 0.015,
            lowerAngle: 0.09 + b.breathFollow * 0.016,
            handGesture: 'relaxed'
          },

          legL: groundedLegIK(footLX, p, 1, 0),
          legR: groundedLegIK(footRX, p, 1, 0)
        };
      },

      back: function (t, ctx) {
        var p = ctx.profile;
        var b = sampleLivingBreath(t, 1.48, 0.68, ctx.intensity);
        var footLX = -p.hipW * 0.52;  // viewer's left (-X)
        var footRX = p.hipW * 0.52;   // viewer's right (+X)
        var baseRootY = computeStraightRootY(p, p.hipW * 0.08, 0.991);

        return {
          view: 'back',
          rootX: b.swayPelvis * 1.8,
          rootY: baseRootY + (1 - b.breath) * 1.1,
          airLiftY: 0,
          pelvisAngle: b.swayPelvis * 0.008,
          spineAngle: b.swaySpine * 0.010,
          chestAngle: b.swayChest * 0.008,
          neckAngle: -b.swaySpine * 0.006,
          headAngle: b.swayHead * 0.014,
          breath: b.breath,

          armLFront: false,
          armRFront: false,
          legLFront: false,
          legRFront: false,
          hairOverBack: true,
          tailOverBack: true,
          tailMode: 'calm_curve',
          propMode: 'hidden',

          // Back view: armL is viewer's LEFT (-X), armR is viewer's RIGHT (+X)
          armL: {
            mode: 'fk',
            upperAngle: -0.14 - b.breathFollow * 0.018 + b.swayChest * 0.008,
            lowerAngle: -0.07 - b.breathFollow * 0.012 + b.swayChest * 0.008,
            handGesture: 'relaxed'
          },
          armR: {
            mode: 'fk',
            upperAngle: 0.14 + b.breathFollow * 0.018 + b.swayChest * 0.008,
            lowerAngle: 0.07 + b.breathFollow * 0.012 + b.swayChest * 0.008,
            handGesture: 'relaxed'
          },

          // Strictly bendDir: 0 in Back view -> clean straight ankles & Achilles!
          legL: groundedLegIK(footLX, p, 0, 0),
          legR: groundedLegIK(footRX, p, 0, 0)
        };
      }
    }
  };

  // ==========================================================================
  // VARIANT 2: `heroic_gada` — WARRIOR POWER STANCE + UPRIGHT 24K GOLD GADA
  // ==========================================================================
  var HEROIC_GADA = {
    label: 'Heroic Stance + Upright Gada',
    views: {
      hero: function (t, ctx) {
        var p = ctx.profile;
        var b = sampleLivingBreath(t, 1.36, 0.56, ctx.intensity);
        // Commanding planted warrior stance (~98.8% tall straight, rock-steady!)
        var footLX = p.hipW * 0.78;
        var footRX = -p.hipW * 0.72;
        var baseRootY = computeStraightRootY(p, p.hipW * 0.36, 0.988);

        return {
          view: 'hero',
          rootX: b.swayPelvis * 1.1,
          rootY: baseRootY + (1 - b.breath) * 1.0,
          airLiftY: 0,
          pelvisAngle: -0.010 + b.swayPelvis * 0.006,
          spineAngle: -0.012 + b.swaySpine * 0.008,
          chestAngle: -0.032 + b.breath * 0.022,  // proud open Mahabali chest!
          neckAngle: 0.015,
          headAngle: -0.012 + (b.breathFollow - 0.5) * 0.014,
          breath: b.breath,

          armLFront: false,
          armRFront: true,
          legLFront: false,
          legRFront: true,
          tailMode: 'heroic_up',
          propMode: 'upright_ground',

          // Far leading arm: firm confident clenched heroic fist clear of torso
          armL: {
            mode: 'fk',
            upperAngle: 0.25 + b.breathFollow * 0.022,
            lowerAngle: 0.36 + b.breathFollow * 0.024,
            handGesture: 'fist'
          },
          // Near foreground arm: steady vertical grip on Upright 24K Gold Gada!
          armR: {
            mode: 'fk',
            upperAngle: -0.22 - b.breathFollow * 0.014,
            lowerAngle: -0.06 - b.breathFollow * 0.010,
            handGesture: 'hold_gada'
          },

          legL: groundedLegIK(footLX, p, 1, 0),
          legR: groundedLegIK(footRX, p, 1, 0)
        };
      },

      front: function (t, ctx) {
        var p = ctx.profile;
        var b = sampleLivingBreath(t, 1.36, 0.56, ctx.intensity);
        var footLX = p.hipW * 0.72;   // viewer's right (+X)
        var footRX = -p.hipW * 0.72;  // viewer's left (-X)
        var baseRootY = computeStraightRootY(p, p.hipW * 0.26, 0.989);

        return {
          view: 'front',
          rootX: b.swayPelvis * 1.0,
          rootY: baseRootY + (1 - b.breath) * 1.0,
          airLiftY: 0,
          pelvisAngle: b.swayPelvis * 0.005,
          spineAngle: b.swaySpine * 0.006,
          chestAngle: b.swayChest * 0.005,
          neckAngle: 0,
          headAngle: b.swayHead * 0.010,
          breath: b.breath,

          armLFront: false,
          armRFront: true,            // foreground Gada hand cleanly outside left side
          legLFront: false,
          legRFront: false,
          tailMode: 'heroic_up',
          propMode: 'upright_ground',

          // Viewer's right (+X): powerful balanced warrior fist
          armL: {
            mode: 'fk',
            upperAngle: 0.23 + b.breathFollow * 0.020,
            lowerAngle: 0.14 + b.breathFollow * 0.015,
            handGesture: 'fist'
          },
          // Viewer's left (-X): holding Upright 24K Gold Gada vertically beside thigh
          armR: {
            mode: 'fk',
            upperAngle: -0.23 - b.breathFollow * 0.014,
            lowerAngle: -0.09 - b.breathFollow * 0.010,
            handGesture: 'hold_gada'
          },

          legL: groundedLegIK(footLX, p, 0, 0),
          legR: groundedLegIK(footRX, p, 0, 0)
        };
      },

      side: function (t, ctx) {
        var p = ctx.profile;
        var b = sampleLivingBreath(t, 1.36, 0.56, ctx.intensity);
        var footLX = p.hipW * 0.60;
        var footRX = -p.hipW * 0.52;
        var baseRootY = computeStraightRootY(p, p.hipW * 0.44, 0.988);

        return {
          view: 'side',
          rootX: b.swayPelvis * 1.0,
          rootY: baseRootY + (1 - b.breath) * 1.0,
          airLiftY: 0,
          pelvisAngle: -0.008,
          spineAngle: -0.010 + b.swaySpine * 0.008,
          chestAngle: -0.030 + b.breath * 0.024,
          neckAngle: 0.016,
          headAngle: -0.010 + (b.breathFollow - 0.5) * 0.014,
          breath: b.breath,

          armLFront: false,
          armRFront: true,
          legLFront: false,
          legRFront: true,
          tailMode: 'heroic_up',
          propMode: 'upright_ground',

          armL: {
            mode: 'fk',
            upperAngle: 0.20 + b.breathFollow * 0.020,
            lowerAngle: 0.34 + b.breathFollow * 0.022,
            handGesture: 'fist'
          },
          armR: {
            mode: 'fk',
            upperAngle: -0.10 - b.breathFollow * 0.014,
            lowerAngle: 0.06 - b.breathFollow * 0.010,
            handGesture: 'hold_gada'
          },

          legL: groundedLegIK(footLX, p, 1, 0),
          legR: groundedLegIK(footRX, p, 1, 0)
        };
      },

      back: function (t, ctx) {
        var p = ctx.profile;
        var b = sampleLivingBreath(t, 1.36, 0.56, ctx.intensity);
        var footLX = -p.hipW * 0.72;  // viewer's left (-X)
        var footRX = p.hipW * 0.72;   // viewer's right (+X)
        var baseRootY = computeStraightRootY(p, p.hipW * 0.26, 0.989);

        return {
          view: 'back',
          rootX: b.swayPelvis * 1.0,
          rootY: baseRootY + (1 - b.breath) * 1.0,
          airLiftY: 0,
          pelvisAngle: b.swayPelvis * 0.005,
          spineAngle: b.swaySpine * 0.006,
          chestAngle: b.swayChest * 0.005,
          neckAngle: 0,
          headAngle: b.swayHead * 0.010,
          breath: b.breath,

          armLFront: false,
          armRFront: false,
          legLFront: false,
          legRFront: false,
          hairOverBack: true,
          tailOverBack: true,
          tailMode: 'heroic_up',
          propMode: 'upright_ground',

          // Viewer's left (-X): heroic fist
          armL: {
            mode: 'fk',
            upperAngle: -0.23 - b.breathFollow * 0.020,
            lowerAngle: -0.14 - b.breathFollow * 0.015,
            handGesture: 'fist'
          },
          // Viewer's right (+X): Upright 24K Gold Gada resting vertically beside right hip
          armR: {
            mode: 'fk',
            upperAngle: 0.23 + b.breathFollow * 0.014,
            lowerAngle: 0.09 + b.breathFollow * 0.010,
            handGesture: 'hold_gada'
          },

          legL: groundedLegIK(footLX, p, 0, 0),
          legR: groundedLegIK(footRX, p, 0, 0)
        };
      }
    }
  };

  // ==========================================================================
  // VARIANT 3: `ocean_gaze` — CONTEMPLATIVE HORIZON WATCH (SAMUDRA / SHIKHAR)
  // ==========================================================================
  var OCEAN_GAZE = {
    label: 'Samudra / Horizon Gaze',
    views: {
      hero: function (t, ctx) {
        var p = ctx.profile;
        // Slower, deeper contemplative breathing (~5.2s cycle)
        var b = sampleLivingBreath(t, 1.20, 0.52, ctx.intensity);
        var footLX = p.hipW * 0.70;
        var footRX = -p.hipW * 0.56;
        var baseRootY = computeStraightRootY(p, p.hipW * 0.30, 0.989);

        return {
          view: 'hero',
          rootX: 5.5 + b.swayPelvis * 2.0,
          rootY: baseRootY + (1 - b.breath) * 1.2,
          airLiftY: 0,
          pelvisAngle: 0.012 + b.swayPelvis * 0.008,
          spineAngle: 0.028 + b.swaySpine * 0.010,
          chestAngle: -0.022 + b.breath * 0.020,
          neckAngle: -0.018,
          // Gentle contemplative gaze slightly toward distant horizon/sky
          headAngle: -0.048 + (b.breathFollow - 0.5) * 0.016 + b.swayHead * 0.012,
          breath: b.breath,

          armLFront: false,
          armRFront: true,
          legLFront: false,
          legRFront: true,
          tailMode: 'calm_curve',
          propMode: 'hidden',

          // Leading arm relaxed & slightly open catching the ocean/mountain breeze
          armL: {
            mode: 'fk',
            upperAngle: 0.24 + b.breathFollow * 0.024,
            lowerAngle: 0.42 + b.breathFollow * 0.028,
            handGesture: 'open_grace'
          },
          // Trailing near arm gently poised slightly forward near side/hip
          armR: {
            mode: 'fk',
            upperAngle: -0.11 - b.breathFollow * 0.015,
            lowerAngle: 0.16 + b.breathFollow * 0.018,
            handGesture: 'relaxed'
          },

          legL: groundedLegIK(footLX, p, 1, 0),
          legR: groundedLegIK(footRX, p, 1, 0)
        };
      },

      front: function (t, ctx) {
        var p = ctx.profile;
        var b = sampleLivingBreath(t, 1.20, 0.52, ctx.intensity);
        var footLX = p.hipW * 0.56;
        var footRX = -p.hipW * 0.54;
        var baseRootY = computeStraightRootY(p, p.hipW * 0.12, 0.990);

        return {
          view: 'front',
          rootX: b.swayPelvis * 1.8,
          rootY: baseRootY + (1 - b.breath) * 1.2,
          airLiftY: 0,
          pelvisAngle: b.swayPelvis * 0.008,
          spineAngle: b.swaySpine * 0.009,
          chestAngle: b.swayChest * 0.007,
          neckAngle: 0,
          headAngle: b.swayHead * 0.014,
          headOffsetY: -2.0 - b.breath * 1.2,
          breath: b.breath,

          armLFront: false,
          armRFront: true,
          legLFront: false,
          legRFront: false,
          tailMode: 'calm_curve',
          propMode: 'hidden',

          // Viewer's right (+X): open breeze-catching relaxed hand
          armL: {
            mode: 'fk',
            upperAngle: 0.19 + b.breathFollow * 0.020,
            lowerAngle: 0.12 + b.breathFollow * 0.016,
            handGesture: 'open_grace'
          },
          // Viewer's left (-X): calm poised arm softly angled toward waist side
          armR: {
            mode: 'fk',
            upperAngle: -0.20 - b.breathFollow * 0.016,
            lowerAngle: 0.08 + b.breathFollow * 0.014,
            handGesture: 'relaxed'
          },

          legL: groundedLegIK(footLX, p, 0, 0),
          legR: groundedLegIK(footRX, p, 0, 0)
        };
      },

      side: function (t, ctx) {
        var p = ctx.profile;
        var b = sampleLivingBreath(t, 1.20, 0.52, ctx.intensity);
        var footLX = p.hipW * 0.64;
        var footRX = -p.hipW * 0.48;
        var baseRootY = computeStraightRootY(p, p.hipW * 0.42, 0.989);

        return {
          view: 'side',
          rootX: 5.0 + b.swayPelvis * 1.8,
          rootY: baseRootY + (1 - b.breath) * 1.2,
          airLiftY: 0,
          pelvisAngle: 0.014 + b.swayPelvis * 0.008,
          spineAngle: 0.032 + b.swaySpine * 0.010,
          chestAngle: -0.026 + b.breath * 0.024,
          neckAngle: -0.020,
          headAngle: -0.060 + (b.breathFollow - 0.5) * 0.018,
          breath: b.breath,

          armLFront: false,
          armRFront: true,
          legLFront: false,
          legRFront: true,
          tailMode: 'calm_curve',
          propMode: 'hidden',

          armL: {
            mode: 'fk',
            upperAngle: 0.16 + b.breathFollow * 0.022,
            lowerAngle: 0.34 + b.breathFollow * 0.024,
            handGesture: 'open_grace'
          },
          armR: {
            mode: 'fk',
            upperAngle: -0.08 - b.breathFollow * 0.014,
            lowerAngle: 0.14 + b.breathFollow * 0.018,
            handGesture: 'relaxed'
          },

          legL: groundedLegIK(footLX, p, 1, 0),
          legR: groundedLegIK(footRX, p, 1, 0)
        };
      },

      back: function (t, ctx) {
        var p = ctx.profile;
        var b = sampleLivingBreath(t, 1.20, 0.52, ctx.intensity);
        var footLX = -p.hipW * 0.56;
        var footRX = p.hipW * 0.56;
        var baseRootY = computeStraightRootY(p, p.hipW * 0.12, 0.990);

        return {
          view: 'back',
          rootX: b.swayPelvis * 1.8,
          rootY: baseRootY + (1 - b.breath) * 1.2,
          airLiftY: 0,
          pelvisAngle: b.swayPelvis * 0.008,
          spineAngle: b.swaySpine * 0.009,
          chestAngle: b.swayChest * 0.007,
          neckAngle: 0,
          headAngle: b.swayHead * 0.012,
          headOffsetY: -2.0 - b.breath * 1.2,
          breath: b.breath,

          armLFront: false,
          armRFront: false,
          legLFront: false,
          legRFront: false,
          hairOverBack: true,
          tailOverBack: true,
          tailMode: 'calm_curve',
          propMode: 'hidden',

          armL: {
            mode: 'fk',
            upperAngle: -0.18 - b.breathFollow * 0.018,
            lowerAngle: -0.10 - b.breathFollow * 0.014,
            handGesture: 'open_grace'
          },
          armR: {
            mode: 'fk',
            upperAngle: 0.19 + b.breathFollow * 0.016,
            lowerAngle: 0.10 + b.breathFollow * 0.012,
            handGesture: 'relaxed'
          },

          legL: groundedLegIK(footLX, p, 0, 0),
          legR: groundedLegIK(footRX, p, 0, 0)
        };
      }
    }
  };

  // ==========================================================================
  // REGISTER ATOMIC ACTION PACK ON `window.UNTOLD_STUDIO`
  // ==========================================================================
  STUDIO.ActionManager.register('standing', {
    label: 'Standing',
    category: 'locomotion',
    defaultVariant: 'idle_calm',
    aliases: ['idle', 'stand', 'heroic', 'ocean_gaze'],
    variants: {
      idle_calm: IDLE_CALM,
      heroic_gada: HEROIC_GADA,
      ocean_gaze: OCEAN_GAZE
    }
  });
})(window);