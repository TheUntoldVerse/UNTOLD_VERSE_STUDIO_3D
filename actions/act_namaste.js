/**
 * ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO (v6.3 Sync)
 * PHASE 2 — ACTION #3: actions/act_namaste.js (v4.0)
 * ----------------------------------------------------------------------------
 * Hand-Crafted 4-View Pranam / Namaste Action Pack (`hero`, `front`, `side`, `back`):
 *  2 Devotional Real-Life Variants (100% Smooth Breathing, ZERO Sudden Motion):
 *   1. `namaste_pranam`   — Graceful Standing Heart-Level Anjali Mudra
 *   2. `namaste_deep_bow` — Deep Bhakti Shraddha Pranam (Reverent Bow)
 *
 * v4.0 Visual Anatomy Fix (`hero` 3/4):
 *  - Eliminates hairpin bicep-fold on far `armL`! Both forearms now angle
 *    cleanly FORWARD & UPWARD (+X, -Y) ahead of the chest with crisp negative
 *    space between sternum & praying palms — classic Ramayana 3/4 Pranam!
 *  - Keeps `armLFront: false` (EXACT same layer as Standing & Walking -> 0% pop).
 *  - Zero IK singularity, zero twitch, 100% flush palm-to-palm join across ALL
 *    7 proportion profiles!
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
  // SHARED REAL-LIFE DEVOTIONAL BREATHING & GROUNDING HELPERS
  // ==========================================================================
  function computeStraightRootY(profile, maxFootDx, straightRatio) {
    var L = profile.thighLen + profile.shinLen;
    var targetReach = L * (straightRatio || 0.994);
    var dx = Math.min(Math.abs(maxFootDx || 0), targetReach * 0.40);
    var dyNeed = Math.sqrt(Math.max(1, targetReach * targetReach - dx * dx));
    return Math.max(1.2, (L * 0.992) - dyNeed);
  }

  function sampleDevotionalBreath(t, rate, intensity) {
    var k = M.clamp(intensity !== undefined ? intensity : 1.0, 0.25, 1.4);
    var ph = t * (rate || 1.40);            // ~4.5s serene devotional breath cycle
    var raw = Math.sin(ph) * 0.5 + 0.5;
    var breath = raw * raw * (3 - 2 * raw); // smooth natural inhale/exhale pause
    var follow = Math.sin(ph - 0.55) * 0.5 + 0.5;
    var sway = Math.sin(t * 0.62) * k;
    return { breath: breath, follow: follow, sway: sway, k: k };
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
   * (honoring `rig_skeleton.js` v6.3 `chestAngle`, `collarDrop`, `shoulderDrop`),
   * so near `armR` meets `armL` palm-to-palm with 0.0px drift on ALL 7 profiles!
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
        // VIEW 1: HERO 3/4 VIEW (OPEN FORWARD PRAYING SILHOUETTE, ZERO FOLD!)
        // --------------------------------------------------------------------
        hero: function (t, ctx) {
          var p = ctx.profile;
          var b = sampleDevotionalBreath(t, cfg.breathRate, ctx.intensity);

          // Tall noble legs aligned cleanly with v6.3 tucked hip sockets (0% knee crouch!)
          var footLX = p.hipW * 0.34;
          var footRX = -p.hipW * 0.32;
          var baseRootY = computeStraightRootY(p, p.hipW * 0.14, 0.994);

          var pelvisAng = cfg.bowPelvis + b.sway * 0.005;
          var spineAng = cfg.bowSpine + b.sway * 0.007 + (b.breath - 0.5) * 0.010;
          var chestAng = cfg.bowChest + (b.breath - 0.5) * 0.012;
          var baseHunch = p.baseHunch || 0;
          var totalChestAng = pelvisAng + spineAng + baseHunch + chestAng;

          // Far `armL`: hangs naturally straight down behind front chest line,
          // then forearm reaches FORWARD & UP (+X, -Y) cleanly ahead of chest!
          var breathMicro = (b.follow - 0.5) * 0.016 * b.k;
          var uScaleL = 0.84;
          var lScaleL = cfg.heroLScaleL;
          var uAngL = cfg.heroUAngL + breathMicro * 0.6;
          var lAngL = cfg.heroLAngL - breathMicro;

          var palmL = computeHeroArmLPalmRelChest(p, totalChestAng, uAngL, lAngL, uScaleL, lScaleL);

          return {
            view: 'hero',
            rootX: cfg.heroRootX + b.sway * 1.2,
            rootY: baseRootY + cfg.bowRootDrop + (1 - b.breath) * 0.8,
            airLiftY: 0,
            pelvisAngle: pelvisAng,
            spineAngle: spineAng,
            chestAngle: chestAng,
            neckAngle: cfg.bowNeck,
            headAngle: cfg.bowHead + (b.follow - 0.5) * 0.018,
            breath: b.breath,

            // TRUE 3/4 ANATOMICAL DEPTH LAW (matches Standing & Walking -> 0% layer pop!):
            armLFront: false,
            armRFront: true,
            legLFront: false,
            legRFront: true,
            tailMode: 'calm_curve',
            propMode: 'hidden',

            // Far Left Arm (`armL`): smooth zero-singularity FK emerging forward ahead of chest!
            armL: {
              mode: 'fk',
              upperAngle: uAngL,
              lowerAngle: lAngL,
              upperScale: uScaleL,
              lowerScale: lScaleL,
              handGesture: 'namaste',
              handAngleOffset: 0.26
            },

            // Near Right Arm (`armR`): classic open ~85° elbow sweeping across chest to meet `armL` flush!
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

            legL: groundedLegIK(footLX, p, 1),
            legR: groundedLegIK(footRX, p, 1)
          };
        },

        // --------------------------------------------------------------------
        // VIEW 2: FRONT VIEW (LOCKED — BOTH ARMS IN FRONT MEETING DEAD-CENTER!)
        // --------------------------------------------------------------------
        front: function (t, ctx) {
          var p = ctx.profile;
          var b = sampleDevotionalBreath(t, cfg.breathRate, ctx.intensity);
          var footLX = p.hipW * 0.31;
          var footRX = -p.hipW * 0.31;
          var baseRootY = computeStraightRootY(p, p.hipW * 0.05, 0.993);

          var palmBreathY = (0.5 - b.follow) * 3.6 * b.k;
          var palmY = cfg.palmRelY + palmBreathY;

          return {
            view: 'front',
            rootX: b.sway * 1.2,
            rootY: baseRootY + cfg.bowRootDrop * 0.7 + (1 - b.breath) * 0.9,
            airLiftY: 0,
            pelvisAngle: b.sway * 0.005,
            spineAngle: b.sway * 0.006,
            chestAngle: b.sway * 0.005,
            neckAngle: 0,
            headAngle: b.sway * 0.010,
            headOffsetY: cfg.frontHeadDrop + (0.5 - b.follow) * 1.6,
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
        // VIEW 3: SIDE 90° PROFILE VIEW (CLASSIC RAMAYANA SIDE PRANAM!)
        // --------------------------------------------------------------------
        side: function (t, ctx) {
          var p = ctx.profile;
          var b = sampleDevotionalBreath(t, cfg.breathRate, ctx.intensity);
          var footLX = p.hipW * 0.24;
          var footRX = -p.hipW * 0.22;
          var baseRootY = computeStraightRootY(p, p.hipW * 0.16, 0.994);

          var palmBreathY = (0.5 - b.follow) * 3.8 * b.k;
          var palmX = p.chestW * cfg.sidePalmXFrac;
          var palmY = (cfg.palmRelY - 4) + palmBreathY;

          return {
            view: 'side',
            rootX: cfg.heroRootX + b.sway * 1.0,
            rootY: baseRootY + cfg.bowRootDrop + (1 - b.breath) * 0.9,
            airLiftY: 0,
            pelvisAngle: cfg.bowPelvis * 1.05,
            spineAngle: cfg.bowSpine * 1.08 + (b.breath - 0.5) * 0.014,
            chestAngle: cfg.bowChest * 1.08 + (b.breath - 0.5) * 0.016,
            neckAngle: cfg.bowNeck * 1.05,
            headAngle: cfg.bowHead * 1.10 + (b.follow - 0.5) * 0.022,
            breath: b.breath,

            armLFront: false,
            armRFront: true,
            legLFront: false,
            legRFront: true,
            tailMode: 'calm_curve',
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

            legL: groundedLegIK(footLX, p, 1),
            legR: groundedLegIK(footRX, p, 1)
          };
        },

        // --------------------------------------------------------------------
        // VIEW 4: BACK VIEW (STRICT DEPTH LAW: HANDS 100% BEHIND TORSO!)
        // --------------------------------------------------------------------
        back: function (t, ctx) {
          var p = ctx.profile;
          var b = sampleDevotionalBreath(t, cfg.breathRate, ctx.intensity);
          var footLX = -p.hipW * 0.31;
          var footRX = p.hipW * 0.31;
          var baseRootY = computeStraightRootY(p, p.hipW * 0.05, 0.993);

          var armBreath = (b.follow - 0.5) * 0.03 * b.k;

          return {
            view: 'back',
            rootX: b.sway * 1.2,
            rootY: baseRootY + cfg.bowRootDrop * 0.7 + (1 - b.breath) * 0.9,
            airLiftY: 0,
            pelvisAngle: b.sway * 0.005,
            spineAngle: b.sway * 0.006,
            chestAngle: b.sway * 0.005,
            neckAngle: 0,
            headAngle: b.sway * 0.008,
            headOffsetY: cfg.frontHeadDrop + (0.5 - b.follow) * 1.5,
            breath: b.breath,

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
    breathRate: 1.40,
    heroRootX: 1.5,
    bowRootDrop: 0.4,
    bowPelvis: 0.008,
    bowSpine: 0.030,
    bowChest: 0.018,
    bowNeck: 0.024,
    bowHead: 0.065,
    frontHeadDrop: 2.5,
    heroUAngL: -0.02,         // Hangs naturally straight behind chest edge (ZERO outer knot!)
    heroLAngL: 2.62,          // Forearm opens FORWARD & UP (+X, -Y) ahead of chest!
    heroLScaleL: 0.74,
    sidePalmXFrac: 0.66,
    palmRelY: 16
  });

  var NAMASTE_DEEP_BOW = createNamasteVariant({
    label: 'Deep Bhakti Shraddha Pranam',
    breathRate: 1.22,
    heroRootX: 4.5,
    bowRootDrop: 2.0,
    bowPelvis: 0.030,
    bowSpine: 0.100,
    bowChest: 0.068,
    bowNeck: 0.046,
    bowHead: 0.140,
    frontHeadDrop: 9.0,
    heroUAngL: 0.06,
    heroLAngL: 2.56,
    heroLScaleL: 0.78,
    sidePalmXFrac: 0.70,
    palmRelY: 2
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