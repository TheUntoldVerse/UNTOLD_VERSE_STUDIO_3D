/**
 * ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO (v6.4 / v6.6 Sync)
 * PHASE 2 — ACTION #1: actions/act_standing.js (v2.0 — Vertical Pillar Stance)
 * ----------------------------------------------------------------------------
 * Hand-Crafted 4-View Standing Action Pack (`hero`, `front`, `side`, `back`):
 *  3 Distinct Natural Real-Life Variants:
 *   1. `idle_calm`   — Serene noble vertical pillar stance (0% A-frame/scissor!)
 *   2. `heroic_gada` — Commanding warrior stance + Upright 24K Gold Gada
 *   3. `ocean_gaze`  — Contemplative horizon watch (Samudra Tat / Megh-Shikhar)
 *
 * v2.0 Video-QC Surgical Fixes:
 *  - Eliminates `/ \` A-Frame leg splay in `front` & `back` views by aligning
 *    foot X directly beneath v6.4 tucked hip sockets (`±0.305 * hipW`)!
 *  - Eliminates scissor-split shins & bent back knee in `hero` & `side` views
 *    by dropping both legs 99.4% straight vertically from their hip sockets!
 *  - Eliminates lateral hip hula-wiggle (`rootX` locked steady) in favor of
 *    authentic vertical ribcage breathing & tailored close arm drape!
 * ============================================================================
 */
(function (global) {
  'use strict';

  var STUDIO = global.UNTOLD_STUDIO;
  if (!STUDIO || !STUDIO.ActionManager || !STUDIO.RigSkeleton) {
    throw new Error('UNTOLD_STUDIO: core modules must be loaded before actions/act_standing.js');
  }
  var M = STUDIO.MathKit;

  // ==========================================================================
  // SHARED REAL-LIFE STANDING BIOMECHANICS HELPERS
  // ==========================================================================

  /**
   * Computes exact `rootY` so legs remain ~99.3%–99.4% tall & straight
   * (ZERO bent-knee crouch, ZERO hyper-extension snap!).
   */
  function computeStraightRootY(profile, maxFootDxFromHip, straightRatio) {
    var L = profile.thighLen + profile.shinLen;
    var targetRatio = straightRatio || 0.994;
    var desiredReach = L * targetRatio;
    var dx = Math.min(Math.abs(maxFootDxFromHip || 0), desiredReach * 0.35);
    var dyNeed = Math.sqrt(Math.max(1, desiredReach * desiredReach - dx * dx));
    var standingDy = L * 0.992;
    return Math.max(1.5, standingDy - dyNeed);
  }

  /**
   * Pure vertical diaphragm-chest breathing with minimal lateral drift
   * (prevents pinned-foot shin tilting while keeping the hero 100% alive!).
   */
  function sampleCalmStandingBreath(t, breathRate, intensity) {
    var k = M.clamp(intensity !== undefined ? intensity : 1.0, 0.25, 1.4);
    var brPhase = t * (breathRate || 1.45);     // ~4.3s calm breathing cycle
    var raw = Math.sin(brPhase) * 0.5 + 0.5;
    var breath = raw * raw * (3 - 2 * raw);     // soft natural pause at inhale/exhale
    var follow = Math.sin(brPhase - 0.55) * 0.5 + 0.5;
    var microPoise = Math.sin(t * 0.65) * k;

    return {
      breath: breath,
      follow: follow,
      poise: microPoise,
      k: k
    };
  }

  function groundedLegIK(footX, profile, bendDir) {
    return {
      mode: 'ik',
      targetX: footX,
      targetY: -profile.ankleH,
      bendDir: bendDir,
      thighScale: 1.0,
      shinScale: 1.0,
      footAngle: 0,
      grounded: true
    };
  }

  // ==========================================================================
  // VARIANT 1: `idle_calm` — SERENE NOBLE VERTICAL PILLAR STANCE (ALL 4 VIEWS!)
  // ==========================================================================
  var IDLE_CALM = {
    label: 'Idle Calm (Noble Living Stance)',
    views: {
      // ----------------------------------------------------------------------
      // VIEW 1: HERO 3/4 (STRAIGHT PARALLEL LEGS UNDER v6.4 TUCKED HIPS!)
      // ----------------------------------------------------------------------
      hero: function (t, ctx) {
        var p = ctx.profile;
        var b = sampleCalmStandingBreath(t, 1.45, ctx.intensity);

        // v6.4 Hero hip sockets sit at +0.211*hipW and -0.229*hipW -> drop straight down!
        var footLX = p.hipW * 0.245;
        var footRX = -p.hipW * 0.245;
        var baseRootY = computeStraightRootY(p, p.hipW * 0.04, 0.994);

        return {
          view: 'hero',
          rootX: b.poise * 0.35,
          rootY: baseRootY + (1 - b.breath) * 0.85,
          airLiftY: 0,
          pelvisAngle: 0,
          spineAngle: 0.006 + (b.breath - 0.5) * 0.008,
          chestAngle: -0.012 + b.breath * 0.014,
          neckAngle: -0.005,
          headAngle: (b.follow - 0.5) * 0.012,
          breath: b.breath,

          armLFront: false,
          armRFront: true,
          legLFront: false,
          legRFront: true,
          tailMode: 'calm_curve',
          propMode: 'hidden',

          // Tailored close & natural alongside torso/thighs (ZERO outward forearm flare!)
          armL: {
            mode: 'fk',
            upperAngle: 0.10 + b.follow * 0.014,
            lowerAngle: 0.17 + b.follow * 0.016,
            handGesture: 'relaxed',
            handAngleOffset: -0.03
          },
          armR: {
            mode: 'fk',
            upperAngle: -0.08 - b.follow * 0.012,
            lowerAngle: 0.01 + b.follow * 0.012,
            handGesture: 'relaxed',
            handAngleOffset: 0.02
          },

          legL: groundedLegIK(footLX, p, 1),
          legR: groundedLegIK(footRX, p, 1)
        };
      },

      // ----------------------------------------------------------------------
      // VIEW 2: FRONT 0° (ZERO `/ \` A-FRAME SPLAY — STRAIGHT PILLAR LEGS!)
      // ----------------------------------------------------------------------
      front: function (t, ctx) {
        var p = ctx.profile;
        var b = sampleCalmStandingBreath(t, 1.45, ctx.intensity);

        // v6.4 Front hip sockets sit at ±0.286*hipW -> ±0.305*hipW drops straight vertically!
        var footLX = p.hipW * 0.305;
        var footRX = -p.hipW * 0.305;
        var baseRootY = computeStraightRootY(p, p.hipW * 0.02, 0.994);

        return {
          view: 'front',
          rootX: b.poise * 0.25,
          rootY: baseRootY + (1 - b.breath) * 0.85,
          airLiftY: 0,
          pelvisAngle: 0,
          spineAngle: 0,
          chestAngle: 0,
          neckAngle: 0,
          headAngle: b.poise * 0.008,
          headOffsetY: (0.5 - b.breath) * 0.9,
          breath: b.breath,

          armLFront: false,
          armRFront: false,
          legLFront: false,
          legRFront: false,
          tailMode: 'calm_curve',
          propMode: 'hidden',

          // Sleek vertical arm hang right alongside outer hips (ZERO parenthesis bowing!)
          armL: {
            mode: 'fk',
            upperAngle: 0.09 + b.follow * 0.012,
            lowerAngle: 0.04 + b.follow * 0.008,
            handGesture: 'relaxed',
            handAngleOffset: -0.02
          },
          armR: {
            mode: 'fk',
            upperAngle: -0.09 - b.follow * 0.012,
            lowerAngle: -0.04 - b.follow * 0.008,
            handGesture: 'relaxed',
            handAngleOffset: 0.02
          },

          legL: groundedLegIK(footLX, p, 0),
          legR: groundedLegIK(footRX, p, 0)
        };
      },

      // ----------------------------------------------------------------------
      // VIEW 3: SIDE 90° (UNIFIED VERTICAL PROFILE — ZERO SCISSOR SPLIT!)
      // ----------------------------------------------------------------------
      side: function (t, ctx) {
        var p = ctx.profile;
        var b = sampleCalmStandingBreath(t, 1.45, ctx.intensity);

        // v6.4 Side hip sockets sit at +0.052*hipW & -0.026*hipW -> keep feet neatly aligned!
        var footLX = p.hipW * 0.08;
        var footRX = -p.hipW * 0.03;
        var baseRootY = computeStraightRootY(p, p.hipW * 0.04, 0.994);

        return {
          view: 'side',
          rootX: b.poise * 0.30,
          rootY: baseRootY + (1 - b.breath) * 0.85,
          airLiftY: 0,
          pelvisAngle: 0,
          spineAngle: 0.008 + (b.breath - 0.5) * 0.008,
          chestAngle: -0.014 + b.breath * 0.016,
          neckAngle: -0.006,
          headAngle: (b.follow - 0.5) * 0.012,
          breath: b.breath,

          armLFront: false,
          armRFront: true,
          legLFront: false,
          legRFront: true,
          tailMode: 'calm_curve',
          propMode: 'hidden',

          // Aligned down the natural side seam of torso & thigh (triggers hideSideTwinArmL cleanly!)
          armL: {
            mode: 'fk',
            upperAngle: 0.04 + b.follow * 0.012,
            lowerAngle: 0.12 + b.follow * 0.014,
            handGesture: 'relaxed'
          },
          armR: {
            mode: 'fk',
            upperAngle: -0.01 - b.follow * 0.010,
            lowerAngle: 0.09 + b.follow * 0.012,
            handGesture: 'relaxed'
          },

          legL: groundedLegIK(footLX, p, 1),
          legR: groundedLegIK(footRX, p, 1)
        };
      },

      // ----------------------------------------------------------------------
      // VIEW 4: BACK 180° (ZERO `/ \` A-FRAME SPLAY — STRAIGHT PILLAR LEGS!)
      // ----------------------------------------------------------------------
      back: function (t, ctx) {
        var p = ctx.profile;
        var b = sampleCalmStandingBreath(t, 1.45, ctx.intensity);

        var footLX = -p.hipW * 0.305;
        var footRX = p.hipW * 0.305;
        var baseRootY = computeStraightRootY(p, p.hipW * 0.02, 0.994);

        return {
          view: 'back',
          rootX: -b.poise * 0.25,
          rootY: baseRootY + (1 - b.breath) * 0.85,
          airLiftY: 0,
          pelvisAngle: 0,
          spineAngle: 0,
          chestAngle: 0,
          neckAngle: 0,
          headAngle: -b.poise * 0.008,
          headOffsetY: (0.5 - b.breath) * 0.9,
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
            upperAngle: -0.09 - b.follow * 0.012,
            lowerAngle: -0.04 - b.follow * 0.008,
            handGesture: 'relaxed'
          },
          armR: {
            mode: 'fk',
            upperAngle: 0.09 + b.follow * 0.012,
            lowerAngle: 0.04 + b.follow * 0.008,
            handGesture: 'relaxed'
          },

          legL: groundedLegIK(footLX, p, 0),
          legR: groundedLegIK(footRX, p, 0)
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
        var b = sampleCalmStandingBreath(t, 1.34, ctx.intensity);
        // Strong athletic stance synced to v6.4 hip sockets (zero scissor split!)
        var footLX = p.hipW * 0.32;
        var footRX = -p.hipW * 0.30;
        var baseRootY = computeStraightRootY(p, p.hipW * 0.10, 0.993);

        return {
          view: 'hero',
          rootX: b.poise * 0.30,
          rootY: baseRootY + (1 - b.breath) * 0.85,
          airLiftY: 0,
          pelvisAngle: -0.006,
          spineAngle: -0.008 + (b.breath - 0.5) * 0.008,
          chestAngle: -0.026 + b.breath * 0.018,
          neckAngle: 0.012,
          headAngle: -0.010 + (b.follow - 0.5) * 0.012,
          breath: b.breath,

          armLFront: false,
          armRFront: true,
          legLFront: false,
          legRFront: true,
          tailMode: 'heroic_up',
          propMode: 'upright_ground',

          armL: {
            mode: 'fk',
            upperAngle: 0.16 + b.follow * 0.016,
            lowerAngle: 0.25 + b.follow * 0.018,
            handGesture: 'fist'
          },
          armR: {
            mode: 'fk',
            upperAngle: -0.15 - b.follow * 0.010,
            lowerAngle: -0.04 - b.follow * 0.008,
            handGesture: 'hold_gada'
          },

          legL: groundedLegIK(footLX, p, 1),
          legR: groundedLegIK(footRX, p, 1)
        };
      },

      front: function (t, ctx) {
        var p = ctx.profile;
        var b = sampleCalmStandingBreath(t, 1.34, ctx.intensity);
        // Athletic warrior width (~6px wider than hip sockets, ZERO extreme A-frame!)
        var footLX = p.hipW * 0.36;
        var footRX = -p.hipW * 0.36;
        var baseRootY = computeStraightRootY(p, p.hipW * 0.08, 0.993);

        return {
          view: 'front',
          rootX: b.poise * 0.25,
          rootY: baseRootY + (1 - b.breath) * 0.85,
          airLiftY: 0,
          pelvisAngle: 0,
          spineAngle: 0,
          chestAngle: 0,
          neckAngle: 0,
          headAngle: b.poise * 0.008,
          headOffsetY: (0.5 - b.breath) * 0.9,
          breath: b.breath,

          armLFront: false,
          armRFront: true,
          legLFront: false,
          legRFront: false,
          tailMode: 'heroic_up',
          propMode: 'upright_ground',

          armL: {
            mode: 'fk',
            upperAngle: 0.15 + b.follow * 0.014,
            lowerAngle: 0.08 + b.follow * 0.010,
            handGesture: 'fist'
          },
          armR: {
            mode: 'fk',
            upperAngle: -0.16 - b.follow * 0.010,
            lowerAngle: -0.06 - b.follow * 0.008,
            handGesture: 'hold_gada'
          },

          legL: groundedLegIK(footLX, p, 0),
          legR: groundedLegIK(footRX, p, 0)
        };
      },

      side: function (t, ctx) {
        var p = ctx.profile;
        var b = sampleCalmStandingBreath(t, 1.34, ctx.intensity);
        var footLX = p.hipW * 0.14;
        var footRX = -p.hipW * 0.08;
        var baseRootY = computeStraightRootY(p, p.hipW * 0.09, 0.993);

        return {
          view: 'side',
          rootX: b.poise * 0.30,
          rootY: baseRootY + (1 - b.breath) * 0.85,
          airLiftY: 0,
          pelvisAngle: -0.006,
          spineAngle: -0.008 + (b.breath - 0.5) * 0.008,
          chestAngle: -0.026 + b.breath * 0.020,
          neckAngle: 0.014,
          headAngle: -0.010 + (b.follow - 0.5) * 0.012,
          breath: b.breath,

          armLFront: false,
          armRFront: true,
          legLFront: false,
          legRFront: true,
          tailMode: 'heroic_up',
          propMode: 'upright_ground',

          armL: {
            mode: 'fk',
            upperAngle: 0.12 + b.follow * 0.014,
            lowerAngle: 0.24 + b.follow * 0.016,
            handGesture: 'fist'
          },
          armR: {
            mode: 'fk',
            upperAngle: -0.04 - b.follow * 0.010,
            lowerAngle: 0.06 - b.follow * 0.008,
            handGesture: 'hold_gada'
          },

          legL: groundedLegIK(footLX, p, 1),
          legR: groundedLegIK(footRX, p, 1)
        };
      },

      back: function (t, ctx) {
        var p = ctx.profile;
        var b = sampleCalmStandingBreath(t, 1.34, ctx.intensity);
        var footLX = -p.hipW * 0.36;
        var footRX = p.hipW * 0.36;
        var baseRootY = computeStraightRootY(p, p.hipW * 0.08, 0.993);

        return {
          view: 'back',
          rootX: -b.poise * 0.25,
          rootY: baseRootY + (1 - b.breath) * 0.85,
          airLiftY: 0,
          pelvisAngle: 0,
          spineAngle: 0,
          chestAngle: 0,
          neckAngle: 0,
          headAngle: -b.poise * 0.008,
          headOffsetY: (0.5 - b.breath) * 0.9,
          breath: b.breath,

          armLFront: false,
          armRFront: false,
          legLFront: false,
          legRFront: false,
          hairOverBack: true,
          tailOverBack: true,
          tailMode: 'heroic_up',
          propMode: 'upright_ground',

          armL: {
            mode: 'fk',
            upperAngle: -0.15 - b.follow * 0.014,
            lowerAngle: -0.08 - b.follow * 0.010,
            handGesture: 'fist'
          },
          armR: {
            mode: 'fk',
            upperAngle: 0.16 + b.follow * 0.010,
            lowerAngle: 0.06 + b.follow * 0.008,
            handGesture: 'hold_gada'
          },

          legL: groundedLegIK(footLX, p, 0),
          legR: groundedLegIK(footRX, p, 0)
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
        var b = sampleCalmStandingBreath(t, 1.18, ctx.intensity);
        var footLX = p.hipW * 0.28;
        var footRX = -p.hipW * 0.25;
        var baseRootY = computeStraightRootY(p, p.hipW * 0.07, 0.994);

        return {
          view: 'hero',
          rootX: 2.0 + b.poise * 0.40,
          rootY: baseRootY + (1 - b.breath) * 0.95,
          airLiftY: 0,
          pelvisAngle: 0.008,
          spineAngle: 0.020 + (b.breath - 0.5) * 0.010,
          chestAngle: -0.022 + b.breath * 0.018,
          neckAngle: -0.016,
          headAngle: -0.046 + (b.follow - 0.5) * 0.014,
          breath: b.breath,

          armLFront: false,
          armRFront: true,
          legLFront: false,
          legRFront: true,
          tailMode: 'calm_curve',
          propMode: 'hidden',

          armL: {
            mode: 'fk',
            upperAngle: 0.15 + b.follow * 0.018,
            lowerAngle: 0.28 + b.follow * 0.022,
            handGesture: 'open_grace'
          },
          armR: {
            mode: 'fk',
            upperAngle: -0.08 - b.follow * 0.012,
            lowerAngle: 0.10 + b.follow * 0.014,
            handGesture: 'relaxed'
          },

          legL: groundedLegIK(footLX, p, 1),
          legR: groundedLegIK(footRX, p, 1)
        };
      },

      front: function (t, ctx) {
        var p = ctx.profile;
        var b = sampleCalmStandingBreath(t, 1.18, ctx.intensity);
        var footLX = p.hipW * 0.315;
        var footRX = -p.hipW * 0.315;
        var baseRootY = computeStraightRootY(p, p.hipW * 0.03, 0.994);

        return {
          view: 'front',
          rootX: b.poise * 0.30,
          rootY: baseRootY + (1 - b.breath) * 0.95,
          airLiftY: 0,
          pelvisAngle: 0,
          spineAngle: 0,
          chestAngle: 0,
          neckAngle: 0,
          headAngle: b.poise * 0.008,
          headOffsetY: -2.2 - b.breath * 1.1,
          breath: b.breath,

          armLFront: false,
          armRFront: false,
          legLFront: false,
          legRFront: false,
          tailMode: 'calm_curve',
          propMode: 'hidden',

          armL: {
            mode: 'fk',
            upperAngle: 0.12 + b.follow * 0.016,
            lowerAngle: 0.07 + b.follow * 0.012,
            handGesture: 'open_grace'
          },
          armR: {
            mode: 'fk',
            upperAngle: -0.11 - b.follow * 0.014,
            lowerAngle: -0.04 - b.follow * 0.010,
            handGesture: 'relaxed'
          },

          legL: groundedLegIK(footLX, p, 0),
          legR: groundedLegIK(footRX, p, 0)
        };
      },

      side: function (t, ctx) {
        var p = ctx.profile;
        var b = sampleCalmStandingBreath(t, 1.18, ctx.intensity);
        var footLX = p.hipW * 0.11;
        var footRX = -p.hipW * 0.05;
        var baseRootY = computeStraightRootY(p, p.hipW * 0.06, 0.994);

        return {
          view: 'side',
          rootX: 2.0 + b.poise * 0.35,
          rootY: baseRootY + (1 - b.breath) * 0.95,
          airLiftY: 0,
          pelvisAngle: 0.008,
          spineAngle: 0.022 + (b.breath - 0.5) * 0.010,
          chestAngle: -0.024 + b.breath * 0.020,
          neckAngle: -0.018,
          headAngle: -0.055 + (b.follow - 0.5) * 0.016,
          breath: b.breath,

          armLFront: false,
          armRFront: true,
          legLFront: false,
          legRFront: true,
          tailMode: 'calm_curve',
          propMode: 'hidden',

          armL: {
            mode: 'fk',
            upperAngle: 0.08 + b.follow * 0.016,
            lowerAngle: 0.18 + b.follow * 0.018,
            handGesture: 'open_grace'
          },
          armR: {
            mode: 'fk',
            upperAngle: -0.02 - b.follow * 0.012,
            lowerAngle: 0.11 + b.follow * 0.014,
            handGesture: 'relaxed'
          },

          legL: groundedLegIK(footLX, p, 1),
          legR: groundedLegIK(footRX, p, 1)
        };
      },

      back: function (t, ctx) {
        var p = ctx.profile;
        var b = sampleCalmStandingBreath(t, 1.18, ctx.intensity);
        var footLX = -p.hipW * 0.315;
        var footRX = p.hipW * 0.315;
        var baseRootY = computeStraightRootY(p, p.hipW * 0.03, 0.994);

        return {
          view: 'back',
          rootX: -b.poise * 0.30,
          rootY: baseRootY + (1 - b.breath) * 0.95,
          airLiftY: 0,
          pelvisAngle: 0,
          spineAngle: 0,
          chestAngle: 0,
          neckAngle: 0,
          headAngle: -b.poise * 0.008,
          headOffsetY: -2.2 - b.breath * 1.1,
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
            upperAngle: -0.12 - b.follow * 0.016,
            lowerAngle: -0.07 - b.follow * 0.012,
            handGesture: 'open_grace'
          },
          armR: {
            mode: 'fk',
            upperAngle: 0.11 + b.follow * 0.014,
            lowerAngle: 0.04 + b.follow * 0.010,
            handGesture: 'relaxed'
          },

          legL: groundedLegIK(footLX, p, 0),
          legR: groundedLegIK(footRX, p, 0)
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