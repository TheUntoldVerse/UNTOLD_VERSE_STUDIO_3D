/**
 * ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO (v6.4 / v6.6.1 Sync)
 * PHASE 2 — ACTION #5: actions/act_meditating.js (v3.0 — True 3/4 Perspective)
 * ----------------------------------------------------------------------------
 * Hand-Crafted 4-View Yogic Padmasana Meditation Pack (`hero`, `front`, `side`, `back`):
 *  2 Authentic Mythological Variants (Ultra-Calm Slow Pranayama Breathing):
 *   1. `meditate_chin_mudra` — Classic Padmasana with Chin Mudra on Knees
 *   2. `meditate_dhyana_lap` — Deep Tapasya with Cupped Dhyana Mudra in Lap
 *
 * v3.0 Screenshot-QC Surgical Upgrades:
 *  1. True 3/4 Perspective Forearm Shift in `hero` View:
 *     Instead of hanging symmetrically like `front` view (`-78` & `+91`), BOTH
 *     forearms in `hero` 3/4 now angle parallel FORWARD-RIGHT (`+X`, `+0.56 rad`
 *     & `+0.48 rad`), placing `handR` on the near-front knee (`x = -24px`) and
 *     `handL` on the far-right knee crest (`x = +112px`) with forward-right mudras!
 *  2. Eliminates Stray Foot Poking Out Below Red Dhoti:
 *     Folded Padmasana legs (`thighScale: 0.35, shinScale: 0.32`) tuck 100%
 *     cleanly inside the lotus dhoti silhouette across all 4 views!
 *  3. Refined `front` View Mudra Fanning (`±101px` knees, `~26°` outward mudra grace).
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
  function computePadmasanaRootY(profile) {
    var targetPelvisY = -(74 * (profile.scale || 1.0));
    return targetPelvisY - profile.standingPelvisY;
  }

  function samplePranayamaBreath(t, rate, intensity) {
    var k = M.clamp(intensity !== undefined ? intensity : 1.0, 0.25, 1.4);
    var ph = t * (rate || 1.05);              // ~6.0s calm yogic breath
    var raw = Math.sin(ph) * 0.5 + 0.5;
    var breath = raw * raw * (3 - 2 * raw);
    var follow = Math.sin(ph - 0.60) * 0.5 + 0.5;
    var poise = Math.sin(t * 0.42) * 0.30 * k;
    return { breath: breath, follow: follow, poise: poise, k: k };
  }

  /**
   * Folded Padmasana legs tucked 100% INSIDE the sculpted `padmasanaView` silk
   * dhoti lap so zero stray foot toes poke out underneath the dhoti corners!
   */
  function buildPadmasanaLegs(view) {
    if (view === 'front' || view === 'back') {
      var s = view === 'back' ? -1 : 1;
      return {
        legL: {
          mode: 'fk',
          upperAngle: s * 1.32,
          lowerAngle: -s * 1.85,
          thighScale: 0.35,
          shinScale: 0.32,
          footScale: 0.65,
          footAngle: 0,
          grounded: false
        },
        legR: {
          mode: 'fk',
          upperAngle: -s * 1.32,
          lowerAngle: s * 1.85,
          thighScale: 0.35,
          shinScale: 0.32,
          footScale: 0.65,
          footAngle: 0,
          grounded: false
        }
      };
    }

    if (view === 'side') {
      // NON-NEGOTIABLE SIDE PADMASANA LAW: Strictly FORWARD (+X) inside side lotus drape!
      return {
        legL: {
          mode: 'fk',
          upperAngle: 1.40,
          lowerAngle: -1.78,
          thighScale: 0.42,
          shinScale: 0.34,
          footScale: 0.65,
          footAngle: 0,
          grounded: false
        },
        legR: {
          mode: 'fk',
          upperAngle: 1.38,
          lowerAngle: -1.76,
          thighScale: 0.40,
          shinScale: 0.32,
          footScale: 0.65,
          footAngle: 0,
          grounded: false
        }
      };
    }

    // `hero` 3/4 view: tucked cleanly inside the ±115px lotus lap!
    return {
      legL: {
        mode: 'fk',
        upperAngle: 1.36,
        lowerAngle: -1.82,
        thighScale: 0.36,
        shinScale: 0.32,
        footScale: 0.65,
        footAngle: 0,
        grounded: false
      },
      legR: {
        mode: 'fk',
        upperAngle: -1.26,
        lowerAngle: 1.85,
        thighScale: 0.34,
        shinScale: 0.32,
        footScale: 0.65,
        footAngle: 0,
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
      // ----------------------------------------------------------------------
      // VIEW 1: HERO 3/4 (TRUE 3/4 PERSPECTIVE — BOTH FOREARMS ANGLE FORWARD-RIGHT!)
      // ----------------------------------------------------------------------
      hero: function (t, ctx) {
        var p = ctx.profile;
        var b = samplePranayamaBreath(t, 1.05, ctx.intensity);
        var baseRootY = computePadmasanaRootY(p);
        var legs = buildPadmasanaLegs('hero');
        var micro = (b.follow - 0.5) * 0.012 * b.k;

        return {
          view: 'hero',
          rootX: b.poise,
          rootY: baseRootY + (1 - b.breath) * 0.85,
          airLiftY: 0,
          pelvisAngle: 0,
          spineAngle: 0.010 + (b.breath - 0.5) * 0.008,
          chestAngle: -0.016 + b.breath * 0.014,
          neckAngle: 0.006,
          headAngle: 0.020 + (0.5 - b.follow) * 0.012,
          breath: b.breath,

          padmasanaView: 'hero',
          armLFront: true,
          armRFront: true,
          legLFront: false,
          legRFront: true,
          tailMode: 'seated_curl',
          propMode: 'hidden',

          // Far Right-Side Arm (`armL`):
          // Elbow drops clear outside far rib (+79, -118), forearm angles FORWARD-RIGHT (+0.48 rad)
          // so wrist rests on the far-right lotus knee tip (+112, -45) with mudra facing +X!
          armL: {
            mode: 'fk',
            upperAngle: 0.18 + micro,
            lowerAngle: 0.48 + micro,
            upperScale: 0.88,
            lowerScale: 0.72,
            handGesture: 'chin_mudra',
            handAngleOffset: 0.14
          },

          // Near Left-Side Arm (`armR`):
          // Upper arm drops from near shoulder (-69) to near elbow (-66, -116), then forearm
          // angles FORWARD-RIGHT (+0.56 rad, parallel to `armL`!) across the front thigh so
          // wrist rests on the near-front lotus knee (-24, -44) — unmistakable 3/4 perspective!
          armR: {
            mode: 'fk',
            upperAngle: 0.03 + micro * 0.5,
            lowerAngle: 0.56 + micro,
            upperScale: 0.86,
            lowerScale: 0.74,
            handGesture: 'chin_mudra',
            handAngleOffset: 0.12
          },

          legL: legs.legL,
          legR: legs.legR
        };
      },

      // ----------------------------------------------------------------------
      // VIEW 2: FRONT 0° (SYMMETRICAL YOGI PADMASANA + OUTWARD MUDRA FAN!)
      // ----------------------------------------------------------------------
      front: function (t, ctx) {
        var p = ctx.profile;
        var b = samplePranayamaBreath(t, 1.05, ctx.intensity);
        var baseRootY = computePadmasanaRootY(p);
        var legs = buildPadmasanaLegs('front');
        var micro = (b.follow - 0.5) * 0.012 * b.k;

        return {
          view: 'front',
          rootX: b.poise * 0.6,
          rootY: baseRootY + (1 - b.breath) * 0.85,
          airLiftY: 0,
          pelvisAngle: 0,
          spineAngle: 0,
          chestAngle: 0,
          neckAngle: 0,
          headAngle: 0,
          headOffsetY: (0.5 - b.breath) * 1.1,
          breath: b.breath,

          padmasanaView: 'front',
          armLFront: true,
          armRFront: true,
          legLFront: false,
          legRFront: false,
          tailMode: 'seated_curl',
          propMode: 'hidden',

          // Viewer's right (`armL`): elbow at +85px, wrist on right knee (+101, -46), mudra fanned ~26°
          armL: {
            mode: 'fk',
            upperAngle: 0.06 + micro,
            lowerAngle: 0.24 + micro,
            upperScale: 0.86,
            lowerScale: 0.64,
            handGesture: 'chin_mudra',
            handAngleOffset: 0.20
          },
          // Viewer's left (`armR`): elbow at -85px, wrist on left knee (-101, -46), mudra fanned ~26°
          armR: {
            mode: 'fk',
            upperAngle: -0.06 - micro,
            lowerAngle: -0.24 - micro,
            upperScale: 0.86,
            lowerScale: 0.64,
            handGesture: 'chin_mudra',
            handAngleOffset: -0.20
          },

          legL: legs.legL,
          legR: legs.legR
        };
      },

      // ----------------------------------------------------------------------
      // VIEW 3: SIDE 90° (FORWARD KNEE LAW + GRACEFUL DOWNWARD KNEE-CAP DRAPE!)
      // ----------------------------------------------------------------------
      side: function (t, ctx) {
        var p = ctx.profile;
        var b = samplePranayamaBreath(t, 1.05, ctx.intensity);
        var baseRootY = computePadmasanaRootY(p);
        var legs = buildPadmasanaLegs('side');
        var micro = (b.follow - 0.5) * 0.012 * b.k;

        return {
          view: 'side',
          rootX: -12,
          rootY: baseRootY + (1 - b.breath) * 0.85,
          airLiftY: 0,
          pelvisAngle: 0,
          spineAngle: 0.008 + (b.breath - 0.5) * 0.010,
          chestAngle: -0.018 + b.breath * 0.016,
          neckAngle: 0.008,
          headAngle: 0.024 + (0.5 - b.follow) * 0.014,
          breath: b.breath,

          padmasanaView: 'side',
          armLFront: false,
          armRFront: true,
          legLFront: false,
          legRFront: true,
          tailMode: 'seated_curl',
          propMode: 'hidden',

          armL: {
            mode: 'fk',
            upperAngle: 0.18 + micro,
            lowerAngle: 0.88 + micro,
            upperScale: 0.90,
            lowerScale: 0.88,
            handGesture: 'chin_mudra',
            handAngleOffset: -0.58
          },
          armR: {
            mode: 'fk',
            upperAngle: 0.16 + micro,
            lowerAngle: 0.86 + micro,
            upperScale: 0.90,
            lowerScale: 0.88,
            handGesture: 'chin_mudra',
            handAngleOffset: -0.58
          },

          legL: legs.legL,
          legR: legs.legR
        };
      },

      // ----------------------------------------------------------------------
      // VIEW 4: BACK 180° (CALM SYMMETRICAL BACK SILHOUETTE — STRICT DEPTH!)
      // ----------------------------------------------------------------------
      back: function (t, ctx) {
        var p = ctx.profile;
        var b = samplePranayamaBreath(t, 1.05, ctx.intensity);
        var baseRootY = computePadmasanaRootY(p);
        var legs = buildPadmasanaLegs('back');
        var micro = (b.follow - 0.5) * 0.012 * b.k;

        return {
          view: 'back',
          rootX: -b.poise * 0.6,
          rootY: baseRootY + (1 - b.breath) * 0.85,
          airLiftY: 0,
          pelvisAngle: 0,
          spineAngle: 0,
          chestAngle: 0,
          neckAngle: 0,
          headAngle: 0,
          headOffsetY: (0.5 - b.breath) * 1.1,
          breath: b.breath,

          padmasanaView: 'back',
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
            upperAngle: -0.06 - micro,
            lowerAngle: -0.24 - micro,
            upperScale: 0.86,
            lowerScale: 0.64,
            handGesture: 'chin_mudra'
          },
          armR: {
            mode: 'fk',
            upperAngle: 0.06 + micro,
            lowerAngle: 0.24 + micro,
            upperScale: 0.86,
            lowerScale: 0.64,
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
        var b = samplePranayamaBreath(t, 0.92, ctx.intensity);
        var baseRootY = computePadmasanaRootY(p);
        var legs = buildPadmasanaLegs('hero');
        var micro = (b.follow - 0.5) * 0.012 * b.k;

        return {
          view: 'hero',
          rootX: b.poise * 0.7,
          rootY: baseRootY + (1 - b.breath) * 0.80,
          airLiftY: 0,
          pelvisAngle: 0,
          spineAngle: 0.012 + (b.breath - 0.5) * 0.008,
          chestAngle: -0.012 + b.breath * 0.014,
          neckAngle: 0.010,
          headAngle: 0.038 + (0.5 - b.follow) * 0.012,
          breath: b.breath,

          padmasanaView: 'hero',
          armLFront: true,
          armRFront: true,
          legLFront: false,
          legRFront: true,
          tailMode: 'seated_curl',
          propMode: 'hidden',

          // Shifted into true 3/4 lap center (+34, -56):
          // `armL` angles down-inward (-0.56 rad) from +78 elbow to (+38, -56);
          // `armR` sweeps forward-right (+1.14 rad) from -68 elbow to (+28, -56)!
          armL: {
            mode: 'fk',
            upperAngle: 0.16 + micro,
            lowerAngle: -0.56 - micro,
            upperScale: 0.86,
            lowerScale: 0.68,
            handGesture: 'open_grace',
            handAngleOffset: -0.45
          },
          armR: {
            mode: 'fk',
            upperAngle: -0.02 - micro,
            lowerAngle: 1.14 + micro,
            upperScale: 0.88,
            lowerScale: 0.92,
            handGesture: 'open_grace',
            handAngleOffset: 0.25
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
        var micro = (b.follow - 0.5) * 0.012 * b.k;

        return {
          view: 'front',
          rootX: b.poise * 0.5,
          rootY: baseRootY + (1 - b.breath) * 0.80,
          airLiftY: 0,
          pelvisAngle: 0,
          spineAngle: 0,
          chestAngle: 0,
          neckAngle: 0,
          headAngle: 0,
          headOffsetY: 2.5 + (0.5 - b.breath) * 1.1,
          breath: b.breath,

          padmasanaView: 'front',
          armLFront: true,
          armRFront: true,
          legLFront: false,
          legRFront: false,
          tailMode: 'seated_curl',
          propMode: 'hidden',

          armL: {
            mode: 'fk',
            upperAngle: 0.12 + micro,
            lowerAngle: -0.96 - micro,
            upperScale: 0.88,
            lowerScale: 0.82,
            handGesture: 'open_grace',
            handAngleOffset: -0.35
          },
          armR: {
            mode: 'fk',
            upperAngle: -0.12 - micro,
            lowerAngle: 0.96 + micro,
            upperScale: 0.88,
            lowerScale: 0.82,
            handGesture: 'open_grace',
            handAngleOffset: 0.35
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
        var micro = (b.follow - 0.5) * 0.012 * b.k;

        return {
          view: 'side',
          rootX: -12,
          rootY: baseRootY + (1 - b.breath) * 0.80,
          airLiftY: 0,
          pelvisAngle: 0,
          spineAngle: 0.012 + (b.breath - 0.5) * 0.010,
          chestAngle: -0.014 + b.breath * 0.014,
          neckAngle: 0.012,
          headAngle: 0.044 + (0.5 - b.follow) * 0.012,
          breath: b.breath,

          padmasanaView: 'side',
          armLFront: false,
          armRFront: true,
          legLFront: false,
          legRFront: true,
          tailMode: 'seated_curl',
          propMode: 'hidden',

          armL: {
            mode: 'fk',
            upperAngle: 0.04 + micro,
            lowerAngle: 0.80 + micro,
            upperScale: 0.90,
            lowerScale: 0.68,
            handGesture: 'open_grace',
            handAngleOffset: -0.35
          },
          armR: {
            mode: 'fk',
            upperAngle: 0.02 + micro,
            lowerAngle: 0.78 + micro,
            upperScale: 0.90,
            lowerScale: 0.68,
            handGesture: 'open_grace',
            handAngleOffset: -0.35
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
        var micro = (b.follow - 0.5) * 0.012 * b.k;

        return {
          view: 'back',
          rootX: -b.poise * 0.5,
          rootY: baseRootY + (1 - b.breath) * 0.80,
          airLiftY: 0,
          pelvisAngle: 0,
          spineAngle: 0,
          chestAngle: 0,
          neckAngle: 0,
          headAngle: 0,
          headOffsetY: 2.5 + (0.5 - b.breath) * 1.1,
          breath: b.breath,

          padmasanaView: 'back',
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
            upperAngle: -0.12 - micro,
            lowerAngle: 0.96 + micro,
            upperScale: 0.88,
            lowerScale: 0.72,
            handGesture: 'open_grace'
          },
          armR: {
            mode: 'fk',
            upperAngle: 0.12 + micro,
            lowerAngle: -0.96 - micro,
            upperScale: 0.88,
            lowerScale: 0.72,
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