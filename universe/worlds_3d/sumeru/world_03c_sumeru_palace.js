/* ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO
 * WORLD #3: SWARNA SUMERU PARVAT & MAHARAJA KESARI GRAND RAJMAHAL
 * FILE 3 OF 5: world_03c_sumeru_palace.js (v3.0 — 3-Story Imperial Rajmahal!)
 * ----------------------------------------------------------------------------
 * Path: universe/worlds_3d/sumeru/world_03c_sumeru_palace.js
 * Namespace: STUDIO._SumeruPalace
 *
 * v3.0 ZERO-COMPROMISE IMPERIAL PALACE TRANSFORMATION (PALACE, NOT MANDIR!):
 *   • Exact y = 0.000m Surya-Mandala Stage + 12 Unobstructed Ceremonial Steps
 *   • Level 1 (36.8m wide): Sweeping Cusped-Arch Durbar Portico, Tied Crimson-
 *     Gold Silk Curtains, Marigold Toran Garlands, Warm-Lit Jali Wings, Visible
 *     Simhasana Throne Dais & Smart Engraved 'T H E   U N T O L D   V E R S E'
 *   • Level 2 (26.8m wide): Antahpur / Rani Mahal Second Story with Warm-Lit
 *     Multi-Arch Jali Galleries, 3 Projecting Carved Jharokha Viewing Balconies,
 *     Thick Stone Chhajja Eaves + Teak Brackets & Royal Kangura Battlements
 *   • Level 3 (22.8m crown): Colossal Fluted Ribbed Golden Swarna Raj-Gumbad
 *     Palace Dome over Open 8-Pillared Chandramahal + 4 Domed Palace Chhatris
 *     + Twin Towering Octagonal Swarna Burj Corner Bastion Towers (x = ±16.8m!)
 *   • 4 Fiery Saffron-Orange Agni Braziers + 8 Billowing V-Notched Silk Banners!
 * ============================================================================ */
(function (global) {
  'use strict';

  var STUDIO = global.UNTOLD_STUDIO;
  if (!STUDIO) {
    throw new Error('[world_03c_sumeru_palace] UNTOLD_STUDIO core not loaded!');
  }

  /* --------------------------------------------------------------------------
   * 1. ADRENO-SAFE FIERY SAFFRON-ORANGE SACRED AGNI SHADER (ZERO pow(0, y)!)
   * -------------------------------------------------------------------------- */
  function createSacredFlameMaterial(THREE, customMats) {
    var mat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0.0 },
        uIntensity: { value: 1.0 }
      },
      vertexShader: [
        'uniform float uTime;',
        'varying vec2 vUv;',
        'void main() {',
        '  vUv = uv;',
        '  vec3 p = position;',
        '  float h = clamp(uv.y, 0.0, 1.0);',
        '  float sway = sin(uTime * 5.6 + p.y * 5.0 + position.x * 2.4) * 0.085 * h * h;',
        '  float flutter = cos(uTime * 9.2 + p.y * 8.0) * 0.038 * h;',
        '  p.x += sway + flutter;',
        '  p.z += cos(uTime * 4.9 + p.y * 4.4) * 0.065 * h * h;',
        '  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);',
        '}'
      ].join('\n'),
      fragmentShader: [
        'uniform float uTime;',
        'uniform float uIntensity;',
        'varying vec2 vUv;',
        'void main() {',
        '  float x = (vUv.x - 0.5) * 2.0;',
        '  float y = clamp(vUv.y, 0.0, 1.0);',
        '  float taper = max(0.08, (1.0 - y * 0.86) * (0.85 + 0.15 * sin(y * 14.0 - uTime * 11.0)));',
        '  float lick = sin(y * 11.5 - uTime * 10.2 + x * 2.5) * 0.18 * y;',
        '  float lick2 = cos(y * 17.0 - uTime * 14.0 - x * 3.0) * 0.09 * y;',
        '  float nx = (x - lick - lick2) / taper;',
        '  float body = clamp(1.0 - nx * nx, 0.0, 1.0);',
        '  float vFade = smoothstep(0.0, 0.14, y) * (1.0 - smoothstep(0.48, 0.98, y));',
        '  float core = body * body * vFade;',
        '  float flicker = 0.88 + 0.12 * sin(uTime * 12.1 + y * 7.0);',
        '  vec3 cEdge = vec3(0.86, 0.14, 0.01);',
        '  vec3 cMid  = vec3(0.98, 0.42, 0.04);',
        '  vec3 cGold = vec3(1.00, 0.78, 0.22);',
        '  vec3 col = mix(cEdge, cMid, clamp(core * 1.45, 0.0, 1.0));',
        '  col = mix(col, cGold, clamp(core * core * 1.55 * (1.0 - y * 0.65), 0.0, 1.0));',
        '  float alpha = clamp(core * 1.35 * flicker * uIntensity, 0.0, 0.92);',
        '  if (alpha < 0.025) discard;',
        '  gl_FragColor = vec4(clamp(col * flicker * uIntensity, 0.0, 1.18), alpha);',
        '}'
      ].join('\n'),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide
    });
    customMats.push(mat);
    return mat;
  }

  /* --------------------------------------------------------------------------
   * 2. REUSABLE IMPERIAL PALACE ARCHITECTURAL COMPONENTS
   * -------------------------------------------------------------------------- */
  function buildRoyalKalash(THREE, mats, scale, shared) {
    var mesh = new THREE.Mesh(shared.kalashGeo, mats.royalGoldMat);
    mesh.scale.setScalar(scale || 1.0);
    mesh.castShadow = true;
    return mesh;
  }

  /* 5-Part Carved Indian Royal Palace Fluted Column (Exact Bottom = 0, Top = height) */
  function createFlutedPillar(THREE, mats, height, radius, shared) {
    var g = new THREE.Group();
    var baseH = height * 0.15;
    var capH = height * 0.16;
    var shaftH = height - baseH - capH;

    var b1 = new THREE.Mesh(shared.boxGeo, mats.palaceSandstoneMat);
    b1.scale.set(radius * 2.95, baseH * 0.52, radius * 2.95);
    b1.position.y = baseH * 0.26;
    b1.castShadow = true; b1.receiveShadow = true;
    g.add(b1);

    var b2 = new THREE.Mesh(shared.boxGeo, mats.carvedFriezeMat);
    b2.scale.set(radius * 2.45, baseH * 0.48, radius * 2.45);
    b2.position.y = baseH * 0.76;
    b2.castShadow = true; b2.receiveShadow = true;
    g.add(b2);

    var collarBot = new THREE.Mesh(shared.torusGeo, mats.royalGoldMat);
    collarBot.rotation.x = Math.PI * 0.5;
    collarBot.scale.set(radius * 1.08, radius * 1.08, radius * 0.8);
    collarBot.position.y = baseH + 0.04;
    g.add(collarBot);

    var shaft = new THREE.Mesh(shared.cylGeo, mats.pillarFlutedMat);
    shaft.scale.set(radius, shaftH, radius);
    shaft.position.y = baseH + shaftH * 0.5;
    shaft.castShadow = true; shaft.receiveShadow = true;
    g.add(shaft);

    var bell = new THREE.Mesh(shared.bellCapGeo, mats.carvedFriezeMat);
    bell.scale.set(radius * 1.48, capH * 0.62, radius * 1.48);
    bell.position.y = baseH + shaftH;
    bell.castShadow = true;
    g.add(bell);

    var collarTop = new THREE.Mesh(shared.torusGeo, mats.royalGoldMat);
    collarTop.rotation.x = Math.PI * 0.5;
    collarTop.scale.set(radius * 1.18, radius * 1.18, radius * 0.75);
    collarTop.position.y = baseH + shaftH + capH * 0.55;
    g.add(collarTop);

    var abacus = new THREE.Mesh(shared.boxGeo, mats.palaceSandstoneMat);
    abacus.scale.set(radius * 3.1, capH * 0.38, radius * 3.1);
    abacus.position.y = height - capH * 0.19;
    abacus.castShadow = true;
    g.add(abacus);

    var brkX = new THREE.Mesh(shared.boxGeo, mats.carvedTeakMat);
    brkX.scale.set(radius * 4.4, capH * 0.24, radius * 0.78);
    brkX.position.y = height - capH * 0.36;
    brkX.castShadow = true;
    g.add(brkX);

    var brkZ = new THREE.Mesh(shared.boxGeo, mats.carvedTeakMat);
    brkZ.scale.set(radius * 0.78, capH * 0.24, radius * 4.4);
    brkZ.position.y = height - capH * 0.36;
    brkZ.castShadow = true;
    g.add(brkZ);

    return g;
  }

  /* 3D Sculpted Royal Cusped Palace Archway (Mehrab Spandrel spanning column-to-column!) */
  function buildCuspedArchSpan(THREE, mats, spanW, archH, depth, geos) {
    var shape = new THREE.Shape();
    var hw = spanW * 0.5;
    // Outer rectangular spandrel top frame
    shape.moveTo(-hw, 0);
    shape.lineTo(-hw, archH);
    shape.lineTo(hw, archH);
    shape.lineTo(hw, 0);
    // Scalloped royal Indian cusped palace arch curve (right -> center apex -> left)
    shape.quadraticCurveTo(hw * 0.88, archH * 0.52, hw * 0.48, archH * 0.60);
    shape.quadraticCurveTo(hw * 0.22, archH * 0.80, 0, archH * 0.88);
    shape.quadraticCurveTo(-hw * 0.22, archH * 0.80, -hw * 0.48, archH * 0.60);
    shape.quadraticCurveTo(-hw * 0.88, archH * 0.52, -hw, 0);
    shape.closePath();

    var geo = new THREE.ExtrudeGeometry(shape, { depth: depth, bevelEnabled: false });
    geo.translate(0, 0, -depth * 0.5);
    geos.push(geo);

    var g = new THREE.Group();
    var stoneArch = new THREE.Mesh(geo, mats.carvedFriezeMat);
    stoneArch.castShadow = true;
    stoneArch.receiveShadow = true;
    g.add(stoneArch);

    // Subtle gleaming antique-gold inner trim highlight
    var goldTrim = new THREE.Mesh(geo, mats.royalGoldMat);
    goldTrim.scale.set(0.985, 0.96, 1.08);
    goldTrim.position.y = -0.04;
    g.add(goldTrim);

    return g;
  }

  /* Thick Sculpted Beveled Chhajja Stone Eave Roof + Dark Carved Teakwood Brackets! */
  function buildSculptedChhajjaRoof(THREE, mats, width, depth, yPos, zPos, shared) {
    var g = new THREE.Group();
    g.position.set(0, yPos, zPos);

    var eaveDrop = 0.44;
    var overhang = 1.08;
    var thickness = 0.19;
    var slopeAngle = 0.34;

    [-1, 1].forEach(function (sideZ) {
      var slab = new THREE.Mesh(shared.boxGeo, mats.palaceSandstoneMat);
      slab.scale.set(width + overhang * 1.95, thickness, overhang * 1.28);
      slab.position.set(0, -eaveDrop * 0.34, sideZ * (depth * 0.5 + overhang * 0.50));
      slab.rotation.x = sideZ * slopeAngle;
      slab.castShadow = true; slab.receiveShadow = true;
      g.add(slab);

      var lip = new THREE.Mesh(shared.boxGeo, mats.agedBronzeMat);
      lip.scale.set(width + overhang * 1.98, 0.06, 0.08);
      lip.position.set(0, -eaveDrop * 0.84, sideZ * (depth * 0.5 + overhang * 1.06));
      g.add(lip);

      var brCount = Math.max(4, Math.floor(width / 2.2));
      for (var i = 0; i < brCount; i++) {
        var bx = -width * 0.46 + (i / (brCount - 1)) * (width * 0.92);
        var br = new THREE.Mesh(shared.boxGeo, mats.carvedTeakMat);
        br.scale.set(0.18, 0.36, overhang * 0.94);
        br.position.set(bx, -eaveDrop * 0.54, sideZ * (depth * 0.5 + overhang * 0.38));
        br.rotation.x = sideZ * (slopeAngle * 0.65);
        g.add(br);
      }
    });

    [-1, 1].forEach(function (sideX) {
      var sSlab = new THREE.Mesh(shared.boxGeo, mats.palaceSandstoneMat);
      sSlab.scale.set(overhang * 1.28, thickness, depth + overhang * 1.95);
      sSlab.position.set(sideX * (width * 0.5 + overhang * 0.50), -eaveDrop * 0.34, 0);
      sSlab.rotation.z = -sideX * slopeAngle;
      sSlab.castShadow = true; sSlab.receiveShadow = true;
      g.add(sSlab);
    });

    return g;
  }

  /* Continuous Sculpted Royal Palace Kangura Lotus Battlement Strip */
  function buildKanguraPerimeter(THREE, mats, width, depth, yPos, zCenter, shared) {
    var g = new THREE.Group();
    g.position.set(0, yPos, zCenter);
    var kh = 0.68;

    // Front & Rear Kangura Battlement Crests
    [-1, 1].forEach(function (sz) {
      var segs = Math.max(1, Math.round(width / 6.0));
      var sw = width / segs;
      for (var i = 0; i < segs; i++) {
        var m = new THREE.Mesh(shared.unitPlaneGeo, mats.kanguraMat);
        m.scale.set(sw, kh, 1.0);
        m.position.set(-width * 0.5 + (i + 0.5) * sw, kh * 0.48, sz * (depth * 0.5));
        m.castShadow = true;
        g.add(m);
      }
    });

    // Left & Right Side Kangura Crests
    [-1, 1].forEach(function (sx) {
      var segs = Math.max(1, Math.round(depth / 6.0));
      var sd = depth / segs;
      for (var j = 0; j < segs; j++) {
        var sm = new THREE.Mesh(shared.unitPlaneGeo, mats.kanguraMat);
        sm.scale.set(sd, kh, 1.0);
        sm.rotation.y = Math.PI * 0.5;
        sm.position.set(sx * (width * 0.5), kh * 0.48, -depth * 0.5 + (j + 0.5) * sd);
        g.add(sm);
      }
    });

    return g;
  }

  /* Projecting Carved Royal Jharokha Balcony Pavilion (Amber / Udaipur Palace Signature!) */
  function buildRoyalJharokhaBalcony(THREE, mats, shared, scale) {
    var s = scale || 1.0;
    var g = new THREE.Group();

    // Sculpted sandstone corbelled base supporting projecting balcony
    var corbel = new THREE.Mesh(shared.corbelGeo, mats.carvedFriezeMat);
    corbel.scale.set(2.55 * s, 0.72 * s, 1.45 * s);
    corbel.position.set(0, -0.36 * s, 0.58 * s);
    corbel.castShadow = true;
    g.add(corbel);

    // Carved balcony stone parapet rail
    var rail = new THREE.Mesh(shared.boxGeo, mats.carvedFriezeMat);
    rail.scale.set(2.75 * s, 0.78 * s, 1.38 * s);
    rail.position.set(0, 0.39 * s, 0.62 * s);
    rail.castShadow = true; rail.receiveShadow = true;
    g.add(rail);

    // 4 Slender Fluted Jharokha Columns
    var colH = 2.45 * s;
    [[-1.12, 1.16], [-0.42, 1.24], [0.42, 1.24], [1.12, 1.16]].forEach(function (cp) {
      var pil = createFlutedPillar(THREE, mats, colH, 0.11 * s, shared);
      pil.position.set(cp[0] * s, 0.78 * s, cp[1] * s);
      g.add(pil);
    });

    // Warm glowing recessed Jharokha bay backing panel
    var glowBack = new THREE.Mesh(shared.boxGeo, mats.palaceGalleryMat);
    glowBack.scale.set(2.45 * s, 2.55 * s, 0.22 * s);
    glowBack.position.set(0, 2.02 * s, 0.12 * s);
    g.add(glowBack);

    // Curved Golden Bangladar Royal Canopy Roof (Iconic Palace Jharokha Crown!)
    var roofY = (0.78 + colH) * s;
    var canopy = new THREE.Mesh(shared.banglaRoofGeo, mats.palaceDomeMat);
    canopy.scale.set(1.68 * s, 1.08 * s, 0.96 * s);
    canopy.position.set(0, roofY + 0.04 * s, 0.68 * s);
    canopy.castShadow = true;
    g.add(canopy);

    // Triple miniature gold finials along Bangladar roof ridge
    [-0.72, 0, 0.72].forEach(function (fx) {
      var fin = buildRoyalKalash(THREE, mats, (fx === 0 ? 0.42 : 0.28) * s, shared);
      fin.position.set(fx * s, roofY + (fx === 0 ? 1.06 : 0.86) * s, 0.68 * s);
      g.add(fin);
    });

    return g;
  }

  /* Ornate Domed Royal Palace Chhatri Pavilion (Ribbed Golden Lotus Dome!) */
  function buildPalaceChhatri(THREE, mats, shared, scale) {
    var s = scale || 1.0;
    var g = new THREE.Group();

    var plinth = new THREE.Mesh(shared.octGeo, mats.carvedFriezeMat);
    plinth.scale.set(1.92 * s, 0.42 * s, 1.92 * s);
    plinth.position.y = 0.21 * s;
    plinth.castShadow = true; plinth.receiveShadow = true;
    g.add(plinth);

    var pH = 3.10 * s;
    var rRing = 1.48 * s;
    for (var i = 0; i < 8; i++) {
      var ang = (i / 8) * Math.PI * 2 + Math.PI * 0.125;
      var pil = createFlutedPillar(THREE, mats, pH, 0.13 * s, shared);
      pil.position.set(Math.cos(ang) * rRing, 0.42 * s, Math.sin(ang) * rRing);
      g.add(pil);
    }

    var eaveY = 0.42 * s + pH;
    var arch = new THREE.Mesh(shared.octGeo, mats.carvedFriezeMat);
    arch.scale.set(1.88 * s, 0.44 * s, 1.88 * s);
    arch.position.y = eaveY + 0.22 * s;
    arch.castShadow = true;
    g.add(arch);

    var chhajja = new THREE.Mesh(shared.solidOctEaveGeo, mats.palaceSandstoneMat);
    chhajja.scale.set(2.46 * s, 0.36 * s, 2.46 * s);
    chhajja.position.y = eaveY + 0.12 * s;
    chhajja.castShadow = true;
    g.add(chhajja);

    // Fluted Ribbed Golden Lotus Palace Dome (mats.palaceDomeMat!)
    var dome = new THREE.Mesh(shared.palaceOnionDomeGeo, mats.palaceDomeMat);
    dome.scale.set(1.70 * s, 2.05 * s, 1.70 * s);
    dome.position.y = eaveY + 0.44 * s;
    dome.castShadow = true;
    g.add(dome);

    var kalash = buildRoyalKalash(THREE, mats, 0.72 * s, shared);
    kalash.position.y = eaveY + 2.45 * s;
    g.add(kalash);

    return g;
  }

  /* Towering Octagonal Corner Royal Bastion Tower (Swarna Burj: 15.8m tall!) */
  function buildSwarnaBurjTower(THREE, mats, shared) {
    var g = new THREE.Group();

    // 1. Massive Octagonal Lower Royal Fortress-Palace Shaft (y = 0 .. 6.6m)
    var shaft = new THREE.Mesh(shared.octGeo, mats.palaceSandstoneMat);
    shaft.scale.set(3.25, 6.60, 3.25);
    shaft.position.y = 3.30;
    shaft.castShadow = true; shaft.receiveShadow = true;
    g.add(shaft);

    // Warm-lit Jali Arched Palace Windows wrapped around outer faces of the Burj!
    var winRing = new THREE.Mesh(shared.octGeo, mats.palaceGalleryMat);
    winRing.scale.set(3.32, 4.10, 3.32);
    winRing.position.y = 3.55;
    g.add(winRing);

    // Sculpted Gold & Stone Belt Cornice Rings
    [0.55, 6.20].forEach(function (ry) {
      var belt = new THREE.Mesh(shared.octGeo, mats.carvedFriezeMat);
      belt.scale.set(3.48, 0.56, 3.48);
      belt.position.y = ry;
      belt.castShadow = true;
      g.add(belt);
    });

    // 2. Projecting Octagonal Mid-Tower Royal Balcony Deck (y = 6.6m)
    var balcDeck = new THREE.Mesh(shared.solidOctEaveGeo, mats.palaceSandstoneMat);
    balcDeck.scale.set(3.95, 0.46, 3.95);
    balcDeck.position.y = 6.65;
    balcDeck.castShadow = true; balcDeck.receiveShadow = true;
    g.add(balcDeck);

    var balcParapet = new THREE.Mesh(shared.octGeo, mats.carvedFriezeMat);
    balcParapet.scale.set(3.85, 0.76, 3.85);
    balcParapet.position.y = 7.22;
    balcParapet.castShadow = true;
    g.add(balcParapet);

    // 3. Open 8-Pillared Upper Royal Bastion Pavilion (y = 6.9m .. 11.4m)
    var topChhatri = buildPalaceChhatri(THREE, mats, shared, 1.48);
    topChhatri.position.y = 6.90;
    g.add(topChhatri);

    return g;
  }

  /* Sculpted Surya-Deepstambh Royal Brass Fire Brazier with Glowing Ember Bed */
  function buildSuryaDeepstambh(THREE, mats, flameMat, emberMat, shared, geos, flameLights, pos) {
    var g = new THREE.Group();
    g.position.set(pos.x, pos.y, pos.z);

    var stBase = new THREE.Mesh(shared.octGeo, mats.palaceSandstoneMat);
    stBase.scale.set(0.68, 0.34, 0.68);
    stBase.position.y = 0.17;
    stBase.castShadow = true; stBase.receiveShadow = true;
    g.add(stBase);

    var stand = new THREE.Mesh(shared.brazierStandGeo, mats.agedBronzeMat);
    stand.position.y = 0.34;
    stand.castShadow = true; stand.receiveShadow = true;
    g.add(stand);

    var rim = new THREE.Mesh(shared.torusGeo, mats.royalGoldMat);
    rim.rotation.x = Math.PI * 0.5;
    rim.scale.set(0.71, 0.71, 0.65);
    rim.position.y = 2.46;
    g.add(rim);

    var ember = new THREE.Mesh(shared.sphereGeo, emberMat);
    ember.scale.set(0.54, 0.16, 0.54);
    ember.position.y = 2.38;
    g.add(ember);

    for (var p = 0; p < 3; p++) {
      var fPlane = new THREE.Mesh(shared.flamePlaneGeo, flameMat);
      fPlane.position.y = 2.94;
      fPlane.rotation.y = (p / 3) * Math.PI;
      g.add(fPlane);
    }

    var light = new THREE.PointLight(0xff8424, 2.5, 11.5, 1.8);
    light.position.set(0, 2.95, 0);
    g.add(light);
    flameLights.push({
      light: light,
      baseIntensity: 2.5,
      phase: pos.x * 0.7 + pos.z * 0.4
    });

    return g;
  }

  /* --------------------------------------------------------------------------
   * 3. L3 ACTION STAGE (EXACT y = 0.000m!) & GRAND 12-STEP STAIRCASE
   * -------------------------------------------------------------------------- */
  function buildActionStageAndBalustrades(THREE, mats, shared, geos) {
    var group = new THREE.Group();
    group.name = 'Sumeru_Action_Stage_Y0';

    var stageTopGeo = new THREE.CircleGeometry(6.34, 64);
    stageTopGeo.rotateX(-Math.PI * 0.5);
    geos.push(stageTopGeo);

    var stageTop = new THREE.Mesh(stageTopGeo, mats.stageMandalaMat);
    stageTop.position.set(0, 0.000, 0);
    stageTop.receiveShadow = true;
    group.add(stageTop);

    var curbGeo = new THREE.TorusGeometry(6.34, 0.075, 12, 64);
    curbGeo.rotateX(Math.PI * 0.5);
    geos.push(curbGeo);
    var curb = new THREE.Mesh(curbGeo, mats.agedBronzeMat);
    curb.position.y = -0.015;
    curb.receiveShadow = true;
    group.add(curb);

    var friezeDrumGeo = new THREE.CylinderGeometry(6.46, 6.66, 0.52, 48);
    geos.push(friezeDrumGeo);
    var friezeDrum = new THREE.Mesh(friezeDrumGeo, mats.carvedFriezeMat);
    friezeDrum.position.y = -0.266;
    friezeDrum.castShadow = true; friezeDrum.receiveShadow = true;
    group.add(friezeDrum);

    var baseDrumGeo = new THREE.CylinderGeometry(6.78, 7.25, 1.35, 48);
    geos.push(baseDrumGeo);
    var baseDrum = new THREE.Mesh(baseDrumGeo, mats.palaceSandstoneMat);
    baseDrum.position.y = -1.19;
    baseDrum.castShadow = true; baseDrum.receiveShadow = true;
    group.add(baseDrum);

    // Refined Front Step-Down Ceremonial Overlook
    var frontStep1Geo = new THREE.CylinderGeometry(3.45, 3.60, 0.24, 32, 1, false, -Math.PI * 0.42, Math.PI * 0.84);
    geos.push(frontStep1Geo);
    var frontStep1 = new THREE.Mesh(frontStep1Geo, mats.stoneStairMat);
    frontStep1.position.set(0, -0.14, 4.10);
    frontStep1.receiveShadow = true;
    group.add(frontStep1);

    var frontStep2Geo = new THREE.CylinderGeometry(3.85, 4.02, 0.36, 32, 1, false, -Math.PI * 0.44, Math.PI * 0.88);
    geos.push(frontStep2Geo);
    var frontStep2 = new THREE.Mesh(frontStep2Geo, mats.palaceSandstoneMat);
    frontStep2.position.set(0, -0.40, 4.15);
    frontStep2.receiveShadow = true;
    group.add(frontStep2);

    // Flanking Carved Stone Balustrades
    var arcs = [{ startDeg: 122, endDeg: 230 }, { startDeg: -50, endDeg: 58 }];
    var railR = 6.26;

    arcs.forEach(function (arc) {
      var a0 = (arc.startDeg * Math.PI) / 180;
      var a1 = (arc.endDeg * Math.PI) / 180;
      var segs = 20;
      for (var s = 0; s < segs; s++) {
        var tA = a0 + (a1 - a0) * (s / segs);
        var tB = a0 + (a1 - a0) * ((s + 1) / segs);
        var tM = (tA + tB) * 0.5;
        var chord = 2 * railR * Math.sin((tB - tA) * 0.5) + 0.04;

        var lowCurb = new THREE.Mesh(shared.boxGeo, mats.palaceSandstoneMat);
        lowCurb.scale.set(chord, 0.16, 0.30);
        lowCurb.position.set(Math.cos(tM) * railR, 0.08, Math.sin(tM) * railR);
        lowCurb.rotation.y = -tM + Math.PI * 0.5;
        lowCurb.castShadow = true; lowCurb.receiveShadow = true;
        group.add(lowCurb);

        var topRail = new THREE.Mesh(shared.boxGeo, mats.carvedFriezeMat);
        topRail.scale.set(chord, 0.14, 0.34);
        topRail.position.set(Math.cos(tM) * railR, 0.72, Math.sin(tM) * railR);
        topRail.rotation.y = -tM + Math.PI * 0.5;
        topRail.castShadow = true; topRail.receiveShadow = true;
        group.add(topRail);

        var bal = new THREE.Mesh(shared.cylGeo, mats.pillarFlutedMat);
        bal.scale.set(0.068, 0.54, 0.068);
        bal.position.set(Math.cos(tM) * railR, 0.42, Math.sin(tM) * railR);
        bal.castShadow = true;
        group.add(bal);
      }

      for (var p = 0; p < 5; p++) {
        var pa = a0 + (a1 - a0) * (p / 4);
        var px = Math.cos(pa) * railR, pz = Math.sin(pa) * railR;

        var post = new THREE.Mesh(shared.boxGeo, mats.carvedFriezeMat);
        post.scale.set(0.42, 0.96, 0.42);
        post.position.set(px, 0.48, pz);
        post.rotation.y = -pa;
        post.castShadow = true; post.receiveShadow = true;
        group.add(post);

        var finial = buildRoyalKalash(THREE, mats, 0.30, shared);
        finial.position.set(px, 0.96, pz);
        group.add(finial);
      }
    });

    return group;
  }

  function buildGrandStaircase(THREE, mats, shared) {
    var group = new THREE.Group();
    group.name = 'Sumeru_Grand_Staircase';

    var steps = 12, rise = 0.20, run = 0.72, startZ = -6.02, stairWidth = 5.60;

    for (var i = 0; i < steps; i++) {
      var topY = (i + 1) * rise;
      var stepH = topY + 1.35;
      var zCenter = startZ - (i + 0.5) * run;

      var tread = new THREE.Mesh(shared.boxGeo, mats.stoneStairMat);
      tread.scale.set(stairWidth, stepH, run + 0.04);
      tread.position.set(0, topY - stepH * 0.5, zCenter);
      tread.castShadow = true; tread.receiveShadow = true;
      group.add(tread);

      var nose = new THREE.Mesh(shared.boxGeo, mats.agedBronzeMat);
      nose.scale.set(stairWidth - 0.16, 0.025, 0.055);
      nose.position.set(0, topY - 0.008, zCenter + run * 0.48);
      group.add(nose);
    }

    [-1, 1].forEach(function (side) {
      var sx = side * (stairWidth * 0.5 + 0.34);
      var slopeLen = Math.sqrt((steps * run) * (steps * run) + (steps * rise) * (steps * rise));
      var slopeAng = Math.atan2(steps * rise, steps * run);

      var wall = new THREE.Mesh(shared.boxGeo, mats.carvedFriezeMat);
      wall.scale.set(0.62, 1.55, slopeLen + 0.4);
      wall.position.set(sx, 0.98, startZ - steps * run * 0.5);
      wall.rotation.x = slopeAng;
      wall.castShadow = true; wall.receiveShadow = true;
      group.add(wall);

      var cope = new THREE.Mesh(shared.boxGeo, mats.royalGoldMat);
      cope.scale.set(0.24, 0.09, slopeLen + 0.3);
      cope.position.set(sx, 1.78, startZ - steps * run * 0.5);
      cope.rotation.x = slopeAng;
      group.add(cope);

      [
        { z: startZ + 0.25, y: 0.00, h: 1.35 },
        { z: startZ - steps * run * 0.5, y: 1.20, h: 1.25 },
        { z: startZ - steps * run - 0.20, y: 2.40, h: 1.45 }
      ].forEach(function (pt) {
        var np = new THREE.Mesh(shared.boxGeo, mats.carvedFriezeMat);
        np.scale.set(0.76, pt.h, 0.76);
        np.position.set(sx, pt.y + pt.h * 0.5, pt.z);
        np.castShadow = true; np.receiveShadow = true;
        group.add(np);

        var k = buildRoyalKalash(THREE, mats, 0.42, shared);
        k.position.set(sx, pt.y + pt.h, pt.z);
        group.add(k);
      });
    });

    return group;
  }

  /* --------------------------------------------------------------------------
   * 4. COLOSSAL 38m-WIDE 3-STORY IMPERIAL SWARNA-SUMERU RAJMAHAL!
   *    (Maharaja Kesari & Mata Anjana's Royal Himalayan Palace — ZERO Mandir Look!)
   * -------------------------------------------------------------------------- */
  function buildImperialRajmahal(THREE, mats, shared, geos) {
    var group = new THREE.Group();
    group.name = 'Sumeru_Imperial_3Story_Rajmahal';
    var deckY = 2.40;

    /* ========================================================================
     * LEVEL 1 (y = +2.40m .. +9.20m): IMPERIAL TERRACE, OPEN CUSPED-ARCH DURBAR
     * PORTICO, SILK CURTAINS, MARIGOLD TORANS & SWEEPING WARM-LIT PALACE WINGS!
     * ======================================================================== */

    // 1A. Colossal 36.8m-Wide Elevated Imperial Jagati Palace Terrace Plinth
    var mainDeck = new THREE.Mesh(shared.boxGeo, mats.palaceSandstoneMat);
    mainDeck.scale.set(36.8, 2.05, 16.0);
    mainDeck.position.set(0, deckY - 1.025, -22.6);
    mainDeck.castShadow = true; mainDeck.receiveShadow = true;
    group.add(mainDeck);

    var frontFrieze = new THREE.Mesh(shared.boxGeo, mats.carvedFriezeMat);
    frontFrieze.scale.set(37.1, 0.92, 16.3);
    frontFrieze.position.set(0, deckY - 0.50, -22.6);
    frontFrieze.castShadow = true; frontFrieze.receiveShadow = true;
    group.add(frontFrieze);

    var trimRim = new THREE.Mesh(shared.boxGeo, mats.royalGoldMat);
    trimRim.scale.set(37.25, 0.12, 16.45);
    trimRim.position.set(0, deckY - 0.06, -22.6);
    group.add(trimRim);

    // Carved Front Palace Terrace Parapets + Cascading Blooming Himalayan Flower Vines!
    [-1, 1].forEach(function (side) {
      var rail = new THREE.Mesh(shared.boxGeo, mats.carvedFriezeMat);
      rail.scale.set(13.2, 0.78, 0.40);
      rail.position.set(side * 10.6, deckY + 0.39, -14.78);
      rail.castShadow = true; rail.receiveShadow = true;
      group.add(rail);

      // Cascading Blooming Flower Vines draping organically over front Palace Terrace ledge!
      [6.8, 10.6, 14.4].forEach(function (vx) {
        var vine = new THREE.Mesh(shared.unitPlaneGeo, mats.floweringVineMat);
        vine.scale.set(2.35, 2.35, 1.0);
        vine.position.set(side * vx, deckY - 0.45, -14.46);
        group.add(vine);
      });
    });

    // 1B. GRAND OPEN IMPERIAL DURBAR HALL & 3-BAY CUSPED-ARCH PORTICO (z = -15.6m to -26.8m)
    var l1H = 6.30;
    var l1RoofY = deckY + l1H; // +8.70m

    // Raised Imperial Durbar Marble-Sandstone Floor
    var hallFloor = new THREE.Mesh(shared.boxGeo, mats.palaceSandstoneMat);
    hallFloor.scale.set(14.6, 0.34, 11.4);
    hallFloor.position.set(0, deckY + 0.17, -21.6);
    hallFloor.receiveShadow = true;
    group.add(hallFloor);

    // Front Imperial Portico Columns (Wide 7.2m Open Center Archway framing Throne!)
    var frontColX = [-6.8, -3.55, 3.55, 6.8];
    frontColX.forEach(function (px) {
      var pil = createFlutedPillar(THREE, mats, l1H - 0.34, 0.36, shared);
      pil.position.set(px, deckY + 0.34, -16.1);
      group.add(pil);
    });

    // Inner Durbar Hall Supporting Fluted Columns (Center axial sightline 100% OPEN!)
    [[-6.8, -21.2], [-3.85, -21.2], [3.85, -21.2], [6.8, -21.2],
     [-6.8, -26.4], [-3.55, -26.4], [3.55, -26.4], [6.8, -26.4]].forEach(function (pc) {
      var pil = createFlutedPillar(THREE, mats, l1H - 0.34, 0.34, shared);
      pil.position.set(pc[0], deckY + 0.34, pc[1]);
      group.add(pil);
    });

    // 3D Sculpted Scalloped Golden Cusped Palace Archways spanning the Front Durbar Portico!
    var centerArch = buildCuspedArchSpan(THREE, mats, 6.9, 1.85, 0.46, geos);
    centerArch.position.set(0, deckY + 4.35, -16.1);
    group.add(centerArch);

    [-5.18, 5.18].forEach(function (ax) {
      var sideArch = buildCuspedArchSpan(THREE, mats, 3.15, 1.55, 0.42, geos);
      sideArch.position.set(ax, deckY + 4.65, -16.1);
      group.add(sideArch);
    });

    // Pleated Royal Crimson-Gold Silk Curtains (Draped gracefully beside Portico Columns!)
    [
      { x: -3.02, w: 0.92, h: 4.9, tilt: -0.06 },
      { x:  3.02, w: 0.92, h: 4.9, tilt:  0.06 },
      { x: -6.32, w: 0.76, h: 4.9, tilt: -0.04 },
      { x:  6.32, w: 0.76, h: 4.9, tilt:  0.04 }
    ].forEach(function (dr) {
      var drape = new THREE.Mesh(shared.unitPlaneGeo, mats.royalDrapeMat);
      drape.scale.set(dr.w, dr.h, 1.0);
      drape.position.set(dr.x, deckY + 0.38 + dr.h * 0.5, -15.82);
      drape.rotation.z = dr.tilt;
      drape.castShadow = true;
      group.add(drape);
    });

    // Auspicious Marigold & Mango-Leaf Royal Toran Garlands festooned across Portico Arches!
    [
      { x: 0.0,   w: 6.4, y: deckY + 5.10, z: -15.72 },
      { x: -5.18, w: 2.9, y: deckY + 5.20, z: -15.72 },
      { x:  5.18, w: 2.9, y: deckY + 5.20, z: -15.72 }
    ].forEach(function (gl) {
      var gar = new THREE.Mesh(shared.unitPlaneGeo, mats.marigoldGarlandMat);
      gar.scale.set(gl.w, 1.15, 1.0);
      gar.position.set(gl.x, gl.y, gl.z);
      group.add(gar);
    });

    // HERO SMART BACKGROUND ARCHITECTURAL ENGRAVING: 'T H E   U N T O L D   V E R S E' (ZERO ✦!)
    // Seamlessly chiseled right across the Grand Central Palace Portico Architrave!
    var porticoEntab = new THREE.Mesh(shared.boxGeo, mats.carvedFriezeMat);
    porticoEntab.scale.set(14.8, 1.12, 1.05);
    porticoEntab.position.set(0, l1RoofY + 0.44, -16.1);
    porticoEntab.castShadow = true; porticoEntab.receiveShadow = true;
    group.add(porticoEntab);

    var heroBrandPlaque = new THREE.Mesh(shared.unitPlaneGeo, mats.architraveBrandMat);
    heroBrandPlaque.scale.set(7.45, 1.06, 1.0);
    heroBrandPlaque.position.set(0, l1RoofY + 0.44, -15.565);
    heroBrandPlaque.receiveShadow = true;
    group.add(heroBrandPlaque);

    // Inner Sanctuary Carved Wall behind Throne + Subtle Eye-Level Throne Portal Branding!
    var backWall = new THREE.Mesh(shared.boxGeo, mats.palaceSandstoneMat);
    backWall.scale.set(14.4, l1H, 0.72);
    backWall.position.set(0, deckY + l1H * 0.5, -26.8);
    backWall.castShadow = true; backWall.receiveShadow = true;
    group.add(backWall);

    var backRelief = new THREE.Mesh(shared.boxGeo, mats.carvedFriezeMat);
    backRelief.scale.set(6.8, 4.4, 0.24);
    backRelief.position.set(0, deckY + 2.95, -26.38);
    backRelief.receiveShadow = true;
    group.add(backRelief);

    // Inner Throne Portal Engraved Lintel (clearly visible behind actors in tight medium shots!)
    var innerLintel = new THREE.Mesh(shared.boxGeo, mats.palaceSandstoneMat);
    innerLintel.scale.set(5.5, 0.72, 0.48);
    innerLintel.position.set(0, deckY + 4.45, -21.2);
    innerLintel.castShadow = true;
    group.add(innerLintel);

    var innerBrandPlaque = new THREE.Mesh(shared.unitPlaneGeo, mats.architraveBrandMat);
    innerBrandPlaque.scale.set(5.1, 0.66, 1.0);
    innerBrandPlaque.position.set(0, deckY + 4.45, -20.954);
    innerBrandPlaque.receiveShadow = true;
    group.add(innerBrandPlaque);

    // 1C. SWEEPING LEFT & RIGHT WARM-LIT PALACE GALLERY WINGS (x = ±7.2m .. ±15.6m!)
    [-1, 1].forEach(function (side) {
      var wx = side * 11.4;
      // Solid Warm-Lit Multi-Arch Jali Palace Wing Block (34m+ grand imperial facade!)
      var wingBody = new THREE.Mesh(shared.boxGeo, mats.palaceGalleryMat);
      wingBody.scale.set(8.6, l1H, 10.6);
      wingBody.position.set(wx, deckY + l1H * 0.5, -21.8);
      wingBody.castShadow = true; wingBody.receiveShadow = true;
      group.add(wingBody);

      // Wing Upper Carved Frieze Entablature
      var wingFrieze = new THREE.Mesh(shared.boxGeo, mats.carvedFriezeMat);
      wingFrieze.scale.set(8.9, 1.06, 10.9);
      wingFrieze.position.set(wx, l1RoofY + 0.42, -21.8);
      wingFrieze.castShadow = true;
      group.add(wingFrieze);

      // Ground-Floor Projecting Royal Jharokha Viewing Balcony overlooking the Side River!
      var lowJharokha = buildRoyalJharokhaBalcony(THREE, mats, shared, 0.92);
      lowJharokha.position.set(wx, deckY + 1.85, -16.45);
      group.add(lowJharokha);
    });

    // Level 1 Continuous Palace Roof Deck + Thick Sculpted Chhajja Eaves + Royal Kangura Battlements!
    var l1RoofSlab = new THREE.Mesh(shared.boxGeo, mats.palaceSandstoneMat);
    l1RoofSlab.scale.set(32.2, 0.42, 11.6);
    l1RoofSlab.position.set(0, l1RoofY + 0.96, -21.6);
    l1RoofSlab.castShadow = true; l1RoofSlab.receiveShadow = true;
    group.add(l1RoofSlab);

    group.add(buildSculptedChhajjaRoof(THREE, mats, 32.0, 11.4, l1RoofY + 0.16, -21.6, shared));
    group.add(buildKanguraPerimeter(THREE, mats, 32.1, 11.5, l1RoofY + 1.15, -21.6, shared));

    /* ========================================================================
     * LEVEL 2 (y = +9.85m .. +15.10m): ANTAHPUR / RANI MAHAL SECOND STORY!
     * (26.4m wide, warm-lit Jali Palace Galleries + 3 Projecting Jharokha Balconies!)
     * ======================================================================== */
    var l2BaseY = l1RoofY + 1.16; // +9.86m
    var l2H = 4.95;
    var l2RoofY = l2BaseY + l2H;  // +14.81m

    // Main Second-Story Warm-Lit Multi-Arch Royal Living Palace Mass
    var l2Body = new THREE.Mesh(shared.boxGeo, mats.palaceGalleryMat);
    l2Body.scale.set(25.6, l2H, 9.6);
    l2Body.position.set(0, l2BaseY + l2H * 0.5, -22.2);
    l2Body.castShadow = true; l2Body.receiveShadow = true;
    group.add(l2Body);

    // Decorative Fluted Corner & Bay Pilasters articulating the Second-Story Palace Facade
    [-12.5, -5.2, 5.2, 12.5].forEach(function (px) {
      var p2 = createFlutedPillar(THREE, mats, l2H, 0.28, shared);
      p2.position.set(px, l2BaseY, -17.32);
      group.add(p2);
    });

    // 3 Iconic Projecting Carved Royal Jharokha Viewing Balconies along Level 2!
    // (Center Jharokha directly crowns the 'THE UNTOLD VERSE' Portico Architrave!)
    [
      { x: 0.0,  scale: 1.06 },
      { x: -8.8, scale: 0.90 },
      { x:  8.8, scale: 0.90 }
    ].forEach(function (jh) {
      var balc = buildRoyalJharokhaBalcony(THREE, mats, shared, jh.scale);
      balc.position.set(jh.x, l2BaseY + 0.65, -17.35);
      group.add(balc);
    });

    // Level 2 Carved Entablature + Thick Stone Chhajja Eaves + Royal Kangura Battlements!
    var l2Entab = new THREE.Mesh(shared.boxGeo, mats.carvedFriezeMat);
    l2Entab.scale.set(26.2, 0.84, 10.0);
    l2Entab.position.set(0, l2RoofY + 0.42, -22.2);
    l2Entab.castShadow = true;
    group.add(l2Entab);

    var l2GoldTrim = new THREE.Mesh(shared.boxGeo, mats.royalGoldMat);
    l2GoldTrim.scale.set(26.45, 0.14, 10.25);
    l2GoldTrim.position.set(0, l2RoofY + 0.84, -22.2);
    group.add(l2GoldTrim);

    group.add(buildSculptedChhajjaRoof(THREE, mats, 26.0, 9.8, l2RoofY + 0.12, -22.2, shared));
    group.add(buildKanguraPerimeter(THREE, mats, 26.1, 9.9, l2RoofY + 0.90, -22.2, shared));

    /* ========================================================================
     * LEVEL 3 (y = +15.65m .. +24.20m): SWARNA RAJ-GUMBAD (IMPERIAL GOLDEN
     * PALACE DOME CROWN) + 4 DOMED PALACE CHHATRIS + TWIN SWARNA BURJ TOWERS!
     * ======================================================================== */
    var l3BaseY = l2RoofY + 0.88; // +15.69m

    // 3A. CENTERPIECE GRAND CHANDRAMAHAL PAVILION & COLOSSAL RIBBED GOLDEN PALACE DOME!
    var crownGroup = new THREE.Group();
    crownGroup.position.set(0, l3BaseY, -22.2);

    // Stepped Octagonal Royal Drum Pedestal
    var drumBase = new THREE.Mesh(shared.octGeo, mats.carvedFriezeMat);
    drumBase.scale.set(5.4, 0.85, 5.4);
    drumBase.position.y = 0.425;
    drumBase.castShadow = true;
    crownGroup.add(drumBase);

    // Open 8-Pillared Upper Royal Baradari Pavilion supporting the Great Golden Palace Dome
    var baradariH = 3.25;
    for (var op = 0; op < 8; op++) {
      var oAng = (op / 8) * Math.PI * 2 + Math.PI * 0.125;
      var opil = createFlutedPillar(THREE, mats, baradariH, 0.24, shared);
      opil.position.set(Math.cos(oAng) * 4.25, 0.85, Math.sin(oAng) * 4.25);
      crownGroup.add(opil);
    }

    // Inner glowing warm golden chamber core inside the Chandramahal pavilion
    var innerDrum = new THREE.Mesh(shared.octGeo, mats.palaceGalleryMat);
    innerDrum.scale.set(3.25, baradariH, 3.25);
    innerDrum.position.y = 0.85 + baradariH * 0.5;
    crownGroup.add(innerDrum);

    // Upper Pavilion Cornice + Thick Octagonal Chhajja Eave Skirt
    var domeDeckY = 0.85 + baradariH; // +4.10m local
    var domeDrum = new THREE.Mesh(shared.octGeo, mats.carvedFriezeMat);
    domeDrum.scale.set(4.85, 0.72, 4.85);
    domeDrum.position.y = domeDeckY + 0.36;
    domeDrum.castShadow = true;
    crownGroup.add(domeDrum);

    var domeEave = new THREE.Mesh(shared.solidOctEaveGeo, mats.palaceSandstoneMat);
    domeEave.scale.set(5.65, 0.46, 5.65);
    domeEave.position.y = domeDeckY + 0.14;
    domeEave.castShadow = true;
    crownGroup.add(domeEave);

    // COLOSSAL FLUTED RIBBED GOLDEN LOTUS PALACE DOME (SWARNA RAJ-GUMBAD!)
    var greatDome = new THREE.Mesh(shared.palaceOnionDomeGeo, mats.palaceDomeMat);
    greatDome.scale.set(4.45, 4.85, 4.45);
    greatDome.position.y = domeDeckY + 0.72;
    greatDome.castShadow = true;
    crownGroup.add(greatDome);

    // Inverted Golden Lotus Crown (Mahapadma) + Towering Royal Swarna Kalash Pinnacle!
    var lotusNeck = new THREE.Mesh(shared.torusGeo, mats.royalGoldMat);
    lotusNeck.rotation.x = Math.PI * 0.5;
    lotusNeck.scale.set(1.15, 1.15, 1.35);
    lotusNeck.position.y = domeDeckY + 5.45;
    crownGroup.add(lotusNeck);

    var crownKalash = buildRoyalKalash(THREE, mats, 1.85, shared);
    crownKalash.position.y = domeDeckY + 5.58; // Grand tip hits ~ +26.4m!
    crownGroup.add(crownKalash);

    group.add(crownGroup);

    // 3B. 4 ORNATE DOMED PALACE CHHATRI PAVILIONS (Iconic 5-Dome Imperial Palace Crown!)
    [
      { x: -6.8,  y: l3BaseY, z: -21.2, s: 0.92 },
      { x:  6.8,  y: l3BaseY, z: -21.2, s: 0.92 },
      { x: -11.4, y: l3BaseY, z: -20.2, s: 0.84 },
      { x:  11.4, y: l3BaseY, z: -20.2, s: 0.84 }
    ].forEach(function (ch) {
      var pav = buildPalaceChhatri(THREE, mats, shared, ch.s);
      pav.position.set(ch.x, ch.y, ch.z);
      group.add(pav);
    });

    // 3C. TWIN TOWERING OCTAGONAL CORNER ROYAL BASTION TOWERS (SWARNA BURJ: x = ±16.8m!)
    //     Expands the entire Rajmahal silhouette to a COLOSSAL 38m mountain-citadel span!
    [-16.8, 16.8].forEach(function (bx) {
      var burj = buildSwarnaBurjTower(THREE, mats, shared);
      burj.position.set(bx, deckY, -19.4);
      group.add(burj);
    });

    /* ========================================================================
     * MAHARAJA KESARI'S GRAND SIMHASANA ROYAL THRONE DAIS (Centered in Durbar!)
     * ======================================================================== */
    var throneGroup = new THREE.Group();
    throneGroup.position.set(0, deckY + 0.34, -22.9);

    [
      { w: 5.2, h: 0.26, d: 4.0, y: 0.13, z: 0.25 },
      { w: 4.2, h: 0.26, d: 3.2, y: 0.39, z: 0.05 },
      { w: 3.3, h: 0.28, d: 2.4, y: 0.66, z: -0.15 }
    ].forEach(function (ds) {
      var st = new THREE.Mesh(shared.boxGeo, mats.carvedFriezeMat);
      st.scale.set(ds.w, ds.h, ds.d);
      st.position.set(0, ds.y, ds.z);
      st.castShadow = true; st.receiveShadow = true;
      throneGroup.add(st);

      var carpet = new THREE.Mesh(shared.boxGeo, mats.royalVelvetMat);
      carpet.scale.set(1.85, 0.025, ds.d + 0.04);
      carpet.position.set(0, ds.y + ds.h * 0.5 + 0.012, ds.z);
      throneGroup.add(carpet);
    });

    var seatBaseY = 0.80;
    var throneBase = new THREE.Mesh(shared.boxGeo, mats.royalGoldMat);
    throneBase.scale.set(2.45, 0.48, 1.40);
    throneBase.position.set(0, seatBaseY + 0.24, -0.25);
    throneBase.castShadow = true;
    throneGroup.add(throneBase);

    var seatCush = new THREE.Mesh(shared.boxGeo, mats.royalVelvetMat);
    seatCush.scale.set(2.20, 0.22, 1.20);
    seatCush.position.set(0, seatBaseY + 0.58, -0.22);
    throneGroup.add(seatCush);

    [-1.00, 1.00].forEach(function (ax) {
      var arm = new THREE.Mesh(shared.boxGeo, mats.carvedTeakMat);
      arm.scale.set(0.24, 0.56, 1.24);
      arm.position.set(ax, seatBaseY + 0.72, -0.24);
      arm.castShadow = true;
      throneGroup.add(arm);

      var lionFinial = new THREE.Mesh(shared.sphereGeo, mats.royalGoldMat);
      lionFinial.scale.set(0.18, 0.20, 0.22);
      lionFinial.position.set(ax, seatBaseY + 1.02, 0.34);
      throneGroup.add(lionFinial);

      var bol = new THREE.Mesh(shared.cylGeo, mats.royalVelvetMat);
      bol.rotation.x = Math.PI * 0.5;
      bol.scale.set(0.14, 0.85, 0.14);
      bol.position.set(ax * 0.78, seatBaseY + 0.80, -0.22);
      throneGroup.add(bol);
    });

    var backRest = new THREE.Mesh(shared.boxGeo, mats.royalVelvetMat);
    backRest.scale.set(2.24, 1.78, 0.20);
    backRest.position.set(0, seatBaseY + 1.46, -0.82);
    throneGroup.add(backRest);

    var backFrame = new THREE.Mesh(shared.boxGeo, mats.royalGoldMat);
    backFrame.scale.set(2.50, 2.00, 0.16);
    backFrame.position.set(0, seatBaseY + 1.49, -0.88);
    backFrame.castShadow = true;
    throneGroup.add(backFrame);

    var haloDisc = new THREE.Mesh(shared.cylGeo, mats.royalGoldMat);
    haloDisc.rotation.x = Math.PI * 0.5;
    haloDisc.scale.set(1.12, 0.08, 1.12);
    haloDisc.position.set(0, seatBaseY + 2.55, -0.88);
    throneGroup.add(haloDisc);

    for (var hr = 0; hr < 12; hr++) {
      var hang = (hr / 12) * Math.PI * 2;
      var hRay = new THREE.Mesh(shared.rayConeGeo, mats.royalGoldMat);
      hRay.scale.set(0.10, 0.44, 0.06);
      hRay.position.set(Math.cos(hang) * 1.22, seatBaseY + 2.55 + Math.sin(hang) * 1.22, -0.88);
      hRay.rotation.z = hang - Math.PI * 0.5;
      throneGroup.add(hRay);
    }

    group.add(throneGroup);

    return group;
  }

  /* --------------------------------------------------------------------------
   * 5. 8 DETERMINISTIC BILLOWING V-NOTCHED VEDIC PATAKA ROYAL SILK BANNERS
   * -------------------------------------------------------------------------- */
  function buildRoyalBanners(THREE, mats, shared, geos, animatedBanners) {
    var group = new THREE.Group();
    group.name = 'Sumeru_Royal_Banners';

    var bannerSpecs = [
      // Foreground Courtyard Flanking Banners
      { x: -5.95, y: 0.00, z: -2.85,  h: 4.8, ry: 0.28,  phase: 0.0 },
      { x:  5.95, y: 0.00, z: -2.85,  h: 4.8, ry: -0.28, phase: 1.4 },
      // Palace Grand Terrace Staircase Approach
      { x: -7.65, y: 2.40, z: -15.05, h: 5.2, ry: 0.16,  phase: 2.6 },
      { x:  7.65, y: 2.40, z: -15.05, h: 5.2, ry: -0.16, phase: 3.9 },
      // Second-Story Palace Terrace Parapet Pennants
      { x: -13.8, y: 9.85, z: -16.25, h: 4.6, ry: 0.24,  phase: 0.9 },
      { x:  13.8, y: 9.85, z: -16.25, h: 4.6, ry: -0.24, phase: 4.8 },
      // Outer Swarna Burj Bastion Balcony Royal Standards!
      { x: -16.8, y: 9.55, z: -15.85, h: 4.4, ry: 0.40,  phase: 2.1 },
      { x:  16.8, y: 9.55, z: -15.85, h: 4.4, ry: -0.40, phase: 5.3 }
    ];

    bannerSpecs.forEach(function (sp) {
      var bg = new THREE.Group();
      bg.position.set(sp.x, sp.y, sp.z);
      bg.rotation.y = sp.ry;

      var sock = new THREE.Mesh(shared.octGeo, mats.palaceSandstoneMat);
      sock.scale.set(0.32, 0.42, 0.32);
      sock.position.y = 0.21;
      sock.castShadow = true;
      bg.add(sock);

      var pole = new THREE.Mesh(shared.cylGeo, mats.agedBronzeMat);
      pole.scale.set(0.055, sp.h, 0.055);
      pole.position.y = sp.h * 0.5;
      pole.castShadow = true;
      bg.add(pole);

      var spear = new THREE.Mesh(shared.rayConeGeo, mats.royalGoldMat);
      spear.scale.set(0.11, 0.44, 0.11);
      spear.position.y = sp.h + 0.22;
      bg.add(spear);

      var bar = new THREE.Mesh(shared.cylGeo, mats.royalGoldMat);
      bar.rotation.z = Math.PI * 0.5;
      bar.scale.set(0.036, 1.06, 0.036);
      bar.position.set(0.56, sp.h - 0.34, 0);
      bg.add(bar);

      var clothW = 0.96, clothH = 2.25;
      var clothGeo = new THREE.PlaneGeometry(clothW, clothH, 6, 14);
      geos.push(clothGeo);

      var posAttr = clothGeo.attributes.position;
      var restPos = new Float32Array(posAttr.array.length);
      restPos.set(posAttr.array);

      var cloth = new THREE.Mesh(clothGeo, mats.saffronBannerMat);
      cloth.position.set(0.56, sp.h - 0.36 - clothH * 0.5, 0);
      cloth.castShadow = true;
      bg.add(cloth);

      animatedBanners.push({
        geo: clothGeo,
        rest: restPos,
        clothH: clothH,
        phase: sp.phase
      });

      group.add(bg);
    });

    return group;
  }

  /* --------------------------------------------------------------------------
   * 6. MASTER PALACE BUILDER + MOOD SYNC + DETERMINISTIC UPDATE / DISPOSE
   * -------------------------------------------------------------------------- */
  function build(THREE, texKit) {
    var root = new THREE.Group();
    root.name = 'Sumeru_Imperial_Rajmahal_V30';

    var mats = texKit.mats;
    var geos = [];
    var customMats = [];
    var flameLights = [];
    var animatedBanners = [];

    function trackGeo(g) {
      geos.push(g);
      return g;
    }

    // Shared sculptural lathe geometries for domes, bangladar Jharokha roofs, kalash & braziers!
    var kalashPts = [
      new THREE.Vector2(0.00, 0.00), new THREE.Vector2(0.32, 0.02), new THREE.Vector2(0.24, 0.10),
      new THREE.Vector2(0.36, 0.28), new THREE.Vector2(0.34, 0.46), new THREE.Vector2(0.16, 0.62),
      new THREE.Vector2(0.22, 0.72), new THREE.Vector2(0.09, 0.86), new THREE.Vector2(0.11, 1.02),
      new THREE.Vector2(0.02, 1.32), new THREE.Vector2(0.00, 1.38)
    ];

    var bellPts = [
      new THREE.Vector2(0.75, 0.0), new THREE.Vector2(0.84, 0.18), new THREE.Vector2(1.06, 0.52),
      new THREE.Vector2(1.18, 0.85), new THREE.Vector2(0.95, 1.0)
    ];

    // Graceful Royal Indian Lotus Onion-Ogee Palace Dome Silhouette (Swarna Raj-Gumbad!)
    var onionDomePts = [
      new THREE.Vector2(0.92, 0.00),
      new THREE.Vector2(1.05, 0.18),
      new THREE.Vector2(1.06, 0.36),
      new THREE.Vector2(0.94, 0.56),
      new THREE.Vector2(0.68, 0.76),
      new THREE.Vector2(0.34, 0.90),
      new THREE.Vector2(0.12, 0.97),
      new THREE.Vector2(0.00, 1.02)
    ];

    // Curved Royal Bangladar Jharokha Canopy Dome
    var banglaPts = [
      new THREE.Vector2(1.05, 0.00),
      new THREE.Vector2(0.96, 0.24),
      new THREE.Vector2(0.76, 0.55),
      new THREE.Vector2(0.42, 0.84),
      new THREE.Vector2(0.00, 1.00)
    ];

    var bowlPts = [
      new THREE.Vector2(0.00, 0.00), new THREE.Vector2(0.46, 0.04), new THREE.Vector2(0.32, 0.24),
      new THREE.Vector2(0.18, 0.45), new THREE.Vector2(0.24, 0.85), new THREE.Vector2(0.15, 1.20),
      new THREE.Vector2(0.28, 1.48), new THREE.Vector2(0.18, 1.66), new THREE.Vector2(0.66, 1.98),
      new THREE.Vector2(0.74, 2.12), new THREE.Vector2(0.64, 2.16), new THREE.Vector2(0.46, 1.96),
      new THREE.Vector2(0.00, 1.92)
    ];

    var corbelGeo = trackGeo(new THREE.CylinderGeometry(0.56, 0.28, 1.0, 4));
    corbelGeo.rotateY(Math.PI * 0.25);

    var shared = {
      boxGeo: trackGeo(new THREE.BoxGeometry(1, 1, 1)),
      unitPlaneGeo: trackGeo(new THREE.PlaneGeometry(1, 1)),
      cylGeo: trackGeo(new THREE.CylinderGeometry(1, 1, 1, 18)),
      octGeo: trackGeo(new THREE.CylinderGeometry(1, 1, 1, 8)),
      torusGeo: trackGeo(new THREE.TorusGeometry(1, 0.14, 10, 28)),
      sphereGeo: trackGeo(new THREE.SphereGeometry(1, 14, 12)),
      rayConeGeo: trackGeo(new THREE.ConeGeometry(1, 1, 6)),
      solidOctEaveGeo: trackGeo(new THREE.CylinderGeometry(0.74, 1.0, 1.0, 8, 1, false)),
      corbelGeo: corbelGeo,
      kalashGeo: trackGeo(new THREE.LatheGeometry(kalashPts, 20)),
      bellCapGeo: trackGeo(new THREE.LatheGeometry(bellPts, 16)),
      palaceOnionDomeGeo: trackGeo(new THREE.LatheGeometry(onionDomePts, 28)),
      banglaRoofGeo: trackGeo(new THREE.LatheGeometry(banglaPts, 16)),
      brazierStandGeo: trackGeo(new THREE.LatheGeometry(bowlPts, 24)),
      flamePlaneGeo: trackGeo(new THREE.PlaneGeometry(0.96, 1.32, 4, 8))
    };

    var flameMat = createSacredFlameMaterial(THREE, customMats);

    var emberMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(0x3a1204),
      emissive: new THREE.Color(0xc83a06),
      emissiveIntensity: 0.95,
      roughness: 0.90,
      metalness: 0.0
    });
    customMats.push(emberMat);

    // Build all 5 Imperial Palace & Courtyard layers!
    root.add(buildActionStageAndBalustrades(THREE, mats, shared, geos));
    root.add(buildGrandStaircase(THREE, mats, shared));
    root.add(buildImperialRajmahal(THREE, mats, shared, geos));

    var brazierPos = [
      { x: -4.85, y: 0.00, z: -4.45 },
      { x:  4.85, y: 0.00, z: -4.45 },
      { x: -5.55, y: 2.40, z: -15.05 },
      { x:  5.55, y: 2.40, z: -15.05 }
    ];
    brazierPos.forEach(function (bp) {
      root.add(buildSuryaDeepstambh(THREE, mats, flameMat, emberMat, shared, geos, flameLights, bp));
    });

    root.add(buildRoyalBanners(THREE, mats, shared, geos, animatedBanners));

    var moodBrazierMul = 1.0;

    function setMood(moodKey) {
      if (moodKey === 'sandhya_gold') {
        moodBrazierMul = 1.48;
        if (mats.palaceGalleryMat) mats.palaceGalleryMat.emissiveIntensity = 1.05; // Warm sunset palace glow!
      } else if (moodKey === 'shraap_eclipse') {
        moodBrazierMul = 1.32;
        if (mats.palaceGalleryMat) mats.palaceGalleryMat.emissiveIntensity = 0.92;
      } else {
        moodBrazierMul = 1.0;
        if (mats.palaceGalleryMat) mats.palaceGalleryMat.emissiveIntensity = 0.62;
      }
      flameMat.uniforms.uIntensity.value = Math.min(1.16, 0.95 + (moodBrazierMul - 1.0) * 0.35);
      emberMat.emissiveIntensity = 0.90 * moodBrazierMul;
    }

    function update(timeSec) {
      var t = timeSec || 0;
      flameMat.uniforms.uTime.value = t;

      for (var i = 0; i < flameLights.length; i++) {
        var fl = flameLights[i];
        var flick = 0.88 + 0.08 * Math.sin(t * 7.3 + fl.phase) + 0.04 * Math.cos(t * 13.1 + fl.phase * 1.7);
        fl.light.intensity = fl.baseIntensity * flick * moodBrazierMul;
      }

      for (var b = 0; b < animatedBanners.length; b++) {
        var bn = animatedBanners[b];
        var pos = bn.geo.attributes.position;
        var rest = bn.rest;
        var halfH = bn.clothH * 0.5;
        for (var v = 0; v < pos.count; v++) {
          var rx = rest[v * 3];
          var ry = rest[v * 3 + 1];
          var pin = Math.max(0, Math.min(1, (halfH - ry) / bn.clothH));
          var wave = Math.sin(t * 2.8 - pin * 4.4 + rx * 1.6 + bn.phase) * 0.16 * pin * pin
                   + Math.cos(t * 4.6 - pin * 7.0 + bn.phase * 1.4) * 0.045 * pin;
          var breezePull = (0.08 + 0.04 * Math.sin(t * 1.6 + bn.phase)) * pin * pin;
          pos.setXYZ(v, rx + breezePull, ry, wave);
        }
        pos.needsUpdate = true;
        bn.geo.computeVertexNormals();
      }
    }

    function dispose() {
      for (var i = 0; i < geos.length; i++) {
        if (geos[i] && typeof geos[i].dispose === 'function') geos[i].dispose();
      }
      for (var j = 0; j < customMats.length; j++) {
        if (customMats[j] && typeof customMats[j].dispose === 'function') customMats[j].dispose();
      }
      geos.length = 0;
      customMats.length = 0;
      flameLights.length = 0;
      animatedBanners.length = 0;
    }

    return {
      group: root,
      setMood: setMood,
      update: update,
      dispose: dispose
    };
  }

  /* --------------------------------------------------------------------------
   * 7. REGISTER SUBMODULE (Acode HTTP + MT Manager Auto-Loader Compatible!)
   * -------------------------------------------------------------------------- */
  var api = {
    version: '3.0.0',
    build: build
  };

  STUDIO._SumeruPalace = api;

  if (typeof STUDIO.registerModule === 'function') {
    STUDIO.registerModule('world_03c_sumeru_palace', api);
  } else if (STUDIO.events && typeof STUDIO.events.emit === 'function') {
    STUDIO.events.emit('module:registered', { id: 'world_03c_sumeru_palace', module: api });
  }
})(window);