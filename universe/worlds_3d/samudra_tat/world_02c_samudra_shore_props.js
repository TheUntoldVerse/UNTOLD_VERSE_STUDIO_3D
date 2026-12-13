/**
 * ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO (v8.1 — Final Cinema Photoreal Polish)
 * WORLD #2 (MODULE 3 OF 5):
 *   universe/worlds_3d/samudra_tat/world_02c_samudra_shore_props.js
 * ----------------------------------------------------------------------------
 * High-Detail Dusk Coastal Beach, 2 Luminous Mirror Sunset Tidal Pools, Smooth
 * High-Poly Volcanic Sea-Rocks, Hanuman Ekanta Shila, Wide-Framing Lush Green
 * 26-Frond Coconut Palms & 210 Ultra-Fine 18-Ribbon Emerald Dune Grass Clumps:
 *
 *  v8.1 FINAL POLISH UPGRADES (Direct Producer QC Fixes):
 *   1. ZERO LOW-POLY ROCK FACETS: Foreground coastal promontories upgraded to
 *      high-subdivision `IcosahedronGeometry(1.0, 5)` (2,562 smooth vertices)
 *      with soft organic `tanh` rock ridges & sand-embedded skirts!
 *   2. 3.2x SHARPER CLOSE-UP DRY SAND: Beach UV repeat upgraded to `9.5m x 8.0m`
 *      matching `02a`'s seamlessly tileable matte sand (zero blurry clay, zero
 *      greasy sky reflection on dry soil!).
 *   3. LUSH "HARA-BHARA" EMERALD WIND & WIDER FRAMING PALMS: Primary palms moved
 *      to `x = ±7.7m, h = 9.1m` opening the central Sun & Swarna Lanka panorama,
 *      with fresh emerald-lime chlorophyll glow (`0x78c93a`)!
 *   4. ULTRA-FINE 18-RIBBON COASTAL GRASS (`0.14m` slender wispy blades — ZERO
 *      chunky cutouts!) + Wider Luminous Sunset Mirror Tidal Pools (`1.92m`)!
 *   5. 100% Adreno `Bloom ON`-Safe (ZERO normalMap, ZERO pow(0.0, float)!).
 *
 * 100% Deterministic (`timeSec` + `Mulberry32` — ZERO Math.random()!).
 * ============================================================================
 */
(function (global) {
  'use strict';

  var STUDIO = global.UNTOLD_STUDIO;
  if (!STUDIO || !STUDIO.MathKit) {
    throw new Error('UNTOLD_STUDIO: core/engine_3d.js must be loaded before world_02c_samudra_shore_props.js');
  }
  var M = STUDIO.MathKit;
  var GOLDEN_ANGLE = 2.399963229728653;

  // ==========================================================================
  // SECTION 1: HIGH-FPS GEOMETRY KERNEL & HIGH-RES SMOOTH ROCK SCULPTOR
  // ==========================================================================
  function mergeTransformedGeometry(THREE, items) {
    var totalVerts = 0, totalIndices = 0, prepared = [];
    for (var i = 0; i < items.length; i++) {
      if (!items[i] || !items[i].geo) continue;
      var g = items[i].geo.clone();
      if (items[i].matrix) g.applyMatrix4(items[i].matrix);
      var pos = g.attributes.position;
      if (!pos) continue;
      if (!g.attributes.normal) g.computeVertexNormals();
      prepared.push({ pos: pos, norm: g.attributes.normal, uv: g.attributes.uv, idx: g.index });
      totalVerts += pos.count;
      totalIndices += g.index ? g.index.count : pos.count;
    }

    var positions = new Float32Array(totalVerts * 3);
    var normals = new Float32Array(totalVerts * 3);
    var uvs = new Float32Array(totalVerts * 2);
    var indices = new Uint32Array(totalIndices);
    var vOff = 0, iOff = 0;

    for (var j = 0; j < prepared.length; j++) {
      var p = prepared[j], cnt = p.pos.count;
      positions.set(p.pos.array, vOff * 3);
      normals.set(p.norm.array, vOff * 3);
      if (p.uv) uvs.set(p.uv.array, vOff * 2);
      if (p.idx) {
        var ia = p.idx.array;
        for (var k = 0; k < ia.length; k++) indices[iOff + k] = ia[k] + vOff;
        iOff += ia.length;
      } else {
        for (var k2 = 0; k2 < cnt; k2++) indices[iOff + k2] = vOff + k2;
        iOff += cnt;
      }
      vOff += cnt;
    }

    var merged = new THREE.BufferGeometry();
    merged.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    merged.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
    merged.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    merged.setIndex(new THREE.BufferAttribute(indices, 1));
    return merged;
  }

  function recomputeBoxProjectedUVs(THREE, geo, scaleU, scaleV) {
    if (!geo.attributes.normal) geo.computeVertexNormals();
    var pos = geo.attributes.position, norm = geo.attributes.normal, cnt = pos.count;
    var uvArr = new Float32Array(cnt * 2);
    var su = scaleU || 0.52, sv = scaleV || 0.52;
    for (var i = 0; i < cnt; i++) {
      var x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      var nx = Math.abs(norm.getX(i)), ny = Math.abs(norm.getY(i)), nz = Math.abs(norm.getZ(i));
      if (ny >= nx && ny >= nz) { uvArr[i * 2] = x * su + 0.5; uvArr[i * 2 + 1] = z * sv + 0.5; }
      else if (nx >= ny && nx >= nz) { uvArr[i * 2] = z * su + 0.5; uvArr[i * 2 + 1] = y * sv + 0.5; }
      else { uvArr[i * 2] = x * su + 0.5; uvArr[i * 2 + 1] = y * sv + 0.5; }
    }
    geo.setAttribute('uv', new THREE.BufferAttribute(uvArr, 2));
    return geo;
  }

  function createTaperedBranchGeo(THREE, points, rBottom, rTop, radialSegs, tubularSegs, gnarlSeed) {
    var rSeg = radialSegs || 12, tSeg = tubularSegs || 28, s = gnarlSeed || 0;
    var curve = new THREE.CatmullRomCurve3(points);
    var frames = curve.computeFrenetFrames(tSeg, false);
    var positions = new Float32Array((tSeg + 1) * (rSeg + 1) * 3);
    var uvs = new Float32Array((tSeg + 1) * (rSeg + 1) * 2);
    var indices = [];
    var vp = 0, up = 0;

    for (var i = 0; i <= tSeg; i++) {
      var u = i / tSeg, pt = curve.getPointAt(u), N = frames.normals[i], B = frames.binormals[i];
      var rootFlare = u < 0.16 ? Math.pow(1.0 - u / 0.16, 2.0) * (rBottom * 0.45) : 0.0;
      var ringScar = Math.sin(u * 32.0 * M.TAU) * 0.009 * (1.0 - u * 0.3);
      var baseR = M.lerp(rBottom, rTop, Math.pow(u, 0.85)) + rootFlare + ringScar;

      for (var j = 0; j <= rSeg; j++) {
        var v = j / rSeg, th = v * M.TAU, cT = Math.cos(th), sT = Math.sin(th);
        var flute = u < 0.20 ? Math.sin(th * 6.0 + s) * (0.018 * (1.0 - u / 0.20)) : 0.0;
        var r = baseR + flute;
        positions[vp + 0] = pt.x + r * (cT * N.x + sT * B.x);
        positions[vp + 1] = pt.y + r * (cT * N.y + sT * B.y);
        positions[vp + 2] = pt.z + r * (cT * N.z + sT * B.z);
        vp += 3; uvs[up + 0] = v; uvs[up + 1] = u; up += 2;
      }
    }
    var st = rSeg + 1;
    for (var ti = 0; ti < tSeg; ti++) for (var rj = 0; rj < rSeg; rj++) {
      var a = ti * st + rj, b = (ti + 1) * st + rj; indices.push(a, b, a + 1, b, b + 1, a + 1);
    }
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    geo.setIndex(indices); geo.computeVertexNormals();
    return geo;
  }

  /**
   * High-Resolution Smooth-Sculpted Coastal Volcanic Boulder Geometry (`detail = 4 or 5`):
   *  - Eliminates ALL flat low-poly triangle facets seen in `v8.0` foreground rocks!
   *  - Uses smooth C1 `tanh` wave-worn coastal strata & gentle flared base skirt!
   */
  function createTriplanarBoulderGeo(THREE, radX, radY, radZ, flatTopFactor, seed, detailLevel) {
    var det = detailLevel !== undefined ? detailLevel : 4;
    var geo = new THREE.IcosahedronGeometry(1.0, det);
    var pos = geo.attributes.position;
    var rng = M.mulberry32((seed | 0) || 501);
    var flatTop = flatTopFactor !== undefined ? flatTopFactor : 0.52;

    var texMod = STUDIO._SamudraTextures;
    var rockNoise = texMod && texMod.FastNoise2D ? new texMod.FastNoise2D((seed | 0) + 17) : null;

    var planes = [];
    for (var p = 0; p < 8; p++) {
      var th = rng() * M.TAU, ph = (rng() - 0.5) * Math.PI * 0.72;
      planes.push({ nx: Math.cos(ph) * Math.cos(th), ny: Math.sin(ph), nz: Math.cos(ph) * Math.sin(th), dist: 0.78 + rng() * 0.22 });
    }

    for (var i = 0; i < pos.count; i++) {
      var x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);

      // Smooth C1 rounded coastal erosion facets (NO sharp harsh polygon creases!)
      for (var k = 0; k < planes.length; k++) {
        var pl = planes[k];
        var dot = x * pl.nx + y * pl.ny + z * pl.nz;
        if (dot > pl.dist) {
          var excess = Math.tanh((dot - pl.dist) * 2.2) * 0.28;
          x -= pl.nx * excess; y -= pl.ny * excess; z -= pl.nz * excess;
        }
      }

      if (y > 0.28 && flatTop > 0) y = M.lerp(y, 0.30 + (y - 0.28) * 0.18, flatTop);
      // Flared basal skirt so rocks anchor organically into the beach sand!
      var baseFlare = y < -0.10 ? (1.0 + M.clamp((-0.10 - y) * 0.32, 0.0, 0.24)) : 1.0;
      if (y < -0.42) y = -0.42 + (y + 0.42) * 0.16;

      var nCrag = rockNoise ? rockNoise.fbm2(x * 2.4 + z * 1.1, y * 2.8 + seed * 0.1, 3, 0.5, 2.0) * 0.14 : 0.0;
      var strata = Math.sin(y * 11.5 + x * 2.0 + seed) * 0.048;
      var scXZ = (1.0 + strata + nCrag) * baseFlare;

      pos.setXYZ(i, x * radX * scXZ, y * radY * (1.0 + strata * 0.3 + nCrag * 0.5), z * radZ * scXZ);
    }

    geo.computeVertexNormals();
    recomputeBoxProjectedUVs(THREE, geo, 0.58 / Math.max(0.4, radX), 0.58 / Math.max(0.3, radY));
    return geo;
  }

  // ==========================================================================
  // SECTION 2: 100% ADRENO `NaN`-FREE LUSH EMERALD BOTANICAL WIND HOOK
  // ==========================================================================
  var _botanicalUniforms = [];

  function injectSafeBotanicalWind(THREE, material, opts) {
    var o = Object.assign({
      tag: 'v81_wind', isPalm: true, ampMain: 0.14, ampFlutter: 0.05, freq: 2.0, rimHex: 0x78c93a, rimIntensity: 0.28
    }, opts || {});
    var uObj = { uTime: { value: 0.0 }, uRimCol: { value: new THREE.Color(o.rimHex) }, uRimInt: { value: o.rimIntensity } };
    _botanicalUniforms.push(uObj);

    material.customProgramCacheKey = function () { return o.tag; };
    material.onBeforeCompile = function (shader) {
      shader.uniforms.uBotTime = uObj.uTime; shader.uniforms.uBotRimCol = uObj.uRimCol; shader.uniforms.uBotRimInt = uObj.uRimInt;
      shader.vertexShader = 'uniform float uBotTime;\nvarying float vBotTip;\n' + shader.vertexShader;
      var vCode = o.isPalm
        ? [
            '#include <begin_vertex>',
            'vec4 bWp = modelMatrix * vec4(transformed, 1.0);',
            '#ifdef USE_INSTANCING', '  bWp = modelMatrix * instanceMatrix * vec4(transformed, 1.0);', '#endif',
            'float sd = clamp(1.0 - uv.y, 0.0, 1.0); float sd2 = sd * sd; vBotTip = 0.22 + 0.78 * sd;',
            'float gPh = uBotTime * ' + o.freq.toFixed(3) + ' + bWp.x * 0.40 + bWp.z * 0.34;',
            'transformed.y += (sin(gPh) * ' + o.ampMain.toFixed(4) + ' * sd2 + cos(gPh * 2.6 + sd * 8.0) * ' + o.ampFlutter.toFixed(4) + ' * abs(uv.x - 0.5) * 2.0 * sd);',
            'transformed.x += sin(gPh * 0.8 + sd * 3.0) * ' + (o.ampMain * 0.52).toFixed(4) + ' * sd2;'
          ].join('\n')
        : [
            '#include <begin_vertex>',
            'vec4 bWp = modelMatrix * vec4(transformed, 1.0);',
            '#ifdef USE_INSTANCING', '  bWp = modelMatrix * instanceMatrix * vec4(transformed, 1.0);', '#endif',
            'float bh = clamp(1.0 - uv.y, 0.0, 1.0); float bh2 = bh * bh; vBotTip = 0.16 + 0.84 * bh;',
            'float gPh = uBotTime * ' + o.freq.toFixed(3) + ' + bWp.x * 0.62 + bWp.z * 0.50;',
            'transformed.x += sin(gPh) * ' + o.ampMain.toFixed(4) + ' * bh2;',
            'transformed.z += cos(gPh * 0.85 + bWp.x) * ' + (o.ampMain * 0.6).toFixed(4) + ' * bh2;'
          ].join('\n');
      shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>', vCode);
      shader.fragmentShader = 'uniform vec3 uBotRimCol;\nuniform float uBotRimInt;\nvarying float vBotTip;\n' + shader.fragmentShader;
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <dithering_fragment>',
        '#include <dithering_fragment>\ngl_FragColor.rgb = clamp(gl_FragColor.rgb + uBotRimCol * clamp(vBotTip, 0.0, 1.0) * uBotRimInt * diffuseColor.rgb, 0.0, 2.0);'
      );
    };
    material.needsUpdate = true;
    return material;
  }

  // ==========================================================================
  // SECTION 3: 3.2x SHARPER CLOSE-UP MATTE DUSK BEACH TERRAIN (`y = 0.000m`)
  // ==========================================================================
  // Slightly wider, more prominent Sunset Mirror Tidal Pools (Exact Image #3!)
  var TIDAL_POOLS = [
    { x: -3.25, z: 1.80, rx: 1.92, rz: 0.86, seed: 801 },
    { x:  3.35, z: 1.90, rx: 1.98, rz: 0.88, seed: 802 }
  ];

  function sampleDuskBeachElevationAt(worldX, worldZ, oceanMod, noiseInst) {
    var zShore = oceanMod ? oceanMod.computeShorelineZ(worldX) : (-3.4 - 0.0008 * worldX * worldX);
    var distInland = worldZ - zShore;

    if (distInland < 1.25) {
      var waterT = M.clamp((1.25 - distInland) / 10.5, 0.0, 1.0);
      return -Math.pow(waterT, 1.18) * 2.45;
    }

    var stageClearX = M.smoothstep(9.0, 22.0, Math.abs(worldX));
    var stageClearZ = M.smoothstep(6.2, 16.5, worldZ);
    var duneEnv = Math.max(stageClearX, stageClearZ) * M.smoothstep(1.25, 3.8, distInland);

    var y = 0.0;
    if (noiseInst && duneEnv > 0.001) {
      var n1 = noiseInst.fbm2(worldX * 0.042, worldZ * 0.048, 3, 0.5, 2.0) * 0.5 + 0.5;
      var n2 = noiseInst.ridged2(worldX * 0.065 + 2.4, worldZ * 0.065 + 1.1, 3, 0.5, 2.0);
      y = (n1 * 0.65 + n2 * 0.65) * 1.05 * duneEnv;
    }

    // Gently recess both Sunset Tidal Pool basins into the matte sand
    for (var p = 0; p < TIDAL_POOLS.length; p++) {
      var tp = TIDAL_POOLS[p];
      var dPool = Math.hypot((worldX - tp.x) / (tp.rx * 1.12), (worldZ - tp.z) / (tp.rz * 1.12));
      if (dPool < 1.22) {
        y -= (1.0 - M.smoothstep(0.45, 1.04, dPool)) * 0.065;
      }
    }

    var farRad = Math.hypot(worldX / 78.0, (worldZ - 14.0) / 48.0);
    return M.lerp(y, -2.55, M.smoothstep(0.76, 1.16, farRad));
  }

  function buildDuskCoastalShoreTerrain(THREE, mats, oceanMod, noiseInst) {
    var SEGS_X = 124, SEGS_Z = 84;
    var positions = new Float32Array((SEGS_X + 1) * (SEGS_Z + 1) * 3);
    var uvs = new Float32Array((SEGS_X + 1) * (SEGS_Z + 1) * 2);
    var indices = new Uint32Array(SEGS_X * SEGS_Z * 6);
    var vp = 0, up = 0;

    for (var iz = 0; iz <= SEGS_Z; iz++) {
      var v = iz / SEGS_Z;
      var worldZ;
      if (v <= 0.30) worldZ = M.lerp(-14.5, -3.4, v / 0.30);
      else if (v <= 0.78) worldZ = M.lerp(-3.4, 14.0, (v - 0.30) / 0.48);
      else worldZ = M.lerp(14.0, 56.0, (v - 0.78) / 0.22);

      for (var ix = 0; ix <= SEGS_X; ix++) {
        var sX = (ix / SEGS_X - 0.5) * 2.0;
        var worldX = sX * (24.0 + 66.0 * sX * sX);
        positions[vp + 0] = worldX;
        positions[vp + 1] = sampleDuskBeachElevationAt(worldX, worldZ, oceanMod, noiseInst);
        positions[vp + 2] = worldZ;
        vp += 3;

        // 3.2x SHARPER CLOSE-UP DRY SAND TILING (`9.5m x 8.0m` seamless tile!)
        uvs[up + 0] = worldX / 9.5;
        uvs[up + 1] = worldZ / 8.0;
        up += 2;
      }
    }

    var ptr = 0, st = SEGS_X + 1;
    for (var rz = 0; rz < SEGS_Z; rz++) for (var rx = 0; rx < SEGS_X; rx++) {
      var a = rz * st + rx, b = (rz + 1) * st + rx;
      indices[ptr++] = a; indices[ptr++] = b; indices[ptr++] = a + 1;
      indices[ptr++] = b; indices[ptr++] = b + 1; indices[ptr++] = a + 1;
    }

    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    geo.setIndex(new THREE.BufferAttribute(indices, 1));
    geo.computeVertexNormals();

    var mesh = new THREE.Mesh(geo, mats.beachSandMat);
    mesh.name = 'DUSK_180_MATTE_GRANULAR_BEACH';
    mesh.receiveShadow = true;
    return mesh;
  }

  // ==========================================================================
  // SECTION 4: 2 WIDER LUMINOUS SUNSET-MIRROR TIDAL POOLS
  // ==========================================================================
  function buildSunsetTidalPools(THREE, mats, oceanMod) {
    var grp = new THREE.Group(); grp.name = 'FOREGROUND_SUNSET_TIDAL_POOLS';
    var poolMat = oceanMod && oceanMod.createTidalPoolMirrorShader
      ? oceanMod.createTidalPoolMirrorShader(THREE)
      : new THREE.MeshBasicMaterial({ color: 0xd98a5c, transparent: true, opacity: 0.88 });

    var poolGeo = new THREE.PlaneGeometry(2.0, 2.0, 1, 1);
    poolGeo.rotateX(-Math.PI * 0.5);

    var rimStoneItems = [];
    for (var p = 0; p < TIDAL_POOLS.length; p++) {
      var tp = TIDAL_POOLS[p];
      var waterM = new THREE.Mesh(poolGeo, poolMat);
      waterM.position.set(tp.x, -0.016, tp.z);
      waterM.scale.set(tp.rx, 1.0, tp.rz);
      waterM.renderOrder = 2;
      grp.add(waterM);

      var rng = M.mulberry32(tp.seed);
      for (var k = 0; k < 6; k++) {
        var ang = (k / 6) * M.TAU + rng() * 0.4;
        var sx = tp.x + Math.cos(ang) * tp.rx * 0.96;
        var sz = tp.z + Math.sin(ang) * tp.rz * 0.96;
        var stGeo = createTriplanarBoulderGeo(THREE, 0.16 + rng() * 0.14, 0.08 + rng() * 0.05, 0.14 + rng() * 0.10, 0.50, tp.seed + k, 3);
        rimStoneItems.push({ geo: stGeo, matrix: new THREE.Matrix4().makeTranslation(sx, -0.008, sz).multiply(new THREE.Matrix4().makeRotationY(ang)) });
      }
    }

    var rimMesh = new THREE.Mesh(mergeTransformedGeometry(THREE, rimStoneItems), mats.seaRockMat);
    rimMesh.castShadow = true; rimMesh.receiveShadow = true;
    grp.add(rimMesh);
    return { group: grp, material: poolMat };
  }

  // ==========================================================================
  // SECTION 5: SMOOTH HIGH-DETAIL SURF SEA-ROCKS & HANUMAN EKANTA SHILA
  // ==========================================================================
  function buildShoreAndSurfSeaRocks(THREE, mats) {
    var rockItems = [], surfCollars = [];

    var surfRocks = [
      { x: -5.45, y: 0.16, z: -6.45, rx: 1.58, ry: 0.72, rz: 1.15, flat: 0.56, yaw:  0.22, s: 511, spray: true },
      { x:  5.05, y: 0.24, z: -8.65, rx: 1.88, ry: 0.88, rz: 1.28, flat: 0.54, yaw: -0.18, s: 512, spray: true },
      { x:  8.25, y: 0.18, z: -5.65, rx: 1.65, ry: 0.78, rz: 1.20, flat: 0.52, yaw:  0.42, s: 513, spray: true },
      { x: -9.15, y: 0.20, z: -7.95, rx: 1.78, ry: 0.82, rz: 1.25, flat: 0.48, yaw: -0.35, s: 514, spray: false }
    ];
    for (var i = 0; i < surfRocks.length; i++) {
      var sr = surfRocks[i];
      rockItems.push({ geo: createTriplanarBoulderGeo(THREE, sr.rx, sr.ry, sr.rz, sr.flat, sr.s, 4), matrix: new THREE.Matrix4().makeTranslation(sr.x, sr.y, sr.z).multiply(new THREE.Matrix4().makeRotationY(sr.yaw)) });
      surfCollars.push({ x: sr.x, z: sr.z, rx: sr.rx * 0.92, rz: sr.rz * 0.88, w: 1.75, seed: sr.s, spray: sr.spray });
    }

    // Hanuman's Quiet Ekanta Meditation Shila (`x = +3.55m, z = -2.25m`)
    rockItems.push({
      geo: createTriplanarBoulderGeo(THREE, 1.35, 0.38, 1.06, 0.90, 601, 4),
      matrix: new THREE.Matrix4().makeTranslation(3.55, 0.14, -2.25).multiply(new THREE.Matrix4().makeRotationY(-0.26))
    });

    // Smooth Shoreline Waterline Boulders
    var shoreRocks = [
      { x: -6.15, y: 0.20, z: -3.45, rx: 1.48, ry: 0.56, rz: 1.05, flat: 0.55, yaw:  0.15, s: 611 },
      { x: -4.15, y: 0.12, z: -3.65, rx: 0.85, ry: 0.34, rz: 0.64, flat: 0.60, yaw: -0.32, s: 612 },
      { x: -2.15, y: 0.14, z: -3.30, rx: 1.08, ry: 0.38, rz: 0.78, flat: 0.68, yaw:  0.12, s: 613 },
      { x:  6.45, y: 0.18, z: -3.35, rx: 1.40, ry: 0.52, rz: 0.98, flat: 0.56, yaw: -0.24, s: 614 },
      { x:  4.85, y: 0.10, z: -3.55, rx: 0.78, ry: 0.30, rz: 0.58, flat: 0.58, yaw:  0.48, s: 615 }
    ];
    for (var j = 0; j < shoreRocks.length; j++) {
      var sk = shoreRocks[j];
      rockItems.push({ geo: createTriplanarBoulderGeo(THREE, sk.rx, sk.ry, sk.rz, sk.flat, sk.s, 4), matrix: new THREE.Matrix4().makeTranslation(sk.x, sk.y, sk.z).multiply(new THREE.Matrix4().makeRotationY(sk.yaw)) });
    }

    var mesh = new THREE.Mesh(mergeTransformedGeometry(THREE, rockItems), mats.seaRockMat);
    mesh.castShadow = true; mesh.receiveShadow = true;
    return { mesh: mesh, surfCollars: surfCollars };
  }

  // ==========================================================================
  // SECTION 6: WIDER 9.1m LUSH GREEN PALMS & ULTRA-FINE 18-RIBBON DUNE GRASS
  // ==========================================================================
  var _sharedFronds = null;

  function create3DCompoundFrondGeo(THREE, length, width, archH, droop, twist) {
    var SL = 14, SW = 4, wF = [-1.0, -0.52, 0.0, 0.52, 1.0];
    var pos = new Float32Array((SL + 1) * (SW + 1) * 3), uvs = new Float32Array((SL + 1) * (SW + 1) * 2), idx = [];
    var vp = 0, up = 0;
    for (var i = 0; i <= SL; i++) {
      var v = i / SL, z = v * length, y = Math.sin(v * Math.PI * 0.92) * archH - Math.pow(v, 2.15) * droop;
      var env = Math.sin(Math.pow(v, 0.64) * Math.PI), tw = Math.sin(v * Math.PI) * twist, cT = Math.cos(tw), sT = Math.sin(tw);
      for (var j = 0; j <= SW; j++) {
        var wf = wF[j], lx = wf * (width * 0.5) * (0.16 + 0.84 * env);
        var ly = (Math.sin(Math.abs(wf) * Math.PI * 0.85) * 0.08 - Math.pow(Math.abs(wf), 1.8) * 0.18) * env;
        pos[vp + 0] = lx * cT - ly * sT; pos[vp + 1] = y + lx * sT + ly * cT; pos[vp + 2] = z; vp += 3;
        uvs[up + 0] = wf * 0.5 + 0.5; uvs[up + 1] = 1.0 - v; up += 2;
      }
    }
    var st = SW + 1;
    for (var li = 0; li < SL; li++) for (var wj = 0; wj < SW; wj++) {
      var a = li * st + wj, b = (li + 1) * st + wj; idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
    var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uvs, 2)); g.setIndex(idx); g.computeVertexNormals();
    return g;
  }

  function buildGracefulSunsetCoconutPalm(THREE, mats, cfg) {
    if (!_sharedFronds) {
      _sharedFronds = {
        upper: create3DCompoundFrondGeo(THREE, 3.45, 1.18, 0.88, 0.34, 0.12),
        mid:   create3DCompoundFrondGeo(THREE, 4.10, 1.36, 0.72, 0.94, 0.16),
        lower: create3DCompoundFrondGeo(THREE, 3.85, 1.28, 0.44, 1.52, 0.20)
      };
    }
    var c = Object.assign({ height: 9.0, leanX: 2.35, leanZ: -0.20, rBot: 0.24, rTop: 0.115, scale: 1.0, seed: 711 }, cfg || {});
    var tree = new THREE.Group(); tree.scale.setScalar(c.scale);

    var pts = [];
    for (var i = 0; i <= 6; i++) {
      var u = i / 6, sc = (Math.pow(u, 1.10) - 0.10 * Math.pow(u, 2.8)) / 0.90;
      pts.push(new THREE.Vector3(c.leanX * sc, c.height * u, c.leanZ * Math.sin(u * Math.PI * 0.85)));
    }
    var trunkM = new THREE.Mesh(createTaperedBranchGeo(THREE, pts, c.rBot, c.rTop, 12, 28, c.seed), mats.palmBarkMat);
    trunkM.castShadow = true; trunkM.receiveShadow = true; tree.add(trunkM);

    var topPt = pts[pts.length - 1], crownGrp = new THREE.Group(); crownGrp.position.copy(topPt);
    var baseTiltZ = -Math.atan2(c.leanX, c.height) * 0.34; crownGrp.rotation.z = baseTiltZ;

    var rng = M.mulberry32(c.seed), nutGeo = new THREE.SphereGeometry(0.138, 10, 8); nutGeo.scale(0.88, 1.20, 0.88);
    var nutItems = [];
    for (var n = 0; n < 10; n++) {
      var az = (n % 4) * 1.58 + Math.floor(n / 4) * 0.26, rad = 0.20 + (n % 2) * 0.07, ny = -0.15 - Math.floor(n / 4) * 0.08;
      nutItems.push({ geo: nutGeo, matrix: new THREE.Matrix4().makeTranslation(Math.sin(az) * rad, ny, Math.cos(az) * rad) });
    }
    crownGrp.add(new THREE.Mesh(mergeTransformedGeometry(THREE, nutItems), mats.palmBarkMat));

    var frondItems = [];
    for (var f = 0; f < 26; f++) {
      var fAz = f * GOLDEN_ANGLE + (rng() - 0.5) * 0.08;
      var gc = f < 8 ? _sharedFronds.upper : (f < 18 ? _sharedFronds.mid : _sharedFronds.lower);
      var pt = f < 8 ? M.lerp(-0.96, -0.34, f / 7) : (f < 18 ? M.lerp(-0.22, 0.16, (f - 8) / 10) : M.lerp(0.22, 0.52, (f - 18) / 8));
      var yo = f < 8 ? 0.08 : (f < 18 ? -0.04 : -0.22), fsc = 0.92 + rng() * 0.16;
      frondItems.push({ geo: gc, matrix: new THREE.Matrix4().makeTranslation(0, yo, 0).multiply(new THREE.Matrix4().makeRotationY(fAz)).multiply(new THREE.Matrix4().makeRotationX(pt)).multiply(new THREE.Matrix4().makeScale(fsc, fsc, fsc)) });
    }
    var fm = new THREE.Mesh(mergeTransformedGeometry(THREE, frondItems), mats.palmFrondMat); fm.castShadow = true; crownGrp.add(fm);
    tree.add(crownGrp);
    return { group: tree, crownGroup: crownGrp, baseTiltZ: baseTiltZ, seed: c.seed };
  }

  /**
   * Ultra-Fine 18-Ribbon Slender Coastal Grass Clump (`0.14m` delicate wispy width!)
   * Eliminates clunky wide dark foreground cutouts!
   */
  function createUltraFine18RibbonGrassGeo(THREE) {
    var items = [], SEGS = 5, rng = M.mulberry32(81301);
    function makeR(w, h, reach, droop) {
      var pos = new Float32Array((SEGS + 1) * 6), uv = new Float32Array((SEGS + 1) * 4), idx = [];
      for (var i = 0; i <= SEGS; i++) {
        var v = i / SEGS, z = Math.pow(v, 1.35) * reach, y = Math.sin(v * Math.PI * 0.68) * h - Math.pow(v, 2.4) * droop, hw = (w * 0.5) * (1.0 - v * 0.76);
        pos[i * 6 + 0] = -hw; pos[i * 6 + 1] = y; pos[i * 6 + 2] = z; pos[i * 6 + 3] = hw; pos[i * 6 + 4] = y; pos[i * 6 + 5] = z;
        uv[i * 4 + 0] = 0.12; uv[i * 4 + 1] = 1.0 - v; uv[i * 4 + 2] = 0.88; uv[i * 4 + 3] = 1.0 - v;
        if (i < SEGS) { var a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
      }
      var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
      return g;
    }
    var tall = makeR(0.13, 0.72, 0.44, 0.14), mid = makeR(0.15, 0.54, 0.54, 0.18), low = makeR(0.16, 0.36, 0.58, 0.22);
    for (var r = 0; r < 18; r++) {
      var az = r * GOLDEN_ANGLE + (rng() - 0.5) * 0.18, rad = 0.03 + (r / 18) * 0.18;
      items.push({ geo: r < 5 ? tall : (r < 12 ? mid : low), matrix: new THREE.Matrix4().makeTranslation(Math.sin(az) * rad, 0, Math.cos(az) * rad).multiply(new THREE.Matrix4().makeRotationY(az)).multiply(new THREE.Matrix4().makeRotationZ((rng() - 0.5) * 0.22)) });
    }
    return mergeTransformedGeometry(THREE, items);
  }

  // ==========================================================================
  // SECTION 7: MASTER DUSK SHORE, POOLS, SMOOTH ROCKS & LUSH PALMS ASSEMBLER
  // ==========================================================================
  function buildDuskShoreAndProps(THREE, mats, oceanMod) {
    var texMod = STUDIO._SamudraTextures;
    var noiseInst = new texMod.FastNoise2D(88101);
    var root = new THREE.Group();
    root.name = 'DUSK_SHORE_POOLS_ROCKS_AND_LUSH_PALMS_V81';

    // Fresh Lush Emerald-Lime Wind & Sunlit Rim Hook (100% Adreno NaN-Free!)
    injectSafeBotanicalWind(THREE, mats.palmFrondMat, {
      tag: 'v81_palm_wind', isPalm: true, ampMain: 0.13, ampFlutter: 0.048, freq: 2.0, rimHex: 0x78c93a, rimIntensity: 0.26
    });
    injectSafeBotanicalWind(THREE, mats.duneGrassMat, {
      tag: 'v81_grass_wind', isPalm: false, ampMain: 0.11, freq: 2.45, rimHex: 0x7acc3b, rimIntensity: 0.28
    });

    // 1. 3.2x Sharper Matte Granular Dusk Beach Terrain (`y = 0.000m`)
    root.add(buildDuskCoastalShoreTerrain(THREE, mats, oceanMod, noiseInst));

    // 2. 2 Wider Luminous Sunset Mirror Tidal Pools
    var tidalPools = buildSunsetTidalPools(THREE, mats, oceanMod);
    root.add(tidalPools.group);

    // 3. Smooth High-Detail Shallow-Surf Wet Volcanic Rocks & Hanuman Shila
    var seaRocks = buildShoreAndSurfSeaRocks(THREE, mats);
    root.add(seaRocks.mesh);

    // 4. HIGH-SUBDIVISION (`detail = 5`, ZERO Flat Polygons!) Foreground Promontory Berms!
    // Pushed subtly outward (`x = ±8.2m..±9.8m`) for a wide open center beach stage!
    var promItems = [
      { geo: createTriplanarBoulderGeo(THREE, 2.95, 1.32, 2.45, 0.36, 911, 5), matrix: new THREE.Matrix4().makeTranslation(-8.45, 0.36, 3.85).multiply(new THREE.Matrix4().makeRotationY(0.32)) },
      { geo: createTriplanarBoulderGeo(THREE, 2.15, 0.84, 1.85, 0.42, 912, 5), matrix: new THREE.Matrix4().makeTranslation(-6.45, 0.14, 4.55).multiply(new THREE.Matrix4().makeRotationY(-0.22)) },
      { geo: createTriplanarBoulderGeo(THREE, 3.00, 1.35, 2.50, 0.36, 913, 5), matrix: new THREE.Matrix4().makeTranslation( 8.55, 0.38, 3.90).multiply(new THREE.Matrix4().makeRotationY(-0.34)) },
      { geo: createTriplanarBoulderGeo(THREE, 2.10, 0.82, 1.80, 0.42, 914, 5), matrix: new THREE.Matrix4().makeTranslation( 6.55, 0.12, 4.60).multiply(new THREE.Matrix4().makeRotationY(0.24)) }
    ];
    var promMesh = new THREE.Mesh(mergeTransformedGeometry(THREE, promItems), mats.foregroundPromontoryMat);
    promMesh.castShadow = true; promMesh.receiveShadow = true;
    root.add(promMesh);

    // 5. Wider, Taller, Graceful Lush Emerald Coconut Palms (Opens Central Sun & Lanka Vista!)
    var palmSpecs = [
      // Left & Right Hero Framing Palms (`x = ±7.7m, height = 9.1m` -> sweeping gracefully over far upper corners!)
      { x: -7.65, z:  1.85, h: 9.15, leanX:  2.35, leanZ: -0.22, sc: 1.04, s: 711 },
      { x:  7.75, z:  1.90, h: 9.05, leanX: -2.30, leanZ: -0.22, sc: 1.02, s: 712 },
      // Companion Outer Palms tucked well outside 16:9 central corridor
      { x: -14.8, z:  4.65, h: 7.45, leanX:  1.85, leanZ: -0.35, sc: 0.94, s: 713 },
      { x:  15.0, z:  4.80, h: 7.35, leanX: -1.80, leanZ: -0.35, sc: 0.94, s: 714 },
      { x: -18.5, z:  9.20, h: 7.20, leanX:  1.50, leanZ: -0.55, sc: 0.92, s: 715 },
      { x:  18.8, z:  9.40, h: 7.10, leanX: -1.45, leanZ: -0.55, sc: 0.92, s: 716 },
      { x: -10.5, z: 13.50, h: 6.80, leanX:  1.25, leanZ: -0.75, sc: 0.88, s: 717 },
      { x:  10.8, z: 13.70, h: 6.70, leanX: -1.20, leanZ: -0.75, sc: 0.88, s: 718 }
    ];

    var palmTrees = [];
    for (var pi = 0; pi < palmSpecs.length; pi++) {
      var ps = palmSpecs[pi];
      var py = sampleDuskBeachElevationAt(ps.x, ps.z, oceanMod, noiseInst);
      var pObj = buildGracefulSunsetCoconutPalm(THREE, mats, {
        height: ps.h, leanX: ps.leanX, leanZ: ps.leanZ, scale: ps.sc, seed: ps.s
      });
      pObj.group.position.set(ps.x, py - 0.05, ps.z);
      root.add(pObj.group);
      palmTrees.push(pObj);
    }

    // 6. 210 Ultra-Fine 18-Ribbon Lush Emerald Coastal Dune Grass Clumps
    var rng = M.mulberry32(89601), dummy = new THREE.Object3D();
    var grassInst = new THREE.InstancedMesh(createUltraFine18RibbonGrassGeo(THREE), mats.duneGrassMat, 210);
    grassInst.castShadow = true; grassInst.receiveShadow = true;

    for (var gi = 0; gi < 210; gi++) {
      var side = gi % 2 === 0 ? -1 : 1;
      var gx, gz;
      if (gi < 68) {
        // Foreground corner grass framing the smooth rocky promontories
        gx = side * (4.65 + rng() * 5.8);
        gz = 2.05 + rng() * 4.4;
      } else {
        gx = side * (6.8 + Math.pow(rng(), 0.85) * 19.0);
        gz = -1.2 + rng() * 16.5;
      }
      var gy = sampleDuskBeachElevationAt(gx, gz, oceanMod, noiseInst);
      var sc = 0.65 + rng() * 0.92;
      dummy.position.set(gx, gy - 0.02, gz);
      dummy.rotation.set(0, rng() * M.TAU, 0);
      dummy.scale.set(sc, sc * (0.85 + rng() * 0.35), sc);
      dummy.updateMatrix(); grassInst.setMatrixAt(gi, dummy.matrix);
    }
    grassInst.instanceMatrix.needsUpdate = true;
    root.add(grassInst);

    // 7. 240 Natural Coastal Beach Pebbles scattered along the dusk sand
    var pebGeo = new THREE.IcosahedronGeometry(0.075, 1); pebGeo.scale(1.25, 0.48, 0.95);
    var pebInst = new THREE.InstancedMesh(pebGeo, mats.seaRockMat, 240);
    pebInst.receiveShadow = true;
    for (var pb = 0; pb < 240; pb++) {
      var px = (rng() - 0.5) * 28.0, pz = -3.4 + rng() * 8.2;
      if (Math.abs(px) < 1.4 && Math.abs(pz) < 1.2) px += (px >= 0 ? 1.8 : -1.8);
      var py2 = sampleDuskBeachElevationAt(px, pz, oceanMod, noiseInst);
      var pSc = 0.45 + rng() * 1.25;
      dummy.position.set(px, py2 + 0.008, pz);
      dummy.rotation.set(0, rng() * M.TAU, 0);
      dummy.scale.set(pSc, pSc * 0.7, pSc);
      dummy.updateMatrix(); pebInst.setMatrixAt(pb, dummy.matrix);
    }
    pebInst.instanceMatrix.needsUpdate = true;
    root.add(pebInst);

    return {
      group: root,
      tidalPools: tidalPools,
      palmTrees: palmTrees,

      attachSurfCollars: function (oceanSystem) {
        if (!oceanSystem || !oceanSystem.addRockFoamCollar) return;
        for (var i = 0; i < seaRocks.surfCollars.length; i++) {
          var c = seaRocks.surfCollars[i];
          oceanSystem.addRockFoamCollar(c.x, c.z, c.rx, c.rz, c.w, c.seed, c.spray);
        }
      },

      update: function (timeSec) {
        var t = Math.max(0, timeSec || 0);
        for (var u = 0; u < _botanicalUniforms.length; u++) _botanicalUniforms[u].uTime.value = t;
        if (tidalPools.material && tidalPools.material.uniforms) tidalPools.material.uniforms.uTime.value = t;
        for (var i = 0; i < palmTrees.length; i++) {
          var pt = palmTrees[i];
          pt.crownGroup.rotation.z = pt.baseTiltZ + Math.sin(t * 1.15 + pt.seed) * 0.025;
          pt.crownGroup.rotation.x = Math.cos(t * 0.88 + pt.seed * 0.7) * 0.015;
        }
      }
    };
  }

  // ==========================================================================
  // REGISTER MODULE ON `window.UNTOLD_STUDIO`
  // ==========================================================================
  var API = {
    mergeTransformedGeometry: mergeTransformedGeometry,
    recomputeBoxProjectedUVs: recomputeBoxProjectedUVs,
    createTaperedBranchGeo: createTaperedBranchGeo,
    createTriplanarBoulderGeo: createTriplanarBoulderGeo,
    sampleDuskBeachElevationAt: sampleDuskBeachElevationAt,
    buildDuskShoreAndProps: buildDuskShoreAndProps
  };

  STUDIO._SamudraShoreProps = API;
  STUDIO._SamudraArchKit = API;
  STUDIO.registerModule('world_02c_samudra_shore_props', API, { version: '8.1.0', phase: 3 });
})(window);