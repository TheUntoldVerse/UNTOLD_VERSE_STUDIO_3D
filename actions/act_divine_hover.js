/**
 * ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO (v6.3 Sync)
 * PHASE 2 — ACTION #7: actions/act_divine_hover.js
 * ----------------------------------------------------------------------------
 * Hand-Crafted 4-View Celestial Levitation & Vardaan Pack (`hero`, `front`, `side`, `back`):
 *  2 Ethereal Mythological Variants (Episode 1 Part 5 & Part 6 Pavandev Ready!):
 *   1. `hover_abhaya_vardaan`  — Mid-Air Levitation + Sacred Abhaya Mudra Blessing
 *   2. `hover_divine_presence` — Serene Weightless Celestial Presence / Speaking Hover
 *
 * Technical & Anatomical Guarantees:
 *  - REAL 3D `airLiftY` ELEVATION (`0.72m – 0.92m`): Keeps tall 3-tier Kirita
 *    Mukut & Halo safely centered inside the `960x960` canvas (`rootY > 0`) ->
 *    0.00% top-edge clipping EVER while Contact Shadow shrinks naturally below!
 *  - Iconic Indian Abhaya Mudra (`handGesture: 'abhaya'`): Radiant open palm
 *    pointed gracefully upward beside upper chest across `hero`, `front` & `side`.
 *  - STRICT BACK DEPTH LAW: In `back` view, `armLFront: false, armRFront: false`
 *    (blessing hand cleanly BEHIND torso — NEVER on spine!), `hairOverBack: true`!
 *  - Front & Back Floating Legs strictly vertical in-line (ZERO crab knees!).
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
    var ph = t * (rate || 1.42);              // ~4.4s ethereal weightless float cycle
    var lift = Math.sin(ph);                  // -1 .. +1
    var lagA = Math.sin(ph - 0.55);           // phase-lagged flowing arms & legs
    var lagB = Math.sin(ph - 1.05);           // trailing toes & gentle head settle
    var drift = Math.sin(t * 0.68) * k;
    var breath = Math.sin(t * 1.28) * 0.5 + 0.5;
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
   * Builds graceful weightless levitating deity legs across all 4 angles
   * (one leg gently extended, one softly bent/floating — ZERO crab knees!).
   */
  function buildFloatingLegs(view, h) {
    if (view === 'hero' || view === 'side') {
      var isSide = view === 'side';
      return {
        // Leading far leg: gracefully extended downward with soft pointed bare toes
        legL: {
          mode: 'fk',
          upperAngle: (isSide ? 0.08 : 0.06) + h.lagA * 0.032,
          lowerAngle: (isSide ? -0.10 : -0.08) + h.lagB * 0.040,
          thighScale: 0.98,
          shinScale: 0.98,
          footAngle: 0.42 + h.lagB * 0.06,
          grounded: false
        },
        // Trailing near leg: classic weightless Gandharva/Devata subtle floating bend
        legR: {
          mode: 'fk',
          upperAngle: (isSide ? 0.24 : 0.20) + h.lagA * 0.035,
          lowerAngle: (isSide ? -0.46 : -0.42) + h.lagB * 0.048,
          thighScale: 0.96,
          shinScale: 0.96,
          footAngle: 0.52 + h.lagB * 0.06,
          grounded: false
        }
      };
    }

    if (view === 'front') {
      // ZERO CRAB KNEES: Both legs remain strictly vertical in-line under v6.3 tucked hips!
      return {
        // Viewer's right (`legL`): serene relaxed weightless extension
        legL: {
          mode: 'fk',
          upperAngle: 0.05 + h.lagA * 0.015,
          lowerAngle: 0.03 + h.lagB * 0.015,
          thighScale: 0.96,
          shinScale: 0.96,
          footScale: 0.96,
          footAngle: 0,
          grounded: false
        },
        // Viewer's left (`legR`): subtly bent floating leg foreshortened straight toward viewer!
        legR: {
          mode: 'fk',
          upperAngle: -0.05 - h.lagA * 0.015,
          lowerAngle: -0.02 - h.lagB * 0.015,
          thighScale: 0.78 + h.lagA * 0.02,
          shinScale: 0.76 - h.lagB * 0.02,
          footScale: 1.09,
          footAngle: 0,
          grounded: false
        }
      };
    }

    // Back View (`back`): Exact 3D continuous mirror!
    return {
      // Viewer's left (`legL`): extended gracefully
      legL: {
        mode: 'fk',
        upperAngle: -0.05 - h.lagA * 0.015,
        lowerAngle: -0.03 - h.lagB * 0.015,
        thighScale: 0.96,
        shinScale: 0.96,
        footScale: 0.94,
        footAngle: 0,
        grounded: false
      },
      // Viewer's right (`legR`): subtly lifted floating knee with heel angled gently toward camera
      legR: {
        mode: 'fk',
        upperAngle: 0.05 + h.lagA * 0.015,
        lowerAngle: 0.02 + h.lagB * 0.015,
        thighScale: 0.80 + h.lagA * 0.02,
        shinScale: 0.76 - h.lagB * 0.02,
        footScale: 1.11,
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
      hero: function (t, ctx) {
        var p = ctx.profile;
        var h = sampleHoverWave(t, 1.42, ctx.intensity);
        var legs = buildFloatingLegs('hero', h);
        var rootY = 36 * (p.scale || 1) - h.lift * 3.5;

        return {
          view: 'hero',
          rootX: h.drift * 2.5,
          rootY: rootY,
          // REAL 3D LEVITATION ELEVATION (ZERO 2D top-edge Halo/Mukut clipping!)
          airLiftY: 0.78 + h.lift * 0.10,

          pelvisAngle: -0.02 + h.drift * 0.010,
          spineAngle: -0.025 + h.lagA * 0.012,
          chestAngle: -0.030 + h.breath * 0.018,
          neckAngle: 0.020,
          headAngle: 0.045 + h.lagB * 0.016,  // gentle compassionate downward blessing gaze!
          breath: h.breath,

          armLFront: false,
          armRFront: true,
          legLFront: false,
          legRFront: true,
          tailMode: 'calm_curve',
          propMode: 'hidden',

          // Far Left Arm (`armL`): serene open Varada grace gesture floating slightly forward
          armL: {
            mode: 'fk',
            upperAngle: 0.28 + h.lagA * 0.032,
            lowerAngle: 0.48 + h.lagB * 0.038,
            upperScale: 0.96,
            lowerScale: 0.96,
            handGesture: 'open_grace',
            handAngleOffset: -0.08
          },
          // Near Right Arm (`armR`): Iconic Sacred Abhaya Mudra (open radiant palm upward!)
          armR: {
            mode: 'fk',
            upperAngle: 0.16 + h.lagA * 0.024,
            lowerAngle: 2.28 + h.lagB * 0.028,
            upperScale: 0.96,
            lowerScale: 0.88,
            handGesture: 'abhaya',
            handAngleOffset: 0.64  // aligns all 5 blessing fingers cleanly upward (~2.92 rad)!
          },

          legL: legs.legL,
          legR: legs.legR
        };
      },

      front: function (t, ctx) {
        var p = ctx.profile;
        var h = sampleHoverWave(t, 1.42, ctx.intensity);
        var legs = buildFloatingLegs('front', h);
        var rootY = 36 * (p.scale || 1) - h.lift * 3.5;

        return {
          view: 'front',
          rootX: h.drift * 2.0,
          rootY: rootY,
          airLiftY: 0.78 + h.lift * 0.10,

          pelvisAngle: h.drift * 0.008,
          spineAngle: h.drift * 0.008,
          chestAngle: h.drift * 0.006,
          neckAngle: 0,
          headAngle: h.lagB * 0.012,
          headOffsetY: 1.5,
          breath: h.breath,

          armLFront: false,
          armRFront: true,            // Abhaya palm cleanly foreground beside left upper chest!
          legLFront: false,
          legRFront: true,
          tailMode: 'calm_curve',
          propMode: 'hidden',

          // Viewer's right (`armL`): serene Varada open grace palm lowered softly outward
          armL: {
            mode: 'fk',
            upperAngle: 0.25 + h.lagA * 0.026,
            lowerAngle: 0.36 + h.lagB * 0.030,
            upperScale: 0.96,
            lowerScale: 0.94,
            handGesture: 'open_grace'
          },
          // Viewer's left (`armR`): Classic Temple Iconography Abhaya Mudra beside shoulder!
          armR: {
            mode: 'fk',
            upperAngle: -0.34 - h.lagA * 0.022,
            lowerAngle: 2.92 + h.lagB * 0.022,
            upperScale: 0.88,
            lowerScale: 0.78,
            handScale: 1.08,
            handGesture: 'abhaya',
            handAngleOffset: 0.18     // all 5 radiant fingers straight UP (+3.10 rad)!
          },

          legL: legs.legL,
          legR: legs.legR
        };
      },

      side: function (t, ctx) {
        var p = ctx.profile;
        var h = sampleHoverWave(t, 1.42, ctx.intensity);
        var legs = buildFloatingLegs('side', h);
        var rootY = 36 * (p.scale || 1) - h.lift * 3.5;

        return {
          view: 'side',
          rootX: h.drift * 2.0,
          rootY: rootY,
          airLiftY: 0.78 + h.lift * 0.10,

          pelvisAngle: -0.02,
          spineAngle: -0.02 + h.lagA * 0.012,
          chestAngle: -0.032 + h.breath * 0.020,
          neckAngle: 0.022,
          headAngle: 0.055 + h.lagB * 0.018,
          breath: h.breath,

          armLFront: false,
          armRFront: true,
          legLFront: false,
          legRFront: true,
          tailMode: 'calm_curve',
          propMode: 'hidden',

          armL: {
            mode: 'fk',
            upperAngle: 0.18 + h.lagA * 0.030,
            lowerAngle: 0.40 + h.lagB * 0.034,
            upperScale: 0.96,
            lowerScale: 0.96,
            handGesture: 'open_grace'
          },
          armR: {
            mode: 'fk',
            upperAngle: 0.10 + h.lagA * 0.024,
            lowerAngle: 2.24 + h.lagB * 0.028,
            upperScale: 0.96,
            lowerScale: 0.90,
            handGesture: 'abhaya',
            handAngleOffset: 0.68
          },

          legL: legs.legL,
          legR: legs.legR
        };
      },

      back: function (t, ctx) {
        var p = ctx.profile;
        var h = sampleHoverWave(t, 1.42, ctx.intensity);
        var legs = buildFloatingLegs('back', h);
        var rootY = 36 * (p.scale || 1) - h.lift * 3.5;

        return {
          view: 'back',
          rootX: -h.drift * 2.0,
          rootY: rootY,
          airLiftY: 0.78 + h.lift * 0.10,

          pelvisAngle: -h.drift * 0.008,
          spineAngle: -h.drift * 0.008,
          chestAngle: -h.drift * 0.006,
          neckAngle: 0,
          headAngle: -h.lagB * 0.010,
          breath: h.breath,

          // STRICT BACK DEPTH LAW: Abhaya hand stays BEHIND torso (NEVER on spine!)
          armLFront: false,
          armRFront: false,
          legLFront: false,
          legRFront: true,
          hairOverBack: true,
          tailOverBack: true,
          tailMode: 'calm_curve',
          propMode: 'hidden',

          // Viewer's left (`armL`): serene Varada arm clear of left side
          armL: {
            mode: 'fk',
            upperAngle: -0.25 - h.lagA * 0.026,
            lowerAngle: -0.36 - h.lagB * 0.030,
            upperScale: 0.96,
            lowerScale: 0.94,
            handGesture: 'open_grace'
          },
          // Viewer's right (`armR`): outer elbow hint of forward-raised Abhaya arm behind chest
          armR: {
            mode: 'fk',
            upperAngle: 0.30 + h.lagA * 0.022,
            lowerAngle: -2.88 - h.lagB * 0.022,
            upperScale: 0.84,
            lowerScale: 0.68,
            handGesture: 'abhaya'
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
        var h = sampleHoverWave(t, 1.30, ctx.intensity);
        var legs = buildFloatingLegs('hero', h);
        var rootY = 36 * (p.scale || 1) - h.lift * 3.5;

        return {
          view: 'hero',
          rootX: h.drift * 2.5,
          rootY: rootY,
          airLiftY: 0.84 + h.lift * 0.11,

          pelvisAngle: -0.015 + h.drift * 0.010,
          spineAngle: -0.020 + h.lagA * 0.012,
          chestAngle: -0.025 + h.breath * 0.018,
          neckAngle: 0.015,
          headAngle: 0.025 + h.lagB * 0.016,
          breath: h.breath,

          armLFront: false,
          armRFront: true,
          legLFront: false,
          legRFront: true,
          tailMode: 'calm_curve',
          propMode: 'hidden',

          // Both palms hovering open & gracefully buoyant with celestial wind energy
          armL: {
            mode: 'fk',
            upperAngle: 0.34 + h.lagA * 0.040,
            lowerAngle: 0.66 + h.lagB * 0.048,
            upperScale: 0.96,
            lowerScale: 0.96,
            handGesture: 'open_grace',
            handAngleOffset: -0.10
          },
          armR: {
            mode: 'fk',
            upperAngle: -0.24 - h.lagA * 0.036,
            lowerAngle: 0.16 + h.lagB * 0.042,
            upperScale: 0.98,
            lowerScale: 0.96,
            handGesture: 'open_grace',
            handAngleOffset: 0.08
          },

          legL: legs.legL,
          legR: legs.legR
        };
      },

      front: function (t, ctx) {
        var p = ctx.profile;
        var h = sampleHoverWave(t, 1.30, ctx.intensity);
        var legs = buildFloatingLegs('front', h);
        var rootY = 36 * (p.scale || 1) - h.lift * 3.5;

        return {
          view: 'front',
          rootX: h.drift * 2.0,
          rootY: rootY,
          airLiftY: 0.84 + h.lift * 0.11,

          pelvisAngle: h.drift * 0.008,
          spineAngle: h.drift * 0.008,
          chestAngle: h.drift * 0.006,
          neckAngle: 0,
          headAngle: h.lagB * 0.012,
          breath: h.breath,

          armLFront: false,
          armRFront: false,
          legLFront: false,
          legRFront: true,
          tailMode: 'calm_curve',
          propMode: 'hidden',

          // Symmetrical buoyant open palms commanding celestial air currents
          armL: {
            mode: 'fk',
            upperAngle: 0.32 + h.lagA * 0.036,
            lowerAngle: 0.50 + h.lagB * 0.044,
            upperScale: 0.96,
            lowerScale: 0.94,
            handGesture: 'open_grace'
          },
          armR: {
            mode: 'fk',
            upperAngle: -0.32 - h.lagA * 0.036,
            lowerAngle: -0.50 - h.lagB * 0.044,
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
        var h = sampleHoverWave(t, 1.30, ctx.intensity);
        var legs = buildFloatingLegs('side', h);
        var rootY = 36 * (p.scale || 1) - h.lift * 3.5;

        return {
          view: 'side',
          rootX: h.drift * 2.0,
          rootY: rootY,
          airLiftY: 0.84 + h.lift * 0.11,

          pelvisAngle: -0.015,
          spineAngle: -0.018 + h.lagA * 0.012,
          chestAngle: -0.028 + h.breath * 0.020,
          neckAngle: 0.018,
          headAngle: 0.035 + h.lagB * 0.016,
          breath: h.breath,

          armLFront: false,
          armRFront: true,
          legLFront: false,
          legRFront: true,
          tailMode: 'calm_curve',
          propMode: 'hidden',

          armL: {
            mode: 'fk',
            upperAngle: 0.28 + h.lagA * 0.038,
            lowerAngle: 0.62 + h.lagB * 0.044,
            upperScale: 0.96,
            lowerScale: 0.96,
            handGesture: 'open_grace'
          },
          armR: {
            mode: 'fk',
            upperAngle: -0.14 - h.lagA * 0.032,
            lowerAngle: 0.28 + h.lagB * 0.040,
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
        var h = sampleHoverWave(t, 1.30, ctx.intensity);
        var legs = buildFloatingLegs('back', h);
        var rootY = 36 * (p.scale || 1) - h.lift * 3.5;

        return {
          view: 'back',
          rootX: -h.drift * 2.0,
          rootY: rootY,
          airLiftY: 0.84 + h.lift * 0.11,

          pelvisAngle: -h.drift * 0.008,
          spineAngle: -h.drift * 0.008,
          chestAngle: -h.drift * 0.006,
          neckAngle: 0,
          headAngle: -h.lagB * 0.010,
          breath: h.breath,

          armLFront: false,
          armRFront: false,
          legLFront: false,
          legRFront: true,
          hairOverBack: true,
          tailOverBack: true,
          tailMode: 'calm_curve',
          propMode: 'hidden',

          armL: {
            mode: 'fk',
            upperAngle: -0.32 - h.lagA * 0.036,
            lowerAngle: -0.50 - h.lagB * 0.044,
            upperScale: 0.96,
            lowerScale: 0.94,
            handGesture: 'open_grace'
          },
          armR: {
            mode: 'fk',
            upperAngle: 0.32 + h.lagA * 0.036,
            lowerAngle: 0.50 + h.lagB * 0.044,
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