/**
 * ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO (v6.4 / v6.6 Sync)
 * PHASE 2 — ACTION #3: actions/act_namaste.js (v5.0 — True 3/4 Praying Diamond)
 * ----------------------------------------------------------------------------
 * Hand-Crafted 4-View Pranam / Namaste Action Pack (`hero`, `front`, `side`, `back`):
 *  2 Devotional Real-Life Variants (100% Smooth Breathing, ZERO Sudden Motion):
 *   1. `namaste_pranam`   — Graceful Standing Heart-Level Anjali Mudra
 *   2. `namaste_deep_bow` — Deep Bhakti Shraddha Pranam (Reverent Bow)
 *
 * v5.0 Deep-Analysis Surgical Upgrades:
 *  1. True 3/4 Perspective Praying Diamond (`hero` view):
 *     - `armL` (`armLFront: true`) uses `upperAngle: +0.24` (`elbowL` cleanly
 *       outside right chest edge) and NEGATIVE `lowerAngle: -2.48` (pointing
 *       UP-LEFT `-X, -Y` inward to the 3/4 Heart Center `x ~ +28px`)!
 *     - Eliminates overhead transition swing: `lerpAngle(+0.17 -> -2.48)` swings
 *       smoothly INWARD across the front of the waist straight up to the heart!
 *     - Eliminates hairpin bicep fold: forms a wide 51° open triangle (`>`)
 *       mirroring `armR` (`<`) right over the 3/4 sternum!
 *  2. Vertical Pillar Legs synced to `rig_skeleton.js` v6.4 tucked hip sockets
 *     (ZERO `/ \` A-frame splay in Front/Back, ZERO scissor split in Hero/Side!).
 *  3. Anatomically exact Back-View elbow poise (`armLFront: false, armRFront: false`).
 * ============================================================================
 */
(function (global) {
  'use strict';

  var STUDIO = global.UNTOLD_STUDIO;
  if (!STUDIO || !STUDIO.ActionManager || !STUDIO.RigSkeleton) {
    throw new Error('UNTOLD_STUDIO: core modules must be loaded before actions/act_namaste.js');
  }
  var M = STUDIO.MathKit;
  var Rig = STUDIO.RigSkeleton;

  // ==========================================================================
  // SHARED REAL-LIFE DEVOTIONAL BREATHING & VERTICAL PILLAR GROUNDING
  // ==========================================================================
  function computeStraightRootY(profile, maxFootDxFromHip, straightRatio) {
    var L = profile.thighLen + profile.shinLen;
    var targetReach = L * (straightRatio || 0.994);
    var dx = Math.min(Math.abs(maxFootDxFromHip || 0), targetReach * 0.35);
    var dyNeed = Math.sqrt(Math.max(1, targetReach * targetReach - dx * dx));
    return Math.max(1.5, (L * 0.992) - dyNeed);
  }

  function sampleDevotionalBreath(t, rate, intensity) {
    var k = M.clamp(intensity !== undefined ? intensity : 1.0, 0.25, 1.4);
    var ph = t * (rate || 1.38);            // ~4.55s serene devotional breath cycle
    var raw = Math.sin(ph) * 0.5 + 0.5;
    var breath = raw * raw * (3 - 2 * raw); // smooth natural inhale/exhale pause
    var follow = Math.sin(ph - 0.55) * 0.5 + 0.5;
    var poise = Math.sin(t * 0.62) * k;
    return { breath: breath, follow: follow, poise: poise, k: k };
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
   * Computes exact `handL` position relative to `chest` for `hero` view FK `armL`
   * (honoring `rig_skeleton.js` v6.4 `chestAngle`, `collarDrop`, `shoulderDrop`),
   * so `armR` meets `armL` palm-to-palm at the 3/4 Heart Center with 0.0px drift!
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

  // ==========================================================================
  // BUILDER FOR BOTH NAMASTE VARIANTS (`namaste_pranam` & `namaste_deep_bow`)
  // ==========================================================================
  function createNamasteVariant(cfg) {
    return {
      label: cfg.label,
      views: {
        // --------------------------------------------------------------------
        // VIEW 1: HERO 3/4 VIEW (TRUE 3/4 PRAYING DIAMOND `< >` OVER HEART!)
        // --------------------------------------------------------------------
        hero: function (t, ctx) {
          var p = ctx.profile;
          var b = sampleDevotionalBreath(t, cfg.breathRate, ctx.intensity);

          // Vertical pillar legs aligned directly beneath v6.4 Hero hip sockets!
          var footLX = p.hipW * 0.245;
          var footRX = -p.hipW * 0.245;
          var baseRootY = computeStraightRootY(p, p.hipW * 0.04, 0.994);

          var pelvisAng = cfg.bowPelvis;
          var spineAng = cfg.bowSpine + (b.breath - 0.5) * 0.010;
          var chestAng = cfg.bowChest + (b.breath - 0.5) * 0.012;
          var totalChestAng = pelvisAng + spineAng + (p.baseHunch || 0) + chestAng;

          // Subtle devotional prayer-breath micro-rise
          var breathMicro = (b.follow - 0.5) * 0.022 * b.k;
          var uScaleL = cfg.heroUScaleL;
          var lScaleL = cfg.heroLScaleL;
          var uAngL = cfg.heroUAngL + breathMicro * 0.4;
          // CRITICAL: Negative `lAngL` (-2.48 rad) angles forearm UP-LEFT (-X, -Y)
          // from outer elbow (+85px) inward to 3/4 heart center (+28px)!
          var lAngL = cfg.heroLAngL - breathMicro;

          var palmL = computeHeroArmLPalmRelChest(p, totalChestAng, uAngL, lAngL, uScaleL, lScaleL);

          return {
            view: 'hero',
            rootX: cfg.heroRootX + b.poise * 0.30,
            rootY: baseRootY + cfg.bowRootDrop + (1 - b.breath) * 0.85,
            airLiftY: 0,
            pelvisAngle: pelvisAng,
            spineAngle: spineAng,
            chestAngle: chestAng,
            neckAngle: cfg.bowNeck,
            headAngle: cfg.bowHead + (0.5 - b.follow) * 0.018,
            breath: b.breath,

            // BOTH forearms sit IN FRONT of chest forming the 3/4 Praying Diamond `< >`
            // (just like Front view rotated 30° into 3/4 perspective!)
            armLFront: true,
            armRFront: true,
            legLFront: false,
            legRFront: true,
            tailMode: 'calm_curve',
            propMode: 'hidden',

            // Right-side arm (`armL`): elbow drops cleanly outside right rib (+85px),
            // forearm angles UP-LEFT (-2.48 rad) inward to 3/4 heart center (+28px)!
            armL: {
              mode: 'fk',
              upperAngle: uAngL,
              lowerAngle: lAngL,
              upperScale: uScaleL,
              lowerScale: lScaleL,
              handGesture: 'namaste',
              handAngleOffset: -0.52
            },

            // Left-side arm (`armR`): elbow drops outside left rib (-48px),
            // forearm angles UP-RIGHT (+2.33 rad) meeting `armL` palm-to-palm!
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

            legL: groundedLegIK(footLX, p, 1),
            legR: groundedLegIK(footRX, p, 1)
          };
        },

        // --------------------------------------------------------------------
        // VIEW 2: FRONT 0° VIEW (SYMMETRICAL PRAYING DIAMOND + PILLAR LEGS!)
        // --------------------------------------------------------------------
        front: function (t, ctx) {
          var p = ctx.profile;
          var b = sampleDevotionalBreath(t, cfg.breathRate, ctx.intensity);

          // Vertical pillar legs under v6.4 Front hip sockets (ZERO `/ \` A-frame!)
          var footLX = p.hipW * 0.305;
          var footRX = -p.hipW * 0.305;
          var baseRootY = computeStraightRootY(p, p.hipW * 0.02, 0.994);

          var palmBreathY = (0.5 - b.follow) * 3.0 * b.k;
          var palmY = cfg.palmRelY + palmBreathY;

          return {
            view: 'front',
            rootX: b.poise * 0.25,
            rootY: baseRootY + cfg.bowRootDrop * 0.7 + (1 - b.breath) * 0.85,
            airLiftY: 0,
            pelvisAngle: 0,
            spineAngle: 0,
            chestAngle: 0,
            neckAngle: 0,
            headAngle: b.poise * 0.006,
            headOffsetY: cfg.frontHeadDrop + (0.5 - b.follow) * 1.5,
            breath: b.breath,

            armLFront: true,
            armRFront: true,
            legLFront: false,
            legRFront: false,
            tailMode: 'calm_curve',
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

            legL: groundedLegIK(footLX, p, 0),
            legR: groundedLegIK(footRX, p, 0)
          };
        },

        // --------------------------------------------------------------------
        // VIEW 3: SIDE 90° PROFILE VIEW (UNIFIED PROFILE LEGS + SIDE PRANAM!)
        // --------------------------------------------------------------------
        side: function (t, ctx) {
          var p = ctx.profile;
          var b = sampleDevotionalBreath(t, cfg.breathRate, ctx.intensity);

          // Unified vertical side-profile legs (ZERO scissor split!)
          var footLX = p.hipW * 0.08;
          var footRX = -p.hipW * 0.03;
          var baseRootY = computeStraightRootY(p, p.hipW * 0.04, 0.994);

          var palmBreathY = (0.5 - b.follow) * 3.2 * b.k;
          var palmX = p.chestW * cfg.sidePalmXFrac;
          var palmY = (cfg.palmRelY - 4) + palmBreathY;

          return {
            view: 'side',
            rootX: cfg.heroRootX + b.poise * 0.30,
            rootY: baseRootY + cfg.bowRootDrop + (1 - b.breath) * 0.85,
            airLiftY: 0,
            pelvisAngle: cfg.bowPelvis * 1.05,
            spineAngle: cfg.bowSpine * 1.08 + (b.breath - 0.5) * 0.012,
            chestAngle: cfg.bowChest * 1.08 + (b.breath - 0.5) * 0.014,
            neckAngle: cfg.bowNeck * 1.05,
            headAngle: cfg.bowHead * 1.10 + (0.5 - b.follow) * 0.020,
            breath: b.breath,

            armLFront: false,
            armRFront: true,
            legLFront: false,
            legRFront: true,
            tailMode: 'calm_curve',
            propMode: 'hidden',

            // Twin forward-praying arms trigger `hideSideTwinArmL` cleanly for crisp profile!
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

            legL: groundedLegIK(footLX, p, 1),
            legR: groundedLegIK(footRX, p, 1)
          };
        },

        // --------------------------------------------------------------------
        // VIEW 4: BACK 180° VIEW (HANDS 100% BEHIND TORSO + SHORTEST ARC!)
        // --------------------------------------------------------------------
        back: function (t, ctx) {
          var p = ctx.profile;
          var b = sampleDevotionalBreath(t, cfg.breathRate, ctx.intensity);

          var footLX = -p.hipW * 0.305;
          var footRX = p.hipW * 0.305;
          var baseRootY = computeStraightRootY(p, p.hipW * 0.02, 0.994);

          var armBreath = (b.follow - 0.5) * 0.024 * b.k;

          return {
            view: 'back',
            rootX: -b.poise * 0.25,
            rootY: baseRootY + cfg.bowRootDrop * 0.7 + (1 - b.breath) * 0.85,
            airLiftY: 0,
            pelvisAngle: 0,
            spineAngle: 0,
            chestAngle: 0,
            neckAngle: 0,
            headAngle: -b.poise * 0.006,
            headOffsetY: cfg.frontHeadDrop + (0.5 - b.follow) * 1.4,
            breath: b.breath,

            // STRICT BACK DEPTH LAW: Praying hands hidden 100% BEHIND front chest!
            armLFront: false,
            armRFront: false,
            legLFront: false,
            legRFront: false,
            hairOverBack: true,
            tailOverBack: true,
            tailMode: 'calm_curve',
            propMode: 'hidden',

            // Viewer's left (`armL`, -X): elbow softly outside left waist (-0.20),
            // forearm folds INWARD (+2.36) behind chest!
            armL: {
              mode: 'fk',
              upperAngle: -0.20 - armBreath * 0.5,
              lowerAngle: 2.36 + armBreath,
              upperScale: 0.84,
              lowerScale: 0.68,
              handGesture: 'namaste'
            },
            // Viewer's right (`armR`, +X): elbow softly outside right waist (+0.20),
            // forearm folds INWARD (-2.36) behind chest!
            armR: {
              mode: 'fk',
              upperAngle: 0.20 + armBreath * 0.5,
              lowerAngle: -2.36 - armBreath,
              upperScale: 0.84,
              lowerScale: 0.68,
              handGesture: 'namaste'
            },

            legL: groundedLegIK(footLX, p, 0),
            legR: groundedLegIK(footRX, p, 0)
          };
        }
      }
    };
  }

  // ==========================================================================
  // 2 DEVOTIONAL REAL-LIFE VARIANTS
  // ==========================================================================
  var NAMASTE_PRANAM = createNamasteVariant({
    label: 'Pranam Namaste (Heart Level)',
    breathRate: 1.38,
    heroRootX: 1.0,
    bowRootDrop: 0.4,
    bowPelvis: 0.006,
    bowSpine: 0.024,
    bowChest: 0.016,
    bowNeck: 0.022,
    bowHead: 0.060,
    frontHeadDrop: 2.5,
    heroUAngL: 0.24,          // Elbow drops cleanly outside right chest edge (+85px)
    heroLAngL: -2.48,         // Forearm angles UP-LEFT (-X, -Y) inward to 3/4 Heart Center (+28px)!
    heroUScaleL: 0.88,
    heroLScaleL: 0.76,
    sidePalmXFrac: 0.64,
    palmRelY: 16
  });

  var NAMASTE_DEEP_BOW = createNamasteVariant({
    label: 'Deep Bhakti Shraddha Pranam',
    breathRate: 1.20,
    heroRootX: 3.5,
    bowRootDrop: 1.8,
    bowPelvis: 0.026,
    bowSpine: 0.092,
    bowChest: 0.062,
    bowNeck: 0.044,
    bowHead: 0.135,
    frontHeadDrop: 8.5,
    heroUAngL: 0.26,
    heroLAngL: -2.54,
    heroUScaleL: 0.88,
    heroLScaleL: 0.78,
    sidePalmXFrac: 0.68,
    palmRelY: 4
  });

  // ==========================================================================
  // REGISTER ATOMIC ACTION PACK ON `window.UNTOLD_STUDIO`
  // ==========================================================================
  STUDIO.ActionManager.register('namaste', {
    label: 'Namaste / Pranam',
    category: 'devotion',
    defaultVariant: 'namaste_pranam',
    aliases: ['pranam', 'anjali', 'greet'],
    variants: {
      namaste_pranam: NAMASTE_PRANAM,
      namaste_deep_bow: NAMASTE_DEEP_BOW
    }
  });
})(window);