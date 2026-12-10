/**
 * ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO v5.0
 * FILE 4: core/poses_library.js
 * ----------------------------------------------------------------------------
 * Shared Universal Mythological Pose, Expression & Motion Cycle Brain:
 *  - 16 Anatomically-Verified Mythological Poses (Shared by ALL characters!)
 *  - 11 Decoupled Facial Expression Presets (Mix any pose + any emotion!)
 *  - 6 Deterministic Procedural Action Cycles (Walk, Talk, Float, Sway, Wind, Surge)
 *  - PoseController (Smooth Deterministic Timeline Blending + Lab Transitions +
 *    Custom Per-Episode Bone Overrides!)
 * ============================================================================
 */
(function (global) {
  'use strict';

  const STUDIO = (global.UNTOLD_STUDIO = global.UNTOLD_STUDIO || {});
  STUDIO.modules = STUDIO.modules || {};

  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }

  // --------------------------------------------------------------------------
  // 1. 16 SHARED MYTHOLOGICAL POSES (Episode 1 -> Episode 100 Reusable!)
  // --------------------------------------------------------------------------
  const POSES = {
    idle_calm: {
      label: 'Idle Calm',
      rootX: 0, rootY: 0, bodyTilt: 0,
      spine: 2, chest: -2, neck: 2, head: 0,
      headTurn: 0.25, torsoTurn: 0.22,
      armL: { shoulder: -10, elbow: 18, wrist: 4, hand: 'relaxed' },
      armR: { shoulder: 10, elbow: 24, wrist: 6, hand: 'relaxed' },
      legL: { thigh: -7, knee: -5, ankle: 5 },
      legR: { thigh: 9, knee: -7, ankle: 4 },
      tail: { baseAngle: -125, curl: 22, swayAmp: 6, swaySpeed: 1.6 },
      floatAmp: 0, auraIntensity: 0
    },

    standing_heroic: {
      label: 'Standing Heroic (Mahabali)',
      rootX: 0, rootY: 4, bodyTilt: -2,
      spine: -3, chest: -6, neck: 4, head: 2,
      headTurn: 0.2, torsoTurn: 0.15,
      armL: { shoulder: -22, elbow: 42, wrist: 8, hand: 'fist' },
      armR: { shoulder: 18, elbow: 54, wrist: 12, hand: 'hold_weapon' },
      legL: { thigh: -16, knee: -6, ankle: 10 },
      legR: { thigh: 18, knee: -10, ankle: 6 },
      tail: { baseAngle: -135, curl: 28, swayAmp: 8, swaySpeed: 2.1 },
      floatAmp: 0, auraIntensity: 0.2
    },

    meditating_silent: {
      label: 'Meditating Silent (Samudra Tat)',
      rootX: 0, rootY: 235, bodyTilt: 0,
      spine: 1, chest: -2, neck: 3, head: 6,
      headTurn: 0.12, torsoTurn: 0.08,
      eyeOpen: 0.0, mouthSmile: 0.18, browAngle: 0.15,
      armL: { shoulder: 18, elbow: 58, wrist: 14, hand: 'chin_mudra' },
      armR: { shoulder: 22, elbow: 54, wrist: 12, hand: 'chin_mudra' },
      legL: { thigh: -72, knee: 154, ankle: -15 },
      legR: { thigh: 76, knee: -162, ankle: -12 },
      tail: { baseAngle: -105, curl: 18, swayAmp: 3, swaySpeed: 1.1 },
      floatAmp: 0, auraIntensity: 0.15
    },

    awakening_rise: {
      label: 'Awakening Rise (Jaago Hanuman!)',
      rootX: 0, rootY: 16, bodyTilt: -6,
      spine: -6, chest: -12, neck: -4, head: -12,
      headTurn: 0.3, torsoTurn: 0.12,
      eyeOpen: 1.0, browAngle: -0.45, browLift: 0.25, mouthSmile: 0.05,
      armL: { shoulder: -34, elbow: 68, wrist: 12, hand: 'fist' },
      armR: { shoulder: 42, elbow: 78, wrist: 14, hand: 'fist' },
      legL: { thigh: -22, knee: -18, ankle: 16 },
      legR: { thigh: 26, knee: -24, ankle: 10 },
      tail: { baseAngle: -145, curl: 32, swayAmp: 12, swaySpeed: 3.0 },
      floatAmp: 0, auraIntensity: 0.95
    },

    pranam_namaste: {
      label: 'Pranam / Namaste',
      rootX: 0, rootY: 6, bodyTilt: 4,
      spine: 8, chest: 4, neck: 6, head: 10,
      headTurn: 0.22, torsoTurn: 0.2,
      mouthSmile: 0.35, browAngle: 0.2,
      armL: { shoulder: 32, elbow: 102, wrist: 14, hand: 'namaste' },
      armR: { shoulder: 26, elbow: 108, wrist: 10, hand: 'namaste' },
      legL: { thigh: -6, knee: -4, ankle: 4 },
      legR: { thigh: 8, knee: -6, ankle: 4 },
      tail: { baseAngle: -115, curl: 18, swayAmp: 4, swaySpeed: 1.4 },
      floatAmp: 0, auraIntensity: 0.1
    },

    vardaan_abhaya: {
      label: 'Vardaan / Abhaya Blessing',
      rootX: 0, rootY: -18, bodyTilt: -2,
      spine: -2, chest: -4, neck: 2, head: 2,
      headTurn: 0.28, torsoTurn: 0.18,
      mouthSmile: 0.55, browAngle: 0.2,
      armL: { shoulder: 14, elbow: 42, wrist: 12, hand: 'varada' },
      armR: { shoulder: 38, elbow: 118, wrist: -16, hand: 'abhaya' },
      legL: { thigh: -8, knee: -8, ankle: -8 },
      legR: { thigh: 10, knee: -10, ankle: -6 },
      tail: { baseAngle: -120, curl: 20, swayAmp: 5, swaySpeed: 1.5 },
      floatAmp: 0.65, auraIntensity: 1.0
    },

    elder_preaching: {
      label: 'Elder Wise Narration (Jambavan)',
      rootX: 0, rootY: 8, bodyTilt: 5,
      spine: 8, chest: 4, neck: 2, head: -2,
      headTurn: 0.26, torsoTurn: 0.24,
      browAngle: 0.18, mouthSmile: 0.2,
      armL: { shoulder: 12, elbow: 62, wrist: 10, hand: 'open' },
      armR: { shoulder: 64, elbow: 36, wrist: -8, hand: 'pointing' },
      legL: { thigh: -10, knee: -10, ankle: 8 },
      legR: { thigh: 14, knee: -12, ankle: 6 },
      tail: { baseAngle: -120, curl: 16, swayAmp: 4, swaySpeed: 1.4 },
      floatAmp: 0, auraIntensity: 0
    },

    apsara_grace_dance: {
      label: 'Apsara Swarglok Grace (Tribhanga)',
      rootX: 0, rootY: -12, bodyTilt: -6,
      spine: 10, chest: -10, neck: 6, head: -8,
      headTurn: 0.35, torsoTurn: 0.16,
      mouthSmile: 0.62, browLift: 0.12,
      armL: { shoulder: 128, elbow: 46, wrist: 22, hand: 'open' },
      armR: { shoulder: 48, elbow: 72, wrist: -18, hand: 'chin_mudra' },
      legL: { thigh: -14, knee: -22, ankle: -12 },
      legR: { thigh: 18, knee: -12, ankle: 4 },
      tail: { baseAngle: -125, curl: 26, swayAmp: 9, swaySpeed: 2.0 },
      floatAmp: 0.45, auraIntensity: 0.55
    },

    mountain_wonder: {
      label: 'Mountain Peak Serenity (Anjana)',
      rootX: 0, rootY: 0, bodyTilt: -2,
      spine: -2, chest: -4, neck: -2, head: -8,
      headTurn: 0.18, torsoTurn: 0.25,
      mouthSmile: 0.32, browLift: 0.18, eyeTargetY: -0.22,
      armL: { shoulder: 18, elbow: 78, wrist: 14, hand: 'hold_cloth' },
      armR: { shoulder: 26, elbow: 32, wrist: 10, hand: 'open' },
      legL: { thigh: -8, knee: -6, ankle: 6 },
      legR: { thigh: 12, knee: -8, ankle: 4 },
      tail: { baseAngle: -125, curl: 22, swayAmp: 7, swaySpeed: 1.8 },
      floatAmp: 0, auraIntensity: 0.15
    },

    confronting_fearless: {
      label: 'Fearless Pativrata Challenge (Anjana)',
      rootX: 0, rootY: 6, bodyTilt: -3,
      spine: -4, chest: -5, neck: 3, head: 4,
      headTurn: 0.3, torsoTurn: 0.22,
      browAngle: -0.78, browLift: 0.1, mouthSmile: -0.35,
      armL: { shoulder: 28, elbow: 108, wrist: 12, hand: 'hold_cloth' },
      armR: { shoulder: 76, elbow: 22, wrist: -18, hand: 'palm_stop' },
      legL: { thigh: -16, knee: -8, ankle: 10 },
      legR: { thigh: 18, knee: -12, ankle: 6 },
      tail: { baseAngle: -135, curl: 26, swayAmp: 10, swaySpeed: 2.6 },
      floatAmp: 0, auraIntensity: 0.35
    },

    shocked_recoil: {
      label: 'Shocked / Startled Recoil',
      rootX: -14, rootY: 12, bodyTilt: -10,
      spine: -8, chest: -6, neck: 6, head: 4,
      headTurn: 0.32, torsoTurn: 0.26,
      eyeOpen: 1.0, browAngle: 0.35, browLift: 0.85, mouthOpen: 0.32, mouthSmile: -0.5, mouthShape: 'oh',
      armL: { shoulder: 46, elbow: 92, wrist: -14, hand: 'open' },
      armR: { shoulder: 56, elbow: 74, wrist: -20, hand: 'palm_stop' },
      legL: { thigh: -20, knee: -16, ankle: 12 },
      legR: { thigh: 24, knee: -14, ankle: 6 },
      tail: { baseAngle: -155, curl: 14, swayAmp: 12, swaySpeed: 3.4 },
      floatAmp: 0, auraIntensity: 0
    },

    kneeling_devotion: {
      label: 'Kneeling Bhakti / Respect',
      rootX: 0, rootY: 125, bodyTilt: 6,
      spine: 10, chest: 4, neck: 6, head: 10,
      headTurn: 0.2, torsoTurn: 0.2,
      mouthSmile: 0.28, browAngle: 0.22,
      armL: { shoulder: 30, elbow: 96, wrist: 12, hand: 'namaste' },
      armR: { shoulder: 26, elbow: 102, wrist: 10, hand: 'namaste' },
      legL: { thigh: -14, knee: -76, ankle: -12 },
      legR: { thigh: 72, knee: -72, ankle: 4 },
      tail: { baseAngle: -110, curl: 20, swayAmp: 5, swaySpeed: 1.5 },
      floatAmp: 0, auraIntensity: 0.1
    },

    royal_seated: {
      label: 'Royal Throne / Rock Seated',
      rootX: 0, rootY: 138, bodyTilt: -2,
      spine: -2, chest: -4, neck: 2, head: 0,
      headTurn: 0.26, torsoTurn: 0.18,
      mouthSmile: 0.25,
      armL: { shoulder: 18, elbow: 74, wrist: 8, hand: 'relaxed' },
      armR: { shoulder: 32, elbow: 64, wrist: 4, hand: 'open' },
      legL: { thigh: 58, knee: -64, ankle: 6 },
      legR: { thigh: 68, knee: -72, ankle: 4 },
      tail: { baseAngle: -115, curl: 24, swayAmp: 5, swaySpeed: 1.5 },
      floatAmp: 0, auraIntensity: 0.15
    },

    flying_leap: {
      label: 'Skyward Heroic Leap (Surya Chhalang!)',
      rootX: 12, rootY: -135, bodyTilt: 34,
      spine: 10, chest: 4, neck: -14, head: -22,
      headTurn: 0.18, torsoTurn: 0.35,
      browAngle: -0.3, browLift: 0.2, mouthSmile: 0.45, eyeTargetY: -0.25,
      armL: { shoulder: -46, elbow: 36, wrist: 0, hand: 'fist' },
      armR: { shoulder: 148, elbow: 12, wrist: 0, hand: 'fist' },
      legL: { thigh: -36, knee: -16, ankle: -28 },
      legR: { thigh: 64, knee: -78, ankle: -22 },
      tail: { baseAngle: -162, curl: 10, swayAmp: 14, swaySpeed: 4.5 },
      floatAmp: 0.35, auraIntensity: 1.0
    },

    newborn_cradled: {
      label: 'Radiant Newborn (Gufa Janm)',
      rootX: 0, rootY: 165, bodyTilt: -18,
      spine: 8, chest: 6, neck: 4, head: 8,
      headTurn: 0.38, torsoTurn: 0.25,
      eyeOpen: 0.85, mouthSmile: 0.72, browLift: 0.2,
      armL: { shoulder: 52, elbow: 78, wrist: 12, hand: 'fist' },
      armR: { shoulder: 64, elbow: 84, wrist: 10, hand: 'fist' },
      legL: { thigh: 46, knee: -68, ankle: -10 },
      legR: { thigh: 58, knee: -74, ankle: -12 },
      tail: { baseAngle: -105, curl: 30, swayAmp: 8, swaySpeed: 2.2 },
      floatAmp: 0, auraIntensity: 0.9
    },

    divine_hover: {
      label: 'Celestial Hover (Pavandev)',
      rootX: 0, rootY: -105, bodyTilt: -4,
      spine: -3, chest: -5, neck: 3, head: 4,
      headTurn: 0.28, torsoTurn: 0.16,
      mouthSmile: 0.38, browAngle: 0.12,
      armL: { shoulder: 26, elbow: 54, wrist: 12, hand: 'open' },
      armR: { shoulder: 34, elbow: 68, wrist: -10, hand: 'open' },
      legL: { thigh: -10, knee: -18, ankle: -22 },
      legR: { thigh: 18, knee: -26, ankle: -24 },
      tail: { baseAngle: -130, curl: 20, swayAmp: 8, swaySpeed: 2.0 },
      floatAmp: 1.0, auraIntensity: 1.0
    }
  };

  // --------------------------------------------------------------------------
  // 2. 11 DECOUPLED FACIAL EXPRESSION PRESETS (Layer onto ANY Pose!)
  // --------------------------------------------------------------------------
  const EXPRESSIONS = {
    calm:              { eyeOpen: 1.0, browAngle: 0.0,   browLift: 0.0,  mouthSmile: 0.15, mouthOpen: 0.0,  mouthShape: 'neutral' },
    serene_smile:      { eyeOpen: 0.92, browAngle: 0.18, browLift: 0.12, mouthSmile: 0.65, mouthOpen: 0.0,  mouthShape: 'neutral' },
    awe_wonder:        { eyeOpen: 1.0, browAngle: 0.22,  browLift: 0.62, mouthSmile: 0.2,  mouthOpen: 0.18, mouthShape: 'oh' },
    fierce_dignified:  { eyeOpen: 1.0, browAngle: -0.78, browLift: 0.05, mouthSmile: -0.28, mouthOpen: 0.0, mouthShape: 'neutral' },
    angry_wrath:       { eyeOpen: 1.0, browAngle: -1.0,  browLift: -0.3, mouthSmile: -0.72, mouthOpen: 0.22, mouthShape: 'ah' },
    deep_sorrow:       { eyeOpen: 0.72, browAngle: 0.78, browLift: 0.2,  mouthSmile: -0.6, mouthOpen: 0.0,  mouthShape: 'neutral' },
    joy_radiant:       { eyeOpen: 0.88, browAngle: 0.25, browLift: 0.35, mouthSmile: 0.9,  mouthOpen: 0.2,  mouthShape: 'ee' },
    meditative_closed: { eyeOpen: 0.0, browAngle: 0.15,  browLift: 0.0,  mouthSmile: 0.25, mouthOpen: 0.0,  mouthShape: 'closed' },
    shocked:           { eyeOpen: 1.0, browAngle: 0.35,  browLift: 0.9,  mouthSmile: -0.45, mouthOpen: 0.38, mouthShape: 'oh' },
    wise_compassion:   { eyeOpen: 0.9, browAngle: 0.32,  browLift: 0.15, mouthSmile: 0.42, mouthOpen: 0.0,  mouthShape: 'neutral' },
    heroic_resolve:    { eyeOpen: 1.0, browAngle: -0.45, browLift: 0.08, mouthSmile: 0.12, mouthOpen: 0.0,  mouthShape: 'neutral' }
  };

  // --------------------------------------------------------------------------
  // 3. 6 DETERMINISTIC PROCEDURAL MOTION CYCLES (Layered onto ANY Pose!)
  // --------------------------------------------------------------------------
  const ACTION_CYCLES = {
    none: () => null,

    walking_cycle: (t, intensity = 1.0, seed = 0) => {
      const k = clamp(intensity, 0, 1.5);
      const w = t * 4.2 + seed;
      const s = Math.sin(w);
      const c = Math.cos(w);
      const bob = Math.abs(s) * -10 * k;
      return {
        rootY: bob,
        bodyTilt: 4 * k,
        spine: s * 3.5 * k,
        head: -s * 2.5 * k,
        legR: {
          thigh: s * 32 * k,
          knee: Math.min(0, -c * 38 - 12) * k,
          ankle: c * 10 * k
        },
        legL: {
          thigh: -s * 32 * k,
          knee: Math.min(0, c * 38 - 12) * k,
          ankle: -c * 10 * k
        },
        armR: {
          shoulder: -s * 24 * k,
          elbow: (14 + Math.max(0, -s * 16)) * k
        },
        armL: {
          shoulder: s * 24 * k,
          elbow: (14 + Math.max(0, s * 16)) * k
        }
      };
    },

    talking_expressive: (t, intensity = 1.0, seed = 0) => {
      const k = clamp(intensity, 0, 1.5);
      const w1 = Math.sin(t * 2.4 + seed);
      const w2 = Math.sin(t * 3.7 + seed * 1.6);
      const w3 = Math.cos(t * 1.9 + seed * 0.7);
      return {
        spine: w3 * 3.0 * k,
        chest: w1 * 2.4 * k,
        head: w2 * 4.2 * k,
        armR: {
          shoulder: w1 * 12 * k,
          elbow: w2 * 14 * k,
          wrist: w2 * 10 * k
        },
        armL: {
          shoulder: w3 * 8 * k,
          elbow: -w1 * 9 * k
        }
      };
    },

    floating_divine: (t, intensity = 1.0, seed = 0) => {
      const k = clamp(intensity, 0, 1.5);
      const s = Math.sin(t * 1.5 + seed);
      const c = Math.cos(t * 1.1 + seed);
      return {
        rootY: -s * 18 * k,
        bodyTilt: c * 3.2 * k,
        armR: { shoulder: s * 7 * k, elbow: c * 6 * k },
        armL: { shoulder: -s * 6 * k, elbow: -c * 5 * k },
        legR: { thigh: s * 6 * k, knee: c * 7 * k },
        legL: { thigh: -s * 5 * k, knee: -c * 6 * k }
      };
    },

    apsara_sway: (t, intensity = 1.0, seed = 0) => {
      const k = clamp(intensity, 0, 1.5);
      const s = Math.sin(t * 1.85 + seed);
      const c = Math.cos(t * 1.85 + seed);
      return {
        spine: s * 5.5 * k,
        chest: -s * 4.5 * k,
        head: c * 5.0 * k,
        armL: { shoulder: s * 10 * k, elbow: c * 12 * k, wrist: s * 16 * k },
        armR: { shoulder: -c * 9 * k, elbow: s * 11 * k, wrist: -c * 14 * k }
      };
    },

    wind_bracing: (t, intensity = 1.0, seed = 0) => {
      const k = clamp(intensity, 0, 1.5);
      const gust = 0.65 + 0.35 * Math.sin(t * 3.9 + seed);
      const shiver = Math.sin(t * 8.5 + seed) * 1.8;
      return {
        bodyTilt: -4.5 * gust * k,
        spine: -3.2 * gust * k,
        head: (3.0 + shiver) * k,
        armL: { shoulder: 4 * gust * k, elbow: 6 * gust * k },
        armR: { shoulder: shiver * 1.2 * k }
      };
    },

    power_surge: (t, intensity = 1.0, seed = 0) => {
      const k = clamp(intensity, 0, 1.5);
      const pulse = 0.5 + 0.5 * Math.sin(t * 6.2 + seed);
      const tremor = Math.sin(t * 28 + seed) * 1.4 * k;
      return {
        rootY: -pulse * 8 * k,
        chest: (-4 * pulse + tremor * 0.5) * k,
        armL: { shoulder: (-6 * pulse + tremor) * k, elbow: 8 * pulse * k },
        armR: { shoulder: (6 * pulse - tremor) * k, elbow: 8 * pulse * k },
        auraIntensity: 0.45 * pulse * k
      };
    }
  };

  // Helper: Add procedural delta offsets cleanly onto an existing pose
  function addPoseDelta(pose, delta) {
    if (!delta) return pose;
    const out = STUDIO.clonePose(pose);

    const addScalar = (k) => {
      if (delta[k] !== undefined) out[k] = (out[k] || 0) + delta[k];
    };
    ['rootX', 'rootY', 'bodyTilt', 'spine', 'chest', 'neck', 'head', 'headTurn', 'torsoTurn', 'auraIntensity'].forEach(
      addScalar
    );

    ['armL', 'armR', 'legL', 'legR'].forEach((limbKey) => {
      const dLimb = delta[limbKey];
      if (!dLimb) return;
      for (const sub of Object.keys(dLimb)) {
        if (typeof dLimb[sub] === 'number') {
          out[limbKey][sub] = (out[limbKey][sub] || 0) + dLimb[sub];
        } else {
          out[limbKey][sub] = dLimb[sub];
        }
      }
    });

    out.auraIntensity = clamp(out.auraIntensity, 0, 1.5);
    return out;
  }

  // --------------------------------------------------------------------------
  // 4. POSE CONTROLLER (Deterministic Timeline Blending + Smooth Lab Switching)
  // --------------------------------------------------------------------------
  class PoseController {
    constructor(initialPose = 'idle_calm') {
      this.currentPoseId = POSES[initialPose] ? initialPose : 'idle_calm';
      this.expressionId = null; // null = use pose's built-in expression
      this.cycleName = 'none';
      this.cycleIntensity = 1.0;
      this.override = null;

      // Deterministic Timeline Transition (used in Episodes for 100% reproducible MP4!)
      this.transition = null; // { fromPose, toPose, startTime, duration, easing }

      // Interactive Lab Smooth Blend (used when tapping pose buttons in studio_lab!)
      this._labBlend = {
        active: false,
        fromPose: null,
        toPose: null,
        progress: 1,
        speed: 4.5 // blends smoothly in ~0.22s
      };
    }

    /**
     * Instantly set pose / expression / action cycle / episode override.
     * In interactive lab mode, pass smooth=true for fluid transition!
     */
    setState(opts = {}, smooth = false) {
      if (opts.pose && POSES[opts.pose]) {
        if (smooth && opts.pose !== this.currentPoseId) {
          this._labBlend.fromPose = STUDIO.clonePose(POSES[this.currentPoseId]);
          this._labBlend.toPose = STUDIO.clonePose(POSES[opts.pose]);
          this._labBlend.progress = 0;
          this._labBlend.active = true;
        } else {
          this._labBlend.active = false;
        }
        this.currentPoseId = opts.pose;
        this.transition = null;
      }

      if (opts.expression !== undefined) {
        this.expressionId = opts.expression && EXPRESSIONS[opts.expression] ? opts.expression : null;
      }
      if (opts.cycle !== undefined) {
        this.cycleName = ACTION_CYCLES[opts.cycle] ? opts.cycle : 'none';
      }
      if (opts.cycleIntensity !== undefined) {
        this.cycleIntensity = clamp(opts.cycleIntensity, 0, 2.0);
      }
      if (opts.override !== undefined) {
        this.override = opts.override;
      }
    }

    /**
     * Deterministic Episode Transition:
     * Smoothly transitions from Pose A -> Pose B between [startTime, startTime + duration].
     */
    setTransition(fromPoseId, toPoseId, startTime, duration = 1.0, easing = 'easeInOutCubic') {
      const fromP = typeof fromPoseId === 'string' ? POSES[fromPoseId] || POSES.idle_calm : fromPoseId;
      const toP = typeof toPoseId === 'string' ? POSES[toPoseId] || POSES.idle_calm : toPoseId;
      this.transition = {
        fromPose: STUDIO.clonePose(fromP),
        toPose: STUDIO.clonePose(toP),
        startTime,
        duration: Math.max(0.05, duration),
        easing
      };
      if (typeof toPoseId === 'string' && POSES[toPoseId]) {
        this.currentPoseId = toPoseId;
      }
      this._labBlend.active = false;
    }

    /**
     * Resolves the FINAL complete pose at exact time `t`:
     *   Base/Blended Pose -> Expression -> Action Cycle -> Custom Override -> Micro-Life!
     */
    resolve(t, dt, skeleton, microLifeOpts = {}) {
      let basePose;

      // 1. Base or Deterministic Blended Pose
      if (this.transition) {
        const tr = this.transition;
        const rawU = clamp((t - tr.startTime) / tr.duration, 0, 1);
        const easeFn = (STUDIO.EASING && STUDIO.EASING[tr.easing]) || ((x) => x * x * (3 - 2 * x));
        basePose = STUDIO.blendPoses(tr.fromPose, tr.toPose, easeFn(rawU));
      } else if (this._labBlend.active && this._labBlend.fromPose && this._labBlend.toPose) {
        this._labBlend.progress = clamp(this._labBlend.progress + (dt || 0.016) * this._labBlend.speed, 0, 1);
        const u = this._labBlend.progress;
        const smoothU = u * u * (3 - 2 * u);
        basePose = STUDIO.blendPoses(this._labBlend.fromPose, this._labBlend.toPose, smoothU);
        if (u >= 1) this._labBlend.active = false;
      } else {
        basePose = STUDIO.clonePose(POSES[this.currentPoseId] || POSES.idle_calm);
      }

      // 2. Apply Decoupled Expression Preset (if explicitly chosen)
      if (this.expressionId && EXPRESSIONS[this.expressionId]) {
        basePose = STUDIO.mergePose(basePose, EXPRESSIONS[this.expressionId]);
      }

      // 3. Layer Deterministic Procedural Action Cycle
      const cycleFn = ACTION_CYCLES[this.cycleName];
      if (cycleFn && this.cycleName !== 'none') {
        const delta = cycleFn(t, this.cycleIntensity, microLifeOpts.seed || 0);
        if (delta) basePose = addPoseDelta(basePose, delta);
      }

      // 4. Layer Custom Per-Episode Bone Override (Unlimited creative freedom!)
      if (this.override) {
        basePose = STUDIO.mergePose(basePose, this.override);
      }

      // 5. Layer Living Micro-Life (Breathing, Organic Blinks, Hover & Lip-Sync!)
      if (skeleton && typeof skeleton.applyMicroLife === 'function') {
        basePose = skeleton.applyMicroLife(basePose, t, microLifeOpts);
      }

      return basePose;
    }
  }

  STUDIO.POSES = POSES;
  STUDIO.EXPRESSIONS = EXPRESSIONS;
  STUDIO.ACTION_CYCLES = ACTION_CYCLES;
  STUDIO.PoseController = PoseController;
  STUDIO.modules.poses = { POSES, EXPRESSIONS, ACTION_CYCLES, PoseController };

  STUDIO.log(
    `📦 Module Loaded: core/poses_library.js (${Object.keys(POSES).length} Poses, ${Object.keys(EXPRESSIONS).length} Expressions, ${Object.keys(ACTION_CYCLES).length - 1} Cycles)`
  );
})(window);
