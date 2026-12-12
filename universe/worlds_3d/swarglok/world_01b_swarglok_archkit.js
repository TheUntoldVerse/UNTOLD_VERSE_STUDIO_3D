/**
 * ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO (v6.5 Cinema Pro)
 * SWARGLOK MODULE 2 OF 5: universe/worlds_3d/swarglok/world_01b_swarglok_archkit.js
 * (v5.2 — REAL INSTANCED STEPPED MARBLE BRIDGE TREADS + HIGH-FPS ARCHITECTURE)
 * ----------------------------------------------------------------------------
 * Fixes over v5.1:
 *  - `buildArchedMarbleBridge`: Replaced inverted swept deck face with
 *    GPU-Instanced 24 Solid Stepped Marble Treads + 24K Gold Step-Edge Strips
 *    (100% solid outward normals, crisp visible arched stairs from Top-Down &
 *    Hero views, 2 draw calls total!).
 *  - `buildSweepingColonnadeWing`: Starts cleanly from the rear-outer quadrant
 *    of the `z = 0.00m` Circular Side Terrace so bridge portals stay 100% clear!
 * ============================================================================
 */
(function (global) {
  'use strict';

  var STUDIO = global.UNTOLD_STUDIO;
  if (!STUDIO || !STUDIO.MathKit) {
    throw new Error('UNTOLD_STUDIO: core/engine_3d.js must be loaded before world_01b_swarglok_archkit.js');
  }
  var M = STUDIO.MathKit;

  var _geoCache = null;

  // ==========================================================================
  // 1. CUSTOM GEOMETRY MERGER, BEVELED MOLDING SWEEP & TAPERED BRANCH BUILDER
  // ==========================================================================
  function mergeTransformedGeometry(THREE, baseGeo, transforms) {
    var srcPos = baseGeo.attributes.position;
    var srcUv = baseGeo.attributes.uv;
    var srcIdx = baseGeo.index;
    var vCount = srcPos.count;

    var totalVerts = vCount * transforms.length;
    var outPos = new Float32Array(totalVerts * 3);
    var outUv = srcUv ? new Float32Array(totalVerts * 2) : null;
    var outIdx = [];

    var mat4 = new THREE.Matrix4();
    var quat = new THREE.Quaternion();
    var euler = new THREE.Euler();
    var posV = new THREE.Vector3();
    var scaleV = new THREE.Vector3();
    var tmpV = new THREE.Vector3();

    for (var t = 0; t < transforms.length; t++) {
      var tr = transforms[t];
      posV.set(tr.px || 0, tr.py || 0, tr.pz || 0);
      euler.set(tr.rx || 0, tr.ry || 0, tr.rz || 0, 'YXZ');
      quat.setFromEuler(euler);
      scaleV.set(tr.sx || 1, tr.sy || 1, tr.sz || 1);
      mat4.compose(posV, quat, scaleV);

      var vOffset = t * vCount;
      for (var i = 0; i < vCount; i++) {
        tmpV.fromBufferAttribute(srcPos, i).applyMatrix4(mat4);
        var p3 = (vOffset + i) * 3;
        outPos[p3 + 0] = tmpV.x;
        outPos[p3 + 1] = tmpV.y;
        outPos[p3 + 2] = tmpV.z;

        if (outUv && srcUv) {
          var u2 = (vOffset + i) * 2;
          outUv[u2 + 0] = srcUv.getX(i);
          outUv[u2 + 1] = srcUv.getY(i);
        }
      }

      if (srcIdx) {
        for (var k = 0; k < srcIdx.count; k++) {
          outIdx.push(vOffset + srcIdx.getX(k));
        }
      } else {
        for (var k2 = 0; k2 < vCount; k2++) {
          outIdx.push(vOffset + k2);
        }
      }
    }

    var merged = new THREE.BufferGeometry();
    merged.setAttribute('position', new THREE.BufferAttribute(outPos, 3));
    if (outUv) merged.setAttribute('uv', new THREE.BufferAttribute(outUv, 2));
    merged.setIndex(outIdx);
    merged.computeVertexNormals();
    return merged;
  }

  function createBeveledProfileSweepGeo(THREE, curve, profile2D, steps) {
    var N = Math.max(4, steps || 24);
    var P = profile2D.length;
    var frames = curve.computeFrenetFrames(N, false);
    var pts = curve.getSpacedPoints(N);

    var positions = [];
    var uvs = [];
    var indices = [];

    var worldUp = new THREE.Vector3(0, 1, 0);
    var tangent = new THREE.Vector3();
    var right = new THREE.Vector3();
    var up = new THREE.Vector3();

    for (var i = 0; i <= N; i++) {
      var u = i / N;
      var pt = pts[i];
      tangent.copy(frames.tangents[i]).normalize();

      if (Math.abs(tangent.y) < 0.92) {
        right.crossVectors(tangent, worldUp).normalize();
        up.crossVectors(right, tangent).normalize();
      } else {
        right.copy(frames.normals[i]).normalize();
        up.copy(frames.binormals[i]).normalize();
      }

      for (var j = 0; j < P; j++) {
        var px = profile2D[j][0];
        var py = profile2D[j][1];
        positions.push(
          pt.x + right.x * px + up.x * py,
          pt.y + right.y * px + up.y * py,
          pt.z + right.z * px + up.z * py
        );
        uvs.push(u * 4.0, j / Math.max(1, P - 1));
      }
    }

    for (var s = 0; s < N; s++) {
      var rowA = s * P;
      var rowB = (s + 1) * P;
      for (var k = 0; k < P; k++) {
        var kNext = (k + 1) % P;
        indices.push(rowA + k, rowA + kNext, rowB + kNext, rowA + k, rowB + kNext, rowB + k);
      }
    }

    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }

  function createTaperedBranchGeo(THREE, curve, rStart, rEnd, radialSegs, lengthSegs, rootFlare) {
    var R = Math.max(6, radialSegs || 10);
    var L = Math.max(4, lengthSegs || 12);
    var frames = curve.computeFrenetFrames(L, false);
    var pts = curve.getSpacedPoints(L);

    var positions = [];
    var uvs = [];
    var indices = [];

    for (var i = 0; i <= L; i++) {
      var u = i / L;
      var pt = pts[i];
      var N = frames.normals[i];
      var B = frames.binormals[i];
      var rad = M.lerp(rStart, rEnd, Math.pow(u, 0.85));
      if (rootFlare && u < 0.25) {
        rad *= 1.0 + Math.pow(1.0 - u / 0.25, 2.0) * rootFlare;
      }

      for (var j = 0; j <= R; j++) {
        var v = j / R;
        var ang = v * M.TAU;
        var cosA = Math.cos(ang);
        var sinA = Math.sin(ang);
        var flute = (rootFlare && u < 0.30) ? (1.0 + Math.sin(ang * 5) * 0.14 * (1.0 - u / 0.30)) : 1.0;
        var rr = rad * flute;

        positions.push(
          pt.x + (N.x * cosA + B.x * sinA) * rr,
          pt.y + (N.y * cosA + B.y * sinA) * rr,
          pt.z + (N.z * cosA + B.z * sinA) * rr
        );
        uvs.push(v * 2.0, u * 3.0);
      }
    }

    var rowLen = R + 1;
    for (var r = 0; r < L; r++) {
      for (var c = 0; c < R; c++) {
        var a = r * rowLen + c;
        var b = a + 1;
        var d = (r + 1) * rowLen + c;
        var e = d + 1;
        indices.push(a, b, e, a, e, d);
      }
    }

    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }

  var MOLDING_PROFILES = {
    beveledHandrail: [
      [-0.09, -0.06], [0.09, -0.06], [0.12, -0.015],
      [0.12,  0.035], [0.09,  0.065], [-0.09,  0.065],
      [-0.12,  0.035], [-0.12, -0.015]
    ],
    steppedBaseCurb: [
      [-0.13, -0.07], [0.13, -0.07], [0.13, 0.025],
      [0.09,  0.07], [-0.09,  0.07], [-0.13, 0.025]
    ],
    goldCrestFillet: [
      [-0.05, -0.025], [0.05, -0.025], [0.035, 0.025], [-0.035, 0.025]
    ],
    monumentalArchVault: [
      [-0.28, -0.24], [0.28, -0.24], [0.34, -0.12],
      [0.34,  0.16], [0.24,  0.26], [-0.24,  0.26],
      [-0.34,  0.16], [-0.34, -0.12]
    ],
    goldArchMolding: [
      [-0.37, -0.09], [0.37, -0.09], [0.40, 0.00],
      [0.34,  0.10], [-0.34,  0.10], [-0.40, 0.00]
    ],
    prastaraCorniceBeam: [
      [-0.34, -0.24], [0.34, -0.24], [0.38, -0.04],
      [0.48,  0.12], [0.42,  0.24], [-0.42,  0.24],
      [-0.48,  0.12], [-0.38, -0.04]
    ]
  };

  // ==========================================================================
  // 2. SHARED SCULPTED & PRE-MERGED HIGH-FPS GEOMETRIES
  // ==========================================================================
  function getArchGeometries(THREE) {
    if (_geoCache) return _geoCache;

    var balPts = [
      [0.072, 0.00], [0.072, 0.06], [0.040, 0.10],
      [0.078, 0.21], [0.066, 0.31], [0.034, 0.40],
      [0.064, 0.47], [0.074, 0.52]
    ].map(function (p) { return new THREE.Vector2(p[0], p[1]); });
    var balusterGeo = new THREE.LatheGeometry(balPts, 8);
    balusterGeo.rotateY(Math.PI / 8);
    balusterGeo.computeVertexNormals();

    var basePts = [
      [0.48, 0.00], [0.48, 0.13], [0.40, 0.17], [0.42, 0.25],
      [0.32, 0.33], [0.36, 0.46], [0.29, 0.58], [0.31, 0.72],
      [0.25, 0.88], [0.235, 1.08]
    ].map(function (p) { return new THREE.Vector2(p[0], p[1]); });
    var pillarGoldBaseGeo = new THREE.LatheGeometry(basePts, 16);
    pillarGoldBaseGeo.computeVertexNormals();

    var shaftPts = [
      [0.232, 1.04], [0.226, 2.00], [0.218, 3.00], [0.208, 3.92]
    ].map(function (p) { return new THREE.Vector2(p[0], p[1]); });
    var pillarMarbleShaftGeo = new THREE.LatheGeometry(shaftPts, 16);
    pillarMarbleShaftGeo.computeVertexNormals();

    var capPts = [
      [0.212, 3.88], [0.285, 3.98], [0.205, 4.08],
      [0.340, 4.28], [0.370, 4.42], [0.255, 4.50],
      [0.440, 4.66], [0.480, 4.78], [0.000, 4.78]
    ].map(function (p) { return new THREE.Vector2(p[0], p[1]); });
    var pillarGoldCapGeo = new THREE.LatheGeometry(capPts, 16);
    pillarGoldCapGeo.computeVertexNormals();

    var petalGeo = new THREE.BufferGeometry();
    var pVerts = new Float32Array([
       0.000, 0.000,  0.000,
      -0.068, 0.042,  0.078,
       0.068, 0.042,  0.078,
      -0.095, 0.135,  0.172,
       0.000, 0.078,  0.156,
       0.095, 0.135,  0.172,
       0.000, 0.260,  0.242
    ]);
    var pUvs = new Float32Array([
      0.5, 0.0,  0.1, 0.3,  0.9, 0.3,
      0.0, 0.7,  0.5, 0.6,  1.0, 0.7,
      0.5, 1.0
    ]);
    petalGeo.setAttribute('position', new THREE.BufferAttribute(pVerts, 3));
    petalGeo.setAttribute('uv', new THREE.BufferAttribute(pUvs, 2));
    petalGeo.setIndex([0, 4, 1,  0, 2, 4,  1, 4, 3,  4, 5, 2,  3, 4, 6,  4, 5, 6]);
    petalGeo.computeVertexNormals();

    var lotusTransforms = [];
    var lotusTiers = [
      { count: 12, sx: 1.66, sy: 1.18, rx: 0.44, py: 0.02, off: 0.00 },
      { count: 10, sx: 1.28, sy: 1.32, rx: 0.25, py: 0.05, off: 0.31 },
      { count: 6,  sx: 0.90, sy: 1.42, rx: 0.09, py: 0.08, off: 0.62 }
    ];
    for (var lt = 0; lt < lotusTiers.length; lt++) {
      var tr = lotusTiers[lt];
      for (var li = 0; li < tr.count; li++) {
        lotusTransforms.push({
          py: tr.py,
          rx: tr.rx,
          ry: (li / tr.count) * M.TAU + tr.off,
          sx: tr.sx,
          sy: tr.sy,
          sz: tr.sx
        });
      }
    }
    var mergedLotusCrownGeo = mergeTransformedGeometry(THREE, petalGeo, lotusTransforms);

    var brazierTransforms = [];
    for (var bi = 0; bi < 8; bi++) {
      var a1 = (bi / 8) * M.TAU;
      brazierTransforms.push({ py: 0.00, rx: 0.32, ry: a1, sx: 1.38, sy: 1.12, sz: 1.38 });
      brazierTransforms.push({ py: 0.04, rx: 0.14, ry: a1 + Math.PI / 8, sx: 1.08, sy: 1.26, sz: 1.08 });
    }
    var mergedBrazierCrownGeo = mergeTransformedGeometry(THREE, petalGeo, brazierTransforms);

    var miniLotusTransforms = [];
    for (var mi = 0; mi < 6; mi++) {
      miniLotusTransforms.push({ py: 0.0, rx: 0.26, ry: (mi / 6) * M.TAU, sx: 1.05, sy: 1.0, sz: 1.05 });
    }
    var mergedMiniLotusGeo = mergeTransformedGeometry(THREE, petalGeo, miniLotusTransforms);

    var lampPts = [
      [0.00, -0.14], [0.035, -0.05], [0.02, 0.00],
      [0.14,  0.07], [0.22,   0.16], [0.23, 0.23],
      [0.15,  0.29], [0.18,   0.35], [0.08, 0.44], [0.00, 0.48]
    ].map(function (p) { return new THREE.Vector2(p[0], p[1]); });
    var lampBowlGeo = new THREE.LatheGeometry(lampPts, 8);
    lampBowlGeo.computeVertexNormals();

    var shikharaPts = [];
    for (var s = 0; s <= 24; s++) {
      var u = s / 24;
      var y = u * 4.65;
      var baseR = (1.0 - Math.pow(u, 1.32)) * 1.44 + 0.18;
      var stepLedge = (s % 2 === 0) ? 0.052 * (1.0 - u * 0.7) : -0.032 * (1.0 - u * 0.7);
      shikharaPts.push(new THREE.Vector2(Math.max(0.06, baseR + stepLedge), y));
    }
    shikharaPts.push(new THREE.Vector2(0.0, 4.72));
    var nagaraShikharaGeo = new THREE.LatheGeometry(shikharaPts, 16);
    nagaraShikharaGeo.computeVertexNormals();

    var kalashaPts = [
      [0.34, 0.00], [0.40, 0.08], [0.32, 0.16], [0.13, 0.22],
      [0.28, 0.38], [0.24, 0.52], [0.08, 0.62], [0.16, 0.72],
      [0.04, 0.90], [0.00, 1.12]
    ].map(function (p) { return new THREE.Vector2(p[0], p[1]); });
    var kalashaGeo = new THREE.LatheGeometry(kalashaPts, 16);
    kalashaGeo.computeVertexNormals();

    _geoCache = {
      balusterGeo: balusterGeo,
      pillarGoldBaseGeo: pillarGoldBaseGeo,
      pillarMarbleShaftGeo: pillarMarbleShaftGeo,
      pillarGoldCapGeo: pillarGoldCapGeo,
      petalGeo: petalGeo,
      mergedLotusCrownGeo: mergedLotusCrownGeo,
      mergedBrazierCrownGeo: mergedBrazierCrownGeo,
      mergedMiniLotusGeo: mergedMiniLotusGeo,
      lampBowlGeo: lampBowlGeo,
      nagaraShikharaGeo: nagaraShikharaGeo,
      kalashaGeo: kalashaGeo,
      subPlinthGeo: new THREE.BoxGeometry(1.18, 0.18, 1.18),
      plinthGeo: new THREE.BoxGeometry(1.04, 0.24, 1.04),
      abacusGeo: new THREE.BoxGeometry(1.04, 0.20, 1.04),
      corbelGeo: new THREE.BoxGeometry(1.36, 0.18, 0.34),
      sapphireNeckGeo: new THREE.CylinderGeometry(0.248, 0.248, 0.22, 16),
      flamePlaneGeo: new THREE.PlaneGeometry(0.46, 0.64),
      foliageCardGeo: new THREE.PlaneGeometry(1.92, 1.92),
      padPlaneGeo: new THREE.PlaneGeometry(1.48, 1.48),
      stamenGeo: new THREE.SphereGeometry(0.16, 12, 10)
    };
    return _geoCache;
  }

  // ==========================================================================
  // 3. SLENDER MOON-MARBLE & CHAMPAGNE-GOLD PILLAR + HANGING LAMP
  // ==========================================================================
  function buildWhiteMarbleGoldPillar(THREE, atelier, scaleX, scaleY, withBrackets) {
    var g = getArchGeometries(THREE);
    var mats = atelier.materials;
    var pillar = new THREE.Group();

    var subPlinth = new THREE.Mesh(g.subPlinthGeo, mats.celestialSapphireMat);
    subPlinth.position.y = 0.09;
    subPlinth.receiveShadow = true;
    pillar.add(subPlinth);

    var plinth = new THREE.Mesh(g.plinthGeo, mats.whiteMarbleMat);
    plinth.position.y = 0.29;
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    pillar.add(plinth);

    var goldBase = new THREE.Mesh(g.pillarGoldBaseGeo, mats.goldFiligreeMat);
    goldBase.position.y = 0.22;
    goldBase.castShadow = true;
    pillar.add(goldBase);

    var marbleShaft = new THREE.Mesh(g.pillarMarbleShaftGeo, mats.whiteMarbleMat);
    marbleShaft.position.y = 0.22;
    marbleShaft.castShadow = true;
    marbleShaft.receiveShadow = true;
    pillar.add(marbleShaft);

    var neckBand = new THREE.Mesh(g.sapphireNeckGeo, mats.celestialSapphireMat);
    neckBand.position.y = 2.75;
    pillar.add(neckBand);

    var goldTrimA = new THREE.Mesh(new THREE.TorusGeometry(0.245, 0.028, 8, 16), mats.glowingGoldMat);
    goldTrimA.rotation.x = Math.PI * 0.5;
    goldTrimA.position.y = 2.86;
    pillar.add(goldTrimA);

    var goldTrimB = goldTrimA.clone();
    goldTrimB.position.y = 2.64;
    pillar.add(goldTrimB);

    var goldCap = new THREE.Mesh(g.pillarGoldCapGeo, mats.goldFiligreeMat);
    goldCap.position.y = 0.22;
    goldCap.castShadow = true;
    pillar.add(goldCap);

    var abacus = new THREE.Mesh(g.abacusGeo, mats.whiteMarbleMat);
    abacus.position.y = 5.06;
    abacus.castShadow = true;
    pillar.add(abacus);

    if (withBrackets !== false) {
      var corbelA = new THREE.Mesh(g.corbelGeo, mats.goldFiligreeMat);
      corbelA.position.y = 5.20;
      pillar.add(corbelA);

      var corbelB = new THREE.Mesh(g.corbelGeo, mats.goldFiligreeMat);
      corbelB.rotation.y = Math.PI * 0.5;
      corbelB.position.y = 5.20;
      pillar.add(corbelB);
    }

    if (scaleX || scaleY) {
      pillar.scale.set(scaleX || 1, scaleY || 1, scaleX || 1);
    }
    return pillar;
  }

  function buildHangingChainLamp(THREE, atelier, chainLength, lampList, phase) {
    var g = getArchGeometries(THREE);
    var mats = atelier.materials;
    var len = chainLength || 1.25;
    var lampGrp = new THREE.Group();

    var chain = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, len, 6), mats.glowingGoldMat);
    chain.position.y = -len * 0.5;
    lampGrp.add(chain);

    var lantern = new THREE.Mesh(g.lampBowlGeo, mats.royalGoldMat);
    lantern.position.y = -len - 0.22;
    lampGrp.add(lantern);

    var flA = new THREE.Mesh(g.flamePlaneGeo, mats.flameSpriteMat);
    flA.scale.setScalar(0.58);
    flA.position.y = -len - 0.04;
    var flB = flA.clone();
    flB.rotation.y = Math.PI * 0.5;
    lampGrp.add(flA);
    lampGrp.add(flB);

    if (lampList) lampList.push({ group: lampGrp, phase: phase || 0 });
    return lampGrp;
  }

  // ==========================================================================
  // 4. MERGED GOLDEN LOTUS FIRE URN, SAROVAR LANTERN, FLOATING DIYA & GHAT DOCK
  // ==========================================================================
  function buildGoldenLotusFireUrn(THREE, atelier, scale, flameList, seed, withLight) {
    var g = getArchGeometries(THREE);
    var mats = atelier.materials;
    var urnGrp = new THREE.Group();
    if (scale && scale !== 1) urnGrp.scale.setScalar(scale);

    var basePlinth = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.14, 0.76), mats.royalGoldMat);
    basePlinth.position.y = 0.07;
    urnGrp.add(basePlinth);

    var pierCore = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.54, 0.62), mats.whiteMarbleMat);
    pierCore.position.y = 0.41;
    pierCore.castShadow = true;
    pierCore.receiveShadow = true;
    urnGrp.add(pierCore);

    var sapA = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.30, 0.38), mats.celestialSapphireMat);
    sapA.position.y = 0.41;
    var sapB = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.30, 0.65), mats.celestialSapphireMat);
    sapB.position.y = 0.41;
    urnGrp.add(sapA);
    urnGrp.add(sapB);

    var pierCap = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.14, 0.78), mats.whiteMarbleMat);
    pierCap.position.y = 0.74;
    pierCap.castShadow = true;
    urnGrp.add(pierCap);

    var goldRim = new THREE.Mesh(new THREE.BoxGeometry(0.81, 0.05, 0.81), mats.glowingGoldMat);
    goldRim.position.y = 0.81;
    urnGrp.add(goldRim);

    var brazierMesh = new THREE.Mesh(g.mergedBrazierCrownGeo, mats.glowingGoldMat);
    brazierMesh.position.y = 0.88;
    urnGrp.add(brazierMesh);

    var fireGrp = new THREE.Group();
    fireGrp.position.y = 1.24;
    var f1 = new THREE.Mesh(g.flamePlaneGeo, mats.flameSpriteMat);
    var f2 = new THREE.Mesh(g.flamePlaneGeo, mats.flameSpriteMat);
    f2.rotation.y = Math.PI * 0.5;
    fireGrp.add(f1);
    fireGrp.add(f2);
    urnGrp.add(fireGrp);

    var ptLight = null;
    if (withLight) {
      ptLight = new THREE.PointLight(0xffcb68, 0.90, 7.5, 1.8);
      ptLight.position.y = 1.42;
      urnGrp.add(ptLight);
    }

    if (flameList) flameList.push({ flame: fireGrp, light: ptLight, seed: seed || 108 });
    return urnGrp;
  }

  function buildFloatingLotusLanternPost(THREE, atelier, flameList, seed) {
    var g = getArchGeometries(THREE);
    var mats = atelier.materials;
    var post = new THREE.Group();

    var stem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.14, 1.45, 10), mats.royalGoldMat);
    stem.position.y = 0.72;
    post.add(stem);

    var cup = new THREE.Mesh(g.mergedMiniLotusGeo, mats.ivoryLotusPetalMat);
    cup.position.y = 1.42;
    post.add(cup);

    var flGrp = new THREE.Group();
    flGrp.position.y = 1.72;
    var fl1 = new THREE.Mesh(g.flamePlaneGeo, mats.flameSpriteMat);
    fl1.scale.setScalar(0.75);
    var fl2 = fl1.clone();
    fl2.rotation.y = Math.PI * 0.5;
    flGrp.add(fl1);
    flGrp.add(fl2);
    post.add(flGrp);

    if (flameList) flameList.push({ flame: flGrp, light: null, seed: seed || 308 });
    return post;
  }

  function buildFloatingSarovarDiya(THREE, atelier, flameList, seed) {
    var g = getArchGeometries(THREE);
    var mats = atelier.materials;
    var diya = new THREE.Group();

    var cup = new THREE.Mesh(g.mergedMiniLotusGeo, mats.glowingGoldMat);
    cup.scale.setScalar(0.72);
    diya.add(cup);

    var flGrp = new THREE.Group();
    flGrp.position.y = 0.22;
    var fl1 = new THREE.Mesh(g.flamePlaneGeo, mats.flameSpriteMat);
    fl1.scale.setScalar(0.45);
    var fl2 = fl1.clone();
    fl2.rotation.y = Math.PI * 0.5;
    flGrp.add(fl1);
    flGrp.add(fl2);
    diya.add(flGrp);

    if (flameList) flameList.push({ flame: flGrp, light: null, seed: seed || 420 });
    return diya;
  }

  function buildFloatingArrivalGhatDock(THREE, atelier, flameList) {
    var mats = atelier.materials;
    var dock = new THREE.Group();
    dock.name = 'FRONT_ARRIVAL_GHAT_DOCK';

    var deck = new THREE.Mesh(
      new THREE.CylinderGeometry(2.65, 2.72, 0.28, 48),
      mats.mandalaStageMat
    );
    deck.position.y = -0.14;
    deck.receiveShadow = true;
    dock.add(deck);

    var sapRim = new THREE.Mesh(
      new THREE.CylinderGeometry(2.74, 2.55, 0.52, 48),
      mats.celestialSapphireMat
    );
    sapRim.position.y = -0.44;
    dock.add(sapRim);

    var goldRim = new THREE.Mesh(
      new THREE.TorusGeometry(2.68, 0.09, 10, 48),
      mats.royalGoldMat
    );
    goldRim.rotation.x = Math.PI * 0.5;
    goldRim.position.y = -0.02;
    dock.add(goldRim);

    dock.add(buildCurvedMarbleBalustradeArc(THREE, atelier, 2.52, -1.15, 1.15, 0.0, 9));

    [-1.95, 1.95].forEach(function (ux, idx) {
      var u = buildGoldenLotusFireUrn(THREE, atelier, 0.78, flameList, 195 + idx * 29, false);
      u.position.set(ux, 0.0, 1.55);
      dock.add(u);
    });

    return dock;
  }

  // ==========================================================================
  // 5. GPU-INSTANCED BEVELED BALUSTRADES, STAIRCASES & REAL STEPPED BRIDGES!
  // ==========================================================================
  function buildCurvedMarbleBalustradeArc(THREE, atelier, radius, startAng, endAng, yBase, count) {
    var g = getArchGeometries(THREE);
    var mats = atelier.materials;
    var arcGrp = new THREE.Group();
    arcGrp.position.y = yBase || 0;

    var SEGS = Math.max(14, count * 2);
    var curbPts = [];
    var railPts = [];
    var goldPts = [];

    for (var i = 0; i <= SEGS; i++) {
      var u = i / SEGS;
      var a = M.lerp(startAng, endAng, u);
      var x = Math.sin(a) * radius;
      var z = Math.cos(a) * radius;
      curbPts.push(new THREE.Vector3(x, 0.07, z));
      railPts.push(new THREE.Vector3(x, 0.66, z));
      goldPts.push(new THREE.Vector3(x, 0.73, z));
    }

    var curbM = new THREE.Mesh(
      createBeveledProfileSweepGeo(THREE, new THREE.CatmullRomCurve3(curbPts), MOLDING_PROFILES.steppedBaseCurb, SEGS),
      mats.whiteMarbleMat
    );
    curbM.receiveShadow = true;
    arcGrp.add(curbM);

    var balInst = new THREE.InstancedMesh(g.balusterGeo, mats.whiteMarbleMat, count);
    balInst.castShadow = true;
    var dummy = new THREE.Object3D();
    for (var b = 0; b < count; b++) {
      var uB = (b + 0.5) / count;
      var aB = M.lerp(startAng, endAng, uB);
      dummy.position.set(Math.sin(aB) * radius, 0.13, Math.cos(aB) * radius);
      dummy.updateMatrix();
      balInst.setMatrixAt(b, dummy.matrix);
    }
    balInst.instanceMatrix.needsUpdate = true;
    arcGrp.add(balInst);

    var railM = new THREE.Mesh(
      createBeveledProfileSweepGeo(THREE, new THREE.CatmullRomCurve3(railPts), MOLDING_PROFILES.beveledHandrail, SEGS),
      mats.whiteMarbleMat
    );
    railM.castShadow = true;
    arcGrp.add(railM);

    arcGrp.add(new THREE.Mesh(
      createBeveledProfileSweepGeo(THREE, new THREE.CatmullRomCurve3(goldPts), MOLDING_PROFILES.goldCrestFillet, SEGS),
      mats.glowingGoldMat
    ));

    return arcGrp;
  }

  function buildLinearMarbleBalustrade(THREE, atelier, p1, p2, count) {
    var g = getArchGeometries(THREE);
    var mats = atelier.materials;
    var grp = new THREE.Group();

    var curbCurve = new THREE.LineCurve3(
      new THREE.Vector3(p1.x, p1.y + 0.07, p1.z),
      new THREE.Vector3(p2.x, p2.y + 0.07, p2.z)
    );
    var railCurve = new THREE.LineCurve3(
      new THREE.Vector3(p1.x, p1.y + 0.66, p1.z),
      new THREE.Vector3(p2.x, p2.y + 0.66, p2.z)
    );
    var goldCurve = new THREE.LineCurve3(
      new THREE.Vector3(p1.x, p1.y + 0.73, p1.z),
      new THREE.Vector3(p2.x, p2.y + 0.73, p2.z)
    );

    grp.add(new THREE.Mesh(
      createBeveledProfileSweepGeo(THREE, curbCurve, MOLDING_PROFILES.steppedBaseCurb, 4),
      mats.whiteMarbleMat
    ));
    var railM = new THREE.Mesh(
      createBeveledProfileSweepGeo(THREE, railCurve, MOLDING_PROFILES.beveledHandrail, 4),
      mats.whiteMarbleMat
    );
    railM.castShadow = true;
    grp.add(railM);
    grp.add(new THREE.Mesh(
      createBeveledProfileSweepGeo(THREE, goldCurve, MOLDING_PROFILES.goldCrestFillet, 4),
      mats.glowingGoldMat
    ));

    var n = count || 6;
    var balInst = new THREE.InstancedMesh(g.balusterGeo, mats.whiteMarbleMat, n);
    balInst.castShadow = true;
    var dummy = new THREE.Object3D();
    for (var i = 0; i < n; i++) {
      var u = (i + 0.5) / n;
      dummy.position.set(M.lerp(p1.x, p2.x, u), M.lerp(p1.y, p2.y, u) + 0.13, M.lerp(p1.z, p2.z, u));
      dummy.updateMatrix();
      balInst.setMatrixAt(i, dummy.matrix);
    }
    balInst.instanceMatrix.needsUpdate = true;
    grp.add(balInst);

    return grp;
  }

  function buildMarbleStaircase(THREE, atelier, cfg) {
    var mats = atelier.materials;
    var width = cfg.width || 3.4;
    var stepCount = cfg.steps || 10;
    var startY = cfg.startY || 0;
    var endY = cfg.endY || 1.2;
    var startZ = cfg.startZ || 0;
    var endZ = cfg.endZ || -3.6;

    var stairGrp = new THREE.Group();
    var stepD = Math.abs(endZ - startZ) / stepCount;
    var minY = Math.min(startY, endY) - 0.55;

    for (var i = 0; i < stepCount; i++) {
      var u = (i + 0.5) / stepCount;
      var topY = endY < startY ? M.lerp(startY, endY, i / stepCount) : M.lerp(startY, endY, (i + 1) / stepCount);
      var blockH = Math.max(0.24, topY - minY);
      var sz = M.lerp(startZ, endZ, u);

      var tread = new THREE.Mesh(new THREE.BoxGeometry(width, blockH, stepD + 0.08), mats.whiteMarbleMat);
      tread.position.set(0, topY - blockH * 0.5, sz);
      tread.receiveShadow = true;
      stairGrp.add(tread);

      var goldEdge = new THREE.Mesh(new THREE.BoxGeometry(width + 0.04, 0.04, 0.06), mats.glowingGoldMat);
      goldEdge.position.set(0, topY - 0.015, sz + (endZ < startZ ? stepD * 0.5 : -stepD * 0.5));
      stairGrp.add(goldEdge);
    }

    if (cfg.noRails !== true) {
      var halfW = width * 0.5 + 0.16;
      var balCount = Math.max(4, Math.round(stepCount * 0.8));
      stairGrp.add(buildLinearMarbleBalustrade(
        THREE, atelier,
        new THREE.Vector3(-halfW, startY, startZ),
        new THREE.Vector3(-halfW, endY, endZ),
        balCount
      ));
      stairGrp.add(buildLinearMarbleBalustrade(
        THREE, atelier,
        new THREE.Vector3(halfW, startY, startZ),
        new THREE.Vector3(halfW, endY, endZ),
        balCount
      ));
    }

    return stairGrp;
  }

  /**
   * FIXED v5.2: GPU-Instanced Solid Stepped White-Marble & 24K Gold Arched Bridge!
   * 100% outward normals (NO inverted transparent/blue top face!) + visible arched stairs!
   */
  function buildArchedMarbleBridge(THREE, atelier, spanLen, bridgeWidth, archRise) {
    var g = getArchGeometries(THREE);
    var mats = atelier.materials;
    var bridge = new THREE.Group();

    var L = spanLen || 4.25;
    var W = bridgeWidth || 1.72;
    var H = archRise || 0.62;
    var SEGS = 24;

    var railLPts = [];
    var railRPts = [];
    var goldLPts = [];
    var goldRPts = [];

    for (var i = 0; i <= SEGS; i++) {
      var u = i / SEGS;
      var x = (u - 0.5) * L;
      var y = Math.pow(Math.sin(u * Math.PI), 1.35) * H;
      railLPts.push(new THREE.Vector3(x, y + 0.58, -W * 0.46));
      railRPts.push(new THREE.Vector3(x, y + 0.58,  W * 0.46));
      goldLPts.push(new THREE.Vector3(x, y - 0.04, -W * 0.51));
      goldRPts.push(new THREE.Vector3(x, y - 0.04,  W * 0.51));
    }

    // 1. GPU-Instanced 24 Solid Stepped Marble Bridge Treads (1 Draw Call, 100% Solid Top!)
    var segLen = (L / SEGS) * 1.18;
    var treadGeo = new THREE.BoxGeometry(segLen, 0.30, W);
    var treadInst = new THREE.InstancedMesh(treadGeo, mats.whiteMarbleMat, SEGS);
    treadInst.castShadow = true;
    treadInst.receiveShadow = true;

    // 2. GPU-Instanced 24K Gold Step-Edge Accent Strips across the Arch!
    var goldStripGeo = new THREE.BoxGeometry(0.055, 0.045, W * 0.88);
    var goldStripInst = new THREE.InstancedMesh(goldStripGeo, mats.glowingGoldMat, SEGS);

    var dummy = new THREE.Object3D();
    for (var s = 0; s < SEGS; s++) {
      var uA = s / SEGS;
      var uB = (s + 1) / SEGS;
      var xA = (uA - 0.5) * L;
      var xB = (uB - 0.5) * L;
      var yA = Math.pow(Math.sin(uA * Math.PI), 1.35) * H;
      var yB = Math.pow(Math.sin(uB * Math.PI), 1.35) * H;
      var midX = (xA + xB) * 0.5;
      var midY = (yA + yB) * 0.5;
      var slope = Math.atan2(yB - yA, xB - xA);

      // Solid stepped marble tread (slightly flattened pitch for clear walking stairs!)
      dummy.position.set(midX, midY - 0.13, 0);
      dummy.rotation.set(0, 0, slope * 0.35);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      treadInst.setMatrixAt(s, dummy.matrix);

      // Gold nosing strip along each step edge
      dummy.position.set(midX, midY + 0.03, 0);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      goldStripInst.setMatrixAt(s, dummy.matrix);
    }
    treadInst.instanceMatrix.needsUpdate = true;
    goldStripInst.instanceMatrix.needsUpdate = true;
    bridge.add(treadInst);
    bridge.add(goldStripInst);

    // 3. Beveled Royal Gold Side Cornices & White-Marble Top Handrails
    bridge.add(new THREE.Mesh(
      createBeveledProfileSweepGeo(THREE, new THREE.CatmullRomCurve3(goldLPts), MOLDING_PROFILES.steppedBaseCurb, SEGS),
      mats.royalGoldMat
    ));
    bridge.add(new THREE.Mesh(
      createBeveledProfileSweepGeo(THREE, new THREE.CatmullRomCurve3(goldRPts), MOLDING_PROFILES.steppedBaseCurb, SEGS),
      mats.royalGoldMat
    ));

    bridge.add(new THREE.Mesh(
      createBeveledProfileSweepGeo(THREE, new THREE.CatmullRomCurve3(railLPts), MOLDING_PROFILES.beveledHandrail, SEGS),
      mats.whiteMarbleMat
    ));
    bridge.add(new THREE.Mesh(
      createBeveledProfileSweepGeo(THREE, new THREE.CatmullRomCurve3(railRPts), MOLDING_PROFILES.beveledHandrail, SEGS),
      mats.whiteMarbleMat
    ));

    // 4. GPU-Instanced Bridge Balusters (1 Draw Call!)
    var BAL_N = 11;
    var balInst = new THREE.InstancedMesh(g.balusterGeo, mats.whiteMarbleMat, BAL_N * 2);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(0.84);
    for (var b = 0; b < BAL_N; b++) {
      var uB2 = (b + 0.5) / BAL_N;
      var bx = (uB2 - 0.5) * L;
      var by = Math.pow(Math.sin(uB2 * Math.PI), 1.35) * H + 0.04;
      dummy.position.set(bx, by, -W * 0.46);
      dummy.updateMatrix();
      balInst.setMatrixAt(b * 2, dummy.matrix);

      dummy.position.set(bx, by, W * 0.46);
      dummy.updateMatrix();
      balInst.setMatrixAt(b * 2 + 1, dummy.matrix);
    }
    balInst.instanceMatrix.needsUpdate = true;
    bridge.add(balInst);

    return bridge;
  }

  // ==========================================================================
  // 6. MONUMENTAL TRIUMPHAL ARCH & WIDE SWEEPING COLONNADE WINGS
  // ==========================================================================
  function buildMonumentalTriumphalArch(THREE, atelier, lampList, sideSign) {
    var g = getArchGeometries(THREE);
    var mats = atelier.materials;
    var archRoot = new THREE.Group();

    var halfSpan = 2.40;
    var colScaleX = 1.15;
    var colScaleY = 1.24;
    var topY = 5.20 * colScaleY;

    var colA = buildWhiteMarbleGoldPillar(THREE, atelier, colScaleX, colScaleY, true);
    colA.position.set(-halfSpan, 0, 0);
    archRoot.add(colA);

    var colB = buildWhiteMarbleGoldPillar(THREE, atelier, colScaleX, colScaleY, true);
    colB.position.set(halfSpan, 0, 0);
    archRoot.add(colB);

    var SEGS = 36;
    var archH = 2.65;
    var vaultPts = [];
    var innerFoilPts = [];
    var outerTrimPts = [];

    for (var i = 0; i <= SEGS; i++) {
      var th = (i / SEGS) * Math.PI;
      var ax = -Math.cos(th) * halfSpan;
      var ay = topY + Math.sin(th) * archH;
      var cusp = Math.abs(Math.sin(th * 7)) * 0.18 * Math.sin(th);
      vaultPts.push(new THREE.Vector3(ax, ay, 0));
      innerFoilPts.push(new THREE.Vector3(ax * 0.90, topY + Math.sin(th) * (archH - 0.30) + cusp, 0));
      outerTrimPts.push(new THREE.Vector3(ax * 1.07, topY + Math.sin(th) * (archH + 0.26), 0));
    }

    archRoot.add(new THREE.Mesh(
      createBeveledProfileSweepGeo(THREE, new THREE.CatmullRomCurve3(vaultPts), MOLDING_PROFILES.monumentalArchVault, SEGS),
      mats.whiteMarbleMat
    ));
    archRoot.add(new THREE.Mesh(
      createBeveledProfileSweepGeo(THREE, new THREE.CatmullRomCurve3(innerFoilPts), MOLDING_PROFILES.goldArchMolding, SEGS),
      mats.goldFiligreeMat
    ));
    archRoot.add(new THREE.Mesh(
      createBeveledProfileSweepGeo(THREE, new THREE.CatmullRomCurve3(outerTrimPts), MOLDING_PROFILES.goldArchMolding, SEGS),
      mats.goldFiligreeMat
    ));

    var crestGrp = new THREE.Group();
    crestGrp.position.set(0, topY + archH + 0.45, 0);
    var crestShield = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.54, 0.40, 8), mats.celestialSapphireMat);
    crestShield.rotation.x = Math.PI * 0.5;
    crestGrp.add(crestShield);

    var crestSpire = new THREE.Mesh(g.kalashaGeo, mats.glowingGoldMat);
    crestSpire.position.y = 0.42;
    crestGrp.add(crestSpire);
    archRoot.add(crestGrp);

    var lampCenter = buildHangingChainLamp(THREE, atelier, 1.50, lampList, sideSign * 1.1);
    lampCenter.position.set(0, topY + archH - 0.35, 0);
    archRoot.add(lampCenter);

    var lampInner = buildHangingChainLamp(THREE, atelier, 1.35, lampList, sideSign * 2.3);
    lampInner.position.set(-sideSign * (halfSpan * 0.55), topY + archH * 0.52, 0);
    archRoot.add(lampInner);

    return archRoot;
  }

  function buildSweepingColonnadeWing(THREE, atelier, sideSign, lampList) {
    var mats = atelier.materials;
    var wingGrp = new THREE.Group();

    var colPts = [];
    var deckPts = [];
    var goldDeckPts = [];
    var COL_N = 9;

    for (var i = 0; i < COL_N; i++) {
      var u = i / (COL_N - 1);
      // Starts cleanly from rear quadrant (`z = -1.6m`) of the `z = 0.0m` Side Terrace!
      var x = sideSign * (M.lerp(12.6, 9.4, u) + Math.sin(u * Math.PI) * 2.4);
      var z = M.lerp(-1.6, -22.2, u);
      var y = M.lerp(0.16, 2.45, Math.pow(u, 1.15));

      deckPts.push(new THREE.Vector3(x, y - 0.20, z));
      goldDeckPts.push(new THREE.Vector3(x, y - 0.06, z));

      var col = buildWhiteMarbleGoldPillar(THREE, atelier, 0.84, 0.94, true);
      col.position.set(x, y, z);
      wingGrp.add(col);

      colPts.push(new THREE.Vector3(x, y + 4.86, z));

      if (i > 0 && i < COL_N - 1 && i % 2 === 1) {
        var lamp = buildHangingChainLamp(THREE, atelier, 1.25, lampList, i * 0.85 + sideSign);
        lamp.position.set(x, y + 4.58, z);
        wingGrp.add(lamp);
      }
    }

    var walkwayProfile = [
      [-1.28, -0.45], [1.28, -0.45], [1.34, 0.22], [-1.34, 0.22]
    ];
    var walkwayMesh = new THREE.Mesh(
      createBeveledProfileSweepGeo(THREE, new THREE.CatmullRomCurve3(deckPts), walkwayProfile, 36),
      mats.whiteMarbleMat
    );
    walkwayMesh.receiveShadow = true;
    wingGrp.add(walkwayMesh);

    var goldBorderProfile = [
      [-1.40, -0.12], [1.40, -0.12], [1.40, 0.09], [-1.40, 0.09]
    ];
    wingGrp.add(new THREE.Mesh(
      createBeveledProfileSweepGeo(THREE, new THREE.CatmullRomCurve3(goldDeckPts), goldBorderProfile, 36),
      mats.royalGoldMat
    ));

    var topCurve = new THREE.CatmullRomCurve3(colPts);
    wingGrp.add(new THREE.Mesh(
      createBeveledProfileSweepGeo(THREE, topCurve, MOLDING_PROFILES.prastaraCorniceBeam, 36),
      mats.whiteMarbleMat
    ));

    var topGoldPts = colPts.map(function (p) { return new THREE.Vector3(p.x, p.y + 0.05, p.z); });
    wingGrp.add(new THREE.Mesh(
      createBeveledProfileSweepGeo(THREE, new THREE.CatmullRomCurve3(topGoldPts), MOLDING_PROFILES.goldArchMolding, 36),
      mats.goldFiligreeMat
    ));

    return wingGrp;
  }

  // ==========================================================================
  // 7. CHISELED BRAND ARCHITRAVE, JHAROKHA, GPU-INSTANCED TREE & MERGED LOTUS
  // ==========================================================================
  function buildEngravedBrandArchitrave(THREE, atelier, width, height) {
    var mats = atelier.materials;
    var g = getArchGeometries(THREE);
    var w = width || 9.2;
    var h = height || 2.1;
    var plaqueGrp = new THREE.Group();
    plaqueGrp.name = 'THE_UNTOLD_VERSE_ENGRAVED_ARCHITRAVE';

    plaqueGrp.add(new THREE.Mesh(new THREE.BoxGeometry(w + 0.65, h + 0.45, 0.42), mats.whiteMarbleMat));

    var topLip = new THREE.Mesh(new THREE.BoxGeometry(w + 0.95, 0.18, 0.62), mats.royalGoldMat);
    topLip.position.y = h * 0.5 + 0.28;
    plaqueGrp.add(topLip);

    var botLip = new THREE.Mesh(new THREE.BoxGeometry(w + 0.85, 0.16, 0.56), mats.royalGoldMat);
    botLip.position.y = -h * 0.5 - 0.25;
    plaqueGrp.add(botLip);

    var engravedFace = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mats.brandEngravingMat);
    engravedFace.position.z = 0.23;
    plaqueGrp.add(engravedFace);

    [-w * 0.5 - 0.26, w * 0.5 + 0.26].forEach(function (kx) {
      var fin = new THREE.Mesh(g.kalashaGeo, mats.glowingGoldMat);
      fin.scale.setScalar(0.55);
      fin.position.set(kx, h * 0.5 + 0.36, 0.08);
      plaqueGrp.add(fin);
    });

    return plaqueGrp;
  }

  function buildRecessedJharokhaWindow(THREE, atelier, scale) {
    var mats = atelier.materials;
    var jh = new THREE.Group();
    if (scale) jh.scale.setScalar(scale);

    var sill = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.16, 0.46), mats.royalGoldMat);
    sill.position.set(0, -1.12, 0.16);
    jh.add(sill);

    var chhajja = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.18, 0.54), mats.royalGoldMat);
    chhajja.position.set(0, 1.18, 0.20);
    chhajja.rotation.x = 0.18;
    jh.add(chhajja);

    [-0.58, 0.58].forEach(function (cx) {
      var col = buildWhiteMarbleGoldPillar(THREE, atelier, 0.22, 0.44, false);
      col.position.set(cx, -1.05, 0.14);
      jh.add(col);
    });

    var jaliScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 2.15), mats.jharokhaJaliMat);
    jaliScreen.position.set(0, 0.02, 0.04);
    jh.add(jaliScreen);

    var archTop = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.09, 8, 16, Math.PI), mats.royalGoldMat);
    archTop.position.set(0, 0.72, 0.14);
    jh.add(archTop);

    return jh;
  }

  function build360VolumetricKalpavrikshaTree(THREE, atelier, scale, sideSign) {
    var g = getArchGeometries(THREE);
    var mats = atelier.materials;
    var s = sideSign || 1;
    var tree = new THREE.Group();
    if (scale) tree.scale.setScalar(scale);

    var barkMat = mats.kalpavrikshaBarkMat || mats.whiteMarbleMat;
    var foliageMat = mats.kalpavrikshaFoliageMat;
    if (foliageMat) {
      foliageMat.transparent = false;
      foliageMat.alphaTest = 0.36;
    }

    var trunkCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(s * 0.26, 1.25, 0.12),
      new THREE.Vector3(-s * 0.14, 2.55, -0.10),
      new THREE.Vector3(s * 0.28, 3.68, 0.14)
    ]);
    var trunkMesh = new THREE.Mesh(
      createTaperedBranchGeo(THREE, trunkCurve, 0.34, 0.13, 10, 12, 0.55),
      barkMat
    );
    trunkMesh.castShadow = true;
    tree.add(trunkMesh);

    var branchTips = [
      [0.0, 4.35, 0.0],
      [s * 1.55, 3.45, 0.60],
      [-s * 1.45, 3.55, -0.50],
      [s * 0.75, 3.90, -1.35],
      [-s * 0.65, 3.80, 1.38],
      [s * 1.25, 4.30, -0.75],
      [-s * 1.18, 4.20, 0.82],
      [s * 0.52, 4.82, 0.48],
      [-s * 0.50, 4.72, -0.48],
      [s * 1.75, 3.95, -0.10],
      [-s * 1.65, 4.00, 0.18],
      [0.0, 4.10, 1.48]
    ];

    var orientations = [
      [0, 0, 0],
      [0, Math.PI * 0.5, 0],
      [0.36, Math.PI * 0.25, 0.20],
      [Math.PI * 0.45, 0.65, 0]
    ];

    var totalCards = branchTips.length * orientations.length;
    var instCanopy = new THREE.InstancedMesh(g.foliageCardGeo, foliageMat, totalCards);
    var dummy = new THREE.Object3D();
    var idx = 0;

    for (var b = 0; b < branchTips.length; b++) {
      var tip = branchTips[b];
      var bCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 2.05 + (b % 4) * 0.32, 0),
        new THREE.Vector3(tip[0] * 0.52, tip[1] - 0.32, tip[2] * 0.52),
        new THREE.Vector3(tip[0], tip[1], tip[2])
      ]);
      tree.add(new THREE.Mesh(
        createTaperedBranchGeo(THREE, bCurve, 0.12, 0.038, 7, 8, 0.0),
        barkMat
      ));

      for (var o = 0; o < orientations.length; o++) {
        var rot = orientations[o];
        dummy.position.set(tip[0], tip[1], tip[2]);
        dummy.rotation.set(rot[0], rot[1] + b * 0.42, rot[2]);
        dummy.scale.setScalar(0.95 + (b % 3) * 0.08);
        dummy.updateMatrix();
        instCanopy.setMatrixAt(idx++, dummy.matrix);
      }
    }
    instCanopy.instanceMatrix.needsUpdate = true;
    tree.add(instCanopy);

    return tree;
  }

  function buildGiantWaterLotus(THREE, atelier, scale) {
    var g = getArchGeometries(THREE);
    var mats = atelier.materials;
    if (mats.lotusPadMat) {
      mats.lotusPadMat.transparent = false;
      mats.lotusPadMat.alphaTest = 0.35;
    }

    var lotus = new THREE.Group();
    if (scale) lotus.scale.setScalar(scale);

    var padInst = new THREE.InstancedMesh(g.padPlaneGeo, mats.lotusPadMat, 3);
    var dummy = new THREE.Object3D();
    var padSpecs = [
      [0, 0, 1.0, 0.2],
      [-0.58, 0.42, 0.72, 2.1],
      [0.56, 0.38, 0.66, -1.6]
    ];
    for (var p = 0; p < 3; p++) {
      var ps = padSpecs[p];
      dummy.position.set(ps[0], 0.016 + p * 0.005, ps[1]);
      dummy.rotation.set(-Math.PI * 0.5, 0, ps[3]);
      dummy.scale.setScalar(ps[2]);
      dummy.updateMatrix();
      padInst.setMatrixAt(p, dummy.matrix);
    }
    padInst.instanceMatrix.needsUpdate = true;
    lotus.add(padInst);

    lotus.add(new THREE.Mesh(g.mergedLotusCrownGeo, mats.ivoryLotusPetalMat));

    var stamen = new THREE.Mesh(g.stamenGeo, mats.glowingGoldMat);
    stamen.scale.set(1.25, 0.78, 1.25);
    stamen.position.y = 0.18;
    lotus.add(stamen);

    return lotus;
  }

  var SwarglokArchKitAPI = {
    MOLDING_PROFILES: MOLDING_PROFILES,
    mergeTransformedGeometry: mergeTransformedGeometry,
    createBeveledProfileSweepGeo: createBeveledProfileSweepGeo,
    createTaperedBranchGeo: createTaperedBranchGeo,
    getArchGeometries: getArchGeometries,
    buildWhiteMarbleGoldPillar: buildWhiteMarbleGoldPillar,
    buildHangingChainLamp: buildHangingChainLamp,
    buildGoldenLotusFireUrn: buildGoldenLotusFireUrn,
    buildFloatingLotusLanternPost: buildFloatingLotusLanternPost,
    buildFloatingSarovarDiya: buildFloatingSarovarDiya,
    buildFloatingArrivalGhatDock: buildFloatingArrivalGhatDock,
    buildCurvedMarbleBalustradeArc: buildCurvedMarbleBalustradeArc,
    buildLinearMarbleBalustrade: buildLinearMarbleBalustrade,
    buildMarbleStaircase: buildMarbleStaircase,
    buildArchedMarbleBridge: buildArchedMarbleBridge,
    buildMonumentalTriumphalArch: buildMonumentalTriumphalArch,
    buildSweepingColonnadeWing: buildSweepingColonnadeWing,
    buildEngravedBrandArchitrave: buildEngravedBrandArchitrave,
    buildRecessedJharokhaWindow: buildRecessedJharokhaWindow,
    build360VolumetricKalpavrikshaTree: build360VolumetricKalpavrikshaTree,
    buildGiantWaterLotus: buildGiantWaterLotus
  };

  STUDIO._SwarglokArchKit = SwarglokArchKitAPI;
  STUDIO.registerModule('world_01b_swarglok_archkit', SwarglokArchKitAPI, { version: '5.2.0', phase: 3 });
})(window);