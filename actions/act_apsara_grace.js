/**
 * ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO (v6.3 Sync)
 * PHASE 2 — ACTION #10 (FINAL): actions/act_apsara_grace.js
 * ----------------------------------------------------------------------------
 * Hand-Crafted 4-View Classical Grace & Mountain Serenity Pack (`hero`, `front`, `side`, `back`):
 *  2 Poetic Mythological Variants (Episode 1 Part 1, Part 3 & Part 4 Ready!):
 *   1. `apsara_tribhanga_dance` — Swarglok Classical Tribhanga S-Curve Dance
 *                                 (Apsara Punjikasthala in Dev-Sabha!)
 *   2. `peak_serenity_breeze`   — Mountain Peak Wind-Kissed Serenity
 *                                 (Mata Anjana on dark monsoon Megh-Shikhar,
 *                                  delicately steadying her yellow-red silk pallu!)
 *
 * Technical & Anatomical Guarantees:
 *  - Authentic Tribhanga 3-fold S-curve (`pelvis` <-> `chest` <-> `head`) with
 *    silky phase-lagged wrist & arm flow (ZERO robotic snapping!).
 *  - Tall grounded stance aligned to `rig_skeleton.js` v6.3 tucked hip sockets
 *    (`bendDir: 0` in Front & Back -> ZERO crab/frog knees!).
 *  - Strict Back-View Depth Law: `armLFront: false, armRFront: false`,
 *    `hairOverBack: true`, `tailOverBack: true`!
 * ============================================================================
 */
(function (global) {
  'use strict';

  var STUDIO = global.UNTOLD_STUDIO;
  if (!STUDIO || !STUDIO.ActionManager || !STUDIO.RigSkeleton) {
    throw new Error('UNTOLD_STUDIO: core modules must be loaded before actions/act_apsara_grace.js');
  }
  var M = STUDIO.MathKit;

  // ==========================================================================
  // SHARED CLASSICAL GRACE & GROUNDING HELPERS
  // ==========================================================================
  function computeStraightRootY(profile, maxFootDx, straightRatio) {
    var L = profile.thighLen + profile.shinLen;
    var targetReach = L * (straightRatio || 0.991);
    var dx = Math.min(Math.abs(maxFootDx || 0), targetReach * 0.40);
    var dyNeed = Math.sqrt(Math.max(1, targetReach * targetReach - dx * dx));
    return Math.max(1.5, (L * 0.992) - dyNeed);
  }

  function groundedLegIK(footX, profile, bendDir, opts) {
    var o = opts || {};
    return {
      mode: 'ik',
      targetX: footX,
      targetY: -profile.ankleH - (o.liftY || 0),
      bendDir: bendDir,
      thighScale: o.thighScale !== undefined ? o.thighScale : 1.0,
      shinScale: o.shinScale !== undefined ? o.shinScale : 1.0,
      footScale: o.footScale !== undefined ? o.footScale : 1.0,
      footAngle: o.footAngle || 0,
      heelLift: o.heelLift || 0,
      grounded: !(o.liftY > 4)
    };
  }

  /**
   * Smooth hypnotic Swarglok Nritya rhythm with cascading anatomical phase-lag
   * (hips -> torso -> shoulders -> elbows -> delicate mudra wrists!).
   */
  function sampleNrityaFlow(t, rate, intensity) {
    var k = M.clamp(intensity !== undefined ? intensity : 1.0, 0.25, 1.4);
    var ph = t * (rate || 1.32);              // ~4.75s silky classical flow cycle
    var hipWave = Math.sin(ph) * k;
    var chestWave = Math.sin(ph - 0.45) * k;
    var armWave = Math.sin(ph - 0.85) * k;
    var wristWave = Math.sin(ph - 1.25) * k;
    var breath = Math.sin(t * 1.48) * 0.5 + 0.5;
    return {
      hip: hipWave,
      chest: chestWave,
      arm: armWave,
      wrist: wristWave,
      breath: breath,
      k: k
    };
  }

  // ==========================================================================
  // VARIANT 1: `apsara_tribhanga_dance` — SWARGLOK CLASSICAL TRIBHANGA DANCE
  // ==========================================================================
  var APSARA_TRIBHANGA_DANCE = {
    label: 'Apsara Classical Tribhanga Dance (Swarglok)',
    views: {
      // ----------------------------------------------------------------------
      // VIEW 1: HERO 3/4 VIEW (AJANTA CELESTIAL LOTUS ARC!)
      // ----------------------------------------------------------------------
      hero: function (t, ctx) {
        var p = ctx.profile;
        var w = sampleNrityaFlow(t, 1.32, ctx.intensity);

        var footLX = p.hipW * 0.62;
        var footRX = -p.hipW * 0.34;
        var baseRootY = computeStraightRootY(p, p.hipW * 0.28, 0.986);

        return {
          view: 'hero',
          rootX: -6 + w.hip * 4.5,
          rootY: baseRootY + 2.5 + (0.5 - w.hip * 0.5) * 3.5,
          airLiftY: 0,
          // Classic Tribhanga 3-fold S-curve: Pelvis <-> Spine/Chest <-> Head!
          pelvisAngle: -0.075 + w.hip * 0.032,
          spineAngle: 0.105 + w.chest * 0.030,
          chestAngle: 0.045 + w.breath * 0.020,
          neckAngle: -0.045,
          headAngle: -0.095 + w.wrist * 0.038,
          breath: w.breath,

          armLFront: false,
          armRFront: true,
          legLFront: false,
          legRFront: true,
          tailMode: 'calm_curve',
          propMode: 'hidden',

          // Leading far arm (`armL`): Heavenly arched overhead-forward Nritya lotus crescent!
          armL: {
            mode: 'fk',
            upperAngle: 1.90 + w.arm * 0.11,
            lowerAngle: 2.56 + w.wrist * 0.14,
            upperScale: 0.95,
            lowerScale: 0.92,
            handGesture: 'open_grace',
            handAngleOffset: -0.34 + w.wrist * 0.10
          },
          // Near foreground arm (`armR`): Flowing graceful Alapadma sweep across waist/rib!
          armR: {
            mode: 'fk',
            upperAngle: -0.34 + w.arm * 0.09,
            lowerAngle: 1.18 + w.wrist * 0.15,
            upperScale: 0.96,
            lowerScale: 0.94,
            handGesture: 'open_grace',
            handAngleOffset: 0.24 - w.wrist * 0.10
          },

          // Poised dancer's front foot (gentle raised heel!) + grounded back support foot
          legL: groundedLegIK(footLX, p, 1, {
            liftY: 4.5 + (0.5 + 0.5 * w.hip) * 3.5,
            footAngle: 0.22,
            heelLift: 0.65
          }),
          legR: groundedLegIK(footRX, p, 1, { footAngle: 0 })
        };
      },

      // ----------------------------------------------------------------------
      // VIEW 2: FRONT VIEW (ICONIC TEMPLE SCULPTURE TRIBHANGA S-CURVE!)
      // ----------------------------------------------------------------------
      front: function (t, ctx) {
        var p = ctx.profile;
        var w = sampleNrityaFlow(t, 1.32, ctx.intensity);

        // Aligned neatly beneath v6.3 tucked hips (`bendDir: 0` -> ZERO crab knees!)
        var footLX = p.hipW * 0.36;    // poised front half-toe (viewer's right +X)
        var footRX = -p.hipW * 0.28;   // graceful grounded weight leg (viewer's left -X)
        var baseRootY = computeStraightRootY(p, p.hipW * 0.12, 0.988);

        return {
          view: 'front',
          rootX: -7 + w.hip * 4.5,
          rootY: baseRootY + 2.0 + (0.5 - w.hip * 0.5) * 3.0,
          airLiftY: 0,
          // Authentic Front-View Tribhanga hip-sway & opposite head grace!
          pelvisAngle: -0.085 + w.hip * 0.036,
          spineAngle: 0.110 + w.chest * 0.032,
          chestAngle: 0.045 + w.chest * 0.020,
          neckAngle: -0.055,
          headAngle: -0.105 + w.wrist * 0.035,
          breath: w.breath,

          armLFront: true,
          armRFront: true,
          legLFront: true,
          legRFront: false,
          tailMode: 'calm_curve',
          propMode: 'hidden',

          // Viewer's right (`armL`): Classical Odissi overhead lotus-halo arc clear of face!
          armL: {
            mode: 'fk',
            upperAngle: 1.66 + w.arm * 0.10,
            lowerAngle: 2.62 + w.wrist * 0.13,
            upperScale: 0.92,
            lowerScale: 0.88,
            handGesture: 'open_grace',
            handAngleOffset: -0.36 + w.wrist * 0.10
          },
          // Viewer's left (`armR`): Flowing graceful waist-level dance mudra!
          armR: {
            mode: 'fk',
            upperAngle: -0.50 + w.arm * 0.08,
            lowerAngle: 1.12 + w.wrist * 0.14,
            upperScale: 0.90,
            lowerScale: 0.86,
            handGesture: 'open_grace',
            handAngleOffset: 0.26 - w.wrist * 0.10
          },

          // Strictly bendDir: 0 -> graceful poised front foot with 0.00% crab knees!
          legL: groundedLegIK(footLX, p, 0, {
            liftY: 4.0 + (0.5 + 0.5 * w.hip) * 3.0,
            thighScale: 0.95,
            shinScale: 0.94,
            footScale: 1.08,
            heelLift: 0.60
          }),
          legR: groundedLegIK(footRX, p, 0, { footScale: 0.98 })
        };
      },

      // ----------------------------------------------------------------------
      // VIEW 3: SIDE 90° PROFILE DANCE SILHOUETTE
      // ----------------------------------------------------------------------
      side: function (t, ctx) {
        var p = ctx.profile;
        var w = sampleNrityaFlow(t, 1.32, ctx.intensity);

        var footLX = p.hipW * 0.58;
        var footRX = -p.hipW * 0.28;
        var baseRootY = computeStraightRootY(p, p.hipW * 0.30, 0.986);

        return {
          view: 'side',
          rootX: -4 + w.hip * 4.0,
          rootY: baseRootY + 2.5 + (0.5 - w.hip * 0.5) * 3.0,
          airLiftY: 0,
          pelvisAngle: -0.055 + w.hip * 0.028,
          spineAngle: 0.080 + w.chest * 0.026,
          chestAngle: -0.045 + w.breath * 0.022,
          neckAngle: -0.030,
          headAngle: -0.065 + w.wrist * 0.036,
          breath: w.breath,

          armLFront: false,
          armRFront: true,
          legLFront: false,
          legRFront: true,
          tailMode: 'calm_curve',
          propMode: 'hidden',

          // Leading arm lifted in celestial lotus curve forward-up
          armL: {
            mode: 'fk',
            upperAngle: 1.82 + w.arm * 0.11,
            lowerAngle: 2.48 + w.wrist * 0.14,
            upperScale: 0.96,
            lowerScale: 0.94,
            handGesture: 'open_grace',
            handAngleOffset: -0.30 + w.wrist * 0.10
          },
          // Near arm trailing poetically low-curved beside waist
          armR: {
            mode: 'fk',
            upperAngle: -0.46 + w.arm * 0.09,
            lowerAngle: 0.82 + w.wrist * 0.14,
            upperScale: 0.96,
            lowerScale: 0.94,
            handGesture: 'open_grace',
            handAngleOffset: 0.22 - w.wrist * 0.10
          },

          legL: groundedLegIK(footLX, p, 1, {
            liftY: 4.5 + (0.5 + 0.5 * w.hip) * 3.5,
            footAngle: 0.24,
            heelLift: 0.65
          }),
          legR: groundedLegIK(footRX, p, 1, { footAngle: 0 })
        };
      },

      // ----------------------------------------------------------------------
      // VIEW 4: BACK VIEW (GRACEFUL SWARGLOK BACK SILHOUETTE — STRICT DEPTH!)
      // ----------------------------------------------------------------------
      back: function (t, ctx) {
        var p = ctx.profile;
        var w = sampleNrityaFlow(t, 1.32, ctx.intensity);

        var footLX = -p.hipW * 0.36;   // viewer's left (-X) poised foot
        var footRX = p.hipW * 0.28;    // viewer's right (+X) grounded support foot
        var baseRootY = computeStraightRootY(p, p.hipW * 0.12, 0.988);

        return {
          view: 'back',
          rootX: 7 - w.hip * 4.5,
          rootY: baseRootY + 2.0 + (0.5 - w.hip * 0.5) * 3.0,
          airLiftY: 0,
          pelvisAngle: 0.085 - w.hip * 0.036,
          spineAngle: -0.110 - w.chest * 0.032,
          chestAngle: -0.045 - w.chest * 0.020,
          neckAngle: 0.055,
          headAngle: 0.105 - w.wrist * 0.032,
          breath: w.breath,

          // STRICT BACK DEPTH LAW + Silky hair sweeping across back!
          armLFront: false,
          armRFront: false,
          legLFront: false,
          legRFront: false,
          hairOverBack: true,
          tailOverBack: true,
          tailMode: 'calm_curve',
          propMode: 'hidden',

          // Viewer's left (`armL`): Classical curved overhead arc clear outside left shoulder!
          armL: {
            mode: 'fk',
            upperAngle: -1.66 - w.arm * 0.10,
            lowerAngle: -2.62 - w.wrist * 0.13,
            upperScale: 0.92,
            lowerScale: 0.88,
            handGesture: 'open_grace',
            handAngleOffset: 0.34
          },
          // Viewer's right (`armR`): Graceful waist-front sweep hidden cleanly BEHIND torso!
          armR: {
            mode: 'fk',
            upperAngle: 0.46 - w.arm * 0.08,
            lowerAngle: -1.04 - w.wrist * 0.12,
            upperScale: 0.86,
            lowerScale: 0.72,
            handGesture: 'open_grace'
          },

          legL: groundedLegIK(footLX, p, 0, {
            liftY: 4.0 + (0.5 + 0.5 * w.hip) * 3.0,
            thighScale: 0.95,
            shinScale: 0.94,
            footScale: 0.94
          }),
          legR: groundedLegIK(footRX, p, 0, { footScale: 1.02 })
        };
      }
    }
  };

  // ==========================================================================
  // VARIANT 2: `peak_serenity_breeze` — MEGH-SHIKHAR SERENITY (ANJANA PART 4!)
  // ==========================================================================
  var PEAK_SERENITY_BREEZE = {
    label: 'Mountain Peak Serenity (Megh-Shikhar Breeze)',
    views: {
      hero: function (t, ctx) {
        var p = ctx.profile;
        // Ultra-calm poetic mountain-breeze breathing (~5.3s cycle)
        var w = sampleNrityaFlow(t, 1.18, ctx.intensity);
        var footLX = p.hipW * 0.52;
        var footRX = -p.hipW * 0.42;
        var baseRootY = computeStraightRootY(p, p.hipW * 0.22, 0.990);

        return {
          view: 'hero',
          rootX: 3.0 + w.hip * 2.0,
          rootY: baseRootY + (1 - w.breath) * 1.1,
          airLiftY: 0,
          pelvisAngle: -0.02 + w.hip * 0.012,
          spineAngle: 0.02 + w.chest * 0.014,
          chestAngle: -0.025 + w.breath * 0.020,
          neckAngle: -0.020,
          // Gently lifted chin & serene gaze toward cool sky & valley breeze!
          headAngle: -0.062 + w.wrist * 0.020,
          breath: w.breath,

          armLFront: false,
          armRFront: true,
          legLFront: false,
          legRFront: true,
          tailMode: 'calm_curve',
          propMode: 'hidden',

          // Far arm (`armL`): relaxed graceful palm lightly catching cool mountain air
          armL: {
            mode: 'fk',
            upperAngle: 0.24 + w.arm * 0.04,
            lowerAngle: 0.46 + w.wrist * 0.05,
            handGesture: 'open_grace',
            handAngleOffset: -0.08
          },
          // Near right arm (`armR`): delicately steadying fluttering yellow-red silk pallu near shoulder!
          armR: {
            mode: 'ik',
            targetAnchor: 'chest',
            targetRelX: p.chestW * 0.10,
            targetRelY: -12 + w.wrist * 3.0,
            bendDir: -1,
            upperScale: 0.95,
            lowerScale: 0.94,
            handGesture: 'hold_cloth',
            handAngleOffset: 0.22
          },

          legL: groundedLegIK(footLX, p, 1),
          legR: groundedLegIK(footRX, p, 1)
        };
      },

      front: function (t, ctx) {
        var p = ctx.profile;
        var w = sampleNrityaFlow(t, 1.18, ctx.intensity);
        var footLX = p.hipW * 0.32;
        var footRX = -p.hipW * 0.30;
        var baseRootY = computeStraightRootY(p, p.hipW * 0.06, 0.992);

        return {
          view: 'front',
          rootX: w.hip * 1.8,
          rootY: baseRootY + (1 - w.breath) * 1.1,
          airLiftY: 0,
          pelvisAngle: -0.025 + w.hip * 0.012,
          spineAngle: 0.025 + w.chest * 0.012,
          chestAngle: 0.012 + w.chest * 0.008,
          neckAngle: -0.012,
          headAngle: -0.028 + w.wrist * 0.018,
          headOffsetY: -2.2 - w.breath * 1.0,
          breath: w.breath,

          armLFront: false,
          armRFront: true,
          legLFront: false,
          legRFront: false,
          tailMode: 'calm_curve',
          propMode: 'hidden',

          // Viewer's right (`armL`): relaxed open palm gently feeling breeze
          armL: {
            mode: 'fk',
            upperAngle: 0.20 + w.arm * 0.032,
            lowerAngle: 0.28 + w.wrist * 0.038,
            handGesture: 'open_grace'
          },
          // Viewer's left (`armR`): gracefully holding silk pallu over left collarbone/shoulder
          armR: {
            mode: 'ik',
            targetAnchor: 'chest',
            targetRelX: -p.chestW * 0.22,
            targetRelY: -14 + w.wrist * 2.8,
            bendDir: -1,
            upperScale: 0.88,
            lowerScale: 0.84,
            handGesture: 'hold_cloth',
            handAngleOffset: 0.30
          },

          legL: groundedLegIK(footLX, p, 0),
          legR: groundedLegIK(footRX, p, 0)
        };
      },

      side: function (t, ctx) {
        var p = ctx.profile;
        var w = sampleNrityaFlow(t, 1.18, ctx.intensity);
        var footLX = p.hipW * 0.44;
        var footRX = -p.hipW * 0.36;
        var baseRootY = computeStraightRootY(p, p.hipW * 0.24, 0.990);

        return {
          view: 'side',
          rootX: 2.5 + w.hip * 1.8,
          rootY: baseRootY + (1 - w.breath) * 1.1,
          airLiftY: 0,
          pelvisAngle: -0.015,
          spineAngle: 0.022 + w.chest * 0.014,
          chestAngle: -0.028 + w.breath * 0.022,
          neckAngle: -0.022,
          headAngle: -0.072 + w.wrist * 0.022,
          breath: w.breath,

          armLFront: false,
          armRFront: true,
          legLFront: false,
          legRFront: true,
          tailMode: 'calm_curve',
          propMode: 'hidden',

          armL: {
            mode: 'fk',
            upperAngle: 0.16 + w.arm * 0.036,
            lowerAngle: 0.38 + w.wrist * 0.044,
            handGesture: 'open_grace'
          },
          armR: {
            mode: 'ik',
            targetAnchor: 'chest',
            targetRelX: p.chestW * 0.32,
            targetRelY: -12 + w.wrist * 2.8,
            bendDir: -1,
            upperScale: 0.95,
            lowerScale: 0.94,
            handGesture: 'hold_cloth',
            handAngleOffset: 0.26
          },

          legL: groundedLegIK(footLX, p, 1),
          legR: groundedLegIK(footRX, p, 1)
        };
      },

      back: function (t, ctx) {
        var p = ctx.profile;
        var w = sampleNrityaFlow(t, 1.18, ctx.intensity);
        var footLX = -p.hipW * 0.32;
        var footRX = p.hipW * 0.30;
        var baseRootY = computeStraightRootY(p, p.hipW * 0.06, 0.992);

        return {
          view: 'back',
          rootX: -w.hip * 1.8,
          rootY: baseRootY + (1 - w.breath) * 1.1,
          airLiftY: 0,
          pelvisAngle: 0.025 - w.hip * 0.012,
          spineAngle: -0.025 - w.chest * 0.012,
          chestAngle: -0.012 - w.chest * 0.008,
          neckAngle: 0.012,
          headAngle: 0.025 - w.wrist * 0.016,
          headOffsetY: -2.2 - w.breath * 1.0,
          breath: w.breath,

          // STRICT BACK DEPTH LAW: Pallu-holding hand cleanly BEHIND shoulder/torso!
          armLFront: false,
          armRFront: false,
          legLFront: false,
          legRFront: false,
          hairOverBack: true,
          tailOverBack: true,
          tailMode: 'calm_curve',
          propMode: 'hidden',

          // Viewer's left (`armL`): open graceful breeze-catching arm
          armL: {
            mode: 'fk',
            upperAngle: -0.20 - w.arm * 0.032,
            lowerAngle: -0.28 - w.wrist * 0.038,
            handGesture: 'open_grace'
          },
          // Viewer's right (`armR`): outer elbow hint of pallu-holding arm BEHIND torso!
          armR: {
            mode: 'fk',
            upperAngle: 0.24 + w.arm * 0.024,
            lowerAngle: -2.42,
            upperScale: 0.84,
            lowerScale: 0.66,
            handGesture: 'hold_cloth'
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
  STUDIO.ActionManager.register('apsara_grace', {
    label: 'Apsara Grace & Serenity',
    category: 'dance',
    defaultVariant: 'apsara_tribhanga_dance',
    aliases: ['apsara', 'tribhanga', 'dance', 'serenity', 'peak_breeze'],
    variants: {
      apsara_tribhanga_dance: APSARA_TRIBHANGA_DANCE,
      peak_serenity_breeze: PEAK_SERENITY_BREEZE
    }
  });
})(window);