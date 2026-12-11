/**
 * ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO (v6.4 / v6.6.1 Sync)
 * PHASE 2 — ACTION #8: actions/act_seated.js (v2.0 — True 2.5D Seated Anatomy)
 * ----------------------------------------------------------------------------
 * Hand-Crafted 4-View Seated Action Pack (`hero`, `front`, `side`, `back`):
 *  2 Mythological Real-Life Variants (100% Smooth Breathing, ZERO Sudden Motion):
 *   1. `seated_royal_throne`     — Upright Regal Throne Posture (Kesari, Kunjar, Indra)
 *   2. `seated_rock_contemplate` — Pensive Shore-Rock Seated (Silent Hanuman Part 1/2!)
 *
 * v2.0 Deep-Analysis Surgical Upgrades:
 *  1. Eliminates Arm Hyper-Extension in `hero` 3/4 & `front` Views:
 *     - In `hero` 3/4, horizontal thighs use true 35° perspective foreshortening
 *       (`thighScale: 0.72` far / `0.62` near), and arms use pure anatomical FK
 *       with a natural ~50° throne-armrest elbow bend (ZERO straight-pole arms!).
 *  2. True +Z Horizontal Thigh Foreshortening in `front` & `back` Views:
 *     - Keeps `kneeY` at true seat level (`-179px`, matching `hero` & `side`!)
 *       with full-length vertical shins (`shinScale: 0.922` -> exact `-ankleH`
 *       endpoint match, ZERO half-standing crouch look, ZERO crab knees!).
 *  3. Strict Back Depth Law: `armLFront: false, armRFront: false`,
 *     `hairOverBack: true`, `tailOverBack: true`.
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
    var poise = Math.sin(t * 0.54) * 0.35 * k;
    return { breath: breath, follow: follow, poise: poise, k: k };
  }

  /**
   * Builds authentic 2.5D seated legs across ALL 4 views:
   *  - `hero`: True 35° perspective-foreshortened horizontal thighs (`0.72` / `0.62`) + vertical shins!
   *  - `side`: Full profile horizontal thighs (`0.88` / `0.82`) + vertical shins!
   *  - `front` / `back`: True +Z horizontal foreshortening (`thighScale: 0.10`) keeping knees at
   *    seat height (`-179px`) above full-length vertical shins (`shinScale: 0.922`)!
   */
  function buildSeatedLegs(view, isContemplate) {
    if (view === 'hero') {
      return {
        // Far leading leg: 3/4 perspective horizontal thigh -> upright grounded shin
        legL: {
          mode: 'fk',
          upperAngle: 1.49,
          lowerAngle: isContemplate ? 0.06 : 0.04,
          thighScale: 0.72,
          shinScale: 0.96,
          footAngle: 0,
          grounded: true
        },
        // Near foreground leg: angled slightly closer toward camera (`thighScale: 0.62`) -> vertical shin
        legR: {
          mode: 'fk',
          upperAngle: 1.46,
          lowerAngle: isContemplate ? -0.05 : -0.03,
          thighScale: 0.62,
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
          lowerAngle: isContemplate ? 0.06 : 0.04,
          thighScale: 0.88,
          shinScale: 0.96,
          footAngle: 0,
          grounded: true
        },
        legR: {
          mode: 'fk',
          upperAngle: 1.49,
          lowerAngle: isContemplate ? -0.05 : -0.03,
          thighScale: 0.82,
          shinScale: 0.95,
          footAngle: 0,
          grounded: true
        }
      };
    }

    if (view === 'front') {
      // TRUE +Z HORIZONTAL FORESHORTENING:
      // Thighs project straight toward camera (`thighScale: 0.10` -> knees stay at seat height `-179px`),
      // and shins drop full vertical length (`shinScale: 0.922`) to exact `-ankleH` (`-26px`)!
      var kneeEase = isContemplate ? 0.18 : 0.22;
      return {
        legL: {
          mode: 'fk',
          upperAngle: kneeEase,
          lowerAngle: 0.01,
          thighScale: 0.10,
          shinScale: 0.922,
          footScale: 1.12,
          footAngle: 0,
          grounded: true
        },
        legR: {
          mode: 'fk',
          upperAngle: -kneeEase,
          lowerAngle: -0.01,
          thighScale: 0.10,
          shinScale: 0.922,
          footScale: 1.12,
          footAngle: 0,
          grounded: true
        }
      };
    }

    // Back View (`back`): Exact 3D continuous mirror (receding cleanly straight in-line!)
    var backEase = isContemplate ? 0.16 : 0.20;
    return {
      legL: {
        mode: 'fk',
        upperAngle: -backEase,
        lowerAngle: -0.01,
        thighScale: 0.10,
        shinScale: 0.922,
        footScale: 0.90,
        footAngle: 0,
        grounded: true
      },
      legR: {
        mode: 'fk',
        upperAngle: backEase,
        lowerAngle: 0.01,
        thighScale: 0.10,
        shinScale: 0.922,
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
        var micro = (b.follow - 0.5) * 0.012 * b.k;

        return {
          view: 'hero',
          rootX: -14 * (p.scale || 1) + b.poise,
          rootY: baseRootY + (1 - b.breath) * 0.85,
          airLiftY: 0,
          pelvisAngle: -0.015,
          spineAngle: -0.010 + (b.breath - 0.5) * 0.008,
          chestAngle: -0.024 + b.breath * 0.016,
          neckAngle: 0.014,
          headAngle: 0.010 + (0.5 - b.follow) * 0.012,
          breath: b.breath,

          armLFront: false,
          armRFront: true,
          legLFront: false,
          legRFront: true,
          tailMode: 'seated_curl',
          propMode: 'hidden',

          // Far arm (`armL`): natural ~48° elbow bend placing open palm on far thigh/knee (+116, -192)
          armL: {
            mode: 'fk',
            upperAngle: 0.20 + micro,
            lowerAngle: 0.78 + micro,
            upperScale: 0.92,
            lowerScale: 0.86,
            handGesture: 'open_grace',
            handAngleOffset: -0.16
          },
          // Near arm (`armR`): regal ~52° throne-armrest elbow bend placing fist on near thigh (+28, -192)
          armR: {
            mode: 'fk',
            upperAngle: 0.16 + micro,
            lowerAngle: 0.98 + micro,
            upperScale: 0.92,
            lowerScale: 0.88,
            handGesture: 'fist',
            handAngleOffset: -0.22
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
          headOffsetY: (0.5 - b.breath) * 1.0,
          breath: b.breath,

          armLFront: true,
          armRFront: true,
          legLFront: false,
          legRFront: false,
          tailMode: 'seated_curl',
          propMode: 'hidden',

          // Symmetrical regal throne posture: elbows at (±89, -261), hands resting atop knees (±42, -184)!
          armL: {
            mode: 'fk',
            upperAngle: 0.10 + micro,
            lowerAngle: -0.56 - micro,
            upperScale: 0.88,
            lowerScale: 0.76,
            handGesture: 'open_grace',
            handAngleOffset: 0.45
          },
          armR: {
            mode: 'fk',
            upperAngle: -0.10 - micro,
            lowerAngle: 0.56 + micro,
            upperScale: 0.88,
            lowerScale: 0.76,
            handGesture: 'fist',
            handAngleOffset: -0.45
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
        var micro = (b.follow - 0.5) * 0.012 * b.k;

        return {
          view: 'side',
          rootX: -18 * (p.scale || 1) + b.poise,
          rootY: baseRootY + (1 - b.breath) * 0.85,
          airLiftY: 0,
          pelvisAngle: -0.015,
          spineAngle: -0.010 + (b.breath - 0.5) * 0.008,
          chestAngle: -0.026 + b.breath * 0.018,
          neckAngle: 0.015,
          headAngle: 0.012 + (0.5 - b.follow) * 0.014,
          breath: b.breath,

          armLFront: false,
          armRFront: true,
          legLFront: false,
          legRFront: true,
          tailMode: 'seated_curl',
          propMode: 'hidden',

          armL: {
            mode: 'fk',
            upperAngle: 0.16 + micro,
            lowerAngle: 1.00 + micro,
            upperScale: 0.92,
            lowerScale: 0.88,
            handGesture: 'open_grace',
            handAngleOffset: -0.24
          },
          armR: {
            mode: 'fk',
            upperAngle: 0.14 + micro,
            lowerAngle: 0.98 + micro,
            upperScale: 0.92,
            lowerScale: 0.88,
            handGesture: 'fist',
            handAngleOffset: -0.24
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
          headOffsetY: (0.5 - b.breath) * 1.0,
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
            upperAngle: -0.10 - micro,
            lowerAngle: 0.56 + micro,
            upperScale: 0.88,
            lowerScale: 0.72,
            handGesture: 'open_grace'
          },
          armR: {
            mode: 'fk',
            upperAngle: 0.10 + micro,
            lowerAngle: -0.56 - micro,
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
        var micro = (b.follow - 0.5) * 0.014 * b.k;

        return {
          view: 'hero',
          rootX: -14 * (p.scale || 1) + b.poise,
          rootY: baseRootY + 2 + (1 - b.breath) * 0.95,
          airLiftY: 0,
          pelvisAngle: 0.03,
          spineAngle: 0.11 + (b.breath - 0.5) * 0.010,     // thoughtful forward lean!
          chestAngle: 0.04 + (b.breath - 0.5) * 0.010,
          neckAngle: -0.02,
          headAngle: 0.055 + (0.5 - b.follow) * 0.016,     // quiet contemplative gaze
          breath: b.breath,

          armLFront: false,
          armRFront: true,
          legLFront: false,
          legRFront: true,
          tailMode: 'seated_curl',
          propMode: 'hidden',

          // Relaxed forearms resting forward across both knees with natural ~45° elbow bend!
          armL: {
            mode: 'fk',
            upperAngle: 0.24 + micro,
            lowerAngle: 0.86 + micro,
            upperScale: 0.90,
            lowerScale: 0.84,
            handGesture: 'relaxed',
            handAngleOffset: -0.20
          },
          armR: {
            mode: 'fk',
            upperAngle: 0.20 + micro,
            lowerAngle: 1.04 + micro,
            upperScale: 0.90,
            lowerScale: 0.86,
            handGesture: 'relaxed',
            handAngleOffset: -0.26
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
        var micro = (b.follow - 0.5) * 0.014 * b.k;

        return {
          view: 'front',
          rootX: b.poise * 0.6,
          rootY: baseRootY + 2 + (1 - b.breath) * 0.95,
          airLiftY: 0,
          pelvisAngle: 0,
          spineAngle: 0,
          chestAngle: 0,
          neckAngle: 0,
          headAngle: 0,
          headOffsetY: 5.5 + (0.5 - b.follow) * 1.4,
          breath: b.breath,

          armLFront: true,
          armRFront: true,
          legLFront: false,
          legRFront: false,
          tailMode: 'seated_curl',
          propMode: 'hidden',

          // Forearms resting calmly across knees (±40, -182)
          armL: {
            mode: 'fk',
            upperAngle: 0.08 + micro,
            lowerAngle: -0.58 - micro,
            upperScale: 0.86,
            lowerScale: 0.74,
            handGesture: 'relaxed',
            handAngleOffset: 0.48
          },
          armR: {
            mode: 'fk',
            upperAngle: -0.08 - micro,
            lowerAngle: 0.58 + micro,
            upperScale: 0.86,
            lowerScale: 0.74,
            handGesture: 'relaxed',
            handAngleOffset: -0.48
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
        var micro = (b.follow - 0.5) * 0.014 * b.k;

        return {
          view: 'side',
          rootX: -18 * (p.scale || 1) + b.poise,
          rootY: baseRootY + 2 + (1 - b.breath) * 0.95,
          airLiftY: 0,
          pelvisAngle: 0.035,
          spineAngle: 0.120 + (b.breath - 0.5) * 0.010,
          chestAngle: 0.045 + (b.breath - 0.5) * 0.010,
          neckAngle: -0.025,
          headAngle: 0.065 + (0.5 - b.follow) * 0.016,
          breath: b.breath,

          armLFront: false,
          armRFront: true,
          legLFront: false,
          legRFront: true,
          tailMode: 'seated_curl',
          propMode: 'hidden',

          armL: {
            mode: 'fk',
            upperAngle: 0.22 + micro,
            lowerAngle: 1.06 + micro,
            upperScale: 0.90,
            lowerScale: 0.88,
            handGesture: 'relaxed',
            handAngleOffset: -0.28
          },
          armR: {
            mode: 'fk',
            upperAngle: 0.20 + micro,
            lowerAngle: 1.04 + micro,
            upperScale: 0.90,
            lowerScale: 0.88,
            handGesture: 'relaxed',
            handAngleOffset: -0.28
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
        var micro = (b.follow - 0.5) * 0.014 * b.k;

        return {
          view: 'back',
          rootX: -b.poise * 0.6,
          rootY: baseRootY + 2 + (1 - b.breath) * 0.95,
          airLiftY: 0,
          pelvisAngle: 0,
          spineAngle: 0,
          chestAngle: 0,
          neckAngle: 0,
          headAngle: 0,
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
            upperAngle: -0.08 - micro,
            lowerAngle: 0.58 + micro,
            upperScale: 0.86,
            lowerScale: 0.70,
            handGesture: 'relaxed'
          },
          armR: {
            mode: 'fk',
            upperAngle: 0.08 + micro,
            lowerAngle: -0.58 - micro,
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