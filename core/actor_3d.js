/**
 * ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO v5.0
 * FILE 6: core/actor_3d.js
 * ----------------------------------------------------------------------------
 * THE HD-2.5D BRIDGE:
 *  - Projects Ultra-Detailed 2D Rigged Character Canvases into Real 3D Three.js
 *    World Space with crisp SRGB CanvasTexture + Anisotropic Filtering
 *  - REAL 3D SILHOUETTE SHADOWS (Custom Alpha-Cutout MeshDepthMaterial!)
 *  - Soft Ground Contact Shadow Disc (Always grounded on rocks & floors!)
 *  - Balanced 3D World Lighting, Fog & HDR Bloom Aura Integration
 *  - Smart Cinema Flip (Zero inverted 3D normals; auto-corrects Light & Wind!)
 *  - Soft Y-Billboard + 2.5D Head-Turn Parallax when Camera Orbits
 *  - Includes Calibration Hero Rig ("proto_mahabali") for instant Lab Testing!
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
  // 1. SOFT GROUND CONTACT SHADOW TEXTURE (Shared Once Across All Actors!)
  // --------------------------------------------------------------------------
  let _sharedShadowTex = null;
  function getContactShadowTexture(THREE) {
    if (_sharedShadowTex) return _sharedShadowTex;
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(128, 128, 12, 128, 128, 120);
    g.addColorStop(0.0, 'rgba(6, 4, 10, 0.62)');
    g.addColorStop(0.45, 'rgba(6, 4, 10, 0.30)');
    g.addColorStop(0.8, 'rgba(6, 4, 10, 0.08)');
    g.addColorStop(1.0, 'rgba(6, 4, 10, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);

    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    _sharedShadowTex = tex;
    return tex;
  }

  // --------------------------------------------------------------------------
  // 2. ACTOR3D CLASS (HD-2.5D Rigged Character Inside Three.js World)
  // --------------------------------------------------------------------------
  class Actor3D {
    constructor(charId, engine, options = {}) {
      if (!engine || !engine.THREE) {
        throw new Error('Actor3D requires an initialized Engine3D instance!');
      }

      const entry = STUDIO.characters[charId];
      if (!entry) {
        throw new Error(`Character "${charId}" is not registered in UNTOLD_STUDIO.characters!`);
      }

      this.id = options.instanceId || charId;
      this.charId = charId;
      this.engine = engine;
      this.THREE = engine.THREE;

      // Instantiate character art driver (pure art + proportion specs)
      this.driver = entry.create(options);

      // Build Universal Bone Rig & Pose Controller
      const propPreset = this.driver.proportionPreset || 'mahabali_hero';
      const propOverrides = this.driver.proportionOverrides || {};
      this.skeleton = new STUDIO.RigSkeleton(propPreset, propOverrides);
      this.poseCtrl = new STUDIO.PoseController(options.pose || 'idle_calm');

      // High-Res Transparent Offscreen 2D Canvas (2:3 Cinema Portrait Aspect)
      this.canvasW = options.canvasW || 896;
      this.canvasH = options.canvasH || 1344;
      this.canvas = document.createElement('canvas');
      this.canvas.width = this.canvasW;
      this.canvas.height = this.canvasH;
      this.ctx = this.canvas.getContext('2d');

      // World 3D Metrics
      // Standing character feet rest EXACTLY at group y = 0 (since rig groundY = 0.89 * H!)
      this.worldHeight = options.worldHeight || this.driver.worldHeight || 3.8;
      this.worldWidth = this.worldHeight * (this.canvasW / this.canvasH);

      // Character Director State
      this.visible = options.visible !== false;
      this.state = {
        form: options.form || this.driver.defaultForm || 'default',
        view: options.view || 'hero', // 'hero' | 'side' | 'back'
        facing: options.facing === -1 ? -1 : 1, // +1 = Right, -1 = Left
        speechVolume: 0,
        seed: options.seed ?? Math.abs(this._hashString(this.id)) % 100,
        opacity: options.opacity ?? 1.0,
        selfLit: options.selfLit ?? 0.56, // Keeps painted colors rich while catching 3D lights!
        auraBoost: 0,                     // Dynamically pushes emissive into Three.js HDR Bloom!
        showDebugBones: Boolean(options.showDebugBones),
        billboardMode: options.billboardMode || 'full_y', // 'full_y' | 'soft_y' | 'fixed'
        fixedRotationY: options.rotationY || 0,
        customData: Object.assign({}, options.customData)
      };

      // Build Three.js Group, Lit Plane, Real Silhouette Shadow Material & Contact Shadow
      this._buildThreeMesh(options);

      // Set initial pose / expression / cycle if provided
      this.poseCtrl.setState({
        pose: options.pose || 'idle_calm',
        expression: options.expression || null,
        cycle: options.cycle || 'none',
        cycleIntensity: options.cycleIntensity ?? 1.0,
        override: options.override || null
      });
    }

    _hashString(str) {
      let h = 2166136261;
      for (let i = 0; i < str.length; i++) {
        h ^= str.charCodeAt(i);
        h = Math.imul(h, 16777619);
      }
      return h;
    }

    _buildThreeMesh(options) {
      const THREE = this.THREE;

      this.group = new THREE.Group();
      this.group.name = `ACTOR_${this.id}`;
      // Engine3D attaches `actor.mesh` to `actorRoot`
      this.mesh = this.group;

      // Crisp SRGB CanvasTexture with Anisotropic Filtering (no jewelry shimmer!)
      this.texture = new THREE.CanvasTexture(this.canvas);
      this.texture.colorSpace = THREE.SRGBColorSpace;
      this.texture.generateMipmaps = true;
      this.texture.minFilter = THREE.LinearMipmapLinearFilter;
      this.texture.magFilter = THREE.LinearFilter;
      if (this.engine.renderer?.capabilities) {
        this.texture.anisotropy = Math.min(4, this.engine.renderer.capabilities.getMaxAnisotropy());
      }

      // Main 2.5D Character Plane Geometry
      this.planeGeo = new THREE.PlaneGeometry(this.worldWidth, this.worldHeight, 1, 1);

      // Balanced HD-2.5D Lit Material (Receives 3D lights + 3D Fog + HDR Bloom!)
      this.material = new THREE.MeshStandardMaterial({
        map: this.texture,
        emissiveMap: this.texture,
        emissive: new THREE.Color(0xffffff),
        emissiveIntensity: this.state.selfLit,
        roughness: 0.85,
        metalness: 0.04,
        transparent: true,
        opacity: this.state.opacity,
        alphaTest: 0.005,
        depthWrite: false, // Allows soft glowing halos & smooth anti-aliased edges!
        side: THREE.DoubleSide
      });

      this.planeMesh = new THREE.Mesh(this.planeGeo, this.material);
      // Offset Y so rig's ground line (11% above bottom of canvas) sits EXACTLY at group Y = 0!
      this.planeMesh.position.y = this.worldHeight * 0.39;
      this.planeMesh.castShadow = true;
      this.planeMesh.receiveShadow = false;
      this.planeMesh.renderOrder = 10;

      // REAL 3D SILHOUETTE SHADOWS: Only solid opaque character pixels cast shadows!
      this.depthMaterial = new THREE.MeshDepthMaterial({
        depthPacking: THREE.RGBADepthPacking,
        map: this.texture,
        alphaTest: 0.42
      });
      this.planeMesh.customDepthMaterial = this.depthMaterial;

      this.group.add(this.planeMesh);

      // Soft Contact Shadow Disc right beneath feet (grounds character on any terrain!)
      const shadowGeo = new THREE.PlaneGeometry(this.worldWidth * 0.62, this.worldWidth * 0.42);
      const shadowMat = new THREE.MeshBasicMaterial({
        map: getContactShadowTexture(THREE),
        transparent: true,
        opacity: 0.65,
        depthWrite: false
      });
      this.contactShadow = new THREE.Mesh(shadowGeo, shadowMat);
      this.contactShadow.rotation.x = -Math.PI * 0.5;
      this.contactShadow.position.y = 0.015;
      this.contactShadow.renderOrder = 2;
      this.group.add(this.contactShadow);

      // Initial Transform
      const pos = options.position || [0, 0, 0];
      this.setPosition(pos[0], pos[1], pos[2]);
      if (options.scale !== undefined) this.setScale(options.scale);
    }

    // ------------------------------------------------------------------------
    // CLEAN DIRECTOR CONTROL API (Used by Episode Timelines & studio_lab!)
    // ------------------------------------------------------------------------
    setPosition(x, y = 0, z = 0) {
      this.group.position.set(x, y, z);
      return this;
    }

    setScale(s = 1) {
      this.group.scale.setScalar(s);
      return this;
    }

    setVisible(v) {
      this.visible = Boolean(v);
      this.group.visible = this.visible;
      return this;
    }

    setFacing(facing) {
      this.state.facing = facing < 0 ? -1 : 1;
      return this;
    }

    setForm(formId) {
      this.state.form = formId;
      if (typeof this.driver.onFormChange === 'function') {
        const updateProps = this.driver.onFormChange(formId);
        if (updateProps) {
          this.skeleton = new STUDIO.RigSkeleton(
            updateProps.proportionPreset || this.driver.proportionPreset,
            updateProps.proportionOverrides || {}
          );
        }
      }
      return this;
    }

    setView(viewMode = 'hero') {
      this.state.view = viewMode; // 'hero' | 'side' | 'back'
      return this;
    }

    setPose(poseId, smooth = false) {
      this.poseCtrl.setState({ pose: poseId }, smooth);
      return this;
    }

    setExpression(expressionId) {
      this.poseCtrl.setState({ expression: expressionId });
      return this;
    }

    setCycle(cycleName, intensity = 1.0) {
      this.poseCtrl.setState({ cycle: cycleName, cycleIntensity: intensity });
      return this;
    }

    setOverride(boneOverride) {
      this.poseCtrl.setState({ override: boneOverride });
      return this;
    }

    setPoseTransition(fromPose, toPose, startTime, duration = 1.0, easing = 'easeInOutCubic') {
      this.poseCtrl.setTransition(fromPose, toPose, startTime, duration, easing);
      return this;
    }

    setSpeechVolume(vol) {
      this.state.speechVolume = clamp(Number(vol) || 0, 0, 1);
      return this;
    }

    setOpacity(alpha) {
      this.state.opacity = clamp(alpha, 0, 1);
      this.material.opacity = this.state.opacity;
      this.contactShadow.material.opacity = 0.65 * this.state.opacity;
      return this;
    }

    setDebugBones(flag) {
      this.state.showDebugBones = Boolean(flag);
      return this;
    }

    setBillboardMode(mode = 'full_y') {
      this.state.billboardMode = mode;
      return this;
    }

    // ------------------------------------------------------------------------
    // PER-FRAME UPDATE (Called Automatically by Engine3D.renderAt(t))
    // ------------------------------------------------------------------------
    update(t, dt, lightState, camera) {
      this.group.visible = this.visible;
      if (!this.visible) return;

      // 1. Smart Camera Facing & 2.5D Head-Turn Parallax
      let cameraHeadTurnOffset = 0;
      if (camera) {
        const dx = camera.position.x - this.group.position.x;
        const dz = camera.position.z - this.group.position.z;
        const camAzRad = Math.atan2(dx, dz);

        if (this.state.billboardMode === 'full_y') {
          this.planeMesh.rotation.y = camAzRad;
        } else if (this.state.billboardMode === 'soft_y') {
          // Soft cinema facing: tracks camera cleanly so plane never looks flat-edge!
          this.planeMesh.rotation.y = camAzRad * 0.88;
          cameraHeadTurnOffset = clamp((camAzRad * 0.12) * this.state.facing, -0.35, 0.35);
        } else {
          this.planeMesh.rotation.y = this.state.fixedRotationY;
        }
      }

      // 2. Smart Cinema Flip Environment (Auto-corrects 3D Light & Wind for Left/Right Facing!)
      const localEnv = this.skeleton.computeLocalEnvironment(this.state.facing, lightState);

      // 3. Resolve Final Animated Pose (Base/Blend + Expression + Cycle + Override + Micro-Life!)
      const lipSyncOn = this.engine.flags ? this.engine.flags.lipSyncEnabled : true;
      const resolvedPose = this.poseCtrl.resolve(t, dt, this.skeleton, {
        seed: this.state.seed,
        speechVolume: this.state.speechVolume,
        lipSyncEnabled: lipSyncOn,
        cameraHeadTurnOffset
      });

      // 4. Solve Exact FK Bone Positions
      const joints = this.skeleton.solve(resolvedPose, t, this.canvasW, this.canvasH, localEnv);

      // 5. Dynamic Ground Contact Shadow scaling (shrinks/fades naturally when character leaps or hovers!)
      const liftFactor = clamp(-resolvedPose.rootY / 180, 0, 1);
      const csScale = 1 - liftFactor * 0.42;
      this.contactShadow.scale.set(csScale, csScale, 1);
      this.contactShadow.material.opacity = 0.65 * this.state.opacity * (1 - liftFactor * 0.65);

      // 6. Dynamic HDR Bloom Aura Boost (makes divine glow / awakening radiantly bloom in 3D!)
      const aura = clamp(resolvedPose.auraIntensity || 0, 0, 1.5);
      this.material.emissiveIntensity = this.state.selfLit + aura * 0.32 + this.state.auraBoost;

      // 7. Render High-Res Character Art onto Offscreen Canvas
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.canvasW, this.canvasH);
      ctx.save();

      // Apply Horizontal Flip cleanly inside 2D canvas (never breaks 3D shadows/normals!)
      if (this.state.facing < 0) {
        ctx.translate(this.canvasW, 0);
        ctx.scale(-1, 1);
      }

      this.driver.draw(ctx, joints, this.state, t, this.skeleton);

      if (this.state.showDebugBones) {
        this.skeleton.drawDebugBones(ctx, joints);
      }

      ctx.restore();

      // Flag Three.js GPU texture upload
      this.texture.needsUpdate = true;
    }

    dispose() {
      if (this.planeGeo) this.planeGeo.dispose();
      if (this.material) this.material.dispose();
      if (this.depthMaterial) this.depthMaterial.dispose();
      if (this.texture) this.texture.dispose();
      if (this.contactShadow) {
        if (this.contactShadow.geometry) this.contactShadow.geometry.dispose();
        if (this.contactShadow.material) this.contactShadow.material.dispose();
      }
    }
  }

  // Convenience Factory on STUDIO
  STUDIO.createActor = function (charId, engine, options = {}) {
    return new Actor3D(charId, engine, options);
  };

  STUDIO.Actor3D = Actor3D;
  STUDIO.modules.actorFactory = Actor3D;

  // --------------------------------------------------------------------------
  // 3. BUILT-IN CALIBRATION HERO RIG ("proto_mahabali")
  //    Lets you inspect Bones, Flip, Lighting, Wind, Lip-Sync & HDR Bloom
  //    immediately inside studio_lab.html before Episode 1 characters are built!
  // --------------------------------------------------------------------------
  STUDIO.registerCharacter(
    'proto_mahabali',
    () => ({
      proportionPreset: 'mahabali_hero',
      worldHeight: 3.85,
      defaultForm: 'hero_saffron',

      draw(ctx, J, state, t, skeleton) {
        const SA = STUDIO.SacredArt;
        if (!SA) return;

        const u = J.unit;
        const env = J.env;
        const skin = SA.PALETTES.skin.hanuman_golden;
        const silk = SA.PALETTES.silk.hanuman_saffron;
        const pose = J.pose;

        // 0. Optional Rotating Divine Mandala Halo behind head/shoulders!
        if (pose.auraIntensity > 0.05) {
          SA.drawDivineHalo(ctx, J.head.x, J.head.y, J.head.radius * 2.55, t, {
            intensity: pose.auraIntensity,
            colorCore: '#ffe68c',
            colorOuter: '#ff8a1f'
          });
        }

        // 1. Flowing Saffron Uttariya / Back Sash (3D Wind Physics!)
        const sashBack = skeleton.solveClothChain(
          J.armL.shoulder.x - 10 * u,
          J.armL.shoulder.y + 8 * u,
          7,
          36 * u,
          { t, localWindX: env.localWindX, turbulence: env.windTurbulence, gravity: 0.9, phase: 0.4 }
        );
        SA.drawSilkRibbon(ctx, sashBack, 28 * u, 44 * u, silk, { borderWidth: 6 * u });

        // 2. Articulated Vanar Tail (Behind Body)
        if (J.tail && J.tail.length > 1) {
          ctx.save();
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.beginPath();
          ctx.moveTo(J.tail[0].x, J.tail[0].y);
          for (let i = 1; i < J.tail.length; i++) ctx.lineTo(J.tail[i].x, J.tail[i].y);
          ctx.strokeStyle = skin.outline;
          ctx.lineWidth = 24 * u;
          ctx.stroke();
          ctx.strokeStyle = skin.midShadow;
          ctx.lineWidth = 18 * u;
          ctx.stroke();
          ctx.strokeStyle = skin.base;
          ctx.lineWidth = 11 * u;
          ctx.stroke();
          // Golden tail tip tuft
          const tip = J.tail[J.tail.length - 1];
          ctx.fillStyle = skin.highlight;
          ctx.beginPath();
          ctx.arc(tip.x, tip.y, 13 * u, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // 3. Far Leg & Far Arm (Depth-Sorted Back Layer)
        SA.drawSculptedLimb(ctx, J.legL.hip, J.legL.knee, 32 * u, 24 * u, skin, env, { muscleBulge: 0.2 });
        SA.drawSculptedLimb(ctx, J.legL.knee, J.legL.ankle, 23 * u, 16 * u, skin, env, { muscleBulge: 0.16 });
        SA.drawSculptedLimb(ctx, J.legL.ankle, J.legL.toe, 15 * u, 12 * u, skin, env);

        SA.drawSculptedLimb(ctx, J.armL.shoulder, J.armL.elbow, 26 * u, 21 * u, skin, env, { muscleBulge: 0.24 });
        SA.drawBajuband(ctx, J.armL.shoulder, J.armL.elbow, 25 * u);
        SA.drawSculptedLimb(ctx, J.armL.elbow, J.armL.wrist, 20 * u, 15 * u, skin, env, { muscleBulge: 0.14 });
        SA.drawMudraHand(ctx, J.armL.wrist, J.armL.tip, J.armL.hand, 36 * u, skin);

        // 4. Heroic Sculpted Torso (V-Taper Chest + Sacred Janeu!)
        const torsoGrad = ctx.createLinearGradient(
          J.chest.x - 75 * u * (env.localLightX >= 0 ? -1 : 1),
          J.chest.y,
          J.chest.x + 75 * u * (env.localLightX >= 0 ? -1 : 1),
          J.pelvis.y
        );
        torsoGrad.addColorStop(0.0, skin.highlight);
        torsoGrad.addColorStop(0.45, skin.base);
        torsoGrad.addColorStop(0.82, skin.midShadow);
        torsoGrad.addColorStop(1.0, skin.deepShadow);

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(J.armL.shoulder.x + 12 * u, J.armL.shoulder.y - 10 * u);
        ctx.quadraticCurveTo(J.chest.x, J.chest.y - 26 * u, J.armR.shoulder.x - 12 * u, J.armR.shoulder.y - 10 * u);
        ctx.quadraticCurveTo(J.spine.x - 54 * u, J.spine.y, J.pelvis.x - 42 * u, J.pelvis.y + 8 * u);
        ctx.lineTo(J.pelvis.x + 44 * u, J.pelvis.y + 8 * u);
        ctx.quadraticCurveTo(J.spine.x + 56 * u, J.spine.y, J.armL.shoulder.x + 12 * u, J.armL.shoulder.y - 10 * u);
        ctx.closePath();
        ctx.fillStyle = torsoGrad;
        ctx.fill();
        ctx.strokeStyle = skin.outline;
        ctx.lineWidth = 3 * u;
        ctx.stroke();

        // Sacred Janeu (Yajnopavita) draped diagonally across heroic chest!
        ctx.strokeStyle = '#fff5d6';
        ctx.lineWidth = 4.5 * u;
        ctx.beginPath();
        ctx.moveTo(J.armL.shoulder.x - 6 * u, J.armL.shoulder.y - 6 * u);
        ctx.quadraticCurveTo(J.spine.x + 6 * u, J.spine.y - 12 * u, J.pelvis.x - 38 * u, J.pelvis.y - 6 * u);
        ctx.stroke();
        ctx.restore();

        // Royal Multi-Layer Gold Haar on Chest
        SA.drawNecklaceHaar(ctx, J.chest.x + 4 * u, J.chest.y - 6 * u, 62 * u, 24 * u, { layers: 2 });

        // 5. Saffron Warrior Dhoti + Flowing Front Waist Cloth + Kamarbandh
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(J.pelvis.x - 50 * u, J.pelvis.y - 12 * u);
        ctx.lineTo(J.pelvis.x + 52 * u, J.pelvis.y - 12 * u);
        ctx.lineTo(J.legL.knee.x + 28 * u, J.legL.knee.y - 10 * u);
        ctx.quadraticCurveTo(J.pelvis.x, J.pelvis.y + 92 * u, J.legR.knee.x - 24 * u, J.legR.knee.y - 8 * u);
        ctx.closePath();
        const dGrad = ctx.createLinearGradient(J.pelvis.x - 50 * u, J.pelvis.y, J.pelvis.x + 50 * u, J.pelvis.y + 110 * u);
        dGrad.addColorStop(0, silk.light);
        dGrad.addColorStop(0.5, silk.base);
        dGrad.addColorStop(1, silk.shadow);
        ctx.fillStyle = dGrad;
        ctx.fill();
        ctx.strokeStyle = silk.border;
        ctx.lineWidth = 5 * u;
        ctx.stroke();
        ctx.restore();

        // Front flowing dhoti pleat (Wind Physics!)
        const frontPleat = skeleton.solveClothChain(J.pelvis.x + 6 * u, J.pelvis.y + 10 * u, 5, 34 * u, {
          t,
          localWindX: env.localWindX * 0.75,
          turbulence: env.windTurbulence,
          gravity: 1.15,
          phase: 1.7
        });
        SA.drawSilkRibbon(ctx, frontPleat, 32 * u, 42 * u, silk, { borderWidth: 5 * u });

        // Golden Kamarbandh Belt
        SA.drawKamarbandh(ctx, J.pelvis.x, J.pelvis.y - 6 * u, 102 * u, 24 * u);

        // 6. Near Leg (Front Layer)
        SA.drawSculptedLimb(ctx, J.legR.hip, J.legR.knee, 33 * u, 25 * u, skin, env, { muscleBulge: 0.22 });
        SA.drawSculptedLimb(ctx, J.legR.knee, J.legR.ankle, 24 * u, 16 * u, skin, env, { muscleBulge: 0.18 });
        SA.drawSculptedLimb(ctx, J.legR.ankle, J.legR.toe, 16 * u, 12 * u, skin, env);

        // 7. Neck + Noble Head + 2.5D Turn Parallax Face + Hair + Circlet!
        SA.drawSculptedLimb(ctx, J.chest, J.neck, 24 * u, 22 * u, skin, env);

        const hr = J.head.radius;
        const hx = J.head.x;
        const hy = J.head.y;
        const turnShift = clamp(pose.headTurn ?? 0.25, -1, 1) * hr * 0.34;

        // Flowing Warrior Hair behind head (Wind Physics!)
        const hairPts = skeleton.solveClothChain(hx - hr * 0.65, hy - hr * 0.2, 5, 28 * u, {
          t,
          localWindX: env.localWindX * 1.1,
          turbulence: env.windTurbulence,
          gravity: 0.9,
          phase: 2.3
        });
        ctx.save();
        ctx.strokeStyle = '#1d100a';
        ctx.lineWidth = 34 * u;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(hairPts[0].x, hairPts[0].y);
        for (let i = 1; i < hairPts.length; i++) ctx.lineTo(hairPts[i].x, hairPts[i].y);
        ctx.stroke();
        ctx.restore();

        // Sculpted Head Oval
        ctx.save();
        ctx.translate(hx, hy);
        ctx.rotate((J.head.angle * Math.PI) / 180);

        const hGrad = ctx.createRadialGradient(
          turnShift + hr * 0.2 * env.localLightX,
          -hr * 0.25,
          hr * 0.15,
          0,
          0,
          hr * 1.15
        );
        hGrad.addColorStop(0.0, skin.highlight);
        hGrad.addColorStop(0.55, skin.base);
        hGrad.addColorStop(0.88, skin.midShadow);
        hGrad.addColorStop(1.0, skin.deepShadow);

        ctx.fillStyle = hGrad;
        ctx.strokeStyle = skin.outline;
        ctx.lineWidth = 3 * u;
        ctx.beginPath();
        ctx.ellipse(0, 0, hr * 0.92, hr * 1.06, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Ear + Golden Kundal
        SA.drawKundalEarring(ctx, -hr * 0.86 + turnShift * 0.2, hr * 0.15, 22 * u, 'makara_gold', env.localWindX * 0.18);

        // Forehead Sindoor Flame Tilak
        SA.drawTilak(ctx, turnShift * 0.92, -hr * 0.34, 15 * u, 'sindoor_flame');

        // Twin Expressive Eyes & Eyebrows
        const eyeY = -hr * 0.04;
        const eyeSep = hr * 0.36;
        SA.drawCinemaEye(ctx, turnShift - eyeSep * 0.9, eyeY, hr * 0.19, hr * 0.12, {
          eyeOpen: pose.eyeOpen,
          lookX: pose.eyeTargetX,
          lookY: pose.eyeTargetY,
          kajal: 0.4
        });
        SA.drawCinemaEye(ctx, turnShift + eyeSep * 0.95, eyeY, hr * 0.18, hr * 0.12, {
          eyeOpen: pose.eyeOpen,
          lookX: pose.eyeTargetX,
          lookY: pose.eyeTargetY,
          kajal: 0.4
        });

        // Expressive Brows
        const bLift = (pose.browLift || 0) * hr * 0.1;
        const bTilt = (pose.browAngle || 0) * hr * 0.14;
        ctx.strokeStyle = '#241108';
        ctx.lineWidth = 4.2 * u;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(turnShift - eyeSep * 1.4, eyeY - hr * 0.24 - bLift - bTilt * 0.6);
        ctx.quadraticCurveTo(turnShift - eyeSep * 0.85, eyeY - hr * 0.32 - bLift, turnShift - eyeSep * 0.38, eyeY - hr * 0.22 - bLift + bTilt * 0.6);
        ctx.moveTo(turnShift + eyeSep * 0.42, eyeY - hr * 0.22 - bLift + bTilt * 0.6);
        ctx.quadraticCurveTo(turnShift + eyeSep * 0.92, eyeY - hr * 0.32 - bLift, turnShift + eyeSep * 1.42, eyeY - hr * 0.24 - bLift - bTilt * 0.6);
        ctx.stroke();

        // Lip-Sync Mouth
        SA.drawCinemaMouth(ctx, turnShift * 0.96, hr * 0.46, hr * 0.42, {
          mouthOpen: pose.mouthOpen,
          mouthSmile: pose.mouthSmile,
          mouthShape: pose.mouthShape,
          lipColor: '#b5563c',
          lipDark: '#5e2212'
        });

        // Heroic Golden Warrior Circlet Mukut
        SA.drawMukut(ctx, turnShift * 0.35, -hr * 0.72, hr * 1.65, hr * 0.85, 'hanuman_circlet');
        ctx.restore();

        // 8. Near Arm (Front Foreground Layer!)
        SA.drawSculptedLimb(ctx, J.armR.shoulder, J.armR.elbow, 28 * u, 22 * u, skin, env, { muscleBulge: 0.26 });
        SA.drawBajuband(ctx, J.armR.shoulder, J.armR.elbow, 27 * u);
        SA.drawSculptedLimb(ctx, J.armR.elbow, J.armR.wrist, 21 * u, 16 * u, skin, env, { muscleBulge: 0.16 });
        SA.drawMudraHand(ctx, J.armR.wrist, J.armR.tip, J.armR.hand, 38 * u, skin);
      }
    }),
    {
      name: 'Calibration Hero Rig (Prototype)',
      forms: ['hero_saffron'],
      views: ['hero']
    }
  );

  STUDIO.log('📦 Module Loaded: core/actor_3d.js (HD-2.5D Bridge + Real 3D Shadows + Proto Rig)');
})(window);
