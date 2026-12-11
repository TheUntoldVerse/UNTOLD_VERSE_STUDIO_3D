/**
 * ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO (v6.4 / v6.6.1 Sync)
 * PHASE 2 — ACTION #9: actions/act_dialogue.js (v2.0 — True Cinema Acting)
 * ----------------------------------------------------------------------------
 * Hand-Crafted 4-View Acting & Storytelling Pack (`hero`, `front`, `side`, `back`):
 *  4 Real-Life Mythological Acting Variants (Organic Speech Cadence):
 *   1. `dialogue_talking`            — Expressive natural storytelling & conversation
 *   2. `dialogue_elder_preach`       — Wise inspiring command (Jambavan awakening Hanuman!)
 *   3. `dialogue_fearless_challenge` — Commanding Pativrata Tej (Mata Anjana: "सामने आओ!")
 *   4. `dialogue_shocked_recoil`     — Dignified startled protective recoil (Part 5 Vayu wind!)
 *
 * v2.0 Deep-Analysis Surgical Upgrades:
 *  1. Vertical Pillar Stance Synced to `rig_skeleton.js` v6.4 Tucked Hips:
 *     Eliminates 80–116px scissor-split shins in `hero`/`side` & A-frame splay in `front`/`back`!
 *  2. Unobstructed Chest in `dialogue_fearless_challenge` & `dialogue_talking`:
 *     Leading arm (`armL`) projects into open forward space (`+X`) while near arm (`armR`)
 *     holds waist/pallu or counter-gestures cleanly below the chest & necklace!
 *  3. Shortest-Arc Outward Transitions in `front` & `back` Views:
 *     Eliminates forearm stomach-crossing and bicep hairpin folds!
 *  4. Pure Anatomical FK in `dialogue_shocked_recoil` (zero IK shoulder jamming).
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
  // SHARED REAL-LIFE ACTING CADENCE & VERTICAL PILLAR GROUNDING HELPERS
  // ==========================================================================
  function computeStraightRootY(profile, maxFootDxFromHip, straightRatio) {
    var L = profile.thighLen + profile.shinLen;
    var targetReach = L * (straightRatio || 0.994);
    var dx = Math.min(Math.abs(maxFootDxFromHip || 0), targetReach * 0.35);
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

    var phraseA = M.valueNoise1D(p * 0.58, s) * 0.65 + Math.sin(p * 1.45) * 0.35;
    var phraseLag = M.valueNoise1D((p - 0.28) * 0.58, s) * 0.65 + Math.sin((p - 0.28) * 1.45) * 0.35;
    var nod = M.valueNoise1D((p - 0.16) * 0.85, s + 41) * 0.55 + Math.sin(p * 1.95) * 0.25;
    var breath = Math.sin(t * 1.55) * 0.5 + 0.5;
    var poise = Math.sin(t * 0.62) * 0.35 * k;

    return {
      cadence: phraseA * k,
      lag: phraseLag * k,
      nod: nod * k,
      breath: breath,
      poise: poise,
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
        // Vertical pillar stance aligned directly under v6.4 Hero hip sockets!
        var footLX = p.hipW * 0.255;
        var footRX = -p.hipW * 0.245;
        var baseRootY = computeStraightRootY(p, p.hipW * 0.05, 0.994);

        return {
          view: 'hero',
          rootX: 1.0 + c.poise,
          rootY: baseRootY + (1 - c.breath) * 0.85,
          airLiftY: 0,
          pelvisAngle: 0,
          spineAngle: 0.018 + c.cadence * 0.016,
          chestAngle: -0.012 + c.breath * 0.014 + c.cadence * 0.012,
          neckAngle: -0.008,
          headAngle: 0.012 + c.nod * 0.045,
          breath: c.breath,

          armLFront: false,
          armRFront: true,
          legLFront: false,
          legRFront: true,
          tailMode: 'calm_curve',
          propMode: 'hidden',

          // Leading arm (`armL`): expressive open-palm cadence into open forward space (+X)
          armL: {
            mode: 'fk',
            upperAngle: 0.22 + c.cadence * 0.07,
            lowerAngle: 1.18 + c.lag * 0.16,
            upperScale: 0.96,
            lowerScale: 0.92,
            handGesture: 'open_grace',
            handAngleOffset: -0.22
          },
          // Near arm (`armR`): warm relaxed counter-gesture at waist/hip level (leaves chest 100% clear!)
          armR: {
            mode: 'fk',
            upperAngle: -0.06 + c.lag * 0.05,
            lowerAngle: 0.68 + c.cadence * 0.12,
            upperScale: 0.94,
            lowerScale: 0.84,
            handGesture: 'open_grace',
            handAngleOffset: -0.10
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
        var baseRootY = computeStraightRootY(p, p.hipW * 0.03, 0.994);

        return {
          view: 'front',
          rootX: c.poise * 0.7,
          rootY: baseRootY + (1 - c.breath) * 0.85,
          airLiftY: 0,
          pelvisAngle: 0,
          spineAngle: c.cadence * 0.008,
          chestAngle: c.cadence * 0.006,
          neckAngle: 0,
          headAngle: c.nod * 0.028,
          headOffsetY: c.nod * 1.8,
          breath: c.breath,

          armLFront: true,
          armRFront: true,
          legLFront: false,
          legRFront: false,
          tailMode: 'calm_curve',
          propMode: 'hidden',

          // Viewer's right (`armL`): foreshortened open palm gesturing forward-outward (+X)
          // Same-sign positive angles -> smooth natural lift with zero stomach-crossing!
          armL: {
            mode: 'fk',
            upperAngle: 0.16 + c.cadence * 0.05,
            lowerAngle: 0.58 + c.lag * 0.14,
            upperScale: 0.88,
            lowerScale: 0.70,
            handScale: 1.08,
            handGesture: 'open_grace',
            handAngleOffset: 0.24
          },
          // Viewer's left (`armR`): gentle supporting open-palm poise (-X)
          armR: {
            mode: 'fk',
            upperAngle: -0.12 - c.lag * 0.03,
            lowerAngle: -0.28 - c.lag * 0.07,
            upperScale: 0.92,
            lowerScale: 0.82,
            handGesture: 'open_grace',
            handAngleOffset: -0.14
          },

          legL: groundedLegIK(footLX, p, 0),
          legR: groundedLegIK(footRX, p, 0)
        };
      },

      side: function (t, ctx) {
        var p = ctx.profile;
        var c = sampleSpeechCadence(t, 1.0, 311, ctx.intensity);
        var footLX = p.hipW * 0.09;
        var footRX = -p.hipW * 0.04;
        var baseRootY = computeStraightRootY(p, p.hipW * 0.05, 0.994);

        return {
          view: 'side',
          rootX: 1.0 + c.poise,
          rootY: baseRootY + (1 - c.breath) * 0.85,
          airLiftY: 0,
          pelvisAngle: 0,
          spineAngle: 0.020 + c.cadence * 0.018,
          chestAngle: -0.014 + c.breath * 0.016,
          neckAngle: -0.008,
          headAngle: 0.015 + c.nod * 0.048,
          breath: c.breath,

          armLFront: false,
          armRFront: true,
          legLFront: false,
          legRFront: true,
          tailMode: 'calm_curve',
          propMode: 'hidden',

          armL: {
            mode: 'fk',
            upperAngle: 0.22 + c.lag * 0.06,
            lowerAngle: 0.95 + c.lag * 0.14,
            handGesture: 'open_grace',
            handAngleOffset: -0.18
          },
          armR: {
            mode: 'fk',
            upperAngle: 0.06 + c.cadence * 0.07,
            lowerAngle: 1.38 + c.lag * 0.16,
            upperScale: 0.96,
            lowerScale: 0.94,
            handGesture: 'open_grace',
            handAngleOffset: -0.14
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
        var baseRootY = computeStraightRootY(p, p.hipW * 0.03, 0.994);

        return {
          view: 'back',
          rootX: -c.poise * 0.7,
          rootY: baseRootY + (1 - c.breath) * 0.85,
          airLiftY: 0,
          pelvisAngle: 0,
          spineAngle: 0,
          chestAngle: 0,
          neckAngle: 0,
          headAngle: -c.nod * 0.024,
          headOffsetY: c.nod * 1.5,
          breath: c.breath,

          armLFront: false,
          armRFront: false,
          legLFront: false,
          legRFront: false,
          hairOverBack: true,
          tailOverBack: true,
          tailMode: 'calm_curve',
          propMode: 'hidden',

          // Viewer's left (`armL`, -X): same-sign negative angles -> clean outward-forward gesture!
          armL: {
            mode: 'fk',
            upperAngle: -0.16 - c.cadence * 0.05,
            lowerAngle: -0.58 - c.lag * 0.12,
            upperScale: 0.88,
            lowerScale: 0.70,
            handGesture: 'open_grace'
          },
          // Viewer's right (`armR`, +X): same-sign positive angles
          armR: {
            mode: 'fk',
            upperAngle: 0.12 + c.lag * 0.03,
            lowerAngle: 0.28 + c.lag * 0.07,
            upperScale: 0.92,
            lowerScale: 0.80,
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
        var c = sampleSpeechCadence(t, 0.84, 523, ctx.intensity);
        var footLX = p.hipW * 0.28;
        var footRX = -p.hipW * 0.26;
        var baseRootY = computeStraightRootY(p, p.hipW * 0.07, 0.993);

        return {
          view: 'hero',
          rootX: 2.5 + c.poise,
          rootY: baseRootY + (1 - c.breath) * 0.95,
          airLiftY: 0,
          pelvisAngle: 0.012,
          spineAngle: 0.036 + c.cadence * 0.020,
          chestAngle: -0.020 + c.breath * 0.018 + c.cadence * 0.014,
          neckAngle: -0.016,
          headAngle: -0.012 + c.nod * 0.042,
          breath: c.breath,

          armLFront: false,
          armRFront: true,
          legLFront: false,
          legRFront: true,
          tailMode: 'calm_curve',
          propMode: 'hidden',

          // Leading far arm (`armL`): wise proclaiming gesture pointing forward-upward into open space!
          armL: {
            mode: 'fk',
            upperAngle: 0.68 + c.cadence * 0.10,
            lowerAngle: 1.82 + c.lag * 0.14,
            upperScale: 0.96,
            lowerScale: 0.94,
            handGesture: 'point',
            handAngleOffset: 0.14
          },
          // Near arm (`armR`): grounded elder open palm poised near lower rib/waist (chest unobstructed!)
          armR: {
            mode: 'fk',
            upperAngle: -0.04 + c.lag * 0.05,
            lowerAngle: 0.82 + c.cadence * 0.12,
            upperScale: 0.94,
            lowerScale: 0.86,
            handGesture: 'open_grace',
            handAngleOffset: -0.08
          },

          legL: groundedLegIK(footLX, p, 1),
          legR: groundedLegIK(footRX, p, 1)
        };
      },

      front: function (t, ctx) {
        var p = ctx.profile;
        var c = sampleSpeechCadence(t, 0.84, 523, ctx.intensity);
        var footLX = p.hipW * 0.33;
        var footRX = -p.hipW * 0.33;
        var baseRootY = computeStraightRootY(p, p.hipW * 0.05, 0.993);

        return {
          view: 'front',
          rootX: c.poise * 0.8,
          rootY: baseRootY + (1 - c.breath) * 0.95,
          airLiftY: 0,
          pelvisAngle: 0,
          spineAngle: c.cadence * 0.010,
          chestAngle: c.cadence * 0.008,
          neckAngle: 0,
          headAngle: c.nod * 0.028,
          headOffsetY: c.nod * 1.8,
          breath: c.breath,

          armLFront: true,
          armRFront: true,
          legLFront: false,
          legRFront: false,
          tailMode: 'calm_curve',
          propMode: 'hidden',

          // Viewer's right (`armL`): Authoritative wise raised proclaiming finger beside right shoulder!
          armL: {
            mode: 'fk',
            upperAngle: 0.42 + c.cadence * 0.07,
            lowerAngle: 2.68 + c.lag * 0.09,
            upperScale: 0.88,
            lowerScale: 0.82,
            handScale: 1.10,
            handGesture: 'point',
            handAngleOffset: 0.22
          },
          // Viewer's left (`armR`): Same-sign negative outward-forward open palm (ZERO belly crossing!)
          armR: {
            mode: 'fk',
            upperAngle: -0.16 - c.lag * 0.04,
            lowerAngle: -0.58 - c.cadence * 0.12,
            upperScale: 0.90,
            lowerScale: 0.72,
            handScale: 1.06,
            handGesture: 'open_grace',
            handAngleOffset: -0.24
          },

          legL: groundedLegIK(footLX, p, 0),
          legR: groundedLegIK(footRX, p, 0)
        };
      },

      side: function (t, ctx) {
        var p = ctx.profile;
        var c = sampleSpeechCadence(t, 0.84, 523, ctx.intensity);
        var footLX = p.hipW * 0.12;
        var footRX = -p.hipW * 0.06;
        var baseRootY = computeStraightRootY(p, p.hipW * 0.07, 0.993);

        return {
          view: 'side',
          rootX: 2.5 + c.poise,
          rootY: baseRootY + (1 - c.breath) * 0.95,
          airLiftY: 0,
          pelvisAngle: 0.014,
          spineAngle: 0.040 + c.cadence * 0.020,
          chestAngle: -0.022 + c.breath * 0.018,
          neckAngle: -0.018,
          headAngle: -0.014 + c.nod * 0.045,
          breath: c.breath,

          armLFront: false,
          armRFront: true,
          legLFront: false,
          legRFront: true,
          tailMode: 'calm_curve',
          propMode: 'hidden',

          armL: {
            mode: 'fk',
            upperAngle: 0.74 + c.cadence * 0.10,
            lowerAngle: 1.86 + c.lag * 0.14,
            upperScale: 0.96,
            lowerScale: 0.96,
            handGesture: 'point',
            handAngleOffset: 0.14
          },
          armR: {
            mode: 'fk',
            upperAngle: 0.02 + c.lag * 0.05,
            lowerAngle: 0.92 + c.cadence * 0.12,
            upperScale: 0.96,
            lowerScale: 0.90,
            handGesture: 'open_grace',
            handAngleOffset: -0.10
          },

          legL: groundedLegIK(footLX, p, 1),
          legR: groundedLegIK(footRX, p, 1)
        };
      },

      back: function (t, ctx) {
        var p = ctx.profile;
        var c = sampleSpeechCadence(t, 0.84, 523, ctx.intensity);
        var footLX = -p.hipW * 0.33;
        var footRX = p.hipW * 0.33;
        var baseRootY = computeStraightRootY(p, p.hipW * 0.05, 0.993);

        return {
          view: 'back',
          rootX: -c.poise * 0.8,
          rootY: baseRootY + (1 - c.breath) * 0.95,
          airLiftY: 0,
          pelvisAngle: 0,
          spineAngle: 0,
          chestAngle: 0,
          neckAngle: 0,
          headAngle: -c.nod * 0.022,
          breath: c.breath,

          armLFront: false,
          armRFront: false,
          legLFront: false,
          legRFront: false,
          hairOverBack: true,
          tailOverBack: true,
          tailMode: 'calm_curve',
          propMode: 'hidden',

          // Viewer's left (`armL`, -X): proclaiming raised arm clear outside left shoulder!
          armL: {
            mode: 'fk',
            upperAngle: -0.42 - c.cadence * 0.07,
            lowerAngle: -2.68 - c.lag * 0.09,
            upperScale: 0.88,
            lowerScale: 0.80,
            handGesture: 'point'
          },
          // Viewer's right (`armR`, +X): same-sign positive outward poise
          armR: {
            mode: 'fk',
            upperAngle: 0.16 + c.lag * 0.04,
            lowerAngle: 0.52 + c.cadence * 0.10,
            upperScale: 0.90,
            lowerScale: 0.74,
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
        var footLX = p.hipW * 0.29;
        var footRX = -p.hipW * 0.26;
        var baseRootY = computeStraightRootY(p, p.hipW * 0.08, 0.993);

        return {
          view: 'hero',
          rootX: 2.5 + c.poise,
          rootY: baseRootY + (1 - c.breath) * 0.85,
          airLiftY: 0,
          pelvisAngle: -0.012,
          spineAngle: -0.015 + c.cadence * 0.014,
          chestAngle: -0.032 + c.breath * 0.018,  // proud unflinching Pativrata dignity!
          neckAngle: 0.014,
          headAngle: -0.038 + c.nod * 0.032,      // fearless lifted chin!
          breath: c.breath,

          armLFront: false,
          armRFront: true,
          legLFront: false,
          legRFront: true,
          tailMode: 'heroic_up',
          propMode: 'hidden',

          // Leading arm (`armL`): extends decisively FORWARD (+X) into open space
          // pointing at the challenger ("सामने आओ!") — leaves chest & Necklace 100% clear!
          armL: {
            mode: 'fk',
            upperAngle: 1.26 + c.cadence * 0.07,
            lowerAngle: 1.54 + c.lag * 0.08,
            upperScale: 0.96,
            lowerScale: 0.96,
            handGesture: 'point',
            handAngleOffset: 0.04
          },
          // Near arm (`armR`): gracefully holding silk pallu / guarding waist composure
          armR: {
            mode: 'fk',
            upperAngle: -0.10 - c.lag * 0.02,
            lowerAngle: 0.72 + c.lag * 0.04,
            upperScale: 0.92,
            lowerScale: 0.78,
            handGesture: 'hold_cloth',
            handAngleOffset: -0.12
          },

          legL: groundedLegIK(footLX, p, 1),
          legR: groundedLegIK(footRX, p, 1)
        };
      },

      front: function (t, ctx) {
        var p = ctx.profile;
        var c = sampleSpeechCadence(t, 1.12, 719, ctx.intensity);
        var footLX = p.hipW * 0.34;
        var footRX = -p.hipW * 0.34;
        var baseRootY = computeStraightRootY(p, p.hipW * 0.06, 0.993);

        return {
          view: 'front',
          rootX: c.poise * 0.7,
          rootY: baseRootY + (1 - c.breath) * 0.85,
          airLiftY: 0,
          pelvisAngle: 0,
          spineAngle: c.cadence * 0.008,
          chestAngle: c.cadence * 0.006,
          neckAngle: 0,
          headAngle: c.nod * 0.020,
          headOffsetY: -2.2,
          breath: c.breath,

          armLFront: true,
          armRFront: true,
          legLFront: false,
          legRFront: false,
          tailMode: 'heroic_up',
          propMode: 'hidden',

          // Viewer's right (`armL`): 3D-continuous foreshortened challenge point straight at challenger!
          // Same-sign positive angles (`+0.42 -> +1.18`) -> zero bicep fold & zero stomach-crossing!
          armL: {
            mode: 'fk',
            upperAngle: 0.42 + c.cadence * 0.05,
            lowerAngle: 1.18 + c.lag * 0.07,
            upperScale: 0.78,
            lowerScale: 0.62,
            handScale: 1.20,
            handGesture: 'point',
            handAngleOffset: 0.18
          },
          // Viewer's left (`armR`): dignified saree pallu / waist poise
          armR: {
            mode: 'fk',
            upperAngle: -0.14 - c.lag * 0.02,
            lowerAngle: -0.32,
            upperScale: 0.90,
            lowerScale: 0.76,
            handGesture: 'hold_cloth'
          },

          legL: groundedLegIK(footLX, p, 0),
          legR: groundedLegIK(footRX, p, 0)
        };
      },

      side: function (t, ctx) {
        var p = ctx.profile;
        var c = sampleSpeechCadence(t, 1.12, 719, ctx.intensity);
        var footLX = p.hipW * 0.13;
        var footRX = -p.hipW * 0.07;
        var baseRootY = computeStraightRootY(p, p.hipW * 0.08, 0.993);

        return {
          view: 'side',
          rootX: 2.5 + c.poise,
          rootY: baseRootY + (1 - c.breath) * 0.85,
          airLiftY: 0,
          pelvisAngle: -0.012,
          spineAngle: -0.014 + c.cadence * 0.014,
          chestAngle: -0.034 + c.breath * 0.020,
          neckAngle: 0.016,
          headAngle: -0.042 + c.nod * 0.035,
          breath: c.breath,

          armLFront: false,
          armRFront: true,
          legLFront: false,
          legRFront: true,
          tailMode: 'heroic_up',
          propMode: 'hidden',

          armL: {
            mode: 'fk',
            upperAngle: 1.32 + c.cadence * 0.07,
            lowerAngle: 1.58 + c.lag * 0.08,
            upperScale: 0.98,
            lowerScale: 0.98,
            handGesture: 'point',
            handAngleOffset: 0.04
          },
          armR: {
            mode: 'fk',
            upperAngle: -0.06,
            lowerAngle: 0.56,
            upperScale: 0.94,
            lowerScale: 0.82,
            handGesture: 'hold_cloth'
          },

          legL: groundedLegIK(footLX, p, 1),
          legR: groundedLegIK(footRX, p, 1)
        };
      },

      back: function (t, ctx) {
        var p = ctx.profile;
        var c = sampleSpeechCadence(t, 1.12, 719, ctx.intensity);
        var footLX = -p.hipW * 0.34;
        var footRX = p.hipW * 0.34;
        var baseRootY = computeStraightRootY(p, p.hipW * 0.06, 0.993);

        return {
          view: 'back',
          rootX: -c.poise * 0.7,
          rootY: baseRootY + (1 - c.breath) * 0.85,
          airLiftY: 0,
          pelvisAngle: 0,
          spineAngle: 0,
          chestAngle: 0,
          neckAngle: 0,
          headAngle: -c.nod * 0.018,
          headOffsetY: -2.2,
          breath: c.breath,

          armLFront: false,
          armRFront: false,
          legLFront: false,
          legRFront: false,
          hairOverBack: true,
          tailOverBack: true,
          tailMode: 'heroic_up',
          propMode: 'hidden',

          // Viewer's left (`armL`, -X): challenging arm pointing forward-away (-0.42 -> -1.18)
          armL: {
            mode: 'fk',
            upperAngle: -0.42 - c.cadence * 0.05,
            lowerAngle: -1.18 - c.lag * 0.07,
            upperScale: 0.78,
            lowerScale: 0.62,
            handGesture: 'point'
          },
          // Viewer's right (`armR`, +X): guarding waist/pallu
          armR: {
            mode: 'fk',
            upperAngle: 0.14 + c.lag * 0.02,
            lowerAngle: 0.32,
            upperScale: 0.90,
            lowerScale: 0.76,
            handGesture: 'hold_cloth'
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
        var k = M.clamp(ctx.intensity !== undefined ? ctx.intensity : 1.0, 0.3, 1.4);
        var gasp = Math.sin(t * 2.25) * 0.5 + 0.5;
        var alertMicro = M.valueNoise1D(t * 1.10, 911) * k;

        var footLX = p.hipW * 0.27;
        var footRX = -p.hipW * 0.26;
        var baseRootY = computeStraightRootY(p, p.hipW * 0.07, 0.993);

        return {
          view: 'hero',
          rootX: -6.0 + alertMicro * 1.0,
          rootY: baseRootY + 1.2 + (1 - gasp) * 1.1,
          airLiftY: 0,
          pelvisAngle: -0.032,
          spineAngle: -0.062 + gasp * 0.014,       // authentic human step-back lean!
          chestAngle: -0.036 + gasp * 0.018,
          neckAngle: 0.038,
          headAngle: 0.018 + alertMicro * 0.035,
          breath: gasp,

          armLFront: false,
          armRFront: true,
          legLFront: false,
          legRFront: true,
          tailMode: 'calm_curve',
          propMode: 'hidden',

          // Leading arm (`armL`): startled protective open palm raised ahead of shoulder!
          armL: {
            mode: 'fk',
            upperAngle: 0.34 + gasp * 0.04,
            lowerAngle: 2.42 + gasp * 0.05,
            upperScale: 0.90,
            lowerScale: 0.86,
            handGesture: 'open_grace',
            handAngleOffset: 0.32
          },
          // Near arm (`armR`): pure anatomical FK folding gracefully up to clutch silk pallu over heart!
          armR: {
            mode: 'fk',
            upperAngle: -0.12 - gasp * 0.02,
            lowerAngle: 2.18 + gasp * 0.04,
            upperScale: 0.88,
            lowerScale: 0.84,
            handGesture: 'hold_cloth',
            handAngleOffset: 0.45
          },

          legL: groundedLegIK(footLX, p, 1),
          legR: groundedLegIK(footRX, p, 1)
        };
      },

      front: function (t, ctx) {
        var p = ctx.profile;
        var k = M.clamp(ctx.intensity !== undefined ? ctx.intensity : 1.0, 0.3, 1.4);
        var gasp = Math.sin(t * 2.25) * 0.5 + 0.5;
        var alertMicro = M.valueNoise1D(t * 1.10, 911) * k;

        var footLX = p.hipW * 0.33;
        var footRX = -p.hipW * 0.33;
        var baseRootY = computeStraightRootY(p, p.hipW * 0.05, 0.993);

        return {
          view: 'front',
          rootX: alertMicro * 0.9,
          rootY: baseRootY + 1.2 + (1 - gasp) * 1.1,
          airLiftY: 0,
          pelvisAngle: 0,
          spineAngle: alertMicro * 0.008,
          chestAngle: alertMicro * 0.006,
          neckAngle: 0,
          headAngle: alertMicro * 0.032,
          headOffsetY: -1.8 - gasp * 1.2,
          breath: gasp,

          armLFront: true,
          armRFront: true,
          legLFront: false,
          legRFront: false,
          tailMode: 'calm_curve',
          propMode: 'hidden',

          // Viewer's right (`armL`): startled open hand raised protectively beside right shoulder
          // Same-sign positive angles (`+0.24 -> +2.78`) -> zero bicep fold!
          armL: {
            mode: 'fk',
            upperAngle: 0.24 + gasp * 0.03,
            lowerAngle: 2.78 + gasp * 0.04,
            upperScale: 0.86,
            lowerScale: 0.76,
            handGesture: 'open_grace',
            handAngleOffset: 0.24
          },
          // Viewer's left (`armR`): clutching silk pallu protectively over heart (-14, -475)
          armR: {
            mode: 'fk',
            upperAngle: -0.18 - gasp * 0.02,
            lowerAngle: 2.24 + gasp * 0.04,
            upperScale: 0.86,
            lowerScale: 0.78,
            handGesture: 'hold_cloth',
            handAngleOffset: 0.48
          },

          legL: groundedLegIK(footLX, p, 0),
          legR: groundedLegIK(footRX, p, 0)
        };
      },

      side: function (t, ctx) {
        var p = ctx.profile;
        var k = M.clamp(ctx.intensity !== undefined ? ctx.intensity : 1.0, 0.3, 1.4);
        var gasp = Math.sin(t * 2.25) * 0.5 + 0.5;
        var alertMicro = M.valueNoise1D(t * 1.10, 911) * k;

        var footLX = p.hipW * 0.12;
        var footRX = -p.hipW * 0.06;
        var baseRootY = computeStraightRootY(p, p.hipW * 0.07, 0.993);

        return {
          view: 'side',
          rootX: -6.0 + alertMicro * 0.9,
          rootY: baseRootY + 1.2 + (1 - gasp) * 1.1,
          airLiftY: 0,
          pelvisAngle: -0.036,
          spineAngle: -0.070 + gasp * 0.016,
          chestAngle: -0.040 + gasp * 0.020,
          neckAngle: 0.042,
          headAngle: 0.022 + alertMicro * 0.034,
          breath: gasp,

          armLFront: false,
          armRFront: true,
          legLFront: false,
          legRFront: true,
          tailMode: 'calm_curve',
          propMode: 'hidden',

          armL: {
            mode: 'fk',
            upperAngle: 0.38 + gasp * 0.04,
            lowerAngle: 2.38 + gasp * 0.05,
            upperScale: 0.92,
            lowerScale: 0.88,
            handGesture: 'open_grace',
            handAngleOffset: 0.34
          },
          armR: {
            mode: 'fk',
            upperAngle: -0.06 - gasp * 0.02,
            lowerAngle: 2.12 + gasp * 0.04,
            upperScale: 0.90,
            lowerScale: 0.84,
            handGesture: 'hold_cloth',
            handAngleOffset: 0.45
          },

          legL: groundedLegIK(footLX, p, 1),
          legR: groundedLegIK(footRX, p, 1)
        };
      },

      back: function (t, ctx) {
        var p = ctx.profile;
        var k = M.clamp(ctx.intensity !== undefined ? ctx.intensity : 1.0, 0.3, 1.4);
        var gasp = Math.sin(t * 2.25) * 0.5 + 0.5;
        var alertMicro = M.valueNoise1D(t * 1.10, 911) * k;

        var footLX = -p.hipW * 0.33;
        var footRX = p.hipW * 0.33;
        var baseRootY = computeStraightRootY(p, p.hipW * 0.05, 0.993);

        return {
          view: 'back',
          rootX: -alertMicro * 0.9,
          rootY: baseRootY + 1.2 + (1 - gasp) * 1.1,
          airLiftY: 0,
          pelvisAngle: 0,
          spineAngle: -alertMicro * 0.008,
          chestAngle: -alertMicro * 0.006,
          neckAngle: 0,
          headAngle: -alertMicro * 0.028,
          headOffsetY: -1.8 - gasp * 1.1,
          breath: gasp,

          armLFront: false,
          armRFront: false,
          legLFront: false,
          legRFront: false,
          hairOverBack: true,
          tailOverBack: true,
          tailMode: 'calm_curve',
          propMode: 'hidden',

          // Viewer's left (`armL`, -X): same-sign negative angles (`-0.24 -> -2.78`)
          armL: {
            mode: 'fk',
            upperAngle: -0.24 - gasp * 0.03,
            lowerAngle: -2.78 - gasp * 0.04,
            upperScale: 0.86,
            lowerScale: 0.74,
            handGesture: 'open_grace'
          },
          // Viewer's right (`armR`, +X): protective hand folded behind chest
          armR: {
            mode: 'fk',
            upperAngle: 0.18 + gasp * 0.02,
            lowerAngle: -2.24 - gasp * 0.04,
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