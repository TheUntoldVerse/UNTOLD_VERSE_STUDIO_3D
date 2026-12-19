/* ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO
 * WORLD #6: ANTARIKSHA SURYA-CHHALANG — REALISTIC SKY, CLOUDS & EARTH
 * FILE 4 OF 5: world_06d_akash_celestial_vfx.js (v5.2 — Pure Natural Optics)
 * ----------------------------------------------------------------------------
 * Path: universe/worlds_3d/akash_surya/world_06d_akash_celestial_vfx.js
 * Namespace: STUDIO._AkashCelestialVfx
 *
 * FIXES IN v5.2:
 *   • COMPLETELY REMOVED the golden comic-swoosh trail line & particle pipe!
 *   • Tucked 3D branching Indra-Vajra lightning bolts into the continuous
 *     upper-left storm overcast canopy (driving real-time storm cloud flash)
 *   • Added 260 organic floating sunlit atmospheric dust motes (64x64 Gaussian)
 *     + 10 high-altitude soaring swept-wing birds above the valley clouds
 *   • 4 soft slanted dawn sunbeams (ZERO pow(), ZERO update() allocs, rOrder=1)
 * ============================================================================ */
(function (global) {
  'use strict';

  var STUDIO = global.UNTOLD_STUDIO;
  if (!STUDIO) {
    throw new Error('[world_06d_akash_celestial_vfx] UNTOLD_STUDIO core not loaded!');
  }
  var M = STUDIO.MathKit;

  function lin3(r, g, b) {
    return [Math.pow(r, 2.2), Math.pow(g, 2.2), Math.pow(b, 2.2)];
  }

  /* --------------------------------------------------------------------------
   * 1. ADRENO-SAFE GLSL SHADERS
   * -------------------------------------------------------------------------- */
  var VFX_VERT = [
    'varying vec2 vUv;',
    'void main() {',
    '  vUv = uv;',
    '  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);',
    '}'
  ].join('\n');

  var LIGHTNING_FRAG = [
    'uniform vec3 uCoreColor;',
    'uniform vec3 uGlowColor;',
    'uniform float uOpacity;',
    'varying vec2 vUv;',

    'void main() {',
    '  float edge = sin(clamp(vUv.x, 0.0, 1.0) * 3.14159265);',
    '  float aura = edge * edge;',
    '  float core = aura * aura * aura;',
    '  float endFade = smoothstep(0.0, 0.12, vUv.y) * smoothstep(1.0, 0.78, vUv.y);',
    '  vec3 col = mix(uGlowColor, uCoreColor, core);',
    '  float a = clamp((aura * 0.62 + core * 0.92) * endFade * uOpacity, 0.0, 1.0);',
    '  gl_FragColor = clamp(vec4(col, a), 0.0, 1.38);',
    '}'
  ].join('\n');

  var GOD_RAY_FRAG = [
    'uniform float uTime;',
    'uniform vec3 uColor;',
    'uniform float uIntensity;',
    'uniform float uSeed;',
    'varying vec2 vUv;',

    'void main() {',
    '  float across = sin(clamp(vUv.x, 0.0, 1.0) * 3.14159265);',
    '  float across4 = across * across * across * across;',
    '  float along = sin(clamp(vUv.y, 0.0, 1.0) * 3.14159265);',
    '  float along2 = along * along;',
    '  float w = 0.72 + 0.28 * sin(vUv.x * 10.0 + uTime * 0.32 + uSeed);',
    '  float alpha = clamp(across4 * along2 * w * uIntensity, 0.0, 0.28);',
    '  gl_FragColor = clamp(vec4(uColor, alpha), 0.0, 1.38);',
    '}'
  ].join('\n');

  /* --------------------------------------------------------------------------
   * 2. FRACTAL LIGHTNING GEOMETRY BUILDER
   * -------------------------------------------------------------------------- */
  function buildFractalLightningBoltGeo(THREE, startVec, endVec, seed) {
    var prng = M.mulberry32(seed);
    var segments = [];

    function subdivideChain(pA, pB, depth, dispScale, wStart, wEnd) {
      var pts = [pA.clone(), pB.clone()];
      var disp = dispScale;
      for (var d = 0; d < depth; d++) {
        var next = [pts[0]];
        for (var i = 0; i < pts.length - 1; i++) {
          var a = pts[i], b = pts[i + 1];
          var mid = a.clone().lerp(b, 0.5);
          mid.x += (prng() - 0.5) * disp;
          mid.y += (prng() - 0.5) * disp * 0.45;
          mid.z += (prng() - 0.5) * disp * 0.25;
          next.push(mid, b);
        }
        pts = next;
        disp *= 0.54;
      }
      for (var j = 0; j < pts.length - 1; j++) {
        var t0 = j / (pts.length - 1);
        var t1 = (j + 1) / (pts.length - 1);
        segments.push({
          p0: pts[j],
          p1: pts[j + 1],
          w0: wStart + (wEnd - wStart) * t0,
          w1: wStart + (wEnd - wStart) * t1
        });
      }
      return pts;
    }

    var trunkPts = subdivideChain(startVec, endVec, 4, 8.8, 2.0, 0.38);

    var forkIndices = [3, 5, 7, 9, 11, 13];
    for (var fi = 0; fi < forkIndices.length; fi++) {
      var idx = Math.min(trunkPts.length - 2, forkIndices[fi]);
      var origin = trunkPts[idx];
      var sideSign = (fi % 2 === 0 ? -1 : 1);
      var fEnd = new THREE.Vector3(
        origin.x + sideSign * (5.0 + prng() * 9.5),
        origin.y - (6.5 + prng() * 11.0),
        origin.z + (prng() - 0.5) * 4.0
      );
      var forkPts = subdivideChain(origin, fEnd, 3, 3.8, 0.88, 0.12);
      if (forkPts.length > 4) {
        var subOrg = forkPts[3];
        var subEnd = new THREE.Vector3(
          subOrg.x + sideSign * (2.5 + prng() * 4.0),
          subOrg.y - (3.0 + prng() * 4.5),
          subOrg.z
        );
        subdivideChain(subOrg, subEnd, 2, 1.5, 0.42, 0.06);
      }
    }

    var positions = new Float32Array(segments.length * 4 * 3);
    var uvs = new Float32Array(segments.length * 4 * 2);
    var indices = [];

    for (var s = 0; s < segments.length; s++) {
      var seg = segments[s];
      var dx = seg.p1.x - seg.p0.x;
      var dy = seg.p1.y - seg.p0.y;
      var len = Math.sqrt(dx * dx + dy * dy) || 1.0;
      var nx = -dy / len;
      var ny = dx / len;

      var vBase = s * 4;
      positions[vBase * 3] = seg.p0.x - nx * seg.w0;
      positions[vBase * 3 + 1] = seg.p0.y - ny * seg.w0;
      positions[vBase * 3 + 2] = seg.p0.z;

      positions[(vBase + 1) * 3] = seg.p0.x + nx * seg.w0;
      positions[(vBase + 1) * 3 + 1] = seg.p0.y + ny * seg.w0;
      positions[(vBase + 1) * 3 + 2] = seg.p0.z;

      positions[(vBase + 2) * 3] = seg.p1.x - nx * seg.w1;
      positions[(vBase + 2) * 3 + 1] = seg.p1.y - ny * seg.w1;
      positions[(vBase + 2) * 3 + 2] = seg.p1.z;

      positions[(vBase + 3) * 3] = seg.p1.x + nx * seg.w1;
      positions[(vBase + 3) * 3 + 1] = seg.p1.y + ny * seg.w1;
      positions[(vBase + 3) * 3 + 2] = seg.p1.z;

      uvs[vBase * 2] = 0.0; uvs[vBase * 2 + 1] = 0.1;
      uvs[(vBase + 1) * 2] = 1.0; uvs[(vBase + 1) * 2 + 1] = 0.1;
      uvs[(vBase + 2) * 2] = 0.0; uvs[(vBase + 2) * 2 + 1] = 0.9;
      uvs[(vBase + 3) * 2] = 1.0; uvs[(vBase + 3) * 2 + 1] = 0.9;

      indices.push(vBase, vBase + 1, vBase + 2, vBase + 1, vBase + 3, vBase + 2);
    }

    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    return geo;
  }

  /* --------------------------------------------------------------------------
   * 3. MOOD PALETTES
   * -------------------------------------------------------------------------- */
  var VFX_PALETTES = {
    pratah_surya: {
      rayColor: lin3(1.0, 0.56, 0.20),
      rayInt: 0.11,
      moteColor: 0xffd088,
      moteOp: 0.42,
      birdColor: 0x222638,
      stormIntensity: 1.0
    },
    swarna_tejas: {
      rayColor: lin3(1.0, 0.82, 0.42),
      rayInt: 0.14,
      moteColor: 0xffe8a8,
      moteOp: 0.48,
      birdColor: 0x2e3246,
      stormIntensity: 0.40
    },
    shraap_eclipse: {
      rayColor: lin3(0.84, 0.30, 0.24),
      rayInt: 0.09,
      moteColor: 0xff9a62,
      moteOp: 0.40,
      birdColor: 0x161826,
      stormIntensity: 1.28
    }
  };

  /* --------------------------------------------------------------------------
   * 4. MASTER CELESTIAL VFX FACTORY (NO COMIC SWOOSH LINES!)
   * -------------------------------------------------------------------------- */
  function createCelestialVfx(THREE, texKit) {
    var geos = [];
    var mats = [];
    function regGeo(g) { geos.push(g); return g; }
    function regMat(m) { mats.push(m); return m; }

    var group = new THREE.Group();
    group.name = 'AkashNaturalAtmosphere';
    var p0 = VFX_PALETTES.pratah_surya;

    // A. 3D BRANCHING INDRA-VAJRA LIGHTNING INSIDE UPPER-LEFT STORM DECK
    var lightningGroup = new THREE.Group();
    lightningGroup.name = 'IndraVajraLightning';
    group.add(lightningGroup);

    var boltSpecs = [
      { start: new THREE.Vector3(-56, 36, -110), end: new THREE.Vector3(-34, 8, -106), seed: 8501, phase: 0.0 },
      { start: new THREE.Vector3(-76, 34, -118), end: new THREE.Vector3(-56, 8, -115), seed: 8543, phase: 1.75 },
      { start: new THREE.Vector3(-38, 36, -124), end: new THREE.Vector3(-24, 12, -120), seed: 8597, phase: 3.10 }
    ];

    var bolts = [];
    var coreC = lin3(0.98, 0.96, 1.0);
    var glowC = lin3(0.56, 0.66, 1.0);

    for (var bi = 0; bi < boltSpecs.length; bi++) {
      var bs = boltSpecs[bi];
      var bGeo = regGeo(buildFractalLightningBoltGeo(THREE, bs.start, bs.end, bs.seed));
      var bUni = {
        uCoreColor: { value: new THREE.Vector3(coreC[0], coreC[1], coreC[2]) },
        uGlowColor: { value: new THREE.Vector3(glowC[0], glowC[1], glowC[2]) },
        uOpacity: { value: bi === 0 ? 0.95 : 0.0 }
      };
      var bMat = regMat(new THREE.ShaderMaterial({
        uniforms: bUni,
        vertexShader: VFX_VERT,
        fragmentShader: LIGHTNING_FRAG,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide
      }));
      var bMesh = new THREE.Mesh(bGeo, bMat);
      bMesh.renderOrder = 1;
      lightningGroup.add(bMesh);
      bolts.push({ mesh: bMesh, uni: bUni, phase: bs.phase });
    }

    // B. 260 ORGANIC DRIFTING SUNLIT DUST MOTES (64x64 Gaussian Sprite — NO comic line!)
    var moteCount = 260;
    var motePos = new Float32Array(moteCount * 3);
    var moteSeeds = new Float32Array(moteCount * 4);
    var mPrng = M.mulberry32(8713);

    for (var mi = 0; mi < moteCount; mi++) {
      var mx = (mPrng() - 0.5) * 90.0;
      var my = -18.0 + mPrng() * 44.0;
      var mz = 14.0 - mPrng() * 105.0;
      motePos[mi * 3] = mx;
      motePos[mi * 3 + 1] = my;
      motePos[mi * 3 + 2] = mz;
      moteSeeds[mi * 4] = mx;
      moteSeeds[mi * 4 + 1] = my;
      moteSeeds[mi * 4 + 2] = mz;
      moteSeeds[mi * 4 + 3] = mPrng() * M.TAU;
    }

    var moteGeo = regGeo(new THREE.BufferGeometry());
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));

    var moteMat = regMat(new THREE.PointsMaterial({
      map: texKit.tex.gaussianSpriteTex,
      color: p0.moteColor,
      size: 0.34,
      transparent: true,
      opacity: p0.moteOp,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true
    }));

    var motePoints = new THREE.Points(moteGeo, moteMat);
    motePoints.name = 'SunlitDustMotes';
    motePoints.renderOrder = 1;
    group.add(motePoints);

    // C. 10 HIGH-ALTITUDE SOARING SWEPT-WING EAGLES OVER THE VALLEY CLOUDS
    var birdsGroup = new THREE.Group();
    birdsGroup.name = 'SoaringValleyEagles';
    group.add(birdsGroup);

    var birdMat = regMat(new THREE.MeshStandardMaterial({
      color: p0.birdColor, roughness: 0.85, metalness: 0.04
    }));
    var wingDoubleMat = regMat(new THREE.MeshStandardMaterial({
      color: p0.birdColor, roughness: 0.85, metalness: 0.04, side: THREE.DoubleSide
    }));

    var fuselageGeo = regGeo(new THREE.ConeGeometry(0.10, 0.72, 6));
    fuselageGeo.rotateX(Math.PI * 0.5);
    var tailFanGeo = regGeo(new THREE.PlaneGeometry(0.28, 0.30));
    tailFanGeo.rotateX(-Math.PI * 0.5);
    tailFanGeo.translate(0, 0, -0.40);

    function makeSweptWingGeo(span, rootChord, tipChord, sweepBack) {
      var g = new THREE.BufferGeometry();
      var verts = new Float32Array([
        0.0, 0.0, rootChord * 0.5,
        span, 0.0, tipChord * 0.5 - sweepBack,
        span, 0.0, -tipChord * 0.5 - sweepBack,
        0.0, 0.0, rootChord * 0.5,
        span, 0.0, -tipChord * 0.5 - sweepBack,
        0.0, 0.0, -rootChord * 0.5
      ]);
      g.setAttribute('position', new THREE.BufferAttribute(verts, 3));
      g.computeVertexNormals();
      return g;
    }

    var innerWingGeo = regGeo(makeSweptWingGeo(0.50, 0.25, 0.18, 0.07));
    var outerWingGeo = regGeo(makeSweptWingGeo(0.48, 0.18, 0.04, 0.22));

    var birds = [];
    var bPrng = M.mulberry32(7331);
    for (var bIdx = 0; bIdx < 10; bIdx++) {
      var bGrp = new THREE.Group();
      var body = new THREE.Mesh(fuselageGeo, birdMat);
      var tail = new THREE.Mesh(tailFanGeo, wingDoubleMat);

      var lInnerPivot = new THREE.Group();
      var lInner = new THREE.Mesh(innerWingGeo, wingDoubleMat);
      lInner.scale.x = -1;
      var lOuterPivot = new THREE.Group();
      lOuterPivot.position.set(-0.50, 0, -0.07);
      var lOuter = new THREE.Mesh(outerWingGeo, wingDoubleMat);
      lOuter.scale.x = -1;
      lOuterPivot.add(lOuter);
      lInnerPivot.add(lInner, lOuterPivot);

      var rInnerPivot = new THREE.Group();
      var rInner = new THREE.Mesh(innerWingGeo, wingDoubleMat);
      var rOuterPivot = new THREE.Group();
      rOuterPivot.position.set(0.50, 0, -0.07);
      var rOuter = new THREE.Mesh(outerWingGeo, wingDoubleMat);
      rOuterPivot.add(rOuter);
      rInnerPivot.add(rInner, rOuterPivot);

      bGrp.add(body, tail, lInnerPivot, rInnerPivot);
      bGrp.scale.setScalar(0.70 + bPrng() * 0.40);
      birdsGroup.add(bGrp);

      birds.push({
        group: bGrp,
        lInner: lInnerPivot,
        lOuter: lOuterPivot,
        rInner: rInnerPivot,
        rOuter: rOuterPivot,
        cx: (bPrng() - 0.5) * 64.0,
        cy: -14.0 - bPrng() * 10.0,
        cz: -36.0 - bPrng() * 64.0,
        rx: 12.0 + bPrng() * 14.0,
        rz: 12.0 + bPrng() * 14.0,
        speed: 0.16 + bPrng() * 0.12,
        phase: bPrng() * M.TAU,
        flapSpeed: 3.1 + bPrng() * 1.4
      });
    }

    // D. 4 SOFT SLANTED SOLAR DUST GOD-RAYS
    var rayUniformsList = [];
    var raySpecs = [
      { pos: [12, 2, -108], rotZ: -0.52, rotY: 0.14, rotX: -0.18, w: 28, h: 118, seed: 1.2 },
      { pos: [34, -2, -104], rotZ: -0.26, rotY: -0.12, rotX: -0.20, w: 32, h: 122, seed: 2.8 },
      { pos: [52, 4, -112], rotZ: 0.18, rotY: -0.22, rotX: -0.18, w: 26, h: 116, seed: 4.1 },
      { pos: [-10, 6, -118], rotZ: -0.78, rotY: 0.24, rotX: -0.14, w: 28, h: 126, seed: 5.7 }
    ];
    for (var ri = 0; ri < raySpecs.length; ri++) {
      var rc = raySpecs[ri];
      var rUni = {
        uTime: { value: 0 },
        uColor: { value: new THREE.Vector3(p0.rayColor[0], p0.rayColor[1], p0.rayColor[2]) },
        uIntensity: { value: p0.rayInt },
        uSeed: { value: rc.seed }
      };
      rayUniformsList.push(rUni);
      var rMat = regMat(new THREE.ShaderMaterial({
        uniforms: rUni,
        vertexShader: VFX_VERT,
        fragmentShader: GOD_RAY_FRAG,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide
      }));
      var rMesh = new THREE.Mesh(regGeo(new THREE.PlaneGeometry(rc.w, rc.h, 1, 1)), rMat);
      rMesh.position.set(rc.pos[0], rc.pos[1], rc.pos[2]);
      rMesh.rotation.set(rc.rotX, rc.rotY, rc.rotZ);
      rMesh.renderOrder = 1;
      group.add(rMesh);
    }

    var currentMood = 'pratah_surya';
    var stormScale = p0.stormIntensity;
    var activeStormFlash = 0.45;

    function setMood(moodKey) {
      var pal = VFX_PALETTES[moodKey] || VFX_PALETTES.pratah_surya;
      currentMood = moodKey || 'pratah_surya';
      stormScale = pal.stormIntensity;

      moteMat.color.setHex(pal.moteColor);
      moteMat.opacity = pal.moteOp;
      birdMat.color.setHex(pal.birdColor);
      wingDoubleMat.color.setHex(pal.birdColor);

      for (var r = 0; r < rayUniformsList.length; r++) {
        rayUniformsList[r].uColor.value.set(pal.rayColor[0], pal.rayColor[1], pal.rayColor[2]);
        rayUniformsList[r].uIntensity.value = pal.rayInt;
      }
    }

    function update(t) {
      for (var r = 0; r < rayUniformsList.length; r++) {
        rayUniformsList[r].uTime.value = t;
      }

      var maxFlash = 0.0;
      for (var bi = 0; bi < bolts.length; bi++) {
        var b = bolts[bi];
        var cyc = ((t * 0.65 + b.phase) % 3.2);
        var val = 0.0;
        if (bi === 0 && t < 0.05) {
          val = 0.92;
        } else if (cyc < 0.42) {
          val = Math.sin((cyc / 0.42) * Math.PI) * (0.85 + 0.15 * Math.sin(t * 44.0));
        } else if (cyc > 0.52 && cyc < 0.78) {
          val = Math.sin(((cyc - 0.52) / 0.26) * Math.PI) * 0.62;
        }
        var op = Math.min(1.0, val * stormScale);
        b.uni.uOpacity.value = op;
        b.mesh.visible = op > 0.02;
        if (op > maxFlash) maxFlash = op;
      }
      activeStormFlash = maxFlash;

      for (var bIdx2 = 0; bIdx2 < birds.length; bIdx2++) {
        var bd = birds[bIdx2];
        var ang = t * bd.speed + bd.phase;
        bd.group.position.set(
          bd.cx + Math.cos(ang) * bd.rx,
          bd.cy + Math.sin(ang * 2.0 + bd.phase) * 1.4,
          bd.cz + Math.sin(ang) * bd.rz
        );
        bd.group.rotation.y = -ang;
        bd.group.rotation.z = 0.14;

        var glideWave = Math.sin(t * 0.7 + bd.phase);
        var flapAmp = glideWave > 0.05 ? 0.34 : 0.05;
        var innerAng = Math.sin(t * bd.flapSpeed + bd.phase) * flapAmp + 0.06;
        var outerAng = Math.sin(t * bd.flapSpeed + bd.phase - 0.55) * (flapAmp * 1.25) - 0.10;
        bd.lInner.rotation.z = -innerAng;
        bd.lOuter.rotation.z = -outerAng;
        bd.rInner.rotation.z = innerAng;
        bd.rOuter.rotation.z = outerAng;
      }

      var pAttr = moteGeo.attributes.position;
      var driftZ = t * 1.6;
      for (var mi = 0; mi < moteCount; mi++) {
        var bx = moteSeeds[mi * 4];
        var by = moteSeeds[mi * 4 + 1];
        var bz = moteSeeds[mi * 4 + 2];
        var ph = moteSeeds[mi * 4 + 3];

        var x = bx + Math.sin(t * 0.45 + ph) * 1.4;
        var y = by + Math.cos(t * 0.38 + ph * 1.3) * 1.0;
        var zOffset = ((bz - 14.0 + driftZ) % 105.0);
        if (zOffset > 0) zOffset -= 105.0;
        pAttr.setXYZ(mi, x, y, 14.0 + zOffset);
      }
      pAttr.needsUpdate = true;
    }

    function dispose() {
      for (var i = 0; i < geos.length; i++) {
        if (geos[i] && typeof geos[i].dispose === 'function') geos[i].dispose();
      }
      for (var j = 0; j < mats.length; j++) {
        if (mats[j] && typeof mats[j].dispose === 'function') mats[j].dispose();
      }
      geos.length = 0;
      mats.length = 0;
    }

    setMood('pratah_surya');

    return {
      group: group,
      setMood: setMood,
      getStormFlash: function () { return activeStormFlash; },
      update: update,
      getMood: function () { return currentMood; },
      dispose: dispose
    };
  }

  var api = {
    version: '5.2.0',
    createCelestialVfx: createCelestialVfx
  };

  STUDIO._AkashCelestialVfx = api;

  if (typeof STUDIO.registerModule === 'function') {
    STUDIO.registerModule('world_06d_akash_celestial_vfx', api);
  } else if (STUDIO.events && typeof STUDIO.events.emit === 'function') {
    STUDIO.events.emit('module:registered', { id: 'world_06d_akash_celestial_vfx', module: api });
  }
})(window);