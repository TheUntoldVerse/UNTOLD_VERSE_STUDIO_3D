/**
 * ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO (v6.2)
 * FILE #3: core/rig_skeleton.js
 * ----------------------------------------------------------------------------
 * Clean Hybrid Anatomical Rigging & Deterministic Secondary Physics Engine:
 *  1. 7 Specialized Mythological Proportion Profiles (Heroic V-Taper Male
 *     Vanara & Human/Deity, Graceful Female, Massive Bear-King, Tall Wind
 *     Deity, Bal Child, Newborn) — Balanced athletic waist, muscular neck,
 *     exact `hipSocketDrop` & natural human `shoulderDrop`!
 *  2. Hybrid Limb Solver: Direct FK + Analytical 2-Bone IK + Foreshortening
 *  3. Explicit 4-View Anatomical Geometry (`hero`, `front`, `side`, `back`)
 *  4. Real 3D `airLiftY` Pass-Through (ZERO top-edge canvas clipping!)
 *  5. 16-Segment Reference-Grade Open Sweeping Vanara Tail (graceful low U-dip
 *     -> wide open outer arch clear of shoulders -> downward-hanging fur brush!)
 *     + Clean `hasTail: false` guarantee for Human/Deity characters!
 *  6. Smart Flip (`facing: +1|-1`) inverting `localLightX` & `localWindX`!
 * ============================================================================
 */
(function (global) {
  'use strict';

  var STUDIO = global.UNTOLD_STUDIO;
  if (!STUDIO || !STUDIO.MathKit) {
    throw new Error('UNTOLD_STUDIO: core/engine_3d.js must be loaded before core/rig_skeleton.js');
  }
  var M = STUDIO.MathKit;

  var CANVAS_METRICS = {
    size: 960,
    originX: 480,
    groundY: 855,
    pixelsPerMeter: 185
  };

  // ==========================================================================
  // 1. 7 SPECIALIZED MYTHOLOGICAL PROPORTION PROFILES
  // ==========================================================================
  var PROPORTION_PROFILES = {
    // 7.8-Head Heroic Sculpted Muscular Vanara Warrior (Mahabali Hanuman, Kesari, Kunjar)
    hero_male_muscular: {
      id: 'hero_male_muscular',
      label: 'Hero Male Muscular Vanara (7.8H)',
      headR: 40,
      headAspectX: 0.84,
      headAspectY: 1.13,
      neckLen: 34,
      neckW: 38,              // Strong athletic cylindrical neck (ZERO thin cone!)
      collarDrop: 38,
      shoulderDrop: 22,       // Smooth human trapezius downward slope!
      chestLen: 82,
      waistLen: 58,
      pelvisH: 48,
      hipSocketDrop: 24,
      shoulderW: 152,         // Broad heroic Adonis V-taper shoulders
      chestW: 138,            // Powerful sculpted pectoral span
      waistW: 90,             // Balanced strong athletic waist (ZERO pinched thin waist!)
      hipW: 102,
      upperArmLen: 124,
      forearmLen: 116,
      handLen: 46,
      thighLen: 168,
      shinLen: 166,
      ankleH: 26,
      footLen: 66,
      deltoidR: 27,
      bicepW: 26,
      forearmW: 21,
      wristW: 13.8,
      thighW: 41,
      kneeW: 24,
      calfW: 27,
      ankleW: 14.5,
      baseHunch: 0.0,
      hasTail: true,
      tailLen: 335,
      bustFactor: 0.0,
      scale: 1.0
    },

    // 7.9-Head Heroic Human / Deity Warrior (Shri Ram, Lakshman, Indra — NO TAIL!)
    hero_male_human: {
      id: 'hero_male_human',
      label: 'Hero Male Deity / Human (No Tail)',
      headR: 39,
      headAspectX: 0.84,
      headAspectY: 1.13,
      neckLen: 36,
      neckW: 36,
      collarDrop: 38,
      shoulderDrop: 22,
      chestLen: 82,
      waistLen: 58,
      pelvisH: 48,
      hipSocketDrop: 24,
      shoulderW: 146,
      chestW: 132,
      waistW: 88,
      hipW: 100,
      upperArmLen: 124,
      forearmLen: 116,
      handLen: 46,
      thighLen: 170,
      shinLen: 168,
      ankleH: 26,
      footLen: 65,
      deltoidR: 25,
      bicepW: 24,
      forearmW: 19.5,
      wristW: 13.2,
      thighW: 38,
      kneeW: 23,
      calfW: 25,
      ankleW: 14.0,
      baseHunch: 0.0,
      hasTail: false,
      tailLen: 0,
      bustFactor: 0.0,
      scale: 1.0
    },

    // 7.6-Head Classical Indian Sculptural Female (Mata Anjana / Apsara Punjikasthala — NO TAIL by default!)
    graceful_female: {
      id: 'graceful_female',
      label: 'Graceful Female (7.6H)',
      headR: 36,
      headAspectX: 0.82,
      headAspectY: 1.11,
      neckLen: 36,
      neckW: 25,
      collarDrop: 32,
      shoulderDrop: 18,
      chestLen: 72,
      waistLen: 56,
      pelvisH: 48,
      hipSocketDrop: 24,
      shoulderW: 100,
      chestW: 92,
      waistW: 60,
      hipW: 110,
      upperArmLen: 110,
      forearmLen: 104,
      handLen: 40,
      thighLen: 160,
      shinLen: 158,
      ankleH: 24,
      footLen: 54,
      deltoidR: 16.5,
      bicepW: 16.5,
      forearmW: 13.5,
      wristW: 9.8,
      thighW: 32,
      kneeW: 18.5,
      calfW: 20.5,
      ankleW: 11.8,
      baseHunch: 0.0,
      hasTail: false,
      tailLen: 255,
      bustFactor: 1.0,
      scale: 0.95
    },

    // Massive Broad-Shouldered Elder Bear King (Riksharaj Jambavan — NO TAIL!)
    bear_king: {
      id: 'bear_king',
      label: 'Massive Bear King',
      headR: 48,
      headAspectX: 0.94,
      headAspectY: 1.05,
      neckLen: 24,
      neckW: 58,
      collarDrop: 44,
      shoulderDrop: 18,
      chestLen: 94,
      waistLen: 62,
      pelvisH: 56,
      hipSocketDrop: 28,
      shoulderW: 178,
      chestW: 170,
      waistW: 140,
      hipW: 144,
      upperArmLen: 134,
      forearmLen: 124,
      handLen: 54,
      thighLen: 146,
      shinLen: 138,
      ankleH: 30,
      footLen: 78,
      deltoidR: 35,
      bicepW: 37,
      forearmW: 32,
      wristW: 21,
      thighW: 48,
      kneeW: 34,
      calfW: 36,
      ankleW: 22,
      baseHunch: 0.14,
      hasTail: false,
      tailLen: 0,
      bustFactor: 0.0,
      scale: 1.04
    },

    // 8.2-Head Tall Radiant Celestial Wind Deity (Pavandev / Vayudev — NO TAIL!)
    divine_tall: {
      id: 'divine_tall',
      label: 'Divine Tall Celestial (8.2H)',
      headR: 39,
      headAspectX: 0.83,
      headAspectY: 1.13,
      neckLen: 40,
      neckW: 33,
      collarDrop: 36,
      shoulderDrop: 21,
      chestLen: 84,
      waistLen: 64,
      pelvisH: 48,
      hipSocketDrop: 25,
      shoulderW: 142,
      chestW: 128,
      waistW: 82,
      hipW: 98,
      upperArmLen: 130,
      forearmLen: 122,
      handLen: 46,
      thighLen: 178,
      shinLen: 176,
      ankleH: 26,
      footLen: 64,
      deltoidR: 23,
      bicepW: 23,
      forearmW: 18.5,
      wristW: 12.8,
      thighW: 35,
      kneeW: 22,
      calfW: 24.5,
      ankleW: 13.8,
      baseHunch: 0.0,
      hasTail: false,
      tailLen: 0,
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
      neckLen: 22,
      neckW: 25,
      collarDrop: 24,
      shoulderDrop: 13,
      chestLen: 54,
      waistLen: 40,
      pelvisH: 34,
      hipSocketDrop: 17,
      shoulderW: 86,
      chestW: 80,
      waistW: 66,
      hipW: 74,
      upperArmLen: 73,
      forearmLen: 67,
      handLen: 30,
      thighLen: 96,
      shinLen: 92,
      ankleH: 19,
      footLen: 44,
      deltoidR: 15.5,
      bicepW: 16.5,
      forearmW: 14,
      wristW: 10.5,
      thighW: 25,
      kneeW: 17,
      calfW: 18,
      ankleW: 11.5,
      baseHunch: 0.0,
      hasTail: true,
      tailLen: 205,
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
      shoulderDrop: 9,
      chestLen: 38,
      waistLen: 28,
      pelvisH: 26,
      hipSocketDrop: 12,
      shoulderW: 56,
      chestW: 54,
      waistW: 50,
      hipW: 54,
      upperArmLen: 44,
      forearmLen: 40,
      handLen: 20,
      thighLen: 52,
      shinLen: 48,
      ankleH: 14,
      footLen: 28,
      deltoidR: 11,
      bicepW: 12.5,
      forearmW: 11,
      wristW: 8.5,
      thighW: 17,
      kneeW: 12.5,
      calfW: 13.5,
      ankleW: 9.5,
      baseHunch: 0.0,
      hasTail: true,
      tailLen: 118,
      bustFactor: 0.0,
      scale: 0.85
    }
  };

  // ==========================================================================
  // 2. EXPLICIT 4-VIEW ANATOMICAL PROJECTION GEOMETRY (NO AUTO-CONVERSION!)
  // ==========================================================================
  var VIEW_GEOMETRY = {
    hero: {
      id: 'hero',
      label: 'Hero 3/4',
      shoulderSpanScale: 0.88,
      chestWidthScale: 0.90,
      waistWidthScale: 0.90,
      hipSpanScale: 0.88,
      shoulderLRelX: 0.44,
      shoulderRRelX: -0.50,
      shoulderLRelY: -1,
      shoulderRRelY: 2,
      hipLRelX: 0.42,
      hipRRelX: -0.46,
      headOffsetX: 5,
      chestForwardBias: 7,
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
      shoulderSpanScale: 1.02,
      chestWidthScale: 1.02,
      waistWidthScale: 1.00,
      hipSpanScale: 1.02,
      shoulderLRelX: 0.50,
      shoulderRRelX: -0.50,
      shoulderLRelY: 0,
      shoulderRRelY: 0,
      hipLRelX: 0.46,
      hipRRelX: -0.46,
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
      shoulderLRelX: 0.22,
      shoulderRRelX: -0.06,
      shoulderLRelY: -2,
      shoulderRRelY: 2,
      hipLRelX: 0.16,
      hipRRelX: -0.08,
      headOffsetX: 9,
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
      shoulderSpanScale: 1.02,
      chestWidthScale: 1.02,
      waistWidthScale: 1.00,
      hipSpanScale: 1.02,
      shoulderLRelX: -0.50,
      shoulderRRelX: 0.50,
      shoulderLRelY: 0,
      shoulderRRelY: 0,
      hipLRelX: -0.46,
      hipRRelX: 0.46,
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
  // 5. DETERMINISTIC SECONDARY PHYSICS & REFERENCE-GRADE SWEEPING VANARA TAIL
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

  /**
   * 16-Segment Reference-Grade Open Sweeping Vanara Tail!
   * Exact Reference Hanuman silhouette:
   *  Exits hip -> graceful low U-dip -> rises OUTSIDE body clear of shoulders ->
   *  wide open outer arch -> droops gracefully downward into hanging feathered fur brush!
   * Strictly returns `null` when `profile.hasTail === false` (Humans / Devtas!).
   */
  function solveVanaraTail(pelvis, view, tailMode, env, profile) {
    if (!profile.hasTail || tailMode === 'hidden' || profile.tailLen <= 0) return null;
    var segCount = 16;
    var segLen = profile.tailLen / segCount;
    var t = env.timeSec || 0;
    var windX = env.localWindX || 0;
    var seed = (env.seed || 108) + 409;

    // Anchor cleanly behind lower waist/pelvis
    var startX = pelvis.x + (view === 'hero' || view === 'side' ? -profile.hipW * 0.32 : (view === 'front' ? profile.hipW * 0.28 : 0));
    var startY = pelvis.y + 14;

    var mode = tailMode || 'heroic_up';
    var dir = (view === 'front') ? 1 : -1;
    var pts = [{ x: startX, y: startY, angle: dir * 0.85, t: 0 }];
    var cx = startX;
    var cy = startY;

    for (var i = 1; i <= segCount; i++) {
      var u = i / segCount;
      var sway = Math.sin(t * 1.75 - i * 0.34 + seed * 0.11) * (0.05 + 0.13 * u) +
                 M.valueNoise1D(t * 0.65 - i * 0.20, seed + 17) * 0.05 * u;
      var ang;

      if (mode === 'flight_stream') {
        // Long heroic streaming S-wave trailing cleanly behind Hanuman in flight
        ang = dir * (1.52 + Math.sin(u * Math.PI * 1.75 - t * 5.6) * 0.32 - u * 0.25) + windX * 0.10 * u;
      } else if (mode === 'seated_curl') {
        // Grounded relaxing outer curve sweeping along floor/rock
        ang = dir * (0.75 + M.smoothstep(0, 0.72, u) * 1.35 - M.smoothstep(0.72, 1.0, u) * 1.45) + sway * 0.5;
      } else if (mode === 'calm_curve') {
        // Gentle low outward S-curve drooping peacefully behind hip
        var cm;
        if (u < 0.30) cm = M.lerp(0.68, 1.55, u / 0.30);
        else if (u < 0.66) cm = M.lerp(1.55, 2.38, (u - 0.30) / 0.36);
        else cm = M.lerp(2.38, 0.22, M.smoothstep(0.66, 1.0, u));
        ang = dir * cm + sway;
      } else {
        // 'heroic_up': EXACT Reference Hanuman Silhouette!
        // Low graceful U-dip (0..0.24) -> Rise clear outside back (0.24..0.56) ->
        // Wide open outward arch (0.56..0.76) -> Graceful hanging fur-brush droop (0.76..1.0)!
        var mag;
        if (u < 0.24) {
          mag = M.lerp(0.78, 1.95, M.smoothstep(0, 0.24, u));
        } else if (u < 0.56) {
          mag = M.lerp(1.95, 2.92, M.smoothstep(0.24, 0.56, u));
        } else if (u < 0.76) {
          mag = M.lerp(2.92, 1.48, M.smoothstep(0.56, 0.76, u));
        } else {
          mag = M.lerp(1.48, 0.12, M.smoothstep(0.76, 1.0, u));
        }
        ang = dir * mag + sway + windX * 0.08 * u;
      }

      cx += Math.sin(ang) * segLen;
      cy += Math.cos(ang) * segLen;
      pts.push({ x: cx, y: cy, angle: ang, t: u });
    }
    return pts;
  }

  // ==========================================================================
  // 6. DEFAULT POSE TEMPLATE HELPER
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

      armL: {
        mode: 'fk',
        upperAngle: isSym ? (v === 'front' ? 0.18 : -0.18) : 0.16,
        lowerAngle: isSym ? (v === 'front' ? 0.11 : -0.11) : 0.25,
        upperScale: 1.0,
        lowerScale: 1.0,
        handGesture: 'relaxed',
        handAngleOffset: 0
      },
      armR: {
        mode: 'fk',
        upperAngle: isSym ? (v === 'front' ? -0.18 : 0.18) : -0.16,
        lowerAngle: isSym ? (v === 'front' ? -0.11 : 0.11) : -0.04,
        upperScale: 1.0,
        lowerScale: 1.0,
        handGesture: 'relaxed',
        handAngleOffset: 0
      },

      legL: {
        mode: 'fk',
        upperAngle: isSym ? (v === 'front' ? 0.05 : -0.05) : 0.08,
        lowerAngle: isSym ? (v === 'front' ? 0.03 : -0.03) : 0.05,
        thighScale: 1.0,
        shinScale: 1.0,
        footAngle: 0,
        grounded: true
      },
      legR: {
        mode: 'fk',
        upperAngle: isSym ? (v === 'front' ? -0.05 : 0.05) : -0.08,
        lowerAngle: isSym ? (v === 'front' ? -0.03 : 0.03) : -0.09,
        thighScale: 1.0,
        shinScale: 1.0,
        footAngle: 0,
        grounded: true
      },

      propMode: 'upright_ground'
    };
  }

  // ==========================================================================
  // 7. MAIN RIG SOLVER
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

    // A. SPINE CHAIN
    var pelvisX = pose.rootX || 0;
    var pelvisY = profile.standingPelvisY + (pose.rootY || 0);
    var pelvisAngle = pose.pelvisAngle || 0;

    var spineAngle = pelvisAngle + (pose.spineAngle || 0) + (profile.baseHunch || 0) * (viewId === 'hero' || viewId === 'side' ? 1 : 0);
    var waistX = pelvisX + Math.sin(spineAngle) * profile.waistLen;
    var waistY = pelvisY - Math.cos(spineAngle) * profile.waistLen;

    var chestAngle = spineAngle + (pose.chestAngle || 0);
    var chestX = waistX + Math.sin(chestAngle) * profile.chestLen;
    var chestY = waistY - Math.cos(chestAngle) * profile.chestLen - breathVal * 2.0;

    var collarX = chestX + Math.sin(chestAngle) * profile.collarDrop;
    var collarY = chestY - Math.cos(chestAngle) * profile.collarDrop;

    var neckAngle = chestAngle * 0.72 + (pose.neckAngle || 0);
    var neckTopX = collarX + Math.sin(neckAngle) * profile.neckLen;
    var neckTopY = collarY - Math.cos(neckAngle) * profile.neckLen;

    var headAngle = neckAngle * 0.55 + (pose.headAngle || 0);
    var headCenterDist = profile.headR * profile.headAspectY * 0.85;
    var headX = neckTopX + Math.sin(headAngle) * headCenterDist + vg.headOffsetX + (pose.headOffsetX || 0);
    var headY = neckTopY - Math.cos(headAngle) * headCenterDist + (pose.headOffsetY || 0);

    // B. SHOULDERS & HIP SOCKETS
    var cosC = Math.cos(chestAngle);
    var sinC = Math.sin(chestAngle);
    var effShoulderSpan = profile.shoulderW * vg.shoulderSpanScale;
    var sDrop = profile.shoulderDrop !== undefined ? profile.shoulderDrop : 22;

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

    var anchorRefs = {
      pelvis: { x: pelvisX, y: pelvisY },
      waist: { x: waistX, y: waistY },
      chest: { x: chestX, y: chestY },
      collar: { x: collarX, y: collarY },
      head: { x: headX, y: headY },
      shoulderL: shoulderL,
      shoulderR: shoulderR,
      hipL: hipL,
      hipR: hipR,
      ground: { x: pelvisX, y: -profile.ankleH }
    };

    // C. HYBRID FK + IK LIMBS
    var legLSolved = solveLimb(hipL.x, hipL.y, profile.thighLen, profile.shinLen, pose.legL, anchorRefs);
    var legRSolved = solveLimb(hipR.x, hipR.y, profile.thighLen, profile.shinLen, pose.legR, anchorRefs);

    anchorRefs.kneeL = { x: legLSolved.midX, y: legLSolved.midY };
    anchorRefs.kneeR = { x: legRSolved.midX, y: legRSolved.midY };

    var armLSolved = solveLimb(shoulderL.x, shoulderL.y, profile.upperArmLen, profile.forearmLen, pose.armL, anchorRefs);
    var armRSolved = solveLimb(shoulderR.x, shoulderR.y, profile.upperArmLen, profile.forearmLen, pose.armR, anchorRefs);

    function buildFoot(legSolved, legSpec, sideKey) {
      var ankleY = legSolved.endY;
      var grounded = !!legSpec.grounded && (pose.airLiftY || 0) <= 0.02;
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

    // D. DEPTH-ORDER FLAGS
    var depth = {
      armLFront: pose.armLFront !== null && pose.armLFront !== undefined ? !!pose.armLFront : vg.defaultArmLFront,
      armRFront: pose.armRFront !== null && pose.armRFront !== undefined ? !!pose.armRFront : vg.defaultArmRFront,
      legLFront: pose.legLFront !== null && pose.legLFront !== undefined ? !!pose.legLFront : vg.defaultLegLFront,
      legRFront: pose.legRFront !== null && pose.legRFront !== undefined ? !!pose.legRFront : vg.defaultLegRFront,
      hairOverBack: pose.hairOverBack !== null && pose.hairOverBack !== undefined ? !!pose.hairOverBack : vg.defaultHairOverBack,
      tailOverBack: pose.tailOverBack !== null && pose.tailOverBack !== undefined ? !!pose.tailOverBack : vg.defaultTailOverBack,
      padmasanaView: pose.padmasanaView || null
    };

    // E. DETERMINISTIC SECONDARY PHYSICS
    var hairAnchorX = headX + (viewId === 'hero' || viewId === 'side' ? -profile.headR * 0.48 : 0);
    var hairAnchorY = headY + profile.headR * 0.22;
    var hairBiasWind = (viewId === 'hero' || viewId === 'side')
      ? Math.min(localWindX, -0.58)
      : localWindX * 0.85;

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
        baseAngle: (viewId === 'hero' || viewId === 'side') ? (-0.34 + frac * 0.10) : (frac * 0.14),
        windX: hairBiasWind,
        windStrength: Math.max(0.28, env.windStrength || 0.35),
        freq: 2.3 + hi * 0.18,
        waveAmp: 0.15,
        gravityBias: 0.35,
        seed: env.seed + 71 + hi * 23,
        timeSec: env.timeSec
      }));
    }

    var clothBackBias = (viewId === 'hero' || viewId === 'side') ? Math.min(localWindX, -0.45) : localWindX;
    var clothLeft = solvePhysicsChain({
      startX: shoulderL.x + (viewId === 'hero' || viewId === 'side' ? -4 : 6),
      startY: shoulderL.y + 4,
      segments: 6,
      segLen: 38 * profile.scale,
      baseAngle: (viewId === 'hero' || viewId === 'side') ? -0.22 : 0.22,
      windX: clothBackBias,
      windStrength: env.windStrength || 0.35,
      freq: 2.0,
      waveAmp: 0.22,
      gravityBias: 0.32,
      seed: env.seed + 211,
      timeSec: env.timeSec
    });

    var clothRight = solvePhysicsChain({
      startX: shoulderR.x + (viewId === 'hero' || viewId === 'side' ? -12 : -6),
      startY: shoulderR.y + 4,
      segments: 6,
      segLen: 40 * profile.scale,
      baseAngle: (viewId === 'hero' || viewId === 'side') ? -0.42 : -0.22,
      windX: clothBackBias,
      windStrength: env.windStrength || 0.35,
      freq: 2.15,
      waveAmp: 0.24,
      gravityBias: 0.30,
      seed: env.seed + 277,
      timeSec: env.timeSec
    });

    var dhotiTail = solvePhysicsChain({
      startX: pelvisX + vg.chestForwardBias * 0.4,
      startY: pelvisY + 12,
      segments: 5,
      segLen: 34 * profile.scale,
      baseAngle: 0,
      windX: localWindX * 0.72,
      windStrength: env.windStrength || 0.35,
      freq: 1.85,
      waveAmp: 0.14,
      gravityBias: 0.56,
      seed: env.seed + 331,
      timeSec: env.timeSec
    });

    var tailPoints = solveVanaraTail(
      { x: pelvisX, y: pelvisY },
      viewId,
      pose.tailMode,
      { timeSec: env.timeSec, localWindX: localWindX, seed: env.seed },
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
      airLiftY: Number(pose.airLiftY) || 0,
      breath: breathVal,
      propMode: pose.propMode || 'upright_ground',
      depth: depth,

      pelvis: { x: pelvisX, y: pelvisY, angle: pelvisAngle, width: profile.hipW * vg.hipSpanScale },
      waist: { x: waistX, y: waistY, angle: spineAngle, width: profile.waistW * vg.waistWidthScale },
      chest: { x: chestX, y: chestY, angle: chestAngle, width: profile.chestW * vg.chestWidthScale },
      collar: { x: collarX, y: collarY, angle: chestAngle },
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

      physics: {
        hairLocks: hairLocks,
        clothLeft: clothLeft,
        clothRight: clothRight,
        dhotiTail: dhotiTail,
        tail: tailPoints
      }
    };
  }

  // ==========================================================================
  // 8. LAB QC SKELETON DEBUG OVERLAY
  // ==========================================================================
  function drawSkeletonDebug(ctx, rig) {
    if (!ctx || !rig) return;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.strokeStyle = 'rgba(255, 210, 80, 0.55)';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.moveTo(-220, 0);
    ctx.lineTo(220, 0);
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

    if (rig.physics) {
      spline(rig.physics.tail, 'rgba(255, 160, 60, 0.85)');
      spline(rig.physics.clothLeft, 'rgba(190, 130, 255, 0.55)');
      spline(rig.physics.clothRight, 'rgba(190, 130, 255, 0.55)');
      if (rig.physics.hairLocks && rig.physics.hairLocks[2]) {
        spline(rig.physics.hairLocks[2], 'rgba(130, 220, 255, 0.55)');
      }
    }

    bone(rig.pelvis.x, rig.pelvis.y, rig.waist.x, rig.waist.y, '#ffe066', 4);
    bone(rig.waist.x, rig.waist.y, rig.chest.x, rig.chest.y, '#ffe066', 4.5);
    bone(rig.chest.x, rig.chest.y, rig.collar.x, rig.collar.y, '#ffe066', 4);
    bone(rig.collar.x, rig.collar.y, rig.neck.x, rig.neck.y, '#fff099', 3.5);
    bone(rig.neck.x, rig.neck.y, rig.head.x, rig.head.y, '#fff099', 3);
    bone(rig.shoulderL.x, rig.shoulderL.y, rig.shoulderR.x, rig.shoulderR.y, '#7ef3ff', 3);
    bone(rig.hipL.x, rig.hipL.y, rig.hipR.x, rig.hipR.y, '#7ef3ff', 3);

    ctx.strokeStyle = 'rgba(255, 240, 160, 0.65)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(rig.head.x, rig.head.y, rig.head.rx, rig.head.ry, rig.head.angle, 0, M.TAU);
    ctx.stroke();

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
    ctx.fillRect(-130, 14, 260, 26);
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
  // 9. EXPORT & REGISTER MODULE ON `window.UNTOLD_STUDIO`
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
    solve: solve,
    drawSkeletonDebug: drawSkeletonDebug
  };

  STUDIO.RigSkeleton = RigSkeletonAPI;
  STUDIO.registerModule('rig_skeleton', RigSkeletonAPI, { version: '6.2.0', phase: 1 });
})(window);