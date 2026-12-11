/**
 * ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO (v6.4 / v6.6.1 Sync)
 * PHASE 2 — ACTION #7: actions/act_divine_hover.js (v2.0 — True Devata Levitation)
 * ----------------------------------------------------------------------------
 * Hand-Crafted 4-View Celestial Levitation & Vardaan Pack (`hero`, `front`, `side`, `back`):
 *  2 Ethereal Mythological Variants (Episode 1 Part 5 & Part 6 Pavandev Ready!):
 *   1. `hover_abhaya_vardaan`  — Mid-Air Levitation + Sacred Abhaya Mudra Blessing
 *   2. `hover_divine_presence` — Serene Weightless Celestial Presence / Speaking Hover
 *
 * v2.0 Deep-Analysis Surgical Upgrades:
 *  1. Uncrossed Floating Deity Legs (`hero` & `side` views):
 *     Leading leg (`legL`) takes the gentle forward floating knee-poise (`+0.22 / -0.36`)
 *     while trailing leg (`legR`) extends gracefully behind (`-0.14 / -0.26`) ->
 *     98px clean knee separation with zero thigh crossover!
 *  2. Open Forward Abhaya Silhouette (`hero` & `front` views):
 *     In `hero` 3/4, the Abhaya blessing palm rises cleanly ahead of the chest
 *     with open negative space while `armR` floats in serene Varada counter-poise,
 *     leaving the chest, Necklace (`Haar`) & Janeu 100% unobstructed!
 *  3. Shortest-Arc Outward Transition (`front` & `back` views):
 *     Matches `lowerAngle` sign with `upperAngle` (`±0.22 -> ±2.84`) so
 *     `Standing -> Divine Hover` lifts the blessing hand smoothly outward-up
 *     with zero stomach-crossing and zero bicep fold!
 *  4. Real 3D `airLiftY` (`0.78m – 0.84m`) + `wingMode: 'soar_majestic'`.
 * ============================================================================
 */
(function (global) {
  'use strict';

  var STUDIO = global.UNTOLD_STUDIO;
  if (!STUDIO || !STUDIO.ActionManager || !STUDIO.RigSkeleton) {
    throw new Error('UNTOLD_STUDIO: core modules must be loaded before actions/act_divine_hover.js');
  }
  var M = STUDIO.MathKit;

  // ==========================================================================
  // SHARED WEIGHTLESS LEVITATION WAVE SAMPLER (ULTRA-SERENE, ZERO JERKS!)
  // ==========================================================================
  function sampleHoverWave(t, rate, intensity) {
    var k = M.clamp(intensity !== undefined ? intensity : 1.0, 0.3, 1.4);
    var ph = t * (rate || 1.38);              // ~4.55s ethereal weightless float cycle
    var lift = Math.sin(ph);                  // -1 .. +1
    var lagA = Math.sin(ph - 0.55);           // phase-lagged flowing arms & legs
    var lagB = Math.sin(ph - 1.05);           // trailing toes & gentle head settle
    var drift = Math.sin(t * 0.64) * k;
    var breath = Math.sin(t * 1.25) * 0.5 + 0.5;
    return {
      lift: lift * k,
      lagA: lagA * k,
      lagB: lagB * k,
      drift: drift,
      breath: breath,
      k: k
    };
  }

  /**
   * Builds uncrossed, weightless levitating deity legs across all 4 angles:
   *  - `hero` / `side`: Leading leg (`legL`) softly poised forward, trailing leg (`legR`)
   *    extended gracefully behind (ZERO thigh crossover!).
   *  - `front` / `back`: Strictly vertical in-line under v6.4 tucked hips (ZERO crab knees!).
   */
  function buildFloatingLegs(view, h) {
    if (view === 'hero' || view === 'side') {
      var isSide = view === 'side';
      return {
        // Leading front leg (`legL`): classic weightless Gandharva/Devata subtle floating knee poise
        legL: {
          mode: 'fk',
          upperAngle: (isSide ? 0.24 : 0.22) + h.lagA * 0.030,
          lowerAngle: (isSide ? -0.38 : -0.34) + h.lagB * 0.038,
          thighScale: 0.94,
          shinScale: 0.94,
          footAngle: 0.50 + h.lagB * 0.05,
          grounded: false
        },
        // Trailing near leg (`legR`): gracefully extended slightly backward with pointed bare toes
        legR: {
          mode: 'fk',
          upperAngle: (isSide ? -0.16 : -0.14) + h.lagA * 0.026,
          lowerAngle: (isSide ? -0.28 : -0.24) + h.lagB * 0.032,
          thighScale: 0.98,
          shinScale: 0.98,
          footAngle: 0.46 + h.lagB * 0.05,
          grounded: false
        }
      };
    }

    if (view === 'front') {
      // ZERO CRAB KNEES: Both legs remain strictly vertical in-line under v6.4 tucked hips!
      return {
        // Viewer's right (`legL`): subtly poised floating leg foreshortened straight toward viewer
        legL: {
          mode: 'fk',
          upperAngle: 0.04 + h.lagA * 0.012,
          lowerAngle: 0.02 + h.lagB * 0.012,
          thighScale: 0.80 + h.lagA * 0.018,
          shinScale: 0.78 - h.lagB * 0.018,
          footScale: 1.08,
          footAngle: 0,
          grounded: false
        },
        // Viewer's left (`legR`): serene relaxed weightless extension
        legR: {
          mode: 'fk',
          upperAngle: -0.04 - h.lagA * 0.012,
          lowerAngle: -0.02 - h.lagB * 0.012,
          thighScale: 0.96,
          shinScale: 0.96,
          footScale: 0.95,
          footAngle: 0,
          grounded: false
        }
      };
    }

    // Back View (`back`): Exact 3D continuous mirror!
    return {
      // Viewer's left (`legL`): subtly lifted floating knee receding gently
      legL: {
        mode: 'fk',
        upperAngle: -0.04 - h.lagA * 0.012,
        lowerAngle: -0.02 - h.lagB * 0.012,
        thighScale: 0.80 + h.lagA * 0.018,
        shinScale: 0.78 - h.lagB * 0.018,
        footScale: 0.92,
        footAngle: 0,
        grounded: false
      },
      // Viewer's right (`legR`): extended gracefully closer to camera
      legR: {
        mode: 'fk',
        upperAngle: 0.04 + h.lagA * 0.012,
        lowerAngle: 0.02 + h.lagB * 0.012,
        thighScale: 0.96,
        shinScale: 0.96,
        footScale: 1.09,
        footAngle: 0,
        grounded: false
      }
    };
  }

  // ==========================================================================
  // VARIANT 1: `hover_abhaya_vardaan` — MID-AIR ABHAYA BLESSING (VAYUDEV!)
  // ==========================================================================
  var HOVER_ABHAYA_VARDAAN = {
    label: 'Divine Hover + Abhaya Vardaan Blessing',
    views: {
      // ----------------------------------------------------------------------
      // VIEW 1: HERO 3/4 (OPEN FORWARD ABHAYA PALM + UNOBSTRUCTED CHEST!)
      // ----------------------------------------------------------------------
      hero: function (t, ctx) {
        var p = ctx.profile;
        var h = sampleHoverWave(t, 1.38, ctx.intensity);
        var legs = buildFloatingLegs('hero', h);
        var rootY = 36 * (p.scale || 1) - h.lift * 3.0;

        return {
          view: 'hero',
          rootX: h.drift * 1.6,
          rootY: rootY,
          // REAL 3D LEVITATION ELEVATION (ZERO 2D top-edge Halo/Mukut clipping!)
          airLiftY: 0.78 + h.lift * 0.10,

          pelvisAngle: -0.015 + h.drift * 0.008,
          spineAngle: -0.020 + h.lagA * 0.010,
          chestAngle: -0.026 + h.breath * 0.016,
          neckAngle: 0.018,
          headAngle: 0.040 + h.lagB * 0.014,  // compassionate downward blessing gaze!
          breath: h.breath,

          armLFront: false,
          armRFront: true,
          legLFront: false,
          legRFront: true,
          tailMode: 'calm_curve',
          wingMode: 'soar_majestic',
          propMode: 'hidden',

          // Leading Arm (`armL`): Rises cleanly FORWARD-UP (+X, -Y) ahead of chest
          // with wide open negative space and radiant upward Abhaya blessing palm!
          armL: {
            mode: 'fk',
            upperAngle: 0.32 + h.lagA * 0.024,
            lowerAngle: 2.54 + h.lagB * 0.028,
            upperScale: 0.90,
            lowerScale: 0.86,
            handGesture: 'abhaya',
            handAngleOffset: 0.40  // aligns all 5 blessing fingers cleanly upward (~2.94 rad)!
          },
          // Near Trailing Arm (`armR`): Serene lowered Varada open-grace counter-poise
          // beside left hip (leaves chest, Necklace & Janeu 100% clear!)
          armR: {
            mode: 'fk',
            upperAngle: -0.18 - h.lagA * 0.022,
            lowerAngle: 0.06 + h.lagB * 0.026,
            upperScale: 0.96,
            lowerScale: 0.94,
            handGesture: 'open_grace',
            handAngleOffset: 0.06
          },

          legL: legs.legL,
          legR: legs.legR
        };
      },

      // ----------------------------------------------------------------------
      // VIEW 2: FRONT 0° (ICONIC TEMPLE ABHAYA MUDRA — ZERO BICEP FOLD!)
      // ----------------------------------------------------------------------
      front: function (t, ctx) {
        var p = ctx.profile;
        var h = sampleHoverWave(t, 1.38, ctx.intensity);
        var legs = buildFloatingLegs('front', h);
        var rootY = 36 * (p.scale || 1) - h.lift * 3.0;

        return {
          view: 'front',
          rootX: h.drift * 1.4,
          rootY: rootY,
          airLiftY: 0.78 + h.lift * 0.10,

          pelvisAngle: 0,
          spineAngle: 0,
          chestAngle: 0,
          neckAngle: 0,
          headAngle: h.lagB * 0.010,
          headOffsetY: 1.5,
          breath: h.breath,

          armLFront: true,
          armRFront: false,
          legLFront: true,
          legRFront: false,
          tailMode: 'calm_curve',
          wingMode: 'soar_majestic',
          propMode: 'hidden',

          // Viewer's right (`armL`): Classic Temple Abhaya Mudra!
          // Positive `upperAngle (+0.22)` & positive `lowerAngle (+2.84)` -> lifts smoothly
          // OUTWARD-AND-UP along the right side with open elbow & zero bicep fold!
          armL: {
            mode: 'fk',
            upperAngle: 0.22 + h.lagA * 0.020,
            lowerAngle: 2.84 + h.lagB * 0.022,
            upperScale: 0.86,
            lowerScale: 0.78,
            handScale: 1.08,
            handGesture: 'abhaya',
            handAngleOffset: 0.24     // all 5 radiant fingers straight UP (+3.08 rad)!
          },
          // Viewer's left (`armR`): Serene lowered Varada open grace palm
          armR: {
            mode: 'fk',
            upperAngle: -0.22 - h.lagA * 0.022,
            lowerAngle: -0.32 - h.lagB * 0.026,
            upperScale: 0.96,
            lowerScale: 0.94,
            handGesture: 'open_grace'
          },

          legL: legs.legL,
          legR: legs.legR
        };
      },

      // ----------------------------------------------------------------------
      // VIEW 3: SIDE 90° PROFILE LEVITATION + FORWARD ABHAYA BLESSING
      // ----------------------------------------------------------------------
      side: function (t, ctx) {
        var p = ctx.profile;
        var h = sampleHoverWave(t, 1.38, ctx.intensity);
        var legs = buildFloatingLegs('side', h);
        var rootY = 36 * (p.scale || 1) - h.lift * 3.0;

        return {
          view: 'side',
          rootX: h.drift * 1.5,
          rootY: rootY,
          airLiftY: 0.78 + h.lift * 0.10,

          pelvisAngle: -0.015,
          spineAngle: -0.018 + h.lagA * 0.010,
          chestAngle: -0.028 + h.breath * 0.018,
          neckAngle: 0.020,
          headAngle: 0.050 + h.lagB * 0.016,
          breath: h.breath,

          armLFront: false,
          armRFront: true,
          legLFront: false,
          legRFront: true,
          tailMode: 'calm_curve',
          wingMode: 'soar_majestic',
          propMode: 'hidden',

          // Leading arm (`armL`): Raised forward in open Abhaya blessing
          armL: {
            mode: 'fk',
            upperAngle: 0.34 + h.lagA * 0.024,
            lowerAngle: 2.50 + h.lagB * 0.028,
            upperScale: 0.92,
            lowerScale: 0.88,
            handGesture: 'abhaya',
            handAngleOffset: 0.44
          },
          // Near arm (`armR`): Serene lowered Varada grace beside thigh
          armR: {
            mode: 'fk',
            upperAngle: -0.12 - h.lagA * 0.020,
            lowerAngle: 0.18 + h.lagB * 0.024,
            upperScale: 0.96,
            lowerScale: 0.94,
            handGesture: 'open_grace'
          },

          legL: legs.legL,
          legR: legs.legR
        };
      },

      // ----------------------------------------------------------------------
      // VIEW 4: BACK 180° (3D CONTINUOUS MIRROR + SHORTEST OUTWARD ARC!)
      // ----------------------------------------------------------------------
      back: function (t, ctx) {
        var p = ctx.profile;
        var h = sampleHoverWave(t, 1.38, ctx.intensity);
        var legs = buildFloatingLegs('back', h);
        var rootY = 36 * (p.scale || 1) - h.lift * 3.0;

        return {
          view: 'back',
          rootX: -h.drift * 1.4,
          rootY: rootY,
          airLiftY: 0.78 + h.lift * 0.10,

          pelvisAngle: 0,
          spineAngle: 0,
          chestAngle: 0,
          neckAngle: 0,
          headAngle: -h.lagB * 0.008,
          breath: h.breath,

          // STRICT BACK DEPTH LAW: Blessing hand stays BEHIND shoulder/torso!
          armLFront: false,
          armRFront: false,
          legLFront: false,
          legRFront: true,
          hairOverBack: true,
          tailOverBack: true,
          tailMode: 'calm_curve',
          wingMode: 'soar_majestic',
          propMode: 'hidden',

          // Viewer's left (`armL`): Negative `upperAngle (-0.22)` & negative `lowerAngle (-2.84)`
          // -> lifts smoothly outward-up along left side with zero torso crossing!
          armL: {
            mode: 'fk',
            upperAngle: -0.22 - h.lagA * 0.020,
            lowerAngle: -2.84 - h.lagB * 0.022,
            upperScale: 0.86,
            lowerScale: 0.74,
            handGesture: 'abhaya',
            handAngleOffset: -0.24
          },
          // Viewer's right (`armR`): Serene lowered Varada arm clear of right side
          armR: {
            mode: 'fk',
            upperAngle: 0.22 + h.lagA * 0.022,
            lowerAngle: 0.32 + h.lagB * 0.026,
            upperScale: 0.96,
            lowerScale: 0.94,
            handGesture: 'open_grace'
          },

          legL: legs.legL,
          legR: legs.legR
        };
      }
    }
  };

  // ==========================================================================
  // VARIANT 2: `hover_divine_presence` — SERENE WEIGHTLESS CELESTIAL PRESENCE
  // ==========================================================================
  var HOVER_DIVINE_PRESENCE = {
    label: 'Serene Celestial Presence (Vayudev Speaking)',
    views: {
      hero: function (t, ctx) {
        var p = ctx.profile;
        var h = sampleHoverWave(t, 1.28, ctx.intensity);
        var legs = buildFloatingLegs('hero', h);
        var rootY = 36 * (p.scale || 1) - h.lift * 3.0;

        return {
          view: 'hero',
          rootX: h.drift * 1.6,
          rootY: rootY,
          airLiftY: 0.84 + h.lift * 0.11,

          pelvisAngle: -0.012 + h.drift * 0.008,
          spineAngle: -0.016 + h.lagA * 0.010,
          chestAngle: -0.022 + h.breath * 0.016,
          neckAngle: 0.014,
          headAngle: 0.022 + h.lagB * 0.014,
          breath: h.breath,

          armLFront: false,
          armRFront: true,
          legLFront: false,
          legRFront: true,
          tailMode: 'calm_curve',
          wingMode: 'soar_majestic',
          propMode: 'hidden',

          // Both palms hovering open & gracefully buoyant with celestial wind energy
          armL: {
            mode: 'fk',
            upperAngle: 0.28 + h.lagA * 0.032,
            lowerAngle: 0.56 + h.lagB * 0.038,
            upperScale: 0.96,
            lowerScale: 0.96,
            handGesture: 'open_grace',
            handAngleOffset: -0.08
          },
          armR: {
            mode: 'fk',
            upperAngle: -0.20 - h.lagA * 0.028,
            lowerAngle: 0.12 + h.lagB * 0.034,
            upperScale: 0.98,
            lowerScale: 0.96,
            handGesture: 'open_grace',
            handAngleOffset: 0.06
          },

          legL: legs.legL,
          legR: legs.legR
        };
      },

      front: function (t, ctx) {
        var p = ctx.profile;
        var h = sampleHoverWave(t, 1.28, ctx.intensity);
        var legs = buildFloatingLegs('front', h);
        var rootY = 36 * (p.scale || 1) - h.lift * 3.0;

        return {
          view: 'front',
          rootX: h.drift * 1.4,
          rootY: rootY,
          airLiftY: 0.84 + h.lift * 0.11,

          pelvisAngle: 0,
          spineAngle: 0,
          chestAngle: 0,
          neckAngle: 0,
          headAngle: h.lagB * 0.010,
          breath: h.breath,

          armLFront: false,
          armRFront: false,
          legLFront: true,
          legRFront: false,
          tailMode: 'calm_curve',
          wingMode: 'soar_majestic',
          propMode: 'hidden',

          armL: {
            mode: 'fk',
            upperAngle: 0.26 + h.lagA * 0.030,
            lowerAngle: 0.42 + h.lagB * 0.036,
            upperScale: 0.96,
            lowerScale: 0.94,
            handGesture: 'open_grace'
          },
          armR: {
            mode: 'fk',
            upperAngle: -0.26 - h.lagA * 0.030,
            lowerAngle: -0.42 - h.lagB * 0.036,
            upperScale: 0.96,
            lowerScale: 0.94,
            handGesture: 'open_grace'
          },

          legL: legs.legL,
          legR: legs.legR
        };
      },

      side: function (t, ctx) {
        var p = ctx.profile;
        var h = sampleHoverWave(t, 1.28, ctx.intensity);
        var legs = buildFloatingLegs('side', h);
        var rootY = 36 * (p.scale || 1) - h.lift * 3.0;

        return {
          view: 'side',
          rootX: h.drift * 1.5,
          rootY: rootY,
          airLiftY: 0.84 + h.lift * 0.11,

          pelvisAngle: -0.012,
          spineAngle: -0.016 + h.lagA * 0.010,
          chestAngle: -0.024 + h.breath * 0.018,
          neckAngle: 0.016,
          headAngle: 0.030 + h.lagB * 0.014,
          breath: h.breath,

          armLFront: false,
          armRFront: true,
          legLFront: false,
          legRFront: true,
          tailMode: 'calm_curve',
          wingMode: 'soar_majestic',
          propMode: 'hidden',

          armL: {
            mode: 'fk',
            upperAngle: 0.26 + h.lagA * 0.032,
            lowerAngle: 0.56 + h.lagB * 0.038,
            upperScale: 0.96,
            lowerScale: 0.96,
            handGesture: 'open_grace'
          },
          armR: {
            mode: 'fk',
            upperAngle: -0.14 - h.lagA * 0.026,
            lowerAngle: 0.22 + h.lagB * 0.032,
            upperScale: 0.98,
            lowerScale: 0.96,
            handGesture: 'open_grace'
          },

          legL: legs.legL,
          legR: legs.legR
        };
      },

      back: function (t, ctx) {
        var p = ctx.profile;
        var h = sampleHoverWave(t, 1.28, ctx.intensity);
        var legs = buildFloatingLegs('back', h);
        var rootY = 36 * (p.scale || 1) - h.lift * 3.0;

        return {
          view: 'back',
          rootX: -h.drift * 1.4,
          rootY: rootY,
          airLiftY: 0.84 + h.lift * 0.11,

          pelvisAngle: 0,
          spineAngle: 0,
          chestAngle: 0,
          neckAngle: 0,
          headAngle: -h.lagB * 0.008,
          breath: h.breath,

          armLFront: false,
          armRFront: false,
          legLFront: false,
          legRFront: true,
          hairOverBack: true,
          tailOverBack: true,
          tailMode: 'calm_curve',
          wingMode: 'soar_majestic',
          propMode: 'hidden',

          armL: {
            mode: 'fk',
            upperAngle: -0.26 - h.lagA * 0.030,
            lowerAngle: -0.42 - h.lagB * 0.036,
            upperScale: 0.96,
            lowerScale: 0.94,
            handGesture: 'open_grace'
          },
          armR: {
            mode: 'fk',
            upperAngle: 0.26 + h.lagA * 0.030,
            lowerAngle: 0.42 + h.lagB * 0.036,
            upperScale: 0.96,
            lowerScale: 0.94,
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
  STUDIO.ActionManager.register('divine_hover', {
    label: 'Divine Hover & Vardaan',
    category: 'aerial',
    defaultVariant: 'hover_abhaya_vardaan',
    aliases: ['hover', 'levitate', 'vardaan', 'abhaya', 'blessing'],
    variants: {
      hover_abhaya_vardaan: HOVER_ABHAYA_VARDAAN,
      hover_divine_presence: HOVER_DIVINE_PRESENCE
    }
  });
})(window);