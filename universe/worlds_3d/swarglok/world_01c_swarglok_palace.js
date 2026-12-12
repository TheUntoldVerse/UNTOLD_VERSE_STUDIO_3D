/**
 * ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO (v6.4 Cinema Pro)
 * SWARGLOK REDESIGN — MODULE 3 OF 5: universe/worlds_3d/world_01c_swarglok_palace.js
 * (v5.0 — CELESTIAL AMARAVATI PALACE, CHISELED "THE UNTOLD VERSE" ARCHITRAVE,
 *  SAPPHIRE-GOLD LION SIMHASANA & 4-TUSKED AIRAVATA ELEPHANT GUARDIANS)
 * ----------------------------------------------------------------------------
 * Zero-Shortcut Ethereal Devlok Palace Architecture & Statuary Engine:
 *  1. Cool Pearlescent Moon-Marble, Royal Sapphire Enamel & Luminous Champagne-
 *     Gold Architecture (100% eliminates earthy brown fort look!).
 *  2. Smart Royal Branding: Chiseled 24K Gold-Inlaid Sapphire Marble Plaque
 *     ("THE UNTOLD VERSE") integrated majestically into the Grand Central
 *     Palace Entablature Pediment beneath the 9-Cusp Celestial Triumphal Arch!
 *  3. Royal Sapphire & Gold Coffered Lotus Ceiling (`Vitana`) + Astral Cyan-
 *     Gold Glowing Sanctum Lighting inside the Throne Mandapam.
 *  4. Multi-Part 3D Sculpted Heraldic Lions (`Simha`) + Crimson Velvet Throne
 *     + Pierced Champagne-Gold & Sapphire `Makara-Torana Prabhavali` Halo!
 *  5. Authentic 4-Tusked Celestial White-Marble Airavata Elephant Guardians
 *     wearing Sapphire & Gold Caparisons (`Jhool`) & Holding Glowing Lotuses!
 *  6. 2 Clustered Saptaratha Nagara Shikhara Complexes (Central Spire +
 *     4 Urushringas + 4 Karnasringas + 8 Gavakshas + 24-Rib Amalakas +
 *     Fluttering Royal Sapphire-Gold `Indra-Dhwaja` Flags) + 6 Fluted Domes!
 * ============================================================================
 */
(function (global) {
  'use strict';

  var STUDIO = global.UNTOLD_STUDIO;
  if (!STUDIO || !STUDIO.MathKit) {
    throw new Error('UNTOLD_STUDIO: core/engine_3d.js must be loaded before world_01c_swarglok_palace.js');
  }
  var M = STUDIO.MathKit;

  var _palaceTexCache = null;
  var _palaceGeoCache = null;

  // ==========================================================================
  // 1. DEDICATED CELESTIAL PALACE TEXTURE ATELIER (SAPPHIRE, PEARL & CHAMPAGNE GOLD)
  // ==========================================================================
  function getPalaceCustomTextures(THREE) {
    if (_palaceTexCache) return _palaceTexCache;

    // ------------------------------------------------------------------------
    // A. 1024x1024 Royal Sapphire & Champagne-Gold Coffered Lotus Ceiling (`Vitana`)
    // ------------------------------------------------------------------------
    var cCan = document.createElement('canvas');
    cCan.width = 1024;
    cCan.height = 1024;
    var cctx = cCan.getContext('2d');

    cctx.fillStyle = '#0c1f40';
    cctx.fillRect(0, 0, 1024, 1024);

    cctx.save();
    cctx.translate(512, 512);

    var cRings = [480, 405, 325, 245, 165, 88];
    for (var r = 0; r < cRings.length; r++) {
      var rad = cRings[r];
      var gRing = cctx.createRadialGradient(0, 0, rad * 0.68, 0, 0, rad);
      gRing.addColorStop(0.0, '#143568');
      gRing.addColorStop(0.75, '#ebd07a');
      gRing.addColorStop(0.92, '#fff7d4');
      gRing.addColorStop(1.0, '#0a1b38');
      cctx.fillStyle = gRing;
      cctx.beginPath();
      cctx.arc(0, 0, rad, 0, M.TAU);
      cctx.fill();

      var petals = (r % 2 === 0) ? 24 : 16;
      for (var p = 0; p < petals; p++) {
        var ang = (p / petals) * M.TAU;
        cctx.save();
        cctx.rotate(ang);
        cctx.fillStyle = p % 2 === 0 ? '#f0cf72' : '#2c68a8';
        cctx.strokeStyle = '#0c2042';
        cctx.lineWidth = 2.5;
        cctx.beginPath();
        cctx.moveTo(rad * 0.72, -12);
        cctx.quadraticCurveTo(rad * 0.86, -24, rad * 0.96, 0);
        cctx.quadraticCurveTo(rad * 0.86, 24, rad * 0.72, 12);
        cctx.closePath();
        cctx.fill();
        cctx.stroke();
        cctx.restore();
      }
    }

    cctx.fillStyle = '#fff8d8';
    cctx.beginPath();
    cctx.arc(0, 0, 44, 0, M.TAU);
    cctx.fill();
    cctx.restore();

    var cofferedCeilingMap = new THREE.CanvasTexture(cCan);
    cofferedCeilingMap.colorSpace = THREE.SRGBColorSpace;
    cofferedCeilingMap.anisotropy = 4;
    cofferedCeilingMap.__studioShared = true;

    // ------------------------------------------------------------------------
    // B. 1024x512 Moonstone-Marble & Royal Sapphire Temple Wall Relief Frieze
    //    (ZERO brown earthy walls!)
    // ------------------------------------------------------------------------
    var wCan = document.createElement('canvas');
    wCan.width = 1024;
    wCan.height = 512;
    var wctx = wCan.getContext('2d');

    var wbCan = document.createElement('canvas');
    wbCan.width = 1024;
    wbCan.height = 512;
    var wbctx = wbCan.getContext('2d');

    wctx.fillStyle = '#e0eaf6';
    wctx.fillRect(0, 0, 1024, 512);
    wbctx.fillStyle = '#808080';
    wbctx.fillRect(0, 0, 1024, 512);

    // Top & Bottom Royal Sapphire + Champagne-Gold Cornice Courses
    wctx.fillStyle = '#183d72';
    wctx.fillRect(0, 0, 1024, 62);
    wctx.fillRect(0, 434, 1024, 78);

    wctx.fillStyle = '#f2d074';
    wctx.fillRect(0, 16, 1024, 24);
    wctx.fillRect(0, 452, 1024, 34);

    wbctx.fillStyle = '#e6e6e6';
    wbctx.fillRect(0, 14, 1024, 34);
    wbctx.fillRect(0, 446, 1024, 46);

    // Repeating Recessed Celestial Sapphire Niches & Champagne-Gold Pilasters
    for (var nx = 64; nx < 1024; nx += 128) {
      wctx.fillStyle = 'rgba(22, 62, 118, 0.24)';
      wctx.fillRect(nx - 40, 88, 80, 320);
      wbctx.fillStyle = '#484848';
      wbctx.fillRect(nx - 40, 88, 80, 320);

      wctx.strokeStyle = '#e2be62';
      wctx.lineWidth = 7.0;
      wctx.strokeRect(nx - 36, 118, 72, 282);

      wctx.fillStyle = '#f0cf70';
      wctx.beginPath();
      wctx.arc(nx, 118, 40, Math.PI, 0);
      wctx.fill();

      // Glowing Lotus & Pearl Medallion inside each Niche
      wctx.fillStyle = '#e8c468';
      wctx.beginPath();
      wctx.arc(nx, 260, 20, 0, M.TAU);
      wctx.fill();
      wctx.fillStyle = '#ff85b8';
      wctx.beginPath();
      wctx.arc(nx, 260, 7.5, 0, M.TAU);
      wctx.fill();

      wbctx.strokeStyle = '#ffffff';
      wbctx.lineWidth = 7.0;
      wbctx.strokeRect(nx - 36, 118, 72, 282);
    }

    var palaceWallMap = new THREE.CanvasTexture(wCan);
    palaceWallMap.colorSpace = THREE.SRGBColorSpace;
    palaceWallMap.wrapS = THREE.RepeatWrapping;
    palaceWallMap.wrapT = THREE.RepeatWrapping;
    palaceWallMap.anisotropy = 4;
    palaceWallMap.__studioShared = true;

    var palaceWallBump = new THREE.CanvasTexture(wbCan);
    palaceWallBump.wrapS = THREE.RepeatWrapping;
    palaceWallBump.wrapT = THREE.RepeatWrapping;
    palaceWallBump.anisotropy = 4;
    palaceWallBump.__studioShared = true;

    // ------------------------------------------------------------------------
    // C. 512x512 Pierced Champagne-Gold & Sapphire `Makara-Torana Prabhavali` Halo
    // ------------------------------------------------------------------------
    var pCan = document.createElement('canvas');
    pCan.width = 512;
    pCan.height = 512;
    var pctx = pCan.getContext('2d');
    pctx.translate(256, 270);

    for (var fl = 0; fl < 24; fl++) {
      var aFl = Math.PI + (fl / 23) * Math.PI;
      pctx.save();
      pctx.translate(Math.cos(aFl) * 222, Math.sin(aFl) * 222);
      pctx.rotate(aFl + Math.PI * 0.5);
      pctx.fillStyle = '#fff0a8';
      pctx.beginPath();
      pctx.moveTo(-12, 0);
      pctx.quadraticCurveTo(0, -34, 12, 0);
      pctx.closePath();
      pctx.fill();
      pctx.restore();
    }

    pctx.strokeStyle = '#f5d272';
    pctx.lineWidth = 28;
    pctx.beginPath();
    pctx.arc(0, 0, 198, Math.PI * 0.92, Math.PI * 0.08, false);
    pctx.stroke();

    pctx.strokeStyle = '#163c72';
    pctx.lineWidth = 5;
    pctx.beginPath();
    pctx.arc(0, 0, 212, Math.PI * 0.92, Math.PI * 0.08, false);
    pctx.arc(0, 0, 184, Math.PI * 0.92, Math.PI * 0.08, false);
    pctx.stroke();

    pctx.strokeStyle = '#f2cc6a';
    pctx.lineWidth = 6;
    for (var sp = 0; sp < 16; sp++) {
      var aSp = Math.PI + (sp / 15) * Math.PI;
      pctx.beginPath();
      pctx.moveTo(Math.cos(aSp) * 68, Math.sin(aSp) * 68);
      pctx.lineTo(Math.cos(aSp) * 184, Math.sin(aSp) * 184);
      pctx.stroke();
    }

    for (var jw = 0; jw < 13; jw++) {
      var aJw = Math.PI * 1.05 + (jw / 12) * (Math.PI * 0.90);
      pctx.fillStyle = jw % 2 === 0 ? '#2472c8' : '#ff7ab2';
      pctx.beginPath();
      pctx.arc(Math.cos(aJw) * 198, Math.sin(aJw) * 198, 7.5, 0, M.TAU);
      pctx.fill();
    }

    var prabhavaliMap = new THREE.CanvasTexture(pCan);
    prabhavaliMap.colorSpace = THREE.SRGBColorSpace;
    prabhavaliMap.anisotropy = 4;
    prabhavaliMap.__studioShared = true;

    // ------------------------------------------------------------------------
    // D. 512x256 Royal Celestial Sapphire & Rose-Gold `Indra-Dhwaja` Banner Flag
    // ------------------------------------------------------------------------
    var flCan = document.createElement('canvas');
    flCan.width = 512;
    flCan.height = 256;
    var fctx = flCan.getContext('2d');

    fctx.beginPath();
    fctx.moveTo(0, 16);
    fctx.lineTo(496, 86);
    fctx.lineTo(395, 128);
    fctx.lineTo(496, 170);
    fctx.lineTo(0, 240);
    fctx.closePath();

    var flagG = fctx.createLinearGradient(0, 0, 512, 0);
    flagG.addColorStop(0.00, '#13356b');
    flagG.addColorStop(0.55, '#25609e');
    flagG.addColorStop(1.00, '#4498c9');
    fctx.fillStyle = flagG;
    fctx.fill();

    fctx.lineWidth = 14;
    fctx.strokeStyle = '#fae08e';
    fctx.stroke();

    // Golden Celestial Sun-Lotus Emblem on Banner
    fctx.fillStyle = '#fff0a8';
    fctx.beginPath();
    fctx.arc(145, 128, 36, 0, M.TAU);
    fctx.fill();

    var flagMap = new THREE.CanvasTexture(flCan);
    flagMap.colorSpace = THREE.SRGBColorSpace;
    flagMap.__studioShared = true;

    _palaceTexCache = {
      cofferedCeilingMap: cofferedCeilingMap,
      palaceWallMap: palaceWallMap,
      palaceWallBump: palaceWallBump,
      prabhavaliMap: prabhavaliMap,
      flagMap: flagMap
    };
    return _palaceTexCache;
  }

  // ==========================================================================
  // 2. SCULPTED 3D PALACE GEOMETRIES (24-FLUTED DOMES, AMALAKAS, URUSHRINGAS)
  // ==========================================================================
  function getPalaceSculptedGeometries(THREE) {
    if (_palaceGeoCache) return _palaceGeoCache;

    var domeGeo = new THREE.SphereGeometry(1.0, 48, 24, 0, M.TAU, 0, Math.PI * 0.62);
    var dPos = domeGeo.attributes.position;
    for (var i = 0; i < dPos.count; i++) {
      var x = dPos.getX(i);
      var y = dPos.getY(i);
      var z = dPos.getZ(i);
      var ang = Math.atan2(z, x);
      var horizR = Math.hypot(x, z);
      var flute = Math.abs(Math.sin(ang * 12)) * 0.045 * horizR;
      var onionSwell = 1.0 + Math.sin(Math.max(0, 1.0 - y) * Math.PI) * 0.08;
      var scaleR = onionSwell + flute;
      var apexPinch = y > 0.75 ? 1.0 - (y - 0.75) * 0.45 : 1.0;
      dPos.setXYZ(i, x * scaleR * apexPinch, y * 1.08, z * scaleR * apexPinch);
    }
    domeGeo.computeVertexNormals();

    var amalakaGeo = new THREE.TorusGeometry(0.48, 0.18, 14, 48);
    amalakaGeo.rotateX(Math.PI * 0.5);
    var aPos = amalakaGeo.attributes.position;
    for (var j = 0; j < aPos.count; j++) {
      var ax = aPos.getX(j);
      var ay = aPos.getY(j);
      var az = aPos.getZ(j);
      var aAng = Math.atan2(az, ax);
      var cog = Math.cos(aAng * 24) * 0.055;
      var aRad = Math.hypot(ax, az);
      var aScale = (aRad + cog) / Math.max(0.01, aRad);
      aPos.setXYZ(j, ax * aScale, ay * 0.72, az * aScale);
    }
    amalakaGeo.computeVertexNormals();

    var uruPts = [];
    for (var u = 0; u <= 18; u++) {
      var f = u / 18;
      var uy = f * 2.68;
      var ur = (1.0 - Math.pow(f, 1.35)) * 0.66 + 0.08;
      var ledge = (u % 2 === 0) ? 0.030 * (1.0 - f) : -0.018 * (1.0 - f);
      uruPts.push(new THREE.Vector2(Math.max(0.03, ur + ledge), uy));
    }
    uruPts.push(new THREE.Vector2(0.0, 2.74));
    var urushringaGeo = new THREE.LatheGeometry(uruPts, 12);
    urushringaGeo.computeVertexNormals();

    var gavakshaGeo = new THREE.TorusGeometry(0.38, 0.085, 10, 20, Math.PI * 1.25);

    _palaceGeoCache = {
      ribbedDomeGeo: domeGeo,
      amalakaGeo: amalakaGeo,
      urushringaGeo: urushringaGeo,
      gavakshaGeo: gavakshaGeo,
      rafterDentilGeo: new THREE.BoxGeometry(0.09, 0.12, 0.36)
    };
    return _palaceGeoCache;
  }

  // ==========================================================================
  // 3. SCULPTED 3D HERALDIC LIONS & ROYAL SIMHASANA OF DEVRAJ INDRA
  // ==========================================================================
  function buildHeraldicGoldenLion(THREE, mats, sideSign) {
    var lion = new THREE.Group();

    var haunch = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 12), mats.royalGoldMat);
    haunch.scale.set(0.92, 1.15, 1.25);
    haunch.position.set(0, 0.22, -0.18);
    lion.add(haunch);

    var chest = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.17, 0.48, 14), mats.royalGoldMat);
    chest.rotation.x = 0.28;
    chest.position.set(0, 0.42, 0.04);
    lion.add(chest);

    for (var m = 0; m < 3; m++) {
      var maneRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.20 - m * 0.02, 0.062, 10, 16),
        mats.glowingGoldMat
      );
      maneRing.rotation.x = 0.45;
      maneRing.position.set(0, 0.62 + m * 0.07, 0.12 + m * 0.04);
      lion.add(maneRing);
    }

    var skull = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 12), mats.royalGoldMat);
    skull.position.set(0, 0.76, 0.22);
    lion.add(skull);

    var snout = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.11, 0.16), mats.glowingGoldMat);
    snout.position.set(0, 0.74, 0.34);
    lion.add(snout);

    var lowerJaw = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.05, 0.14), mats.royalGoldMat);
    lowerJaw.rotation.x = 0.32;
    lowerJaw.position.set(0, 0.66, 0.32);
    lion.add(lowerJaw);

    [-0.07, 0.07].forEach(function (ex) {
      var eye = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), mats.glowingGoldMat);
      eye.position.set(ex, 0.80, 0.35);
      lion.add(eye);

      var ear = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.10, 8), mats.royalGoldMat);
      ear.position.set(ex * 1.7, 0.92, 0.18);
      lion.add(ear);
    });

    [-0.10, 0.10].forEach(function (lx) {
      var leg = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.045, 0.46, 10), mats.royalGoldMat);
      leg.position.set(lx, 0.24, 0.24);
      lion.add(leg);

      var paw = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), mats.glowingGoldMat);
      paw.scale.set(1.0, 0.65, 1.35);
      paw.position.set(lx, 0.04, 0.28);
      lion.add(paw);
    });

    var tailCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.18, -0.36),
      new THREE.Vector3(sideSign * 0.08, 0.45, -0.46),
      new THREE.Vector3(0, 0.72, -0.34)
    ]);
    lion.add(new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 12, 0.032, 8, false), mats.royalGoldMat));
    return lion;
  }

  function buildRoyalIndraSimhasana(THREE, atelier, palaceTex) {
    var mats = atelier.materials;
    var g = STUDIO._SwarglokArchKit.getArchGeometries(THREE);
    var throne = new THREE.Group();
    throne.name = 'INDRA_CELESTIAL_SIMHASANA';

    // 3-Tier Octagonal Moon-Marble, Sapphire & Champagne-Gold Pedestal (`Padma-Pitha`)
    var step1 = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.92, 0.22, 8), mats.whiteMarbleMat);
    step1.rotation.y = Math.PI / 8;
    step1.position.y = 0.11;
    throne.add(step1);

    var step2 = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.56, 0.22, 8), mats.celestialSapphireMat);
    step2.rotation.y = Math.PI / 8;
    step2.position.y = 0.33;
    throne.add(step2);

    var step3 = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.24, 0.20, 16), mats.royalGoldMat);
    step3.position.y = 0.54;
    throne.add(step3);

    for (var lp = 0; lp < 16; lp++) {
      var aLp = (lp / 16) * M.TAU;
      var pet = new THREE.Mesh(g.petalGeo, mats.glowingGoldMat);
      pet.scale.set(2.1, 1.4, 2.1);
      pet.position.set(Math.sin(aLp) * 0.95, 0.45, Math.cos(aLp) * 0.95);
      pet.rotation.y = aLp;
      pet.rotation.x = 0.38;
      throne.add(pet);
    }

    var seatFrame = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.46, 1.05), mats.royalGoldMat);
    seatFrame.position.set(0, 0.86, -0.08);
    throne.add(seatFrame);

    var velvetSeat = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.16, 0.94), mats.velvetCushionMat);
    velvetSeat.position.set(0, 1.14, -0.08);
    throne.add(velvetSeat);

    var bolsterGeo = new THREE.CylinderGeometry(0.13, 0.13, 0.72, 14);
    [-0.46, 0.46].forEach(function (bx) {
      var bol = new THREE.Mesh(bolsterGeo, mats.velvetCushionMat);
      bol.rotation.x = Math.PI * 0.5;
      bol.position.set(bx, 1.28, -0.06);
      throne.add(bol);
    });

    var footstool = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.44, 0.20, 8), mats.glowingGoldMat);
    footstool.position.set(0, 0.54, 0.68);
    throne.add(footstool);

    [-1, 1].forEach(function (sideS) {
      var lion = buildHeraldicGoldenLion(THREE, mats, sideS);
      lion.position.set(sideS * 0.74, 0.64, 0.04);
      throne.add(lion);
    });

    var backFrame = new THREE.Mesh(new THREE.BoxGeometry(1.38, 1.45, 0.18), mats.royalGoldMat);
    backFrame.position.set(0, 1.82, -0.52);
    throne.add(backFrame);

    var backVelvet = new THREE.Mesh(new THREE.BoxGeometry(1.12, 1.22, 0.22), mats.velvetCushionMat);
    backVelvet.position.set(0, 1.80, -0.50);
    throne.add(backVelvet);

    var prabhavaliMat = new THREE.MeshStandardMaterial({
      map: palaceTex.prabhavaliMap,
      emissiveMap: palaceTex.prabhavaliMap,
      emissive: new THREE.Color(0xffe088),
      emissiveIntensity: 0.45,
      alphaTest: 0.35,
      transparent: true,
      roughness: 0.20,
      metalness: 0.85,
      side: THREE.DoubleSide
    });
    var prabhavaliHalo = new THREE.Mesh(new THREE.PlaneGeometry(2.38, 2.38), prabhavaliMat);
    prabhavaliHalo.position.set(0, 2.25, -0.58);
    throne.add(prabhavaliHalo);

    // 3-Tiered Golden Royal Parasol (`Chatra`)
    var chatraPole = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 1.85, 10), mats.glowingGoldMat);
    chatraPole.position.set(0, 2.85, -0.54);
    throne.add(chatraPole);

    [{ r: 0.78, y: 3.35 }, { r: 0.56, y: 3.60 }, { r: 0.36, y: 3.82 }].forEach(function (cs) {
      var cUm = new THREE.Mesh(new THREE.ConeGeometry(cs.r, 0.22, 20, 1, true), mats.glowingGoldMat);
      cUm.position.set(0, cs.y, -0.54);
      throne.add(cUm);
    });

    return throne;
  }

  // ==========================================================================
  // 4. AUTHENTIC 4-TUSKED CELESTIAL WHITE-MARBLE AIRAVATA ELEPHANT GUARDIANS
  // ==========================================================================
  function buildRoyalAiravataElephantGuardian(THREE, atelier) {
    var mats = atelier.materials;
    var g = STUDIO._SwarglokArchKit.getArchGeometries(THREE);
    var gaja = new THREE.Group();

    // Sapphire & Moon-Marble Carved Pedestal
    var pedBase = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.34, 2.08), mats.celestialSapphireMat);
    pedBase.position.y = 0.17;
    pedBase.receiveShadow = true;
    gaja.add(pedBase);

    var pedTop = new THREE.Mesh(new THREE.BoxGeometry(1.30, 0.42, 1.90), mats.whiteMarbleMat);
    pedTop.position.y = 0.55;
    pedTop.castShadow = true;
    pedTop.receiveShadow = true;
    gaja.add(pedTop);

    var elephant = new THREE.Group();
    elephant.position.y = 0.76;

    [[-0.32, -0.48], [0.32, -0.48], [-0.32, 0.45], [0.32, 0.45]].forEach(function (lc) {
      var leg = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.21, 0.78, 14), mats.whiteMarbleMat);
      leg.position.set(lc[0], 0.39, lc[1]);
      leg.castShadow = true;
      elephant.add(leg);

      var ankle = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.035, 8, 16), mats.glowingGoldMat);
      ankle.rotation.x = Math.PI * 0.5;
      ankle.position.set(lc[0], 0.10, lc[1]);
      elephant.add(ankle);
    });

    var torso = new THREE.Mesh(new THREE.SphereGeometry(0.62, 18, 14), mats.whiteMarbleMat);
    torso.scale.set(0.95, 0.92, 1.38);
    torso.position.set(0, 0.96, -0.02);
    torso.castShadow = true;
    elephant.add(torso);

    // Royal Sapphire & Champagne-Gold Caparison Saddle (`Jhool`)
    var saddle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.61, 0.63, 0.86, 16, 1, false, -Math.PI * 0.65, Math.PI * 1.3),
      mats.celestialSapphireMat
    );
    saddle.rotation.z = Math.PI * 0.5;
    saddle.rotation.y = Math.PI * 0.5;
    saddle.position.set(0, 1.02, -0.02);
    elephant.add(saddle);

    var head = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 14), mats.whiteMarbleMat);
    head.position.set(0, 1.24, 0.74);
    head.castShadow = true;
    elephant.add(head);

    var headCrown = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.46, 12), mats.glowingGoldMat);
    headCrown.position.set(0, 1.72, 0.74);
    elephant.add(headCrown);

    [-0.42, 0.42].forEach(function (ex) {
      var ear = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), mats.whiteMarbleMat);
      ear.scale.set(0.22, 0.95, 0.78);
      ear.rotation.y = ex < 0 ? -0.35 : 0.35;
      ear.position.set(ex, 1.22, 0.58);
      elephant.add(ear);
    });

    // Authentic 4 Sacred Ivory-Gold Tusks of Celestial Airavata!
    [-0.22, -0.11, 0.11, 0.22].forEach(function (tx, idx) {
      var spread = idx === 0 || idx === 3 ? 1.25 : 0.90;
      var tuskCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(tx, 1.04, 0.94),
        new THREE.Vector3(tx * spread, 0.92, 1.26),
        new THREE.Vector3(tx * spread * 0.92, 1.12, 1.46)
      ]);
      elephant.add(new THREE.Mesh(new THREE.TubeGeometry(tuskCurve, 10, 0.036, 8, false), mats.glowingGoldMat));
    });

    // Raised S-Curved Trunk Holding a Glowing Rose-Gold Lotus in Salute!
    var trunkCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 1.18, 1.05),
      new THREE.Vector3(0, 1.02, 1.38),
      new THREE.Vector3(0, 1.56, 1.52),
      new THREE.Vector3(0, 1.90, 1.26)
    ]);
    elephant.add(new THREE.Mesh(new THREE.TubeGeometry(trunkCurve, 16, 0.11, 10, false), mats.whiteMarbleMat));

    for (var lp = 0; lp < 6; lp++) {
      var pet = new THREE.Mesh(g.petalGeo, mats.ivoryLotusPetalMat);
      pet.scale.setScalar(1.2);
      pet.position.set(0, 1.92, 1.26);
      pet.rotation.y = (lp / 6) * M.TAU;
      pet.rotation.x = 0.28;
      elephant.add(pet);
    }

    gaja.add(elephant);
    return gaja;
  }

  // ==========================================================================
  // 5. CLUSTERED SAPTARATHA NAGARA SHIKHARA & FLUTED CHHATRI DOMES
  // ==========================================================================
  function buildClusteredNagaraShikharaComplex(THREE, atelier, palaceTex, palaceGeos, flagList, seed) {
    var mats = atelier.materials;
    var g = STUDIO._SwarglokArchKit.getArchGeometries(THREE);
    var tower = new THREE.Group();

    var baseBox = new THREE.Mesh(new THREE.BoxGeometry(3.45, 0.50, 3.45), mats.celestialSapphireMat);
    baseBox.position.y = 0.25;
    tower.add(baseBox);

    var mainSpire = new THREE.Mesh(g.nagaraShikharaGeo, mats.shikharaCarvedMat);
    mainSpire.position.y = 0.42;
    mainSpire.castShadow = true;
    tower.add(mainSpire);

    var cardinalOffsets = [
      [0, 1.26, 0], [0, -1.26, Math.PI], [1.26, 0, Math.PI * 0.5], [-1.26, 0, -Math.PI * 0.5]
    ];
    for (var c = 0; c < cardinalOffsets.length; c++) {
      var co = cardinalOffsets[c];
      var uru = new THREE.Mesh(palaceGeos.urushringaGeo, mats.shikharaCarvedMat);
      uru.position.set(co[0], 0.42, co[1]);
      tower.add(uru);

      var mAm = new THREE.Mesh(palaceGeos.amalakaGeo, mats.royalGoldMat);
      mAm.scale.setScalar(0.38);
      mAm.position.set(co[0], 3.16, co[1]);
      tower.add(mAm);

      var mKal = new THREE.Mesh(g.kalashaGeo, mats.glowingGoldMat);
      mKal.scale.setScalar(0.42);
      mKal.position.set(co[0], 3.26, co[1]);
      tower.add(mKal);

      var gav = new THREE.Mesh(palaceGeos.gavakshaGeo, mats.glowingGoldMat);
      gav.position.set(co[0] * 1.15, 1.68, co[1] * 1.15);
      gav.rotation.y = co[2];
      tower.add(gav);
    }

    [[-1.00, -1.00], [1.00, -1.00], [-1.00, 1.00], [1.00, 1.00]].forEach(function (doff) {
      var karna = new THREE.Mesh(palaceGeos.urushringaGeo, mats.shikharaCarvedMat);
      karna.scale.set(0.75, 0.72, 0.75);
      karna.position.set(doff[0], 0.42, doff[1]);
      tower.add(karna);

      var kKal = new THREE.Mesh(g.kalashaGeo, mats.glowingGoldMat);
      kKal.scale.setScalar(0.34);
      kKal.position.set(doff[0], 2.40, doff[1]);
      tower.add(kKal);
    });

    var mainAmalaka = new THREE.Mesh(palaceGeos.amalakaGeo, mats.royalGoldMat);
    mainAmalaka.scale.setScalar(1.25);
    mainAmalaka.position.y = 5.10;
    tower.add(mainAmalaka);

    var mainKalasha = new THREE.Mesh(g.kalashaGeo, mats.glowingGoldMat);
    mainKalasha.scale.setScalar(1.20);
    mainKalasha.position.y = 5.28;
    tower.add(mainKalasha);

    // Animated Royal Sapphire-Gold `Indra-Dhwaja` Pennant Flag
    var flagPole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.032, 1.40, 8), mats.glowingGoldMat);
    flagPole.position.set(0, 6.72, 0);
    tower.add(flagPole);

    var flagGeo = new THREE.PlaneGeometry(1.55, 0.72, 12, 4);
    var flagMat = new THREE.MeshBasicMaterial({
      map: palaceTex.flagMap,
      transparent: true,
      alphaTest: 0.25,
      side: THREE.DoubleSide
    });
    var flagMesh = new THREE.Mesh(flagGeo, flagMat);
    flagMesh.position.set(0.77, 7.00, 0);
    tower.add(flagMesh);

    if (flagList) {
      flagList.push({
        geo: flagGeo,
        basePos: flagGeo.attributes.position.array.slice(),
        seed: seed || 101
      });
    }

    return tower;
  }

  function buildFlutedChhatriDomeUnit(THREE, atelier, palaceGeos, radius, withPillars) {
    var mats = atelier.materials;
    var g = STUDIO._SwarglokArchKit.getArchGeometries(THREE);
    var unit = new THREE.Group();

    var yTop = 0;
    if (withPillars) {
      var pOff = radius * 0.68;
      [[-pOff, -pOff], [pOff, -pOff], [-pOff, pOff], [pOff, pOff]].forEach(function (c) {
        var col = STUDIO._SwarglokArchKit.buildWhiteMarbleGoldPillar(THREE, atelier, 0.34, 0.38, false);
        col.position.set(c[0], 0, c[1]);
        unit.add(col);
      });
      yTop = 1.92;

      var eave = new THREE.Mesh(
        new THREE.CylinderGeometry(radius * 1.18, radius * 1.28, 0.18, 16),
        mats.royalGoldMat
      );
      eave.position.y = yTop;
      unit.add(eave);
    }

    var drum = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.96, radius * 1.04, 0.26, 24),
      mats.celestialSapphireMat
    );
    drum.position.y = yTop + 0.13;
    unit.add(drum);

    var dome = new THREE.Mesh(palaceGeos.ribbedDomeGeo, mats.royalGoldMat);
    dome.scale.setScalar(radius);
    dome.position.y = yTop + 0.24;
    dome.castShadow = true;
    unit.add(dome);

    var amalaka = new THREE.Mesh(palaceGeos.amalakaGeo, mats.royalGoldMat);
    amalaka.scale.setScalar(radius * 0.45);
    amalaka.position.y = yTop + 0.24 + radius * 1.04;
    unit.add(amalaka);

    var kalasha = new THREE.Mesh(g.kalashaGeo, mats.glowingGoldMat);
    kalasha.scale.setScalar(radius * 0.68);
    kalasha.position.y = yTop + 0.28 + radius * 1.08;
    unit.add(kalasha);

    return unit;
  }

  // ==========================================================================
  // 6. MASTER CELESTIAL AMARAVATI PALACE ASSEMBLER (WITH "THE UNTOLD VERSE"!)
  // ==========================================================================
  function buildGrandIndraPalaceComplex(THREE, atelier, flameList, lampList, flagList) {
    var ArchKit = STUDIO._SwarglokArchKit;
    var mats = atelier.materials;
    var g = ArchKit.getArchGeometries(THREE);
    var palaceTex = getPalaceCustomTextures(THREE);
    var palaceGeos = getPalaceSculptedGeometries(THREE);

    var palace = new THREE.Group();
    palace.name = 'CELESTIAL_AMARAVATI_PALACE_V5';

    // ------------------------------------------------------------------------
    // A. Grand Moon-Marble & Sapphire-Gold Palace Foundation Podium (`Jagati`)
    // ------------------------------------------------------------------------
    var jagatiLower = new THREE.Mesh(new THREE.BoxGeometry(19.6, 0.44, 7.8), mats.whiteMarbleMat);
    jagatiLower.position.set(0, 0.22, -0.35);
    jagatiLower.receiveShadow = true;
    palace.add(jagatiLower);

    var jagatiSapphireBand = new THREE.Mesh(new THREE.BoxGeometry(19.76, 0.22, 7.96), mats.celestialSapphireMat);
    jagatiSapphireBand.position.set(0, 0.36, -0.35);
    palace.add(jagatiSapphireBand);

    var jagatiUpper = new THREE.Mesh(new THREE.BoxGeometry(18.2, 0.38, 6.8), mats.whiteMarbleMat);
    jagatiUpper.position.set(0, 0.63, -0.45);
    jagatiUpper.receiveShadow = true;
    palace.add(jagatiUpper);

    var jagatiGoldBand = new THREE.Mesh(new THREE.BoxGeometry(18.36, 0.16, 6.96), mats.royalGoldMat);
    jagatiGoldBand.position.set(0, 0.74, -0.45);
    palace.add(jagatiGoldBand);

    [-1, 1].forEach(function (sideS) {
      palace.add(ArchKit.buildLinearMarbleBalustrade(
        THREE, atelier,
        new THREE.Vector3(sideS * 2.65, 0.82, 2.75),
        new THREE.Vector3(sideS * 8.85, 0.82, 2.75),
        9
      ));

      var entranceUrn = ArchKit.buildGoldenLotusFireUrn(
        THREE, atelier, 0.94, flameList, 700 + sideS * 29, true
      );
      entranceUrn.position.set(sideS * 2.40, 0.82, 2.78);
      palace.add(entranceUrn);

      var cornerUrn = ArchKit.buildGoldenLotusFireUrn(
        THREE, atelier, 0.94, flameList, 750 + sideS * 37, false
      );
      cornerUrn.position.set(sideS * 8.92, 0.82, 2.78);
      palace.add(cornerUrn);

      // Authentic 4-Tusked Celestial White-Marble Airavata Elephant Guardians!
      var airavata = buildRoyalAiravataElephantGuardian(THREE, atelier);
      airavata.scale.setScalar(0.92);
      airavata.position.set(sideS * 3.55, 0.82, 1.95);
      airavata.rotation.y = sideS * -0.22;
      palace.add(airavata);
    });

    // ------------------------------------------------------------------------
    // B. Central Throne Mandapam + Royal Lion Simhasana + Sapphire-Gold Ceiling
    // ------------------------------------------------------------------------
    var throneMandapam = new THREE.Group();
    throneMandapam.position.set(0, 0.82, 0.65);

    var simhasana = buildRoyalIndraSimhasana(THREE, atelier, palaceTex);
    simhasana.scale.setScalar(0.90);
    simhasana.position.set(0, 0.0, -0.10);
    throneMandapam.add(simhasana);

    [[-1.62, -1.24], [1.62, -1.24], [-1.62, 1.24], [1.62, 1.24]].forEach(function (mc) {
      var mCol = ArchKit.buildWhiteMarbleGoldPillar(THREE, atelier, 0.56, 0.66, true);
      mCol.position.set(mc[0], 0.0, mc[1]);
      throneMandapam.add(mCol);
    });

    var cofferMat = new THREE.MeshStandardMaterial({
      map: palaceTex.cofferedCeilingMap,
      emissiveMap: palaceTex.cofferedCeilingMap,
      emissive: new THREE.Color(0x88d8ff),
      emissiveIntensity: 0.36,
      roughness: 0.26,
      metalness: 0.72
    });
    var cofferDisk = new THREE.Mesh(new THREE.CircleGeometry(1.65, 24), cofferMat);
    cofferDisk.rotation.x = Math.PI * 0.5;
    cofferDisk.position.y = 3.42;
    throneMandapam.add(cofferDisk);

    var canopyRoof = new THREE.Mesh(new THREE.BoxGeometry(3.75, 0.30, 2.95), mats.royalGoldMat);
    canopyRoof.position.y = 3.56;
    throneMandapam.add(canopyRoof);

    var throneDome = buildFlutedChhatriDomeUnit(THREE, atelier, palaceGeos, 1.56, false);
    throneDome.position.y = 3.68;
    throneMandapam.add(throneDome);

    // Cool-Warm Radiant Sanctum Light inside Throne Canopy
    var sanctumLight = new THREE.PointLight(0xffe096, 1.65, 12.0, 1.6);
    sanctumLight.position.set(0, 2.75, 0.45);
    throneMandapam.add(sanctumLight);

    palace.add(throneMandapam);

    // ------------------------------------------------------------------------
    // C. CHISELED ROYAL ARCHITRAVE BRAND ENGRAVING ("✦ THE UNTOLD VERSE ✦")!
    //    Mounted majestically across the Grand Palace Pediment right beneath the
    //    Giant 9-Cusp Celestial Arch so it reads crisp & royal in Wide & Medium Shots!
    // ------------------------------------------------------------------------
    var brandArchitrave = ArchKit.buildEngravedBrandArchitrave(THREE, atelier, 8.6, 1.75);
    brandArchitrave.position.set(0, 6.72, 0.88);
    brandArchitrave.rotation.x = 0.05; // Subtle downward tilt toward stage camera for razor legibility!
    palace.add(brandArchitrave);

    // ------------------------------------------------------------------------
    // D. Monumental Central Beveled 9-Cusp Celestial Triumphal Arch
    // ------------------------------------------------------------------------
    var cArchSpan = 3.65;
    var cArchBaseY = 6.95;
    var cArchH = 3.85;
    var cVaultPts = [];
    var cFoilPts = [];
    var cOuterPts = [];

    for (var ca = 0; ca <= 48; ca++) {
      var thC = (ca / 48) * Math.PI;
      var cx = -Math.cos(thC) * cArchSpan;
      var cy = cArchBaseY + Math.sin(thC) * cArchH;
      var cusp9 = Math.abs(Math.sin(thC * 9)) * 0.24 * Math.sin(thC);

      cVaultPts.push(new THREE.Vector3(cx, cy, -0.45));
      cFoilPts.push(new THREE.Vector3(cx * 0.90, cArchBaseY + Math.sin(thC) * (cArchH - 0.36) + cusp9, -0.32));
      cOuterPts.push(new THREE.Vector3(cx * 1.07, cArchBaseY + Math.sin(thC) * (cArchH + 0.32), -0.35));
    }

    palace.add(new THREE.Mesh(
      ArchKit.createBeveledProfileSweepGeo(
        THREE, new THREE.CatmullRomCurve3(cVaultPts), ArchKit.MOLDING_PROFILES.monumentalArchVault, 48
      ),
      mats.whiteMarbleMat
    ));
    palace.add(new THREE.Mesh(
      ArchKit.createBeveledProfileSweepGeo(
        THREE, new THREE.CatmullRomCurve3(cFoilPts), ArchKit.MOLDING_PROFILES.goldArchMolding, 48
      ),
      mats.goldFiligreeMat
    ));
    palace.add(new THREE.Mesh(
      ArchKit.createBeveledProfileSweepGeo(
        THREE, new THREE.CatmullRomCurve3(cOuterPts), ArchKit.MOLDING_PROFILES.goldArchMolding, 48
      ),
      mats.goldFiligreeMat
    ));

    // Grand Sapphire & Champagne-Gold Apex Keystone Crown
    var apexCrown = new THREE.Group();
    apexCrown.position.set(0, cArchBaseY + cArchH + 0.56, -0.35);
    var apexShield = new THREE.Mesh(new THREE.CylinderGeometry(0.98, 0.74, 0.48, 8), mats.celestialSapphireMat);
    apexShield.rotation.x = Math.PI * 0.5;
    apexCrown.add(apexShield);

    var apexAmalaka = new THREE.Mesh(palaceGeos.amalakaGeo, mats.royalGoldMat);
    apexAmalaka.position.y = 0.48;
    apexCrown.add(apexAmalaka);

    var apexSpire = new THREE.Mesh(g.kalashaGeo, mats.glowingGoldMat);
    apexSpire.scale.setScalar(1.32);
    apexSpire.position.y = 0.66;
    apexCrown.add(apexSpire);
    palace.add(apexCrown);

    [-1.65, 1.65].forEach(function (lx, idx) {
      var cLamp = ArchKit.buildHangingChainLamp(THREE, atelier, 1.75, lampList, 3.1 + idx * 1.4);
      cLamp.position.set(lx, cArchBaseY + cArchH * 0.68, -0.32);
      palace.add(cLamp);
    });

    // ------------------------------------------------------------------------
    // E. Symmetrical Two-Story Moon-Marble Galleries & 6 Astral Jharokha Windows
    // ------------------------------------------------------------------------
    var wallMat = new THREE.MeshStandardMaterial({
      map: palaceTex.palaceWallMap,
      bumpMap: palaceTex.palaceWallBump,
      bumpScale: 0.036,
      roughness: 0.34,
      metalness: 0.16
    });

    var mainPalaceWall = new THREE.Mesh(new THREE.BoxGeometry(17.6, 4.75, 2.2), wallMat);
    mainPalaceWall.position.set(0, 3.18, -2.05);
    mainPalaceWall.receiveShadow = true;
    palace.add(mainPalaceWall);

    var galleryColXs = [-8.25, -6.65, -5.05, -3.45, -2.35, 2.35, 3.45, 5.05, 6.65, 8.25];
    for (var gc = 0; gc < galleryColXs.length; gc++) {
      var gx = galleryColXs[gc];
      var isInner = Math.abs(gx) < 3.6;
      var gCol = ArchKit.buildWhiteMarbleGoldPillar(
        THREE, atelier,
        isInner ? 0.94 : 0.84,
        isInner ? 0.96 : 0.92,
        true
      );
      gCol.position.set(gx, 0.82, isInner ? -0.35 : -0.68);
      palace.add(gCol);
    }

    var jharokhaXs = [-7.45, -5.85, -4.25, 4.25, 5.85, 7.45];
    for (var jw = 0; jw < jharokhaXs.length; jw++) {
      var jWin = ArchKit.buildRecessedJharokhaWindow(THREE, atelier, 0.98);
      jWin.position.set(jharokhaXs[jw], 3.18, -0.92);
      palace.add(jWin);

      var gLamp = ArchKit.buildHangingChainLamp(THREE, atelier, 1.18, lampList, jw * 0.95);
      gLamp.position.set(jharokhaXs[jw], 5.38, -0.65);
      palace.add(gLamp);
    }

    // Upper Palace Entablature Cornice (`Prastara`), Sapphire Frieze & 52 Golden Rafter Dentils
    var roofSlab = new THREE.Mesh(new THREE.BoxGeometry(18.6, 0.46, 3.9), mats.whiteMarbleMat);
    roofSlab.position.set(0, 5.65, -1.25);
    palace.add(roofSlab);

    var roofSapphireFrieze = new THREE.Mesh(new THREE.BoxGeometry(18.76, 0.24, 4.04), mats.celestialSapphireMat);
    roofSapphireFrieze.position.set(0, 5.65, -1.25);
    palace.add(roofSapphireFrieze);

    for (var rf = 0; rf < 52; rf++) {
      var rx = M.lerp(-8.8, 8.8, rf / 51);
      var dentil = new THREE.Mesh(palaceGeos.rafterDentilGeo, mats.royalGoldMat);
      dentil.position.set(rx, 5.36, 0.68);
      palace.add(dentil);
    }

    [-1, 1].forEach(function (sideS) {
      palace.add(ArchKit.buildLinearMarbleBalustrade(
        THREE, atelier,
        new THREE.Vector3(sideS * 4.55, 5.88, 0.50),
        new THREE.Vector3(sideS * 8.95, 5.88, 0.50),
        7
      ));
    });

    // ------------------------------------------------------------------------
    // F. 2 Clustered Saptaratha Nagara Shikharas + 6 Fluted Chhatri Domes!
    // ------------------------------------------------------------------------
    [-5.35, 5.35].forEach(function (sx, idx) {
      var shikharaComplex = buildClusteredNagaraShikharaComplex(
        THREE, atelier, palaceTex, palaceGeos, flagList, 800 + idx * 53
      );
      shikharaComplex.position.set(sx, 5.88, -1.45);
      palace.add(shikharaComplex);
    });

    var domeConfigs = [
      { x: -3.25, z: -1.05, r: 1.18, pillars: false },
      { x:  3.25, z: -1.05, r: 1.18, pillars: false },
      { x: -7.55, z: -1.15, r: 1.02, pillars: false },
      { x:  7.55, z: -1.15, r: 1.02, pillars: false },
      { x: -8.45, z:  0.10, r: 0.76, pillars: true },
      { x:  8.45, z:  0.10, r: 0.76, pillars: true }
    ];
    for (var dc = 0; dc < domeConfigs.length; dc++) {
      var dCfg = domeConfigs[dc];
      var chhatri = buildFlutedChhatriDomeUnit(THREE, atelier, palaceGeos, dCfg.r, dCfg.pillars);
      chhatri.position.set(dCfg.x, 5.88, dCfg.z);
      palace.add(chhatri);
    }

    return palace;
  }

  function updatePalaceAnimations(timeSec, flagList) {
    if (!flagList || !flagList.length) return;
    var t = Math.max(0, timeSec || 0);
    for (var i = 0; i < flagList.length; i++) {
      var fl = flagList[i];
      var posArr = fl.geo.attributes.position.array;
      var baseArr = fl.basePos;
      for (var k = 0; k < posArr.length; k += 3) {
        var bx = baseArr[k];
        var by = baseArr[k + 1];
        var distFromPole = M.clamp((bx + 0.775) / 1.55, 0, 1);
        posArr[k + 2] = Math.sin(t * 7.2 - distFromPole * 5.0 + fl.seed) * 0.18 * distFromPole;
        posArr[k + 1] = by + Math.cos(t * 5.6 - distFromPole * 3.8 + fl.seed) * 0.04 * distFromPole;
      }
      fl.geo.attributes.position.needsUpdate = true;
    }
  }

  var SwarglokPalaceAPI = {
    getPalaceCustomTextures: getPalaceCustomTextures,
    getPalaceSculptedGeometries: getPalaceSculptedGeometries,
    buildRoyalIndraSimhasana: buildRoyalIndraSimhasana,
    buildRoyalAiravataElephantGuardian: buildRoyalAiravataElephantGuardian,
    buildClusteredNagaraShikharaComplex: buildClusteredNagaraShikharaComplex,
    buildFlutedChhatriDomeUnit: buildFlutedChhatriDomeUnit,
    buildGrandIndraPalaceComplex: buildGrandIndraPalaceComplex,
    updatePalaceAnimations: updatePalaceAnimations
  };

  STUDIO._SwarglokPalace = SwarglokPalaceAPI;
  STUDIO.registerModule('world_01c_swarglok_palace', SwarglokPalaceAPI, { version: '5.0.0', phase: 3 });
})(window);