/**
 * ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO (v6.4 / v6.6.1 Sync)
 * PHASE 2 — ACTION #10 (FINAL): actions/act_apsara_grace.js (v2.0 — True Nritya Grace)
 * ----------------------------------------------------------------------------
 * Hand-Crafted 4-View Classical Grace & Mountain Serenity Pack (`hero`, `front`, `side`, `back`):
 *  2 Poetic Mythological Variants (Episode 1 Part 1, Part 3 & Part 4 Ready!):
 *   1. `apsara_tribhanga_dance` — Swarglok Classical Tribhanga S-Curve Dance
 *                                 (Apsara Punjikasthala in Dev-Sabha!)
 *   2. `peak_serenity_breeze`   — Mountain Peak Wind-Kissed Serenity
 *                                 (Mata Anjana on dark monsoon Megh-Shikhar,
 *                                  delicately steadying her yellow-red silk pallu!)
 *
 * v2.0 Deep-Analysis Surgical Upgrades:
 *  1. Close-Footed Classical Stance & Vertical Pillar Legs Synced to v6.4 Hips:
 *     Eliminates 82–98px scissor-split shins in `hero` & `side` views!
 *  2. Continuous Blooming Alapadma Lotus Curve on `armR` in `apsara_tribhanga_dance`:
 *     Eliminates the sharp 93° `<` chicken-wing elbow & belly-crossing forearm;
 *     both angles share sign in `front`/`back` for silky outward-blooming transitions!
 *  3. Pure 3D-Foreshortened Anatomical FK in `peak_serenity_breeze`:
 *     Replaces 2-Bone IK chest target so `armR` holds the shoulder pallu with a
 *     relaxed low elbow and zero hairpin bicep fold!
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
  function computeStraightRootY(profile, maxFootDxFromHip, straightRatio) {
    var L = profile.thighLen + profile.shinLen;
    var targetReach = L * (straightRatio || 0.993);
    var dx = Math.min(Math.abs(maxFootDxFromHip || 0), targetReach * 0.35);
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
    var ph = t * (rate || 1.28);              // ~4.9s silky classical flow cycle
    var hipWave = Math.sin(ph) * k;
    var chestWave = Math.sin(ph - 0.45) * k;
    var armWave = Math.sin(ph - 0.85) * k;
    var wristWave = Math.sin(ph - 1.25) * k;
    var breath = Math.sin(t * 1.45) * 0.5 + 0.5;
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
      // VIEW 1: HERO 3/4 VIEW (CLOSE-FOOTED ODISSI TRIBHANGA & LOTUS ARCS!)
      // ----------------------------------------------------------------------
      hero: function (t, ctx) {
        var p = ctx.profile;
        var w = sampleNrityaFlow(t, 1.28, ctx.intensity);

        // Close-footed classical dance stance aligned under v6.4 Hero hip sockets!
        var footLX = p.hipW * 0.29;    // poised front half-toe
        var footRX = -p.hipW * 0.23;   // grounded supporting leg
        var baseRootY = computeStraightRootY(p, p.hipW * 0.08, 0.992);

        return {
          view: 'hero',
          rootX: -3.0 + w.hip * 2.2,
          rootY: baseRootY + 1.5 + (0.5 - w.hip * 0.5) * 2.0,
          airLiftY: 0,
          // Authentic Tribhanga 3-fold S-curve: Pelvis <-> Spine/Chest <-> Head!
          pelvisAngle: -0.065 + w.hip * 0.024,
          spineAngle: 0.090 + w.chest * 0.022,
          chestAngle: 0.036 + w.breath * 0.016,
          neckAngle: -0.040,
          headAngle: -0.085 + w.wrist * 0.028,
          breath: w.breath,

          armLFront: false,
          armRFront: true,
          legLFront: false,
          legRFront: true,
          tailMode: 'calm_curve',
          propMode: 'hidden',

          // Leading arm (`armL`): Heavenly arched overhead-forward Nritya lotus crescent!
          armL: {
            mode: 'fk',
            upperAngle: 1.72 + w.arm * 0.09,
            lowerAngle: 2.48 + w.wrist * 0.12,
            upperScale: 0.94,
            lowerScale: 0.90,
            handGesture: 'open_grace',
            handAngleOffset: -0.32 + w.wrist * 0.08
          },
          // Near foreground arm (`armR`): Graceful lower lotus poise beside hip/thigh
          // (leaves chest, waist & Kamarbandh 100% unobstructed!)
          armR: {
            mode: 'fk',
            upperAngle: -0.16 + w.arm * 0.06,
            lowerAngle: 0.48 + w.wrist * 0.11,
            upperScale: 0.94,
            lowerScale: 0.82,
            handGesture: 'open_grace',
            handAngleOffset: 0.22 - w.wrist * 0.08
          },

          legL: groundedLegIK(footLX, p, 1, {
            liftY: 5.5 + (0.5 + 0.5 * w.hip) * 2.5,
            footAngle: 0.22,
            heelLift: 0.65
          }),
          legR: groundedLegIK(footRX, p, 1, { footAngle: 0 })
        };
      },

      // ----------------------------------------------------------------------
      // VIEW 2: FRONT 0° VIEW (ICONIC AJANTA / ODISSI TRIBHANGA SCULPTURE!)
      // ----------------------------------------------------------------------
      front: function (t, ctx) {
        var p = ctx.profile;
        var w = sampleNrityaFlow(t, 1.28, ctx.intensity);

        var footLX = p.hipW * 0.33;    // poised half-toe (viewer's right +X)
        var footRX = -p.hipW * 0.28;   // grounded support leg (viewer's left -X)
        var baseRootY = computeStraightRootY(p, p.hipW * 0.06, 0.992);

        return {
          view: 'front',
          rootX: -3.5 + w.hip * 2.2,
          rootY: baseRootY + 1.5 + (0.5 - w.hip * 0.5) * 2.0,
          airLiftY: 0,
          pelvisAngle: -0.072 + w.hip * 0.026,
          spineAngle: 0.095 + w.chest * 0.024,
          chestAngle: 0.038 + w.chest * 0.016,
          neckAngle: -0.048,
          headAngle: -0.092 + w.wrist * 0.028,
          breath: w.breath,

          armLFront: true,
          armRFront: true,
          legLFront: true,
          legRFront: false,
          tailMode: 'calm_curve',
          propMode: 'hidden',

          // Viewer's right (`armL`): Classical Odissi overhead lotus-halo arc clear of face!
          // Same-sign positive angles (`+1.52 -> +2.54`) -> lifts smoothly outward-up!
          armL: {
            mode: 'fk',
            upperAngle: 1.52 + w.arm * 0.08,
            lowerAngle: 2.54 + w.wrist * 0.11,
            upperScale: 0.90,
            lowerScale: 0.86,
            handGesture: 'open_grace',
            handAngleOffset: -0.34 + w.wrist * 0.08
          },
          // Viewer's left (`armR`): Continuous outward-blooming Alapadma lotus curve!
          // Same-sign negative angles (`-0.22 -> -0.72`) -> ZERO `<` chicken-wing & ZERO belly crossing!
          armR: {
            mode: 'fk',
            upperAngle: -0.22 - w.arm * 0.06,
            lowerAngle: -0.72 - w.wrist * 0.11,
            upperScale: 0.92,
            lowerScale: 0.84,
            handGesture: 'open_grace',
            handAngleOffset: -0.36 - w.wrist * 0.08
          },

          legL: groundedLegIK(footLX, p, 0, {
            liftY: 5.0 + (0.5 + 0.5 * w.hip) * 2.5,
            thighScale: 0.96,
            shinScale: 0.95,
            footScale: 1.07,
            heelLift: 0.60
          }),
          legR: groundedLegIK(footRX, p, 0, { footScale: 0.98 })
        };
      },

      // ----------------------------------------------------------------------
      // VIEW 3: SIDE 90° PROFILE DANCE SILHOUETTE (ZERO SCISSOR SPLIT!)
      // ----------------------------------------------------------------------
      side: function (t, ctx) {
        var p = ctx.profile;
        var w = sampleNrityaFlow(t, 1.28, ctx.intensity);

        var footLX = p.hipW * 0.15;
        var footRX = -p.hipW * 0.04;
        var baseRootY = computeStraightRootY(p, p.hipW * 0.09, 0.992);

        return {
          view: 'side',
          rootX: -2.0 + w.hip * 1.8,
          rootY: baseRootY + 1.5 + (0.5 - w.hip * 0.5) * 2.0,
          airLiftY: 0,
          pelvisAngle: -0.045 + w.hip * 0.020,
          spineAngle: 0.065 + w.chest * 0.020,
          chestAngle: -0.038 + w.breath * 0.018,
          neckAngle: -0.025,
          headAngle: -0.055 + w.wrist * 0.028,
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
            upperAngle: 1.76 + w.arm * 0.09,
            lowerAngle: 2.44 + w.wrist * 0.12,
            upperScale: 0.94,
            lowerScale: 0.92,
            handGesture: 'open_grace',
            handAngleOffset: -0.28 + w.wrist * 0.08
          },
          // Near arm trailing poetically in graceful lower lotus curve
          armR: {
            mode: 'fk',
            upperAngle: -0.32 + w.arm * 0.07,
            lowerAngle: 0.62 + w.wrist * 0.12,
            upperScale: 0.94,
            lowerScale: 0.90,
            handGesture: 'open_grace',
            handAngleOffset: 0.20 - w.wrist * 0.08
          },

          legL: groundedLegIK(footLX, p, 1, {
            liftY: 5.5 + (0.5 + 0.5 * w.hip) * 2.5,
            footAngle: 0.22,
            heelLift: 0.65
          }),
          legR: groundedLegIK(footRX, p, 1, { footAngle: 0 })
        };
      },

      // ----------------------------------------------------------------------
      // VIEW 4: BACK 180° VIEW (GRACEFUL SWARGLOK BACK SILHOUETTE!)
      // ----------------------------------------------------------------------
      back: function (t, ctx) {
        var p = ctx.profile;
        var w = sampleNrityaFlow(t, 1.28, ctx.intensity);

        var footLX = -p.hipW * 0.33;   // viewer's left (-X) poised foot
        var footRX = p.hipW * 0.28;    // viewer's right (+X) grounded support foot
        var baseRootY = computeStraightRootY(p, p.hipW * 0.06, 0.992);

        return {
          view: 'back',
          rootX: 3.5 - w.hip * 2.2,
          rootY: baseRootY + 1.5 + (0.5 - w.hip * 0.5) * 2.0,
          airLiftY: 0,
          pelvisAngle: 0.072 - w.hip * 0.026,
          spineAngle: -0.095 - w.chest * 0.024,
          chestAngle: -0.038 - w.chest * 0.016,
          neckAngle: 0.048,
          headAngle: 0.092 - w.wrist * 0.026,
          breath: w.breath,

          armLFront: false,
          armRFront: false,
          legLFront: false,
          legRFront: false,
          hairOverBack: true,
          tailOverBack: true,
          tailMode: 'calm_curve',
          propMode: 'hidden',

          // Viewer's left (`armL`, -X): Same-sign negative angles (`-1.52 -> -2.54`)
          armL: {
            mode: 'fk',
            upperAngle: -1.52 - w.arm * 0.08,
            lowerAngle: -2.54 - w.wrist * 0.11,
            upperScale: 0.90,
            lowerScale: 0.86,
            handGesture: 'open_grace',
            handAngleOffset: 0.34
          },
          // Viewer's right (`armR`, +X): Same-sign positive blooming lotus curve (`+0.22 -> +0.72`)
          armR: {
            mode: 'fk',
            upperAngle: 0.22 + w.arm * 0.06,
            lowerAngle: 0.72 + w.wrist * 0.11,
            upperScale: 0.92,
            lowerScale: 0.84,
            handGesture: 'open_grace',
            handAngleOffset: 0.36
          },

          legL: groundedLegIK(footLX, p, 0, {
            liftY: 5.0 + (0.5 + 0.5 * w.hip) * 2.5,
            thighScale: 0.96,
            shinScale: 0.95,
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
        var w = sampleNrityaFlow(t, 1.15, ctx.intensity);

        // Tall vertical pillar legs directly beneath v6.4 Hero hip sockets!
        var footLX = p.hipW * 0.255;
        var footRX = -p.hipW * 0.245;
        var baseRootY = computeStraightRootY(p, p.hipW * 0.05, 0.994);

        return {
          view: 'hero',
          rootX: 1.5 + w.hip * 0.6,
          rootY: baseRootY + (1 - w.breath) * 0.9,
          airLiftY: 0,
          pelvisAngle: -0.012 + w.hip * 0.008,
          spineAngle: 0.016 + w.chest * 0.010,
          chestAngle: -0.022 + w.breath * 0.016,
          neckAngle: -0.018,
          headAngle: -0.055 + w.wrist * 0.016,  // serene gaze lifted toward mountain breeze!
          breath: w.breath,

          armLFront: false,
          armRFront: true,
          legLFront: false,
          legRFront: true,
          tailMode: 'calm_curve',
          propMode: 'hidden',

          // Leading arm (`armL`): relaxed graceful palm lightly catching cool mountain air
          armL: {
            mode: 'fk',
            upperAngle: 0.22 + w.arm * 0.035,
            lowerAngle: 0.48 + w.wrist * 0.045,
            upperScale: 0.96,
            lowerScale: 0.94,
            handGesture: 'open_grace',
            handAngleOffset: -0.10
          },
          // Near arm (`armR`): Pure 3D-foreshortened FK with relaxed low elbow (-78, -412)
          // and forearm rising gracefully to steady her yellow-red silk pallu near shoulder!
          armR: {
            mode: 'fk',
            upperAngle: -0.10 - w.arm * 0.018,
            lowerAngle: 2.22 + w.wrist * 0.028,
            upperScale: 0.88,
            lowerScale: 0.80,
            handGesture: 'hold_cloth',
            handAngleOffset: 0.45
          },

          legL: groundedLegIK(footLX, p, 1),
          legR: groundedLegIK(footRX, p, 1)
        };
      },

      front: function (t, ctx) {
        var p = ctx.profile;
        var w = sampleNrityaFlow(t, 1.15, ctx.intensity);
        var footLX = p.hipW * 0.305;
        var footRX = -p.hipW * 0.305;
        var baseRootY = computeStraightRootY(p, p.hipW * 0.03, 0.994);

        return {
          view: 'front',
          rootX: w.hip * 0.5,
          rootY: baseRootY + (1 - w.breath) * 0.9,
          airLiftY: 0,
          pelvisAngle: -0.015 + w.hip * 0.008,
          spineAngle: 0.018 + w.chest * 0.008,
          chestAngle: 0.008 + w.chest * 0.006,
          neckAngle: -0.010,
          headAngle: -0.022 + w.wrist * 0.014,
          headOffsetY: -2.0 - w.breath * 1.0,
          breath: w.breath,

          armLFront: false,
          armRFront: true,
          legLFront: false,
          legRFront: false,
          tailMode: 'calm_curve',
          propMode: 'hidden',

          // Viewer's right (`armL`): open palm feeling the cool mountain breeze (+0.16 -> +0.34)
          armL: {
            mode: 'fk',
            upperAngle: 0.16 + w.arm * 0.028,
            lowerAngle: 0.34 + w.wrist * 0.036,
            upperScale: 0.94,
            lowerScale: 0.90,
            handGesture: 'open_grace',
            handAngleOffset: 0.14
          },
          // Viewer's left (`armR`): Pure FK holding silk pallu over left collarbone/shoulder!
          armR: {
            mode: 'fk',
            upperAngle: -0.16 - w.arm * 0.018,
            lowerAngle: 2.26 + w.wrist * 0.026,
            upperScale: 0.86,
            lowerScale: 0.76,
            handGesture: 'hold_cloth',
            handAngleOffset: 0.48
          },

          legL: groundedLegIK(footLX, p, 0),
          legR: groundedLegIK(footRX, p, 0)
        };
      },

      side: function (t, ctx) {
        var p = ctx.profile;
        var w = sampleNrityaFlow(t, 1.15, ctx.intensity);
        var footLX = p.hipW * 0.09;
        var footRX = -p.hipW * 0.04;
        var baseRootY = computeStraightRootY(p, p.hipW * 0.05, 0.994);

        return {
          view: 'side',
          rootX: 1.5 + w.hip * 0.5,
          rootY: baseRootY + (1 - w.breath) * 0.9,
          airLiftY: 0,
          pelvisAngle: -0.010,
          spineAngle: 0.018 + w.chest * 0.010,
          chestAngle: -0.024 + w.breath * 0.018,
          neckAngle: -0.020,
          headAngle: -0.064 + w.wrist * 0.018,
          breath: w.breath,

          armLFront: false,
          armRFront: true,
          legLFront: false,
          legRFront: true,
          tailMode: 'calm_curve',
          propMode: 'hidden',

          armL: {
            mode: 'fk',
            upperAngle: 0.22 + w.arm * 0.032,
            lowerAngle: 0.52 + w.wrist * 0.040,
            upperScale: 0.96,
            lowerScale: 0.94,
            handGesture: 'open_grace'
          },
          armR: {
            mode: 'fk',
            upperAngle: -0.06 - w.arm * 0.016,
            lowerAngle: 2.16 + w.wrist * 0.026,
            upperScale: 0.88,
            lowerScale: 0.82,
            handGesture: 'hold_cloth',
            handAngleOffset: 0.45
          },

          legL: groundedLegIK(footLX, p, 1),
          legR: groundedLegIK(footRX, p, 1)
        };
      },

      back: function (t, ctx) {
        var p = ctx.profile;
        var w = sampleNrityaFlow(t, 1.15, ctx.intensity);
        var footLX = -p.hipW * 0.305;
        var footRX = p.hipW * 0.305;
        var baseRootY = computeStraightRootY(p, p.hipW * 0.03, 0.994);

        return {
          view: 'back',
          rootX: -w.hip * 0.5,
          rootY: baseRootY + (1 - w.breath) * 0.9,
          airLiftY: 0,
          pelvisAngle: 0.015 - w.hip * 0.008,
          spineAngle: -0.018 - w.chest * 0.008,
          chestAngle: -0.008 - w.chest * 0.006,
          neckAngle: 0.010,
          headAngle: 0.020 - w.wrist * 0.012,
          headOffsetY: -2.0 - w.breath * 1.0,
          breath: w.breath,

          armLFront: false,
          armRFront: false,
          legLFront: false,
          legRFront: false,
          hairOverBack: true,
          tailOverBack: true,
          tailMode: 'calm_curve',
          propMode: 'hidden',

          // Viewer's left (`armL`, -X): open graceful breeze-catching arm (-0.16 -> -0.34)
          armL: {
            mode: 'fk',
            upperAngle: -0.16 - w.arm * 0.028,
            lowerAngle: -0.34 - w.wrist * 0.036,
            upperScale: 0.94,
            lowerScale: 0.90,
            handGesture: 'open_grace'
          },
          // Viewer's right (`armR`, +X): pallu-holding arm folded cleanly BEHIND right shoulder!
          armR: {
            mode: 'fk',
            upperAngle: 0.16 + w.arm * 0.018,
            lowerAngle: -2.26 - w.wrist * 0.024,
            upperScale: 0.84,
            lowerScale: 0.68,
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