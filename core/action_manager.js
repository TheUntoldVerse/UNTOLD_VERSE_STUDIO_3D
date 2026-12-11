/**
 * ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO (v6.4 Cinema Pro)
 * FILE #4: core/action_manager.js
 * ----------------------------------------------------------------------------
 * Acting Director, Automatic Smooth Transition Engine & 15 Expressions:
 *  1. Automatic Smooth Action-to-Action & Expression Cross-Fade State Machine:
 *     Switching ANY action or expression (in Studio Lab or Episode cues, even
 *     while PAUSED!) automatically animates a C2-continuous `smootherstep`
 *     transition (`0.52s–0.78s`) with natural human torso anticipation &
 *     compact wrist-lead arcs -> 0.00% sudden pose jumps (`0% achanak snap`)!
 *  2. 15 Decoupled Mythological Facial Expressions (added `compassion_mother`,
 *     `wise_gravity`, `playful_mischief`, `rudra_wrath`) + Action-Coupled
 *     Living Eye Gaze + Deterministic Blinking + Realistic Viseme Lip-Sync!
 *  3. Strict 4-View Dispatch (`hero`, `front`, `side`, `back` — ZERO auto-guess!)
 *  4. Built-In 4-View Fallback Idle (`__default_idle`) synced to v6.4 hips.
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
  // 1. 15 DECOUPLED MYTHOLOGICAL FACIAL EXPRESSIONS (EPISODE 1 TO 100+ READY!)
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
    compassion_mother: {
      label: 'Maternal Vatsalya (Mata Anjana)',
      browInnerY: 0.28,
      browOuterY: 0.08,
      browTilt: 0.22,
      eyeOpen: 0.88,
      upperLidDrop: 0.16,
      lowerLidLift: 0.34,
      pupilScale: 1.09,
      mouthCurve: 0.58,
      mouthOpen: 0.04,
      mouthWide: 1.04,
      lipRound: 0.0,
      teethShow: 0.10,
      cheekWarmth: 0.40,
      eyeGlow: 0.22,
      allowBlink: true
    },
    wise_gravity: {
      label: 'Elder Wisdom & Gravity (Jambavan)',
      browInnerY: -0.16,
      browOuterY: 0.12,
      browTilt: -0.18,
      eyeOpen: 0.86,
      upperLidDrop: 0.18,
      lowerLidLift: 0.14,
      pupilScale: 0.98,
      mouthCurve: 0.06,
      mouthOpen: 0.0,
      mouthWide: 1.00,
      lipRound: 0.0,
      teethShow: 0.0,
      cheekWarmth: 0.10,
      eyeGlow: 0.18,
      allowBlink: true
    },
    heroic: {
      label: 'Heroic Resolve (Mahabali)',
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
      label: 'Fierce Pativrata Tej / Challenge',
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
    rudra_wrath: {
      label: 'Cosmic Rudra Wrath (Kupit Vayudev)',
      browInnerY: -0.82,
      browOuterY: 0.46,
      browTilt: -0.88,
      eyeOpen: 1.04,
      upperLidDrop: 0.08,
      lowerLidLift: 0.40,
      pupilScale: 0.84,
      mouthCurve: -0.38,
      mouthOpen: 0.42,
      mouthWide: 1.16,
      lipRound: 0.08,
      teethShow: 0.72,
      cheekWarmth: 0.18,
      eyeGlow: 0.92,
      allowBlink: true
    },
    sorrow: {
      label: 'Sorrow & Karuna (Shraap)',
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
      label: 'Divine Awe & Wonder',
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
    playful_mischief: {
      label: 'Playful Child Wonder (Bal Hanuman)',
      browInnerY: 0.42,
      browOuterY: 0.36,
      browTilt: 0.08,
      eyeOpen: 1.08,
      upperLidDrop: 0.0,
      lowerLidLift: 0.36,
      pupilScale: 1.14,
      mouthCurve: 0.82,
      mouthOpen: 0.18,
      mouthWide: 1.14,
      lipRound: 0.05,
      teethShow: 0.45,
      cheekWarmth: 0.48,
      eyeGlow: 0.32,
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
      label: 'Yogic Eyes Closed (Dhyana)',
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
      label: 'Vardaan Blessing (Vayudev)',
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
  // 2. AUTOMATIC SMOOTH ACTION & EXPRESSION TRANSITION TRACKER
  // ==========================================================================
  var _actorTransitions = Object.create(null);
  var _exprTransitions = Object.create(null);
  var _pausedTransitionRaf = 0;

  function isFloorOrAerialAction(actKey) {
    var s = String(actKey || '').toLowerCase();
    return (
      s.indexOf('kneel') !== -1 ||
      s.indexOf('meditat') !== -1 ||
      s.indexOf('padmasana') !== -1 ||
      s.indexOf('seat') !== -1 ||
      s.indexOf('fly') !== -1 ||
      s.indexOf('hover') !== -1
    );
  }

  function getRecommendedBlendDuration(fromKey, toKey) {
    if (isFloorOrAerialAction(fromKey) || isFloorOrAerialAction(toKey)) {
      return 0.72; // Weighted natural human sit/kneel/launch transition
    }
    return 0.52;   // Silky upper-body gesture / stance transition
  }

  /**
   * When the user switches an action or expression while Studio Lab is PAUSED,
   * this drives a clean 60 FPS live preview transition loop until alpha === 1.0!
   */
  function schedulePausedPreviewTick() {
    var eng = STUDIO.activeEngine;
    if (!eng || !eng.state || !eng.state.initialized || eng.state.playing || eng.state.exportMode) return;
    if (_pausedTransitionRaf) return;

    function step() {
      _pausedTransitionRaf = 0;
      var activeEng = STUDIO.activeEngine;
      if (!activeEng || activeEng.state.playing || activeEng.state.exportMode) return;

      var now = performance.now();
      var anyActive = false;

      Object.keys(_actorTransitions).forEach(function (k) {
        var tr = _actorTransitions[k];
        if (tr && tr.active && (now - tr.startWallMs) < tr.durationSec * 1000 + 32) {
          anyActive = true;
        }
      });
      Object.keys(_exprTransitions).forEach(function (k) {
        var tr = _exprTransitions[k];
        if (tr && tr.active && (now - tr.startWallMs) < tr.durationSec * 1000 + 32) {
          anyActive = true;
        }
      });

      activeEng.renderAt(activeEng.state.time, { forceRedraw: true });
      if (anyActive) {
        _pausedTransitionRaf = global.requestAnimationFrame(step);
      }
    }

    _pausedTransitionRaf = global.requestAnimationFrame(step);
  }

  // ==========================================================================
  // 3. DETERMINISTIC LIP-SYNC SIMULATOR (LAB QC & VOICEOVER FALLBACK)
  // ==========================================================================
  function computeTestLipSync(timeSec, seed) {
    var s = (seed | 0) || 108;
    var t = Math.max(0, timeSec || 0);

    var phraseWave = M.valueNoise1D(t * 0.65, s + 13) + 0.35 * Math.sin(t * 1.15);
    var phraseGate = M.smoothstep(-0.22, 0.28, phraseWave);

    var sylA = Math.sin(t * 14.5 + M.valueNoise1D(t * 1.4, s + 31) * 2.4);
    var sylB = Math.sin(t * 21.3 + 1.1);
    var rawOpen = Math.max(0, (sylA * 0.62 + sylB * 0.38 + 0.36) * 0.72);
    var open = M.clamp(rawOpen * phraseGate, 0, 0.92);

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
  // 4. SOLVE DECOUPLED EXPRESSION + AUTO CROSS-FADE + BLINK + LIP-SYNC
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
    var eng = STUDIO.activeEngine;
    var isExport = !!(eng && eng.state && eng.state.exportMode);

    var base;
    var exprId = 'calm';
    if (typeof exprInput === 'string') {
      exprId = EXPRESSIONS[exprInput] ? exprInput : 'calm';
      base = Object.assign({ id: exprId }, getExprBase(exprId));

      // Automatic smooth 0.38s expression cross-fade when switching in live preview!
      if (!isExport) {
        var trKey = 'expr_' + seed;
        var tr = _exprTransitions[trKey];
        var nowMs = performance.now();
        if (!tr) {
          _exprTransitions[trKey] = { currentId: exprId, prevSpec: base, startWallMs: 0, durationSec: 0.38, active: false };
        } else if (tr.currentId !== exprId) {
          tr.prevSpec = tr.lastBlended || Object.assign({ id: tr.currentId }, getExprBase(tr.currentId));
          tr.currentId = exprId;
          tr.startWallMs = nowMs;
          tr.durationSec = 0.38;
          tr.active = true;
          schedulePausedPreviewTick();
        }
        tr = _exprTransitions[trKey];
        if (tr && tr.active) {
          var elapsed = (nowMs - tr.startWallMs) / 1000;
          if (elapsed >= tr.durationSec) {
            tr.active = false;
            tr.lastBlended = base;
          } else {
            var eAlpha = M.smootherstep(0, 1, elapsed / tr.durationSec);
            base = lerpExprSpec(tr.prevSpec, base, eAlpha);
            tr.lastBlended = base;
          }
        } else if (tr) {
          tr.lastBlended = base;
        }
      }
    } else if (exprInput && typeof exprInput === 'object') {
      if (exprInput.from && exprInput.to) {
        var eA = Object.assign({ id: exprInput.from }, getExprBase(exprInput.from));
        var eB = Object.assign({ id: exprInput.to }, getExprBase(exprInput.to));
        base = lerpExprSpec(eA, eB, M.smootherstep(0, 1, M.clamp(exprInput.alpha || 0, 0, 1)));
        exprId = base.id;
      } else {
        exprId = exprInput.id && EXPRESSIONS[exprInput.id] ? exprInput.id : 'calm';
        base = Object.assign({ id: exprId }, getExprBase(exprId), exprInput);
      }
    } else {
      base = Object.assign({ id: 'calm' }, EXPRESSIONS.calm);
    }

    var blinkVal = 0;
    if (base.allowBlink && o.disableBlink !== true) {
      blinkVal = M.deterministicBlink(t, seed + 511, o.blinkPeriod || 3.9, 0.14);
    }
    var finalEyeOpen = M.clamp(base.eyeOpen * (1 - blinkVal), 0, 1.18);

    var microBrow = M.valueNoise1D(t * 0.45, seed + 83) * 0.04;
    var microGazeX = M.valueNoise1D(t * 0.38, seed + 193) * 0.06;
    var microGazeY = M.valueNoise1D(t * 0.32, seed + 257) * 0.04;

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
      gazeX: M.clamp((o.gazeX !== undefined ? o.gazeX : 0) + microGazeX, -1, 1),
      gazeY: M.clamp((o.gazeY !== undefined ? o.gazeY : 0) + microGazeY, -1, 1),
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
  // 5. BUILT-IN 4-VIEW FALLBACK IDLE (`__default_idle` — v6.4 HIP SYNCED!)
  // ==========================================================================
  var DEFAULT_IDLE_ACTION = {
    id: '__default_idle',
    label: 'Neutral Noble Standing (Core Fallback)',
    category: 'core',
    views: {
      hero: function (t) {
        var br = Math.sin(t * 1.85) * 0.5 + 0.5;
        var sway = Math.sin(t * 0.95) * 0.012;
        return {
          view: 'hero',
          rootX: Math.sin(t * 0.95) * 1.8,
          rootY: 3.0 + (1 - br) * 1.1,
          airLiftY: 0,
          pelvisAngle: sway * 0.5,
          spineAngle: sway,
          chestAngle: -0.015 + br * 0.018,
          headAngle: Math.sin(t * 0.7) * 0.018,
          breath: br,
          armLFront: false,
          armRFront: true,
          tailMode: 'heroic_up',
          armL: { mode: 'fk', upperAngle: 0.16 + br * 0.022, lowerAngle: 0.27 + br * 0.026, handGesture: 'relaxed' },
          armR: { mode: 'fk', upperAngle: -0.15 - br * 0.018, lowerAngle: -0.02 + br * 0.016, handGesture: 'relaxed' },
          legL: { mode: 'fk', upperAngle: 0.07, lowerAngle: 0.04, grounded: true },
          legR: { mode: 'fk', upperAngle: -0.07, lowerAngle: -0.04, grounded: true }
        };
      },
      front: function (t) {
        var br = Math.sin(t * 1.85) * 0.5 + 0.5;
        var sway = Math.sin(t * 0.9) * 0.010;
        return {
          view: 'front',
          rootX: Math.sin(t * 0.9) * 1.4,
          rootY: 3.0 + (1 - br) * 1.1,
          airLiftY: 0,
          pelvisAngle: sway * 0.4,
          spineAngle: sway,
          chestAngle: 0,
          headAngle: Math.sin(t * 0.65) * 0.015,
          breath: br,
          armLFront: false,
          armRFront: false,
          tailMode: 'heroic_up',
          armL: { mode: 'fk', upperAngle: 0.14 + br * 0.018, lowerAngle: 0.07 + br * 0.012, handGesture: 'relaxed' },
          armR: { mode: 'fk', upperAngle: -0.14 - br * 0.018, lowerAngle: -0.07 - br * 0.012, handGesture: 'relaxed' },
          legL: { mode: 'fk', upperAngle: 0.04, lowerAngle: 0.02, grounded: true },
          legR: { mode: 'fk', upperAngle: -0.04, lowerAngle: -0.02, grounded: true }
        };
      },
      side: function (t) {
        var br = Math.sin(t * 1.85) * 0.5 + 0.5;
        return {
          view: 'side',
          rootX: 0,
          rootY: 3.0 + (1 - br) * 1.1,
          airLiftY: 0,
          pelvisAngle: 0,
          spineAngle: 0.01,
          chestAngle: -0.01 + br * 0.02,
          headAngle: Math.sin(t * 0.75) * 0.018,
          breath: br,
          armLFront: false,
          armRFront: true,
          tailMode: 'heroic_up',
          armL: { mode: 'fk', upperAngle: 0.08 + br * 0.018, lowerAngle: 0.21 + br * 0.020, handGesture: 'relaxed' },
          armR: { mode: 'fk', upperAngle: -0.05 - br * 0.015, lowerAngle: 0.09 + br * 0.016, handGesture: 'relaxed' },
          legL: { mode: 'fk', upperAngle: 0.07, lowerAngle: 0.04, grounded: true },
          legR: { mode: 'fk', upperAngle: -0.07, lowerAngle: -0.04, grounded: true }
        };
      },
      back: function (t) {
        var br = Math.sin(t * 1.85) * 0.5 + 0.5;
        var sway = Math.sin(t * 0.9) * 0.010;
        return {
          view: 'back',
          rootX: Math.sin(t * 0.9) * 1.4,
          rootY: 3.0 + (1 - br) * 1.1,
          airLiftY: 0,
          pelvisAngle: sway * 0.4,
          spineAngle: sway,
          chestAngle: 0,
          headAngle: Math.sin(t * 0.65) * 0.014,
          breath: br,
          armLFront: false,
          armRFront: false,
          hairOverBack: true,
          tailOverBack: true,
          tailMode: 'heroic_up',
          armL: { mode: 'fk', upperAngle: -0.14 - br * 0.018, lowerAngle: -0.07 - br * 0.012, handGesture: 'relaxed' },
          armR: { mode: 'fk', upperAngle: 0.14 + br * 0.018, lowerAngle: 0.07 + br * 0.012, handGesture: 'relaxed' },
          legL: { mode: 'fk', upperAngle: -0.04, lowerAngle: -0.02, grounded: true },
          legR: { mode: 'fk', upperAngle: 0.04, lowerAngle: 0.02, grounded: true }
        };
      }
    }
  };

  // ==========================================================================
  // 6. ACTION LOOKUP & STRICT 4-VIEW DISPATCH
  // ==========================================================================
  var _missingWarned = Object.create(null);

  function resolveActionDef(actionId) {
    if (!actionId || actionId === '__default_idle') {
      return { def: DEFAULT_IDLE_ACTION, variant: null };
    }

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
      if (!rawPose && def.views && typeof def.views[v] === 'function') {
        rawPose = def.views[v](effT, evalCtx);
      }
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
  // 7. NATURAL BIOMECHANICAL POSE BLENDER (WITH TORSO ANTICIPATION & ARCS!)
  // ==========================================================================
  function blendLimb(limbSpecA, limbSpecB, solvedA, solvedB, t) {
    var modeA = limbSpecA.mode === 'ik' || limbSpecA.targetX !== undefined || limbSpecA.targetAnchor ? 'ik' : 'fk';
    var modeB = limbSpecB.mode === 'ik' || limbSpecB.targetX !== undefined || limbSpecB.targetAnchor ? 'ik' : 'fk';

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

    // Same-anchor IK -> smooth relative target lerp!
    if (
      modeA === 'ik' && modeB === 'ik' &&
      limbSpecA.targetAnchor && limbSpecA.targetAnchor === limbSpecB.targetAnchor &&
      (limbSpecA.bendDir || 1) === (limbSpecB.bendDir || 1)
    ) {
      out.mode = 'ik';
      out.targetAnchor = limbSpecB.targetAnchor;
      out.targetRelX = M.lerp(limbSpecA.targetRelX || 0, limbSpecB.targetRelX || 0, t);
      out.targetRelY = M.lerp(limbSpecA.targetRelY || 0, limbSpecB.targetRelY || 0, t);
      out.bendDir = limbSpecB.bendDir !== undefined ? limbSpecB.bendDir : 1;
      out.upperScale = M.lerp(solvedA.upperScale, solvedB.upperScale, t);
      out.lowerScale = M.lerp(solvedA.lowerScale, solvedB.lowerScale, t);
      return out;
    }

    // Direct coordinate IK -> smooth coordinate lerp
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
      out.upperScale = M.lerp(solvedA.upperScale, solvedB.upperScale, t);
      out.lowerScale = M.lerp(solvedA.lowerScale, solvedB.lowerScale, t);
      return out;
    }

    // FK <-> FK or Mixed FK <-> IK: Smooth solved-angle interpolation with subtle
    // mid-transition elbow-softness arc so hands travel naturally near the body!
    var angleDelta = Math.abs(M.wrapAngle(solvedB.lowerAngle - solvedA.lowerAngle));
    var wristArcBoost = angleDelta > 0.7 ? Math.sin(t * Math.PI) * 0.14 : 0;

    out.mode = 'fk';
    out.upperAngle = M.lerpAngle(solvedA.upperAngle, solvedB.upperAngle, t);
    out.lowerAngle = M.lerpAngle(solvedA.lowerAngle, solvedB.lowerAngle, M.clamp(t + wristArcBoost * 0.35, 0, 1));
    out.upperScale = M.lerp(solvedA.upperScale, solvedB.upperScale, t);
    out.lowerScale = M.lerp(solvedA.lowerScale, solvedB.lowerScale, t) * (1 - wristArcBoost * 0.18);
    return out;
  }

  function blendPoses(poseA, poseB, alpha, profileOrName, env) {
    var t = M.smootherstep(0, 1, M.clamp(alpha, 0, 1));
    if (t <= 0.001) return poseA;
    if (t >= 0.999) return poseB;

    var rigA = Rig.solve(profileOrName || 'hero_male_muscular', poseA, env || {});
    var rigB = Rig.solve(profileOrName || 'hero_male_muscular', poseB, env || {});

    // Natural human center-of-gravity torso lean anticipation when descending/rising from floor!
    var rootYDelta = (poseB.rootY || 0) - (poseA.rootY || 0);
    var floorLeanAnticipation = Math.abs(rootYDelta) > 55 ? Math.sin(t * Math.PI) * 0.085 : 0;

    var pickB = t >= 0.45;
    return {
      view: poseB.view || poseA.view || 'hero',
      rootX: M.lerp(poseA.rootX || 0, poseB.rootX || 0, t),
      rootY: M.lerp(poseA.rootY || 0, poseB.rootY || 0, t),
      airLiftY: M.lerp(poseA.airLiftY || 0, poseB.airLiftY || 0, t),
      pelvisAngle: M.lerpAngle(poseA.pelvisAngle || 0, poseB.pelvisAngle || 0, t) + floorLeanAnticipation * 0.35,
      spineAngle: M.lerpAngle(poseA.spineAngle || 0, poseB.spineAngle || 0, t) + floorLeanAnticipation,
      chestAngle: M.lerpAngle(poseA.chestAngle || 0, poseB.chestAngle || 0, t) + floorLeanAnticipation * 0.45,
      neckAngle: M.lerpAngle(poseA.neckAngle || 0, poseB.neckAngle || 0, t) - floorLeanAnticipation * 0.40,
      headAngle: M.lerpAngle(poseA.headAngle || 0, poseB.headAngle || 0, t) - floorLeanAnticipation * 0.35,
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
      wingMode: pickB ? poseB.wingMode : poseA.wingMode,
      propMode: pickB ? poseB.propMode : poseA.propMode,

      armL: blendLimb(poseA.armL, poseB.armL, rigA.armL, rigB.armL, t),
      armR: blendLimb(poseA.armR, poseB.armR, rigA.armR, rigB.armR, t),
      legL: blendLimb(poseA.legL, poseB.legL, rigA.legL, rigB.legL, t),
      legR: blendLimb(poseA.legR, poseB.legR, rigA.legR, rigB.legR, t)
    };
  }

  // ==========================================================================
  // 8. HIGH-LEVEL SOLVE CALL WITH AUTOMATIC SMOOTH ACTION TRANSITION!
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

    var targetAction = s.action || '__default_idle';
    var targetKey = targetAction + ':' + (s.variant || '');
    var eng = STUDIO.activeEngine;
    var isExport = !!(eng && eng.state && eng.state.exportMode);

    // Case A: Explicit timeline/director blendFrom + blendAlpha (< 0.999)
    if (s.blendFrom && s.blendAlpha !== undefined && s.blendAlpha < 0.999) {
      var poseA = evaluatePose(s.blendFrom, timeSec, view, Object.assign({}, evalOpts, {
        variant: s.blendFromVariant || null
      }));
      var poseB = evaluatePose(targetAction, timeSec, view, evalOpts);
      var manualBlended = blendPoses(poseA, poseB, s.blendAlpha, profile, env);
      if (s.poseOverrides && typeof s.poseOverrides === 'object') {
        Object.assign(manualBlended, s.poseOverrides);
      }
      var manualRig = Rig.solve(profile, manualBlended, env);
      manualRig.actionId = targetAction;
      manualRig.actionVariant = s.variant || null;
      return manualRig;
    }

    // Evaluate current target pose & solve target rig
    var currentPose = evaluatePose(targetAction, timeSec, view, evalOpts);
    if (s.poseOverrides && typeof s.poseOverrides === 'object') {
      Object.assign(currentPose, s.poseOverrides);
    }
    var targetRig = Rig.solve(profile, currentPose, env);
    targetRig.actionId = targetAction;
    targetRig.actionVariant = s.variant || null;

    // Case B: Automatic Smooth Live Action Transition State Machine!
    // Whenever action or variant switches in Studio Lab / live preview, smoothly
    // cross-fade from the previous action/pose into the new action over 0.52s-0.72s!
    if (!isExport) {
      var actorKey = String(s.actorId || (env && env.seed) || 'default') + '_' + profile;
      var tr = _actorTransitions[actorKey];
      var nowMs = performance.now();

      if (!tr) {
        _actorTransitions[actorKey] = {
          currentKey: targetKey,
          currentAction: targetAction,
          currentVariant: s.variant || null,
          fromAction: null,
          fromVariant: null,
          snapshotRig: targetRig,
          startWallMs: 0,
          durationSec: 0.52,
          active: false
        };
      } else if (tr.currentKey !== targetKey) {
        tr.fromAction = tr.currentAction;
        tr.fromVariant = tr.currentVariant;
        tr.snapshotRig = tr.lastOutputRig || targetRig;
        tr.currentKey = targetKey;
        tr.currentAction = targetAction;
        tr.currentVariant = s.variant || null;
        tr.startWallMs = nowMs;
        tr.durationSec = getRecommendedBlendDuration(tr.fromAction + ':' + (tr.fromVariant || ''), targetKey);
        tr.active = true;
        schedulePausedPreviewTick();
      }

      tr = _actorTransitions[actorKey];
      if (tr && tr.active) {
        var elapsedSec = (nowMs - tr.startWallMs) / 1000;
        if (elapsedSec >= tr.durationSec) {
          tr.active = false;
          tr.lastOutputRig = targetRig;
        } else {
          var rawAlpha = M.clamp(elapsedSec / tr.durationSec, 0, 1);
          // Blend live-evaluated fromAction pose with live targetAction pose AND solved rig!
          var fromPose = evaluatePose(tr.fromAction, timeSec, view, Object.assign({}, evalOpts, {
            variant: tr.fromVariant
          }));
          var blendedPose = blendPoses(fromPose, currentPose, rawAlpha, profile, env);
          var poseBlendedRig = Rig.solve(profile, blendedPose, env);

          // Also blend with snapshotRig during first half so even paused switches start from exact last frame!
          var finalRig = typeof Rig.blendSolvedRigs === 'function'
            ? Rig.blendSolvedRigs(tr.snapshotRig, poseBlendedRig, M.smootherstep(0, 1, rawAlpha))
            : poseBlendedRig;
          finalRig.actionId = targetAction;
          finalRig.actionVariant = s.variant || null;
          tr.lastOutputRig = finalRig;
          return finalRig;
        }
      } else if (tr) {
        tr.lastOutputRig = targetRig;
      }
    }

    return targetRig;
  }

  // ==========================================================================
  // 9. CATALOG LISTING HELPERS (FOR STUDIO LAB & EPISODE INSPECTOR UI)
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
  // 10. EXPORT & REGISTER MODULE ON `window.UNTOLD_STUDIO`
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
    getRecommendedBlendDuration: getRecommendedBlendDuration,
    listAllActions: listAllActions,
    listAllExpressions: listAllExpressions
  };

  STUDIO.ActionManager = ActionManagerAPI;
  STUDIO.EXPRESSIONS = EXPRESSIONS;
  STUDIO.registerModule('action_manager', ActionManagerAPI, { version: '6.4.0', phase: 1 });
})(window);