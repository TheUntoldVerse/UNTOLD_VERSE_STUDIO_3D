/**
 * ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO (v6.0)
 * FILE #4: core/action_manager.js
 * ----------------------------------------------------------------------------
 * Acting Director, Smooth Hybrid Pose Blender & 11 Decoupled Expressions:
 *  1. Atomic Action Registry Bridge (`STUDIO.actions` + sub-variant index)
 *  2. Strict 4-View Dispatch (`hero`, `front`, `side`, `back` — ZERO auto-guess!)
 *  3. Seamless Pose Blending — INCLUDING Mixed FK <-> IK transitions with
 *     ZERO arm/leg snapping!
 *  4. 11 Decoupled Mythological Facial Expressions + Smooth Cross-Fading +
 *     Deterministic Blinking + Realistic Viseme Lip-Sync Engine
 *  5. Built-In Hand-Crafted 4-View Fallback Idle (`__default_idle`) so Lab QC
 *     runs cleanly even before Phase 2 action packs are loaded!
 * ============================================================================
 */
(function (global) {
  'use strict';

  var STUDIO = global.UNTOLD_STUDIO;
  if (!STUDIO || !STUDIO.MathKit || !STUDIO.RigSkeleton) {
    throw new Error('UNTOLD_STUDIO: core/engine_3d.js & core/rig_skeleton.js must be loaded before core/action_manager.js');
  }
  var M = STUDIO.MathKit;
  var Rig = STUDIO.RigSkeleton;

  var VALID_VIEWS = { hero: true, front: true, side: true, back: true };

  // ==========================================================================
  // 1. 11 DECOUPLED MYTHOLOGICAL FACIAL EXPRESSIONS
  // ==========================================================================
  var EXPRESSIONS = {
    calm: {
      label: 'Calm Serenity',
      browInnerY: 0.0,
      browOuterY: 0.0,
      browTilt: 0.0,
      eyeOpen: 0.96,
      upperLidDrop: 0.08,
      lowerLidLift: 0.06,
      pupilScale: 1.0,
      mouthCurve: 0.14,
      mouthOpen: 0.0,
      mouthWide: 0.98,
      lipRound: 0.0,
      teethShow: 0.0,
      cheekWarmth: 0.12,
      eyeGlow: 0.0,
      allowBlink: true
    },
    devotional: {
      label: 'Devotional Bhakti',
      browInnerY: 0.24,
      browOuterY: 0.04,
      browTilt: 0.20,
      eyeOpen: 0.72,
      upperLidDrop: 0.34,
      lowerLidLift: 0.22,
      pupilScale: 1.06,
      mouthCurve: 0.42,
      mouthOpen: 0.0,
      mouthWide: 0.96,
      lipRound: 0.0,
      teethShow: 0.0,
      cheekWarmth: 0.30,
      eyeGlow: 0.25,
      allowBlink: true
    },
    heroic: {
      label: 'Heroic Resolve',
      browInnerY: -0.28,
      browOuterY: 0.16,
      browTilt: -0.34,
      eyeOpen: 0.94,
      upperLidDrop: 0.14,
      lowerLidLift: 0.18,
      pupilScale: 0.96,
      mouthCurve: 0.04,
      mouthOpen: 0.0,
      mouthWide: 1.02,
      lipRound: 0.0,
      teethShow: 0.0,
      cheekWarmth: 0.08,
      eyeGlow: 0.20,
      allowBlink: true
    },
    fierce: {
      label: 'Fierce Tej / Rudra',
      browInnerY: -0.62,
      browOuterY: 0.34,
      browTilt: -0.72,
      eyeOpen: 0.86,
      upperLidDrop: 0.24,
      lowerLidLift: 0.34,
      pupilScale: 0.88,
      mouthCurve: -0.26,
      mouthOpen: 0.24,
      mouthWide: 1.12,
      lipRound: 0.05,
      teethShow: 0.55,
      cheekWarmth: 0.15,
      eyeGlow: 0.65,
      allowBlink: true
    },
    sorrow: {
      label: 'Sorrow & Compassion',
      browInnerY: 0.52,
      browOuterY: -0.26,
      browTilt: 0.62,
      eyeOpen: 0.78,
      upperLidDrop: 0.28,
      lowerLidLift: 0.16,
      pupilScale: 1.08,
      mouthCurve: -0.42,
      mouthOpen: 0.04,
      mouthWide: 0.90,
      lipRound: 0.10,
      teethShow: 0.0,
      cheekWarmth: 0.10,
      eyeGlow: 0.0,
      allowBlink: true
    },
    awe: {
      label: 'Divine Awe / Wonder',
      browInnerY: 0.58,
      browOuterY: 0.42,
      browTilt: 0.12,
      eyeOpen: 1.10,
      upperLidDrop: 0.0,
      lowerLidLift: 0.0,
      pupilScale: 1.12,
      mouthCurve: 0.06,
      mouthOpen: 0.28,
      mouthWide: 0.84,
      lipRound: 0.48,
      teethShow: 0.08,
      cheekWarmth: 0.22,
      eyeGlow: 0.35,
      allowBlink: true
    },
    smile: {
      label: 'Radiant Smile',
      browInnerY: 0.14,
      browOuterY: 0.18,
      browTilt: 0.04,
      eyeOpen: 0.90,
      upperLidDrop: 0.06,
      lowerLidLift: 0.40,
      pupilScale: 1.04,
      mouthCurve: 0.78,
      mouthOpen: 0.14,
      mouthWide: 1.14,
      lipRound: 0.0,
      teethShow: 0.42,
      cheekWarmth: 0.42,
      eyeGlow: 0.10,
      allowBlink: true
    },
    speaking: {
      label: 'Expressive Speaking',
      browInnerY: 0.10,
      browOuterY: 0.12,
      browTilt: 0.0,
      eyeOpen: 0.98,
      upperLidDrop: 0.06,
      lowerLidLift: 0.12,
      pupilScale: 1.0,
      mouthCurve: 0.16,
      mouthOpen: 0.12,
      mouthWide: 1.0,
      lipRound: 0.12,
      teethShow: 0.18,
      cheekWarmth: 0.18,
      eyeGlow: 0.0,
      allowBlink: true
    },
    eyes_closed: {
      label: 'Yogic Eyes Closed',
      browInnerY: 0.06,
      browOuterY: 0.02,
      browTilt: 0.04,
      eyeOpen: 0.0,
      upperLidDrop: 1.0,
      lowerLidLift: 0.18,
      pupilScale: 1.0,
      mouthCurve: 0.26,
      mouthOpen: 0.0,
      mouthWide: 0.96,
      lipRound: 0.0,
      teethShow: 0.0,
      cheekWarmth: 0.20,
      eyeGlow: 0.18,
      allowBlink: false
    },
    shocked: {
      label: 'Startled / Shocked',
      browInnerY: 0.72,
      browOuterY: 0.56,
      browTilt: 0.16,
      eyeOpen: 1.14,
      upperLidDrop: 0.0,
      lowerLidLift: 0.0,
      pupilScale: 0.80,
      mouthCurve: -0.22,
      mouthOpen: 0.56,
      mouthWide: 0.80,
      lipRound: 0.62,
      teethShow: 0.22,
      cheekWarmth: 0.06,
      eyeGlow: 0.0,
      allowBlink: true
    },
    blessing: {
      label: 'Vardaan Blessing',
      browInnerY: 0.18,
      browOuterY: 0.14,
      browTilt: 0.06,
      eyeOpen: 0.86,
      upperLidDrop: 0.18,
      lowerLidLift: 0.30,
      pupilScale: 1.06,
      mouthCurve: 0.56,
      mouthOpen: 0.04,
      mouthWide: 1.04,
      lipRound: 0.0,
      teethShow: 0.12,
      cheekWarmth: 0.26,
      eyeGlow: 0.45,
      allowBlink: true
    }
  };

  // ==========================================================================
  // 2. DETERMINISTIC LIP-SYNC SIMULATOR (LAB QC & VOICEOVER FALLBACK)
  // ==========================================================================
  // Produces natural Hindi-cadence syllable rhythm with realistic pauses purely
  // from `timeSec` — ZERO Math.random()!
  function computeTestLipSync(timeSec, seed) {
    var s = (seed | 0) || 108;
    var t = Math.max(0, timeSec || 0);

    // Sentence phrase gate (~2.2s speaking, ~0.55s breath pause)
    var phraseWave = M.valueNoise1D(t * 0.65, s + 13) + 0.35 * Math.sin(t * 1.15);
    var phraseGate = M.smoothstep(-0.22, 0.28, phraseWave);

    // Syllable cadence (~4.5 - 6.5 syllables/sec)
    var sylA = Math.sin(t * 14.5 + M.valueNoise1D(t * 1.4, s + 31) * 2.4);
    var sylB = Math.sin(t * 21.3 + 1.1);
    var rawOpen = Math.max(0, (sylA * 0.62 + sylB * 0.38 + 0.36) * 0.72);
    var open = M.clamp(rawOpen * phraseGate, 0, 0.92);

    // Vowel shape variation (wide 'aa/ee' vs rounded 'oo/oh')
    var vowelNoise = M.valueNoise1D(t * 4.2, s + 79);
    var round = M.clamp((vowelNoise * 0.5 + 0.5) * open * 0.95, 0, 0.85);
    var wide = M.clamp(1.0 + (-vowelNoise * 0.22) * open, 0.72, 1.24);
    var energy = M.clamp(open * 1.15, 0, 1);

    return {
      active: phraseGate > 0.05,
      open: open,
      wide: wide,
      round: round,
      energy: energy
    };
  }

  // ==========================================================================
  // 3. SOLVE DECOUPLED EXPRESSION + BLINK + LIP-SYNC
  // ==========================================================================
  function getExprBase(name) {
    return EXPRESSIONS[name] || EXPRESSIONS.calm;
  }

  function lerpExprSpec(a, b, alpha) {
    var t = M.clamp(alpha, 0, 1);
    return {
      id: t < 0.5 ? (a.id || 'calm') : (b.id || 'calm'),
      browInnerY: M.lerp(a.browInnerY, b.browInnerY, t),
      browOuterY: M.lerp(a.browOuterY, b.browOuterY, t),
      browTilt: M.lerp(a.browTilt, b.browTilt, t),
      eyeOpen: M.lerp(a.eyeOpen, b.eyeOpen, t),
      upperLidDrop: M.lerp(a.upperLidDrop, b.upperLidDrop, t),
      lowerLidLift: M.lerp(a.lowerLidLift, b.lowerLidLift, t),
      pupilScale: M.lerp(a.pupilScale, b.pupilScale, t),
      mouthCurve: M.lerp(a.mouthCurve, b.mouthCurve, t),
      mouthOpen: M.lerp(a.mouthOpen, b.mouthOpen, t),
      mouthWide: M.lerp(a.mouthWide, b.mouthWide, t),
      lipRound: M.lerp(a.lipRound, b.lipRound, t),
      teethShow: M.lerp(a.teethShow, b.teethShow, t),
      cheekWarmth: M.lerp(a.cheekWarmth, b.cheekWarmth, t),
      eyeGlow: M.lerp(a.eyeGlow, b.eyeGlow, t),
      allowBlink: t < 0.5 ? a.allowBlink : b.allowBlink
    };
  }

  function solveExpression(exprInput, timeSec, opts) {
    var o = opts || {};
    var t = Math.max(0, timeSec || 0);
    var seed = (o.seed | 0) || 108;

    var base;
    var exprId = 'calm';
    if (typeof exprInput === 'string') {
      exprId = EXPRESSIONS[exprInput] ? exprInput : 'calm';
      base = Object.assign({ id: exprId }, getExprBase(exprId));
    } else if (exprInput && typeof exprInput === 'object') {
      if (exprInput.from && exprInput.to) {
        var eA = Object.assign({ id: exprInput.from }, getExprBase(exprInput.from));
        var eB = Object.assign({ id: exprInput.to }, getExprBase(exprInput.to));
        base = lerpExprSpec(eA, eB, M.easeInOutCubic(M.clamp(exprInput.alpha || 0, 0, 1)));
        exprId = base.id;
      } else {
        exprId = exprInput.id && EXPRESSIONS[exprInput.id] ? exprInput.id : 'calm';
        base = Object.assign({ id: exprId }, getExprBase(exprId), exprInput);
      }
    } else {
      base = Object.assign({ id: 'calm' }, EXPRESSIONS.calm);
    }

    // Deterministic natural blinking (respecting `eyes_closed`!)
    var blinkVal = 0;
    if (base.allowBlink && o.disableBlink !== true) {
      blinkVal = M.deterministicBlink(t, seed + 511, o.blinkPeriod || 3.9, 0.14);
    }
    var finalEyeOpen = M.clamp(base.eyeOpen * (1 - blinkVal), 0, 1.18);

    // Subtle living micro-brow movement
    var microBrow = M.valueNoise1D(t * 0.45, seed + 83) * 0.04;

    // Lip-Sync Integration:
    // Priority 1: Explicit real audio lipSync payload `{ open, wide, round, energy }` from Phase 4 audio_sync.js
    // Priority 2: Simulated deterministic Lab lip-sync when `opts.testLipSync === true` or `exprId === 'speaking'`
    var lip = null;
    if (o.lipSync && typeof o.lipSync === 'object') {
      lip = o.lipSync;
    } else if (typeof o.lipSync === 'number' && o.lipSync > 0.001) {
      var lv = M.clamp(o.lipSync, 0, 1);
      lip = { active: true, open: lv, wide: 1.0, round: lv * 0.35, energy: lv };
    } else if (o.testLipSync || exprId === 'speaking') {
      lip = computeTestLipSync(t, seed + 223);
    }

    var mouthOpen = base.mouthOpen;
    var mouthWide = base.mouthWide;
    var lipRound = base.lipRound;
    var teethShow = base.teethShow;
    var browSpeakBoost = 0;
    var isSpeaking = false;

    if (lip && (lip.open > 0.015 || lip.active)) {
      isSpeaking = lip.open > 0.02;
      mouthOpen = M.clamp(Math.max(base.mouthOpen * 0.45, lip.open), 0, 1.0);
      mouthWide = M.lerp(base.mouthWide, lip.wide !== undefined ? lip.wide : 1.0, 0.78);
      lipRound = M.lerp(base.lipRound, lip.round !== undefined ? lip.round : 0.25, 0.78);
      teethShow = M.clamp(Math.max(base.teethShow, mouthOpen * 0.55 * (1 - lipRound * 0.6)), 0, 0.85);
      browSpeakBoost = (lip.energy || mouthOpen) * 0.14;
    }

    return {
      id: exprId,
      browInnerY: M.clamp(base.browInnerY + microBrow + browSpeakBoost, -1, 1),
      browOuterY: M.clamp(base.browOuterY + microBrow * 0.6 + browSpeakBoost * 0.7, -1, 1),
      browTilt: M.clamp(base.browTilt, -1, 1),
      eyeOpen: finalEyeOpen,
      upperLidDrop: M.clamp(base.upperLidDrop + blinkVal * 0.9, 0, 1),
      lowerLidLift: M.clamp(base.lowerLidLift, 0, 0.75),
      pupilScale: M.clamp(base.pupilScale, 0.72, 1.22),
      gazeX: M.clamp(o.gazeX !== undefined ? o.gazeX : 0, -1, 1),
      gazeY: M.clamp(o.gazeY !== undefined ? o.gazeY : 0, -1, 1),
      mouthCurve: M.clamp(base.mouthCurve, -1, 1),
      mouthOpen: mouthOpen,
      mouthWide: mouthWide,
      lipRound: lipRound,
      teethShow: teethShow,
      cheekWarmth: M.clamp(base.cheekWarmth, 0, 1),
      eyeGlow: M.clamp(base.eyeGlow, 0, 1),
      blink: blinkVal,
      speaking: isSpeaking
    };
  }

  // ==========================================================================
  // 4. BUILT-IN 4-VIEW HAND-CRAFTED FALLBACK IDLE (`__default_idle`)
  // ==========================================================================
  // Ensures Phase 1 Studio Lab stands tall & noble in ALL 4 views even before
  // Phase 2's 10 dedicated `actions/act_*.js` files are loaded!
  var DEFAULT_IDLE_ACTION = {
    id: '__default_idle',
    label: 'Neutral Noble Standing (Core Fallback)',
    category: 'core',
    views: {
      hero: function (t) {
        var br = Math.sin(t * 1.85) * 0.5 + 0.5;
        var sway = Math.sin(t * 0.95) * 0.014;
        return {
          view: 'hero',
          rootX: Math.sin(t * 0.95) * 2.0,
          rootY: 3.5 + (1 - br) * 1.2,
          airLiftY: 0,
          pelvisAngle: sway * 0.5,
          spineAngle: sway,
          chestAngle: -0.015 + br * 0.018,
          headAngle: Math.sin(t * 0.7) * 0.022,
          breath: br,
          armLFront: false,
          armRFront: true,
          tailMode: 'heroic_up',
          // Relaxed natural arms cleanly OUTSIDE chest/hip silhouette (0% chicken wing!)
          armL: {
            mode: 'fk',
            upperAngle: 0.22 + br * 0.025,
            lowerAngle: 0.34 + br * 0.03,
            handGesture: 'relaxed'
          },
          armR: {
            mode: 'fk',
            upperAngle: -0.18 - br * 0.02,
            lowerAngle: -0.04 + br * 0.02,
            handGesture: 'relaxed'
          },
          // Tall noble 99% straight standing legs
          legL: {
            mode: 'fk',
            upperAngle: 0.11,
            lowerAngle: 0.06,
            grounded: true
          },
          legR: {
            mode: 'fk',
            upperAngle: -0.09,
            lowerAngle: -0.11,
            grounded: true
          }
        };
      },

      front: function (t) {
        var br = Math.sin(t * 1.85) * 0.5 + 0.5;
        var sway = Math.sin(t * 0.9) * 0.010;
        return {
          view: 'front',
          rootX: Math.sin(t * 0.9) * 1.5,
          rootY: 3.5 + (1 - br) * 1.2,
          airLiftY: 0,
          pelvisAngle: sway * 0.4,
          spineAngle: sway,
          chestAngle: 0,
          headAngle: Math.sin(t * 0.65) * 0.018,
          breath: br,
          armLFront: false,
          armRFront: false,
          tailMode: 'heroic_up',
          // Viewer's right (+X = armL) & Viewer's left (-X = armR) cleanly outside hips
          armL: {
            mode: 'fk',
            upperAngle: 0.17 + br * 0.02,
            lowerAngle: 0.09 + br * 0.015,
            handGesture: 'relaxed'
          },
          armR: {
            mode: 'fk',
            upperAngle: -0.17 - br * 0.02,
            lowerAngle: -0.09 - br * 0.015,
            handGesture: 'relaxed'
          },
          legL: {
            mode: 'fk',
            upperAngle: 0.06,
            lowerAngle: 0.03,
            grounded: true
          },
          legR: {
            mode: 'fk',
            upperAngle: -0.06,
            lowerAngle: -0.03,
            grounded: true
          }
        };
      },

      side: function (t) {
        var br = Math.sin(t * 1.85) * 0.5 + 0.5;
        return {
          view: 'side',
          rootX: 0,
          rootY: 3.5 + (1 - br) * 1.2,
          airLiftY: 0,
          pelvisAngle: 0,
          spineAngle: 0.01,
          chestAngle: -0.01 + br * 0.02,
          headAngle: Math.sin(t * 0.75) * 0.02,
          breath: br,
          armLFront: false,
          armRFront: true,
          tailMode: 'heroic_up',
          armL: {
            mode: 'fk',
            upperAngle: 0.10 + br * 0.02,
            lowerAngle: 0.24 + br * 0.02,
            handGesture: 'relaxed'
          },
          armR: {
            mode: 'fk',
            upperAngle: -0.06 - br * 0.015,
            lowerAngle: 0.08 + br * 0.02,
            handGesture: 'relaxed'
          },
          legL: {
            mode: 'fk',
            upperAngle: 0.09,
            lowerAngle: 0.05,
            grounded: true
          },
          legR: {
            mode: 'fk',
            upperAngle: -0.07,
            lowerAngle: -0.09,
            grounded: true
          }
        };
      },

      back: function (t) {
        var br = Math.sin(t * 1.85) * 0.5 + 0.5;
        var sway = Math.sin(t * 0.9) * 0.010;
        return {
          view: 'back',
          rootX: Math.sin(t * 0.9) * 1.5,
          rootY: 3.5 + (1 - br) * 1.2,
          airLiftY: 0,
          pelvisAngle: sway * 0.4,
          spineAngle: sway,
          chestAngle: 0,
          headAngle: Math.sin(t * 0.65) * 0.015,
          breath: br,
          armLFront: false,
          armRFront: false,
          hairOverBack: true,
          tailOverBack: true,
          tailMode: 'heroic_up',
          // In back view: armL is viewer's LEFT (-X), armR is viewer's RIGHT (+X)
          armL: {
            mode: 'fk',
            upperAngle: -0.17 - br * 0.02,
            lowerAngle: -0.09 - br * 0.015,
            handGesture: 'relaxed'
          },
          armR: {
            mode: 'fk',
            upperAngle: 0.17 + br * 0.02,
            lowerAngle: 0.09 + br * 0.015,
            handGesture: 'relaxed'
          },
          legL: {
            mode: 'fk',
            upperAngle: -0.06,
            lowerAngle: -0.03,
            grounded: true
          },
          legR: {
            mode: 'fk',
            upperAngle: 0.06,
            lowerAngle: 0.03,
            grounded: true
          }
        };
      }
    }
  };

  // ==========================================================================
  // 5. ACTION LOOKUP & STRICT 4-VIEW DISPATCH
  // ==========================================================================
  var _missingWarned = Object.create(null);

  function resolveActionDef(actionId) {
    if (!actionId || actionId === '__default_idle') {
      return { def: DEFAULT_IDLE_ACTION, variant: null };
    }

    // Support 'actionId:variantName' shorthand
    var baseId = actionId;
    var variant = null;
    var colonIdx = String(actionId).indexOf(':');
    if (colonIdx !== -1) {
      baseId = actionId.slice(0, colonIdx);
      variant = actionId.slice(colonIdx + 1);
    }

    if (STUDIO.actions[baseId]) {
      return { def: STUDIO.actions[baseId], variant: variant };
    }

    // Search variants/aliases across all registered actions
    var keys = Object.keys(STUDIO.actions);
    for (var i = 0; i < keys.length; i++) {
      var candidate = STUDIO.actions[keys[i]];
      if (candidate.variants && candidate.variants[actionId]) {
        return { def: candidate, variant: actionId };
      }
      if (Array.isArray(candidate.aliases) && candidate.aliases.indexOf(actionId) !== -1) {
        return { def: candidate, variant: variant };
      }
    }

    if (!_missingWarned[actionId]) {
      _missingWarned[actionId] = true;
      STUDIO.log('ACTION', 'Action "' + actionId + '" not loaded yet — using __default_idle fallback.', 'warn');
    }
    return { def: DEFAULT_IDLE_ACTION, variant: null };
  }

  function evaluatePose(actionId, timeSec, view, opts) {
    var o = opts || {};
    var v = VALID_VIEWS[view] ? view : 'hero';
    var resolved = resolveActionDef(actionId);
    var def = resolved.def;
    var variant = o.variant || resolved.variant || def.defaultVariant || null;

    var profile = Rig.resolveProfile(o.profile || 'hero_male_muscular', o.profileOverrides);
    var speed = o.speed !== undefined ? o.speed : 1.0;
    var effT = Math.max(0, (timeSec || 0) * speed + (o.phaseOffset || 0));

    var evalCtx = {
      view: v,
      variant: variant,
      profile: profile,
      params: o.params || {},
      intensity: o.intensity !== undefined ? o.intensity : 1.0,
      M: M,
      Rig: Rig
    };

    var rawPose = null;
    try {
      // Priority 1: Variant-specific 4-view map
      if (variant && def.variants && def.variants[variant]) {
        var vDef = def.variants[variant];
        if (vDef.views && typeof vDef.views[v] === 'function') {
          rawPose = vDef.views[v](effT, evalCtx);
        } else if (typeof vDef === 'function') {
          rawPose = vDef(effT, v, evalCtx);
        } else if (typeof vDef.evaluate === 'function') {
          rawPose = vDef.evaluate(effT, v, evalCtx);
        }
      }
      // Priority 2: Action's explicit 4-view map (`views.hero`, `views.front`, `views.side`, `views.back`)
      if (!rawPose && def.views && typeof def.views[v] === 'function') {
        rawPose = def.views[v](effT, evalCtx);
      }
      // Priority 3: Action's `evaluate(t, view, ctx)`
      if (!rawPose && typeof def.evaluate === 'function') {
        rawPose = def.evaluate(effT, v, evalCtx);
      }
    } catch (err) {
      STUDIO.log('ACTION', 'Error evaluating "' + actionId + '" [' + v + ']: ' + err.message, 'error');
    }

    var base = Rig.createDefaultPose(v);
    if (!rawPose || typeof rawPose !== 'object') return base;

    var merged = Object.assign({}, base, rawPose, { view: v });
    merged.armL = Object.assign({}, base.armL, rawPose.armL || {});
    merged.armR = Object.assign({}, base.armR, rawPose.armR || {});
    merged.legL = Object.assign({}, base.legL, rawPose.legL || {});
    merged.legR = Object.assign({}, base.legR, rawPose.legR || {});
    return merged;
  }

  // ==========================================================================
  // 6. SEAMLESS HYBRID POSE BLENDER (FK <-> FK, IK <-> IK, & MIXED FK <-> IK!)
  // ==========================================================================
  function blendLimb(limbSpecA, limbSpecB, solvedA, solvedB, t) {
    var modeA = limbSpecA.mode === 'ik' || limbSpecA.targetX !== undefined || limbSpecA.targetAnchor ? 'ik' : 'fk';
    var modeB = limbSpecB.mode === 'ik' || limbSpecB.targetX !== undefined || limbSpecB.targetAnchor ? 'ik' : 'fk';

    // Shared metadata
    var pickB = t >= 0.45;
    var out = {
      handGesture: pickB ? limbSpecB.handGesture : limbSpecA.handGesture,
      handAngleOffset: M.lerp(limbSpecA.handAngleOffset || 0, limbSpecB.handAngleOffset || 0, t),
      handScale: M.lerp(limbSpecA.handScale !== undefined ? limbSpecA.handScale : 1, limbSpecB.handScale !== undefined ? limbSpecB.handScale : 1, t),
      footAngle: M.lerp(limbSpecA.footAngle || 0, limbSpecB.footAngle || 0, t),
      footScale: M.lerp(limbSpecA.footScale !== undefined ? limbSpecA.footScale : 1, limbSpecB.footScale !== undefined ? limbSpecB.footScale : 1, t),
      heelLift: M.lerp(limbSpecA.heelLift || 0, limbSpecB.heelLift || 0, t),
      grounded: pickB ? !!limbSpecB.grounded : !!limbSpecA.grounded
    };

    // Case 1: Both FK -> pure angle & foreshortening lerp
    if (modeA === 'fk' && modeB === 'fk') {
      out.mode = 'fk';
      out.upperAngle = M.lerpAngle(limbSpecA.upperAngle || 0, limbSpecB.upperAngle || 0, t);
      out.lowerAngle = M.lerpAngle(limbSpecA.lowerAngle || 0, limbSpecB.lowerAngle || 0, t);
      out.upperScale = M.lerp(
        limbSpecA.upperScale !== undefined ? limbSpecA.upperScale : (limbSpecA.thighScale || 1),
        limbSpecB.upperScale !== undefined ? limbSpecB.upperScale : (limbSpecB.thighScale || 1),
        t
      );
      out.lowerScale = M.lerp(
        limbSpecA.lowerScale !== undefined ? limbSpecA.lowerScale : (limbSpecA.shinScale || 1),
        limbSpecB.lowerScale !== undefined ? limbSpecB.lowerScale : (limbSpecB.shinScale || 1),
        t
      );
      return out;
    }

    // Case 2: Both direct-coordinate IK with matching bend polarity -> smooth target lerp
    if (
      modeA === 'ik' && modeB === 'ik' &&
      !limbSpecA.targetAnchor && !limbSpecB.targetAnchor &&
      limbSpecA.targetX !== undefined && limbSpecB.targetX !== undefined &&
      (limbSpecA.bendDir || 1) === (limbSpecB.bendDir || 1)
    ) {
      out.mode = 'ik';
      out.targetX = M.lerp(limbSpecA.targetX, limbSpecB.targetX, t);
      out.targetY = M.lerp(limbSpecA.targetY, limbSpecB.targetY, t);
      out.bendDir = limbSpecB.bendDir !== undefined ? limbSpecB.bendDir : 1;
      out.upperScale = M.lerp(
        limbSpecA.upperScale !== undefined ? limbSpecA.upperScale : (limbSpecA.thighScale || 1),
        limbSpecB.upperScale !== undefined ? limbSpecB.upperScale : (limbSpecB.thighScale || 1),
        t
      );
      out.lowerScale = M.lerp(
        limbSpecA.lowerScale !== undefined ? limbSpecA.lowerScale : (limbSpecA.shinScale || 1),
        limbSpecB.lowerScale !== undefined ? limbSpecB.lowerScale : (limbSpecB.shinScale || 1),
        t
      );
      return out;
    }

    // Case 3: Mixed FK <-> IK (or Anchor-IK) -> Convert via Solved Angles! ZERO SNAP!
    out.mode = 'fk';
    out.upperAngle = M.lerpAngle(solvedA.upperAngle, solvedB.upperAngle, t);
    out.lowerAngle = M.lerpAngle(solvedA.lowerAngle, solvedB.lowerAngle, t);
    out.upperScale = M.lerp(solvedA.upperScale, solvedB.upperScale, t);
    out.lowerScale = M.lerp(solvedA.lowerScale, solvedB.lowerScale, t);
    return out;
  }

  function blendPoses(poseA, poseB, alpha, profileOrName, env) {
    var t = M.easeInOutCubic(M.clamp(alpha, 0, 1));
    if (t <= 0.001) return poseA;
    if (t >= 0.999) return poseB;

    // Solve both endpoints cleanly so mixed FK<->IK transitions never snap!
    var rigA = Rig.solve(profileOrName || 'hero_male_muscular', poseA, env || {});
    var rigB = Rig.solve(profileOrName || 'hero_male_muscular', poseB, env || {});

    var pickB = t >= 0.45;
    return {
      view: poseB.view || poseA.view || 'hero',
      rootX: M.lerp(poseA.rootX || 0, poseB.rootX || 0, t),
      rootY: M.lerp(poseA.rootY || 0, poseB.rootY || 0, t),
      airLiftY: M.lerp(poseA.airLiftY || 0, poseB.airLiftY || 0, t),
      pelvisAngle: M.lerpAngle(poseA.pelvisAngle || 0, poseB.pelvisAngle || 0, t),
      spineAngle: M.lerpAngle(poseA.spineAngle || 0, poseB.spineAngle || 0, t),
      chestAngle: M.lerpAngle(poseA.chestAngle || 0, poseB.chestAngle || 0, t),
      neckAngle: M.lerpAngle(poseA.neckAngle || 0, poseB.neckAngle || 0, t),
      headAngle: M.lerpAngle(poseA.headAngle || 0, poseB.headAngle || 0, t),
      headOffsetX: M.lerp(poseA.headOffsetX || 0, poseB.headOffsetX || 0, t),
      headOffsetY: M.lerp(poseA.headOffsetY || 0, poseB.headOffsetY || 0, t),
      breath: M.lerp(poseA.breath || 0, poseB.breath || 0, t),

      armLFront: pickB ? poseB.armLFront : poseA.armLFront,
      armRFront: pickB ? poseB.armRFront : poseA.armRFront,
      legLFront: pickB ? poseB.legLFront : poseA.legLFront,
      legRFront: pickB ? poseB.legRFront : poseA.legRFront,
      hairOverBack: pickB ? poseB.hairOverBack : poseA.hairOverBack,
      tailOverBack: pickB ? poseB.tailOverBack : poseA.tailOverBack,
      padmasanaView: pickB ? poseB.padmasanaView : poseA.padmasanaView,
      tailMode: pickB ? poseB.tailMode : poseA.tailMode,
      propMode: pickB ? poseB.propMode : poseA.propMode,

      armL: blendLimb(poseA.armL, poseB.armL, rigA.armL, rigB.armL, t),
      armR: blendLimb(poseA.armR, poseB.armR, rigA.armR, rigB.armR, t),
      legL: blendLimb(poseA.legL, poseB.legL, rigA.legL, rigB.legL, t),
      legR: blendLimb(poseA.legR, poseB.legR, rigA.legR, rigB.legR, t)
    };
  }

  // ==========================================================================
  // 7. HIGH-LEVEL SOLVE CALL (ACTION + OPTIONAL BLEND -> SOLVED RIG!)
  // ==========================================================================
  function solveActionRig(spec, timeSec, env) {
    var s = spec || {};
    var view = VALID_VIEWS[s.view] ? s.view : 'hero';
    var profile = s.profile || 'hero_male_muscular';
    var evalOpts = {
      profile: profile,
      profileOverrides: env && env.profileOverrides,
      variant: s.variant || null,
      params: s.params || {},
      speed: s.speed !== undefined ? s.speed : 1.0,
      phaseOffset: s.phaseOffset || 0,
      intensity: s.intensity !== undefined ? s.intensity : 1.0
    };

    var finalPose;
    if (s.blendFrom && s.blendAlpha !== undefined && s.blendAlpha < 0.999) {
      var poseA = evaluatePose(s.blendFrom, timeSec, view, Object.assign({}, evalOpts, {
        variant: s.blendFromVariant || null
      }));
      var poseB = evaluatePose(s.action || '__default_idle', timeSec, view, evalOpts);
      finalPose = blendPoses(poseA, poseB, s.blendAlpha, profile, env);
    } else {
      finalPose = evaluatePose(s.action || '__default_idle', timeSec, view, evalOpts);
    }

    // Optional per-instance pose tweaks (e.g. director nudging headAngle or airLiftY)
    if (s.poseOverrides && typeof s.poseOverrides === 'object') {
      Object.assign(finalPose, s.poseOverrides);
    }

    var rig = Rig.solve(profile, finalPose, env);
    rig.actionId = s.action || '__default_idle';
    rig.actionVariant = s.variant || null;
    return rig;
  }

  // ==========================================================================
  // 8. CATALOG LISTING HELPERS (FOR STUDIO LAB & EPISODE INSPECTOR UI)
  // ==========================================================================
  function listAllActions() {
    var items = [];
    var keys = Object.keys(STUDIO.actions);
    if (keys.length === 0) {
      items.push({
        id: '__default_idle',
        actionId: '__default_idle',
        variant: null,
        label: DEFAULT_IDLE_ACTION.label,
        category: 'core'
      });
      return items;
    }

    for (var i = 0; i < keys.length; i++) {
      var id = keys[i];
      var def = STUDIO.actions[id];
      if (def.variants && Object.keys(def.variants).length > 0) {
        var vKeys = Object.keys(def.variants);
        for (var j = 0; j < vKeys.length; j++) {
          var vk = vKeys[j];
          var vDef = def.variants[vk];
          items.push({
            id: id + ':' + vk,
            actionId: id,
            variant: vk,
            label: (def.label || id) + ' — ' + (vDef.label || vk),
            category: def.category || 'action'
          });
        }
      } else {
        items.push({
          id: id,
          actionId: id,
          variant: null,
          label: def.label || id,
          category: def.category || 'action'
        });
      }
    }
    return items;
  }

  function listAllExpressions() {
    return Object.keys(EXPRESSIONS).map(function (id) {
      return { id: id, label: EXPRESSIONS[id].label };
    });
  }

  // ==========================================================================
  // 9. EXPORT & REGISTER MODULE ON `window.UNTOLD_STUDIO`
  // ==========================================================================
  var ActionManagerAPI = {
    EXPRESSIONS: EXPRESSIONS,
    DEFAULT_IDLE_ACTION: DEFAULT_IDLE_ACTION,
    register: function (id, def) {
      return STUDIO.registerAction(id, def);
    },
    evaluatePose: evaluatePose,
    blendPoses: blendPoses,
    solveActionRig: solveActionRig,
    solveExpression: solveExpression,
    computeTestLipSync: computeTestLipSync,
    listAllActions: listAllActions,
    listAllExpressions: listAllExpressions
  };

  STUDIO.ActionManager = ActionManagerAPI;
  STUDIO.EXPRESSIONS = EXPRESSIONS;
  STUDIO.registerModule('action_manager', ActionManagerAPI, { version: '6.0.0', phase: 1 });
})(window);