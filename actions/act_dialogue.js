/**
 * ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO (v6.3 Sync)
 * PHASE 2 — ACTION #9: actions/act_dialogue.js
 * ----------------------------------------------------------------------------
 * Hand-Crafted 4-View Acting & Storytelling Pack (`hero`, `front`, `side`, `back`):
 *  4 Real-Life Mythological Acting Variants (Organic Speech Cadence — ZERO Robot Flapping!):
 *   1. `dialogue_talking`            — Expressive natural storytelling & conversation
 *   2. `dialogue_elder_preach`       — Wise inspiring command (Jambavan awakening Hanuman!)
 *   3. `dialogue_fearless_challenge` — Commanding Pativrata Tej (Mata Anjana: "सामने आओ!")
 *   4. `dialogue_shocked_recoil`     — Dignified startled protective recoil (Part 5 Vayu wind!)
 *
 * Technical & Anatomical Guarantees:
 *  - Deterministic Phrase-Cadence Envelopes (`valueNoise1D` + soft harmonics):
 *    Natural pause-and-emphasis delivery with phase-lagged wrist & head nods!
 *  - Ground-Locked IK Bare Feet aligned to `rig_skeleton.js` v6.3 tucked hips
 *    (`±0.31*hipW`, `bendDir: 0` in Front/Back -> 99% tall straight legs, 0% crab knees!).
 *  - Strict Back-View Depth Law: `armLFront: false, armRFront: false`,
 *    `hairOverBack: true`, `tailOverBack: true`!
 * ============================================================================
 */
(function (global) {
  'use strict';

  var STUDIO = global.UNTOLD_STUDIO;
  if (!STUDIO || !STUDIO.ActionManager || !STUDIO.RigSkeleton) {
    throw new Error('UNTOLD_STUDIO: core modules must be loaded before actions/act_dialogue.js');
  }
  var M = STUDIO.MathKit;

  // ==========================================================================
  // SHARED REAL-LIFE ACTING CADENCE & GROUNDING HELPERS
  // ==========================================================================
  function computeStraightRootY(profile, maxFootDx, straightRatio) {
    var L = profile.thighLen + profile.shinLen;
    var targetReach = L * (straightRatio || 0.992);
    var dx = Math.min(Math.abs(maxFootDx || 0), targetReach * 0.40);
    var dyNeed = Math.sqrt(Math.max(1, targetReach * targetReach - dx * dx));
    return Math.max(1.5, (L * 0.992) - dyNeed);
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

  /**
   * Produces realistic human dialogue emphasis & phrasing (smooth rising/settling
   * speech cadence with natural head & wrist lag — ZERO metronomic arm waving!).
   */
  function sampleSpeechCadence(t, pace, seed, intensity) {
    var k = M.clamp(intensity !== undefined ? intensity : 1.0, 0.25, 1.4);
    var p = t * (pace || 1.0);
    var s = seed || 307;

    // Smooth phrase-level emphasis envelope [-1 .. +1]
    var phraseA = M.valueNoise1D(p * 0.58, s) * 0.65 + Math.sin(p * 1.45) * 0.35;
    var phraseLag = M.valueNoise1D((p - 0.28) * 0.58, s) * 0.65 + Math.sin((p - 0.28) * 1.45) * 0.35;
    var nod = M.valueNoise1D((p - 0.16) * 0.85, s + 41) * 0.55 + Math.sin(p * 1.95) * 0.25;
    var breath = Math.sin(t * 1.65) * 0.5 + 0.5;
    var sway = Math.sin(t * 0.66) * k;

    return {
      cadence: phraseA * k,
      lag: phraseLag * k,
      nod: nod * k,
      breath: breath,
      sway: sway,
      k: k
    };
  }

  // ==========================================================================
  // VARIANT 1: `dialogue_talking` — EXPRESSIVE NATURAL CONVERSATION
  // ==========================================================================
  var DIALOGUE_TALKING = {
    label: 'Talking Expressive (Storytelling)',
    views: {
      hero: function (t, ctx) {
        var p = ctx.profile;
        var c = sampleSpeechCadence(t, 1.0, 311, ctx.intensity);
        var footLX = p.hipW * 0.42;
        var footRX = -p.hipW * 0.38;
        var baseRootY = computeStraightRootY(p, p.hipW * 0.16, 0.992);

        return {
          view: 'hero',
          rootX: 2.5 + c.sway * 1.8,
          rootY: baseRootY + (1 - c.breath) * 1.0,
          airLiftY: 0,
          pelvisAngle: c.sway * 0.008,
          spineAngle: 0.025 + c.cadence * 0.022,
          chestAngle: -0.012 + c.breath * 0.018 + c.cadence * 0.016,
          neckAngle: -0.010,
          headAngle: 0.015 + c.nod * 0.055,
          breath: c.breath,

          armLFront: false,
          armRFront: true,
          legLFront: false,
          legRFront: true,
          tailMode: 'calm_curve',
          propMode: 'hidden',

          // Far arm softly supporting gesture
          armL: {
            mode: 'fk',
            upperAngle: 0.20 + c.lag * 0.07,
            lowerAngle: 0.62 + c.lag * 0.14,
            handGesture: 'open_grace',
            handAngleOffset: -0.08
          },
          // Near right arm: graceful open-palm mid-chest conversational cadence
          armR: {
            mode: 'fk',
            upperAngle: 0.08 + c.cadence * 0.09,
            lowerAngle: 1.66 + c.lag * 0.18,
            upperScale: 0.98,
            lowerScale: 0.95,
            handGesture: 'open_grace',
            handAngleOffset: 0.18
          },

          legL: groundedLegIK(footLX, p, 1),
          legR: groundedLegIK(footRX, p, 1)
        };
      },

      front: function (t, ctx) {
        var p = ctx.profile;
        var c = sampleSpeechCadence(t, 1.0, 311, ctx.intensity);
        var footLX = p.hipW * 0.31;
        var footRX = -p.hipW * 0.31;
        var baseRootY = computeStraightRootY(p, p.hipW * 0.05, 0.993);

        return {
          view: 'front',
          rootX: c.sway * 1.4,
          rootY: baseRootY + (1 - c.breath) * 1.0,
          airLiftY: 0,
          pelvisAngle: c.sway * 0.006,
          spineAngle: c.sway * 0.008 + c.cadence * 0.010,
          chestAngle: c.cadence * 0.008,
          neckAngle: 0,
          headAngle: c.nod * 0.035,
          headOffsetY: c.nod * 2.2,
          breath: c.breath,

          armLFront: false,
          armRFront: true,
          legLFront: false,
          legRFront: false,
          tailMode: 'calm_curve',
          propMode: 'hidden',

          // Viewer's right (`armL`): relaxed counter-poise
          armL: {
            mode: 'fk',
            upperAngle: 0.20 + c.lag * 0.04,
            lowerAngle: 0.34 + c.lag * 0.07,
            handGesture: 'relaxed'
          },
          // Viewer's left (`armR`): natural expressive open palm near lower-chest level
          armR: {
            mode: 'fk',
            upperAngle: -0.26 - c.cadence * 0.05,
            lowerAngle: 1.88 + c.lag * 0.16,
            upperScale: 0.88,
            lowerScale: 0.78,
            handScale: 1.08,
            handGesture: 'open_grace',
            handAngleOffset: 0.26
          },

          legL: groundedLegIK(footLX, p, 0),
          legR: groundedLegIK(footRX, p, 0)
        };
      },

      side: function (t, ctx) {
        var p = ctx.profile;
        var c = sampleSpeechCadence(t, 1.0, 311, ctx.intensity);
        var footLX = p.hipW * 0.32;
        var footRX = -p.hipW * 0.26;
        var baseRootY = computeStraightRootY(p, p.hipW * 0.18, 0.992);

        return {
          view: 'side',
          rootX: 2.0 + c.sway * 1.4,
          rootY: baseRootY + (1 - c.breath) * 1.0,
          airLiftY: 0,
          pelvisAngle: 0.008,
          spineAngle: 0.028 + c.cadence * 0.024,
          chestAngle: -0.014 + c.breath * 0.020,
          neckAngle: -0.010,
          headAngle: 0.018 + c.nod * 0.060,
          breath: c.breath,

          armLFront: false,
          armRFront: true,
          legLFront: false,
          legRFront: true,
          tailMode: 'calm_curve',
          propMode: 'hidden',

          armL: {
            mode: 'fk',
            upperAngle: 0.18 + c.lag * 0.08,
            lowerAngle: 0.88 + c.lag * 0.16,
            handGesture: 'open_grace'
          },
          armR: {
            mode: 'fk',
            upperAngle: 0.08 + c.cadence * 0.09,
            lowerAngle: 1.72 + c.lag * 0.18,
            upperScale: 0.98,
            lowerScale: 0.96,
            handGesture: 'open_grace',
            handAngleOffset: 0.20
          },

          legL: groundedLegIK(footLX, p, 1),
          legR: groundedLegIK(footRX, p, 1)
        };
      },

      back: function (t, ctx) {
        var p = ctx.profile;
        var c = sampleSpeechCadence(t, 1.0, 311, ctx.intensity);
        var footLX = -p.hipW * 0.31;
        var footRX = p.hipW * 0.31;
        var baseRootY = computeStraightRootY(p, p.hipW * 0.05, 0.993);

        return {
          view: 'back',
          rootX: -c.sway * 1.4,
          rootY: baseRootY + (1 - c.breath) * 1.0,
          airLiftY: 0,
          pelvisAngle: -c.sway * 0.006,
          spineAngle: -c.sway * 0.008,
          chestAngle: -c.cadence * 0.008,
          neckAngle: 0,
          headAngle: -c.nod * 0.028,
          headOffsetY: c.nod * 1.8,
          breath: c.breath,

          // STRICT BACK DEPTH LAW: Speaking gestures stay BEHIND torso!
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
            upperAngle: -0.18 - c.lag * 0.04,
            lowerAngle: -0.26 - c.lag * 0.06,
            upperScale: 0.92,
            lowerScale: 0.80,
            handGesture: 'relaxed'
          },
          armR: {
            mode: 'fk',
            upperAngle: 0.24 + c.cadence * 0.05,
            lowerAngle: -1.78 - c.lag * 0.12,
            upperScale: 0.86,
            lowerScale: 0.68,
            handGesture: 'open_grace'
          },

          legL: groundedLegIK(footLX, p, 0),
          legR: groundedLegIK(footRX, p, 0)
        };
      }
    }
  };

  // ==========================================================================
  // VARIANT 2: `dialogue_elder_preach` — JAMBAVAN INSPIRING AWAKENING CALL!
  // ==========================================================================
  var DIALOGUE_ELDER_PREACH = {
    label: 'Elder Preaching / Awakening (Jambavan)',
    views: {
      hero: function (t, ctx) {
        var p = ctx.profile;
        // Weightier, deeper elder emphasis cadence
        var c = sampleSpeechCadence(t, 0.84, 523, ctx.intensity);
        var footLX = p.hipW * 0.56;
        var footRX = -p.hipW * 0.48;
        var baseRootY = computeStraightRootY(p, p.hipW * 0.22, 0.990);

        return {
          view: 'hero',
          rootX: 5.0 + c.sway * 1.5,
          rootY: baseRootY + (1 - c.breath) * 1.1,
          airLiftY: 0,
          pelvisAngle: 0.015,
          spineAngle: 0.045 + c.cadence * 0.025,
          chestAngle: -0.022 + c.breath * 0.020 + c.cadence * 0.018,
          neckAngle: -0.020,
          headAngle: -0.015 + c.nod * 0.050,
          breath: c.breath,

          armLFront: false,
          armRFront: true,
          legLFront: false,
          legRFront: true,
          tailMode: 'calm_curve',
          propMode: 'hidden',

          // Leading far arm (`armL`): wise proclaiming/invoking gesture pointing forward-upward!
          armL: {
            mode: 'fk',
            upperAngle: 0.78 + c.cadence * 0.12,
            lowerAngle: 1.84 + c.lag * 0.16,
            upperScale: 0.98,
            lowerScale: 0.98,
            handGesture: 'point',
            handAngleOffset: 0.12
          },
          // Near arm (`armR`): weighty open elder palm poised at heart/chest emphasizing wisdom
          armR: {
            mode: 'fk',
            upperAngle: -0.04 + c.lag * 0.06,
            lowerAngle: 1.52 + c.cadence * 0.14,
            upperScale: 0.98,
            lowerScale: 0.94,
            handGesture: 'open_grace',
            handAngleOffset: 0.22
          },

          legL: groundedLegIK(footLX, p, 1),
          legR: groundedLegIK(footRX, p, 1)
        };
      },

      front: function (t, ctx) {
        var p = ctx.profile;
        var c = sampleSpeechCadence(t, 0.84, 523, ctx.intensity);
        var footLX = p.hipW * 0.34;
        var footRX = -p.hipW * 0.34;
        var baseRootY = computeStraightRootY(p, p.hipW * 0.06, 0.992);

        return {
          view: 'front',
          rootX: c.sway * 1.2,
          rootY: baseRootY + (1 - c.breath) * 1.1,
          airLiftY: 0,
          pelvisAngle: c.sway * 0.005,
          spineAngle: c.cadence * 0.012,
          chestAngle: c.cadence * 0.010,
          neckAngle: 0,
          headAngle: c.nod * 0.032,
          headOffsetY: c.nod * 2.0,
          breath: c.breath,

          armLFront: true,
          armRFront: true,
          legLFront: false,
          legRFront: false,
          tailMode: 'calm_curve',
          propMode: 'hidden',

          // Viewer's right (`armL`): Authoritative wise raised proclaiming finger beside shoulder!
          armL: {
            mode: 'fk',
            upperAngle: 0.56 + c.cadence * 0.08,
            lowerAngle: 2.86 + c.lag * 0.10,
            upperScale: 0.90,
            lowerScale: 0.84,
            handScale: 1.10,
            handGesture: 'point',
            handAngleOffset: 0.20
          },
          // Viewer's left (`armR`): Warm grounded open palm at chest height
          armR: {
            mode: 'fk',
            upperAngle: -0.26 - c.lag * 0.04,
            lowerAngle: 1.76 + c.cadence * 0.14,
            upperScale: 0.88,
            lowerScale: 0.78,
            handScale: 1.06,
            handGesture: 'open_grace',
            handAngleOffset: 0.25
          },

          legL: groundedLegIK(footLX, p, 0),
          legR: groundedLegIK(footRX, p, 0)
        };
      },

      side: function (t, ctx) {
        var p = ctx.profile;
        var c = sampleSpeechCadence(t, 0.84, 523, ctx.intensity);
        var footLX = p.hipW * 0.44;
        var footRX = -p.hipW * 0.34;
        var baseRootY = computeStraightRootY(p, p.hipW * 0.24, 0.990);

        return {
          view: 'side',
          rootX: 4.5 + c.sway * 1.2,
          rootY: baseRootY + (1 - c.breath) * 1.1,
          airLiftY: 0,
          pelvisAngle: 0.018,
          spineAngle: 0.050 + c.cadence * 0.025,
          chestAngle: -0.024 + c.breath * 0.020,
          neckAngle: -0.022,
          headAngle: -0.018 + c.nod * 0.055,
          breath: c.breath,

          armLFront: false,
          armRFront: true,
          legLFront: false,
          legRFront: true,
          tailMode: 'calm_curve',
          propMode: 'hidden',

          armL: {
            mode: 'fk',
            upperAngle: 0.84 + c.cadence * 0.12,
            lowerAngle: 1.88 + c.lag * 0.16,
            upperScale: 0.98,
            lowerScale: 0.98,
            handGesture: 'point',
            handAngleOffset: 0.12
          },
          armR: {
            mode: 'fk',
            upperAngle: 0.04 + c.lag * 0.06,
            lowerAngle: 1.58 + c.cadence * 0.14,
            upperScale: 0.98,
            lowerScale: 0.95,
            handGesture: 'open_grace',
            handAngleOffset: 0.22
          },

          legL: groundedLegIK(footLX, p, 1),
          legR: groundedLegIK(footRX, p, 1)
        };
      },

      back: function (t, ctx) {
        var p = ctx.profile;
        var c = sampleSpeechCadence(t, 0.84, 523, ctx.intensity);
        var footLX = -p.hipW * 0.34;
        var footRX = p.hipW * 0.34;
        var baseRootY = computeStraightRootY(p, p.hipW * 0.06, 0.992);

        return {
          view: 'back',
          rootX: -c.sway * 1.2,
          rootY: baseRootY + (1 - c.breath) * 1.1,
          airLiftY: 0,
          pelvisAngle: -c.sway * 0.005,
          spineAngle: -c.cadence * 0.010,
          chestAngle: -c.cadence * 0.008,
          neckAngle: 0,
          headAngle: -c.nod * 0.025,
          breath: c.breath,

          armLFront: false,
          armRFront: false,
          legLFront: false,
          legRFront: false,
          hairOverBack: true,
          tailOverBack: true,
          tailMode: 'calm_curve',
          propMode: 'hidden',

          // Viewer's left (`armL`): proclaiming raised arm clear outside left shoulder
          armL: {
            mode: 'fk',
            upperAngle: -0.56 - c.cadence * 0.08,
            lowerAngle: -2.84 - c.lag * 0.10,
            upperScale: 0.88,
            lowerScale: 0.80,
            handGesture: 'point'
          },
          // Viewer's right (`armR`): poised behind chest
          armR: {
            mode: 'fk',
            upperAngle: 0.24 + c.lag * 0.04,
            lowerAngle: -1.70 - c.cadence * 0.10,
            upperScale: 0.86,
            lowerScale: 0.68,
            handGesture: 'open_grace'
          },

          legL: groundedLegIK(footLX, p, 0),
          legR: groundedLegIK(footRX, p, 0)
        };
      }
    }
  };

  // ==========================================================================
  // VARIANT 3: `dialogue_fearless_challenge` — MATA ANJANA PATIVRATA TEJ!
  // ==========================================================================
  var DIALOGUE_FEARLESS_CHALLENGE = {
    label: 'Fearless Pativrata Challenge (Anjana Part 5)',
    views: {
      hero: function (t, ctx) {
        var p = ctx.profile;
        var c = sampleSpeechCadence(t, 1.12, 719, ctx.intensity);
        var footLX = p.hipW * 0.62;
        var footRX = -p.hipW * 0.52;
        var baseRootY = computeStraightRootY(p, p.hipW * 0.28, 0.990);

        return {
          view: 'hero',
          rootX: 6.0 + c.sway * 1.1,
          rootY: baseRootY + (1 - c.breath) * 0.9,
          airLiftY: 0,
          pelvisAngle: -0.015,
          spineAngle: -0.018 + c.cadence * 0.018,
          chestAngle: -0.036 + c.breath * 0.022,  // proud unflinching dignity!
          neckAngle: 0.015,
          headAngle: -0.042 + c.nod * 0.038,      // fearless lifted chin!
          breath: c.breath,

          armLFront: false,
          armRFront: true,
          legLFront: false,
          legRFront: true,
          tailMode: 'heroic_up',
          propMode: 'hidden',

          // Far arm firmly holding saree pallu / guarding waist composure
          armL: {
            mode: 'fk',
            upperAngle: 0.06 + c.lag * 0.03,
            lowerAngle: -0.18 + c.lag * 0.04,
            handGesture: 'hold_cloth'
          },
          // Near right arm: razor-sharp fearless commanding forward point ("सामने आओ!")
          armR: {
            mode: 'fk',
            upperAngle: 1.32 + c.cadence * 0.08,
            lowerAngle: 1.58 + c.lag * 0.09,
            upperScale: 0.98,
            lowerScale: 0.98,
            handGesture: 'point',
            handAngleOffset: 0.04
          },

          legL: groundedLegIK(footLX, p, 1),
          legR: groundedLegIK(footRX, p, 1)
        };
      },

      front: function (t, ctx) {
        var p = ctx.profile;
        var c = sampleSpeechCadence(t, 1.12, 719, ctx.intensity);
        var footLX = p.hipW * 0.36;
        var footRX = -p.hipW * 0.36;
        var baseRootY = computeStraightRootY(p, p.hipW * 0.07, 0.992);

        return {
          view: 'front',
          rootX: c.sway * 1.0,
          rootY: baseRootY + (1 - c.breath) * 0.9,
          airLiftY: 0,
          pelvisAngle: 0,
          spineAngle: c.cadence * 0.010,
          chestAngle: c.cadence * 0.008,
          neckAngle: 0,
          headAngle: c.nod * 0.024,
          headOffsetY: -2.5,
          breath: c.breath,

          armLFront: false,
          armRFront: true,
          legLFront: false,
          legRFront: false,
          tailMode: 'heroic_up',
          propMode: 'hidden',

          // Viewer's right (`armL`): dignified saree/waist poise
          armL: {
            mode: 'fk',
            upperAngle: 0.24 + c.lag * 0.03,
            lowerAngle: -0.06,
            handGesture: 'hold_cloth'
          },
          // Viewer's left (`armR`): dynamic foreshortened challenge pointing straight at challenger!
          armR: {
            mode: 'fk',
            upperAngle: -0.44 - c.cadence * 0.06,
            lowerAngle: 2.38 + c.lag * 0.08,
            upperScale: 0.78,
            lowerScale: 0.62,
            handScale: 1.24,
            handGesture: 'point',
            handAngleOffset: 0.25
          },

          legL: groundedLegIK(footLX, p, 0),
          legR: groundedLegIK(footRX, p, 0)
        };
      },

      side: function (t, ctx) {
        var p = ctx.profile;
        var c = sampleSpeechCadence(t, 1.12, 719, ctx.intensity);
        var footLX = p.hipW * 0.50;
        var footRX = -p.hipW * 0.40;
        var baseRootY = computeStraightRootY(p, p.hipW * 0.28, 0.990);

        return {
          view: 'side',
          rootX: 5.5 + c.sway * 1.0,
          rootY: baseRootY + (1 - c.breath) * 0.9,
          airLiftY: 0,
          pelvisAngle: -0.015,
          spineAngle: -0.016 + c.cadence * 0.018,
          chestAngle: -0.038 + c.breath * 0.022,
          neckAngle: 0.018,
          headAngle: -0.048 + c.nod * 0.040,
          breath: c.breath,

          armLFront: false,
          armRFront: true,
          legLFront: false,
          legRFront: true,
          tailMode: 'heroic_up',
          propMode: 'hidden',

          armL: {
            mode: 'fk',
            upperAngle: -0.05,
            lowerAngle: 0.26,
            handGesture: 'hold_cloth'
          },
          armR: {
            mode: 'fk',
            upperAngle: 1.38 + c.cadence * 0.08,
            lowerAngle: 1.62 + c.lag * 0.09,
            upperScale: 0.98,
            lowerScale: 0.98,
            handGesture: 'point',
            handAngleOffset: 0.04
          },

          legL: groundedLegIK(footLX, p, 1),
          legR: groundedLegIK(footRX, p, 1)
        };
      },

      back: function (t, ctx) {
        var p = ctx.profile;
        var c = sampleSpeechCadence(t, 1.12, 719, ctx.intensity);
        var footLX = -p.hipW * 0.36;
        var footRX = p.hipW * 0.36;
        var baseRootY = computeStraightRootY(p, p.hipW * 0.07, 0.992);

        return {
          view: 'back',
          rootX: -c.sway * 1.0,
          rootY: baseRootY + (1 - c.breath) * 0.9,
          airLiftY: 0,
          pelvisAngle: 0,
          spineAngle: -c.cadence * 0.010,
          chestAngle: -c.cadence * 0.008,
          neckAngle: 0,
          headAngle: -c.nod * 0.020,
          headOffsetY: -2.5,
          breath: c.breath,

          armLFront: false,
          armRFront: false,
          legLFront: false,
          legRFront: false,
          hairOverBack: true,
          tailOverBack: true,
          tailMode: 'heroic_up',
          propMode: 'hidden',

          // Viewer's left (`armL`): guarding waist
          armL: {
            mode: 'fk',
            upperAngle: -0.24 - c.lag * 0.03,
            lowerAngle: 0.06,
            handGesture: 'hold_cloth'
          },
          // Viewer's right (`armR`): challenging arm pointing forward-away BEHIND right shoulder!
          armR: {
            mode: 'fk',
            upperAngle: 0.42 + c.cadence * 0.06,
            lowerAngle: 0.62 + c.lag * 0.06,
            upperScale: 0.80,
            lowerScale: 0.64,
            handGesture: 'point'
          },

          legL: groundedLegIK(footLX, p, 0),
          legR: groundedLegIK(footRX, p, 0)
        };
      }
    }
  };

  // ==========================================================================
  // VARIANT 4: `dialogue_shocked_recoil` — DIGNIFIED STARTLED RECOIL (PART 5!)
  // ==========================================================================
  var DIALOGUE_SHOCKED_RECOIL = {
    label: 'Shocked / Protective Recoil (Anjana Part 5)',
    views: {
      hero: function (t, ctx) {
        var p = ctx.profile;
        // Alert heightened breath (~2.7s cycle) — smooth & dignified, ZERO cartoon shake!
        var k = M.clamp(ctx.intensity !== undefined ? ctx.intensity : 1.0, 0.3, 1.4);
        var gasp = Math.sin(t * 2.35) * 0.5 + 0.5;
        var alertMicro = M.valueNoise1D(t * 1.15, 911) * k;

        var footLX = p.hipW * 0.58;
        var footRX = -p.hipW * 0.54;
        var baseRootY = computeStraightRootY(p, p.hipW * 0.30, 0.988);

        return {
          view: 'hero',
          rootX: -12 + alertMicro * 2.2,
          rootY: baseRootY + 2.0 + (1 - gasp) * 1.4,
          airLiftY: 0,
          pelvisAngle: -0.045,
          spineAngle: -0.075 + gasp * 0.018,       // authentic human step-back lean!
          chestAngle: -0.045 + gasp * 0.022,
          neckAngle: 0.045,
          headAngle: 0.020 + alertMicro * 0.045,   // alertly scanning around for invisible presence!
          breath: gasp,

          armLFront: false,
          armRFront: true,
          legLFront: false,
          legRFront: true,
          tailMode: 'calm_curve',
          propMode: 'hidden',

          // Far arm raised defensively open in startled surprise
          armL: {
            mode: 'fk',
            upperAngle: 0.44 + gasp * 0.05,
            lowerAngle: 2.28 + gasp * 0.06,
            upperScale: 0.94,
            lowerScale: 0.92,
            handGesture: 'open_grace',
            handAngleOffset: 0.25
          },
          // Near arm instinctively clutching silk pallu protectively over heart/collar!
          armR: {
            mode: 'ik',
            targetAnchor: 'chest',
            targetRelX: p.chestW * 0.14,
            targetRelY: -8 + (0.5 - gasp) * 3.0,
            bendDir: -1,
            upperScale: 0.94,
            lowerScale: 0.94,
            handGesture: 'hold_cloth',
            handAngleOffset: 0.25
          },

          legL: groundedLegIK(footLX, p, 1),
          legR: groundedLegIK(footRX, p, 1)
        };
      },

      front: function (t, ctx) {
        var p = ctx.profile;
        var k = M.clamp(ctx.intensity !== undefined ? ctx.intensity : 1.0, 0.3, 1.4);
        var gasp = Math.sin(t * 2.35) * 0.5 + 0.5;
        var alertMicro = M.valueNoise1D(t * 1.15, 911) * k;

        var footLX = p.hipW * 0.36;
        var footRX = -p.hipW * 0.36;
        var baseRootY = computeStraightRootY(p, p.hipW * 0.08, 0.990);

        return {
          view: 'front',
          rootX: alertMicro * 2.0,
          rootY: baseRootY + 2.0 + (1 - gasp) * 1.4,
          airLiftY: 0,
          pelvisAngle: alertMicro * 0.010,
          spineAngle: alertMicro * 0.012,
          chestAngle: alertMicro * 0.010,
          neckAngle: 0,
          headAngle: alertMicro * 0.040,
          headOffsetY: -2.0 - gasp * 1.6,
          breath: gasp,

          armLFront: true,
          armRFront: true,
          legLFront: false,
          legRFront: false,
          tailMode: 'calm_curve',
          propMode: 'hidden',

          // Viewer's right (`armL`): startled open hand raised protectively near collarbone
          armL: {
            mode: 'ik',
            targetAnchor: 'chest',
            targetRelX: p.chestW * 0.34,
            targetRelY: -12 + (0.5 - gasp) * 3.0,
            bendDir: 1,
            upperScale: 0.86,
            lowerScale: 0.82,
            handGesture: 'open_grace',
            handAngleOffset: -0.35
          },
          // Viewer's left (`armR`): clutching silk pallu protectively over heart
          armR: {
            mode: 'ik',
            targetAnchor: 'chest',
            targetRelX: -p.chestW * 0.14,
            targetRelY: -8 + (0.5 - gasp) * 3.0,
            bendDir: -1,
            upperScale: 0.86,
            lowerScale: 0.82,
            handGesture: 'hold_cloth',
            handAngleOffset: 0.35
          },

          legL: groundedLegIK(footLX, p, 0),
          legR: groundedLegIK(footRX, p, 0)
        };
      },

      side: function (t, ctx) {
        var p = ctx.profile;
        var k = M.clamp(ctx.intensity !== undefined ? ctx.intensity : 1.0, 0.3, 1.4);
        var gasp = Math.sin(t * 2.35) * 0.5 + 0.5;
        var alertMicro = M.valueNoise1D(t * 1.15, 911) * k;

        var footLX = p.hipW * 0.48;
        var footRX = -p.hipW * 0.44;
        var baseRootY = computeStraightRootY(p, p.hipW * 0.28, 0.988);

        return {
          view: 'side',
          rootX: -12 + alertMicro * 1.8,
          rootY: baseRootY + 2.0 + (1 - gasp) * 1.4,
          airLiftY: 0,
          pelvisAngle: -0.050,
          spineAngle: -0.085 + gasp * 0.020,
          chestAngle: -0.048 + gasp * 0.024,
          neckAngle: 0.052,
          headAngle: 0.025 + alertMicro * 0.042,
          breath: gasp,

          armLFront: false,
          armRFront: true,
          legLFront: false,
          legRFront: true,
          tailMode: 'calm_curve',
          propMode: 'hidden',

          armL: {
            mode: 'fk',
            upperAngle: 0.48 + gasp * 0.05,
            lowerAngle: 2.26 + gasp * 0.06,
            upperScale: 0.95,
            lowerScale: 0.92,
            handGesture: 'open_grace',
            handAngleOffset: 0.28
          },
          armR: {
            mode: 'ik',
            targetAnchor: 'chest',
            targetRelX: p.chestW * 0.36,
            targetRelY: -8 + (0.5 - gasp) * 3.0,
            bendDir: -1,
            upperScale: 0.94,
            lowerScale: 0.94,
            handGesture: 'hold_cloth',
            handAngleOffset: 0.28
          },

          legL: groundedLegIK(footLX, p, 1),
          legR: groundedLegIK(footRX, p, 1)
        };
      },

      back: function (t, ctx) {
        var p = ctx.profile;
        var k = M.clamp(ctx.intensity !== undefined ? ctx.intensity : 1.0, 0.3, 1.4);
        var gasp = Math.sin(t * 2.35) * 0.5 + 0.5;
        var alertMicro = M.valueNoise1D(t * 1.15, 911) * k;

        var footLX = -p.hipW * 0.36;
        var footRX = p.hipW * 0.36;
        var baseRootY = computeStraightRootY(p, p.hipW * 0.08, 0.990);

        return {
          view: 'back',
          rootX: -alertMicro * 2.0,
          rootY: baseRootY + 2.0 + (1 - gasp) * 1.4,
          airLiftY: 0,
          pelvisAngle: -alertMicro * 0.010,
          spineAngle: -alertMicro * 0.012,
          chestAngle: -alertMicro * 0.010,
          neckAngle: 0,
          headAngle: -alertMicro * 0.036,
          headOffsetY: -2.0 - gasp * 1.4,
          breath: gasp,

          // STRICT BACK DEPTH LAW: Protective hands 100% BEHIND torso!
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
            upperAngle: -0.26 - gasp * 0.03,
            lowerAngle: 2.35,
            upperScale: 0.84,
            lowerScale: 0.66,
            handGesture: 'open_grace'
          },
          armR: {
            mode: 'fk',
            upperAngle: 0.22 + gasp * 0.03,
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
  STUDIO.ActionManager.register('dialogue', {
    label: 'Dialogue & Acting',
    category: 'acting',
    defaultVariant: 'dialogue_talking',
    aliases: ['talk', 'preach', 'challenge', 'recoil', 'shocked'],
    variants: {
      dialogue_talking: DIALOGUE_TALKING,
      dialogue_elder_preach: DIALOGUE_ELDER_PREACH,
      dialogue_fearless_challenge: DIALOGUE_FEARLESS_CHALLENGE,
      dialogue_shocked_recoil: DIALOGUE_SHOCKED_RECOIL
    }
  });
})(window);