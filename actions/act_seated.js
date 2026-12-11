/**
 * ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO (v6.3 Sync)
 * PHASE 2 — ACTION #8: actions/act_seated.js
 * ----------------------------------------------------------------------------
 * Hand-Crafted 4-View Seated Action Pack (`hero`, `front`, `side`, `back`):
 *  2 Mythological Real-Life Variants (100% Smooth Breathing, ZERO Sudden Motion):
 *   1. `seated_royal_throne`     — Upright Regal Throne Posture (Kesari, Kunjar, Indra)
 *   2. `seated_rock_contemplate` — Pensive Shore-Rock Seated (Silent Hanuman Part 1/2!)
 *
 * Technical & Anatomical Guarantees:
 *  - Real Horizontal Thighs & Vertical Grounded Shins across ALL 4 Views!
 *  - Dynamic Profile-Exact Seat Height (`computeSeatedRootY`) -> BOTH bare feet
 *    plant flat on `y = 0.000m` across ALL 7 proportion profiles!
 *  - Front & Back Views strictly foreshortened straight in-line beneath v6.3
 *    tucked hip sockets -> 0.00% crab/frog knees!
 *  - Strict Back Depth Law: `armLFront: false, armRFront: false`,
 *    `hairOverBack: true`, `tailOverBack: true`!
 * ============================================================================
 */
(function (global) {
  'use strict';

  var STUDIO = global.UNTOLD_STUDIO;
  if (!STUDIO || !STUDIO.ActionManager || !STUDIO.RigSkeleton) {
    throw new Error('UNTOLD_STUDIO: core modules must be loaded before actions/act_seated.js');
  }
  var M = STUDIO.MathKit;

  // ==========================================================================
  // SHARED REAL-LIFE SEATED BIOMECHANICS HELPERS
  // ==========================================================================

  /**
   * Computes exact seated hip height so horizontal thighs connect cleanly to
   * upright vertical shins with BOTH bare feet planted flat on floor (`y = 0`)!
   */
  function computeSeatedRootY(profile) {
    var targetHipY = -(profile.ankleH + profile.shinLen * 0.96 + 10);
    return targetHipY - profile.standingHipSocketY;
  }

  function sampleSeatedBreath(t, rate, intensity) {
    var k = M.clamp(intensity !== undefined ? intensity : 1.0, 0.25, 1.4);
    var ph = t * (rate || 1.28);             // ~4.9s serene seated breathing
    var raw = Math.sin(ph) * 0.5 + 0.5;
    var breath = raw * raw * (3 - 2 * raw);
    var follow = Math.sin(ph - 0.58) * 0.5 + 0.5;
    var sway = Math.sin(t * 0.54) * k;
    return { breath: breath, follow: follow, sway: sway, k: k };
  }

  /**
   * Builds authentic seated legs across ALL 4 views:
   *  - `hero` / `side`: Real horizontal forward thighs + upright vertical grounded shins!
   *  - `front` / `back`: Foreshortened straight in-line thighs + vertical grounded shins (ZERO crab knees!)
   */
  function buildSeatedLegs(view, isContemplate) {
    if (view === 'hero') {
      return {
        // Far leading leg: true horizontal thigh -> upright grounded shin
        legL: {
          mode: 'fk',
          upperAngle: isContemplate ? 1.50 : 1.49,
          lowerAngle: isContemplate ? 0.08 : 0.05,
          thighScale: 0.87,
          shinScale: 0.96,
          footAngle: 0,
          grounded: true
        },
        // Near foreground leg: comfortably staggered horizontal thigh -> vertical grounded shin
        legR: {
          mode: 'fk',
          upperAngle: isContemplate ? 1.46 : 1.47,
          lowerAngle: isContemplate ? -0.08 : -0.05,
          thighScale: 0.82,
          shinScale: 0.95,
          footAngle: 0,
          grounded: true
        }
      };
    }

    if (view === 'side') {
      return {
        legL: {
          mode: 'fk',
          upperAngle: 1.51,
          lowerAngle: isContemplate ? 0.08 : 0.05,
          thighScale: 0.95,
          shinScale: 0.96,
          footAngle: 0,
          grounded: true
        },
        legR: {
          mode: 'fk',
          upperAngle: 1.49,
          lowerAngle: isContemplate ? -0.07 : -0.04,
          thighScale: 0.92,
          shinScale: 0.95,
          footAngle: 0,
          grounded: true
        }
      };
    }

    if (view === 'front') {
      // ZERO CRAB KNEES: Thighs foreshorten straight toward camera into straight vertical shins!
      var kneeEase = isContemplate ? 0.14 : 0.16;
      return {
        // Viewer's right (+X)
        legL: {
          mode: 'fk',
          upperAngle: kneeEase,
          lowerAngle: 0.02,
          thighScale: 0.32,
          shinScale: 0.74,
          footScale: 1.14,
          footAngle: 0,
          grounded: true
        },
        // Viewer's left (-X)
        legR: {
          mode: 'fk',
          upperAngle: -kneeEase,
          lowerAngle: -0.02,
          thighScale: 0.32,
          shinScale: 0.74,
          footScale: 1.14,
          footAngle: 0,
          grounded: true
        }
      };
    }

    // Back View (`back`): Exact 3D continuous mirror (receding cleanly straight in-line!)
    var backEase = isContemplate ? 0.12 : 0.14;
    return {
      legL: {
        mode: 'fk',
        upperAngle: -backEase,
        lowerAngle: -0.02,
        thighScale: 0.31,
        shinScale: 0.73,
        footScale: 0.90,
        footAngle: 0,
        grounded: true
      },
      legR: {
        mode: 'fk',
        upperAngle: backEase,
        lowerAngle: 0.02,
        thighScale: 0.31,
        shinScale: 0.73,
        footScale: 0.90,
        footAngle: 0,
        grounded: true
      }
    };
  }

  // ==========================================================================
  // VARIANT 1: `seated_royal_throne` — REGAL UPRIGHT SIMHASANA SEATED
  // ==========================================================================
  var SEATED_ROYAL_THRONE = {
    label: 'Royal Throne Seated (Simhasana)',
    views: {
      hero: function (t, ctx) {
        var p = ctx.profile;
        var b = sampleSeatedBreath(t, 1.28, ctx.intensity);
        var baseRootY = computeSeatedRootY(p);
        var legs = buildSeatedLegs('hero', false);
        var handBreathY = (0.5 - b.follow) * 1.8 * b.k;

        return {
          view: 'hero',
          rootX: -22 * (p.scale || 1) + b.sway * 0.8,
          rootY: baseRootY + (1 - b.breath) * 0.9,
          airLiftY: 0,
          pelvisAngle: -0.02,
          spineAngle: -0.01 + (b.breath - 0.5) * 0.010,
          chestAngle: -0.026 + b.breath * 0.018, // proud regal chest!
          neckAngle: 0.015,
          headAngle: 0.010 + (b.follow - 0.5) * 0.014,
          breath: b.breath,

          armLFront: false,
          armRFront: true,
          legLFront: false,
          legRFront: true,
          tailMode: 'seated_curl',
          propMode: 'hidden',

          // Far arm rests with regal authority on leading knee / throne armrest
          armL: {
            mode: 'ik',
            targetAnchor: 'kneeL',
            targetRelX: -18,
            targetRelY: -18 + handBreathY,
            bendDir: -1,
            upperScale: 0.96,
            lowerScale: 0.96,
            handGesture: 'open_grace',
            handAngleOffset: -0.18
          },
          // Near arm rests commandingly on near knee / throne armrest
          armR: {
            mode: 'ik',
            targetAnchor: 'kneeR',
            targetRelX: -14,
            targetRelY: -18 + handBreathY,
            bendDir: -1,
            upperScale: 0.96,
            lowerScale: 0.96,
            handGesture: 'fist',
            handAngleOffset: -0.12
          },

          legL: legs.legL,
          legR: legs.legR
        };
      },

      front: function (t, ctx) {
        var p = ctx.profile;
        var b = sampleSeatedBreath(t, 1.28, ctx.intensity);
        var baseRootY = computeSeatedRootY(p);
        var legs = buildSeatedLegs('front', false);
        var handBreathY = (0.5 - b.follow) * 1.8 * b.k;

        return {
          view: 'front',
          rootX: b.sway * 0.6,
          rootY: baseRootY + (1 - b.breath) * 0.9,
          airLiftY: 0,
          pelvisAngle: 0,
          spineAngle: b.sway * 0.004,
          chestAngle: b.sway * 0.004,
          neckAngle: 0,
          headAngle: b.sway * 0.008,
          breath: b.breath,

          armLFront: true,
          armRFront: true,
          legLFront: false,
          legRFront: false,
          tailMode: 'seated_curl',
          propMode: 'hidden',

          // Symmetrical commanding Simhasana hands resting atop both knees/armrests
          armL: {
            mode: 'ik',
            targetAnchor: 'kneeL',
            targetRelX: 8,
            targetRelY: -18 + handBreathY,
            bendDir: 1,
            upperScale: 0.90,
            lowerScale: 0.86,
            handGesture: 'open_grace',
            handAngleOffset: -0.10
          },
          armR: {
            mode: 'ik',
            targetAnchor: 'kneeR',
            targetRelX: -8,
            targetRelY: -18 + handBreathY,
            bendDir: -1,
            upperScale: 0.90,
            lowerScale: 0.86,
            handGesture: 'fist',
            handAngleOffset: 0.10
          },

          legL: legs.legL,
          legR: legs.legR
        };
      },

      side: function (t, ctx) {
        var p = ctx.profile;
        var b = sampleSeatedBreath(t, 1.28, ctx.intensity);
        var baseRootY = computeSeatedRootY(p);
        var legs = buildSeatedLegs('side', false);
        var handBreathY = (0.5 - b.follow) * 1.8 * b.k;

        return {
          view: 'side',
          rootX: -24 * (p.scale || 1) + b.sway * 0.6,
          rootY: baseRootY + (1 - b.breath) * 0.9,
          airLiftY: 0,
          pelvisAngle: -0.02,
          spineAngle: -0.01 + (b.breath - 0.5) * 0.010,
          chestAngle: -0.028 + b.breath * 0.020,
          neckAngle: 0.016,
          headAngle: 0.012 + (b.follow - 0.5) * 0.016,
          breath: b.breath,

          armLFront: false,
          armRFront: true,
          legLFront: false,
          legRFront: true,
          tailMode: 'seated_curl',
          propMode: 'hidden',

          armL: {
            mode: 'ik',
            targetAnchor: 'kneeL',
            targetRelX: -20,
            targetRelY: -18 + handBreathY,
            bendDir: -1,
            upperScale: 0.96,
            lowerScale: 0.96,
            handGesture: 'open_grace',
            handAngleOffset: -0.18
          },
          armR: {
            mode: 'ik',
            targetAnchor: 'kneeR',
            targetRelX: -18,
            targetRelY: -18 + handBreathY,
            bendDir: -1,
            upperScale: 0.96,
            lowerScale: 0.96,
            handGesture: 'fist',
            handAngleOffset: -0.14
          },

          legL: legs.legL,
          legR: legs.legR
        };
      },

      back: function (t, ctx) {
        var p = ctx.profile;
        var b = sampleSeatedBreath(t, 1.28, ctx.intensity);
        var baseRootY = computeSeatedRootY(p);
        var legs = buildSeatedLegs('back', false);
        var armBreath = (b.follow - 0.5) * 0.016 * b.k;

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

          // STRICT BACK DEPTH LAW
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
            upperAngle: -0.22 - armBreath,
            lowerAngle: -0.12,
            upperScale: 0.88,
            lowerScale: 0.72,
            handGesture: 'open_grace'
          },
          armR: {
            mode: 'fk',
            upperAngle: 0.22 + armBreath,
            lowerAngle: 0.12,
            upperScale: 0.88,
            lowerScale: 0.72,
            handGesture: 'fist'
          },

          legL: legs.legL,
          legR: legs.legR
        };
      }
    }
  };

  // ==========================================================================
  // VARIANT 2: `seated_rock_contemplate` — SILENT HANUMAN ON SAMUDRA ROCK!
  // ==========================================================================
  var SEATED_ROCK_CONTEMPLATE = {
    label: 'Contemplative Rock Seated (Samudra Tat)',
    views: {
      hero: function (t, ctx) {
        var p = ctx.profile;
        var b = sampleSeatedBreath(t, 1.12, ctx.intensity); // slower pensive ~5.6s breath
        var baseRootY = computeSeatedRootY(p);
        var legs = buildSeatedLegs('hero', true);
        var handBreathY = (0.5 - b.follow) * 2.0 * b.k;

        return {
          view: 'hero',
          rootX: -20 * (p.scale || 1) + b.sway * 0.9,
          rootY: baseRootY + 2 + (1 - b.breath) * 1.0,
          airLiftY: 0,
          pelvisAngle: 0.03,
          spineAngle: 0.11 + (b.breath - 0.5) * 0.012,     // gentle thoughtful forward lean!
          chestAngle: 0.04 + (b.breath - 0.5) * 0.012,
          neckAngle: -0.02,
          headAngle: 0.06 + (b.follow - 0.5) * 0.018,      // quiet contemplative gaze
          breath: b.breath,

          armLFront: false,
          armRFront: true,
          legLFront: false,
          legRFront: true,
          tailMode: 'seated_curl',
          propMode: 'hidden',

          // Relaxed forearms resting forward over knees/thighs
          armL: {
            mode: 'ik',
            targetAnchor: 'kneeL',
            targetRelX: -2,
            targetRelY: -12 + handBreathY,
            bendDir: -1,
            upperScale: 0.96,
            lowerScale: 0.96,
            handGesture: 'relaxed',
            handAngleOffset: -0.14
          },
          armR: {
            mode: 'ik',
            targetAnchor: 'kneeR',
            targetRelX: 8,
            targetRelY: -10 + handBreathY,
            bendDir: -1,
            upperScale: 0.96,
            lowerScale: 0.96,
            handGesture: 'relaxed',
            handAngleOffset: -0.10
          },

          legL: legs.legL,
          legR: legs.legR
        };
      },

      front: function (t, ctx) {
        var p = ctx.profile;
        var b = sampleSeatedBreath(t, 1.12, ctx.intensity);
        var baseRootY = computeSeatedRootY(p);
        var legs = buildSeatedLegs('front', true);
        var handBreathY = (0.5 - b.follow) * 2.0 * b.k;

        return {
          view: 'front',
          rootX: b.sway * 0.7,
          rootY: baseRootY + 2 + (1 - b.breath) * 1.0,
          airLiftY: 0,
          pelvisAngle: 0,
          spineAngle: b.sway * 0.005,
          chestAngle: b.sway * 0.005,
          neckAngle: 0,
          headAngle: b.sway * 0.008,
          headOffsetY: 5.5 + (0.5 - b.follow) * 1.5,       // subtle contemplative forward head bow
          breath: b.breath,

          armLFront: true,
          armRFront: true,
          legLFront: false,
          legRFront: false,
          tailMode: 'seated_curl',
          propMode: 'hidden',

          // Hands resting calmly forward over knees with relaxed slight inward clasp feel
          armL: {
            mode: 'ik',
            targetAnchor: 'kneeL',
            targetRelX: -4,
            targetRelY: -12 + handBreathY,
            bendDir: 1,
            upperScale: 0.88,
            lowerScale: 0.84,
            handGesture: 'relaxed',
            handAngleOffset: 0.14
          },
          armR: {
            mode: 'ik',
            targetAnchor: 'kneeR',
            targetRelX: 4,
            targetRelY: -12 + handBreathY,
            bendDir: -1,
            upperScale: 0.88,
            lowerScale: 0.84,
            handGesture: 'relaxed',
            handAngleOffset: -0.14
          },

          legL: legs.legL,
          legR: legs.legR
        };
      },

      side: function (t, ctx) {
        var p = ctx.profile;
        var b = sampleSeatedBreath(t, 1.12, ctx.intensity);
        var baseRootY = computeSeatedRootY(p);
        var legs = buildSeatedLegs('side', true);
        var handBreathY = (0.5 - b.follow) * 2.0 * b.k;

        return {
          view: 'side',
          rootX: -22 * (p.scale || 1) + b.sway * 0.8,
          rootY: baseRootY + 2 + (1 - b.breath) * 1.0,
          airLiftY: 0,
          pelvisAngle: 0.035,
          spineAngle: 0.125 + (b.breath - 0.5) * 0.012,
          chestAngle: 0.045 + (b.breath - 0.5) * 0.012,
          neckAngle: -0.025,
          headAngle: 0.070 + (b.follow - 0.5) * 0.018,
          breath: b.breath,

          armLFront: false,
          armRFront: true,
          legLFront: false,
          legRFront: true,
          tailMode: 'seated_curl',
          propMode: 'hidden',

          armL: {
            mode: 'ik',
            targetAnchor: 'kneeL',
            targetRelX: -2,
            targetRelY: -12 + handBreathY,
            bendDir: -1,
            upperScale: 0.96,
            lowerScale: 0.96,
            handGesture: 'relaxed',
            handAngleOffset: -0.14
          },
          armR: {
            mode: 'ik',
            targetAnchor: 'kneeR',
            targetRelX: 4,
            targetRelY: -10 + handBreathY,
            bendDir: -1,
            upperScale: 0.96,
            lowerScale: 0.96,
            handGesture: 'relaxed',
            handAngleOffset: -0.12
          },

          legL: legs.legL,
          legR: legs.legR
        };
      },

      back: function (t, ctx) {
        var p = ctx.profile;
        var b = sampleSeatedBreath(t, 1.12, ctx.intensity);
        var baseRootY = computeSeatedRootY(p);
        var legs = buildSeatedLegs('back', true);
        var armBreath = (b.follow - 0.5) * 0.018 * b.k;

        return {
          view: 'back',
          rootX: b.sway * 0.7,
          rootY: baseRootY + 2 + (1 - b.breath) * 1.0,
          airLiftY: 0,
          pelvisAngle: 0,
          spineAngle: b.sway * 0.005,
          chestAngle: b.sway * 0.005,
          neckAngle: 0,
          headAngle: b.sway * 0.006,
          headOffsetY: 5.5 + (0.5 - b.follow) * 1.4,
          breath: b.breath,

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
            upperAngle: -0.16 - armBreath,
            lowerAngle: -0.06,
            upperScale: 0.86,
            lowerScale: 0.70,
            handGesture: 'relaxed'
          },
          armR: {
            mode: 'fk',
            upperAngle: 0.16 + armBreath,
            lowerAngle: 0.06,
            upperScale: 0.86,
            lowerScale: 0.70,
            handGesture: 'relaxed'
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
  STUDIO.ActionManager.register('seated', {
    label: 'Seated (Throne / Rock)',
    category: 'posture',
    defaultVariant: 'seated_royal_throne',
    aliases: ['sit', 'throne', 'rock_sit'],
    variants: {
      seated_royal_throne: SEATED_ROYAL_THRONE,
      seated_rock_contemplate: SEATED_ROCK_CONTEMPLATE
    }
  });
})(window);