/**
 * ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO (v6.3 Sync)
 * PHASE 2 — ACTION #5: actions/act_meditating.js
 * ----------------------------------------------------------------------------
 * Hand-Crafted 4-View Yogic Padmasana Meditation Pack (`hero`, `front`, `side`, `back`):
 *  2 Authentic Mythological Variants (Ultra-Calm Slow Pranayama Breathing):
 *   1. `meditate_chin_mudra` — Classic Padmasana with Chin Mudra on Knees
 *                              (Episode 1 Samudra Tat Silent Mahabali Hanuman!)
 *   2. `meditate_dhyana_lap` — Deep Tapasya with Cupped Dhyana Mudra in Lap
 *
 * Technical & Anatomical Guarantees:
 *  - Floor-Flush Padmasana Grounding: Pelvis sits at exact `-(74 * scale)` so
 *    lotus lap & folded knees rest directly on 3D ground (`y = 0.000m`) across
 *    ALL 7 proportion profiles!
 *  - SIDE PADMASANA LAW: In `side` view, BOTH folded knees extend strictly
 *    FORWARD (`+X`) — NEVER sticking out behind the back!
 *  - STRICT BACK DEPTH LAW: In `back` view, `armLFront: false, armRFront: false`
 *    (hands NEVER draw on spine!), `hairOverBack: true`, `tailOverBack: true`!
 *  - Smooth continuous ~6.0s–6.8s Pranayama breath (ZERO sudden jumps!).
 * ============================================================================
 */
(function (global) {
  'use strict';

  var STUDIO = global.UNTOLD_STUDIO;
  if (!STUDIO || !STUDIO.ActionManager || !STUDIO.RigSkeleton) {
    throw new Error('UNTOLD_STUDIO: core modules must be loaded before actions/act_meditating.js');
  }
  var M = STUDIO.MathKit;

  // ==========================================================================
  // SHARED PADMASANA BIOMECHANICS & PRANAYAMA BREATHING HELPERS
  // ==========================================================================

  /**
   * Computes exact pelvis `rootY` so Padmasana lotus drape & folded knees sit
   * dead-flush on floor (`y = 0`) across ALL 7 proportion profiles.
   */
  function computePadmasanaRootY(profile) {
    var targetPelvisY = -(74 * (profile.scale || 1.0));
    return targetPelvisY - profile.standingPelvisY;
  }

  /**
   * Ultra-serene, deep yogic Pranayama breath (6.0s–6.8s cycle).
   * Smooth C-infinity harmonics with natural stillness at inhale/exhale peaks.
   */
  function samplePranayamaBreath(t, rate, intensity) {
    var k = M.clamp(intensity !== undefined ? intensity : 1.0, 0.25, 1.4);
    var ph = t * (rate || 1.05);              // ~6.0s calm yogic breath
    var raw = Math.sin(ph) * 0.5 + 0.5;
    var breath = raw * raw * (3 - 2 * raw);   // smooth serene pause at top/bottom
    var follow = Math.sin(ph - 0.65) * 0.5 + 0.5;
    var microSway = Math.sin(t * 0.42) * 0.65 * k;
    return { breath: breath, follow: follow, sway: microSway, k: k };
  }

  /**
   * Explicit 4-view folded Padmasana legs tucked cleanly inside & right along
   * the sculpted `padmasanaView` silk lap (ZERO dangling shins below `y = 0`!).
   */
  function buildPadmasanaLegs(view) {
    if (view === 'front') {
      return {
        // Viewer's right (+X) lotus fold
        legL: {
          mode: 'fk',
          upperAngle: 1.36,
          lowerAngle: -1.42,
          thighScale: 0.56,
          shinScale: 0.54,
          footScale: 0.84,
          footAngle: -0.20,
          grounded: false
        },
        // Viewer's left (-X) symmetrical lotus fold
        legR: {
          mode: 'fk',
          upperAngle: -1.36,
          lowerAngle: 1.42,
          thighScale: 0.56,
          shinScale: 0.54,
          footScale: 0.84,
          footAngle: 0.20,
          grounded: false
        }
      };
    }

    if (view === 'back') {
      return {
        // Viewer's left (-X) lotus fold
        legL: {
          mode: 'fk',
          upperAngle: -1.36,
          lowerAngle: 1.42,
          thighScale: 0.56,
          shinScale: 0.54,
          footScale: 0.84,
          footAngle: 0,
          grounded: false
        },
        // Viewer's right (+X) lotus fold
        legR: {
          mode: 'fk',
          upperAngle: 1.36,
          lowerAngle: -1.42,
          thighScale: 0.56,
          shinScale: 0.54,
          footScale: 0.84,
          footAngle: 0,
          grounded: false
        }
      };
    }

    if (view === 'side') {
      // NON-NEGOTIABLE SIDE PADMASANA LAW:
      // BOTH thighs & folded knees extend strictly FORWARD (+X), NEVER behind back (-X)!
      return {
        legL: {
          mode: 'fk',
          upperAngle: 1.42,
          lowerAngle: -1.52,
          thighScale: 0.62,
          shinScale: 0.55,
          footScale: 0.84,
          footAngle: 0.12,
          grounded: false
        },
        legR: {
          mode: 'fk',
          upperAngle: 1.40,
          lowerAngle: -1.50,
          thighScale: 0.59,
          shinScale: 0.53,
          footScale: 0.86,
          footAngle: 0.10,
          grounded: false
        }
      };
    }

    // Default `hero` (3/4 angled lotus lap facing +X)
    return {
      // Far leading knee forward-right (+X)
      legL: {
        mode: 'fk',
        upperAngle: 1.40,
        lowerAngle: -1.46,
        thighScale: 0.54,
        shinScale: 0.53,
        footScale: 0.84,
        footAngle: 0.12,
        grounded: false
      },
      // Near foreground knee angled gracefully left-forward
      legR: {
        mode: 'fk',
        upperAngle: -1.32,
        lowerAngle: 1.48,
        thighScale: 0.48,
        shinScale: 0.56,
        footScale: 0.86,
        footAngle: -0.10,
        grounded: false
      }
    };
  }

  // ==========================================================================
  // VARIANT 1: `meditate_chin_mudra` — PADMASANA CHIN MUDRA ON KNEES
  // ==========================================================================
  var MEDITATE_CHIN_MUDRA = {
    label: 'Yogic Padmasana (Chin Mudra on Knees)',
    views: {
      hero: function (t, ctx) {
        var p = ctx.profile;
        var b = samplePranayamaBreath(t, 1.05, ctx.intensity);
        var baseRootY = computePadmasanaRootY(p);
        var legs = buildPadmasanaLegs('hero');
        var handBreathY = (0.5 - b.follow) * 2.0 * b.k;

        return {
          view: 'hero',
          rootX: b.sway * 0.8,
          rootY: baseRootY + (1 - b.breath) * 0.9,
          airLiftY: 0,
          pelvisAngle: 0,
          spineAngle: 0.012 + (b.breath - 0.5) * 0.010,
          chestAngle: -0.018 + b.breath * 0.016,
          neckAngle: 0.008,
          headAngle: 0.025 + (b.follow - 0.5) * 0.014,
          breath: b.breath,

          padmasanaView: 'hero',
          armLFront: false,
          armRFront: true,
          legLFront: false,
          legRFront: true,
          tailMode: 'seated_curl',
          propMode: 'hidden',

          // Far arm rests serenely in Chin Mudra atop leading knee (`kneeL`)
          armL: {
            mode: 'ik',
            targetAnchor: 'kneeL',
            targetRelX: -6,
            targetRelY: -18 + handBreathY,
            bendDir: -1,
            upperScale: 0.94,
            lowerScale: 0.94,
            handGesture: 'chin_mudra',
            handAngleOffset: -0.22
          },
          // Near arm rests serenely in Chin Mudra atop near knee (`kneeR`)
          armR: {
            mode: 'ik',
            targetAnchor: 'kneeR',
            targetRelX: 10,
            targetRelY: -18 + handBreathY,
            bendDir: -1,
            upperScale: 0.95,
            lowerScale: 0.95,
            handGesture: 'chin_mudra',
            handAngleOffset: 0.18
          },

          legL: legs.legL,
          legR: legs.legR
        };
      },

      front: function (t, ctx) {
        var p = ctx.profile;
        var b = samplePranayamaBreath(t, 1.05, ctx.intensity);
        var baseRootY = computePadmasanaRootY(p);
        var legs = buildPadmasanaLegs('front');
        var handBreathY = (0.5 - b.follow) * 2.0 * b.k;

        return {
          view: 'front',
          rootX: b.sway * 0.6,
          rootY: baseRootY + (1 - b.breath) * 0.9,
          airLiftY: 0,
          pelvisAngle: 0,
          spineAngle: b.sway * 0.004,
          chestAngle: b.sway * 0.004,
          neckAngle: 0,
          headAngle: b.sway * 0.006,
          headOffsetY: (0.5 - b.breath) * 1.2,
          breath: b.breath,

          padmasanaView: 'front',
          armLFront: true,
          armRFront: true,
          legLFront: false,
          legRFront: false,
          tailMode: 'seated_curl',
          propMode: 'hidden',

          // Symmetrical Indian temple-sculpture Chin Mudra resting atop left & right knees
          armL: {
            mode: 'ik',
            targetAnchor: 'kneeL',
            targetRelX: -8,
            targetRelY: -18 + handBreathY,
            bendDir: 1,
            upperScale: 0.94,
            lowerScale: 0.94,
            handGesture: 'chin_mudra',
            handAngleOffset: -0.20
          },
          armR: {
            mode: 'ik',
            targetAnchor: 'kneeR',
            targetRelX: 8,
            targetRelY: -18 + handBreathY,
            bendDir: -1,
            upperScale: 0.94,
            lowerScale: 0.94,
            handGesture: 'chin_mudra',
            handAngleOffset: 0.20
          },

          legL: legs.legL,
          legR: legs.legR
        };
      },

      side: function (t, ctx) {
        var p = ctx.profile;
        var b = samplePranayamaBreath(t, 1.05, ctx.intensity);
        var baseRootY = computePadmasanaRootY(p);
        var legs = buildPadmasanaLegs('side');
        var handBreathY = (0.5 - b.follow) * 2.0 * b.k;

        return {
          view: 'side',
          rootX: -12,
          rootY: baseRootY + (1 - b.breath) * 0.9,
          airLiftY: 0,
          pelvisAngle: 0,
          spineAngle: 0.010 + (b.breath - 0.5) * 0.012,
          chestAngle: -0.020 + b.breath * 0.018,
          neckAngle: 0.010,
          headAngle: 0.028 + (b.follow - 0.5) * 0.016,
          breath: b.breath,

          padmasanaView: 'side',
          armLFront: false,
          armRFront: true,
          legLFront: false,
          legRFront: true,
          tailMode: 'seated_curl',
          propMode: 'hidden',

          // Both arms glide cleanly forward onto the forward-folded knees!
          armL: {
            mode: 'ik',
            targetAnchor: 'kneeL',
            targetRelX: -8,
            targetRelY: -18 + handBreathY,
            bendDir: -1,
            upperScale: 0.95,
            lowerScale: 0.95,
            handGesture: 'chin_mudra',
            handAngleOffset: -0.24
          },
          armR: {
            mode: 'ik',
            targetAnchor: 'kneeR',
            targetRelX: -6,
            targetRelY: -16 + handBreathY,
            bendDir: -1,
            upperScale: 0.96,
            lowerScale: 0.96,
            handGesture: 'chin_mudra',
            handAngleOffset: -0.22
          },

          legL: legs.legL,
          legR: legs.legR
        };
      },

      back: function (t, ctx) {
        var p = ctx.profile;
        var b = samplePranayamaBreath(t, 1.05, ctx.intensity);
        var baseRootY = computePadmasanaRootY(p);
        var legs = buildPadmasanaLegs('back');
        var armBreath = (b.follow - 0.5) * 0.018 * b.k;

        return {
          view: 'back',
          rootX: b.sway * 0.6,
          rootY: baseRootY + (1 - b.breath) * 0.9,
          airLiftY: 0,
          pelvisAngle: 0,
          spineAngle: b.sway * 0.004,
          chestAngle: b.sway * 0.004,
          neckAngle: 0,
          headAngle: b.sway * 0.006,
          breath: b.breath,

          padmasanaView: 'back',
          // STRICT BACK DEPTH LAW: arms behind torso, hair & tail over back!
          armLFront: false,
          armRFront: false,
          legLFront: false,
          legRFront: false,
          hairOverBack: true,
          tailOverBack: true,
          tailMode: 'seated_curl',
          propMode: 'hidden',

          // Viewer's left (-X) & right (+X) descending naturally toward outer knees
          armL: {
            mode: 'fk',
            upperAngle: -0.24 - armBreath,
            lowerAngle: -0.14 - armBreath,
            upperScale: 0.90,
            lowerScale: 0.80,
            handGesture: 'chin_mudra'
          },
          armR: {
            mode: 'fk',
            upperAngle: 0.24 + armBreath,
            lowerAngle: 0.14 + armBreath,
            upperScale: 0.90,
            lowerScale: 0.80,
            handGesture: 'chin_mudra'
          },

          legL: legs.legL,
          legR: legs.legR
        };
      }
    }
  };

  // ==========================================================================
  // VARIANT 2: `meditate_dhyana_lap` — DEEP TAPASYA (DHYANA MUDRA IN LAP)
  // ==========================================================================
  var MEDITATE_DHYANA_LAP = {
    label: 'Deep Tapasya (Dhyana Mudra in Lap)',
    views: {
      hero: function (t, ctx) {
        var p = ctx.profile;
        var b = samplePranayamaBreath(t, 0.92, ctx.intensity); // deeper ~6.8s stillness
        var baseRootY = computePadmasanaRootY(p);
        var legs = buildPadmasanaLegs('hero');
        var handBreathY = (0.5 - b.follow) * 1.8 * b.k;

        return {
          view: 'hero',
          rootX: b.sway * 0.6,
          rootY: baseRootY + (1 - b.breath) * 0.8,
          airLiftY: 0,
          pelvisAngle: 0,
          spineAngle: 0.015 + (b.breath - 0.5) * 0.008,
          chestAngle: -0.012 + b.breath * 0.014,
          neckAngle: 0.012,
          headAngle: 0.042 + (b.follow - 0.5) * 0.012,
          breath: b.breath,

          padmasanaView: 'hero',
          armLFront: false,
          armRFront: true,
          legLFront: false,
          legRFront: true,
          tailMode: 'seated_curl',
          propMode: 'hidden',

          // Both palms cupped serenely in front center of lotus lap!
          armL: {
            mode: 'ik',
            targetAnchor: 'pelvis',
            targetRelX: p.hipW * 0.24,
            targetRelY: 2 + handBreathY,
            bendDir: -1,
            upperScale: 0.90,
            lowerScale: 0.88,
            handGesture: 'open_grace',
            handAngleOffset: 0.25
          },
          armR: {
            mode: 'ik',
            targetAnchor: 'pelvis',
            targetRelX: p.hipW * 0.08,
            targetRelY: 5 + handBreathY,
            bendDir: -1,
            upperScale: 0.92,
            lowerScale: 0.90,
            handGesture: 'open_grace',
            handAngleOffset: 0.35
          },

          legL: legs.legL,
          legR: legs.legR
        };
      },

      front: function (t, ctx) {
        var p = ctx.profile;
        var b = samplePranayamaBreath(t, 0.92, ctx.intensity);
        var baseRootY = computePadmasanaRootY(p);
        var legs = buildPadmasanaLegs('front');
        var handBreathY = (0.5 - b.follow) * 1.8 * b.k;

        return {
          view: 'front',
          rootX: b.sway * 0.5,
          rootY: baseRootY + (1 - b.breath) * 0.8,
          airLiftY: 0,
          pelvisAngle: 0,
          spineAngle: b.sway * 0.003,
          chestAngle: b.sway * 0.003,
          neckAngle: 0,
          headAngle: b.sway * 0.005,
          headOffsetY: 2.5 + (0.5 - b.breath) * 1.2,
          breath: b.breath,

          padmasanaView: 'front',
          armLFront: true,
          armRFront: true,
          legLFront: false,
          legRFront: false,
          tailMode: 'seated_curl',
          propMode: 'hidden',

          // Both palms cupped symmetrically at center lap (Dhyana Mudra)
          armL: {
            mode: 'ik',
            targetAnchor: 'pelvis',
            targetRelX: 11,
            targetRelY: 4 + handBreathY,
            bendDir: 1,
            upperScale: 0.90,
            lowerScale: 0.88,
            handGesture: 'open_grace',
            handAngleOffset: -0.45
          },
          armR: {
            mode: 'ik',
            targetAnchor: 'pelvis',
            targetRelX: -11,
            targetRelY: 4 + handBreathY,
            bendDir: -1,
            upperScale: 0.90,
            lowerScale: 0.88,
            handGesture: 'open_grace',
            handAngleOffset: 0.45
          },

          legL: legs.legL,
          legR: legs.legR
        };
      },

      side: function (t, ctx) {
        var p = ctx.profile;
        var b = samplePranayamaBreath(t, 0.92, ctx.intensity);
        var baseRootY = computePadmasanaRootY(p);
        var legs = buildPadmasanaLegs('side');
        var handBreathY = (0.5 - b.follow) * 1.8 * b.k;

        return {
          view: 'side',
          rootX: -12,
          rootY: baseRootY + (1 - b.breath) * 0.8,
          airLiftY: 0,
          pelvisAngle: 0,
          spineAngle: 0.015 + (b.breath - 0.5) * 0.010,
          chestAngle: -0.014 + b.breath * 0.015,
          neckAngle: 0.014,
          headAngle: 0.048 + (b.follow - 0.5) * 0.014,
          breath: b.breath,

          padmasanaView: 'side',
          armLFront: false,
          armRFront: true,
          legLFront: false,
          legRFront: true,
          tailMode: 'seated_curl',
          propMode: 'hidden',

          armL: {
            mode: 'ik',
            targetAnchor: 'pelvis',
            targetRelX: 44,
            targetRelY: 1 + handBreathY,
            bendDir: -1,
            upperScale: 0.92,
            lowerScale: 0.90,
            handGesture: 'open_grace',
            handAngleOffset: 0.20
          },
          armR: {
            mode: 'ik',
            targetAnchor: 'pelvis',
            targetRelX: 38,
            targetRelY: 4 + handBreathY,
            bendDir: -1,
            upperScale: 0.94,
            lowerScale: 0.92,
            handGesture: 'open_grace',
            handAngleOffset: 0.24
          },

          legL: legs.legL,
          legR: legs.legR
        };
      },

      back: function (t, ctx) {
        var p = ctx.profile;
        var b = samplePranayamaBreath(t, 0.92, ctx.intensity);
        var baseRootY = computePadmasanaRootY(p);
        var legs = buildPadmasanaLegs('back');
        var armBreath = (b.follow - 0.5) * 0.016 * b.k;

        return {
          view: 'back',
          rootX: b.sway * 0.5,
          rootY: baseRootY + (1 - b.breath) * 0.8,
          airLiftY: 0,
          pelvisAngle: 0,
          spineAngle: b.sway * 0.003,
          chestAngle: b.sway * 0.003,
          neckAngle: 0,
          headAngle: b.sway * 0.005,
          headOffsetY: 2.5 + (0.5 - b.breath) * 1.2,
          breath: b.breath,

          padmasanaView: 'back',
          // STRICT BACK DEPTH LAW: Lap hands completely hidden BEHIND back torso!
          armLFront: false,
          armRFront: false,
          legLFront: false,
          legRFront: false,
          hairOverBack: true,
          tailOverBack: true,
          tailMode: 'seated_curl',
          propMode: 'hidden',

          armL: {
            mode: 'fk',
            upperAngle: -0.06 - armBreath,
            lowerAngle: 0.34,
            upperScale: 0.86,
            lowerScale: 0.70,
            handGesture: 'open_grace'
          },
          armR: {
            mode: 'fk',
            upperAngle: 0.06 + armBreath,
            lowerAngle: -0.34,
            upperScale: 0.86,
            lowerScale: 0.70,
            handGesture: 'open_grace'
          },

          legL: legs.legL,
          legR: legs.legR
        };
      }
    }
  };

  // ==========================================================================
  // REGISTER ATOMIC ACTION PACK ON `window.UNTOLD_STUDIO`
  // ==========================================================================
  STUDIO.ActionManager.register('meditating', {
    label: 'Meditating (Padmasana)',
    category: 'devotion',
    defaultVariant: 'meditate_chin_mudra',
    aliases: ['meditate', 'padmasana', 'dhyana', 'tapasya'],
    variants: {
      meditate_chin_mudra: MEDITATE_CHIN_MUDRA,
      meditate_dhyana_lap: MEDITATE_DHYANA_LAP
    }
  });
})(window);