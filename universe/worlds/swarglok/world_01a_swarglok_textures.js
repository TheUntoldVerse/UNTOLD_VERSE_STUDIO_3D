/**
 * ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO (v6.4 Cinema Pro)
 * SWARGLOK REDESIGN — MODULE 1 OF 5: universe/worlds_3d/world_01a_swarglok_textures.js
 * (v5.0 — TRUE CELESTIAL DEVLOK PALETTE, 100% CHARACTER POP & BRAND ENGRAVING)
 * ----------------------------------------------------------------------------
 * Eliminates the Earthly Brown-White Fort Palette & Introduces Ethereal Heaven:
 *  1. 2K (2048x2048) Moon-Pearl Marble & Champagne-Gold/Sapphire Ashtadala
 *     Mandala Floor (Cool pearlescent tone makes warm-skinned heroes POP 100%!)
 *     with subtle curved rear-rim gold engraving ("THE UNTOLD VERSE").
 *  2. 2K (2048x512) Chiseled Royal Temple Architrave Branding Plaque
 *     ("✦  THE  UNTOLD  VERSE  ✦") — Albedo + Chisel Bump + Subtle Gold Gleam!
 *  3. 1K Pearlescent Moonstone Marble PBR + 1K Luminous Champagne-Gold Filigree
 *     PBR (ZERO dark brown crates! Refined gold + sapphire & pearl inlays!).
 *  4. 1K Celestial Shikhara Carving PBR + Astral Cyan-Gold Jharokha Jali PBR.
 *  5. 1K Soft-Feathered Celestial Parijata / Kalpavriksha Blossom Foliage
 *     (Rose-pink, pearl-ivory & golden blossoms — NO stiff square green cards!)
 *     + Smooth Silver-Gold Tree Bark + Veined Lotus Pad & Rose-Ivory Petals.
 *  6. 1K Cool Silver-Slate & Azure-Quartz Celestial Cliff Rock PBR.
 *  7. 2K (2048x1024) Deep Astral Sapphire-Cyan Heaven Sky Panorama with
 *     Akash-Ganga Aurora Ribbons, 900 Stars & Rose-Pearl Sunlit Heaven Clouds!
 *  8. 3 Custom GLSL Shaders: Deep Luminous Sapphire-Cyan Caustic Sarovar Water,
 *     Silver-Cyan Glowing Celestial Waterfalls, and Soft Starlight God-Rays!
 * ============================================================================
 */
(function (global) {
  'use strict';

  var STUDIO = global.UNTOLD_STUDIO;
  if (!STUDIO || !STUDIO.MathKit) {
    throw new Error('UNTOLD_STUDIO: core/engine_3d.js must be loaded before world_01a_swarglok_textures.js');
  }
  var M = STUDIO.MathKit;

  var _atelierCache = null;

  // ==========================================================================
  // 1. 2048x2048 MOON-PEARL MARBLE & CHAMPAGNE-GOLD / SAPPHIRE MANDALA FLOOR
  // ==========================================================================
  function createMoonMarbleMandalaFloorPBR(THREE) {
    var SIZE = 2048;
    var CX = 1024;
    var CY = 1024;

    var fCan = document.createElement('canvas');
    fCan.width = SIZE;
    fCan.height = SIZE;
    var ctx = fCan.getContext('2d');

    var bCan = document.createElement('canvas');
    bCan.width = SIZE;
    bCan.height = SIZE;
    var bctx = bCan.getContext('2d');

    var rCan = document.createElement('canvas');
    rCan.width = SIZE;
    rCan.height = SIZE;
    var rctx = rCan.getContext('2d');

    // Cool luminous moon-pearl marble base (gives warm golden/red actors crisp pop!)
    var baseG = ctx.createRadialGradient(CX, CY, 32, CX, CY, 1024);
    baseG.addColorStop(0.00, '#e8eff7');
    baseG.addColorStop(0.45, '#dce6f2');
    baseG.addColorStop(0.78, '#cbd9ea');
    baseG.addColorStop(0.93, '#b5c7df');
    baseG.addColorStop(1.00, '#96aecb');
    ctx.fillStyle = baseG;
    ctx.fillRect(0, 0, SIZE, SIZE);

    bctx.fillStyle = '#808080';
    bctx.fillRect(0, 0, SIZE, SIZE);

    // Polished marble roughness (~0.32)
    rctx.fillStyle = '#565656';
    rctx.fillRect(0, 0, SIZE, SIZE);

    // Soft iridescent moonstone clouding
    var rng = M.mulberry32(5052048);
    for (var mc = 0; mc < 90; mc++) {
      var mcx = rng() * SIZE;
      var mcy = rng() * SIZE;
      var mcr = 65 + rng() * 175;
      var mcg = ctx.createRadialGradient(mcx, mcy, 4, mcx, mcy, mcr);
      if (mc % 3 === 0) {
        mcg.addColorStop(0.0, 'rgba(255, 252, 255, 0.30)');
        mcg.addColorStop(1.0, 'rgba(220, 230, 242, 0.00)');
      } else if (mc % 3 === 1) {
        mcg.addColorStop(0.0, 'rgba(148, 178, 218, 0.20)');
        mcg.addColorStop(1.0, 'rgba(205, 220, 238, 0.00)');
      } else {
        mcg.addColorStop(0.0, 'rgba(222, 198, 228, 0.16)');
        mcg.addColorStop(1.0, 'rgba(215, 225, 240, 0.00)');
      }
      ctx.fillStyle = mcg;
      ctx.beginPath();
      ctx.arc(mcx, mcy, mcr, 0, M.TAU);
      ctx.fill();
    }

    // Fine silver-azure & pale champagne-gold celestial marble veins
    for (var v = 0; v < 210; v++) {
      var vx = rng() * SIZE;
      var vy = rng() * SIZE;
      var ang = rng() * M.TAU;
      var isChampagne = (v % 4 === 0);
      ctx.strokeStyle = isChampagne
        ? 'rgba(212, 184, 120, 0.22)'
        : (v % 2 === 0 ? 'rgba(112, 146, 190, 0.18)' : 'rgba(255, 255, 255, 0.28)');
      ctx.lineWidth = 0.8 + rng() * 3.4;
      ctx.beginPath();
      ctx.moveTo(vx, vy);
      for (var s = 0; s < 9; s++) {
        ang += (rng() - 0.5) * 0.65;
        vx += Math.cos(ang) * (30 + rng() * 56);
        vy += Math.sin(ang) * (30 + rng() * 56);
        ctx.lineTo(vx, vy);
      }
      ctx.stroke();
    }

    ctx.save();
    ctx.translate(CX, CY);
    bctx.save();
    bctx.translate(CX, CY);
    rctx.save();
    rctx.translate(CX, CY);

    // Radial Polished Moonstone Tile Masonry Joints
    var tileRadii = [195, 355, 535, 640, 770, 885, 965];
    for (var mr = 0; mr < tileRadii.length - 1; mr++) {
      var r0 = tileRadii[mr];
      var r1 = tileRadii[mr + 1];
      var divs = mr < 2 ? 24 : (mr < 4 ? 36 : 48);
      for (var sl = 0; sl < divs; sl++) {
        var aSl = (sl / divs) * M.TAU + (mr % 2) * (Math.PI / divs);
        var ca = Math.cos(aSl);
        var sa = Math.sin(aSl);

        ctx.strokeStyle = 'rgba(98, 128, 168, 0.28)';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(ca * r0, sa * r0);
        ctx.lineTo(ca * r1, sa * r1);
        ctx.stroke();

        bctx.strokeStyle = '#3c3c3c';
        bctx.lineWidth = 3.2;
        bctx.beginPath();
        bctx.moveTo(ca * r0, sa * r0);
        bctx.lineTo(ca * r1, sa * r1);
        bctx.stroke();
      }
    }

    // Helper: Refined Champagne-Gold Inlaid Ring (ZERO muddy dark brown!)
    function paintCelestialGoldRing(rad, width, withSapphires) {
      ctx.strokeStyle = 'rgba(130, 104, 58, 0.45)';
      ctx.lineWidth = width + 4;
      ctx.beginPath();
      ctx.arc(0, 0, rad, 0, M.TAU);
      ctx.stroke();

      ctx.strokeStyle = '#d8b45a';
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.arc(0, 0, rad, 0, M.TAU);
      ctx.stroke();

      ctx.strokeStyle = '#fff5cc';
      ctx.lineWidth = Math.max(2, width * 0.30);
      ctx.beginPath();
      ctx.arc(0, 0, rad, 0, M.TAU);
      ctx.stroke();

      bctx.strokeStyle = '#e2e2e2';
      bctx.lineWidth = width;
      bctx.beginPath();
      bctx.arc(0, 0, rad, 0, M.TAU);
      bctx.stroke();

      rctx.strokeStyle = '#202020';
      rctx.lineWidth = width + 2;
      rctx.beginPath();
      rctx.arc(0, 0, rad, 0, M.TAU);
      rctx.stroke();

      if (withSapphires) {
        var count = Math.round((M.TAU * rad) / 48);
        for (var i = 0; i < count; i++) {
          var a = (i / count) * M.TAU;
          ctx.fillStyle = (i % 2 === 0) ? '#2262a8' : '#fff8e2';
          ctx.beginPath();
          ctx.arc(Math.cos(a) * rad, Math.sin(a) * rad, width * 0.28, 0, M.TAU);
          ctx.fill();
        }
      }
    }

    // Deep Celestial Sapphire Inlay Band (`r = 885..955`) framing the outer rim!
    ctx.strokeStyle = 'rgba(22, 62, 114, 0.72)';
    ctx.lineWidth = 62;
    ctx.beginPath();
    ctx.arc(0, 0, 920, 0, M.TAU);
    ctx.stroke();

    paintCelestialGoldRing(954, 14, true);
    paintCelestialGoldRing(885, 12, false);
    paintCelestialGoldRing(640, 14, true);
    paintCelestialGoldRing(535, 18, false);
    paintCelestialGoldRing(355, 11, true);
    paintCelestialGoldRing(195, 10, false);
    paintCelestialGoldRing(82, 8, false);

    // Subtle Royal Floor Rim Engraving along Rear & Front Sapphire Band: "✦ THE UNTOLD VERSE ✦"
    function drawCurvedFloorText(text, radius, centerAngle, flipped) {
      ctx.save();
      ctx.font = 'bold 30px Georgia, "Times New Roman", serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      var step = 0.036;
      var startA = centerAngle - ((text.length - 1) * step) * 0.5;
      for (var ci = 0; ci < text.length; ci++) {
        var aC = flipped ? (centerAngle + ((text.length - 1) * step) * 0.5 - ci * step) : (startA + ci * step);
        ctx.save();
        ctx.rotate(aC);
        ctx.translate(0, -radius);
        if (flipped) ctx.rotate(Math.PI);
        ctx.fillStyle = '#fae094';
        ctx.fillText(text[ci], 0, 0);
        ctx.restore();
      }
      ctx.restore();
    }
    drawCurvedFloorText('✦   THE   UNTOLD   VERSE   ✦', 920, 0, false);
    drawCurvedFloorText('✦   THE   UNTOLD   VERSE   ✦', 920, Math.PI, true);

    // 32 Delicate Champagne-Gold & Pale-Cyan Lotus Garland Petals (`r = 640..770`)
    for (var p32 = 0; p32 < 32; p32++) {
      var a32 = (p32 / 32) * M.TAU;
      ctx.save();
      ctx.rotate(a32);
      var g32 = ctx.createLinearGradient(646, 0, 764, 0);
      g32.addColorStop(0.0, 'rgba(62, 138, 198, 0.26)');
      g32.addColorStop(0.6, 'rgba(232, 198, 112, 0.24)');
      g32.addColorStop(1.0, 'rgba(248, 222, 148, 0.45)');
      ctx.fillStyle = g32;
      ctx.strokeStyle = '#cfa648';
      ctx.lineWidth = 3.2;

      ctx.beginPath();
      ctx.moveTo(646, -24);
      ctx.quadraticCurveTo(708, -36, 764, 0);
      ctx.quadraticCurveTo(708, 36, 646, 24);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = p32 % 2 === 0 ? '#e36496' : '#3296c8';
      ctx.beginPath();
      ctx.arc(734, 0, 7.0, 0, M.TAU);
      ctx.fill();
      ctx.restore();
    }

    // 16 Sculpted Celestial Lotus Mandala Petals (`r = 358..530`)
    for (var p16 = 0; p16 < 16; p16++) {
      var a16 = (p16 / 16) * M.TAU;
      ctx.save();
      ctx.rotate(a16);
      var pg16 = ctx.createLinearGradient(360, 0, 526, 0);
      pg16.addColorStop(0.00, 'rgba(244, 214, 132, 0.44)');
      pg16.addColorStop(0.55, 'rgba(130, 184, 224, 0.22)');
      pg16.addColorStop(1.00, 'rgba(248, 222, 145, 0.56)');
      ctx.fillStyle = pg16;
      ctx.strokeStyle = '#cfa344';
      ctx.lineWidth = 5.0;

      ctx.beginPath();
      ctx.moveTo(360, -48);
      ctx.quadraticCurveTo(448, -58, 526, 0);
      ctx.quadraticCurveTo(448, 58, 360, 48);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = '#fff3c4';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(378, 0);
      ctx.quadraticCurveTo(444, -24, 496, 0);
      ctx.quadraticCurveTo(444, 24, 378, 0);
      ctx.stroke();
      ctx.restore();

      bctx.save();
      bctx.rotate(a16);
      bctx.strokeStyle = '#e0e0e0';
      bctx.lineWidth = 5.5;
      bctx.beginPath();
      bctx.moveTo(360, -48);
      bctx.quadraticCurveTo(448, -58, 526, 0);
      bctx.quadraticCurveTo(448, 58, 360, 48);
      bctx.stroke();
      bctx.restore();
    }

    // 12 Interlocking Celestial Petals (`r = 198..350`)
    for (var p12 = 0; p12 < 12; p12++) {
      var a12 = (p12 / 12) * M.TAU + Math.PI / 12;
      ctx.save();
      ctx.rotate(a12);
      var pg12 = ctx.createLinearGradient(200, 0, 348, 0);
      pg12.addColorStop(0.0, 'rgba(245, 214, 134, 0.52)');
      pg12.addColorStop(1.0, 'rgba(56, 126, 186, 0.28)');
      ctx.fillStyle = pg12;
      ctx.strokeStyle = '#c4983a';
      ctx.lineWidth = 4.2;

      ctx.beginPath();
      ctx.moveTo(200, -34);
      ctx.quadraticCurveTo(278, -42, 348, 0);
      ctx.quadraticCurveTo(278, 42, 200, 34);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // 8 Central Ashtadala Champagne-Gold Petals (`r = 84..192`)
    for (var p8 = 0; p8 < 8; p8++) {
      var a8 = (p8 / 8) * M.TAU;
      ctx.save();
      ctx.rotate(a8);
      var pg8 = ctx.createLinearGradient(86, 0, 190, 0);
      pg8.addColorStop(0.0, '#fff5cc');
      pg8.addColorStop(0.5, '#e8c264');
      pg8.addColorStop(1.0, '#b5892d');
      ctx.fillStyle = pg8;
      ctx.strokeStyle = '#85621c';
      ctx.lineWidth = 3.8;

      ctx.beginPath();
      ctx.moveTo(86, -24);
      ctx.quadraticCurveTo(142, -34, 190, 0);
      ctx.quadraticCurveTo(142, 34, 86, 24);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#246db5';
      ctx.beginPath();
      ctx.arc(146, 0, 5.5, 0, M.TAU);
      ctx.fill();
      ctx.restore();
    }

    // Center Luminous Golden-Sapphire Medallion
    var cGrad = ctx.createRadialGradient(0, 0, 4, 0, 0, 80);
    cGrad.addColorStop(0.00, '#fff9d8');
    cGrad.addColorStop(0.58, '#e8c46a');
    cGrad.addColorStop(1.00, '#9c782a');
    ctx.fillStyle = cGrad;
    ctx.beginPath();
    ctx.arc(0, 0, 80, 0, M.TAU);
    ctx.fill();

    ctx.restore();
    bctx.restore();
    rctx.restore();

    var floorMap = new THREE.CanvasTexture(fCan);
    floorMap.colorSpace = THREE.SRGBColorSpace;
    floorMap.anisotropy = 4;
    floorMap.__studioShared = true;

    var floorBump = new THREE.CanvasTexture(bCan);
    floorBump.anisotropy = 4;
    floorBump.__studioShared = true;

    var floorRough = new THREE.CanvasTexture(rCan);
    floorRough.anisotropy = 4;
    floorRough.__studioShared = true;

    return { floorMap: floorMap, floorBump: floorBump, floorRough: floorRough };
  }

  // ==========================================================================
  // 2. 2048x512 CHISELED ROYAL TEMPLE BRAND ENGRAVING ("THE UNTOLD VERSE")
  //    (Smart architectural marble & 24K gold inlay frieze for rear architrave!)
  // ==========================================================================
  function createEngravedBrandPlaquePBR(THREE) {
    var W = 2048;
    var H = 512;

    var aCan = document.createElement('canvas');
    aCan.width = W;
    aCan.height = H;
    var actx = aCan.getContext('2d');

    var bCan = document.createElement('canvas');
    bCan.width = W;
    bCan.height = H;
    var bctx = bCan.getContext('2d');

    var eCan = document.createElement('canvas');
    eCan.width = W;
    eCan.height = H;
    var ectx = eCan.getContext('2d');

    // Deep royal celestial sapphire-slate carved marble tablet base (high contrast!)
    var bgG = actx.createLinearGradient(0, 0, 0, H);
    bgG.addColorStop(0.00, '#12284d');
    bgG.addColorStop(0.50, '#1b3b6e');
    bgG.addColorStop(1.00, '#0e2040');
    actx.fillStyle = bgG;
    actx.fillRect(0, 0, W, H);

    bctx.fillStyle = '#606060';
    bctx.fillRect(0, 0, W, H);

    ectx.fillStyle = '#000000';
    ectx.fillRect(0, 0, W, H);

    // Subtle starlight marble veining inside tablet
    var rng = M.mulberry32(88412);
    for (var v = 0; v < 45; v++) {
      actx.strokeStyle = 'rgba(130, 185, 240, 0.10)';
      actx.lineWidth = 1.5 + rng() * 2.5;
      actx.beginPath();
      var vx = rng() * W;
      var vy = rng() * H;
      actx.moveTo(vx, vy);
      actx.lineTo(vx + (rng() - 0.5) * 240, vy + (rng() - 0.5) * 140);
      actx.stroke();
    }

    // Double Beveled Champagne-Gold Ornamental Border Frame
    actx.strokeStyle = '#f2d072';
    actx.lineWidth = 18;
    actx.strokeRect(24, 24, W - 48, H - 48);

    actx.strokeStyle = '#fff5cc';
    actx.lineWidth = 5;
    actx.strokeRect(48, 48, W - 96, H - 96);

    bctx.strokeStyle = '#ffffff';
    bctx.lineWidth = 22;
    bctx.strokeRect(24, 24, W - 48, H - 48);

    ectx.strokeStyle = '#755c24';
    ectx.lineWidth = 8;
    ectx.strokeRect(48, 48, W - 96, H - 96);

    // Left & Right Symmetrical Carved Golden Lotus Medallions flanking the Engraving
    [168, W - 168].forEach(function (mx) {
      actx.save();
      actx.translate(mx, H * 0.5);
      for (var lp = 0; lp < 12; lp++) {
        actx.save();
        actx.rotate((lp / 12) * M.TAU);
        actx.fillStyle = '#f2cc6a';
        actx.beginPath();
        actx.moveTo(22, -10);
        actx.quadraticCurveTo(56, -16, 78, 0);
        actx.quadraticCurveTo(56, 16, 22, 10);
        actx.closePath();
        actx.fill();
        actx.restore();
      }
      actx.fillStyle = '#fff7d4';
      actx.beginPath();
      actx.arc(0, 0, 22, 0, M.TAU);
      actx.fill();
      actx.restore();

      ectx.save();
      ectx.translate(mx, H * 0.5);
      ectx.fillStyle = '#a88432';
      ectx.beginPath();
      ectx.arc(0, 0, 44, 0, M.TAU);
      ectx.fill();
      ectx.restore();
    });

    // CHISELED 24K GOLD ROYAL ENGRAVING: "THE UNTOLD VERSE"
    var titleText = 'THE  UNTOLD  VERSE';
    var fontSpec = '700 124px Georgia, "Palatino Linotype", "Times New Roman", serif';

    // 1. Engraved Chisel Drop Shadow on Albedo
    actx.font = fontSpec;
    actx.textAlign = 'center';
    actx.textBaseline = 'middle';
    actx.fillStyle = 'rgba(4, 10, 24, 0.85)';
    actx.fillText(titleText, W * 0.5 + 4, H * 0.5 + 8);

    // 2. Luminous 24K Champagne-Gold Gradient Lettering
    var txtGrad = actx.createLinearGradient(0, H * 0.30, 0, H * 0.72);
    txtGrad.addColorStop(0.00, '#fffbe0');
    txtGrad.addColorStop(0.35, '#fae08c');
    txtGrad.addColorStop(0.70, '#d8aa42');
    txtGrad.addColorStop(1.00, '#fff0b2');
    actx.fillStyle = txtGrad;
    actx.fillText(titleText, W * 0.5, H * 0.5);

    actx.strokeStyle = '#fffdf0';
    actx.lineWidth = 2.5;
    actx.strokeText(titleText, W * 0.5, H * 0.5);

    // 3. Subtle Decorative Underscore Filigree Line below Text
    actx.strokeStyle = '#f2cc6a';
    actx.lineWidth = 4;
    actx.beginPath();
    actx.moveTo(460, H * 0.74);
    actx.lineTo(W - 460, H * 0.74);
    actx.stroke();

    // 4. Deep Chisel Emboss on Bump Map
    bctx.font = fontSpec;
    bctx.textAlign = 'center';
    bctx.textBaseline = 'middle';
    bctx.fillStyle = '#ffffff';
    bctx.fillText(titleText, W * 0.5, H * 0.5);

    // 5. Dignified Soft Gold Gleam on Emissive Map (catches subtle bloom without neon glare!)
    ectx.font = fontSpec;
    ectx.textAlign = 'center';
    ectx.textBaseline = 'middle';
    ectx.fillStyle = '#c99f44';
    ectx.fillText(titleText, W * 0.5, H * 0.5);

    var brandMap = new THREE.CanvasTexture(aCan);
    brandMap.colorSpace = THREE.SRGBColorSpace;
    brandMap.anisotropy = 4;
    brandMap.__studioShared = true;

    var brandBump = new THREE.CanvasTexture(bCan);
    brandBump.anisotropy = 4;
    brandBump.__studioShared = true;

    var brandEmissive = new THREE.CanvasTexture(eCan);
    brandEmissive.colorSpace = THREE.SRGBColorSpace;
    brandEmissive.__studioShared = true;

    return {
      brandMap: brandMap,
      brandBump: brandBump,
      brandEmissive: brandEmissive
    };
  }

  // ==========================================================================
  // 3. MOONSTONE MARBLE & LUMINOUS CHAMPAGNE-GOLD FILIGREE (ZERO DARK BROWN!)
  // ==========================================================================
  function createMoonMarbleAndChampagneGoldPBR(THREE) {
    // ------------------------------------------------------------------------
    // A. 1024x1024 Pearlescent Moonstone-White Marble (Cool Silver-Blue Veins)
    // ------------------------------------------------------------------------
    var mCan = document.createElement('canvas');
    mCan.width = 1024;
    mCan.height = 1024;
    var mctx = mCan.getContext('2d');

    var mbCan = document.createElement('canvas');
    mbCan.width = 1024;
    mbCan.height = 1024;
    var mbctx = mbCan.getContext('2d');

    mctx.fillStyle = '#e6eef8';
    mctx.fillRect(0, 0, 1024, 1024);
    mbctx.fillStyle = '#808080';
    mbctx.fillRect(0, 0, 1024, 1024);

    var rng = M.mulberry32(71421);
    for (var c = 0; c < 55; c++) {
      var cx = rng() * 1024;
      var cy = rng() * 1024;
      var cr = 80 + rng() * 170;
      var cg = mctx.createRadialGradient(cx, cy, 6, cx, cy, cr);
      cg.addColorStop(0.0, c % 2 === 0 ? 'rgba(255, 255, 255, 0.34)' : 'rgba(176, 198, 228, 0.24)');
      cg.addColorStop(1.0, 'rgba(230, 238, 248, 0.00)');
      mctx.fillStyle = cg;
      mctx.beginPath();
      mctx.arc(cx, cy, cr, 0, M.TAU);
      mctx.fill();
    }

    for (var v = 0; v < 110; v++) {
      var vx = rng() * 1024;
      var vy = rng() * 1024;
      var ang = 0.55 + (rng() - 0.5) * 0.85;
      var isPearlGold = (v % 4 === 0);
      mctx.strokeStyle = isPearlGold ? 'rgba(210, 184, 128, 0.20)' : 'rgba(122, 152, 196, 0.18)';
      mctx.lineWidth = 0.8 + rng() * 2.8;
      mctx.beginPath();
      mctx.moveTo(vx, vy);
      mbctx.strokeStyle = '#707070';
      mbctx.lineWidth = mctx.lineWidth;
      mbctx.beginPath();
      mbctx.moveTo(vx, vy);
      for (var s = 0; s < 8; s++) {
        ang += (rng() - 0.5) * 0.52;
        vx += Math.cos(ang) * (24 + rng() * 48);
        vy += Math.sin(ang) * (24 + rng() * 48);
        mctx.lineTo(vx, vy);
        mbctx.lineTo(vx, vy);
      }
      mctx.stroke();
      mbctx.stroke();
    }

    var whiteMarbleMap = new THREE.CanvasTexture(mCan);
    whiteMarbleMap.colorSpace = THREE.SRGBColorSpace;
    whiteMarbleMap.wrapS = THREE.RepeatWrapping;
    whiteMarbleMap.wrapT = THREE.RepeatWrapping;
    whiteMarbleMap.anisotropy = 4;
    whiteMarbleMap.__studioShared = true;

    var whiteMarbleBump = new THREE.CanvasTexture(mbCan);
    whiteMarbleBump.wrapS = THREE.RepeatWrapping;
    whiteMarbleBump.wrapT = THREE.RepeatWrapping;
    whiteMarbleBump.anisotropy = 4;
    whiteMarbleBump.__studioShared = true;

    // ------------------------------------------------------------------------
    // B. 1024x1024 Refined Luminous Champagne-Gold Filigree & Sapphire Trim
    //    (ZERO dark brown crates! Soft luminous antique gold + pearl/sapphire!)
    // ------------------------------------------------------------------------
    var gCan = document.createElement('canvas');
    gCan.width = 1024;
    gCan.height = 1024;
    var gctx = gCan.getContext('2d');

    var gbCan = document.createElement('canvas');
    gbCan.width = 1024;
    gbCan.height = 1024;
    var gbctx = gbCan.getContext('2d');

    var baseGoldG = gctx.createLinearGradient(0, 0, 0, 1024);
    baseGoldG.addColorStop(0.00, '#f7e096');
    baseGoldG.addColorStop(0.25, '#d6ad4e');
    baseGoldG.addColorStop(0.50, '#fff2bc');
    baseGoldG.addColorStop(0.75, '#cfa242');
    baseGoldG.addColorStop(1.00, '#f5dc8e');
    gctx.fillStyle = baseGoldG;
    gctx.fillRect(0, 0, 1024, 1024);

    gbctx.fillStyle = '#707070';
    gbctx.fillRect(0, 0, 1024, 1024);

    // Subtle delicate fluted gold sheen (soft amber shadow, NEVER black-brown!)
    for (var fl = 0; fl < 32; fl++) {
      var fx = (fl / 32) * 1024;
      var fw = 1024 / 32;
      var ribG = gctx.createLinearGradient(fx, 0, fx + fw, 0);
      ribG.addColorStop(0.00, 'rgba(138, 102, 36, 0.28)');
      ribG.addColorStop(0.50, 'rgba(255, 252, 232, 0.42)');
      ribG.addColorStop(1.00, 'rgba(138, 102, 36, 0.28)');
      gctx.fillStyle = ribG;
      gctx.fillRect(fx, 0, fw, 1024);

      var bRib = gbctx.createLinearGradient(fx, 0, fx + fw, 0);
      bRib.addColorStop(0.00, '#4a4a4a');
      bRib.addColorStop(0.50, '#d8d8d8');
      bRib.addColorStop(1.00, '#4a4a4a');
      gbctx.fillStyle = bRib;
      gbctx.fillRect(fx, 0, fw, 1024);
    }

    // 4 Refined Celestial Sapphire & Champagne-Gold Lotus Filigree Bands
    var bandYs = [150, 410, 660, 900];
    for (var fy = 0; fy < bandYs.length; fy++) {
      var yC = bandYs[fy];

      // Royal celestial sapphire enamel backing strip (replaces muddy brown!)
      gctx.fillStyle = '#1b4278';
      gctx.fillRect(0, yC - 34, 1024, 68);

      // Luminous pale-gold beaded framing rails
      gctx.fillStyle = '#fae08e';
      gctx.fillRect(0, yC - 42, 1024, 12);
      gctx.fillRect(0, yC + 30, 1024, 12);

      gbctx.fillStyle = '#f0f0f0';
      gbctx.fillRect(0, yC - 42, 1024, 12);
      gbctx.fillRect(0, yC + 30, 1024, 12);

      for (var sx = 32; sx < 1024; sx += 64) {
        gctx.strokeStyle = '#ffefad';
        gctx.lineWidth = 4.5;
        gctx.beginPath();
        gctx.arc(sx, yC, 18, 0.15, Math.PI * 1.8);
        gctx.stroke();

        // Luminous pearl & lotus-rose cabochons
        gctx.fillStyle = ((sx / 64) % 2 === 0) ? '#fff8eb' : '#f280ae';
        gctx.beginPath();
        gctx.arc(sx, yC, 7.5, 0, M.TAU);
        gctx.fill();

        gbctx.fillStyle = '#ffffff';
        gbctx.beginPath();
        gbctx.arc(sx, yC, 18, 0, M.TAU);
        gbctx.fill();
      }
    }

    var goldFiligreeMap = new THREE.CanvasTexture(gCan);
    goldFiligreeMap.colorSpace = THREE.SRGBColorSpace;
    goldFiligreeMap.wrapS = THREE.RepeatWrapping;
    goldFiligreeMap.wrapT = THREE.RepeatWrapping;
    goldFiligreeMap.anisotropy = 4;
    goldFiligreeMap.__studioShared = true;

    var goldFiligreeBump = new THREE.CanvasTexture(gbCan);
    goldFiligreeBump.wrapS = THREE.RepeatWrapping;
    goldFiligreeBump.wrapT = THREE.RepeatWrapping;
    goldFiligreeBump.anisotropy = 4;
    goldFiligreeBump.__studioShared = true;

    return {
      whiteMarbleMap: whiteMarbleMap,
      whiteMarbleBump: whiteMarbleBump,
      goldFiligreeMap: goldFiligreeMap,
      goldFiligreeBump: goldFiligreeBump
    };
  }

  // ==========================================================================
  // 4. CELESTIAL SHIKHARA & ASTRAL CYAN-GOLD JHAROKHA JALI PBR
  // ==========================================================================
  function createCelestialShikharaAndJharokhaPBR(THREE) {
    // A. Luminous Champagne-Gold & Moon-Pearl Carved Shikhara Texture
    var shCan = document.createElement('canvas');
    shCan.width = 1024;
    shCan.height = 1024;
    var shCtx = shCan.getContext('2d');

    var shBCan = document.createElement('canvas');
    shBCan.width = 1024;
    shBCan.height = 1024;
    var shBCtx = shBCan.getContext('2d');

    shCtx.fillStyle = '#e5c165';
    shCtx.fillRect(0, 0, 1024, 1024);
    shBCtx.fillStyle = '#606060';
    shBCtx.fillRect(0, 0, 1024, 1024);

    for (var bh = 0; bh < 16; bh++) {
      var by = bh * 64;
      shCtx.fillStyle = '#9c7830';
      shCtx.fillRect(0, by, 1024, 12);

      var ledgeG = shCtx.createLinearGradient(0, by + 12, 0, by + 64);
      ledgeG.addColorStop(0.00, '#fff7d4');
      ledgeG.addColorStop(0.45, '#f0cc6e');
      ledgeG.addColorStop(1.00, '#c79c3c');
      shCtx.fillStyle = ledgeG;
      shCtx.fillRect(0, by + 12, 1024, 52);

      shBCtx.fillStyle = '#222222';
      shBCtx.fillRect(0, by, 1024, 12);
      shBCtx.fillStyle = '#dcdcdc';
      shBCtx.fillRect(0, by + 12, 1024, 52);

      for (var gx = 32; gx < 1024; gx += 64) {
        shCtx.fillStyle = '#25528a';
        shCtx.beginPath();
        shCtx.arc(gx, by + 38, 12, Math.PI, 0);
        shCtx.fill();

        shCtx.strokeStyle = '#fff8dc';
        shCtx.lineWidth = 3.2;
        shCtx.beginPath();
        shCtx.arc(gx, by + 38, 14, Math.PI, 0);
        shCtx.stroke();
      }
    }

    var shikharaMap = new THREE.CanvasTexture(shCan);
    shikharaMap.colorSpace = THREE.SRGBColorSpace;
    shikharaMap.wrapS = THREE.RepeatWrapping;
    shikharaMap.wrapT = THREE.RepeatWrapping;
    shikharaMap.anisotropy = 4;
    shikharaMap.__studioShared = true;

    var shikharaBump = new THREE.CanvasTexture(shBCan);
    shikharaBump.wrapS = THREE.RepeatWrapping;
    shikharaBump.wrapT = THREE.RepeatWrapping;
    shikharaBump.anisotropy = 4;
    shikharaBump.__studioShared = true;

    // B. Ethereal Astral Cyan & Warm Gold Glowing Jharokha Jali Lattice
    var jCan = document.createElement('canvas');
    jCan.width = 512;
    jCan.height = 1024;
    var jCtx = jCan.getContext('2d');

    var jGlow = jCtx.createRadialGradient(256, 540, 20, 256, 512, 480);
    jGlow.addColorStop(0.00, '#e8fcff');
    jGlow.addColorStop(0.32, '#7ce0f5');
    jGlow.addColorStop(0.68, '#1e5b8c');
    jGlow.addColorStop(1.00, '#0a1e3c');
    jCtx.fillStyle = jGlow;
    jCtx.fillRect(0, 0, 512, 1024);

    jCtx.strokeStyle = '#f2d278';
    jCtx.lineWidth = 8;
    for (var d = -1024; d < 1024; d += 64) {
      jCtx.beginPath();
      jCtx.moveTo(0, d);
      jCtx.lineTo(512, d + 512);
      jCtx.moveTo(512, d);
      jCtx.lineTo(0, d + 512);
      jCtx.stroke();
    }

    jCtx.strokeStyle = '#fff5cc';
    jCtx.lineWidth = 14;
    jCtx.strokeRect(18, 22, 476, 980);

    var jharokhaMap = new THREE.CanvasTexture(jCan);
    jharokhaMap.colorSpace = THREE.SRGBColorSpace;
    jharokhaMap.anisotropy = 4;
    jharokhaMap.__studioShared = true;

    return {
      shikharaMap: shikharaMap,
      shikharaBump: shikharaBump,
      jharokhaMap: jharokhaMap
    };
  }

  // ==========================================================================
  // 5. CELESTIAL PARIJATA BLOSSOM FOLIAGE, PEARL BARK, LOTUS & AZURE ROCK PBR
  // ==========================================================================
  function createCelestialBotanicalAndRockPBR(THREE) {
    // ------------------------------------------------------------------------
    // A. 512x512 Veined Emerald-Teal Botanical Lotus Lily Pad (`Padma-Patra`)
    // ------------------------------------------------------------------------
    var padCan = document.createElement('canvas');
    padCan.width = 512;
    padCan.height = 512;
    var pCtx = padCan.getContext('2d');
    pCtx.translate(256, 256);

    pCtx.beginPath();
    pCtx.moveTo(0, 0);
    for (var i = 0; i <= 64; i++) {
      var u = i / 64;
      var ang = 0.14 + u * (M.TAU - 0.28);
      var r = 236 + Math.sin(u * Math.PI * 18) * 6.5;
      pCtx.lineTo(Math.cos(ang) * r, Math.sin(ang) * r);
    }
    pCtx.closePath();

    var leafG = pCtx.createRadialGradient(0, 0, 8, 0, 0, 242);
    leafG.addColorStop(0.00, '#42a88c');
    leafG.addColorStop(0.38, '#1e7868');
    leafG.addColorStop(0.80, '#104a46');
    leafG.addColorStop(1.00, '#5ac4a8');
    pCtx.fillStyle = leafG;
    pCtx.fill();

    pCtx.save();
    pCtx.clip();
    for (var v = 0; v < 18; v++) {
      var vAng = 0.24 + (v / 17) * (M.TAU - 0.48);
      pCtx.strokeStyle = 'rgba(150, 240, 215, 0.48)';
      pCtx.lineWidth = 2.6;
      pCtx.beginPath();
      pCtx.moveTo(0, 0);
      pCtx.quadraticCurveTo(Math.cos(vAng) * 135, Math.sin(vAng) * 135, Math.cos(vAng + 0.04) * 232, Math.sin(vAng + 0.04) * 232);
      pCtx.stroke();
    }
    pCtx.restore();

    var lotusPadMap = new THREE.CanvasTexture(padCan);
    lotusPadMap.colorSpace = THREE.SRGBColorSpace;
    lotusPadMap.anisotropy = 4;
    lotusPadMap.__studioShared = true;

    // ------------------------------------------------------------------------
    // B. 256x256 Glowing Rose-Pink & Pearl-Gold Lotus Petal Texture
    // ------------------------------------------------------------------------
    var petCan = document.createElement('canvas');
    petCan.width = 256;
    petCan.height = 256;
    var petCtx = petCan.getContext('2d');

    var petG = petCtx.createLinearGradient(0, 256, 0, 0);
    petG.addColorStop(0.00, '#ffcf70');   // Luminous golden-nectar base
    petG.addColorStop(0.28, '#ffb8d6');   // Soft celestial lotus-pink body
    petG.addColorStop(0.74, '#ffe6f2');   // Pearlescent rose-ivory mid
    petG.addColorStop(1.00, '#ff7ab2');   // Glowing vibrant lotus-pink tip!
    petCtx.fillStyle = petG;
    petCtx.fillRect(0, 0, 256, 256);

    petCtx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    petCtx.lineWidth = 1.6;
    for (var pv = 16; pv < 256; pv += 20) {
      petCtx.beginPath();
      petCtx.moveTo(128 + (pv - 128) * 0.35, 256);
      petCtx.quadraticCurveTo(pv, 128, 128 + (pv - 128) * 0.65, 0);
      petCtx.stroke();
    }

    var lotusPetalMap = new THREE.CanvasTexture(petCan);
    lotusPetalMap.colorSpace = THREE.SRGBColorSpace;
    lotusPetalMap.__studioShared = true;

    // ------------------------------------------------------------------------
    // C. 1024x1024 Ethereal Celestial Parijata / Kalpavriksha Blossom Canopy
    //    (Luminous Lotus-Pink, Lavender-Pearl & Champagne-Gold Blossoms —
    //     Circular soft cluster boundary so edges NEVER look like square cards!)
    // ------------------------------------------------------------------------
    var folCan = document.createElement('canvas');
    folCan.width = 1024;
    folCan.height = 1024;
    var fCtx = folCan.getContext('2d');
    var fRng = M.mulberry32(99412);

    // Subtle soft glowing pink-gold canopy ambient halo inside cluster center
    var coreH = fCtx.createRadialGradient(512, 512, 30, 512, 512, 420);
    coreH.addColorStop(0.00, 'rgba(255, 210, 232, 0.48)');
    coreH.addColorStop(0.55, 'rgba(218, 185, 240, 0.25)');
    coreH.addColorStop(1.00, 'rgba(218, 185, 240, 0.00)');
    fCtx.fillStyle = coreH;
    fCtx.beginPath();
    fCtx.arc(512, 512, 420, 0, M.TAU);
    fCtx.fill();

    // 180 Delicate Silver-Teal & Jade Celestial Leaves (kept strictly within circular cluster r < 430)
    for (var lf = 0; lf < 180; lf++) {
      var lRad = Math.sqrt(fRng()) * 410;
      var lAng = fRng() * M.TAU;
      var lx = 512 + Math.cos(lAng) * lRad;
      var ly = 512 + Math.sin(lAng) * lRad;
      var lSize = 24 + fRng() * 26;

      fCtx.save();
      fCtx.translate(lx, ly);
      fCtx.rotate(lAng + (fRng() - 0.5) * 0.9);
      fCtx.fillStyle = lf % 3 === 0 ? '#26696e' : (lf % 3 === 1 ? '#3c8f88' : '#7ac2b2');
      fCtx.beginPath();
      fCtx.moveTo(0, -lSize);
      fCtx.quadraticCurveTo(lSize * 0.65, -lSize * 0.15, 0, lSize * 0.80);
      fCtx.quadraticCurveTo(-lSize * 0.65, -lSize * 0.15, 0, -lSize);
      fCtx.closePath();
      fCtx.fill();
      fCtx.restore();
    }

    // 260 Abundant Luminous Celestial Parijata Blossoms (Rose-Pink, Lavender-Pearl & Pale Gold!)
    for (var bl = 0; bl < 260; bl++) {
      var bRad = Math.sqrt(fRng()) * 430;
      var bAng = fRng() * M.TAU;
      var bx = 512 + Math.cos(bAng) * bRad;
      var by = 512 + Math.sin(bAng) * bRad;
      var bS = 14 + fRng() * 19;

      fCtx.save();
      fCtx.translate(bx, by);
      fCtx.rotate(fRng() * M.TAU);

      var petCol = (bl % 4 === 0) ? '#ffe9a8'
        : (bl % 4 === 1 ? '#ffb3d4' : (bl % 4 === 2 ? '#f5d2fa' : '#fff7fc'));

      for (var bp = 0; bp < 5; bp++) {
        fCtx.save();
        fCtx.rotate((bp / 5) * M.TAU);
        fCtx.fillStyle = petCol;
        fCtx.beginPath();
        fCtx.ellipse(0, -bS * 0.62, bS * 0.38, bS * 0.60, 0, 0, M.TAU);
        fCtx.fill();
        fCtx.restore();
      }

      fCtx.fillStyle = '#ffcf54';
      fCtx.beginPath();
      fCtx.arc(0, 0, bS * 0.28, 0, M.TAU);
      fCtx.fill();
      fCtx.restore();
    }

    var foliageCutoutMap = new THREE.CanvasTexture(folCan);
    foliageCutoutMap.colorSpace = THREE.SRGBColorSpace;
    foliageCutoutMap.anisotropy = 4;
    foliageCutoutMap.__studioShared = true;

    // ------------------------------------------------------------------------
    // D. 512x512 Smooth Pearlescent Silver-Gold Celestial Tree Bark PBR
    //    (Replaces striped brown pillar texture on Kalpavriksha trunks!)
    // ------------------------------------------------------------------------
    var bkCan = document.createElement('canvas');
    bkCan.width = 512;
    bkCan.height = 512;
    var bkCtx = bkCan.getContext('2d');

    var bkG = bkCtx.createLinearGradient(0, 0, 512, 0);
    bkG.addColorStop(0.00, '#c8c4d4');
    bkG.addColorStop(0.50, '#eae6f2');
    bkG.addColorStop(1.00, '#c8c4d4');
    bkCtx.fillStyle = bkG;
    bkCtx.fillRect(0, 0, 512, 512);

    var bkRng = M.mulberry32(31901);
    for (var bStr = 0; bStr < 55; bStr++) {
      var bx0 = bkRng() * 512;
      bkCtx.strokeStyle = bStr % 3 === 0 ? 'rgba(232, 198, 118, 0.38)' : 'rgba(116, 126, 158, 0.28)';
      bkCtx.lineWidth = 2.0 + bkRng() * 4.5;
      bkCtx.beginPath();
      bkCtx.moveTo(bx0, 0);
      bkCtx.bezierCurveTo(bx0 + 18, 170, bx0 - 18, 340, bx0, 512);
      bkCtx.stroke();
    }

    var pearlBarkMap = new THREE.CanvasTexture(bkCan);
    pearlBarkMap.colorSpace = THREE.SRGBColorSpace;
    pearlBarkMap.wrapS = THREE.RepeatWrapping;
    pearlBarkMap.wrapT = THREE.RepeatWrapping;
    pearlBarkMap.__studioShared = true;

    // ------------------------------------------------------------------------
    // E. 1024x1024 Cool Celestial Silver-Slate & Azure-Quartz Cliff Rock PBR
    // ------------------------------------------------------------------------
    var rkCan = document.createElement('canvas');
    rkCan.width = 1024;
    rkCan.height = 1024;
    var rkCtx = rkCan.getContext('2d');

    var rkbCan = document.createElement('canvas');
    rkbCan.width = 1024;
    rkbCan.height = 1024;
    var rkbCtx = rkbCan.getContext('2d');

    var rkGrad = rkCtx.createLinearGradient(0, 0, 0, 1024);
    rkGrad.addColorStop(0.00, '#8ea4c2');
    rkGrad.addColorStop(0.35, '#5f7696');
    rkGrad.addColorStop(0.70, '#3e5473');
    rkGrad.addColorStop(1.00, '#22334d');
    rkCtx.fillStyle = rkGrad;
    rkCtx.fillRect(0, 0, 1024, 1024);

    rkbCtx.fillStyle = '#707070';
    rkbCtx.fillRect(0, 0, 1024, 1024);

    var rRng = M.mulberry32(71725);
    for (var st = 0; st < 85; st++) {
      var sy = (st / 85) * 1024;
      var isCrystal = (st % 9 === 0);
      rkCtx.strokeStyle = isCrystal
        ? 'rgba(130, 232, 255, 0.48)'
        : (st % 2 === 0 ? 'rgba(18, 30, 52, 0.50)' : 'rgba(198, 218, 242, 0.28)');
      rkCtx.lineWidth = isCrystal ? 3.5 : (2.0 + rRng() * 7.5);
      rkCtx.beginPath();

      rkbCtx.strokeStyle = (st % 2 === 0) ? '#202020' : '#d8d8d8';
      rkbCtx.lineWidth = rkCtx.lineWidth;
      rkbCtx.beginPath();

      var curY = sy;
      rkCtx.moveTo(0, curY);
      rkbCtx.moveTo(0, curY);
      for (var sx = 32; sx <= 1024; sx += 32) {
        curY += (rRng() - 0.5) * 13;
        rkCtx.lineTo(sx, curY);
        rkbCtx.lineTo(sx, curY);
      }
      rkCtx.stroke();
      rkbCtx.stroke();
    }

    var cliffRockMap = new THREE.CanvasTexture(rkCan);
    cliffRockMap.colorSpace = THREE.SRGBColorSpace;
    cliffRockMap.wrapS = THREE.RepeatWrapping;
    cliffRockMap.wrapT = THREE.RepeatWrapping;
    cliffRockMap.anisotropy = 4;
    cliffRockMap.__studioShared = true;

    var cliffRockBump = new THREE.CanvasTexture(rkbCan);
    cliffRockBump.wrapS = THREE.RepeatWrapping;
    cliffRockBump.wrapT = THREE.RepeatWrapping;
    cliffRockBump.anisotropy = 4;
    cliffRockBump.__studioShared = true;

    return {
      lotusPadMap: lotusPadMap,
      lotusPetalMap: lotusPetalMap,
      foliageCutoutMap: foliageCutoutMap,
      pearlBarkMap: pearlBarkMap,
      cliffRockMap: cliffRockMap,
      cliffRockBump: cliffRockBump
    };
  }

  // ==========================================================================
  // 6. 2048x1024 DEEP ASTRAL SAPPHIRE-CYAN DEVLOK SKY PANORAMA & AURORA
  //    (Provides breathtaking cool celestial contrast so Warm Heroes POP 1000%!)
  // ==========================================================================
  function createAstralDevlokSkyPanorama(THREE) {
    var sCan = document.createElement('canvas');
    sCan.width = 2048;
    sCan.height = 1024;
    var sctx = sCan.getContext('2d');

    // Deep Astral Sapphire Zenith -> Luminous Cyan-Azure Mid-Sky -> Rose-Pearl Celestial Horizon!
    var skyG = sctx.createLinearGradient(0, 0, 0, 1024);
    skyG.addColorStop(0.00, '#07132c');   // Deep cosmic sapphire zenith
    skyG.addColorStop(0.18, '#0f2754');   // Royal Indra-Neela sapphire sky
    skyG.addColorStop(0.35, '#1d4c85');   // Luminous astral azure
    skyG.addColorStop(0.47, '#3b7eb0');   // Ethereal cyan-cerulean
    skyG.addColorStop(0.55, '#8bb5d4');   // Pearlescent mist horizon
    skyG.addColorStop(0.62, '#e2cbe0');   // Soft celestial rose-lavender cloud glow
    skyG.addColorStop(0.74, '#9288b5');   // Dreamy twilight cloud-sea depth
    skyG.addColorStop(1.00, '#1c2345');   // Lower astral vault
    sctx.fillStyle = skyG;
    sctx.fillRect(0, 0, 2048, 1024);

    // Sweeping Celestial Akash-Ganga (Milky Way) & Cyan-Rose-Gold Aurora Ribbons!
    for (var au = 0; au < 9; au++) {
      var colA = (au % 3 === 0)
        ? 'rgba(92, 232, 224, 0.13)'
        : (au % 3 === 1 ? 'rgba(242, 168, 228, 0.11)' : 'rgba(255, 226, 152, 0.10)');
      sctx.strokeStyle = colA;
      sctx.lineWidth = 28 + au * 10;
      sctx.beginPath();
      for (var ax = 0; ax <= 2048; ax += 32) {
        var ay = 135 + au * 34 + Math.sin((ax / 2048) * M.TAU * 2 + au * 0.85) * 48;
        if (ax === 0) sctx.moveTo(ax, ay);
        else sctx.lineTo(ax, ay);
      }
      sctx.stroke();
    }

    // Soft Upper-Left Golden Celestial Solar Glow (illuminates clouds from upper-left)
    var sunG = sctx.createRadialGradient(690, 240, 12, 690, 240, 480);
    sunG.addColorStop(0.00, 'rgba(255, 253, 236, 0.90)');
    sunG.addColorStop(0.22, 'rgba(255, 232, 175, 0.56)');
    sunG.addColorStop(0.55, 'rgba(180, 228, 255, 0.20)');
    sunG.addColorStop(1.00, 'rgba(100, 180, 240, 0.00)');
    sctx.fillStyle = sunG;
    sctx.fillRect(0, 0, 2048, 1024);

    // 900 Crisp Twinkling Nakshatra Stars across the Sapphire Heaven Vault
    var stRng = M.mulberry32(99007);
    for (var st = 0; st < 900; st++) {
      var sx = stRng() * 2048;
      var sy = stRng() * 440;
      var sr = 0.6 + stRng() * 1.9;
      sctx.fillStyle = st % 4 === 0 ? '#ffeaa6' : (st % 5 === 0 ? '#a8f4ff' : '#ffffff');
      sctx.globalAlpha = (0.35 + stRng() * 0.65) * (1.0 - sy / 450);
      sctx.beginPath();
      sctx.arc(sx, sy, sr, 0, M.TAU);
      sctx.fill();
    }
    sctx.globalAlpha = 1.0;

    // Sculpted Pearlescent Rose-Lavender & Silver-Blue Horizon Cloud Ranges (`y = 435..740`)
    var cRng = M.mulberry32(33449);
    for (var layer = 0; layer < 4; layer++) {
      var yBase = 455 + layer * 54;
      var count = 76;
      for (var i = 0; i < count; i++) {
        var cx = (i / count) * 2048 + (cRng() - 0.5) * 42;
        var cr = 50 + cRng() * 84;
        var cy = yBase + Math.sin((cx / 2048) * M.TAU * 4 + layer * 1.4) * 32 + (cRng() - 0.5) * 24;

        // Cool lavender-sapphire cloud underbelly shadow
        var shG = sctx.createRadialGradient(cx + cr * 0.10, cy + cr * 0.24, 6, cx, cy, cr * 1.04);
        shG.addColorStop(0.00, 'rgba(72, 86, 138, 0.56)');
        shG.addColorStop(0.65, 'rgba(98, 102, 152, 0.30)');
        shG.addColorStop(1.00, 'rgba(98, 102, 152, 0.00)');
        sctx.fillStyle = shG;
        sctx.beginPath();
        sctx.arc(cx, cy, cr * 1.04, 0, M.TAU);
        sctx.fill();

        // Pearlescent ivory-rose-gold sunlit cloud top!
        var hiG = sctx.createRadialGradient(cx - cr * 0.24, cy - cr * 0.32, 4, cx - cr * 0.08, cy - cr * 0.10, cr * 0.88);
        hiG.addColorStop(0.00, 'rgba(255, 248, 245, 0.88)');
        hiG.addColorStop(0.48, 'rgba(235, 214, 238, 0.60)');
        hiG.addColorStop(0.84, 'rgba(176, 188, 224, 0.20)');
        hiG.addColorStop(1.00, 'rgba(176, 188, 224, 0.00)');
        sctx.fillStyle = hiG;
        sctx.beginPath();
        sctx.arc(cx - cr * 0.08, cy - cr * 0.10, cr * 0.88, 0, M.TAU);
        sctx.fill();
      }
    }

    var skyMap = new THREE.CanvasTexture(sCan);
    skyMap.colorSpace = THREE.SRGBColorSpace;
    skyMap.mapping = THREE.EquirectangularReflectionMapping;
    skyMap.__studioShared = true;

    // 512x512 Iridescent Pearl-Lavender-Gold Celestial Cloud Puff Billboard
    var clCan = document.createElement('canvas');
    clCan.width = 512;
    clCan.height = 512;
    var clCtx = clCan.getContext('2d');

    var lobes = [
      [256, 280, 155], [155, 295, 122], [358, 295, 122],
      [205, 210, 118], [310, 215, 115], [115, 330, 95], [395, 330, 95]
    ];
    for (var l1 = 0; l1 < lobes.length; l1++) {
      var lb = lobes[l1];
      var sGrad = clCtx.createRadialGradient(lb[0], lb[1] + lb[2] * 0.25, 8, lb[0], lb[1], lb[2]);
      sGrad.addColorStop(0.00, 'rgba(92, 108, 158, 0.68)');
      sGrad.addColorStop(0.65, 'rgba(136, 138, 186, 0.38)');
      sGrad.addColorStop(1.00, 'rgba(136, 138, 186, 0.00)');
      clCtx.fillStyle = sGrad;
      clCtx.beginPath();
      clCtx.arc(lb[0], lb[1], lb[2], 0, M.TAU);
      clCtx.fill();
    }
    for (var l2 = 0; l2 < lobes.length; l2++) {
      var lb2 = lobes[l2];
      var hGrad = clCtx.createRadialGradient(
        lb2[0] - lb2[2] * 0.24, lb2[1] - lb2[2] * 0.32, 6,
        lb2[0] - lb2[2] * 0.08, lb2[1] - lb2[2] * 0.12, lb2[2] * 0.90
      );
      hGrad.addColorStop(0.00, 'rgba(255, 250, 248, 0.92)');
      hGrad.addColorStop(0.48, 'rgba(232, 220, 244, 0.72)');
      hGrad.addColorStop(0.85, 'rgba(176, 194, 228, 0.22)');
      hGrad.addColorStop(1.00, 'rgba(176, 194, 228, 0.00)');
      clCtx.fillStyle = hGrad;
      clCtx.beginPath();
      clCtx.arc(lb2[0] - lb2[2] * 0.08, lb2[1] - lb2[2] * 0.12, lb2[2] * 0.90, 0, M.TAU);
      clCtx.fill();
    }

    var cloudMap = new THREE.CanvasTexture(clCan);
    cloudMap.colorSpace = THREE.SRGBColorSpace;
    cloudMap.__studioShared = true;

    // 256x256 Radiant Sacred Flame Sprite
    var flCan = document.createElement('canvas');
    flCan.width = 256;
    flCan.height = 256;
    var flCtx = flCan.getContext('2d');

    var flGlow = flCtx.createRadialGradient(128, 152, 4, 128, 140, 112);
    flGlow.addColorStop(0.00, 'rgba(255, 255, 245, 1.00)');
    flGlow.addColorStop(0.26, 'rgba(255, 224, 108, 0.92)');
    flGlow.addColorStop(0.60, 'rgba(255, 138, 42, 0.42)');
    flGlow.addColorStop(1.00, 'rgba(220, 75, 25, 0.00)');
    flCtx.fillStyle = flGlow;
    flCtx.fillRect(0, 0, 256, 256);

    flCtx.fillStyle = '#fffef5';
    flCtx.beginPath();
    flCtx.moveTo(128, 24);
    flCtx.quadraticCurveTo(170, 110, 152, 184);
    flCtx.quadraticCurveTo(128, 216, 104, 184);
    flCtx.quadraticCurveTo(86, 110, 128, 24);
    flCtx.closePath();
    flCtx.fill();

    var flameMap = new THREE.CanvasTexture(flCan);
    flameMap.colorSpace = THREE.SRGBColorSpace;
    flameMap.__studioShared = true;

    return {
      skyMap: skyMap,
      cloudMap: cloudMap,
      flameMap: flameMap
    };
  }

  // ==========================================================================
  // 7. THREE CUSTOM CELESTIAL GLSL SHADERS (SAPPHIRE-CYAN WATER, WATERFALL, GOD-RAYS)
  // ==========================================================================
  function createCelestialSarovarWaterShader(THREE) {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uDeepSapphire: { value: new THREE.Color(0x051c36) },
        uLuminousCyan: { value: new THREE.Color(0x136d91) },
        uCausticAqua: { value: new THREE.Color(0x7ef3ff) },
        uGoldGlint: { value: new THREE.Color(0xffe69c) },
        uEclipseMix: { value: 0.0 }
      },
      vertexShader: [
        'varying vec2 vUv;',
        'varying vec3 vWorldPos;',
        'uniform float uTime;',
        'void main() {',
        '  vUv = uv;',
        '  vec4 wp = modelMatrix * vec4(position, 1.0);',
        '  wp.y += sin(wp.x * 2.5 + wp.z * 2.1 - uTime * 1.9) * 0.015;',
        '  vWorldPos = wp.xyz;',
        '  gl_Position = projectionMatrix * viewMatrix * wp;',
        '}'
      ].join('\n'),
      fragmentShader: [
        'varying vec2 vUv;',
        'varying vec3 vWorldPos;',
        'uniform float uTime;',
        'uniform vec3 uDeepSapphire;',
        'uniform vec3 uLuminousCyan;',
        'uniform vec3 uCausticAqua;',
        'uniform vec3 uGoldGlint;',
        'uniform float uEclipseMix;',
        'void main() {',
        '  vec2 p = vWorldPos.xz;',
        '  float dist = length(p);',
        '  float c1 = sin(p.x * 3.8 + p.y * 3.2 + uTime * 2.2);',
        '  float c2 = sin(p.x * 3.5 - p.y * 4.1 - uTime * 1.8);',
        '  float c3 = cos(p.x * 5.2 + p.y * 1.6 - uTime * 2.5);',
        '  float caustic = pow(clamp((c1 + c2 + c3) / 3.0 * 0.5 + 0.5, 0.0, 1.0), 4.2);',
        '  float radialGlow = 1.0 - smoothstep(5.4, 22.0, dist);',
        '  vec3 baseCol = mix(uDeepSapphire, uLuminousCyan, 0.35 + radialGlow * 0.55);',
        '  baseCol = mix(baseCol, vec3(0.14, 0.04, 0.22), uEclipseMix * 0.80);',
        '  // Subtle celestial starlight & gold reflections dancing across the sapphire mirror',
        '  float shimmer = pow(clamp(sin(p.x * 6.5 - uTime * 2.1) * cos(p.y * 5.8 + uTime * 1.7) * 0.5 + 0.5, 0.0, 1.0), 7.0);',
        '  vec3 col = baseCol + uCausticAqua * (caustic * 0.42) + uGoldGlint * (shimmer * 0.52);',
        '  // Delicate glowing cyan-white ripple ring hugging the center stage perimeter (r ~ 5.5m)',
        '  float shoreRim = smoothstep(6.4, 5.45, dist) * (0.45 + 0.55 * sin(dist * 16.0 - uTime * 3.0));',
        '  col += uCausticAqua * clamp(shoreRim * 0.38, 0.0, 0.55);',
        '  gl_FragColor = vec4(col, 0.94);',
        '}'
      ].join('\n'),
      transparent: true
    });
  }

  function createCelestialWaterfallShader(THREE) {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uWaterCol: { value: new THREE.Color(0x3ba8c9) },
        uFoamCol: { value: new THREE.Color(0xf2fcff) }
      },
      vertexShader: [
        'varying vec2 vUv;',
        'uniform float uTime;',
        'void main() {',
        '  vUv = uv;',
        '  vec3 pos = position;',
        '  pos.z += sin(uv.y * 3.14159) * 0.16 + sin(uv.y * 16.0 + uTime * 7.2 + uv.x * 6.0) * 0.03;',
        '  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);',
        '}'
      ].join('\n'),
      fragmentShader: [
        'varying vec2 vUv;',
        'uniform float uTime;',
        'uniform vec3 uWaterCol;',
        'uniform vec3 uFoamCol;',
        'void main() {',
        '  float fy = vUv.y * 6.0 + uTime * 4.2;',
        '  float s1 = sin(vUv.x * 30.0 + sin(fy) * 1.7) * 0.5 + 0.5;',
        '  float s2 = cos(vUv.x * 54.0 - fy * 2.0) * 0.5 + 0.5;',
        '  float topCrest = smoothstep(0.74, 1.0, vUv.y) * 0.72;',
        '  float baseFoam = smoothstep(0.36, 0.04, vUv.y) * 0.85;',
        '  float foam = clamp(s1 * 0.45 + s2 * 0.32 + topCrest + baseFoam, 0.0, 1.0);',
        '  vec3 col = mix(uWaterCol, uFoamCol, foam);',
        '  float sideMask = smoothstep(0.0, 0.14, vUv.x) * smoothstep(1.0, 0.86, vUv.x);',
        '  float botMask = smoothstep(0.0, 0.08, vUv.y);',
        '  gl_FragColor = vec4(col, (0.76 + foam * 0.22) * sideMask * botMask);',
        '}'
      ].join('\n'),
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide
    });
  }

  function createVolumetricGodRayShader(THREE) {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uRayColor: { value: new THREE.Color(0xcff4ff) },
        uOpacity: { value: 0.20 }
      },
      vertexShader: [
        'varying vec2 vUv;',
        'void main() {',
        '  vUv = uv;',
        '  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);',
        '}'
      ].join('\n'),
      fragmentShader: [
        'varying vec2 vUv;',
        'uniform float uTime;',
        'uniform vec3 uRayColor;',
        'uniform float uOpacity;',
        'void main() {',
        '  float beamX = smoothstep(0.0, 0.40, vUv.x) * smoothstep(1.0, 0.60, vUv.x);',
        '  float beamY = smoothstep(0.0, 0.28, vUv.y) * smoothstep(1.0, 0.14, vUv.y);',
        '  float shafts = 0.68 + 0.32 * sin(vUv.x * 16.0 + uTime * 0.55);',
        '  gl_FragColor = vec4(uRayColor, beamX * beamY * shafts * uOpacity);',
        '}'
      ].join('\n'),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    });
  }

  // ==========================================================================
  // 8. MASTER CELESTIAL ATELIER FACTORY EXPORT
  // ==========================================================================
  function getSwarglokAtelier(THREE) {
    if (_atelierCache) return _atelierCache;

    var floorPBR = createMoonMarbleMandalaFloorPBR(THREE);
    var brandPBR = createEngravedBrandPlaquePBR(THREE);
    var archPBR = createMoonMarbleAndChampagneGoldPBR(THREE);
    var shikharaPBR = createCelestialShikharaAndJharokhaPBR(THREE);
    var botRockPBR = createCelestialBotanicalAndRockPBR(THREE);
    var skyFx = createAstralDevlokSkyPanorama(THREE);

    var mats = {
      mandalaStageMat: new THREE.MeshStandardMaterial({
        map: floorPBR.floorMap,
        bumpMap: floorPBR.floorBump,
        bumpScale: 0.032,
        roughnessMap: floorPBR.floorRough,
        roughness: 0.38,
        metalness: 0.18
      }),

      // Chiseled "THE UNTOLD VERSE" Royal Architrave Plaque Material!
      brandEngravingMat: new THREE.MeshStandardMaterial({
        map: brandPBR.brandMap,
        bumpMap: brandPBR.brandBump,
        bumpScale: 0.055,
        emissiveMap: brandPBR.brandEmissive,
        emissive: new THREE.Color(0xffdc80),
        emissiveIntensity: 0.55,
        roughness: 0.26,
        metalness: 0.55
      }),

      // Pearlescent Moonstone-White Marble
      whiteMarbleMat: new THREE.MeshStandardMaterial({
        map: archPBR.whiteMarbleMap,
        bumpMap: archPBR.whiteMarbleBump,
        bumpScale: 0.020,
        color: 0xeef4fc,
        roughness: 0.30,
        metalness: 0.08
      }),

      // Luminous Champagne 24K Gold & Sapphire Trim (ZERO dark brown mud!)
      goldFiligreeMat: new THREE.MeshStandardMaterial({
        map: archPBR.goldFiligreeMap,
        bumpMap: archPBR.goldFiligreeBump,
        bumpScale: 0.042,
        color: 0xfbe296,
        roughness: 0.22,
        metalness: 0.76
      }),

      shikharaCarvedMat: new THREE.MeshStandardMaterial({
        map: shikharaPBR.shikharaMap,
        bumpMap: shikharaPBR.shikharaBump,
        bumpScale: 0.048,
        color: 0xfae08e,
        roughness: 0.24,
        metalness: 0.76
      }),

      jharokhaJaliMat: new THREE.MeshStandardMaterial({
        map: shikharaPBR.jharokhaMap,
        emissiveMap: shikharaPBR.jharokhaMap,
        emissive: new THREE.Color(0x7ae6ff),
        emissiveIntensity: 0.62,
        roughness: 0.26,
        metalness: 0.55
      }),

      royalGoldMat: new THREE.MeshStandardMaterial({
        map: archPBR.goldFiligreeMap,
        bumpMap: archPBR.goldFiligreeBump,
        bumpScale: 0.024,
        color: 0xf7d87c,
        roughness: 0.20,
        metalness: 0.82
      }),

      glowingGoldMat: new THREE.MeshStandardMaterial({
        color: 0xfff5c0,
        emissive: 0xe0a532,
        emissiveIntensity: 0.36,
        roughness: 0.16,
        metalness: 0.86
      }),

      celestialSapphireMat: new THREE.MeshStandardMaterial({
        color: 0x16427a,
        emissive: 0x0b2c59,
        emissiveIntensity: 0.28,
        roughness: 0.24,
        metalness: 0.45
      }),

      velvetCushionMat: new THREE.MeshStandardMaterial({
        color: 0xa61638,
        roughness: 0.64,
        metalness: 0.10
      }),

      // Glowing Rose-Pink & Pearl-Gold 3D Lotus Petals!
      ivoryLotusPetalMat: new THREE.MeshStandardMaterial({
        map: botRockPBR.lotusPetalMap,
        emissiveMap: botRockPBR.lotusPetalMap,
        emissive: new THREE.Color(0xff8ec2),
        emissiveIntensity: 0.28,
        roughness: 0.28,
        side: THREE.DoubleSide
      }),

      lotusPadMat: new THREE.MeshStandardMaterial({
        map: botRockPBR.lotusPadMap,
        alphaTest: 0.35,
        transparent: true,
        roughness: 0.44,
        side: THREE.DoubleSide
      }),

      // Ethereal Celestial Parijata Blossom Canopy (Rose-Pink, Pearl & Gold!)
      kalpavrikshaFoliageMat: new THREE.MeshStandardMaterial({
        map: botRockPBR.foliageCutoutMap,
        emissiveMap: botRockPBR.foliageCutoutMap,
        emissive: new THREE.Color(0xffc2df),
        emissiveIntensity: 0.18,
        alphaTest: 0.32,
        transparent: true,
        roughness: 0.42,
        side: THREE.DoubleSide
      }),

      // Smooth Pearlescent Silver-Gold Tree Bark (ZERO striped brown pipes!)
      kalpavrikshaBarkMat: new THREE.MeshStandardMaterial({
        map: botRockPBR.pearlBarkMap,
        color: 0xe8e4f2,
        roughness: 0.42,
        metalness: 0.26
      }),

      islandRockMat: new THREE.MeshStandardMaterial({
        map: botRockPBR.cliffRockMap,
        bumpMap: botRockPBR.cliffRockBump,
        bumpScale: 0.058,
        roughness: 0.72,
        metalness: 0.18
      }),

      islandMossMat: new THREE.MeshStandardMaterial({
        color: 0x357a74,
        roughness: 0.68
      }),

      flameSpriteMat: new THREE.MeshBasicMaterial({
        map: skyFx.flameMap,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide
      }),

      poolWaterMat: createCelestialSarovarWaterShader(THREE),
      waterfallMat: createCelestialWaterfallShader(THREE),
      godRayMat: createVolumetricGodRayShader(THREE)
    };

    _atelierCache = {
      textures: {
        floorMap: floorPBR.floorMap,
        brandMap: brandPBR.brandMap,
        whiteMarbleMap: archPBR.whiteMarbleMap,
        goldFiligreeMap: archPBR.goldFiligreeMap,
        shikharaMap: shikharaPBR.shikharaMap,
        jharokhaMap: shikharaPBR.jharokhaMap,
        lotusPadMap: botRockPBR.lotusPadMap,
        foliageCutoutMap: botRockPBR.foliageCutoutMap,
        pearlBarkMap: botRockPBR.pearlBarkMap,
        cliffRockMap: botRockPBR.cliffRockMap,
        skyMap: skyFx.skyMap,
        cloudMap: skyFx.cloudMap,
        flameMap: skyFx.flameMap
      },
      materials: mats
    };
    return _atelierCache;
  }

  var SwarglokTexturesAPI = {
    getSwarglokAtelier: getSwarglokAtelier
  };
  STUDIO._SwarglokTextures = SwarglokTexturesAPI;
  STUDIO.registerModule('world_01a_swarglok_textures', SwarglokTexturesAPI, { version: '5.0.0', phase: 3 });
})(window);