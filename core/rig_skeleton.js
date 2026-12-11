/**
 * ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO (v6.4 Cinema Pro)
 * FILE #3: core/rig_skeleton.js
 * ----------------------------------------------------------------------------
 * Clean Hybrid Anatomical Rigging & Deterministic Secondary Physics Engine:
 *  1. 8 Specialized Mythological Proportion Profiles:
 *     `hero_male_muscular`, `hero_male_human`, `graceful_female`, `bear_king`,
 *     `divine_tall`, `bal_child`, `newborn_infant`, + `winged_garuda`!
 *  2. v6.4 Anatomical Posture Corrections:
 *     - Natural S-Curve Ribcage & Rotated Cervical Neck-to-Head Column
 *       (head stays 100% centered on neck axis even during 38° flight or deep bow!)
 *     - Side-View `shoulderL` tucked (`0.13`) so far deltoid never bulges past chest
 *     - `bear_king` (Jambavan) `baseNeckComp` level-gaze compensation
 *     - Zero knee hyper-extension in default standing stance
 *  3. v6.4 Pro Enhancements:
 *     - `blendSolvedRigs(rigA, rigB, alpha)` for butter-smooth action transitions!
 *     - Articulated 3-Joint Wing Solver (`solveWings`) for Pakshiraj Garuda
 *     - Flight (`airLiftY`) & Torso-Tilt Reactive Hair, Saree Pallu & Dhoti Physics
 *     - Exact Rotated Clavicle Landmarks (`clavicleL`, `clavicleR`) & `propSockets`
 * ============================================================================
 */
(function (global) {
  'use strict';

  var STUDIO = global.UNTOLD_STUDIO;
  if (!STUDIO || !STUDIO.MathKit) {
    throw new Error('UNTOLD_STUDIO: core/engine_3d.js must be loaded before core/rig_skeleton.js');
  }
  var M = STUDIO.MathKit;

  // Canonical master canvas reference (actor_3d maps (0,0) -> (480, 855) on 960x960)
  var CANVAS_METRICS = {
    size: 960,
    originX: 480,
    groundY: 855,
    pixelsPerMeter: 185
  };

  // ==========================================================================
  // 1. 8 SPECIALIZED MYTHOLOGICAL PROPORTION PROFILES
  // ==========================================================================
  var PROPORTION_PROFILES = {
    // 7.8-Head Muscular V-Taper Hero (Mahabali Hanuman, Kesari, Kunjar)
    hero_male_muscular: {
      id: 'hero_male_muscular',
      label: 'Hero Male Muscular (7.8H)',
      headR: 39,
      headAspectX: 0.84,
      headAspectY: 1.12,
      neckLen: 38,
      neckW: 36,
      collarDrop: 36,
      shoulderDrop: 22,
      chestLen: 80,
      waistLen: 58,
      pelvisH: 46,
      hipSocketDrop: 24,
      shoulderW: 152,
      chestW: 136,
      waistW: 90,
      hipW: 102,
      upperArmLen: 126,
      forearmLen: 118,
      handLen: 46,
      thighLen: 168,
      shinLen: 166,
      ankleH: 26,
      footLen: 66,
      deltoidR: 29,
      bicepW: 28,
      forearmW: 22,
      wristW: 14,
      thighW: 37,
      kneeW: 24,
      calfW: 26,
      ankleW: 15,
      baseHunch: 0.0,
      baseNeckComp: 0.0,
      hasTail: true,
      tailLen: 335,
      hasWings: false,
      wingSpan: 0,
      bustFactor: 0.0,
      scale: 1.0
    },

    // 7.8-Head Muscular Human / Devata (No Vanara Tail)
    hero_male_human: {
      id: 'hero_male_human',
      label: 'Hero Male Human / Devata (No Tail)',
      headR: 39,
      headAspectX: 0.84,
      headAspectY: 1.12,
      neckLen: 38,
      neckW: 36,
      collarDrop: 36,
      shoulderDrop: 22,
      chestLen: 80,
      waistLen: 58,
      pelvisH: 46,
      hipSocketDrop: 24,
      shoulderW: 152,
      chestW: 136,
      waistW: 90,
      hipW: 102,
      upperArmLen: 126,
      forearmLen: 118,
      handLen: 46,
      thighLen: 168,
      shinLen: 166,
      ankleH: 26,
      footLen: 66,
      deltoidR: 29,
      bicepW: 28,
      forearmW: 22,
      wristW: 14,
      thighW: 37,
      kneeW: 24,
      calfW: 26,
      ankleW: 15,
      baseHunch: 0.0,
      baseNeckComp: 0.0,
      hasTail: false,
      tailLen: 0,
      hasWings: false,
      wingSpan: 0,
      bustFactor: 0.0,
      scale: 1.0
    },

    // 7.6-Head Classical Indian Sculptural Female (Mata Anjana / Apsara Punjikasthala)
    graceful_female: {
      id: 'graceful_female',
      label: 'Graceful Female (7.6H)',
      headR: 35,
      headAspectX: 0.82,
      headAspectY: 1.10,
      neckLen: 39,
      neckW: 24,
      collarDrop: 30,
      shoulderDrop: 17,
      chestLen: 72,
      waistLen: 56,
      pelvisH: 48,
      hipSocketDrop: 24,
      shoulderW: 100,
      chestW: 92,
      waistW: 56,
      hipW: 108,
      upperArmLen: 112,
      forearmLen: 106,
      handLen: 40,
      thighLen: 160,
      shinLen: 158,
      ankleH: 24,
      footLen: 54,
      deltoidR: 19,
      bicepW: 18,
      forearmW: 14,
      wristW: 10,
      thighW: 32,
      kneeW: 19,
      calfW: 21,
      ankleW: 12,
      baseHunch: 0.0,
      baseNeckComp: 0.0,
      hasTail: false,
      tailLen: 215,
      hasWings: false,
      wingSpan: 0,
      bustFactor: 1.0,
      scale: 0.95
    },

    // Massive Broad-Shouldered Elder Bear King (Riksharaj Jambavan)
    bear_king: {
      id: 'bear_king',
      label: 'Massive Bear King',
      headR: 48,
      headAspectX: 0.94,
      headAspectY: 1.05,
      neckLen: 26,
      neckW: 56,
      collarDrop: 44,
      shoulderDrop: 28,
      chestLen: 94,
      waistLen: 62,
      pelvisH: 56,
      hipSocketDrop: 28,
      shoulderW: 178,
      chestW: 170,
      waistW: 138,
      hipW: 142,
      upperArmLen: 136,
      forearmLen: 126,
      handLen: 54,
      thighLen: 146,
      shinLen: 138,
      ankleH: 30,
      footLen: 78,
      deltoidR: 42,
      bicepW: 41,
      forearmW: 34,
      wristW: 22,
      thighW: 48,
      kneeW: 34,
      calfW: 36,
      ankleW: 23,
      baseHunch: 0.14,
      baseNeckComp: -0.09, // Keeps Elder Jambavan's wise gaze level despite hunched bear back!
      hasTail: false,
      tailLen: 0,
      hasWings: false,
      wingSpan: 0,
      bustFactor: 0.0,
      scale: 1.04
    },

    // 8.2-Head Tall Radiant Celestial Wind Deity (Pavandev / Vayudev)
    divine_tall: {
      id: 'divine_tall',
      label: 'Divine Tall Celestial (8.2H)',
      headR: 38,
      headAspectX: 0.83,
      headAspectY: 1.13,
      neckLen: 44,
      neckW: 31,
      collarDrop: 36,
      shoulderDrop: 21,
      chestLen: 84,
      waistLen: 64,
      pelvisH: 48,
      hipSocketDrop: 25,
      shoulderW: 134,
      chestW: 122,
      waistW: 72,
      hipW: 92,
      upperArmLen: 132,
      forearmLen: 124,
      handLen: 46,
      thighLen: 178,
      shinLen: 176,
      ankleH: 26,
      footLen: 64,
      deltoidR: 26,
      bicepW: 24,
      forearmW: 19,
      wristW: 13,
      thighW: 34,
      kneeW: 22,
      calfW: 24,
      ankleW: 14,
      baseHunch: 0.0,
      baseNeckComp: 0.0,
      hasTail: false,
      tailLen: 0,
      hasWings: false,
      wingSpan: 0,
      bustFactor: 0.0,
      scale: 1.03
    },

    // 5.2-Head Agile Heroic Child (Bal Hanuman — Episode 1 Climax & Episode 2!)
    bal_child: {
      id: 'bal_child',
      label: 'Bal Child (5.2H)',
      headR: 41,
      headAspectX: 0.90,
      headAspectY: 1.04,
      neckLen: 24,
      neckW: 24,
      collarDrop: 24,
      shoulderDrop: 14,
      chestLen: 54,
      waistLen: 40,
      pelvisH: 34,
      hipSocketDrop: 17,
      shoulderW: 86,
      chestW: 80,
      waistW: 64,
      hipW: 72,
      upperArmLen: 74,
      forearmLen: 68,
      handLen: 30,
      thighLen: 96,
      shinLen: 92,
      ankleH: 19,
      footLen: 44,
      deltoidR: 18,
      bicepW: 18,
      forearmW: 15,
      wristW: 11,
      thighW: 25,
      kneeW: 17,
      calfW: 18,
      ankleW: 12,
      baseHunch: 0.0,
      baseNeckComp: 0.0,
      hasTail: true,
      tailLen: 205,
      hasWings: false,
      wingSpan: 0,
      bustFactor: 0.0,
      scale: 0.92
    },

    // 3.8-Head Radiant Newborn Infant (Golden-Paddy Cave Birth)
    newborn_infant: {
      id: 'newborn_infant',
      label: 'Newborn Divine Infant (3.8H)',
      headR: 36,
      headAspectX: 0.94,
      headAspectY: 1.02,
      neckLen: 14,
      neckW: 22,
      collarDrop: 16,
      shoulderDrop: 10,
      chestLen: 38,
      waistLen: 28,
      pelvisH: 26,
      hipSocketDrop: 12,
      shoulderW: 58,
      chestW: 56,
      waistW: 50,
      hipW: 54,
      upperArmLen: 44,
      forearmLen: 40,
      handLen: 20,
      thighLen: 52,
      shinLen: 48,
      ankleH: 14,
      footLen: 28,
      deltoidR: 14,
      bicepW: 14,
      forearmW: 12,
      wristW: 9,
      thighW: 18,
      kneeW: 13,
      calfW: 14,
      ankleW: 10,
      baseHunch: 0.0,
      baseNeckComp: 0.0,
      hasTail: true,
      tailLen: 118,
      hasWings: false,
      wingSpan: 0,
      bustFactor: 0.0,
      scale: 0.85
    },

    // 7.8-Head Winged Pakshiraj Garuda (Episode 1 Part 2 Cameo & Future Episodes!)
    winged_garuda: {
      id: 'winged_garuda',
      label: 'Winged Pakshiraj Garuda',
      headR: 38,
      headAspectX: 0.86,
      headAspectY: 1.10,
      neckLen: 40,
      neckW: 34,
      collarDrop: 36,
      shoulderDrop: 21,
      chestLen: 82,
      waistLen: 58,
      pelvisH: 46,
      hipSocketDrop: 24,
      shoulderW: 150,
      chestW: 138,
      waistW: 84,
      hipW: 98,
      upperArmLen: 126,
      forearmLen: 118,
      handLen: 46,
      thighLen: 166,
      shinLen: 164,
      ankleH: 28,
      footLen: 68,
      deltoidR: 28,
      bicepW: 27,
      forearmW: 21,
      wristW: 14,
      thighW: 36,
      kneeW: 23,
      calfW: 25,
      ankleW: 15,
      baseHunch: 0.0,
      baseNeckComp: 0.0,
      hasTail: false,
      tailLen: 0,
      hasWings: true,
      wingSpan: 285,
      bustFactor: 0.0,
      scale: 1.02
    }
  };

  // ==========================================================================
  // 2. EXPLICIT 4-VIEW ANATOMICAL PROJECTION GEOMETRY (v6.4 POSTURE REFINED!)
  // ==========================================================================
  var VIEW_GEOMETRY = {
    hero: {
      id: 'hero',
      label: 'Hero 3/4',
      shoulderSpanScale: 0.86,
      chestWidthScale: 0.88,
      waistWidthScale: 0.88,
      hipSpanScale: 0.88,
      shoulderLRelX: 0.45,
      shoulderRRelX: -0.53,
      shoulderLRelY: -1,
      shoulderRRelY: 2,
      hipLRelX: 0.24,
      hipRRelX: -0.26,
      spinePoiseX: 2.5,       // Natural S-curve ribcage poise
      headOffsetX: 3.5,       // Rotated cleanly along neckAngle!
      chestForwardBias: 6,
      defaultArmLFront: false,
      defaultArmRFront: true,
      defaultLegLFront: false,
      defaultLegRFront: true,
      defaultHairOverBack: false,
      defaultTailOverBack: false
    },
    front: {
      id: 'front',
      label: 'Front',
      shoulderSpanScale: 1.04,
      chestWidthScale: 1.04,
      waistWidthScale: 1.02,
      hipSpanScale: 1.02,
      shoulderLRelX: 0.51,
      shoulderRRelX: -0.51,
      shoulderLRelY: 0,
      shoulderRRelY: 0,
      hipLRelX: 0.28,
      hipRRelX: -0.28,
      spinePoiseX: 0,
      headOffsetX: 0,
      chestForwardBias: 0,
      defaultArmLFront: false,
      defaultArmRFront: false,
      defaultLegLFront: false,
      defaultLegRFront: false,
      defaultHairOverBack: false,
      defaultTailOverBack: false
    },
    side: {
      id: 'side',
      label: 'Side 90°',
      shoulderSpanScale: 0.44,
      chestWidthScale: 0.54,
      waistWidthScale: 0.56,
      hipSpanScale: 0.52,
      shoulderLRelX: 0.13,    // v6.4 Posture Fix: Tucked so far deltoid never bulges past chest!
      shoulderRRelX: -0.05,
      shoulderLRelY: -1,
      shoulderRRelY: 2,
      hipLRelX: 0.10,
      hipRRelX: -0.05,
      spinePoiseX: 4.5,       // Natural side-profile thoracic ribcage curve
      headOffsetX: 5.5,       // Rotated cleanly along neckAngle!
      chestForwardBias: 10,
      defaultArmLFront: false,
      defaultArmRFront: true,
      defaultLegLFront: false,
      defaultLegRFront: true,
      defaultHairOverBack: false,
      defaultTailOverBack: false
    },
    back: {
      id: 'back',
      label: 'Back',
      shoulderSpanScale: 1.04,
      chestWidthScale: 1.04,
      waistWidthScale: 1.02,
      hipSpanScale: 1.02,
      shoulderLRelX: -0.51,
      shoulderRRelX: 0.51,
      shoulderLRelY: 0,
      shoulderRRelY: 0,
      hipLRelX: -0.28,
      hipRRelX: 0.28,
      spinePoiseX: 0,
      headOffsetX: 0,
      chestForwardBias: 0,
      defaultArmLFront: false,
      defaultArmRFront: false,
      defaultLegLFront: false,
      defaultLegRFront: false,
      defaultHairOverBack: true,
      defaultTailOverBack: true
    }
  };

  // ==========================================================================
  // 3. EXACT STANDING METRICS CALCULATOR (ZERO BENT-KNEE CROUCH!)
  // ==========================================================================
  function resolveProfile(profileOrName, overrides) {
    var base = typeof profileOrName === 'string'
      ? (PROPORTION_PROFILES[profileOrName] || PROPORTION_PROFILES.hero_male_muscular)
      : (profileOrName || PROPORTION_PROFILES.hero_male_muscular);
    var p = overrides ? Object.assign({}, base, overrides) : Object.assign({}, base);

    var fullLegReach = (p.thighLen + p.shinLen) * 0.992;
    p.standingHipSocketY = -(p.ankleH + fullLegReach);
    p.standingPelvisY = p.standingHipSocketY - p.hipSocketDrop;
    p.totalStandingH = Math.abs(p.standingPelvisY) + p.waistLen + p.chestLen + p.collarDrop + p.neckLen + p.headR * (p.headAspectY + 0.9);
    return p;
  }

  // ==========================================================================
  // 4. HYBRID LIMB SOLVERS (DIRECT FK + ANALYTICAL 2-BONE IK + FORESHORTENING)
  // ==========================================================================
  function solveLimbFK(rootX, rootY, baseL1, baseL2, spec) {
    var s1 = spec.upperScale !== undefined ? spec.upperScale : (spec.thighScale !== undefined ? spec.thighScale : 1.0);
    var s2 = spec.lowerScale !== undefined ? spec.lowerScale : (spec.shinScale !== undefined ? spec.shinScale : 1.0);
    var L1 = Math.max(4, baseL1 * M.clamp(s1, 0.18, 1.35));
    var L2 = Math.max(4, baseL2 * M.clamp(s2, 0.18, 1.35));

    var a1 = spec.upperAngle !== undefined ? spec.upperAngle : 0;
    var a2;
    if (spec.lowerAngle !== undefined) {
      a2 = spec.lowerAngle;
    } else if (spec.bend !== undefined) {
      a2 = a1 + spec.bend;
    } else {
      a2 = a1;
    }

    var midX = rootX + Math.sin(a1) * L1;
    var midY = rootY + Math.cos(a1) * L1;
    var endX = midX + Math.sin(a2) * L2;
    var endY = midY + Math.cos(a2) * L2;

    return {
      mode: 'fk',
      rootX: rootX,
      rootY: rootY,
      midX: midX,
      midY: midY,
      endX: endX,
      endY: endY,
      upperAngle: a1,
      lowerAngle: a2,
      upperLen: L1,
      lowerLen: L2,
      upperScale: s1,
      lowerScale: s2
    };
  }

  function solveLimbIK(rootX, rootY, baseL1, baseL2, spec) {
    var s1 = spec.upperScale !== undefined ? spec.upperScale : (spec.thighScale !== undefined ? spec.thighScale : 1.0);
    var s2 = spec.lowerScale !== undefined ? spec.lowerScale : (spec.shinScale !== undefined ? spec.shinScale : 1.0);
    var L1 = Math.max(4, baseL1 * M.clamp(s1, 0.18, 1.35));
    var L2 = Math.max(4, baseL2 * M.clamp(s2, 0.18, 1.35));

    var tx = spec.targetX !== undefined ? spec.targetX : rootX;
    var ty = spec.targetY !== undefined ? spec.targetY : (rootY + L1 + L2);

    var dx = tx - rootX;
    var dy = ty - rootY;
    var rawDist = Math.hypot(dx, dy);

    var minReach = Math.max(2, Math.abs(L1 - L2) + 1.5);
    var maxReach = (L1 + L2) * 0.996;
    var dist = M.clamp(rawDist, minReach, maxReach);

    var baseAngle = rawDist > 1e-4 ? Math.atan2(dx, dy) : 0;
    var bendDir = spec.bendDir !== undefined ? spec.bendDir : 1;
    var midX, midY, endX, endY, a1, a2;

    if (Math.abs(bendDir) < 0.01) {
      var frac = L1 / (L1 + L2);
      midX = rootX + dx * frac + (spec.midOffsetX || 0);
      midY = rootY + dy * frac + (spec.midOffsetY || 0);
      endX = rawDist > maxReach ? rootX + Math.sin(baseAngle) * maxReach : tx;
      endY = rawDist > maxReach ? rootY + Math.cos(baseAngle) * maxReach : ty;
      a1 = Math.atan2(midX - rootX, midY - rootY);
      a2 = Math.atan2(endX - midX, endY - midY);
    } else {
      var cosAlpha = M.clamp((L1 * L1 + dist * dist - L2 * L2) / (2 * L1 * dist), -1, 1);
      var alpha = Math.acos(cosAlpha);
      var sign = bendDir >= 0 ? 1 : -1;

      a1 = baseAngle + sign * alpha;
      midX = rootX + Math.sin(a1) * L1 + (spec.midOffsetX || 0);
      midY = rootY + Math.cos(a1) * L1 + (spec.midOffsetY || 0);

      if (rawDist > maxReach) {
        endX = rootX + Math.sin(baseAngle) * maxReach;
        endY = rootY + Math.cos(baseAngle) * maxReach;
      } else {
        endX = tx;
        endY = ty;
      }
      a2 = Math.atan2(endX - midX, endY - midY);
    }

    return {
      mode: 'ik',
      rootX: rootX,
      rootY: rootY,
      midX: midX,
      midY: midY,
      endX: endX,
      endY: endY,
      upperAngle: a1,
      lowerAngle: a2,
      upperLen: L1,
      lowerLen: L2,
      upperScale: s1,
      lowerScale: s2
    };
  }

  function solveLimb(rootX, rootY, baseL1, baseL2, spec, anchorRefs) {
    var s = spec || {};
    if (s.mode === 'ik' || s.targetX !== undefined || s.targetY !== undefined || s.targetAnchor) {
      var resolved = Object.assign({}, s);
      if (s.targetAnchor && anchorRefs && anchorRefs[s.targetAnchor]) {
        var anc = anchorRefs[s.targetAnchor];
        resolved.targetX = anc.x + (s.targetRelX || 0);
        resolved.targetY = anc.y + (s.targetRelY || 0);
      } else if (s.targetRelRoot) {
        resolved.targetX = rootX + (s.targetRelX || 0);
        resolved.targetY = rootY + (s.targetRelY || 0);
      }
      return solveLimbIK(rootX, rootY, baseL1, baseL2, resolved);
    }
    return solveLimbFK(rootX, rootY, baseL1, baseL2, s);
  }

  // ==========================================================================
  // 5. DETERMINISTIC SECONDARY PHYSICS (HAIR, SILK CLOTH, DHOTI, TAIL, WINGS)
  // ==========================================================================
  function solvePhysicsChain(cfg) {
    var count = Math.max(2, cfg.segments || 6);
    var segLen = cfg.segLen || 28;
    var pts = [{ x: cfg.startX, y: cfg.startY, angle: cfg.baseAngle || 0, t: 0 }];

    var curX = cfg.startX;
    var curY = cfg.startY;
    var t = cfg.timeSec || 0;
    var windX = cfg.windX || 0;
    var windPower = cfg.windStrength || 0.35;
    var freq = cfg.freq || 2.1;
    var seed = cfg.seed || 17;
    var waveAmp = cfg.waveAmp !== undefined ? cfg.waveAmp : 0.22;
    var gravityBias = cfg.gravityBias !== undefined ? cfg.gravityBias : 0.35;
    var curl = cfg.curl || 0;
    var baseAngle = cfg.baseAngle || 0;

    for (var i = 1; i <= count; i++) {
      var u = i / count;
      var stiff = Math.pow(u, cfg.flexPower || 1.15);

      var primaryWave = Math.sin(t * freq - i * 0.72 + seed * 0.37) * waveAmp * stiff;
      var microGust = M.valueNoise1D(t * (freq * 0.45) - i * 0.35, seed + i * 19) * (waveAmp * 0.55) * stiff;

      var windAngle = M.clamp(windX * windPower * 1.15, -1.35, 1.35) * stiff;
      var segAngle = M.lerp(baseAngle, 0, gravityBias * (1 - Math.min(1, Math.abs(windX) * windPower))) +
                     windAngle + primaryWave + microGust + curl * u * u;

      curX += Math.sin(segAngle) * segLen;
      curY += Math.cos(segAngle) * segLen;
      pts.push({ x: curX, y: curY, angle: segAngle, t: u });
    }
    return pts;
  }

  function solveVanaraTail(pelvis, view, tailMode, env, profile) {
    if (!profile.hasTail || tailMode === 'hidden' || profile.tailLen <= 0) return null;
    var segCount = 16;
    var segLen = profile.tailLen / segCount;
    var t = env.timeSec || 0;
    var windX = env.localWindX || 0;
    var seed = (env.seed || 108) + 409;

    var startX = pelvis.x + (view === 'hero' || view === 'side' ? -profile.hipW * 0.28 : 0);
    var startY = pelvis.y + 12;

    var mode = tailMode || 'heroic_up';
    var pts = [{ x: startX, y: startY, angle: -1.1, t: 0 }];
    var cx = startX;
    var cy = startY;

    for (var i = 1; i <= segCount; i++) {
      var u = i / segCount;
      var sway = Math.sin(t * 2.1 - i * 0.38 + seed * 0.13) * 0.08 * u;
      var ang;

      if (mode === 'flight_stream') {
        ang = -1.75 + Math.sin(u * Math.PI * 1.5 - t * 6.0) * 0.22 + windX * 0.12 * u;
      } else if (mode === 'seated_curl') {
        ang = -1.18 + u * 1.08 + sway * 0.5;
      } else if (mode === 'calm_curve') {
        var cDir = (view === 'front') ? 1 : -1;
        ang = cDir * (1.15 + u * 1.85) + sway;
      } else {
        var baseDir = (view === 'front') ? 1 : -1;
        var arch;
        if (u < 0.22) {
          arch = M.lerp(1.08, 1.95, u / 0.22);
        } else if (u < 0.62) {
          arch = M.lerp(1.95, 3.05, (u - 0.22) / 0.40);
        } else if (u < 0.84) {
          arch = M.lerp(3.05, 4.18, (u - 0.62) / 0.22);
        } else {
          arch = M.lerp(4.18, 5.15, (u - 0.84) / 0.16);
        }
        ang = baseDir * arch + sway + windX * 0.10 * u;
      }

      cx += Math.sin(ang) * segLen;
      cy += Math.cos(ang) * segLen;
      pts.push({ x: cx, y: cy, angle: ang, t: u });
    }
    return pts;
  }

  /**
   * Articulated 3-Joint Wing Solver (`solveWings`) for Pakshiraj Garuda!
   * Returns `{ wingL, wingR }` with root -> mid -> carpal -> tip + 6 primary feather rays.
   */
  function solveWings(chest, shoulderL, shoulderR, view, wingMode, airLiftY, env, profile) {
    if (!profile.hasWings || !profile.wingSpan) return null;
    var t = env.timeSec || 0;
    var span = profile.wingSpan * (profile.scale || 1.0);
    var isFlying = (airLiftY || 0) > 0.25 || wingMode === 'power_flap' || wingMode === 'soar_majestic';
    var flapFreq = wingMode === 'power_flap' ? 5.2 : (isFlying ? 2.8 : 1.35);
    var flapAmp = wingMode === 'power_flap' ? 0.42 : (isFlying ? 0.22 : 0.06);
    var flap = Math.sin(t * flapFreq) * flapAmp;
    var flapLag = Math.sin(t * flapFreq - 0.55) * flapAmp;

    function buildSingleWing(anchorX, anchorY, outSign, sideScale) {
      var L1 = span * 0.34 * sideScale;
      var L2 = span * 0.38 * sideScale;
      var L3 = span * 0.28 * sideScale;

      var a1 = outSign * (1.85 + flap * 0.65);
      var a2 = outSign * (1.58 + flapLag * 0.85);
      var a3 = outSign * (1.25 + flapLag * 1.05);

      var midX = anchorX + Math.sin(a1) * L1;
      var midY = anchorY + Math.cos(a1) * L1;
      var carpX = midX + Math.sin(a2) * L2;
      var carpY = midY + Math.cos(a2) * L2;
      var tipX = carpX + Math.sin(a3) * L3;
      var tipY = carpY + Math.cos(a3) * L3;

      var feathers = [];
      for (var f = 0; f < 6; f++) {
        var u = f / 5;
        var fx0 = M.lerp(midX, carpX, u);
        var fy0 = M.lerp(midY, carpY, u);
        var fAng = M.lerp(outSign * 0.45, a3 - outSign * 0.18, u) + flapLag * 0.25;
        var fLen = span * M.lerp(0.42, 0.54, u) * sideScale;
        feathers.push({
          x1: fx0,
          y1: fy0,
          x2: fx0 + Math.sin(fAng) * fLen,
          y2: fy0 + Math.cos(fAng) * fLen,
          u: u
        });
      }

      return {
        rootX: anchorX, rootY: anchorY,
        midX: midX, midY: midY,
        carpalX: carpX, carpalY: carpY,
        tipX: tipX, tipY: tipY,
        feathers: feathers,
        outSign: outSign
      };
    }

    var isSide = view === 'side';
    var isHero = view === 'hero';
    var anchorY = chest.y - 14;
    var leftSign = (view === 'front') ? 1 : -1;
    var rightSign = (view === 'front') ? -1 : 1;

    if (isHero || isSide) {
      return {
        wingL: buildSingleWing(shoulderL.x - 10, anchorY - 6, -1, isSide ? 0.78 : 0.88),
        wingR: buildSingleWing(shoulderR.x - 14, anchorY, -1, 1.0)
      };
    }

    return {
      wingL: buildSingleWing(chest.x + leftSign * 22, anchorY, leftSign, 1.0),
      wingR: buildSingleWing(chest.x + rightSign * 22, anchorY, rightSign, 1.0)
    };
  }

  // ==========================================================================
  // 6. DEFAULT POSE TEMPLATE HELPER (v6.4 POSTURE REFINED!)
  // ==========================================================================
  function createDefaultPose(view) {
    var v = VIEW_GEOMETRY[view] ? view : 'hero';
    var isSym = (v === 'front' || v === 'back');

    return {
      view: v,
      rootX: 0,
      rootY: 3,
      airLiftY: 0,
      pelvisAngle: 0,
      spineAngle: 0,
      chestAngle: 0,
      neckAngle: 0,
      headAngle: 0,
      headOffsetX: 0,
      headOffsetY: 0,
      breath: 0,

      armLFront: null,
      armRFront: null,
      legLFront: null,
      legRFront: null,
      hairOverBack: null,
      tailOverBack: null,
      padmasanaView: null,
      tailMode: 'heroic_up',
      wingMode: 'soar_majestic',

      armL: {
        mode: 'fk',
        upperAngle: isSym ? (v === 'front' ? 0.15 : -0.15) : 0.15,
        lowerAngle: isSym ? (v === 'front' ? 0.08 : -0.08) : 0.25,
        upperScale: 1.0,
        lowerScale: 1.0,
        handGesture: 'relaxed',
        handAngleOffset: 0
      },
      armR: {
        mode: 'fk',
        upperAngle: isSym ? (v === 'front' ? -0.15 : 0.15) : -0.14,
        lowerAngle: isSym ? (v === 'front' ? -0.08 : 0.08) : -0.02,
        upperScale: 1.0,
        lowerScale: 1.0,
        handGesture: 'relaxed',
        handAngleOffset: 0
      },

      // v6.4 Posture Fix: Zero knee hyper-extension on standing legs!
      legL: {
        mode: 'fk',
        upperAngle: isSym ? (v === 'front' ? 0.04 : -0.04) : 0.07,
        lowerAngle: isSym ? (v === 'front' ? 0.02 : -0.02) : 0.04,
        thighScale: 1.0,
        shinScale: 1.0,
        footAngle: 0,
        grounded: true
      },
      legR: {
        mode: 'fk',
        upperAngle: isSym ? (v === 'front' ? -0.04 : 0.04) : -0.07,
        lowerAngle: isSym ? (v === 'front' ? -0.02 : 0.02) : -0.04,
        thighScale: 1.0,
        shinScale: 1.0,
        footAngle: 0,
        grounded: true
      },

      propMode: 'upright_ground'
    };
  }

  // ==========================================================================
  // 7. MAIN RIG SOLVER (`RigSkeleton.solve(profile, pose, env)`)
  // ==========================================================================
  function solve(profileOrName, poseInput, envInput) {
    var env = Object.assign({
      timeSec: 0,
      facing: 1,
      windX: -0.45,
      windStrength: 0.35,
      lightDirX: 0.55,
      lightDirY: 0.72,
      seed: 108,
      profileOverrides: null
    }, envInput || {});

    var facing = env.facing === -1 ? -1 : 1;
    var localWindX = (env.windX || 0) * facing;
    var localLightX = (env.lightDirX !== undefined ? env.lightDirX : 0.55) * facing;

    var profile = resolveProfile(profileOrName, env.profileOverrides);
    var viewId = (poseInput && VIEW_GEOMETRY[poseInput.view]) ? poseInput.view : 'hero';
    var vg = VIEW_GEOMETRY[viewId];
    var basePose = createDefaultPose(viewId);
    var pose = Object.assign({}, basePose, poseInput || {});
    pose.armL = Object.assign({}, basePose.armL, (poseInput && poseInput.armL) || {});
    pose.armR = Object.assign({}, basePose.armR, (poseInput && poseInput.armR) || {});
    pose.legL = Object.assign({}, basePose.legL, (poseInput && poseInput.legL) || {});
    pose.legR = Object.assign({}, basePose.legR, (poseInput && poseInput.legR) || {});

    var breathVal = pose.breath !== undefined ? pose.breath : (Math.sin(env.timeSec * 1.9 + env.seed * 0.1) * 0.5 + 0.5);
    var isProfiledSide = (viewId === 'hero' || viewId === 'side');

    // ------------------------------------------------------------------------
    // A. SPINE CHAIN: Pelvis -> Waist -> Chest -> Collar -> Neck -> Head
    //    (v6.4 Posture Refinement: Natural S-Curve Ribcage & Rotated Neck-Head Column!)
    // ------------------------------------------------------------------------
    var pelvisX = pose.rootX || 0;
    var pelvisY = profile.standingPelvisY + (pose.rootY || 0);
    var pelvisAngle = pose.pelvisAngle || 0;

    var hunch = (profile.baseHunch || 0) * (isProfiledSide ? 1 : 0);
    var spineAngle = pelvisAngle + (pose.spineAngle || 0) + hunch;
    var waistX = pelvisX + Math.sin(spineAngle) * profile.waistLen;
    var waistY = pelvisY - Math.cos(spineAngle) * profile.waistLen;

    var chestAngle = spineAngle + (pose.chestAngle || 0);
    var cosC = Math.cos(chestAngle);
    var sinC = Math.sin(chestAngle);

    // Subtle anatomical thoracic S-curve poise rotated with chestAngle
    var poiseX = (vg.spinePoiseX || 0) * (profile.scale || 1.0);
    var chestX = waistX + sinC * profile.chestLen + poiseX * cosC;
    var chestY = waistY - cosC * profile.chestLen + poiseX * sinC - breathVal * 2.2;

    var collarX = chestX + sinC * profile.collarDrop;
    var collarY = chestY - cosC * profile.collarDrop;

    // v6.4 Jambavan Level-Gaze Compensation (`baseNeckComp`)
    var neckComp = (profile.baseNeckComp || 0) * (isProfiledSide ? 1 : 0);
    var neckAngle = chestAngle * 0.72 + neckComp + (pose.neckAngle || 0);
    var cosN = Math.cos(neckAngle);
    var sinN = Math.sin(neckAngle);

    var neckTopX = collarX + sinN * profile.neckLen;
    var neckTopY = collarY - cosN * profile.neckLen;

    var headAngle = neckAngle * 0.58 + (pose.headAngle || 0);
    var headCenterDist = profile.headR * profile.headAspectY * 0.84;
    // Rotate headOffsetX cleanly along neck axis so head NEVER drifts off neck during flight/bow!
    var hOffLocalX = (vg.headOffsetX || 0) * (profile.scale || 1.0) + (pose.headOffsetX || 0);
    var hOffLocalY = pose.headOffsetY || 0;

    var headX = neckTopX + Math.sin(headAngle) * headCenterDist + hOffLocalX * cosN - hOffLocalY * sinN;
    var headY = neckTopY - Math.cos(headAngle) * headCenterDist + hOffLocalX * sinN + hOffLocalY * cosN;

    // ------------------------------------------------------------------------
    // B. SHOULDERS, CLAVICLES & HIP SOCKETS (Rotated cleanly with Chest & Pelvis!)
    // ------------------------------------------------------------------------
    var effShoulderSpan = profile.shoulderW * vg.shoulderSpanScale;
    var sDrop = profile.shoulderDrop !== undefined ? profile.shoulderDrop : 20;

    var slLocalX = effShoulderSpan * vg.shoulderLRelX;
    var slLocalY = vg.shoulderLRelY + sDrop;
    var srLocalX = effShoulderSpan * vg.shoulderRRelX;
    var srLocalY = vg.shoulderRRelY + sDrop;

    var shoulderL = {
      x: collarX + slLocalX * cosC - slLocalY * sinC,
      y: collarY + slLocalX * sinC + slLocalY * cosC
    };
    var shoulderR = {
      x: collarX + srLocalX * cosC - srLocalY * sinC,
      y: collarY + srLocalX * sinC + srLocalY * cosC
    };

    // Exact Rotated Clavicle Landmarks for SacredArt SCM tendons & collarbones
    var clavL = {
      x: M.lerp(collarX, shoulderL.x, 0.78),
      y: M.lerp(collarY + 6, shoulderL.y - 4, 0.78)
    };
    var clavR = {
      x: M.lerp(collarX, shoulderR.x, 0.78),
      y: M.lerp(collarY + 6, shoulderR.y - 4, 0.78)
    };

    var cosP = Math.cos(pelvisAngle);
    var sinP = Math.sin(pelvisAngle);
    var effHipSpan = profile.hipW * vg.hipSpanScale;

    var hlLocalX = effHipSpan * vg.hipLRelX;
    var hlLocalY = profile.hipSocketDrop;
    var hrLocalX = effHipSpan * vg.hipRRelX;
    var hrLocalY = profile.hipSocketDrop;

    var hipL = {
      x: pelvisX + hlLocalX * cosP - hlLocalY * sinP,
      y: pelvisY + hlLocalX * sinP + hlLocalY * cosP
    };
    var hipR = {
      x: pelvisX + hrLocalX * cosP - hrLocalY * sinP,
      y: pelvisY + hrLocalX * sinP + hrLocalY * cosP
    };

    // Named anchor lookup table for IK targets
    var anchorRefs = {
      pelvis: { x: pelvisX, y: pelvisY },
      waist: { x: waistX, y: waistY },
      chest: { x: chestX, y: chestY },
      heart: { x: chestX + (vg.chestForwardBias || 0) * 0.35, y: chestY + 6 },
      collar: { x: collarX, y: collarY },
      head: { x: headX, y: headY },
      brow: { x: headX, y: headY - profile.headR * 0.28 },
      chin: { x: headX, y: headY + profile.headR * 0.86 },
      shoulderL: shoulderL,
      shoulderR: shoulderR,
      hipL: hipL,
      hipR: hipR,
      ground: { x: pelvisX, y: -profile.ankleH }
    };

    // ------------------------------------------------------------------------
    // C. HYBRID FK + 2-BONE IK LIMB SOLVING
    // ------------------------------------------------------------------------
    var legLSolved = solveLimb(hipL.x, hipL.y, profile.thighLen, profile.shinLen, pose.legL, anchorRefs);
    var legRSolved = solveLimb(hipR.x, hipR.y, profile.thighLen, profile.shinLen, pose.legR, anchorRefs);

    anchorRefs.kneeL = { x: legLSolved.midX, y: legLSolved.midY };
    anchorRefs.kneeR = { x: legRSolved.midX, y: legRSolved.midY };

    var armLSolved = solveLimb(shoulderL.x, shoulderL.y, profile.upperArmLen, profile.forearmLen, pose.armL, anchorRefs);
    var armRSolved = solveLimb(shoulderR.x, shoulderR.y, profile.upperArmLen, profile.forearmLen, pose.armR, anchorRefs);

    var airLiftY = Number(pose.airLiftY) || 0;

    function buildFoot(legSolved, legSpec, sideKey) {
      var ankleY = legSolved.endY;
      var grounded = !!legSpec.grounded && airLiftY <= 0.02;
      if (grounded && ankleY > -profile.ankleH) {
        ankleY = -profile.ankleH;
      }
      var footAngle = legSpec.footAngle !== undefined
        ? legSpec.footAngle
        : (grounded ? 0 : M.clamp(legSolved.lowerAngle * 0.45, -0.65, 0.65));

      return {
        side: sideKey,
        ankleX: legSolved.endX,
        ankleY: ankleY,
        soleY: grounded ? 0 : ankleY + profile.ankleH,
        angle: footAngle,
        grounded: grounded,
        heelLift: legSpec.heelLift || 0,
        scale: legSpec.footScale !== undefined ? legSpec.footScale : 1.0
      };
    }

    function buildHand(armSolved, armSpec, sideKey) {
      return {
        side: sideKey,
        x: armSolved.endX,
        y: armSolved.endY,
        angle: armSolved.lowerAngle + (armSpec.handAngleOffset || 0),
        gesture: armSpec.handGesture || 'relaxed',
        scale: armSpec.handScale !== undefined ? armSpec.handScale : 1.0
      };
    }

    var footL = buildFoot(legLSolved, pose.legL, 'L');
    var footR = buildFoot(legRSolved, pose.legR, 'R');
    var handL = buildHand(armLSolved, pose.armL, 'L');
    var handR = buildHand(armRSolved, pose.armR, 'R');

    // Dedicated Weapon & Prop Sockets
    var propSockets = {
      handR: { x: handR.x, y: handR.y, angle: handR.angle },
      handL: { x: handL.x, y: handL.y, angle: handL.angle },
      shoulderR: { x: shoulderR.x, y: shoulderR.y, angle: chestAngle },
      backQuiver: { x: chestX - (isProfiledSide ? 18 : 0), y: chestY - 12, angle: chestAngle - 0.38 },
      crown: { x: headX, y: headY - profile.headR * profile.headAspectY, angle: headAngle }
    };

    // ------------------------------------------------------------------------
    // D. DEPTH-ORDER FLAGS
    // ------------------------------------------------------------------------
    var depth = {
      armLFront: pose.armLFront !== null && pose.armLFront !== undefined ? !!pose.armLFront : vg.defaultArmLFront,
      armRFront: pose.armRFront !== null && pose.armRFront !== undefined ? !!pose.armRFront : vg.defaultArmRFront,
      legLFront: pose.legLFront !== null && pose.legLFront !== undefined ? !!pose.legLFront : vg.defaultLegLFront,
      legRFront: pose.legRFront !== null && pose.legRFront !== undefined ? !!pose.legRFront : vg.defaultLegRFront,
      hairOverBack: pose.hairOverBack !== null && pose.hairOverBack !== undefined ? !!pose.hairOverBack : vg.defaultHairOverBack,
      tailOverBack: pose.tailOverBack !== null && pose.tailOverBack !== undefined ? !!pose.tailOverBack : vg.defaultTailOverBack,
      padmasanaView: pose.padmasanaView || null
    };

    // ------------------------------------------------------------------------
    // E. POSE & FLIGHT-REACTIVE SECONDARY PHYSICS (HAIR, SILK, DHOTI, TAIL, WINGS)
    // ------------------------------------------------------------------------
    // When flying (`airLiftY > 0.3m`) or leaning forward (`chestAngle > 0.15`),
    // add aerodynamic backward air-stream to hair, Angavastra/Pallu & Dhoti!
    var flightStreamBias = isProfiledSide ? (-Math.min(0.85, airLiftY * 0.45 + Math.max(0, chestAngle) * 0.55)) : 0;
    var effWindX = localWindX + flightStreamBias;
    var effWindPower = Math.min(1.6, (env.windStrength || 0.35) + airLiftY * 0.25);

    var hairAnchorX = headX + (isProfiledSide ? -profile.headR * 0.48 : 0);
    var hairAnchorY = headY + profile.headR * 0.25;
    var hairBiasWind = isProfiledSide
      ? Math.min(effWindX, -0.58)
      : effWindX * 0.85;

    var hairLocks = [];
    for (var hi = 0; hi < 5; hi++) {
      var frac = (hi - 2) / 2;
      var lockSpreadX = (viewId === 'front' || viewId === 'back') ? frac * profile.headR * 0.88 : frac * profile.headR * 0.28;
      var lockLen = (profile.headR * 0.92) * (1.0 - Math.abs(frac) * 0.14);
      hairLocks.push(solvePhysicsChain({
        startX: hairAnchorX + lockSpreadX,
        startY: hairAnchorY + Math.abs(frac) * 6,
        segments: 5,
        segLen: lockLen,
        baseAngle: isProfiledSide ? (-0.32 + frac * 0.10 - chestAngle * 0.45) : (frac * 0.14),
        windX: hairBiasWind,
        windStrength: Math.max(0.28, effWindPower),
        freq: 2.3 + hi * 0.18,
        waveAmp: 0.16,
        gravityBias: 0.35,
        seed: env.seed + 71 + hi * 23,
        timeSec: env.timeSec
      }));
    }

    var clothLeft = solvePhysicsChain({
      startX: shoulderL.x,
      startY: shoulderL.y + 8,
      segments: 6,
      segLen: 36 * profile.scale,
      baseAngle: isProfiledSide ? (-0.25 - chestAngle * 0.55) : 0.12,
      windX: effWindX,
      windStrength: effWindPower,
      freq: 2.0,
      waveAmp: 0.24,
      gravityBias: 0.30,
      seed: env.seed + 211,
      timeSec: env.timeSec
    });

    var clothRight = solvePhysicsChain({
      startX: shoulderR.x,
      startY: shoulderR.y + 8,
      segments: 6,
      segLen: 38 * profile.scale,
      baseAngle: isProfiledSide ? (-0.35 - chestAngle * 0.55) : -0.12,
      windX: effWindX,
      windStrength: effWindPower,
      freq: 2.15,
      waveAmp: 0.26,
      gravityBias: 0.28,
      seed: env.seed + 277,
      timeSec: env.timeSec
    });

    var dhotiTail = solvePhysicsChain({
      startX: pelvisX + vg.chestForwardBias * 0.4,
      startY: pelvisY + 12,
      segments: 5,
      segLen: 34 * profile.scale,
      baseAngle: isProfiledSide ? (-pelvisAngle * 0.45) : 0,
      windX: effWindX * 0.75,
      windStrength: effWindPower,
      freq: 1.85,
      waveAmp: 0.14,
      gravityBias: 0.55,
      seed: env.seed + 331,
      timeSec: env.timeSec
    });

    var tailPoints = solveVanaraTail(
      { x: pelvisX, y: pelvisY },
      viewId,
      pose.tailMode,
      { timeSec: env.timeSec, localWindX: effWindX, seed: env.seed },
      profile
    );

    var wings = solveWings(
      { x: chestX, y: chestY },
      shoulderL,
      shoulderR,
      viewId,
      pose.wingMode,
      airLiftY,
      { timeSec: env.timeSec, localWindX: effWindX, seed: env.seed },
      profile
    );

    return {
      view: viewId,
      viewGeo: vg,
      profile: profile,
      facing: facing,
      localWindX: localWindX,
      localLightX: localLightX,
      lightDirY: env.lightDirY !== undefined ? env.lightDirY : 0.72,
      windStrength: env.windStrength || 0.35,
      timeSec: env.timeSec,
      airLiftY: airLiftY,
      breath: breathVal,
      propMode: pose.propMode || 'upright_ground',
      depth: depth,

      pelvis: { x: pelvisX, y: pelvisY, angle: pelvisAngle, width: profile.hipW * vg.hipSpanScale },
      waist: { x: waistX, y: waistY, angle: spineAngle, width: profile.waistW * vg.waistWidthScale },
      chest: { x: chestX, y: chestY, angle: chestAngle, width: profile.chestW * vg.chestWidthScale },
      collar: { x: collarX, y: collarY, angle: chestAngle },
      clavicleL: clavL,
      clavicleR: clavR,
      neck: { x: neckTopX, y: neckTopY, baseX: collarX, baseY: collarY, angle: neckAngle },
      head: {
        x: headX,
        y: headY,
        angle: headAngle,
        r: profile.headR,
        rx: profile.headR * profile.headAspectX,
        ry: profile.headR * profile.headAspectY
      },

      shoulderL: shoulderL,
      shoulderR: shoulderR,
      hipL: hipL,
      hipR: hipR,

      armL: armLSolved,
      armR: armRSolved,
      legL: legLSolved,
      legR: legRSolved,

      handL: handL,
      handR: handR,
      footL: footL,
      footR: footR,
      propSockets: propSockets,

      physics: {
        hairLocks: hairLocks,
        clothLeft: clothLeft,
        clothRight: clothRight,
        dhotiTail: dhotiTail,
        tail: tailPoints,
        wings: wings
      }
    };
  }

  // ==========================================================================
  // 8. SOLVED-RIG SMOOTH INTERPOLATOR (`blendSolvedRigs(rigA, rigB, alpha)`)
  // ==========================================================================
  function lerpPt(a, b, t) {
    return { x: M.lerp(a.x, b.x, t), y: M.lerp(a.y, b.y, t) };
  }

  function lerpLimbSolved(la, lb, t) {
    return {
      mode: t < 0.5 ? la.mode : lb.mode,
      rootX: M.lerp(la.rootX, lb.rootX, t),
      rootY: M.lerp(la.rootY, lb.rootY, t),
      midX: M.lerp(la.midX, lb.midX, t),
      midY: M.lerp(la.midY, lb.midY, t),
      endX: M.lerp(la.endX, lb.endX, t),
      endY: M.lerp(la.endY, lb.endY, t),
      upperAngle: M.lerpAngle(la.upperAngle, lb.upperAngle, t),
      lowerAngle: M.lerpAngle(la.lowerAngle, lb.lowerAngle, t),
      upperLen: M.lerp(la.upperLen, lb.upperLen, t),
      lowerLen: M.lerp(la.lowerLen, lb.lowerLen, t),
      upperScale: M.lerp(la.upperScale, lb.upperScale, t),
      lowerScale: M.lerp(la.lowerScale, lb.lowerScale, t)
    };
  }

  function lerpChain(ptsA, ptsB, t) {
    if (!ptsA || !ptsB) return t < 0.5 ? ptsA : ptsB;
    var len = Math.min(ptsA.length, ptsB.length);
    var out = [];
    for (var i = 0; i < len; i++) {
      out.push({
        x: M.lerp(ptsA[i].x, ptsB[i].x, t),
        y: M.lerp(ptsA[i].y, ptsB[i].y, t),
        angle: M.lerpAngle(ptsA[i].angle || 0, ptsB[i].angle || 0, t),
        t: ptsB[i].t
      });
    }
    return out;
  }

  function blendSolvedRigs(rigA, rigB, alpha) {
    var t = M.clamp(alpha, 0, 1);
    if (!rigA || t >= 0.999) return rigB;
    if (!rigB || t <= 0.001) return rigA;
    var pickB = t >= 0.45;

    var hairOut = [];
    if (rigA.physics.hairLocks && rigB.physics.hairLocks) {
      var hCount = Math.min(rigA.physics.hairLocks.length, rigB.physics.hairLocks.length);
      for (var i = 0; i < hCount; i++) {
        hairOut.push(lerpChain(rigA.physics.hairLocks[i], rigB.physics.hairLocks[i], t));
      }
    }

    return {
      view: pickB ? rigB.view : rigA.view,
      viewGeo: pickB ? rigB.viewGeo : rigA.viewGeo,
      profile: pickB ? rigB.profile : rigA.profile,
      facing: pickB ? rigB.facing : rigA.facing,
      localWindX: M.lerp(rigA.localWindX, rigB.localWindX, t),
      localLightX: M.lerp(rigA.localLightX, rigB.localLightX, t),
      lightDirY: M.lerp(rigA.lightDirY, rigB.lightDirY, t),
      windStrength: M.lerp(rigA.windStrength, rigB.windStrength, t),
      timeSec: rigB.timeSec,
      airLiftY: M.lerp(rigA.airLiftY || 0, rigB.airLiftY || 0, t),
      breath: M.lerp(rigA.breath, rigB.breath, t),
      propMode: pickB ? rigB.propMode : rigA.propMode,
      depth: pickB ? rigB.depth : rigA.depth,

      pelvis: {
        x: M.lerp(rigA.pelvis.x, rigB.pelvis.x, t),
        y: M.lerp(rigA.pelvis.y, rigB.pelvis.y, t),
        angle: M.lerpAngle(rigA.pelvis.angle, rigB.pelvis.angle, t),
        width: M.lerp(rigA.pelvis.width, rigB.pelvis.width, t)
      },
      waist: {
        x: M.lerp(rigA.waist.x, rigB.waist.x, t),
        y: M.lerp(rigA.waist.y, rigB.waist.y, t),
        angle: M.lerpAngle(rigA.waist.angle, rigB.waist.angle, t),
        width: M.lerp(rigA.waist.width, rigB.waist.width, t)
      },
      chest: {
        x: M.lerp(rigA.chest.x, rigB.chest.x, t),
        y: M.lerp(rigA.chest.y, rigB.chest.y, t),
        angle: M.lerpAngle(rigA.chest.angle, rigB.chest.angle, t),
        width: M.lerp(rigA.chest.width, rigB.chest.width, t)
      },
      collar: {
        x: M.lerp(rigA.collar.x, rigB.collar.x, t),
        y: M.lerp(rigA.collar.y, rigB.collar.y, t),
        angle: M.lerpAngle(rigA.collar.angle, rigB.collar.angle, t)
      },
      clavicleL: lerpPt(rigA.clavicleL || rigA.collar, rigB.clavicleL || rigB.collar, t),
      clavicleR: lerpPt(rigA.clavicleR || rigA.collar, rigB.clavicleR || rigB.collar, t),
      neck: {
        x: M.lerp(rigA.neck.x, rigB.neck.x, t),
        y: M.lerp(rigA.neck.y, rigB.neck.y, t),
        baseX: M.lerp(rigA.neck.baseX, rigB.neck.baseX, t),
        baseY: M.lerp(rigA.neck.baseY, rigB.neck.baseY, t),
        angle: M.lerpAngle(rigA.neck.angle, rigB.neck.angle, t)
      },
      head: {
        x: M.lerp(rigA.head.x, rigB.head.x, t),
        y: M.lerp(rigA.head.y, rigB.head.y, t),
        angle: M.lerpAngle(rigA.head.angle, rigB.head.angle, t),
        r: M.lerp(rigA.head.r, rigB.head.r, t),
        rx: M.lerp(rigA.head.rx, rigB.head.rx, t),
        ry: M.lerp(rigA.head.ry, rigB.head.ry, t)
      },

      shoulderL: lerpPt(rigA.shoulderL, rigB.shoulderL, t),
      shoulderR: lerpPt(rigA.shoulderR, rigB.shoulderR, t),
      hipL: lerpPt(rigA.hipL, rigB.hipL, t),
      hipR: lerpPt(rigA.hipR, rigB.hipR, t),

      armL: lerpLimbSolved(rigA.armL, rigB.armL, t),
      armR: lerpLimbSolved(rigA.armR, rigB.armR, t),
      legL: lerpLimbSolved(rigA.legL, rigB.legL, t),
      legR: lerpLimbSolved(rigA.legR, rigB.legR, t),

      handL: {
        side: 'L',
        x: M.lerp(rigA.handL.x, rigB.handL.x, t),
        y: M.lerp(rigA.handL.y, rigB.handL.y, t),
        angle: M.lerpAngle(rigA.handL.angle, rigB.handL.angle, t),
        gesture: pickB ? rigB.handL.gesture : rigA.handL.gesture,
        scale: M.lerp(rigA.handL.scale, rigB.handL.scale, t)
      },
      handR: {
        side: 'R',
        x: M.lerp(rigA.handR.x, rigB.handR.x, t),
        y: M.lerp(rigA.handR.y, rigB.handR.y, t),
        angle: M.lerpAngle(rigA.handR.angle, rigB.handR.angle, t),
        gesture: pickB ? rigB.handR.gesture : rigA.handR.gesture,
        scale: M.lerp(rigA.handR.scale, rigB.handR.scale, t)
      },
      footL: {
        side: 'L',
        ankleX: M.lerp(rigA.footL.ankleX, rigB.footL.ankleX, t),
        ankleY: M.lerp(rigA.footL.ankleY, rigB.footL.ankleY, t),
        soleY: M.lerp(rigA.footL.soleY, rigB.footL.soleY, t),
        angle: M.lerpAngle(rigA.footL.angle, rigB.footL.angle, t),
        grounded: pickB ? rigB.footL.grounded : rigA.footL.grounded,
        heelLift: M.lerp(rigA.footL.heelLift, rigB.footL.heelLift, t),
        scale: M.lerp(rigA.footL.scale, rigB.footL.scale, t)
      },
      footR: {
        side: 'R',
        ankleX: M.lerp(rigA.footR.ankleX, rigB.footR.ankleX, t),
        ankleY: M.lerp(rigA.footR.ankleY, rigB.footR.ankleY, t),
        soleY: M.lerp(rigA.footR.soleY, rigB.footR.soleY, t),
        angle: M.lerpAngle(rigA.footR.angle, rigB.footR.angle, t),
        grounded: pickB ? rigB.footR.grounded : rigA.footR.grounded,
        heelLift: M.lerp(rigA.footR.heelLift, rigB.footR.heelLift, t),
        scale: M.lerp(rigA.footR.scale, rigB.footR.scale, t)
      },
      propSockets: pickB ? rigB.propSockets : rigA.propSockets,

      physics: {
        hairLocks: hairOut,
        clothLeft: lerpChain(rigA.physics.clothLeft, rigB.physics.clothLeft, t),
        clothRight: lerpChain(rigA.physics.clothRight, rigB.physics.clothRight, t),
        dhotiTail: lerpChain(rigA.physics.dhotiTail, rigB.physics.dhotiTail, t),
        tail: lerpChain(rigA.physics.tail, rigB.physics.tail, t),
        wings: pickB ? rigB.physics.wings : rigA.physics.wings
      }
    };
  }

  // ==========================================================================
  // 9. LAB QC SKELETON DEBUG OVERLAY (`drawSkeletonDebug`)
  // ==========================================================================
  function drawSkeletonDebug(ctx, rig) {
    if (!ctx || !rig) return;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Ground baseline (y = 0) & Center-of-Gravity Plumb Line
    ctx.strokeStyle = 'rgba(255, 210, 80, 0.55)';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.moveTo(-220, 0);
    ctx.lineTo(220, 0);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(120, 240, 190, 0.28)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(rig.pelvis.x, rig.head.y - 60);
    ctx.lineTo(rig.pelvis.x, 0);
    ctx.stroke();
    ctx.setLineDash([]);

    function bone(x1, y1, x2, y2, color, w) {
      ctx.strokeStyle = color;
      ctx.lineWidth = w || 3.5;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }

    function dot(x, y, color, r) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, r || 5, 0, M.TAU);
      ctx.fill();
    }

    function spline(pts, color) {
      if (!pts || pts.length < 2) return;
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
      ctx.stroke();
    }

    // Physics splines & Garuda Wings
    if (rig.physics) {
      spline(rig.physics.tail, 'rgba(255, 160, 60, 0.7)');
      spline(rig.physics.clothLeft, 'rgba(190, 130, 255, 0.55)');
      spline(rig.physics.clothRight, 'rgba(190, 130, 255, 0.55)');
      if (rig.physics.hairLocks && rig.physics.hairLocks[2]) {
        spline(rig.physics.hairLocks[2], 'rgba(130, 220, 255, 0.55)');
      }
      if (rig.physics.wings) {
        [rig.physics.wings.wingL, rig.physics.wings.wingR].forEach(function (w) {
          if (!w) return;
          bone(w.rootX, w.rootY, w.midX, w.midY, '#ff9f43', 3.5);
          bone(w.midX, w.midY, w.carpalX, w.carpalY, '#ffbe76', 3);
          bone(w.carpalX, w.carpalY, w.tipX, w.tipY, '#ffeaa7', 2.5);
        });
      }
    }

    // Spine, Clavicles & Crossbars
    bone(rig.pelvis.x, rig.pelvis.y, rig.waist.x, rig.waist.y, '#ffe066', 4);
    bone(rig.waist.x, rig.waist.y, rig.chest.x, rig.chest.y, '#ffe066', 4.5);
    bone(rig.chest.x, rig.chest.y, rig.collar.x, rig.collar.y, '#ffe066', 4);
    bone(rig.collar.x, rig.collar.y, rig.neck.x, rig.neck.y, '#fff099', 3.5);
    bone(rig.neck.x, rig.neck.y, rig.head.x, rig.head.y, '#fff099', 3);
    bone(rig.collar.x, rig.collar.y, rig.shoulderL.x, rig.shoulderL.y, '#7ef3ff', 3);
    bone(rig.collar.x, rig.collar.y, rig.shoulderR.x, rig.shoulderR.y, '#7ef3ff', 3);
    bone(rig.hipL.x, rig.hipL.y, rig.hipR.x, rig.hipR.y, '#7ef3ff', 3);

    // Head ellipse guide
    ctx.strokeStyle = 'rgba(255, 240, 160, 0.65)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(rig.head.x, rig.head.y, rig.head.rx, rig.head.ry, rig.head.angle, 0, M.TAU);
    ctx.stroke();

    // Limbs (Cyan = FK, Gold = IK)
    function drawLimbBones(limb, isNear) {
      var col = limb.mode === 'ik'
        ? (isNear ? '#ffae33' : 'rgba(255,174,51,0.55)')
        : (isNear ? '#44e5ff' : 'rgba(68,229,255,0.55)');
      bone(limb.rootX, limb.rootY, limb.midX, limb.midY, col, isNear ? 4 : 3);
      bone(limb.midX, limb.midY, limb.endX, limb.endY, col, isNear ? 3.5 : 2.5);
      dot(limb.rootX, limb.rootY, '#ffffff', 4.5);
      dot(limb.midX, limb.midY, col, 5.5);
      dot(limb.endX, limb.endY, '#ff5c8a', 5);
    }

    drawLimbBones(rig.legL, false);
    drawLimbBones(rig.legR, true);
    drawLimbBones(rig.armL, false);
    drawLimbBones(rig.armR, true);

    dot(rig.pelvis.x, rig.pelvis.y, '#ffdf5c', 6);
    dot(rig.chest.x, rig.chest.y, '#ffdf5c', 5.5);
    dot(rig.head.x, rig.head.y, '#ffffff', 4);

    ctx.fillStyle = 'rgba(0,0,0,0.65)';
    ctx.fillRect(-135, 14, 270, 26);
    ctx.fillStyle = '#ffd97a';
    ctx.font = 'bold 13px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(
      'VIEW:' + rig.view.toUpperCase() + '  LIFT:' + rig.airLiftY.toFixed(2) + 'm  F:' + (rig.facing > 0 ? '+1' : '-1'),
      0,
      32
    );

    ctx.restore();
  }

  // ==========================================================================
  // 10. EXPORT & REGISTER MODULE ON `window.UNTOLD_STUDIO`
  // ==========================================================================
  var RigSkeletonAPI = {
    CANVAS_METRICS: CANVAS_METRICS,
    PROPORTION_PROFILES: PROPORTION_PROFILES,
    VIEW_GEOMETRY: VIEW_GEOMETRY,
    resolveProfile: resolveProfile,
    createDefaultPose: createDefaultPose,
    solveLimbFK: solveLimbFK,
    solveLimbIK: solveLimbIK,
    solvePhysicsChain: solvePhysicsChain,
    solveWings: solveWings,
    solve: solve,
    blendSolvedRigs: blendSolvedRigs,
    drawSkeletonDebug: drawSkeletonDebug
  };

  STUDIO.RigSkeleton = RigSkeletonAPI;
  STUDIO.registerModule('rig_skeleton', RigSkeletonAPI, { version: '6.4.0', phase: 1 });
})(window);