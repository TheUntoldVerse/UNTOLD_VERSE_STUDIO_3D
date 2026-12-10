/**
 * ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO v5.0
 * FILE 2: core/camera_rig.js
 * ----------------------------------------------------------------------------
 * 3D Cinema Camera Director:
 *  - Deterministic Keyframe Shot Interpolation (Dolly, Crane, Truck, Orbit Arc)
 *  - 9 Built-In Mythological Cinema Shot Presets
 *  - Deterministic Handheld Breathing Sway & Timed Impact Shakes (MP4 Safe!)
 *  - Dual Format Auto-Framing (16:9 Long <-> 9:16 Short Safe Pull-Back)
 *  - Built-In Tablet Touch / Mouse Orbit-Zoom-Pan Inspector (for studio_lab!)
 * ============================================================================
 */
(function (global) {
  'use strict';

  const STUDIO = (global.UNTOLD_STUDIO = global.UNTOLD_STUDIO || {});
  STUDIO.modules = STUDIO.modules || {};

  // --------------------------------------------------------------------------
  // 1. CINEMA EASING CURVES (100% Deterministic)
  // --------------------------------------------------------------------------
  const EASING = {
    linear: (t) => t,
    easeInQuad: (t) => t * t,
    easeOutQuad: (t) => t * (2 - t),
    easeInOutQuad: (t) => (t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t),
    easeInCubic: (t) => t * t * t,
    easeOutCubic: (t) => --t * t * t + 1,
    easeInOutCubic: (t) =>
      t < 0.5 ? 4 * t * t * t : (t - 1) * (2 * t - 2) * (2 * t - 2) + 1,
    easeOutQuart: (t) => 1 - Math.pow(1 - t, 4),
    easeInOutQuart: (t) =>
      t < 0.5 ? 8 * Math.pow(t, 4) : 1 - Math.pow(-2 * t + 2, 4) / 2,
    easeOutExpo: (t) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t)),
    // Slow mysterious start -> steady build -> majestic settle
    cinematicDrift: (t) => {
      const s = t * t * (3 - 2 * t);
      return t * 0.35 + s * 0.65;
    },
    // Gentle anticipation -> powerful heroic push
    dramaticPush: (t) => {
      return t < 0.3
        ? (t / 0.3) * 0.12
        : 0.12 + 0.88 * (1 - Math.pow(1 - (t - 0.3) / 0.7, 3));
    }
  };

  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  // Deterministic organic 1D noise (zero Math.random -> 100% reproducible MP4 frames!)
  function organicNoise(t, seed = 0) {
    return (
      Math.sin(t * 1.37 + seed) * 0.52 +
      Math.sin(t * 2.83 + seed * 1.9 + 1.4) * 0.31 +
      Math.cos(t * 5.17 + seed * 3.1 + 2.7) * 0.17
    );
  }

  function highFreqShake(t, freq = 26, seed = 0) {
    return (
      Math.sin(t * freq + seed) * 0.55 +
      Math.cos(t * freq * 1.47 + seed * 2.3) * 0.3 +
      Math.sin(t * freq * 2.13 + seed * 4.1) * 0.15
    );
  }

  // --------------------------------------------------------------------------
  // 2. MYTHOLOGICAL CINEMA SHOT PRESETS (Fast Episode Directing!)
  // --------------------------------------------------------------------------
  const SHOT_PRESETS = {
    wide_establish: (focus = [0, 2.0, 0]) => ({
      from: { pos: [focus[0] - 1.4, focus[1] + 2.0, focus[2] + 13.5], target: [focus[0], focus[1] + 0.4, focus[2]], fov: 44, roll: 0 },
      to:   { pos: [focus[0] + 1.2, focus[1] + 1.6, focus[2] + 11.2], target: [focus[0], focus[1] + 0.2, focus[2]], fov: 42, roll: 0 },
      easing: 'cinematicDrift',
      handheld: 0.08,
      portraitPullBack: 2.2
    }),

    crane_reveal: (focus = [0, 2.0, 0]) => ({
      from: { pos: [focus[0], focus[1] - 0.6, focus[2] + 9.2], target: [focus[0], focus[1] - 0.2, focus[2]], fov: 45, roll: 0 },
      to:   { pos: [focus[0] + 0.8, focus[1] + 3.4, focus[2] + 11.5], target: [focus[0], focus[1] + 0.6, focus[2]], fov: 42, roll: 0 },
      easing: 'easeInOutCubic',
      handheld: 0.06,
      portraitPullBack: 1.8
    }),

    hero_push_in: (focus = [0, 2.2, 0]) => ({
      from: { pos: [focus[0] + 0.3, focus[1] + 0.3, focus[2] + 7.8], target: [focus[0], focus[1], focus[2]], fov: 42, roll: 0 },
      to:   { pos: [focus[0] + 0.1, focus[1] + 0.35, focus[2] + 4.9], target: [focus[0], focus[1] + 0.25, focus[2]], fov: 36, roll: 0 },
      easing: 'dramaticPush',
      handheld: 0.12,
      portraitPullBack: 1.1
    }),

    close_up_emotion: (focus = [0, 2.6, 0]) => ({
      from: { pos: [focus[0] - 0.25, focus[1] + 0.15, focus[2] + 4.2], target: [focus[0], focus[1] + 0.05, focus[2]], fov: 35, roll: 0 },
      to:   { pos: [focus[0] + 0.18, focus[1] + 0.12, focus[2] + 3.5], target: [focus[0], focus[1] + 0.08, focus[2]], fov: 33, roll: 0 },
      easing: 'cinematicDrift',
      handheld: 0.16,
      portraitPullBack: 0.6
    }),

    low_angle_divine: (focus = [0, 2.1, 0]) => ({
      from: { pos: [focus[0] - 0.6, focus[1] - 1.25, focus[2] + 7.2], target: [focus[0], focus[1] + 0.6, focus[2]], fov: 46, roll: -0.6 },
      to:   { pos: [focus[0] + 0.4, focus[1] - 0.95, focus[2] + 5.8], target: [focus[0], focus[1] + 0.85, focus[2]], fov: 42, roll: 0.4 },
      easing: 'easeInOutQuad',
      handheld: 0.1,
      portraitPullBack: 1.3
    }),

    orbit_arc_left: (focus = [0, 2.0, 0]) => ({
      orbit: {
        center: [focus[0], focus[1], focus[2]],
        radiusStart: 7.4,
        radiusEnd: 6.8,
        angleStartDeg: 18,
        angleEndDeg: -18,
        heightStart: 0.45,
        heightEnd: 0.65
      },
      from: { fov: 42, roll: 0 },
      to:   { fov: 40, roll: 0 },
      easing: 'easeInOutCubic',
      handheld: 0.09,
      portraitPullBack: 1.4
    }),

    orbit_arc_right: (focus = [0, 2.0, 0]) => ({
      orbit: {
        center: [focus[0], focus[1], focus[2]],
        radiusStart: 7.4,
        radiusEnd: 6.8,
        angleStartDeg: -18,
        angleEndDeg: 18,
        heightStart: 0.45,
        heightEnd: 0.65
      },
      from: { fov: 42, roll: 0 },
      to:   { fov: 40, roll: 0 },
      easing: 'easeInOutCubic',
      handheld: 0.09,
      portraitPullBack: 1.4
    }),

    epic_pull_back: (focus = [0, 2.0, 0]) => ({
      from: { pos: [focus[0], focus[1] + 0.4, focus[2] + 4.8], target: [focus[0], focus[1] + 0.2, focus[2]], fov: 38, roll: 0 },
      to:   { pos: [focus[0], focus[1] + 2.4, focus[2] + 13.8], target: [focus[0], focus[1] + 0.5, focus[2]], fov: 46, roll: 0 },
      easing: 'easeOutQuart',
      handheld: 0.07,
      portraitPullBack: 2.0
    }),

    over_shoulder_ocean: (focus = [0, 2.0, 0]) => ({
      from: { pos: [focus[0] - 1.3, focus[1] + 0.75, focus[2] + 4.2], target: [focus[0] + 0.8, focus[1] + 0.4, focus[2] - 12], fov: 44, roll: 0 },
      to:   { pos: [focus[0] - 0.8, focus[1] + 0.95, focus[2] + 3.6], target: [focus[0] + 0.5, focus[1] + 0.55, focus[2] - 14], fov: 42, roll: 0 },
      easing: 'cinematicDrift',
      handheld: 0.11,
      portraitPullBack: 1.0
    })
  };

  // --------------------------------------------------------------------------
  // 3. CAMERA RIG CLASS
  // --------------------------------------------------------------------------
  class CameraRig {
    constructor(engine) {
      if (!engine || !engine.camera || !engine.THREE) {
        throw new Error('CameraRig requires an initialized Engine3D instance!');
      }

      this.engine = engine;
      this.THREE = engine.THREE;
      this.camera = engine.camera;

      // Operating mode: 'director' | 'orbit_lab' | 'static'
      this.mode = 'director';

      // Active Director Shot
      this.currentShot = null;

      // Active Timed Impact Shakes: [{ startTime, duration, intensity, frequency }]
      this.shakes = [];

      // Smooth Lab Inspector Spherical Orbit State (used in studio_lab.html!)
      this.lab = {
        target: new this.THREE.Vector3(0, 1.85, 0),
        azimuthDeg: 0,      // horizontal angle around target (-180..180)
        elevationDeg: 8,    // vertical tilt (-25..75)
        distance: 7.5,      // zoom distance (1.2 = 400% face close-up, 28 = wide world)
        minDistance: 1.15,
        maxDistance: 32.0,
        fov: 42,
        damping: 0.18,
        // Smoothed actual values
        _curAz: 0,
        _curEl: 8,
        _curDist: 7.5,
        _curTarget: new this.THREE.Vector3(0, 1.85, 0)
      };

      // Temp reusable vectors (Zero GC stutter at 60fps!)
      this._pos = new this.THREE.Vector3();
      this._target = new this.THREE.Vector3();
      this._dir = new this.THREE.Vector3();
      this._right = new this.THREE.Vector3();
      this._up = new this.THREE.Vector3(0, 1, 0);

      // Bound Touch/Pointer listeners reference
      this._boundCanvas = null;
      this._unbindHandlers = null;

      // Default gentle establishing shot
      this.applyPreset('hero_push_in', { startTime: 0, duration: 8, focus: [0, 1.9, 0] });

      // Attach onto global studio registry
      STUDIO.modules.cameraRig = this;
      STUDIO.log('🎥 Module Ready: core/camera_rig.js (Director + Tablet Touch Orbit)');
    }

    // ------------------------------------------------------------------------
    // MODE & SHOT CONTROL API
    // ------------------------------------------------------------------------
    setMode(mode = 'director') {
      this.mode = mode;
      if (this._boundCanvas) {
        this._boundCanvas.style.touchAction = mode === 'orbit_lab' ? 'none' : 'auto';
      }
      STUDIO.emit('camera:mode', { mode });
    }

    /**
     * Load a custom shot configuration for the active timeline segment.
     */
    setShot(shotConfig = {}) {
      this.mode = 'director';
      this.currentShot = Object.assign(
        {
          startTime: 0,
          duration: 5,
          easing: 'easeInOutCubic',
          handheld: 0.08,
          portraitPullBack: 1.4,
          portraitYOffset: 0.0,
          from: { pos: [0, 2.2, 8.5], target: [0, 1.8, 0], fov: 42, roll: 0 },
          to:   { pos: [0, 2.2, 7.2], target: [0, 1.8, 0], fov: 40, roll: 0 }
        },
        shotConfig
      );
      return this.currentShot;
    }

    /**
     * Apply one of the 9 built-in Mythological Cinema Presets.
     */
    applyPreset(presetName, options = {}) {
      const factory = SHOT_PRESETS[presetName] || SHOT_PRESETS.hero_push_in;
      const focus = options.focus || [0, 1.9, 0];
      const base = factory(focus);
      return this.setShot(
        Object.assign(base, options, {
          presetName
        })
      );
    }

    /**
     * Trigger a deterministic impact shake (e.g., ocean crash, wind gust, Vajra strike).
     */
    addShake(startTime, intensity = 0.25, duration = 0.65, frequency = 28) {
      this.shakes.push({ startTime, intensity, duration, frequency });
    }

    clearShakes() {
      this.shakes.length = 0;
    }

    /**
     * Set Lab Inspector Orbit framing directly (e.g. "Face 400% Zoom" / "Full Body" / "Wide World" buttons)
     */
    setLabView({ azimuthDeg, elevationDeg, distance, target, fov, instant = false } = {}) {
      if (azimuthDeg !== undefined) this.lab.azimuthDeg = azimuthDeg;
      if (elevationDeg !== undefined) this.lab.elevationDeg = clamp(elevationDeg, -30, 78);
      if (distance !== undefined) this.lab.distance = clamp(distance, this.lab.minDistance, this.lab.maxDistance);
      if (fov !== undefined) this.lab.fov = clamp(fov, 18, 75);
      if (target && Array.isArray(target)) {
        this.lab.target.set(target[0], target[1], target[2]);
      }
      if (instant) {
        this.lab._curAz = this.lab.azimuthDeg;
        this.lab._curEl = this.lab.elevationDeg;
        this.lab._curDist = this.lab.distance;
        this.lab._curTarget.copy(this.lab.target);
      }
    }

    // ------------------------------------------------------------------------
    // PER-FRAME UPDATE (Called automatically by Engine3D.renderAt(t))
    // ------------------------------------------------------------------------
    update(t, dt, engine) {
      if (this.mode === 'static') return;

      const isShort = engine && engine.aspectMode === '9:16';

      if (this.mode === 'orbit_lab') {
        this._updateLabOrbit(isShort);
        return;
      }

      if (this.mode === 'director' && this.currentShot) {
        this._updateDirectorShot(t, isShort);
      }
    }

    _updateDirectorShot(t, isShort) {
      const s = this.currentShot;
      const dur = Math.max(0.001, s.duration || 5);
      const rawU = clamp((t - (s.startTime || 0)) / dur, 0, 1);
      const easeFn = EASING[s.easing] || EASING.easeInOutCubic;
      const u = easeFn(rawU);

      // 1. Base Position & Target (Polar Orbit OR Linear/Keyframed Pos)
      if (s.orbit) {
        const o = s.orbit;
        const c = o.center || [0, 1.9, 0];
        const angleRad = (lerp(o.angleStartDeg ?? -18, o.angleEndDeg ?? 18, u) * Math.PI) / 180;
        const radius = lerp(o.radiusStart ?? 7.5, o.radiusEnd ?? 7.0, u);
        const hOff = lerp(o.heightStart ?? 0.4, o.heightEnd ?? 0.6, u);

        this._target.set(c[0], c[1], c[2]);
        this._pos.set(
          c[0] + Math.sin(angleRad) * radius,
          c[1] + hOff,
          c[2] + Math.cos(angleRad) * radius
        );
      } else {
        const fp = s.from?.pos || [0, 2.2, 8.5];
        const tp = s.to?.pos || fp;
        const ft = s.from?.target || [0, 1.8, 0];
        const tt = s.to?.target || ft;

        this._pos.set(lerp(fp[0], tp[0], u), lerp(fp[1], tp[1], u), lerp(fp[2], tp[2], u));
        this._target.set(lerp(ft[0], tt[0], u), lerp(ft[1], tt[1], u), lerp(ft[2], tt[2], u));
      }

      // 2. Smart Dual-Format Compensation (9:16 Shorts Safe Pull-Back)
      let baseFov = lerp(s.from?.fov ?? 42, s.to?.fov ?? 42, u);
      if (isShort) {
        const pullBack = s.portraitPullBack !== undefined ? s.portraitPullBack : 1.4;
        // Pull back smoothly along camera-to-target ray so framing stays balanced
        this._dir.subVectors(this._pos, this._target).normalize();
        this._pos.addScaledVector(this._dir, pullBack);
        if (s.portraitYOffset) {
          this._pos.y += s.portraitYOffset;
          this._target.y += s.portraitYOffset;
        }
        // Slightly widen vertical FOV for portrait mobile immersion
        baseFov = Math.min(64, baseFov + 12);
      }

      // 3. Deterministic Handheld Cinema Breathing Sway
      const hh = s.handheld || 0;
      if (hh > 0.001) {
        const nx = organicNoise(t * 0.85, 1.1) * 0.09 * hh;
        const ny = organicNoise(t * 0.72, 4.7) * 0.07 * hh;
        const tnx = organicNoise(t * 0.65, 9.2) * 0.05 * hh;
        const tny = organicNoise(t * 0.58, 13.5) * 0.04 * hh;
        this._pos.x += nx;
        this._pos.y += ny;
        this._target.x += tnx;
        this._target.y += tny;
      }

      // 4. Deterministic Impact Shakes (Shot-level + Global Triggered Shakes)
      let shakeX = 0;
      let shakeY = 0;
      let shakeRollDeg = 0;

      const applyOneShake = (sh) => {
        if (!sh || !sh.intensity) return;
        const elapsed = t - (sh.startTime ?? s.startTime ?? 0);
        const shDur = Math.max(0.05, sh.duration || 0.6);
        if (elapsed >= 0 && elapsed <= shDur) {
          const decay = Math.pow(1 - elapsed / shDur, 2);
          const amp = sh.intensity * decay;
          const freq = sh.frequency || 26;
          shakeX += highFreqShake(t, freq, 2.1) * amp;
          shakeY += highFreqShake(t, freq * 1.13, 7.8) * amp * 0.85;
          shakeRollDeg += highFreqShake(t, freq * 0.7, 15.3) * amp * 3.8;
        }
      };

      if (s.shake) applyOneShake(s.shake);
      for (let i = 0; i < this.shakes.length; i++) {
        applyOneShake(this.shakes[i]);
      }

      this._pos.x += shakeX;
      this._pos.y += shakeY;
      this._target.x += shakeX * 0.45;
      this._target.y += shakeY * 0.45;

      // 5. Commit to Three.js PerspectiveCamera
      this.camera.position.copy(this._pos);
      this.camera.lookAt(this._target);

      const rollDeg = lerp(s.from?.roll ?? 0, s.to?.roll ?? 0, u) + shakeRollDeg;
      if (Math.abs(rollDeg) > 0.001) {
        this.camera.rotateZ((rollDeg * Math.PI) / 180);
      }

      if (Math.abs(this.camera.fov - baseFov) > 0.01) {
        this.camera.fov = baseFov;
        this.camera.updateProjectionMatrix();
      }
    }

    _updateLabOrbit(isShort) {
      const L = this.lab;
      // Smooth exponential damping during interactive dragging
      const k = this.engine.isExporting ? 1.0 : L.damping;
      L._curAz = lerp(L._curAz, L.azimuthDeg, k);
      L._curEl = lerp(L._curEl, L.elevationDeg, k);
      L._curDist = lerp(L._curDist, L.distance, k);
      L._curTarget.lerp(L.target, k);

      const az = (L._curAz * Math.PI) / 180;
      const el = (L._curEl * Math.PI) / 180;
      const dist = isShort ? L._curDist * 1.18 : L._curDist;

      this._pos.set(
        L._curTarget.x + Math.sin(az) * Math.cos(el) * dist,
        L._curTarget.y + Math.sin(el) * dist,
        L._curTarget.z + Math.cos(az) * Math.cos(el) * dist
      );

      this.camera.position.copy(this._pos);
      this.camera.lookAt(L._curTarget);

      const targetFov = isShort ? Math.min(62, L.fov + 12) : L.fov;
      if (Math.abs(this.camera.fov - targetFov) > 0.01) {
        this.camera.fov = targetFov;
        this.camera.updateProjectionMatrix();
      }
    }

    // ------------------------------------------------------------------------
    // 2.5D ACTOR VIEW-ANGLE HELPER (Keeps 2.5D Characters Never Looking Flat!)
    // ------------------------------------------------------------------------
    /**
     * Returns horizontal viewing angle in degrees between camera and actor's front (+Z).
     * Used by Actor3D for soft billboarding & 2.5D head-turn parallax!
     */
    getRelativeAzimuthDeg(actorPos) {
      const dx = this.camera.position.x - actorPos.x;
      const dz = this.camera.position.z - actorPos.z;
      return (Math.atan2(dx, dz) * 180) / Math.PI;
    }

    // ------------------------------------------------------------------------
    // TABLET TOUCH & MOUSE ORBIT INSPECTOR (Works Directly on Output Canvas!)
    // ------------------------------------------------------------------------
    bindTouchOrbit(canvasEl) {
      this.unbindTouchOrbit();
      if (!canvasEl) return;

      this._boundCanvas = canvasEl;
      if (this.mode === 'orbit_lab') {
        canvasEl.style.touchAction = 'none';
      }

      let isDragging = false;
      let isPanning = false;
      let lastX = 0;
      let lastY = 0;
      let lastPinchDist = 0;
      let lastTapTime = 0;

      const triggerRender = () => {
        if (!this.engine.isPlaying) {
          this.engine.renderAt(this.engine.time);
        }
      };

      const applyPan = (dx, dy) => {
        const panSpeed = this.lab.distance * 0.0018;
        // Camera right vector on XZ plane
        const az = (this.lab.azimuthDeg * Math.PI) / 180;
        const rightX = Math.cos(az);
        const rightZ = -Math.sin(az);
        this.lab.target.x -= dx * panSpeed * rightX;
        this.lab.target.z -= dx * panSpeed * rightZ;
        this.lab.target.y = clamp(this.lab.target.y + dy * panSpeed, -2.0, 12.0);
      };

      // --- Mouse Events (PC / Tablet Stylus / Trackpad) ---
      const onMouseDown = (e) => {
        if (this.mode !== 'orbit_lab') return;
        isDragging = true;
        isPanning = e.button === 2 || e.shiftKey;
        lastX = e.clientX;
        lastY = e.clientY;
      };

      const onMouseMove = (e) => {
        if (!isDragging || this.mode !== 'orbit_lab') return;
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        lastX = e.clientX;
        lastY = e.clientY;

        if (isPanning) {
          applyPan(dx, dy);
        } else {
          this.lab.azimuthDeg -= dx * 0.38;
          this.lab.elevationDeg = clamp(this.lab.elevationDeg + dy * 0.28, -25, 75);
        }
        triggerRender();
      };

      const onMouseUp = () => {
        isDragging = false;
        isPanning = false;
      };

      const onWheel = (e) => {
        if (this.mode !== 'orbit_lab') return;
        e.preventDefault();
        const factor = e.deltaY > 0 ? 1.09 : 0.91;
        this.lab.distance = clamp(this.lab.distance * factor, this.lab.minDistance, this.lab.maxDistance);
        triggerRender();
      };

      const onContextMenu = (e) => {
        if (this.mode === 'orbit_lab') e.preventDefault();
      };

      // --- Multi-Touch Events (Android Tablet / Xiaomi Pad 6 Chrome!) ---
      const getTouchDist = (t1, t2) => Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);

      const onTouchStart = (e) => {
        if (this.mode !== 'orbit_lab') return;
        if (e.touches.length === 1) {
          // Double-tap resets framing smoothly
          const now = performance.now();
          if (now - lastTapTime < 280) {
            this.setLabView({ azimuthDeg: 0, elevationDeg: 8, distance: 7.5, target: [0, 1.85, 0] });
            triggerRender();
            lastTapTime = 0;
            return;
          }
          lastTapTime = now;
          isDragging = true;
          isPanning = false;
          lastX = e.touches[0].clientX;
          lastY = e.touches[0].clientY;
        } else if (e.touches.length === 2) {
          isDragging = false;
          isPanning = true;
          lastPinchDist = getTouchDist(e.touches[0], e.touches[1]);
          lastX = (e.touches[0].clientX + e.touches[1].clientX) * 0.5;
          lastY = (e.touches[0].clientY + e.touches[1].clientY) * 0.5;
        }
      };

      const onTouchMove = (e) => {
        if (this.mode !== 'orbit_lab') return;
        e.preventDefault();

        if (e.touches.length === 1 && isDragging) {
          const dx = e.touches[0].clientX - lastX;
          const dy = e.touches[0].clientY - lastY;
          lastX = e.touches[0].clientX;
          lastY = e.touches[0].clientY;

          this.lab.azimuthDeg -= dx * 0.42;
          this.lab.elevationDeg = clamp(this.lab.elevationDeg + dy * 0.32, -25, 75);
          triggerRender();
        } else if (e.touches.length === 2) {
          const dist = getTouchDist(e.touches[0], e.touches[1]);
          if (lastPinchDist > 5) {
            const ratio = lastPinchDist / dist;
            this.lab.distance = clamp(this.lab.distance * ratio, this.lab.minDistance, this.lab.maxDistance);
          }
          lastPinchDist = dist;

          const cx = (e.touches[0].clientX + e.touches[1].clientX) * 0.5;
          const cy = (e.touches[0].clientY + e.touches[1].clientY) * 0.5;
          applyPan(cx - lastX, cy - lastY);
          lastX = cx;
          lastY = cy;
          triggerRender();
        }
      };

      const onTouchEnd = (e) => {
        if (e.touches.length === 0) {
          isDragging = false;
          isPanning = false;
        } else if (e.touches.length === 1) {
          isDragging = true;
          isPanning = false;
          lastX = e.touches[0].clientX;
          lastY = e.touches[0].clientY;
        }
      };

      canvasEl.addEventListener('mousedown', onMouseDown);
      global.addEventListener('mousemove', onMouseMove);
      global.addEventListener('mouseup', onMouseUp);
      canvasEl.addEventListener('wheel', onWheel, { passive: false });
      canvasEl.addEventListener('contextmenu', onContextMenu);
      canvasEl.addEventListener('touchstart', onTouchStart, { passive: true });
      canvasEl.addEventListener('touchmove', onTouchMove, { passive: false });
      canvasEl.addEventListener('touchend', onTouchEnd, { passive: true });

      this._unbindHandlers = () => {
        canvasEl.removeEventListener('mousedown', onMouseDown);
        global.removeEventListener('mousemove', onMouseMove);
        global.removeEventListener('mouseup', onMouseUp);
        canvasEl.removeEventListener('wheel', onWheel);
        canvasEl.removeEventListener('contextmenu', onContextMenu);
        canvasEl.removeEventListener('touchstart', onTouchStart);
        canvasEl.removeEventListener('touchmove', onTouchMove);
        canvasEl.removeEventListener('touchend', onTouchEnd);
        canvasEl.style.touchAction = 'auto';
      };

      STUDIO.log('👆 Tablet Touch & Mouse Orbit bound to Preview Canvas.');
    }

    unbindTouchOrbit() {
      if (this._unbindHandlers) {
        this._unbindHandlers();
        this._unbindHandlers = null;
      }
      this._boundCanvas = null;
    }
  }

  STUDIO.EASING = EASING;
  STUDIO.SHOT_PRESETS = SHOT_PRESETS;
  STUDIO.CameraRig = CameraRig;

  STUDIO.log('📦 Module Loaded: core/camera_rig.js');
})(window);
