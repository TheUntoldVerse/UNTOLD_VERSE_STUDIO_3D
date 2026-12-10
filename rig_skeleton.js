/**
 * ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO v5.0
 * FILE 3: core/rig_skeleton.js
 * ----------------------------------------------------------------------------
 * Universal Humanoid / Vanar / Divine Articulated Bone Rigging System:
 *  - Unified FK Skeleton (Pelvis -> Spine -> Chest -> Neck -> Head + Limbs +
 *    Multi-Segment Tail + Secondary Wind Cloth/Hair Physics Chains)
 *  - Proportion Presets (Mahabali, Apsara, Elder Jambavan, Celestial, Bal, Newborn)
 *  - Smooth Pose Blending (Lerp) + Partial Episode Overrides
 *  - Deterministic Auto Micro-Life (Breathing, Organic Eye Blinks, Lip-Sync)
 *  - Smart Cinema Flip Engine (Auto-corrects 3D Light & Wind directions!)
 *  - Optional Lab Bone-Overlay Visualizer (for studio_lab.html inspection)
 * ============================================================================
 */
(function (global) {
  'use strict';

  const STUDIO = (global.UNTOLD_STUDIO = global.UNTOLD_STUDIO || {});
  STUDIO.modules = STUDIO.modules || {};

  const DEG2RAD = Math.PI / 180;

  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  // --------------------------------------------------------------------------
  // 1. ANATOMY PROPORTION PRESETS (100% Shared Bone Names, Unique Silhouettes!)
  //    Units are relative to a 1000-unit virtual character height canvas.
  // --------------------------------------------------------------------------
  const PROPORTION_PRESETS = {
    mahabali_hero: {
      scale: 1.0,
      hipWidth: 74,
      shoulderWidth: 138,
      spineLen: 105,
      chestLen: 118,
      neckLen: 36,
      headRadius: 56,
      upperArmLen: 122,
      forearmLen: 114,
      handLen: 44,
      thighLen: 148,
      shinLen: 146,
      footLen: 58,
      hasTail: true,
      tailSegs: 7,
      tailSegLen: 46,
      limbThickness: 1.28,
      breathAmp: 1.0
    },
    apsara_graceful: {
      scale: 0.94,
      hipWidth: 72,
      shoulderWidth: 92,
      spineLen: 108,
      chestLen: 100,
      neckLen: 38,
      headRadius: 50,
      upperArmLen: 112,
      forearmLen: 104,
      handLen: 38,
      thighLen: 152,
      shinLen: 150,
      footLen: 46,
      hasTail: false,
      tailSegs: 6,
      tailSegLen: 38,
      limbThickness: 0.86,
      breathAmp: 0.85
    },
    elder_riksha: {
      scale: 1.04,
      hipWidth: 96,
      shoulderWidth: 156,
      spineLen: 106,
      chestLen: 128,
      neckLen: 26,
      headRadius: 62,
      upperArmLen: 126,
      forearmLen: 112,
      handLen: 50,
      thighLen: 132,
      shinLen: 126,
      footLen: 64,
      hasTail: false,
      tailSegs: 0,
      tailSegLen: 0,
      limbThickness: 1.48,
      breathAmp: 1.15
    },
    divine_celestial: {
      scale: 1.06,
      hipWidth: 76,
      shoulderWidth: 132,
      spineLen: 114,
      chestLen: 120,
      neckLen: 40,
      headRadius: 54,
      upperArmLen: 124,
      forearmLen: 116,
      handLen: 44,
      thighLen: 156,
      shinLen: 154,
      footLen: 54,
      hasTail: false,
      tailSegs: 0,
      tailSegLen: 0,
      limbThickness: 1.08,
      breathAmp: 0.9
    },
    bal_child: {
      scale: 0.62,
      hipWidth: 64,
      shoulderWidth: 88,
      spineLen: 86,
      chestLen: 82,
      neckLen: 24,
      headRadius: 68, // Expressive cute child ratio
      upperArmLen: 88,
      forearmLen: 80,
      handLen: 34,
      thighLen: 102,
      shinLen: 98,
      footLen: 42,
      hasTail: true,
      tailSegs: 6,
      tailSegLen: 36,
      limbThickness: 1.05,
      breathAmp: 1.1
    },
    newborn_infant: {
      scale: 0.36,
      hipWidth: 54,
      shoulderWidth: 68,
      spineLen: 64,
      chestLen: 58,
      neckLen: 14,
      headRadius: 64,
      upperArmLen: 58,
      forearmLen: 52,
      handLen: 24,
      thighLen: 62,
      shinLen: 56,
      footLen: 28,
      hasTail: true,
      tailSegs: 5,
      tailSegLen: 24,
      limbThickness: 1.15,
      breathAmp: 1.2
    }
  };

  // --------------------------------------------------------------------------
  // 2. UNIVERSAL DEFAULT POSE SCHEMA
  //    Sign Conventions (Local Character Facing Right +X):
  //     - Upward Chain (spine, chest, neck, head): 0 = Straight Up, + = Lean Forward, - = Lean Back
  //     - Downward Limbs (shoulder, elbow, thigh, knee): 0 = Straight Down, + = Forward/Up, - = Back
  // --------------------------------------------------------------------------
  function createDefaultPose() {
    return {
      rootX: 0,
      rootY: 0,          // + moves body DOWN (sitting/kneeling), - lifts body UP (jump/hover)
      bodyTilt: 0,       // overall pelvis lean in degrees

      spine: 2,
      chest: -2,
      neck: 2,
      head: 0,

      // 2.5D Head & Torso Turn Parallax (-1 = turn far, 0 = hero 3/4, +1 = turn camera-front)
      headTurn: 0.25,
      torsoTurn: 0.2,

      // Facial Expression & Lip-Sync Controls
      eyeTargetX: 0.2,
      eyeTargetY: 0.0,
      eyeOpen: 1.0,      // 0 = closed (meditation/blink), 1 = open
      browAngle: 0.0,    // -1 = fierce/angry, 0 = calm, +1 = soft/compassionate
      browLift: 0.0,     // -1 = furrowed, +1 = raised awe/surprise
      mouthOpen: 0.0,    // 0..1 driven by audio amplitude or script
      mouthSmile: 0.15,  // -1 = stern/distressed, 0 = neutral, +1 = warm divine smile
      mouthShape: 'neutral', // 'neutral' | 'ah' | 'oh' | 'ee' | 'oo' | 'closed'

      // Back / Far Arm (Left in standard facing-right hero view)
      armL: {
        shoulder: -10,
        elbow: 18,
        wrist: 0,
        hand: 'relaxed' // 'open'|'relaxed'|'fist'|'namaste'|'abhaya'|'varada'|'pointing'|'hold_weapon'|'hold_cloth'|'chin_mudra'|'palm_stop'
      },
      // Front / Near Arm (Right in standard facing-right hero view)
      armR: {
        shoulder: 8,
        elbow: 24,
        wrist: 0,
        hand: 'relaxed'
      },

      // Back / Far Leg
      legL: {
        thigh: -8,
        knee: -6,
        ankle: 6
      },
      // Front / Near Leg
      legR: {
        thigh: 10,
        knee: -8,
        ankle: 4
      },

      // Vanar Tail Dynamics
      tail: {
        baseAngle: -125, // points back & gracefully curved up
        curl: 24,        // progressive curl per segment (degrees)
        swayAmp: 7,      // gentle living wave amplitude
        swaySpeed: 1.8
      },

      // Optional divine floating / aura intensity hint
      floatAmp: 0,
      auraIntensity: 0
    };
  }

  // Deep clone a pose cleanly
  function clonePose(src) {
    const base = createDefaultPose();
    return mergePose(base, src);
  }

  // Merge partial override cleanly onto base pose without mutating either input
  function mergePose(basePose, override) {
    const out = {
      rootX: basePose.rootX ?? 0,
      rootY: basePose.rootY ?? 0,
      bodyTilt: basePose.bodyTilt ?? 0,
      spine: basePose.spine ?? 0,
      chest: basePose.chest ?? 0,
      neck: basePose.neck ?? 0,
      head: basePose.head ?? 0,
      headTurn: basePose.headTurn ?? 0.25,
      torsoTurn: basePose.torsoTurn ?? 0.2,
      eyeTargetX: basePose.eyeTargetX ?? 0.2,
      eyeTargetY: basePose.eyeTargetY ?? 0,
      eyeOpen: basePose.eyeOpen ?? 1,
      browAngle: basePose.browAngle ?? 0,
      browLift: basePose.browLift ?? 0,
      mouthOpen: basePose.mouthOpen ?? 0,
      mouthSmile: basePose.mouthSmile ?? 0.15,
      mouthShape: basePose.mouthShape ?? 'neutral',
      armL: Object.assign({}, basePose.armL),
      armR: Object.assign({}, basePose.armR),
      legL: Object.assign({}, basePose.legL),
      legR: Object.assign({}, basePose.legR),
      tail: Object.assign({}, basePose.tail),
      floatAmp: basePose.floatAmp ?? 0,
      auraIntensity: basePose.auraIntensity ?? 0
    };

    if (!override) return out;

    for (const key of Object.keys(override)) {
      const val = override[key];
      if (val === undefined) continue;
      if (key === 'armL' || key === 'armR' || key === 'legL' || key === 'legR' || key === 'tail') {
        out[key] = Object.assign(out[key], val);
      } else {
        out[key] = val;
      }
    }
    return out;
  }

  // Smoothly interpolate between Pose A and Pose B (u: 0..1)
  function blendPoses(poseA, poseB, uRaw) {
    const u = clamp(uRaw, 0, 1);
    const a = clonePose(poseA);
    const b = clonePose(poseB);

    const mixLimb = (la, lb) => ({
      shoulder: la.shoulder !== undefined ? lerp(la.shoulder, lb.shoulder, u) : undefined,
      elbow: la.elbow !== undefined ? lerp(la.elbow, lb.elbow, u) : undefined,
      wrist: la.wrist !== undefined ? lerp(la.wrist, lb.wrist, u) : undefined,
      hand: u < 0.5 ? la.hand : lb.hand,
      thigh: la.thigh !== undefined ? lerp(la.thigh, lb.thigh, u) : undefined,
      knee: la.knee !== undefined ? lerp(la.knee, lb.knee, u) : undefined,
      ankle: la.ankle !== undefined ? lerp(la.ankle, lb.ankle, u) : undefined
    });

    return {
      rootX: lerp(a.rootX, b.rootX, u),
      rootY: lerp(a.rootY, b.rootY, u),
      bodyTilt: lerp(a.bodyTilt, b.bodyTilt, u),
      spine: lerp(a.spine, b.spine, u),
      chest: lerp(a.chest, b.chest, u),
      neck: lerp(a.neck, b.neck, u),
      head: lerp(a.head, b.head, u),
      headTurn: lerp(a.headTurn, b.headTurn, u),
      torsoTurn: lerp(a.torsoTurn, b.torsoTurn, u),
      eyeTargetX: lerp(a.eyeTargetX, b.eyeTargetX, u),
      eyeTargetY: lerp(a.eyeTargetY, b.eyeTargetY, u),
      eyeOpen: lerp(a.eyeOpen, b.eyeOpen, u),
      browAngle: lerp(a.browAngle, b.browAngle, u),
      browLift: lerp(a.browLift, b.browLift, u),
      mouthOpen: lerp(a.mouthOpen, b.mouthOpen, u),
      mouthSmile: lerp(a.mouthSmile, b.mouthSmile, u),
      mouthShape: u < 0.5 ? a.mouthShape : b.mouthShape,
      armL: mixLimb(a.armL, b.armL),
      armR: mixLimb(a.armR, b.armR),
      legL: mixLimb(a.legL, b.legL),
      legR: mixLimb(a.legR, b.legR),
      tail: {
        baseAngle: lerp(a.tail.baseAngle, b.tail.baseAngle, u),
        curl: lerp(a.tail.curl, b.tail.curl, u),
        swayAmp: lerp(a.tail.swayAmp, b.tail.swayAmp, u),
        swaySpeed: lerp(a.tail.swaySpeed, b.tail.swaySpeed, u)
      },
      floatAmp: lerp(a.floatAmp, b.floatAmp, u),
      auraIntensity: lerp(a.auraIntensity, b.auraIntensity, u)
    };
  }

  // --------------------------------------------------------------------------
  // 3. RIG SKELETON SOLVER CLASS
  // --------------------------------------------------------------------------
  class RigSkeleton {
    constructor(presetOrCustom = 'mahabali_hero', customOverrides = {}) {
      const base =
        typeof presetOrCustom === 'string'
          ? PROPORTION_PRESETS[presetOrCustom] || PROPORTION_PRESETS.mahabali_hero
          : presetOrCustom;

      this.props = Object.assign({}, PROPORTION_PRESETS.mahabali_hero, base, customOverrides);
    }

    /**
     * Applies living, 100% deterministic micro-motion (breathing, natural blinks,
     * divine hover, speaking head emphasis & lip-sync!) on top of any pose.
     */
    applyMicroLife(pose, t, opts = {}) {
      const p = clonePose(pose);
      const seed = opts.seed || 0;
      const breathSpeed = opts.breathSpeed || 1.85;
      const breathAmp = (opts.breathAmp ?? 1.0) * (this.props.breathAmp || 1.0);

      // 1. Organic Breathing Wave
      const breath = Math.sin(t * breathSpeed + seed);
      p.chest += breath * 1.4 * breathAmp;
      p.rootY -= breath * 2.2 * breathAmp;
      p.armL.shoulder -= breath * 1.3 * breathAmp;
      p.armR.shoulder += breath * 1.3 * breathAmp;
      p.head += Math.sin(t * (breathSpeed * 0.5) + seed + 0.9) * 1.1 * breathAmp;

      // 2. Divine Hover / Floating Motion (for Vayudev, Swarglok Apsara, flying Hanuman)
      const hoverAmp = opts.floatAmp !== undefined ? opts.floatAmp : p.floatAmp;
      if (hoverAmp > 0.01) {
        p.rootY -= Math.sin(t * 1.6 + seed) * hoverAmp * 18;
      }

      // 3. Deterministic Organic Eye Blinks (Irregular cinema timing ~3.8s - 4.7s)
      if (opts.autoBlink !== false && p.eyeOpen > 0.25) {
        const cycle = (t + seed * 1.37) % 4.3;
        const blinkDur = 0.16;
        if (cycle > 4.05 && cycle < 4.05 + blinkDur) {
          const phase = (cycle - 4.05) / blinkDur;
          const blinkVal = Math.sin(phase * Math.PI); // 0 -> 1 -> 0
          p.eyeOpen *= 1 - blinkVal;
        }
      }

      // 4. Audio-Driven Lip-Sync & Subtle Speaking Head Emphasis
      const speechVol = clamp(opts.speechVolume || 0, 0, 1);
      if (opts.lipSyncEnabled !== false && speechVol > 0.03) {
        // Combine audio volume with rapid deterministic syllable modulation
        const syllable = 0.65 + 0.35 * Math.abs(Math.sin(t * 21.5 + seed));
        p.mouthOpen = clamp(Math.max(p.mouthOpen, speechVol * syllable), 0, 1);

        // Select expressive viseme shape smoothly by harmonic wave
        const vWave = Math.sin(t * 13.3 + seed * 2.1);
        if (speechVol < 0.22) p.mouthShape = 'ee';
        else if (vWave > 0.35) p.mouthShape = 'ah';
        else if (vWave < -0.4) p.mouthShape = 'oh';
        else p.mouthShape = 'ee';

        // Subtle animated head nod & brow emphasis while delivering dialogue!
        p.head += Math.sin(t * 4.8 + seed) * 2.8 * speechVol;
        p.browLift = clamp(p.browLift + Math.sin(t * 3.1 + seed) * 0.22 * speechVol, -1, 1);
      }

      // 5. Optional 2.5D Camera Parallax Head Turn Offset
      if (opts.cameraHeadTurnOffset) {
        p.headTurn = clamp(p.headTurn + opts.cameraHeadTurnOffset, -1, 1);
      }

      return p;
    }

    /**
     * SMART CINEMA FLIP:
     * Transforms world lighting & world wind into the character's local rig space.
     * Even when facing = -1 (flipped left), Sun rim-light and flowing dupatta/hair
     * remain 100% physically faithful to the 3D world!
     */
    computeLocalEnvironment(facing = 1, lightState = null) {
      const f = facing < 0 ? -1 : 1;
      const ls = lightState || {
        keyColor: '#fff3dc',
        keyIntensity: 2.5,
        lightDirX: 0.6,
        lightDirY: 0.65,
        rimColor: '#7cb8ff',
        rimIntensity: 1.3,
        ambientColor: '#89b4ff',
        accentColor: '#ffb347',
        accentIntensity: 0.5,
        wind: { strength: 0.25, directionX: 1, turbulence: 0.15 }
      };

      const windStrength = ls.wind?.strength ?? 0.25;
      const windDirX = ls.wind?.directionX ?? 1;
      const windTurb = ls.wind?.turbulence ?? 0.15;

      return {
        facing: f,
        isFlipped: f < 0,
        // Local light X (+1 = hits character's front, -1 = hits character's back!)
        localLightX: clamp((ls.lightDirX ?? 0.5) * f, -1, 1),
        localLightY: clamp(ls.lightDirY ?? 0.6, -1, 1),
        keyColor: ls.keyColor || '#fff3dc',
        keyIntensity: ls.keyIntensity ?? 2.5,
        rimColor: ls.rimColor || '#7cb8ff',
        rimIntensity: ls.rimIntensity ?? 1.3,
        ambientColor: ls.ambientColor || '#89b4ff',
        accentColor: ls.accentColor || '#ffb347',
        accentIntensity: ls.accentIntensity ?? 0.5,
        // Local Wind X (multiplied by facing so cloth ALWAYS blows with actual 3D world wind!)
        localWindX: windDirX * windStrength * f,
        windStrength,
        windTurbulence: windTurb
      };
    }

    /**
     * Forward Kinematics (FK) Joint Solver:
     * Computes exact pixel positions & angles of EVERY bone in local rig space
     * (Origin: groundX = canvasW * 0.5, groundY = canvasH * 0.89).
     */
    solve(pose, t = 0, canvasW = 1024, canvasH = 1536, localEnv = null) {
      const P = this.props;
      const u = (canvasH / 1000) * P.scale; // Resolution-independent unit scaler
      const groundX = canvasW * 0.5;
      const groundY = canvasH * 0.89;

      // Natural standing pelvis height above ground
      const standingHipH = (P.thighLen + P.shinLen + P.footLen * 0.32) * u;
      const pelvisX = groundX + (pose.rootX || 0) * u;
      const pelvisY = groundY - standingHipH + (pose.rootY || 0) * u;

      // Helper: Upward bone segment (0 deg = straight UP, + deg = lean forward +X)
      const stepUp = (x0, y0, len, angleDeg) => {
        const rad = angleDeg * DEG2RAD;
        return {
          x: x0 + Math.sin(rad) * len,
          y: y0 - Math.cos(rad) * len,
          angle: angleDeg
        };
      };

      // Helper: Downward limb segment (0 deg = straight DOWN, + deg = swing forward +X)
      const stepDown = (x0, y0, len, angleDeg) => {
        const rad = angleDeg * DEG2RAD;
        return {
          x: x0 + Math.sin(rad) * len,
          y: y0 + Math.cos(rad) * len,
          angle: angleDeg
        };
      };

      const pelvis = { x: pelvisX, y: pelvisY, angle: pose.bodyTilt || 0 };

      // 1. Torso Chain (Pelvis -> Spine -> Chest -> Neck -> Head)
      const spineAngle = pelvis.angle + (pose.spine || 0);
      const spine = stepUp(pelvis.x, pelvis.y, P.spineLen * u, spineAngle);

      const chestAngle = spineAngle + (pose.chest || 0);
      const chest = stepUp(spine.x, spine.y, P.chestLen * u, chestAngle);

      const neckAngle = chestAngle + (pose.neck || 0);
      const neck = stepUp(chest.x, chest.y, P.neckLen * u, neckAngle);

      const headAngle = neckAngle + (pose.head || 0);
      const headCenter = stepUp(neck.x, neck.y, P.headRadius * 0.92 * u, headAngle);
      headCenter.radius = P.headRadius * u;

      // 2. Shoulder Sockets (2.5D perspective parallax controlled by torsoTurn!)
      const turn = clamp(pose.torsoTurn ?? 0.2, -1, 1);
      const halfShoulder = P.shoulderWidth * 0.5 * u;
      // Far shoulder shifts slightly inward + forward; Near shoulder shifts back in 3/4 view
      const chestRad = chestAngle * DEG2RAD;
      const perpX = Math.cos(chestRad);
      const perpY = Math.sin(chestRad);

      const shoulderOffsetL = halfShoulder * (0.48 + (1 - Math.abs(turn)) * 0.45);
      const shoulderOffsetR = -halfShoulder * (0.42 + (1 - Math.abs(turn)) * 0.48);

      const shoulderL = {
        x: chest.x + perpX * shoulderOffsetL,
        y: chest.y + perpY * shoulderOffsetL + 10 * u
      };
      const shoulderR = {
        x: chest.x + perpX * shoulderOffsetR,
        y: chest.y + perpY * shoulderOffsetR + 12 * u
      };

      // 3. Arms FK (Shoulder -> Elbow -> Wrist -> HandTip)
      const solveArm = (socket, armPose) => {
        const sAng = (armPose?.shoulder || 0) + chestAngle * 0.35;
        const elbow = stepDown(socket.x, socket.y, P.upperArmLen * u, sAng);
        const eAng = sAng + (armPose?.elbow || 0);
        const wrist = stepDown(elbow.x, elbow.y, P.forearmLen * u, eAng);
        const wAng = eAng + (armPose?.wrist || 0);
        const tip = stepDown(wrist.x, wrist.y, P.handLen * u, wAng);
        return {
          shoulder: { x: socket.x, y: socket.y, angle: sAng },
          elbow,
          wrist,
          tip,
          hand: armPose?.hand || 'relaxed'
        };
      };

      const armL = solveArm(shoulderL, pose.armL);
      const armR = solveArm(shoulderR, pose.armR);

      // 4. Hips & Legs FK (Hip -> Knee -> Ankle -> Toe)
      const halfHip = P.hipWidth * 0.42 * u;
      const hipL = { x: pelvis.x + halfHip * 0.55, y: pelvis.y + 8 * u };
      const hipR = { x: pelvis.x - halfHip * 0.55, y: pelvis.y + 10 * u };

      const solveLeg = (socket, legPose) => {
        const tAng = legPose?.thigh || 0;
        const knee = stepDown(socket.x, socket.y, P.thighLen * u, tAng);
        const kAng = tAng + (legPose?.knee || 0);
        const ankle = stepDown(knee.x, knee.y, P.shinLen * u, kAng);
        const fAng = 88 + (legPose?.ankle || 0); // Foot points forward (~90 deg from down)
        const toe = stepDown(ankle.x, ankle.y, P.footLen * u, fAng);
        return {
          hip: { x: socket.x, y: socket.y, angle: tAng },
          knee,
          ankle,
          toe
        };
      };

      const legL = solveLeg(hipL, pose.legL);
      const legR = solveLeg(hipR, pose.legR);

      // 5. Multi-Segment Articulated Vanar Tail (Optional)
      const tailPoints = [];
      if (P.hasTail && P.tailSegs > 0) {
        const windForce = localEnv ? localEnv.localWindX * 14 : 3;
        const baseAng = pose.tail?.baseAngle ?? -125;
        const curl = pose.tail?.curl ?? 24;
        const swayAmp = pose.tail?.swayAmp ?? 7;
        const swaySpeed = pose.tail?.swaySpeed ?? 1.8;

        let tx = pelvis.x - halfHip * 0.9;
        let ty = pelvis.y + 4 * u;
        let curAng = baseAng;
        tailPoints.push({ x: tx, y: ty, angle: curAng });

        for (let i = 1; i <= P.tailSegs; i++) {
          const wave = Math.sin(t * swaySpeed - i * 0.65) * swayAmp * (i / P.tailSegs);
          curAng += curl * 0.85 + wave + windForce * 0.35;
          const next = stepDown(tx, ty, P.tailSegLen * u, curAng);
          tailPoints.push(next);
          tx = next.x;
          ty = next.y;
        }
      }

      return {
        unit: u,
        ground: { x: groundX, y: groundY },
        pelvis,
        spine,
        chest,
        neck,
        head: headCenter,
        armL,
        armR,
        legL,
        legR,
        tail: tailPoints,
        pose,
        props: P,
        env: localEnv
      };
    }

    /**
     * Deterministic Secondary Cloth / Hair / Pallu / Sash Wind Physics Chain!
     * Returns array of smooth curve points [{x, y}, ...] reacting naturally to 3D World Wind!
     */
    solveClothChain(anchorX, anchorY, segments, segLen, opts = {}) {
      const t = opts.t || 0;
      const localWindX = opts.localWindX ?? 0.35;
      const windTurbulence = opts.turbulence ?? 0.2;
      const gravity = opts.gravity ?? 1.0;
      const stiffness = opts.stiffness ?? 0.25;
      const phase = opts.phase || 0;
      const waveFreq = opts.waveFreq || 3.4;

      const pts = [{ x: anchorX, y: anchorY }];
      let x = anchorX;
      let y = anchorY;

      // Base hang direction blends gravity (+Y) and horizontal wind (+X or -X)
      const windMag = Math.abs(localWindX);
      const baseAngle = Math.atan2(localWindX * 1.45, Math.max(0.25, gravity));

      for (let i = 1; i <= segments; i++) {
        const frac = i / segments;
        // Traveling wave increases gracefully from anchor to loose cloth tip
        const flutter =
          Math.sin(t * (waveFreq + windMag * 3.8) - i * 0.72 + phase) *
          (0.14 + windMag * 0.42 + windTurbulence * 0.25) *
          frac;
        const secondaryRipple =
          Math.cos(t * (waveFreq * 1.85) - i * 1.25 + phase * 1.7) *
          (0.06 + windTurbulence * 0.16) *
          frac;

        const segAngle = lerp(0, baseAngle, 1 - stiffness * (1 - frac)) + flutter + secondaryRipple;
        x += Math.sin(segAngle) * segLen;
        y += Math.cos(segAngle) * segLen;
        pts.push({ x, y });
      }

      return pts;
    }

    /**
     * Diagnostic Bone Visualizer (Toggleable in studio_lab.html to inspect joints & rig!)
     */
    drawDebugBones(ctx, joints) {
      if (!ctx || !joints) return;
      ctx.save();

      const drawBone = (a, b, color = '#00f5d4', width = 5) => {
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      };

      const drawJoint = (pt, r = 7, color = '#ffd166') => {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#0b1020';
        ctx.lineWidth = 2;
        ctx.stroke();
      };

      // Ground reference line
      ctx.strokeStyle = 'rgba(255, 209, 102, 0.55)';
      ctx.lineWidth = 3;
      ctx.setLineDash([12, 8]);
      ctx.beginPath();
      ctx.moveTo(joints.ground.x - 260, joints.ground.y);
      ctx.lineTo(joints.ground.x + 260, joints.ground.y);
      ctx.stroke();
      ctx.setLineDash([]);

      // Back limbs (cool violet)
      drawBone(joints.legL.hip, joints.legL.knee, '#9b5de5', 6);
      drawBone(joints.legL.knee, joints.legL.ankle, '#9b5de5', 5);
      drawBone(joints.legL.ankle, joints.legL.toe, '#9b5de5', 4);
      drawBone(joints.armL.shoulder, joints.armL.elbow, '#9b5de5', 5);
      drawBone(joints.armL.elbow, joints.armL.wrist, '#9b5de5', 4);
      drawBone(joints.armL.wrist, joints.armL.tip, '#c77dff', 3);

      // Tail chain (warm coral)
      if (joints.tail && joints.tail.length > 1) {
        for (let i = 0; i < joints.tail.length - 1; i++) {
          drawBone(joints.tail[i], joints.tail[i + 1], '#ff7b54', 5 - i * 0.4);
        }
      }

      // Central spine (gold)
      drawBone(joints.pelvis, joints.spine, '#ffd166', 8);
      drawBone(joints.spine, joints.chest, '#ffd166', 8);
      drawBone(joints.chest, joints.neck, '#ffd166', 6);
      drawBone(joints.neck, joints.head, '#ffd166', 5);

      // Head guide ring
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(joints.head.x, joints.head.y, joints.head.radius, 0, Math.PI * 2);
      ctx.stroke();

      // Front limbs (cyan)
      drawBone(joints.legR.hip, joints.legR.knee, '#00f5d4', 6);
      drawBone(joints.legR.knee, joints.legR.ankle, '#00f5d4', 5);
      drawBone(joints.legR.ankle, joints.legR.toe, '#00f5d4', 4);
      drawBone(joints.armR.shoulder, joints.armR.elbow, '#00f5d4', 5);
      drawBone(joints.armR.elbow, joints.armR.wrist, '#00f5d4', 4);
      drawBone(joints.armR.wrist, joints.armR.tip, '#72efdd', 3);

      // Joints
      [
        joints.pelvis, joints.spine, joints.chest, joints.neck, joints.head,
        joints.armL.shoulder, joints.armL.elbow, joints.armL.wrist,
        joints.armR.shoulder, joints.armR.elbow, joints.armR.wrist,
        joints.legL.hip, joints.legL.knee, joints.legL.ankle,
        joints.legR.hip, joints.legR.knee, joints.legR.ankle
      ].forEach((pt) => drawJoint(pt));

      ctx.restore();
    }
  }

  STUDIO.PROPORTION_PRESETS = PROPORTION_PRESETS;
  STUDIO.createDefaultPose = createDefaultPose;
  STUDIO.clonePose = clonePose;
  STUDIO.mergePose = mergePose;
  STUDIO.blendPoses = blendPoses;
  STUDIO.RigSkeleton = RigSkeleton;
  STUDIO.modules.skeleton = RigSkeleton;

  STUDIO.log('📦 Module Loaded: core/rig_skeleton.js (Universal FK + Cloth Physics + Smart Flip)');
})(window);