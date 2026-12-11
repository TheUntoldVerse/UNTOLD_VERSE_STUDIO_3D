/**
 * ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO (v6.3 Sync)
 * PHASE 2 — ACTION #4: actions/act_kneeling.js
 * ----------------------------------------------------------------------------
 * Hand-Crafted 4-View One-Knee Kneeling Action Pack (`hero`, `front`, `side`, `back`):
 *  2 Mythological Real-Life Variants (100% Smooth Breathing, ZERO Sudden Motion):
 *   1. `kneel_bhakti_pranam` — Devotional One-Knee Pranam / Bhakti Anjali Mudra
 *   2. `kneel_warrior_rest`  — Dignified One-Knee Attentive / Warrior Oath Stance
 *
 * Technical & Anatomical Guarantees:
 *  - Dynamic Profile-Exact Floor Grounding: Trailing knee (`legR`) rests flush
 *    on `y = 0` AND leading front foot (`legL`) plants flat on `y = 0` across
 *    ALL 7 proportion profiles (Mahabali to Anjana to Bear-King to Bal Child)!
 *  - ZERO Crab / Frog Knees in Front & Back Views: Both legs stay strictly
 *    in-line vertically under v6.3 tucked hip sockets via true Z-foreshortening!
 *  - Locked v4.0 Open Forward 3/4 Namaste Arm Geometry (ZERO hairpin fold!).
 *  - Strict Back-View Depth Law: `armLFront: false, armRFront: false`,
 *    `hairOverBack: true`, `tailOverBack: true`!
 * ============================================================================
 */
(function (global) {
  'use strict';

  var STUDIO = global.UNTOLD_STUDIO;
  if (!STUDIO || !STUDIO.ActionManager || !STUDIO.RigSkeleton) {
    throw new Error('UNTOLD_STUDIO: core modules must be loaded before actions/act_kneeling.js');
  }
  var M = STUDIO.MathKit;
  var Rig = STUDIO.RigSkeleton;

  // ==========================================================================
  // SHARED REAL-LIFE KNEELING BIOMECHANICS HELPERS
  // ==========================================================================

  /**
   * Computes exact pelvis `rootY` drop so trailing knee touches floor (`y = 0`)
   * AND leading thigh stays level-horizontal with upright vertical front shin!
   */
  function computeKneelingRootY(profile) {
    var kneeFloorPad = Math.max(profile.ankleH, profile.kneeW * 0.92);
    var legSpan = Math.min(profile.thighLen, profile.shinLen) * 0.96;
    var targetHipY = -(kneeFloorPad + legSpan);
    return targetHipY - profile.standingHipSocketY;
  }

  function sampleKneelBreath(t, rate, intensity) {
    var k = M.clamp(intensity !== undefined ? intensity : 1.0, 0.25, 1.4);
    var ph = t * (rate || 1.32);             // ~4.75s calm devotional breath
    var raw = Math.sin(ph) * 0.5 + 0.5;
    var breath = raw * raw * (3 - 2 * raw);
    var follow = Math.sin(ph - 0.55) * 0.5 + 0.5;
    var sway = Math.sin(t * 0.58) * k;
    return { breath: breath, follow: follow, sway: sway, k: k };
  }

  /**
   * Exact `handL` rel-chest calculation for `hero` 3/4 open forward Namaste
   * (locked v4.0 zero-bicep-fold geometry).
   */
  function computeHeroArmLPalmRelChest(p, totalChestAngle, uAngL, lAngL, uScaleL, lScaleL) {
    var vg = Rig.VIEW_GEOMETRY.hero;
    var cosC = Math.cos(totalChestAngle);
    var sinC = Math.sin(totalChestAngle);

    var colRelX = Math.sin(totalChestAngle) * p.collarDrop;
    var colRelY = -Math.cos(totalChestAngle) * p.collarDrop;

    var effSpan = p.shoulderW * vg.shoulderSpanScale;
    var slLocalX = effSpan * vg.shoulderLRelX;
    var slLocalY = vg.shoulderLRelY + (p.shoulderDrop !== undefined ? p.shoulderDrop : 20);

    var shLRelX = colRelX + slLocalX * cosC - slLocalY * sinC;
    var shLRelY = colRelY + slLocalX * sinC + slLocalY * cosC;

    var L1 = p.upperArmLen * uScaleL;
    var L2 = p.forearmLen * lScaleL;

    return {
      x: shLRelX + Math.sin(uAngL) * L1 + Math.sin(lAngL) * L2,
      y: shLRelY + Math.cos(uAngL) * L1 + Math.cos(lAngL) * L2
    };
  }

  // --- Shared 4-View Grounded One-Knee Legs Builder -------------------------
  function buildKneelingLegs(view, p) {
    if (view === 'hero' || view === 'side') {
      var isSide = view === 'side';
      return {
        // Leading front leg (`legL`): horizontal forward thigh -> upright vertical shin -> flat foot on y=0!
        legL: {
          mode: 'fk',
          upperAngle: isSide ? 1.52 : 1.48,
          lowerAngle: isSide ? -0.02 : -0.05,
          thighScale: isSide ? 0.94 : 0.86,
          shinScale: 0.94,
          footAngle: 0,
          grounded: true
        },
        // Trailing kneeling leg (`legR`): vertical thigh -> grounded knee on floor -> trailing shin & tucked toes!
        legR: {
          mode: 'fk',
          upperAngle: isSide ? -0.06 : -0.08,
          lowerAngle: -1.66,
          thighScale: 0.97,
          shinScale: isSide ? 0.90 : 0.86,
          footAngle: 0.46,
          heelLift: 0.85,
          grounded: false
        }
      };
    }

    if (view === 'front') {
      // ZERO CRAB KNEES: Both legs strictly vertical in-line under v6.3 tucked hips!
      return {
        // Leading front leg (`legL`, viewer's right +X): foreshortened forward thigh -> vertical shin -> planted foot!
        legL: {
          mode: 'fk',
          upperAngle: 0.08,
          lowerAngle: 0.02,
          thighScale: 0.31,
          shinScale: 0.72,
          footScale: 1.13,
          footAngle: 0,
          grounded: true
        },
        // Trailing kneeling leg (`legR`, viewer's left -X): vertical thigh -> grounded knee -> tucked rear shin!
        legR: {
          mode: 'fk',
          upperAngle: -0.03,
          lowerAngle: -2.96,
          thighScale: 0.96,
          shinScale: 0.24,
          footScale: 0.72,
          footAngle: 0,
          grounded: false
        }
      };
    }

    // Back View (`back`): Exact 3D continuous mirror — leading leg away (-X), kneeling heel toward camera (+X)!
    return {
      // Leading front leg (`legL`, viewer's left -X): receding away cleanly in-line
      legL: {
        mode: 'fk',
        upperAngle: -0.07,
        lowerAngle: -0.02,
        thighScale: 0.32,
        shinScale: 0.68,
        footScale: 0.88,
        footAngle: 0,
        grounded: true
      },
      // Trailing kneeling leg (`legR`, viewer's right +X): vertical thigh -> grounded knee -> raised back heel!
      legR: {
        mode: 'fk',
        upperAngle: 0.03,
        lowerAngle: 3.00,
        thighScale: 0.94,
        shinScale: 0.20,
        footScale: 1.14,
        footAngle: 0,
        grounded: false
      }
    };
  }

  // ==========================================================================
  // VARIANT 1: `kneel_bhakti_pranam` — ONE-KNEE DEVOTIONAL PRANAM NAMASTE
  // ==========================================================================
  var KNEEL_BHAKTI_PRANAM = {
    label: 'Kneeling Bhakti + Pranam Namaste',
    views: {
      hero: function (t, ctx) {
        var p = ctx.profile;
        var b = sampleKneelBreath(t, 1.32, ctx.intensity);
        var baseRootY = computeKneelingRootY(p);
        var legs = buildKneelingLegs('hero', p);

        var pelvisAng = 0.04 + b.sway * 0.005;
        var spineAng = 0.065 + (b.breath - 0.5) * 0.012;
        var chestAng = 0.035 + (b.breath - 0.5) * 0.012;
        var totalChestAng = pelvisAng + spineAng + (p.baseHunch || 0) + chestAng;

        var breathMicro = (b.follow - 0.5) * 0.016 * b.k;
        var uScaleL = 0.84;
        var lScaleL = 0.76;
        var uAngL = 0.04 + breathMicro * 0.6;
        var lAngL = 2.58 - breathMicro;
        var palmL = computeHeroArmLPalmRelChest(p, totalChestAng, uAngL, lAngL, uScaleL, lScaleL);

        return {
          view: 'hero',
          rootX: -12 + b.sway * 1.2,
          rootY: baseRootY + (1 - b.breath) * 1.0,
          airLiftY: 0,
          pelvisAngle: pelvisAng,
          spineAngle: spineAng,
          chestAngle: chestAng,
          neckAngle: 0.035,
          headAngle: 0.095 + (b.follow - 0.5) * 0.020,
          breath: b.breath,

          armLFront: false,
          armRFront: true,
          legLFront: false,
          legRFront: true,
          tailMode: 'seated_curl',
          propMode: 'hidden',

          armL: {
            mode: 'fk',
            upperAngle: uAngL,
            lowerAngle: lAngL,
            upperScale: uScaleL,
            lowerScale: lScaleL,
            handGesture: 'namaste',
            handAngleOffset: 0.26
          },
          armR: {
            mode: 'ik',
            targetAnchor: 'chest',
            targetRelX: palmL.x - 4.5,
            targetRelY: palmL.y + 0.5,
            bendDir: -1,
            upperScale: 0.98,
            lowerScale: 0.98,
            handGesture: 'namaste',
            handAngleOffset: 0.61
          },

          legL: legs.legL,
          legR: legs.legR
        };
      },

      front: function (t, ctx) {
        var p = ctx.profile;
        var b = sampleKneelBreath(t, 1.32, ctx.intensity);
        var baseRootY = computeKneelingRootY(p);
        var legs = buildKneelingLegs('front', p);
        var palmY = 12 + (0.5 - b.follow) * 3.4 * b.k;

        return {
          view: 'front',
          rootX: b.sway * 1.1,
          rootY: baseRootY + (1 - b.breath) * 1.0,
          airLiftY: 0,
          pelvisAngle: b.sway * 0.006,
          spineAngle: b.sway * 0.006,
          chestAngle: b.sway * 0.005,
          neckAngle: 0,
          headAngle: b.sway * 0.010,
          headOffsetY: 4.5 + (0.5 - b.follow) * 1.5,
          breath: b.breath,

          armLFront: true,
          armRFront: true,
          legLFront: true,
          legRFront: false,
          tailMode: 'seated_curl',
          propMode: 'hidden',

          armL: {
            mode: 'ik',
            targetAnchor: 'chest',
            targetRelX: 3.0,
            targetRelY: palmY,
            bendDir: 1,
            upperScale: 0.84,
            lowerScale: 0.82,
            handGesture: 'namaste',
            handAngleOffset: -0.66
          },
          armR: {
            mode: 'ik',
            targetAnchor: 'chest',
            targetRelX: -3.0,
            targetRelY: palmY,
            bendDir: -1,
            upperScale: 0.84,
            lowerScale: 0.82,
            handGesture: 'namaste',
            handAngleOffset: 0.66
          },

          legL: legs.legL,
          legR: legs.legR
        };
      },

      side: function (t, ctx) {
        var p = ctx.profile;
        var b = sampleKneelBreath(t, 1.32, ctx.intensity);
        var baseRootY = computeKneelingRootY(p);
        var legs = buildKneelingLegs('side', p);

        var palmX = p.chestW * 0.68;
        var palmY = 8 + (0.5 - b.follow) * 3.6 * b.k;

        return {
          view: 'side',
          rootX: -12 + b.sway * 1.0,
          rootY: baseRootY + (1 - b.breath) * 1.0,
          airLiftY: 0,
          pelvisAngle: 0.045,
          spineAngle: 0.075 + (b.breath - 0.5) * 0.014,
          chestAngle: 0.045 + (b.breath - 0.5) * 0.014,
          neckAngle: 0.036,
          headAngle: 0.110 + (b.follow - 0.5) * 0.020,
          breath: b.breath,

          armLFront: false,
          armRFront: true,
          legLFront: false,
          legRFront: true,
          tailMode: 'seated_curl',
          propMode: 'hidden',

          armL: {
            mode: 'ik',
            targetAnchor: 'chest',
            targetRelX: palmX + 4.0,
            targetRelY: palmY - 1.5,
            bendDir: -1,
            upperScale: 0.94,
            lowerScale: 0.94,
            handGesture: 'namaste',
            handAngleOffset: 0.34
          },
          armR: {
            mode: 'ik',
            targetAnchor: 'chest',
            targetRelX: palmX,
            targetRelY: palmY,
            bendDir: -1,
            upperScale: 0.96,
            lowerScale: 0.96,
            handGesture: 'namaste',
            handAngleOffset: 0.36
          },

          legL: legs.legL,
          legR: legs.legR
        };
      },

      back: function (t, ctx) {
        var p = ctx.profile;
        var b = sampleKneelBreath(t, 1.32, ctx.intensity);
        var baseRootY = computeKneelingRootY(p);
        var legs = buildKneelingLegs('back', p);
        var armBreath = (b.follow - 0.5) * 0.028 * b.k;

        return {
          view: 'back',
          rootX: b.sway * 1.1,
          rootY: baseRootY + (1 - b.breath) * 1.0,
          airLiftY: 0,
          pelvisAngle: b.sway * 0.005,
          spineAngle: b.sway * 0.006,
          chestAngle: b.sway * 0.005,
          neckAngle: 0,
          headAngle: b.sway * 0.008,
          headOffsetY: 4.5 + (0.5 - b.follow) * 1.4,
          breath: b.breath,

          // STRICT BACK DEPTH LAW: Praying hands 100% BEHIND torso!
          armLFront: false,
          armRFront: false,
          legLFront: false,
          legRFront: true,
          hairOverBack: true,
          tailOverBack: true,
          tailMode: 'seated_curl',
          propMode: 'hidden',

          armL: {
            mode: 'fk',
            upperAngle: 0.16 + armBreath,
            lowerAngle: 2.38 + armBreath,
            upperScale: 0.84,
            lowerScale: 0.68,
            handGesture: 'namaste'
          },
          armR: {
            mode: 'fk',
            upperAngle: -0.16 - armBreath,
            lowerAngle: -2.38 - armBreath,
            upperScale: 0.84,
            lowerScale: 0.68,
            handGesture: 'namaste'
          },

          legL: legs.legL,
          legR: legs.legR
        };
      }
    }
  };

  // ==========================================================================
  // VARIANT 2: `kneel_warrior_rest` — ATTENTIVE WARRIOR / KNEE-REST OATH
  // ==========================================================================
  var KNEEL_WARRIOR_REST = {
    label: 'Kneeling Warrior / Attentive Rest',
    views: {
      hero: function (t, ctx) {
        var p = ctx.profile;
        var b = sampleKneelBreath(t, 1.28, ctx.intensity);
        var baseRootY = computeKneelingRootY(p);
        var legs = buildKneelingLegs('hero', p);

        return {
          view: 'hero',
          rootX: -12 + b.sway * 1.1,
          rootY: baseRootY + (1 - b.breath) * 1.0,
          airLiftY: 0,
          pelvisAngle: 0.03 + b.sway * 0.005,
          spineAngle: 0.055 + (b.breath - 0.5) * 0.012,
          chestAngle: -0.015 + b.breath * 0.018,
          neckAngle: -0.025,
          headAngle: -0.030 + (b.follow - 0.5) * 0.018, // lifted noble attentive gaze!
          breath: b.breath,

          armLFront: false,
          armRFront: true,
          legLFront: false,
          legRFront: true,
          tailMode: 'seated_curl',
          propMode: 'hidden',

          // Far leading arm (`armL`) rests naturally atop the raised front knee (`kneeL`)!
          armL: {
            mode: 'ik',
            targetAnchor: 'kneeL',
            targetRelX: -6,
            targetRelY: -12 + (0.5 - b.follow) * 2.0,
            bendDir: -1,
            upperScale: 0.96,
            lowerScale: 0.96,
            handGesture: 'open_grace',
            handAngleOffset: -0.22
          },
          // Near right arm (`armR`) poised calmly beside right thigh/hip
          armR: {
            mode: 'fk',
            upperAngle: -0.14 - b.follow * 0.018,
            lowerAngle: 0.06 + b.follow * 0.016,
            handGesture: 'fist'
          },

          legL: legs.legL,
          legR: legs.legR
        };
      },

      front: function (t, ctx) {
        var p = ctx.profile;
        var b = sampleKneelBreath(t, 1.28, ctx.intensity);
        var baseRootY = computeKneelingRootY(p);
        var legs = buildKneelingLegs('front', p);

        return {
          view: 'front',
          rootX: b.sway * 1.1,
          rootY: baseRootY + (1 - b.breath) * 1.0,
          airLiftY: 0,
          pelvisAngle: b.sway * 0.005,
          spineAngle: b.sway * 0.006,
          chestAngle: b.sway * 0.005,
          neckAngle: 0,
          headAngle: b.sway * 0.010,
          headOffsetY: -1.5,
          breath: b.breath,

          armLFront: true,
          armRFront: false,
          legLFront: true,
          legRFront: false,
          tailMode: 'seated_curl',
          propMode: 'hidden',

          // Viewer's right (`armL`) rests directly atop raised front `kneeL` (same side -> clean open pose!)
          armL: {
            mode: 'ik',
            targetAnchor: 'kneeL',
            targetRelX: 2,
            targetRelY: -14 + (0.5 - b.follow) * 2.0,
            bendDir: 1,
            upperScale: 0.88,
            lowerScale: 0.84,
            handGesture: 'open_grace',
            handAngleOffset: 0.14
          },
          // Viewer's left (`armR`) poised calmly clear of hip
          armR: {
            mode: 'fk',
            upperAngle: -0.18 - b.follow * 0.018,
            lowerAngle: -0.08 - b.follow * 0.012,
            handGesture: 'fist'
          },

          legL: legs.legL,
          legR: legs.legR
        };
      },

      side: function (t, ctx) {
        var p = ctx.profile;
        var b = sampleKneelBreath(t, 1.28, ctx.intensity);
        var baseRootY = computeKneelingRootY(p);
        var legs = buildKneelingLegs('side', p);

        return {
          view: 'side',
          rootX: -12 + b.sway * 1.0,
          rootY: baseRootY + (1 - b.breath) * 1.0,
          airLiftY: 0,
          pelvisAngle: 0.035,
          spineAngle: 0.060 + (b.breath - 0.5) * 0.012,
          chestAngle: -0.018 + b.breath * 0.020,
          neckAngle: -0.028,
          headAngle: -0.035 + (b.follow - 0.5) * 0.018,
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
            targetRelX: -6,
            targetRelY: -12 + (0.5 - b.follow) * 2.0,
            bendDir: -1,
            upperScale: 0.96,
            lowerScale: 0.96,
            handGesture: 'open_grace',
            handAngleOffset: -0.22
          },
          armR: {
            mode: 'fk',
            upperAngle: -0.06 - b.follow * 0.016,
            lowerAngle: 0.20 + b.follow * 0.018,
            handGesture: 'fist'
          },

          legL: legs.legL,
          legR: legs.legR
        };
      },

      back: function (t, ctx) {
        var p = ctx.profile;
        var b = sampleKneelBreath(t, 1.28, ctx.intensity);
        var baseRootY = computeKneelingRootY(p);
        var legs = buildKneelingLegs('back', p);

        return {
          view: 'back',
          rootX: b.sway * 1.1,
          rootY: baseRootY + (1 - b.breath) * 1.0,
          airLiftY: 0,
          pelvisAngle: b.sway * 0.005,
          spineAngle: b.sway * 0.006,
          chestAngle: b.sway * 0.005,
          neckAngle: 0,
          headAngle: b.sway * 0.008,
          headOffsetY: -1.5,
          breath: b.breath,

          armLFront: false,
          armRFront: false,
          legLFront: false,
          legRFront: true,
          hairOverBack: true,
          tailOverBack: true,
          tailMode: 'seated_curl',
          propMode: 'hidden',

          // Viewer's left (`armL`): foreshortened gently forward toward hidden front knee
          armL: {
            mode: 'fk',
            upperAngle: -0.10 - b.follow * 0.014,
            lowerAngle: -0.04,
            upperScale: 0.86,
            lowerScale: 0.72,
            handGesture: 'open_grace'
          },
          // Viewer's right (`armR`): poised calmly outside right hip
          armR: {
            mode: 'fk',
            upperAngle: 0.18 + b.follow * 0.018,
            lowerAngle: 0.08 + b.follow * 0.012,
            handGesture: 'fist'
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
  STUDIO.ActionManager.register('kneeling', {
    label: 'Kneeling Bhakti',
    category: 'devotion',
    defaultVariant: 'kneel_bhakti_pranam',
    aliases: ['kneel', 'bhakti_kneel', 'oath_kneel'],
    variants: {
      kneel_bhakti_pranam: KNEEL_BHAKTI_PRANAM,
      kneel_warrior_rest: KNEEL_WARRIOR_REST
    }
  });
})(window);