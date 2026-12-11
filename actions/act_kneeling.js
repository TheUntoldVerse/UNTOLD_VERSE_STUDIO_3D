/**
 * ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO (v6.4 / v6.6 Sync)
 * PHASE 2 — ACTION #4: actions/act_kneeling.js (v2.0 — Precision Grounded Kneel)
 * ----------------------------------------------------------------------------
 * Hand-Crafted 4-View One-Knee Kneeling Action Pack (`hero`, `front`, `side`, `back`):
 *  2 Mythological Real-Life Variants (100% Smooth Breathing, ZERO Sudden Motion):
 *   1. `kneel_bhakti_pranam` — Devotional One-Knee Pranam / Bhakti Anjali Mudra
 *   2. `kneel_warrior_rest`  — Dignified One-Knee Attentive / Warrior Oath Stance
 *
 * v2.0 Deep-Analysis Surgical Upgrades:
 *  1. True 3/4 Praying Diamond (`< >`) in `kneel_bhakti_pranam` (`hero` view):
 *     `armLFront: true` + negative `lowerAngle: -2.50` -> smooth inward waist-to-heart
 *     transition arc with ZERO overhead swing and ZERO bicep fold!
 *  2. Exact Shin-to-Ankle Endpoint Calibration (`legL.endY === -profile.ankleH`):
 *     Eliminates shin bone poking 10px below the ankle into the heel!
 *  3. Dead-Flush Kneecap Grounding (`thighScale: 1.01` on `legR`):
 *     Kneeling knee touches `y = 0.000m` with zero floating gap!
 *  4. Zero Crab/Frog Knees in Front & Back Views + Locked Lateral Hip Stability.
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
   * Computes exact pelvis `rootY` drop so trailing knee rests dead-flush on floor
   * (`y = 0`) AND leading thigh stays level-horizontal with upright front shin!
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
    var poise = Math.sin(t * 0.58) * k;
    return { breath: breath, follow: follow, poise: poise, k: k };
  }

  /**
   * Exact `handL` rel-chest calculation for `hero` 3/4 Praying Diamond `< >`
   * (synced with `act_namaste.js` v5.0 & `rig_skeleton.js` v6.4).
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
  function buildKneelingLegs(view) {
    if (view === 'hero' || view === 'side') {
      var isSide = view === 'side';
      return {
        // Leading front leg (`legL`): horizontal forward thigh -> vertical shin ending at exact `-ankleH`!
        legL: {
          mode: 'fk',
          upperAngle: isSide ? 1.53 : 1.51,
          lowerAngle: isSide ? -0.01 : -0.03,
          thighScale: isSide ? 0.94 : 0.86,
          shinScale: 0.915,
          footAngle: 0,
          grounded: true
        },
        // Trailing kneeling leg (`legR`): vertical thigh -> kneecap dead-flush on floor -> trailing shin & toes!
        legR: {
          mode: 'fk',
          upperAngle: isSide ? -0.05 : -0.07,
          lowerAngle: -1.65,
          thighScale: 1.01,
          shinScale: isSide ? 0.88 : 0.85,
          footAngle: 0.42,
          heelLift: 0.85,
          grounded: false
        }
      };
    }

    if (view === 'front') {
      // ZERO CRAB KNEES: Both legs strictly vertical in-line under v6.4 tucked hips!
      return {
        // Leading front leg (`legL`, viewer's right +X): foreshortened forward thigh -> vertical shin (`0.66` = exact `-ankleH`)!
        legL: {
          mode: 'fk',
          upperAngle: 0.05,
          lowerAngle: 0.01,
          thighScale: 0.30,
          shinScale: 0.66,
          footScale: 1.13,
          footAngle: 0,
          grounded: true
        },
        // Trailing kneeling leg (`legR`, viewer's left -X): vertical thigh to floor -> tucked rear shin!
        legR: {
          mode: 'fk',
          upperAngle: -0.02,
          lowerAngle: -3.06,
          thighScale: 1.01,
          shinScale: 0.22,
          footScale: 0.68,
          footAngle: 0,
          grounded: false
        }
      };
    }

    // Back View (`back`): Exact 3D continuous mirror — leading leg away (-X), kneeling heel toward camera (+X)!
    return {
      legL: {
        mode: 'fk',
        upperAngle: -0.05,
        lowerAngle: -0.01,
        thighScale: 0.30,
        shinScale: 0.66,
        footScale: 0.88,
        footAngle: 0,
        grounded: true
      },
      legR: {
        mode: 'fk',
        upperAngle: 0.02,
        lowerAngle: 3.06,
        thighScale: 1.00,
        shinScale: 0.20,
        footScale: 1.13,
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
        var legs = buildKneelingLegs('hero');

        var pelvisAng = 0.035;
        var spineAng = 0.060 + (b.breath - 0.5) * 0.010;
        var chestAng = 0.032 + (b.breath - 0.5) * 0.012;
        var totalChestAng = pelvisAng + spineAng + (p.baseHunch || 0) + chestAng;

        // v5.0 True 3/4 Praying Diamond `< >` (negative `lAngL` = smooth inward transition arc!)
        var breathMicro = (b.follow - 0.5) * 0.020 * b.k;
        var uScaleL = 0.88;
        var lScaleL = 0.76;
        var uAngL = 0.25 + breathMicro * 0.4;
        var lAngL = -2.50 - breathMicro;
        var palmL = computeHeroArmLPalmRelChest(p, totalChestAng, uAngL, lAngL, uScaleL, lScaleL);

        return {
          view: 'hero',
          rootX: -12 + b.poise * 0.30,
          rootY: baseRootY + (1 - b.breath) * 0.9,
          airLiftY: 0,
          pelvisAngle: pelvisAng,
          spineAngle: spineAng,
          chestAngle: chestAng,
          neckAngle: 0.032,
          headAngle: 0.090 + (0.5 - b.follow) * 0.018,
          breath: b.breath,

          armLFront: true,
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
            handAngleOffset: -0.52
          },
          armR: {
            mode: 'ik',
            targetAnchor: 'chest',
            targetRelX: palmL.x - 5.0,
            targetRelY: palmL.y,
            bendDir: -1,
            upperScale: 0.94,
            lowerScale: 0.92,
            handGesture: 'namaste',
            handAngleOffset: 0.66
          },

          legL: legs.legL,
          legR: legs.legR
        };
      },

      front: function (t, ctx) {
        var p = ctx.profile;
        var b = sampleKneelBreath(t, 1.32, ctx.intensity);
        var baseRootY = computeKneelingRootY(p);
        var legs = buildKneelingLegs('front');
        var palmY = 12 + (0.5 - b.follow) * 3.0 * b.k;

        return {
          view: 'front',
          rootX: b.poise * 0.25,
          rootY: baseRootY + (1 - b.breath) * 0.9,
          airLiftY: 0,
          pelvisAngle: 0,
          spineAngle: 0,
          chestAngle: 0,
          neckAngle: 0,
          headAngle: b.poise * 0.006,
          headOffsetY: 4.5 + (0.5 - b.follow) * 1.4,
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
        var legs = buildKneelingLegs('side');

        var palmX = p.chestW * 0.66;
        var palmY = 8 + (0.5 - b.follow) * 3.2 * b.k;

        return {
          view: 'side',
          rootX: -12 + b.poise * 0.25,
          rootY: baseRootY + (1 - b.breath) * 0.9,
          airLiftY: 0,
          pelvisAngle: 0.040,
          spineAngle: 0.070 + (b.breath - 0.5) * 0.012,
          chestAngle: 0.040 + (b.breath - 0.5) * 0.014,
          neckAngle: 0.034,
          headAngle: 0.105 + (0.5 - b.follow) * 0.018,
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
            targetRelX: palmX + 3.0,
            targetRelY: palmY - 1.0,
            bendDir: -1,
            upperScale: 0.95,
            lowerScale: 0.95,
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
        var legs = buildKneelingLegs('back');
        var armBreath = (b.follow - 0.5) * 0.024 * b.k;

        return {
          view: 'back',
          rootX: -b.poise * 0.25,
          rootY: baseRootY + (1 - b.breath) * 0.9,
          airLiftY: 0,
          pelvisAngle: 0,
          spineAngle: 0,
          chestAngle: 0,
          neckAngle: 0,
          headAngle: -b.poise * 0.006,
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

          // Outward-poised elbows (`-0.20 / +0.20`) with inward forearms behind chest!
          armL: {
            mode: 'fk',
            upperAngle: -0.20 - armBreath * 0.5,
            lowerAngle: 2.36 + armBreath,
            upperScale: 0.84,
            lowerScale: 0.68,
            handGesture: 'namaste'
          },
          armR: {
            mode: 'fk',
            upperAngle: 0.20 + armBreath * 0.5,
            lowerAngle: -2.36 - armBreath,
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
        var legs = buildKneelingLegs('hero');

        return {
          view: 'hero',
          rootX: -12 + b.poise * 0.30,
          rootY: baseRootY + (1 - b.breath) * 0.9,
          airLiftY: 0,
          pelvisAngle: 0.025,
          spineAngle: 0.050 + (b.breath - 0.5) * 0.010,
          chestAngle: -0.016 + b.breath * 0.016,
          neckAngle: -0.022,
          headAngle: -0.028 + (b.follow - 0.5) * 0.016,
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
            targetRelX: -8,
            targetRelY: -14 + (0.5 - b.follow) * 1.8,
            bendDir: -1,
            upperScale: 0.96,
            lowerScale: 0.96,
            handGesture: 'open_grace',
            handAngleOffset: -0.22
          },
          armR: {
            mode: 'fk',
            upperAngle: -0.11 - b.follow * 0.014,
            lowerAngle: 0.06 + b.follow * 0.014,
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
        var legs = buildKneelingLegs('front');

        return {
          view: 'front',
          rootX: b.poise * 0.25,
          rootY: baseRootY + (1 - b.breath) * 0.9,
          airLiftY: 0,
          pelvisAngle: 0,
          spineAngle: 0,
          chestAngle: 0,
          neckAngle: 0,
          headAngle: b.poise * 0.006,
          headOffsetY: -1.5,
          breath: b.breath,

          armLFront: true,
          armRFront: false,
          legLFront: true,
          legRFront: false,
          tailMode: 'seated_curl',
          propMode: 'hidden',

          armL: {
            mode: 'ik',
            targetAnchor: 'kneeL',
            targetRelX: 0,
            targetRelY: -14 + (0.5 - b.follow) * 1.8,
            bendDir: 1,
            upperScale: 0.88,
            lowerScale: 0.84,
            handGesture: 'open_grace',
            handAngleOffset: 0.14
          },
          armR: {
            mode: 'fk',
            upperAngle: -0.12 - b.follow * 0.014,
            lowerAngle: -0.05 - b.follow * 0.010,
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
        var legs = buildKneelingLegs('side');

        return {
          view: 'side',
          rootX: -12 + b.poise * 0.25,
          rootY: baseRootY + (1 - b.breath) * 0.9,
          airLiftY: 0,
          pelvisAngle: 0.030,
          spineAngle: 0.055 + (b.breath - 0.5) * 0.010,
          chestAngle: -0.018 + b.breath * 0.018,
          neckAngle: -0.025,
          headAngle: -0.032 + (b.follow - 0.5) * 0.016,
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
            targetRelX: -8,
            targetRelY: -14 + (0.5 - b.follow) * 1.8,
            bendDir: -1,
            upperScale: 0.96,
            lowerScale: 0.96,
            handGesture: 'open_grace',
            handAngleOffset: -0.22
          },
          armR: {
            mode: 'fk',
            upperAngle: -0.05 - b.follow * 0.014,
            lowerAngle: 0.18 + b.follow * 0.016,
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
        var legs = buildKneelingLegs('back');

        return {
          view: 'back',
          rootX: -b.poise * 0.25,
          rootY: baseRootY + (1 - b.breath) * 0.9,
          airLiftY: 0,
          pelvisAngle: 0,
          spineAngle: 0,
          chestAngle: 0,
          neckAngle: 0,
          headAngle: -b.poise * 0.006,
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

          armL: {
            mode: 'fk',
            upperAngle: -0.12 - b.follow * 0.012,
            lowerAngle: 0.16,
            upperScale: 0.84,
            lowerScale: 0.68,
            handGesture: 'open_grace'
          },
          armR: {
            mode: 'fk',
            upperAngle: 0.12 + b.follow * 0.014,
            lowerAngle: 0.05 + b.follow * 0.010,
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