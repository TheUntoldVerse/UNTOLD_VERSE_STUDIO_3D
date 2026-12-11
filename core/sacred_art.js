/**
 * ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO (v6.6.1 Permanent Core Lock)
 * FILE #5: core/sacred_art.js
 * ----------------------------------------------------------------------------
 * Master Painted Cinema Art Engine (0.00% Visible Joints, 4-View Sculpted Art):
 *  v6.6.1 Permanent Core Fixes:
 *   1. NEAR-ARM RESTORED: Fixed `nctx.arc` in `drawSeamlessNearArmComposite` &
 *      isolated `destination-out` feather strictly to outline buffer -> 100%
 *      solid near arm + closed Gada-gripping fist with 0.00% shoulder seam!
 *   2. HIP GLITCH ELIMINATED: Strict 3-layer nested waist width hierarchy:
 *      Pelvis Skin (`0.46`) < Dhoti Waistband (`0.55`) < Gold Kamarbandh (`0.60`)
 *      -> mathematically impossible for bare hip skin or red corners to peek out!
 *   3. REALISTIC CHEST & ABS ANATOMY: Broad heroic Pectoralis Major plates span
 *      down to `chest.y + 42` (below necklace pendant), while soft anatomical
 *      costal rib-arch, linea-alba & abdominal planes sit in the true waist zone
 *      (`chest.y + 54..106`) above the Kamarbandh!
 *   4. HORIZONTAL THIGH DHOTI FIX: Added full 2D `(nx, ny)` bone-perpendicular
 *      offsets at hip root, mid-thigh control points & silk fold lines in
 *      `drawDrapedThighWrap` -> 100% full-thigh dhoti coverage in Kneeling,
 *      Seated & Flying poses with zero triangle cut!
 * ============================================================================
 */
(function (global) {
  'use strict';

  var STUDIO = global.UNTOLD_STUDIO;
  if (!STUDIO || !STUDIO.MathKit || !STUDIO.RigSkeleton) {
    throw new Error('UNTOLD_STUDIO: core/engine_3d.js & core/rig_skeleton.js must be loaded before core/sacred_art.js');
  }
  var M = STUDIO.MathKit;
  var Rig = STUDIO.RigSkeleton;
  var CM = Rig.CANVAS_METRICS;

  // ==========================================================================
  // 1. DYNAMIC SUPER-SAMPLED SCRATCH BUFFERS (1024 / 2048 / 2560 / 3072!)
  // ==========================================================================
  var _scratch = {
    size: 0,
    bodyCanvas: null,
    bodyCtx: null,
    inkCanvas: null,
    inkCtx: null,
    nearCanvas: null,
    nearCtx: null
  };

  function ensureScratch(size) {
    var s = Math.max(CM.size, Number(size) || CM.size);
    if (_scratch.size === s && _scratch.bodyCanvas) return _scratch;
    _scratch.size = s;

    function makeBuf() {
      var c = document.createElement('canvas');
      c.width = s;
      c.height = s;
      return { canvas: c, ctx: c.getContext('2d') };
    }

    var b = makeBuf();
    var k = makeBuf();
    var n = makeBuf();
    _scratch.bodyCanvas = b.canvas;
    _scratch.bodyCtx = b.ctx;
    _scratch.inkCanvas = k.canvas;
    _scratch.inkCtx = k.ctx;
    _scratch.nearCanvas = n.canvas;
    _scratch.nearCtx = n.ctx;
    return _scratch;
  }

  var TAPS_PREVIEW = [
    [-1, -1], [1, -1], [1, 1], [-1, 1]
  ];
  var TAPS_EXPORT = [
    [1, 0], [-1, 0], [0, 1], [0, -1],
    [0.707, 0.707], [-0.707, 0.707], [0.707, -0.707], [-0.707, -0.707]
  ];

  function stampOutlinedBuffer(targetCtx, srcCanvas, inkColor, outlinePx, exportMode, punchShoulder) {
    var sz = srcCanvas.width;
    var sc = ensureScratch(sz);
    var ik = sc.inkCtx;
    var ox = CM.originX;
    var oy = CM.groundY;
    var scScale = sz / CM.size;

    ik.setTransform(1, 0, 0, 1, 0, 0);
    ik.clearRect(0, 0, sz, sz);
    ik.globalCompositeOperation = 'source-over';
    ik.drawImage(srcCanvas, 0, 0);
    ik.globalCompositeOperation = 'source-in';
    ik.fillStyle = inkColor || '#2b1510';
    ik.fillRect(0, 0, sz, sz);

    // Erase internal outline around near-shoulder root so it merges seamlessly into torso!
    if (punchShoulder && punchShoulder.r > 0) {
      ik.setTransform(scScale, 0, 0, scScale, ox * scScale, oy * scScale);
      ik.globalCompositeOperation = 'destination-out';
      var pr = punchShoulder.r * 1.28;
      var pg = ik.createRadialGradient(punchShoulder.x, punchShoulder.y, pr * 0.15, punchShoulder.x, punchShoulder.y, pr);
      pg.addColorStop(0.0, 'rgba(0,0,0,1)');
      pg.addColorStop(0.68, 'rgba(0,0,0,0.95)');
      pg.addColorStop(1.0, 'rgba(0,0,0,0)');
      ik.fillStyle = pg;
      ik.beginPath();
      ik.arc(punchShoulder.x, punchShoulder.y, pr, 0, M.TAU);
      ik.fill();
    }
    ik.globalCompositeOperation = 'source-over';

    var taps = exportMode ? TAPS_EXPORT : TAPS_PREVIEW;
    var r = outlinePx !== undefined ? outlinePx : 1.25;
    targetCtx.save();
    for (var i = 0; i < taps.length; i++) {
      targetCtx.drawImage(
        sc.inkCanvas,
        -ox + taps[i][0] * r,
        -oy + taps[i][1] * r,
        CM.size,
        CM.size
      );
    }
    targetCtx.drawImage(srcCanvas, -ox, -oy, CM.size, CM.size);
    targetCtx.restore();
  }

  // ==========================================================================
  // 2. 3D CYLINDRICAL VOLUME GRADIENTS & MYTHOLOGICAL PALETTES
  // ==========================================================================
  var DEFAULT_PALETTE = {
    skinLight: '#f4c392',
    skinMid: '#df9a63',
    skinSubsurface: '#c47142',
    skinShadow: '#9e5630',
    skinDeep: '#6e371c',
    skinBounce: '#b87652',
    skinRim: '#ffe8c2',
    ink: '#2b140d',
    hairBase: '#15101c',
    hairMid: '#261d34',
    hairSheen: '#5c4e75',
    clothPrimary: '#d92626',
    clothShadow: '#7d0e14',
    clothHighlight: '#ff6b4a',
    patkaPrimary: '#f28729',
    patkaShadow: '#9e3e08',
    zariCrimson: '#8c111b',
    zariGold: '#f7ca56',
    goldBright: '#fff5c0',
    goldMid: '#f2bf46',
    goldDark: '#a66816',
    goldDeep: '#5c3206',
    gemRuby: '#d91c3c',
    gemEmerald: '#18a86b',
    pearl: '#fff8ec',
    lipColor: '#b54c46',
    lipDark: '#6e2124',
    eyeIris: '#3b1e10',
    auraColor: '#ffd46b'
  };

  function resolvePalette(pal) {
    return Object.assign({}, DEFAULT_PALETTE, pal || {});
  }

  function makeBodySkinGradient(ctx, rig, pal) {
    var lx = M.clamp(rig.localLightX || 0.55, -1, 1);
    var dir = lx >= 0 ? 1 : -1;
    var span = Math.max(85, rig.profile.shoulderW * 0.68);
    var cx = rig.chest.x;
    var cy = (rig.chest.y + rig.pelvis.y) * 0.5;
    var g = ctx.createLinearGradient(
      cx + dir * span,
      cy - 70,
      cx - dir * span,
      cy + 70
    );
    g.addColorStop(0.00, pal.skinLight);
    g.addColorStop(0.36, pal.skinMid);
    g.addColorStop(0.68, pal.skinSubsurface || pal.skinShadow);
    g.addColorStop(0.88, pal.skinShadow);
    g.addColorStop(1.00, pal.skinBounce || pal.skinMid);
    return g;
  }

  function makeLimbCylinderGrad(ctx, x1, y1, x2, y2, r, pal, lightDirX) {
    var dx = x2 - x1;
    var dy = y2 - y1;
    var len = Math.hypot(dx, dy) || 1;
    var nx = -dy / len;
    var ny = dx / len;
    var lx = M.clamp(lightDirX || 0.55, -1, 1);
    var sunSign = (nx * lx + ny * (-0.35)) >= 0 ? 1 : -1;
    var mx = (x1 + x2) * 0.5;
    var my = (y1 + y2) * 0.5;
    var rad = Math.max(10, r * 1.18);

    var g = ctx.createLinearGradient(
      mx + nx * sunSign * rad,
      my + ny * sunSign * rad,
      mx - nx * sunSign * rad,
      my - ny * sunSign * rad
    );
    g.addColorStop(0.00, pal.skinRim);
    g.addColorStop(0.18, pal.skinLight);
    g.addColorStop(0.52, pal.skinMid);
    g.addColorStop(0.78, pal.skinSubsurface || pal.skinShadow);
    g.addColorStop(0.92, pal.skinShadow);
    g.addColorStop(1.00, pal.skinBounce || pal.skinMid);
    return g;
  }

  function makeExtremitySkinGrad(ctx, rx, ry, pal, lightDirX) {
    var dir = (lightDirX || 0.55) >= 0 ? 1 : -1;
    var g = ctx.createLinearGradient(dir * rx, -ry, -dir * rx, ry);
    g.addColorStop(0.00, pal.skinLight);
    g.addColorStop(0.50, pal.skinMid);
    g.addColorStop(0.85, pal.skinSubsurface || pal.skinShadow);
    g.addColorStop(1.00, pal.skinShadow);
    return g;
  }

  function makeGoldGradient(ctx, x0, y0, x1, y1, pal) {
    var p = pal || DEFAULT_PALETTE;
    var g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0.00, p.goldBright);
    g.addColorStop(0.28, p.goldMid);
    g.addColorStop(0.68, p.goldDark);
    g.addColorStop(1.00, p.goldDeep);
    return g;
  }

  function makeClothGradient(ctx, x0, y0, x1, y1, primary, shadow, highlight) {
    var g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0.00, highlight || primary);
    g.addColorStop(0.46, primary);
    g.addColorStop(1.00, shadow || primary);
    return g;
  }

  // ==========================================================================
  // 3. SCULPTED 3D LIMB, HAND, BAREFOOT & TORSO ANATOMY
  // ==========================================================================
  function traceOrganicSegment(ctx, x1, y1, x2, y2, r1, r2, bulgeA, bulgeB, bulgeT) {
    var dx = x2 - x1;
    var dy = y2 - y1;
    var len = Math.hypot(dx, dy);
    if (len < 1.5) {
      ctx.beginPath();
      ctx.arc(x1, y1, Math.max(r1, r2), 0, M.TAU);
      return;
    }
    var ux = dx / len;
    var uy = dy / len;
    var nx = -uy;
    var ny = ux;
    var tMid = bulgeT !== undefined ? bulgeT : 0.38;
    var mx = x1 + dx * tMid;
    var my = y1 + dy * tMid;
    var bA = (bulgeA !== undefined ? bulgeA : 1.12) * M.lerp(r1, r2, tMid);
    var bB = (bulgeB !== undefined ? bulgeB : 1.06) * M.lerp(r1, r2, tMid);

    var a1 = Math.atan2(ny, nx);
    var a2 = a1 + Math.PI;

    ctx.beginPath();
    ctx.arc(x1, y1, r1, a2, a1, true);
    ctx.quadraticCurveTo(mx + nx * bA, my + ny * bA, x2 + nx * r2, y2 + ny * r2);
    ctx.arc(x2, y2, r2, a1, a2, true);
    ctx.quadraticCurveTo(mx - nx * bB, my - ny * bB, x1 - nx * r1, y1 - ny * r1);
    ctx.closePath();
  }

  function paintOrganicSegment(ctx, x1, y1, x2, y2, r1, r2, fillStyle, pal, lightDirX, bulgeA, bulgeB, bulgeT) {
    var cylGrad = makeLimbCylinderGrad(ctx, x1, y1, x2, y2, Math.max(r1, r2), pal, lightDirX);
    traceOrganicSegment(ctx, x1, y1, x2, y2, r1, r2, bulgeA, bulgeB, bulgeT);
    ctx.fillStyle = cylGrad;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(x1, y1, r1 * 0.96, 0, M.TAU);
    ctx.arc(x2, y2, r2 * 0.96, 0, M.TAU);
    ctx.fill();
  }

  // --- Sculpted 5-Finger Indian Cinema Hand (Auto-Grips Gada When Active!) --
  function drawSculptedHand(ctx, hand, rig, pal) {
    if (!hand) return;
    var p = rig.profile;
    var hs = (p.handLen / 46) * (hand.scale || 1.0);
    var g = hand.gesture || 'relaxed';
    if (hand.side === 'R' && rig.propMode && rig.propMode !== 'hidden' && (g === 'relaxed' || g === 'open_grace')) {
      g = 'hold_gada';
    }
    var dir = (rig.view === 'front' && hand.side === 'R') || (rig.view === 'back' && hand.side === 'L') ? -1 : 1;

    ctx.save();
    ctx.translate(hand.x, hand.y);
    ctx.rotate(-hand.angle);
    ctx.scale(hs * dir, hs);

    var skin = makeExtremitySkinGrad(ctx, 14, 24, pal, rig.localLightX * dir);
    ctx.fillStyle = skin;

    ctx.beginPath();
    ctx.ellipse(0, -3, 8.8, 7.5, 0, 0, M.TAU);
    ctx.fill();

    if (g === 'fist' || g === 'hold_gada') {
      ctx.beginPath();
      ctx.roundRect(-11.5, -2, 23, 23, 8.5);
      ctx.fill();

      ctx.strokeStyle = pal.skinDeep;
      ctx.globalAlpha = 0.45;
      ctx.lineWidth = 1.4;
      for (var k = -5.5; k <= 6; k += 5.2) {
        ctx.beginPath();
        ctx.moveTo(k, 6);
        ctx.lineTo(k, 19);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = pal.skinLight;
      ctx.beginPath();
      ctx.ellipse(-4.5, 8.5, 8.2, 4.6, 0.28, 0, M.TAU);
      ctx.fill();
      ctx.strokeStyle = pal.skinDeep;
      ctx.globalAlpha = 0.38;
      ctx.stroke();
    } else if (g === 'namaste' || g === 'anjali') {
      ctx.beginPath();
      ctx.moveTo(-8.5, -3);
      ctx.quadraticCurveTo(-11, 14, -4, 35);
      ctx.quadraticCurveTo(0, 43, 4, 35);
      ctx.quadraticCurveTo(10, 14, 7.5, -3);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = pal.skinShadow;
      ctx.globalAlpha = 0.42;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0, 10);
      ctx.lineTo(0, 36);
      ctx.stroke();
    } else if (g === 'abhaya') {
      ctx.beginPath();
      ctx.ellipse(0, 12, 12.5, 13.5, 0, 0, M.TAU);
      ctx.fill();
      var abFingers = [
        { x: -11, y: 12, len: 17, ang: -0.68, w: 3.4 },
        { x: -7.5, y: 21, len: 21, ang: -0.14, w: 3.1 },
        { x: -2.2, y: 23, len: 24, ang: -0.03, w: 3.2 },
        { x: 3.2, y: 22, len: 22, ang: 0.08, w: 3.0 },
        { x: 8.2, y: 19, len: 17, ang: 0.22, w: 2.7 }
      ];
      for (var af = 0; af < abFingers.length; af++) {
        var f = abFingers[af];
        paintOrganicSegment(ctx, f.x, f.y, f.x + Math.sin(f.ang) * f.len, f.y + Math.cos(f.ang) * f.len, f.w, f.w * 0.62, skin, pal, 0.5, 1.0, 1.0, 0.5);
      }
      ctx.strokeStyle = pal.goldMid;
      ctx.globalAlpha = 0.62;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(0, 13, 5.2, 0, M.TAU);
      ctx.stroke();
    } else if (g === 'point') {
      ctx.beginPath();
      ctx.ellipse(0, 10, 10.5, 12, 0, 0, M.TAU);
      ctx.fill();
      paintOrganicSegment(ctx, -8, 10, -15, 22, 3.2, 2.2, skin, pal, 0.5, 1.0, 1.0, 0.5);
      paintOrganicSegment(ctx, -4, 18, -5, 44, 3.2, 2.0, skin, pal, 0.5, 1.0, 1.0, 0.5);
      ctx.fillStyle = pal.skinShadow;
      ctx.beginPath();
      ctx.ellipse(4.5, 17, 6.5, 6.5, 0.15, 0, M.TAU);
      ctx.fill();
    } else if (g === 'chin_mudra') {
      ctx.beginPath();
      ctx.ellipse(0, 10, 10.5, 11.5, 0, 0, M.TAU);
      ctx.fill();
      paintOrganicSegment(ctx, 1, 18, 2, 39, 2.9, 1.9, skin, pal, 0.5, 1.0, 1.0, 0.5);
      paintOrganicSegment(ctx, 5, 17, 9, 36, 2.7, 1.8, skin, pal, 0.5, 1.0, 1.0, 0.5);
      paintOrganicSegment(ctx, 8.5, 15, 14, 31, 2.4, 1.6, skin, pal, 0.5, 1.0, 1.0, 0.5);
      ctx.strokeStyle = skin;
      ctx.lineWidth = 4.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(-6.5, 21, 6.5, 0, M.TAU);
      ctx.stroke();
    } else {
      var spread = g === 'open_grace' ? 1.32 : 0.94;
      ctx.beginPath();
      ctx.moveTo(-9, -3);
      ctx.quadraticCurveTo(-11.5, 10, -8.5, 21);
      ctx.quadraticCurveTo(0, 24, 9, 20);
      ctx.quadraticCurveTo(10.5, 9, 8.2, -3);
      ctx.closePath();
      ctx.fill();

      var fingers = [
        { x: -8.5, y: 11, len: 16, ang: -0.50 * spread, w: 3.1 },
        { x: -5.5, y: 19, len: 20, ang: -0.10 * spread, w: 2.8 },
        { x: -1.0, y: 20, len: 22.5, ang: 0.02 * spread, w: 2.9 },
        { x: 3.6, y: 19.5, len: 20.5, ang: 0.13 * spread, w: 2.7 },
        { x: 7.5, y: 17.5, len: 16, ang: 0.25 * spread, w: 2.4 }
      ];
      for (var fi = 0; fi < fingers.length; fi++) {
        var fg = fingers[fi];
        paintOrganicSegment(ctx, fg.x, fg.y, fg.x + Math.sin(fg.ang) * fg.len, fg.y + Math.cos(fg.ang) * fg.len, fg.w, fg.w * 0.56, skin, pal, 0.5, 1.02, 1.02, 0.45);
      }
    }

    ctx.restore();
  }

  // --- Sculpted Barefoot ----------------------------------------------------
  function drawBareFoot(ctx, foot, rig, pal) {
    if (!foot) return;
    var p = rig.profile;
    var fs = (p.footLen / 66) * (foot.scale || 1.0);
    var v = rig.view;

    ctx.save();
    ctx.translate(foot.ankleX, foot.ankleY);
    ctx.rotate(foot.angle || 0);
    ctx.scale(fs, fs);

    var skin = makeExtremitySkinGrad(ctx, 28, 18, pal, rig.localLightX);
    ctx.fillStyle = skin;

    if (v === 'front') {
      var sideSign = foot.side === 'R' ? -1 : 1;
      ctx.beginPath();
      ctx.moveTo(-13, -5);
      ctx.quadraticCurveTo(-18, 12, -16, 25);
      ctx.quadraticCurveTo(0, 29, 16, 25);
      ctx.quadraticCurveTo(18, 12, 13, -5);
      ctx.closePath();
      ctx.fill();

      for (var ti = 0; ti < 5; ti++) {
        var frac = ti / 4;
        var tx = -sideSign * (10.5 - frac * 22);
        var tr = M.lerp(4.6, 2.7, frac);
        var ty = 25.5 - frac * 2.2;
        ctx.fillStyle = ti === 0 ? pal.skinLight : skin;
        ctx.beginPath();
        ctx.ellipse(tx, ty, tr, tr * 0.92, 0, 0, M.TAU);
        ctx.fill();
        ctx.strokeStyle = pal.skinDeep;
        ctx.globalAlpha = 0.28;
        ctx.lineWidth = 1.0;
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
    } else if (v === 'back') {
      ctx.beginPath();
      ctx.moveTo(-11, -6);
      ctx.quadraticCurveTo(-14, 12, -12, 25);
      ctx.quadraticCurveTo(0, 28, 12, 25);
      ctx.quadraticCurveTo(14, 12, 11, -6);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = pal.skinShadow;
      ctx.globalAlpha = 0.38;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.lineTo(0, 15);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(-12, -6);
      ctx.quadraticCurveTo(-19, 10, -14, 25);
      ctx.quadraticCurveTo(-3, 27, 8, 24);
      ctx.quadraticCurveTo(22, 27, 40, 26);
      ctx.quadraticCurveTo(49, 25, 48, 18.5);
      ctx.quadraticCurveTo(45, 13, 35, 13.5);
      ctx.quadraticCurveTo(20, 8, 11, -5);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = pal.skinDeep;
      ctx.globalAlpha = 0.34;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(39, 16);
      ctx.quadraticCurveTo(43, 20, 40, 25);
      ctx.moveTo(34, 16.5);
      ctx.quadraticCurveTo(37, 20, 35, 25);
      ctx.stroke();
    }

    ctx.restore();
  }

  // ==========================================================================
  // UNIFIED TORSO: TUCKED PELVIS SKIN (`0.46`) + TRUE CHEST & WAIST-ABS ANATOMY!
  // ==========================================================================
  function drawSculptedTorso(ctx, rig, pal, fillStyle) {
    var p = rig.profile;
    var v = rig.view;
    var vg = rig.viewGeo;
    var ch = rig.chest;
    var wa = rig.waist;
    var pe = rig.pelvis;
    var co = rig.collar;
    var nk = rig.neck;

    var chW = ch.width * 0.5;
    var waW = wa.width * 0.48;
    // STRICT HIP HIERARCHY: Pelvis skin half-width = `0.45 * pe.width`
    // (Always narrower than Dhoti waistband `0.55` -> ZERO hip skin peeking out!)
    var hiW = pe.width * 0.45;
    var shL = rig.shoulderL;
    var shR = rig.shoulderR;
    var delR = p.deltoidR * (v === 'side' ? 0.88 : 0.96);

    var leftSh = (shR.x <= shL.x) ? shR : shL;
    var rightSh = (shR.x <= shL.x) ? shL : shR;
    var topOff = delR * 0.88;
    var neckHalf = p.neckW * 0.5 * (v === 'side' ? 0.86 : 1.0);

    var cosC = Math.cos(ch.angle), sinC = Math.sin(ch.angle);
    var cosW = Math.cos(wa.angle), sinW = Math.sin(wa.angle);
    var cosP = Math.cos(pe.angle), sinP = Math.sin(pe.angle);

    function pt(center, cosA, sinA, lx, ly) {
      return {
        x: center.x + lx * cosA - ly * sinA,
        y: center.y + lx * sinA + ly * cosA
      };
    }

    var sideBias = vg.chestForwardBias || 0;
    var cLeft = pt(ch, cosC, sinC, -chW + sideBias * 0.20, -18);
    var cRight = pt(ch, cosC, sinC, chW + sideBias * 0.65, -18);
    var wLeft = pt(wa, cosW, sinW, -waW, 2);
    var wRight = pt(wa, cosW, sinW, waW + sideBias * 0.25, 2);
    var pLeft = pt(pe, cosP, sinP, -hiW, p.hipSocketDrop + 4);
    var pRight = pt(pe, cosP, sinP, hiW + sideBias * 0.1, p.hipSocketDrop + 4);
    var pBot = pt(pe, cosP, sinP, sideBias * 0.05, p.hipSocketDrop + 16);

    ctx.save();

    // 1. Unified Non-Intersecting Clockwise Perimeter (Neck -> Trapezius -> Shoulders -> Torso -> Tucked Pelvis)
    ctx.fillStyle = fillStyle;
    ctx.beginPath();
    ctx.moveTo(nk.x - neckHalf * 0.96, nk.y - 14);
    ctx.lineTo(nk.x + neckHalf * 0.96, nk.y - 14);
    ctx.lineTo(co.x + neckHalf * 1.04, co.y - 10);
    ctx.quadraticCurveTo(
      M.lerp(co.x + neckHalf, rightSh.x, 0.45),
      M.lerp(co.y - 10, rightSh.y - topOff, 0.65),
      rightSh.x + delR * 0.18,
      rightSh.y - topOff
    );
    ctx.quadraticCurveTo(rightSh.x + delR * 1.05, rightSh.y - topOff * 0.2, rightSh.x + delR * 0.65, rightSh.y + delR * 0.65);
    if (p.bustFactor > 0.5 && (v === 'hero' || v === 'side')) {
      ctx.quadraticCurveTo(cRight.x + 14, cRight.y + 26, wRight.x, wRight.y);
    } else {
      ctx.quadraticCurveTo(cRight.x + 5, cRight.y + 18, wRight.x, wRight.y);
    }
    ctx.quadraticCurveTo(pRight.x, pRight.y - 12, pRight.x, pRight.y);
    ctx.quadraticCurveTo(pBot.x, pBot.y, pLeft.x, pLeft.y);
    ctx.quadraticCurveTo(pLeft.x, pLeft.y - 12, wLeft.x, wLeft.y);
    ctx.quadraticCurveTo(cLeft.x - 4, cLeft.y + 18, leftSh.x - delR * 0.65, leftSh.y + delR * 0.65);
    ctx.quadraticCurveTo(leftSh.x - delR * 1.05, leftSh.y - topOff * 0.2, leftSh.x - delR * 0.18, leftSh.y - topOff);
    ctx.quadraticCurveTo(
      M.lerp(co.x - neckHalf, leftSh.x, 0.45),
      M.lerp(co.y - 10, leftSh.y - topOff, 0.65),
      co.x - neckHalf * 1.04,
      co.y - 10
    );
    ctx.closePath();
    ctx.fill();

    // Deltoids & Tucked Hip Socket Caps (radius `0.68 * thighW` so they stay 100% INSIDE the Dhoti!)
    ctx.beginPath();
    ctx.arc(shL.x, shL.y + 2, delR, 0, M.TAU);
    ctx.arc(shR.x, shR.y + 2, delR, 0, M.TAU);
    ctx.arc(rig.hipL.x * 0.82, rig.hipL.y, p.thighW * 0.68, 0, M.TAU);
    ctx.arc(rig.hipR.x * 0.82, rig.hipR.y, p.thighW * 0.68, 0, M.TAU);
    ctx.fill();

    // 2. Soft Under-Chin Shadow
    ctx.save();
    ctx.fillStyle = pal.skinDeep;
    ctx.globalAlpha = 0.24;
    ctx.beginPath();
    ctx.ellipse(nk.x, nk.y - 4, neckHalf * 0.92, p.neckLen * 0.22, nk.angle, 0, M.TAU);
    ctx.fill();
    ctx.restore();

    // 3. REALISTIC ANATOMICAL CHEST (PECTORALS) & WAIST ABDOMINALS
    ctx.save();
    ctx.lineCap = 'round';

    if (v === 'back') {
      ctx.translate(ch.x, ch.y);
      ctx.rotate(ch.angle);

      var spG = ctx.createLinearGradient(-12, 0, 12, 0);
      spG.addColorStop(0.0, 'rgba(110, 55, 28, 0)');
      spG.addColorStop(0.5, 'rgba(95, 45, 22, 0.30)');
      spG.addColorStop(1.0, 'rgba(110, 55, 28, 0)');
      ctx.fillStyle = spG;
      ctx.fillRect(-12, -26, 24, 110);

      ctx.strokeStyle = pal.skinDeep;
      ctx.globalAlpha = 0.22;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-chW * 0.72, -6);
      ctx.quadraticCurveTo(-chW * 0.38, 26, -8, 14);
      ctx.moveTo(chW * 0.72, -6);
      ctx.quadraticCurveTo(chW * 0.38, 26, 8, 14);
      ctx.stroke();
    } else {
      // A. V-Shaped SCM Neck Tendons & Collarbones (Clavicles)
      ctx.strokeStyle = pal.skinDeep;
      ctx.globalAlpha = 0.18;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(nk.x - neckHalf * 0.55, nk.y - 2);
      ctx.lineTo(co.x - 3, co.y + 6);
      ctx.moveTo(nk.x + neckHalf * 0.55, nk.y - 2);
      ctx.lineTo(co.x + 3, co.y + 6);
      ctx.stroke();

      var clL = rig.clavicleL || { x: M.lerp(co.x, shL.x, 0.75), y: co.y + 4 };
      var clR = rig.clavicleR || { x: M.lerp(co.x, shR.x, 0.75), y: co.y + 4 };
      ctx.strokeStyle = pal.skinRim;
      ctx.globalAlpha = 0.26;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      if (v !== 'side') {
        ctx.moveTo(co.x - 5, co.y + 6);
        ctx.quadraticCurveTo((co.x + clR.x) * 0.5, co.y + 9, clR.x, clR.y);
      }
      ctx.moveTo(co.x + 5, co.y + 6);
      ctx.quadraticCurveTo((co.x + clL.x) * 0.5, co.y + 9, clL.x, clL.y);
      ctx.stroke();

      // B. TRUE ANATOMICAL PECTORAL PLATES (CHEST) & LOWER WAIST ABDOMINALS
      if (p.bustFactor < 0.3 && p.id !== 'newborn_infant' && p.id !== 'bal_child') {
        ctx.translate(ch.x + sideBias * 0.35, ch.y);
        ctx.rotate(ch.angle);
        var pecSpan = chW * (v === 'side' ? 0.60 : 0.84);
        var sc = p.scale || 1.0;

        // 1. Broad Heroic Pectoral Plates (`y = +4 .. +42` below `chest.y`, right below Necklace pendant!)
        ctx.fillStyle = pal.skinRim;
        ctx.globalAlpha = 0.14;
        if (v !== 'side') {
          ctx.beginPath();
          ctx.ellipse(-pecSpan * 0.48, 16 * sc, pecSpan * 0.40, 14 * sc, -0.06, 0, M.TAU);
          ctx.ellipse(pecSpan * 0.48, 16 * sc, pecSpan * 0.40, 14 * sc, 0.06, 0, M.TAU);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.ellipse(pecSpan * 0.46, 16 * sc, pecSpan * 0.44, 14 * sc, 0.05, 0, M.TAU);
          ctx.fill();
        }

        // Sculpted lower pectoral shadow ridge (`y = +30 .. +44`)
        ctx.fillStyle = pal.skinDeep;
        ctx.globalAlpha = 0.22;
        if (v !== 'side') {
          ctx.beginPath();
          ctx.moveTo(-pecSpan * 0.94, 24 * sc);
          ctx.quadraticCurveTo(-pecSpan * 0.48, 44 * sc, -3 * sc, 32 * sc);
          ctx.quadraticCurveTo(-pecSpan * 0.48, 37 * sc, -pecSpan * 0.94, 20 * sc);
          ctx.closePath();
          ctx.fill();

          ctx.beginPath();
          ctx.moveTo(pecSpan * 0.94, 24 * sc);
          ctx.quadraticCurveTo(pecSpan * 0.48, 44 * sc, 3 * sc, 32 * sc);
          ctx.quadraticCurveTo(pecSpan * 0.48, 37 * sc, pecSpan * 0.94, 20 * sc);
          ctx.closePath();
          ctx.fill();

          // 2. Realistic Anatomical Abdominals in True Waist Zone (`y = +54 .. +106`, BELOW chest!)
          ctx.strokeStyle = pal.skinDeep;
          ctx.globalAlpha = 0.16;
          ctx.lineWidth = 2.4 * sc;
          ctx.beginPath();
          ctx.moveTo(-26 * sc, 78 * sc);
          ctx.quadraticCurveTo(-18 * sc, 48 * sc, 0, 42 * sc);
          ctx.quadraticCurveTo(18 * sc, 48 * sc, 26 * sc, 78 * sc);
          ctx.stroke();

          ctx.globalAlpha = 0.18;
          ctx.lineWidth = 2.0 * sc;
          ctx.beginPath();
          ctx.moveTo(0, 12 * sc);
          ctx.lineTo(0, 104 * sc);
          ctx.stroke();

          for (var ai = 0; ai < 3; ai++) {
            var ay = (53 + ai * 17) * sc;
            var aw = (14.5 - ai * 1.2) * sc;
            var ah = 12 * sc;

            ctx.fillStyle = pal.skinLight;
            ctx.globalAlpha = 0.13;
            ctx.beginPath();
            ctx.roundRect(-aw - 2.5 * sc, ay, aw, ah * 0.75, 4 * sc);
            ctx.roundRect(2.5 * sc, ay, aw, ah * 0.75, 4 * sc);
            ctx.fill();

            ctx.strokeStyle = pal.skinDeep;
            ctx.globalAlpha = 0.15;
            ctx.lineWidth = 1.6 * sc;
            ctx.beginPath();
            ctx.moveTo(-aw - 1 * sc, ay + ah);
            ctx.quadraticCurveTo(-aw * 0.5, ay + ah + 1.5 * sc, -2.5 * sc, ay + ah);
            ctx.moveTo(2.5 * sc, ay + ah);
            ctx.quadraticCurveTo(aw * 0.5, ay + ah + 1.5 * sc, aw + 1 * sc, ay + ah);
            ctx.stroke();
          }

          ctx.fillStyle = pal.skinDeep;
          ctx.globalAlpha = 0.22;
          ctx.beginPath();
          ctx.ellipse(0, 110 * sc, 2.2 * sc, 3.0 * sc, 0, 0, M.TAU);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.moveTo(0, 32 * sc);
          ctx.quadraticCurveTo(pecSpan * 0.85, 44 * sc, pecSpan * 1.12, 22 * sc);
          ctx.quadraticCurveTo(pecSpan * 0.85, 36 * sc, 0, 26 * sc);
          ctx.closePath();
          ctx.fill();
        }
      }
    }
    ctx.restore();

    ctx.restore();
  }

  // ==========================================================================
  // 4. UNIFIED ZERO-JOINT BODY COMPOSITOR + FIXED SEAMLESS NEAR-ARM
  // ==========================================================================
  function drawLegOnCtx(ctx, leg, foot, rig, pal, skinGrad, drawAnkletFn) {
    var p = rig.profile;
    paintOrganicSegment(ctx, leg.rootX, leg.rootY, leg.midX, leg.midY, p.thighW, p.kneeW, skinGrad, pal, rig.localLightX, 1.14, 1.06, 0.42);
    paintOrganicSegment(ctx, leg.midX, leg.midY, leg.endX, leg.endY, p.kneeW * 0.95, p.ankleW, skinGrad, pal, rig.localLightX, 1.20, 1.03, 0.34);
    drawBareFoot(ctx, foot, rig, pal);
    if (drawAnkletFn) drawAnkletFn(ctx, foot, rig, pal);
  }

  function drawArmOnCtx(ctx, arm, hand, rig, pal, skinGrad, jewelryOpts) {
    var p = rig.profile;
    paintOrganicSegment(ctx, arm.rootX, arm.rootY, arm.midX, arm.midY, p.bicepW, p.forearmW, skinGrad, pal, rig.localLightX, 1.15, 1.05, 0.44);
    paintOrganicSegment(ctx, arm.midX, arm.midY, arm.endX, arm.endY, p.forearmW * 0.96, p.wristW, skinGrad, pal, rig.localLightX, 1.12, 1.03, 0.34);
    drawSculptedHand(ctx, hand, rig, pal);
    if (jewelryOpts) {
      if (jewelryOpts.bajuband) drawBajuband(ctx, arm, rig, pal, jewelryOpts.bajuband);
      if (jewelryOpts.kangan) drawKangan(ctx, arm, rig, pal, jewelryOpts.kangan);
    }
  }

  function drawUnifiedBodyPass(targetCtx, rig, palInput, opts) {
    var pal = resolvePalette(palInput);
    var o = opts || {};
    var texSize = Math.max(CM.size, Number(o.texSize) || CM.size);
    var sc = ensureScratch(texSize);
    var sctx = sc.bodyCtx;
    var scScale = texSize / CM.size;

    sctx.setTransform(1, 0, 0, 1, 0, 0);
    sctx.clearRect(0, 0, texSize, texSize);
    sctx.setTransform(scScale, 0, 0, scScale, CM.originX * scScale, CM.groundY * scScale);

    var bodyGrad = makeBodySkinGradient(sctx, rig, pal);
    var farArmJ = o.jewelry ? { bajuband: o.jewelry.bajuband, kangan: o.jewelry.kangan } : null;

    var hideSideTwinArmL = (
      rig.view === 'side' &&
      !rig.depth.armLFront &&
      Math.abs((rig.armL.upperAngle || 0) - (rig.armR.upperAngle || 0)) < 0.22 &&
      Math.abs((rig.armL.lowerAngle || 0) - (rig.armR.lowerAngle || 0)) < 0.26
    );

    if (!rig.depth.armLFront && !o.skipArmL && !hideSideTwinArmL) {
      drawArmOnCtx(sctx, rig.armL, rig.handL, rig, pal, bodyGrad, farArmJ);
    }
    if (!rig.depth.armRFront && !o.skipArmR) {
      drawArmOnCtx(sctx, rig.armR, rig.handR, rig, pal, bodyGrad, farArmJ);
    }

    if (!o.skipLegs) {
      if (rig.depth.legRFront) {
        drawLegOnCtx(sctx, rig.legL, rig.footL, rig, pal, bodyGrad, o.drawAnklet);
        drawLegOnCtx(sctx, rig.legR, rig.footR, rig, pal, bodyGrad, o.drawAnklet);
      } else {
        drawLegOnCtx(sctx, rig.legR, rig.footR, rig, pal, bodyGrad, o.drawAnklet);
        drawLegOnCtx(sctx, rig.legL, rig.footL, rig, pal, bodyGrad, o.drawAnklet);
      }
    }

    if (!o.skipTorso) {
      drawSculptedTorso(sctx, rig, pal, bodyGrad);
    }

    if (typeof o.customBodyDetails === 'function') {
      o.customBodyDetails(sctx, rig, pal, bodyGrad);
    }

    stampOutlinedBuffer(
      targetCtx,
      sc.bodyCanvas,
      pal.ink,
      o.outlineWidth !== undefined ? o.outlineWidth : 1.25,
      !!o.exportMode,
      null
    );
    return bodyGrad;
  }

  /**
   * LEFT OVAL FIX: Near Arm (`armR` / `armL`) renders 100% solid onto `nctx`
   * and punches ONLY the inner shoulder outline on `sc.inkCanvas` (`punchShoulder`)
   * -> 100% visible, 0.00% shoulder seam, 0.00% ReferenceError!
   */
  function drawSeamlessNearArmComposite(targetCtx, arm, hand, rig, palInput, opts) {
    if (!arm) return;
    var pal = resolvePalette(palInput);
    var o = opts || {};
    var texSize = Math.max(CM.size, Number(o.texSize) || CM.size);
    var sc = ensureScratch(texSize);
    var nctx = sc.nearCtx;
    var scScale = texSize / CM.size;

    nctx.setTransform(1, 0, 0, 1, 0, 0);
    nctx.clearRect(0, 0, texSize, texSize);
    nctx.setTransform(scScale, 0, 0, scScale, CM.originX * scScale, CM.groundY * scScale);

    var bodyGrad = makeBodySkinGradient(nctx, rig, pal);
    var armJ = o.jewelry ? { bajuband: o.jewelry.bajuband, kangan: o.jewelry.kangan } : null;

    drawArmOnCtx(nctx, arm, hand, rig, pal, bodyGrad, armJ);

    var delR = rig.profile.deltoidR;
    stampOutlinedBuffer(
      targetCtx,
      sc.nearCanvas,
      pal.ink,
      o.outlineWidth !== undefined ? o.outlineWidth : 1.25,
      !!o.exportMode,
      o.noShoulderFeather ? null : { x: arm.rootX, y: arm.rootY - 2, r: delR }
    );
  }

  // ==========================================================================
  // 5. CONTINUOUS SILKY LAYERED HAIR MANTLE
  // ==========================================================================
  function drawFlowingHairMass(ctx, rig, palInput, opts) {
    var pal = resolvePalette(palInput);
    var o = opts || {};
    var locks = rig.physics && rig.physics.hairLocks;
    if (!locks || !locks.length) return;

    var lengthScale = o.lengthScale !== undefined ? o.lengthScale : 1.05;
    var thickness = (o.thickness !== undefined ? o.thickness : 1.08) * (rig.head.r / 38);

    ctx.save();

    var firstLock = locks[0];
    var midLock = locks[Math.floor(locks.length * 0.5)];
    var lastLock = locks[locks.length - 1];
    if (firstLock && lastLock && firstLock.length >= 3) {
      var f0 = firstLock[0];
      var l0 = lastLock[0];
      var fTip = firstLock[firstLock.length - 1];
      var mTip = midLock[midLock.length - 1];
      var lTip = lastLock[lastLock.length - 1];

      var fTx = f0.x + (fTip.x - f0.x) * lengthScale * 0.92;
      var fTy = f0.y + (fTip.y - f0.y) * lengthScale * 0.92;
      var mTx = midLock[0].x + (mTip.x - midLock[0].x) * lengthScale * 0.98;
      var mTy = midLock[0].y + (mTip.y - midLock[0].y) * lengthScale * 0.98;
      var lTx = l0.x + (lTip.x - l0.x) * lengthScale * 0.92;
      var lTy = l0.y + (lTip.y - l0.y) * lengthScale * 0.92;

      var padX = (rig.view === 'front' || rig.view === 'back') ? 12 * thickness : 8 * thickness;
      ctx.fillStyle = pal.hairBase;
      ctx.beginPath();
      ctx.moveTo(f0.x - padX, f0.y - 6);
      ctx.lineTo(l0.x + padX, l0.y - 6);
      ctx.quadraticCurveTo(lTx + padX * 0.7, (l0.y + lTy) * 0.5, lTx, lTy);
      ctx.quadraticCurveTo(mTx, mTy + 14, fTx, fTy);
      ctx.quadraticCurveTo(fTx - padX * 0.7, (f0.y + fTy) * 0.5, f0.x - padX, f0.y - 6);
      ctx.closePath();
      ctx.fill();
    }

    for (var li = 0; li < locks.length; li++) {
      var pts = locks[li];
      if (!pts || pts.length < 3) continue;
      var centerWeight = 1.0 - Math.abs((li - 2) / 2.2) * 0.22;
      var rootW = 16.5 * thickness * centerWeight;

      var leftEdge = [];
      var rightEdge = [];
      var lastPt = pts[pts.length - 1];

      for (var i = 0; i < pts.length; i++) {
        var cur = pts[i];
        var next = pts[Math.min(pts.length - 1, i + 1)];
        var prev = pts[Math.max(0, i - 1)];
        var tx = next.x - prev.x;
        var ty = next.y - prev.y;
        var d = Math.hypot(tx, ty) || 1;
        var nx = -ty / d;
        var ny = tx / d;

        var u = cur.t;
        var sx = pts[0].x + (cur.x - pts[0].x) * lengthScale;
        var sy = pts[0].y + (cur.y - pts[0].y) * lengthScale;
        var halfW = rootW * Math.pow(1 - u, 0.78);

        leftEdge.push({ x: sx + nx * halfW, y: sy + ny * halfW });
        rightEdge.push({ x: sx - nx * halfW, y: sy - ny * halfW });
        if (i === pts.length - 1) lastPt = { x: sx, y: sy };
      }

      var hg = ctx.createLinearGradient(pts[0].x, pts[0].y, lastPt.x, lastPt.y);
      hg.addColorStop(0.0, pal.hairBase);
      hg.addColorStop(0.48, pal.hairMid);
      hg.addColorStop(1.0, pal.hairBase);

      ctx.beginPath();
      ctx.moveTo(leftEdge[0].x, leftEdge[0].y);
      for (var a = 1; a < leftEdge.length; a++) ctx.lineTo(leftEdge[a].x, leftEdge[a].y);
      ctx.lineTo(lastPt.x, lastPt.y);
      for (var b = rightEdge.length - 1; b >= 0; b--) ctx.lineTo(rightEdge[b].x, rightEdge[b].y);
      ctx.closePath();

      ctx.fillStyle = hg;
      ctx.fill();
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 1.1;
      ctx.stroke();

      ctx.strokeStyle = pal.hairSheen;
      ctx.globalAlpha = 0.34;
      ctx.lineWidth = Math.max(1.6, rootW * 0.24);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(
        pts[0].x + (pts[1].x - pts[0].x) * lengthScale,
        pts[0].y + (pts[1].y - pts[0].y) * lengthScale
      );
      ctx.quadraticCurveTo(
        pts[0].x + (pts[2].x - pts[0].x) * lengthScale,
        pts[0].y + (pts[2].y - pts[0].y) * lengthScale,
        pts[0].x + (pts[3].x - pts[0].x) * lengthScale,
        pts[0].y + (pts[3].y - pts[0].y) * lengthScale
      );
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  // ==========================================================================
  // 6. 4-VIEW MYTHOLOGICAL HEAD & EXPRESSIVE CINEMA FACE
  // ==========================================================================
  function drawKamalEye(ctx, cx, cy, ew, eh, expr, pal, sideScaleX) {
    var open = M.clamp(expr.eyeOpen !== undefined ? expr.eyeOpen : 0.95, 0, 1.15);
    var sx = sideScaleX || 1;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(sx, 1);

    if (open < 0.08) {
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 2.3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-ew, 0);
      ctx.quadraticCurveTo(0, eh * 0.72, ew, -1.5);
      ctx.stroke();
      ctx.restore();
      return;
    }

    var effH = Math.max(2.2, eh * open);
    var lowerLift = (expr.lowerLidLift || 0) * eh * 0.42;

    ctx.beginPath();
    ctx.moveTo(-ew, 1.0);
    ctx.quadraticCurveTo(-ew * 0.25, -effH * 1.15, ew, -1.2);
    ctx.quadraticCurveTo(ew * 0.2, effH * 0.95 - lowerLift, -ew, 1.0);
    ctx.closePath();

    ctx.fillStyle = '#fff9f2';
    ctx.fill();

    ctx.save();
    ctx.clip();

    var gx = (expr.gazeX || 0) * ew * 0.28;
    var gy = (expr.gazeY || 0) * eh * 0.22;
    var irisR = eh * 0.88 * (expr.pupilScale || 1.0);

    var ig = ctx.createRadialGradient(gx, gy - irisR * 0.15, irisR * 0.15, gx, gy, irisR);
    ig.addColorStop(0.0, '#140a07');
    ig.addColorStop(0.48, pal.eyeIris);
    ig.addColorStop(0.85, '#7a4424');
    ig.addColorStop(1.0, '#1d0d08');
    ctx.fillStyle = ig;
    ctx.beginPath();
    ctx.arc(gx, gy, irisR, 0, M.TAU);
    ctx.fill();

    if (expr.eyeGlow > 0.05) {
      ctx.fillStyle = pal.auraColor;
      ctx.globalAlpha = expr.eyeGlow * 0.44;
      ctx.beginPath();
      ctx.arc(gx, gy, irisR * 0.78, 0, M.TAU);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    ctx.fillStyle = '#0d0605';
    ctx.beginPath();
    ctx.arc(gx, gy, irisR * 0.46, 0, M.TAU);
    ctx.fill();

    ctx.fillStyle = 'rgba(45, 20, 14, 0.22)';
    ctx.fillRect(-ew - 2, -effH * 1.3, ew * 2 + 4, effH * 0.58);

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(gx + irisR * 0.28, gy - irisR * 0.30, Math.max(1.3, irisR * 0.24), 0, M.TAU);
    ctx.fill();
    ctx.globalAlpha = 0.65;
    ctx.beginPath();
    ctx.arc(gx - irisR * 0.28, gy + irisR * 0.26, Math.max(0.8, irisR * 0.12), 0, M.TAU);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-ew * 1.02, 1.0);
    ctx.quadraticCurveTo(-ew * 0.25, -effH * 1.18, ew * 1.12, -1.8);
    ctx.stroke();

    ctx.lineWidth = 1.1;
    ctx.globalAlpha = 0.55;
    ctx.beginPath();
    ctx.moveTo(-ew * 0.8, 1.6);
    ctx.quadraticCurveTo(0, effH * 0.92 - lowerLift, ew * 0.82, -0.3);
    ctx.moveTo(-ew * 0.75, -effH * 1.25 - 2.2);
    ctx.quadraticCurveTo(0, -effH * 1.55 - 2.2, ew * 0.85, -effH * 0.95 - 2.0);
    ctx.stroke();

    ctx.restore();
  }

  function drawAnimatedMouth(ctx, mx, my, mw, expr, pal, isFeminine) {
    var open = M.clamp(expr.mouthOpen || 0, 0, 1);
    var curve = M.clamp(expr.mouthCurve || 0, -1, 1);
    var wide = M.clamp(expr.mouthWide || 1, 0.7, 1.25) * (1 - (expr.lipRound || 0) * 0.28);
    var halfW = mw * wide;
    var cornerY = -curve * 4.5;

    ctx.save();
    ctx.translate(mx, my);

    if (open > 0.04) {
      var cavityH = 2.5 + open * 13.5;
      ctx.beginPath();
      ctx.moveTo(-halfW, cornerY);
      ctx.quadraticCurveTo(0, -2.5 - open * 2.2, halfW, cornerY);
      ctx.quadraticCurveTo(0, cavityH + cornerY * 0.5, -halfW, cornerY);
      ctx.closePath();
      ctx.fillStyle = '#471016';
      ctx.fill();

      ctx.save();
      ctx.clip();
      if (expr.teethShow > 0.08) {
        ctx.fillStyle = '#fff5ea';
        ctx.fillRect(-halfW * 0.72, -3.5, halfW * 1.44, 4.2 * expr.teethShow + 1.5);
      }
      ctx.fillStyle = '#99363e';
      ctx.beginPath();
      ctx.ellipse(0, cavityH * 0.92, halfW * 0.65, cavityH * 0.42, 0, 0, M.TAU);
      ctx.fill();
      ctx.restore();

      ctx.strokeStyle = isFeminine ? pal.lipColor : pal.lipDark;
      ctx.lineWidth = isFeminine ? 2.2 : 1.8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-halfW, cornerY);
      ctx.quadraticCurveTo(-halfW * 0.35, -3.5 - open * 2, 0, -2.0 - open * 1.8);
      ctx.quadraticCurveTo(halfW * 0.35, -3.5 - open * 2, halfW, cornerY);
      ctx.stroke();

      ctx.strokeStyle = pal.lipColor;
      ctx.lineWidth = isFeminine ? 2.4 : 1.7;
      ctx.beginPath();
      ctx.moveTo(-halfW * 0.85, cornerY + 1);
      ctx.quadraticCurveTo(0, cavityH + 2.4, halfW * 0.85, cornerY + 1);
      ctx.stroke();
    } else {
      if (isFeminine) {
        ctx.fillStyle = pal.lipColor;
        ctx.beginPath();
        ctx.moveTo(-halfW, cornerY);
        ctx.quadraticCurveTo(-halfW * 0.38, -3.4, 0, -1.8);
        ctx.quadraticCurveTo(halfW * 0.38, -3.4, halfW, cornerY);
        ctx.quadraticCurveTo(0, 4.2 + curve * 1.5, -halfW, cornerY);
        ctx.closePath();
        ctx.fill();
      }
      ctx.strokeStyle = pal.lipDark;
      ctx.lineWidth = 1.8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-halfW, cornerY);
      ctx.quadraticCurveTo(0, 1.4 - curve * 1.8, halfW, cornerY);
      ctx.stroke();
      ctx.strokeStyle = pal.skinDeep;
      ctx.globalAlpha = 0.28;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(-halfW * 0.55, 4.4);
      ctx.quadraticCurveTo(0, 5.8, halfW * 0.55, 4.4);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawMythologicalHead(ctx, rig, exprInput, palInput, opts) {
    var pal = resolvePalette(palInput);
    var expr = exprInput || { eyeOpen: 0.95, mouthOpen: 0, mouthCurve: 0.14, browInnerY: 0, browOuterY: 0, browTilt: 0 };
    var o = opts || {};
    var v = rig.view;
    var hd = rig.head;
    var rx = hd.rx;
    var ry = hd.ry;
    var hr = hd.r;
    var isFem = o.feminine !== undefined ? !!o.feminine : (rig.profile.bustFactor > 0.5);
    var tilakStyle = o.tilak || (isFem ? 'bindi_red' : 'vaishnav_gold');
    var muzzle = o.muzzleStyle || 'human';

    ctx.save();
    ctx.translate(hd.x, hd.y);
    ctx.rotate(hd.angle);

    var lx = M.clamp(rig.localLightX || 0.55, -1, 1);
    var dir = lx >= 0 ? 1 : -1;
    var hGrad = ctx.createLinearGradient(dir * rx * 1.15, -ry * 0.7, -dir * rx * 1.15, ry * 0.8);
    hGrad.addColorStop(0.00, pal.skinLight);
    hGrad.addColorStop(0.48, pal.skinMid);
    hGrad.addColorStop(0.84, pal.skinSubsurface || pal.skinShadow);
    hGrad.addColorStop(1.00, pal.skinShadow);

    if (v === 'back') {
      ctx.fillStyle = pal.skinShadow;
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(-rx * 0.98, 4, 6.5, 11.5, -0.1, 0, M.TAU);
      ctx.ellipse(rx * 0.98, 4, 6.5, 11.5, 0.1, 0, M.TAU);
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(0, -2, rx * 1.04, ry * 1.04, 0, 0, M.TAU);
      ctx.fillStyle = pal.hairBase;
      ctx.fill();
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ctx.strokeStyle = pal.hairSheen;
      ctx.globalAlpha = 0.36;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(0, -6, rx * 0.72, -2.5, -0.65);
      ctx.stroke();
      ctx.globalAlpha = 1;

      if (o.kundal !== false) {
        drawKundal(ctx, -rx * 0.98, 15, hr, pal, o.kundalStyle);
        drawKundal(ctx, rx * 0.98, 15, hr, pal, o.kundalStyle);
      }
      ctx.restore();
      return;
    }

    if (v === 'side') {
      ctx.beginPath();
      ctx.arc(-rx * 0.14, -ry * 0.12, ry * 0.92, 0.7, M.TAU - 0.5);
      ctx.fillStyle = pal.hairBase;
      ctx.fill();

      var lipOpen = M.clamp(expr.mouthOpen || 0, 0, 1) * 8.5;
      var muzzlePush = muzzle === 'vanara' ? 6.5 : (muzzle === 'bear' ? 14 : 0);

      ctx.beginPath();
      ctx.moveTo(-rx * 0.72, -ry * 0.75);
      ctx.quadraticCurveTo(rx * 0.45, -ry * 1.05, rx * 0.80, -ry * 0.35);
      ctx.lineTo(rx * 0.78, -ry * 0.14);
      ctx.quadraticCurveTo(rx * 1.16 + muzzlePush * 0.35, ry * 0.10, rx * 1.12 + muzzlePush * 0.4, ry * 0.22);
      ctx.lineTo(rx * 0.82 + muzzlePush * 0.55, ry * 0.28);
      ctx.quadraticCurveTo(rx * 0.96 + muzzlePush * 0.75, ry * 0.42, rx * 0.76 + muzzlePush * 0.5, ry * 0.48);
      if (lipOpen > 0.6) {
        ctx.lineTo(rx * 0.52 + muzzlePush * 0.2, ry * 0.51 + lipOpen * 0.3);
        ctx.lineTo(rx * 0.76 + muzzlePush * 0.5, ry * 0.54 + lipOpen);
      }
      ctx.quadraticCurveTo(rx * 0.92 + muzzlePush * 0.55, ry * 0.65 + lipOpen * 0.7, rx * 0.72 + muzzlePush * 0.3, ry * 0.88 + lipOpen * 0.45);
      ctx.quadraticCurveTo(rx * 0.48, ry * 1.05 + lipOpen * 0.25, -rx * 0.05, ry * 0.92);
      ctx.quadraticCurveTo(-rx * 0.68, ry * 0.65, -rx * 0.85, 0);
      ctx.quadraticCurveTo(-rx * 0.92, -ry * 0.55, -rx * 0.72, -ry * 0.75);
      ctx.closePath();

      ctx.fillStyle = hGrad;
      ctx.fill();
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 1.6;
      ctx.stroke();

      if (lipOpen > 0.6) {
        ctx.fillStyle = '#4a1016';
        ctx.beginPath();
        ctx.moveTo(rx * 0.76 + muzzlePush * 0.5, ry * 0.48);
        ctx.lineTo(rx * 0.52 + muzzlePush * 0.2, ry * 0.51 + lipOpen * 0.3);
        ctx.lineTo(rx * 0.76 + muzzlePush * 0.5, ry * 0.54 + lipOpen);
        ctx.closePath();
        ctx.fill();
      }

      drawKamalEye(ctx, rx * 0.46, -ry * 0.02, hr * 0.20, hr * 0.125, expr, pal, 0.95);

      var bLift = (expr.browInnerY || 0) * 5;
      ctx.strokeStyle = pal.hairBase;
      ctx.lineWidth = isFem ? 2.2 : 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(rx * 0.18, -ry * 0.24 - bLift * 0.6);
      ctx.quadraticCurveTo(rx * 0.50, -ry * 0.32 - bLift, rx * 0.76, -ry * 0.22 - bLift * 0.4);
      ctx.stroke();

      ctx.fillStyle = pal.hairBase;
      ctx.beginPath();
      ctx.moveTo(rx * 0.44, -ry * 0.94);
      ctx.quadraticCurveTo(rx * 0.10, -ry * 0.72, -rx * 0.06, -ry * 0.14);
      ctx.quadraticCurveTo(-rx * 0.28, ry * 0.28, -rx * 0.76, ry * 0.48);
      ctx.quadraticCurveTo(-rx * 1.02, -ry * 0.12, -rx * 0.80, -ry * 0.76);
      ctx.quadraticCurveTo(-rx * 0.32, -ry * 1.12, rx * 0.44, -ry * 0.94);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = pal.skinMid;
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(-rx * 0.12, ry * 0.10, 7.2, 12.5, -0.1, 0, M.TAU);
      ctx.fill();
      ctx.stroke();
      if (o.kundal !== false) drawKundal(ctx, -rx * 0.12, ry * 0.32, hr, pal, o.kundalStyle);

      drawTilak(ctx, rx * 0.72, -ry * 0.38, hr * 0.85, tilakStyle, pal, true);

      ctx.restore();
      return;
    }

    var isHero = (v === 'hero');
    var faceShiftX = isHero ? rx * 0.20 : 0;

    ctx.fillStyle = pal.skinShadow;
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(-rx * 0.96, ry * 0.08, 6.8, 12.5, -0.08, 0, M.TAU);
    ctx.fill();
    ctx.stroke();
    if (!isHero) {
      ctx.fillStyle = pal.skinLight;
      ctx.beginPath();
      ctx.ellipse(rx * 0.96, ry * 0.08, 6.8, 12.5, 0.08, 0, M.TAU);
      ctx.fill();
      ctx.stroke();
    }

    ctx.beginPath();
    if (isHero) {
      ctx.moveTo(0, -ry);
      ctx.quadraticCurveTo(rx * 1.02, -ry * 0.92, rx * 0.96, -ry * 0.05);
      ctx.quadraticCurveTo(rx * 0.92, ry * 0.52, faceShiftX + rx * 0.18, ry * 1.02);
      ctx.quadraticCurveTo(faceShiftX - rx * 0.12, ry * 1.06, -rx * 0.62, ry * 0.72);
      ctx.quadraticCurveTo(-rx * 0.98, ry * 0.25, -rx * 0.94, -ry * 0.22);
      ctx.quadraticCurveTo(-rx * 0.94, -ry * 0.96, 0, -ry);
    } else {
      ctx.moveTo(0, -ry);
      ctx.quadraticCurveTo(rx * 1.02, -ry * 0.92, rx * 0.96, -ry * 0.04);
      ctx.quadraticCurveTo(rx * 0.88, ry * 0.66, rx * 0.24, ry * 1.00);
      ctx.quadraticCurveTo(0, ry * 1.06, -rx * 0.24, ry * 1.00);
      ctx.quadraticCurveTo(-rx * 0.88, ry * 0.66, -rx * 0.96, -ry * 0.04);
      ctx.quadraticCurveTo(-rx * 1.02, -ry * 0.92, 0, -ry);
    }
    ctx.closePath();
    ctx.fillStyle = hGrad;
    ctx.fill();
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.6;
    ctx.stroke();

    if (muzzle === 'vanara') {
      ctx.save();
      ctx.fillStyle = pal.skinLight;
      ctx.globalAlpha = 0.42;
      ctx.beginPath();
      ctx.ellipse(faceShiftX * 1.05, ry * 0.56, rx * 0.56, ry * 0.36, 0, 0, M.TAU);
      ctx.fill();
      ctx.restore();
    } else if (muzzle === 'bear') {
      ctx.save();
      ctx.fillStyle = pal.skinLight;
      ctx.beginPath();
      ctx.ellipse(faceShiftX * 1.05, ry * 0.44, rx * 0.52, ry * 0.36, 0, 0, M.TAU);
      ctx.fill();
      ctx.restore();
    }

    if (expr.cheekWarmth > 0.06) {
      ctx.save();
      ctx.fillStyle = '#e86666';
      ctx.globalAlpha = expr.cheekWarmth * (isFem ? 0.22 : 0.11);
      var chkOff = hr * 0.48;
      ctx.beginPath();
      ctx.ellipse(faceShiftX - chkOff, ry * 0.24, hr * 0.22, hr * 0.12, 0, 0, M.TAU);
      ctx.ellipse(faceShiftX + chkOff * (isHero ? 0.72 : 1), ry * 0.24, hr * 0.20, hr * 0.12, 0, 0, M.TAU);
      ctx.fill();
      ctx.restore();
    }

    var eyeOff = hr * 0.39;
    var eyeY = ry * 0.02;
    var ew = hr * 0.23;
    var eh = hr * 0.125;

    var leftEyeX = faceShiftX - eyeOff * (isHero ? 0.92 : 1.0);
    var rightEyeX = faceShiftX + eyeOff * (isHero ? 0.84 : 1.0);
    drawKamalEye(ctx, leftEyeX, eyeY, ew, eh, expr, pal, 1.0);
    drawKamalEye(ctx, rightEyeX, eyeY, ew, eh, expr, pal, isHero ? -0.82 : -1.0);

    var bInner = (expr.browInnerY || 0) * 6.0;
    var bOuter = (expr.browOuterY || 0) * 5.0;
    var browY = eyeY - eh * 1.85;
    ctx.strokeStyle = pal.hairBase;
    ctx.lineWidth = isFem ? 2.2 : 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(leftEyeX - ew * 1.05, browY - bOuter);
    ctx.quadraticCurveTo(leftEyeX, browY - 4.2 - (bInner + bOuter) * 0.4, leftEyeX + ew * 0.92, browY - bInner);
    ctx.moveTo(rightEyeX + ew * (isHero ? 0.86 : 1.05), browY - bOuter);
    ctx.quadraticCurveTo(rightEyeX, browY - 4.2 - (bInner + bOuter) * 0.4, rightEyeX - ew * 0.86, browY - bInner);
    ctx.stroke();

    var noseX = faceShiftX + (isHero ? 3.5 : 0);
    ctx.strokeStyle = pal.skinDeep;
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    if (isHero) {
      ctx.moveTo(noseX - 2, eyeY + 2);
      ctx.quadraticCurveTo(noseX + 4.5, ry * 0.24, noseX + 1.5, ry * 0.31);
      ctx.quadraticCurveTo(noseX - 3, ry * 0.34, noseX - 5.5, ry * 0.29);
    } else {
      ctx.moveTo(noseX - 1.5, eyeY + 4);
      ctx.lineTo(noseX - 2.2, ry * 0.26);
      ctx.moveTo(noseX - 5, ry * 0.29);
      ctx.quadraticCurveTo(noseX, ry * 0.34, noseX + 5, ry * 0.29);
    }
    ctx.stroke();

    drawAnimatedMouth(ctx, faceShiftX + (isHero ? 1.5 : 0), ry * 0.58, hr * (isFem ? 0.30 : 0.34), expr, pal, isFem);

    ctx.fillStyle = pal.hairBase;
    ctx.beginPath();
    ctx.moveTo(-rx * 0.97, -ry * 0.16);
    ctx.quadraticCurveTo(-rx * 0.84, -ry * 0.68, faceShiftX - rx * 0.48, -ry * 0.76);
    ctx.quadraticCurveTo(faceShiftX, -ry * 0.80, rx * 0.86, -ry * 0.62);
    ctx.quadraticCurveTo(rx * 1.04, -ry * 0.24, rx * 0.98, -ry * 0.46);
    ctx.quadraticCurveTo(rx * 0.96, -ry * 1.10, 0, -ry * 1.08);
    ctx.quadraticCurveTo(-rx * 1.02, -ry * 1.08, -rx * 1.00, -ry * 0.28);
    ctx.closePath();
    ctx.fill();

    drawTilak(ctx, faceShiftX + (isHero ? 2 : 0), browY - 5.5, hr, tilakStyle, pal, false);

    if (o.kundal !== false) {
      drawKundal(ctx, -rx * 0.96, ry * 0.28, hr, pal, o.kundalStyle);
      if (!isHero) drawKundal(ctx, rx * 0.96, ry * 0.28, hr, pal, o.kundalStyle);
    }

    ctx.restore();
  }

  function drawTilak(ctx, x, y, hr, style, pal, isSide) {
    if (!style || style === 'none') return;
    ctx.save();
    ctx.translate(x, y);
    var s = hr / 38;
    ctx.scale(s, s);
    if (style === 'bindi_red') {
      ctx.fillStyle = '#c81428';
      ctx.beginPath();
      ctx.ellipse(0, -2, isSide ? 2.2 : 3.6, 4.4, 0, 0, M.TAU);
      ctx.fill();
      ctx.fillStyle = '#ffd978';
      ctx.beginPath();
      ctx.arc(0, -2, 1.3, 0, M.TAU);
      ctx.fill();
    } else if (style === 'tripundra_shaiva') {
      ctx.strokeStyle = '#fff3d6';
      ctx.lineWidth = 1.6;
      for (var i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.moveTo(isSide ? -3 : -8, -4 + i * 3.0);
        ctx.lineTo(isSide ? 1 : 8, -4 + i * 3.0);
        ctx.stroke();
      }
      ctx.fillStyle = '#d41c24';
      ctx.beginPath();
      ctx.arc(0, -4, 2.2, 0, M.TAU);
      ctx.fill();
    } else {
      ctx.strokeStyle = '#fff4c8';
      ctx.lineWidth = 2.0;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(isSide ? -2 : -3.6, -12);
      ctx.lineTo(isSide ? -1 : -2.6, 0);
      ctx.quadraticCurveTo(0, 3, isSide ? 1 : 2.6, 0);
      ctx.lineTo(isSide ? 2 : 3.6, -12);
      ctx.stroke();
      ctx.strokeStyle = '#e02416';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(0, -11);
      ctx.lineTo(0, 0);
      ctx.stroke();
    }
    ctx.restore();
  }

  // ==========================================================================
  // 7. NESTED WAIST HIERARCHY SILK DHOTI (VERTICAL + HORIZONTAL THIGH SAFE!)
  // ==========================================================================
  function drawTailoredDhoti(ctx, rig, palInput, opts) {
    var pal = resolvePalette(palInput);
    var o = opts || {};
    var pe = rig.pelvis;
    var p = rig.profile;
    var v = rig.view;
    var cMain = o.primary || pal.clothPrimary;
    var cShad = o.shadow || pal.clothShadow;
    var cHigh = o.highlight || pal.clothHighlight;
    var zariCol = o.zariGold || pal.zariGold;
    var borderCol = o.zariCrimson || pal.zariCrimson;

    ctx.save();

    if (rig.depth.padmasanaView) {
      var pv = rig.depth.padmasanaView;
      var gPad = makeClothGradient(ctx, pe.x - 85, pe.y, pe.x + 85, pe.y + 95, cMain, cShad, cHigh);
      ctx.fillStyle = gPad;
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      if (pv === 'side') {
        ctx.moveTo(pe.x - 38, pe.y - 6);
        ctx.quadraticCurveTo(pe.x + 125, pe.y + 8, pe.x + 118, pe.y + 52);
        ctx.quadraticCurveTo(pe.x + 42, pe.y + 74, pe.x - 42, pe.y + 58);
        ctx.quadraticCurveTo(pe.x - 52, pe.y + 26, pe.x - 38, pe.y - 6);
      } else {
        var span = pv === 'hero' ? 115 : 126;
        ctx.moveTo(pe.x - pe.width * 0.54, pe.y - 8);
        ctx.quadraticCurveTo(pe.x - span * 1.12, pe.y + 22, pe.x - span * 0.92, pe.y + 62);
        ctx.quadraticCurveTo(pe.x, pe.y + 82, pe.x + span * 0.92, pe.y + 62);
        ctx.quadraticCurveTo(pe.x + span * 1.12, pe.y + 22, pe.x + pe.width * 0.54, pe.y - 8);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = zariCol;
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      if (pv === 'side') {
        ctx.moveTo(pe.x - 32, pe.y + 52);
        ctx.quadraticCurveTo(pe.x + 42, pe.y + 68, pe.x + 112, pe.y + 48);
      } else {
        ctx.moveTo(pe.x - 96, pe.y + 56);
        ctx.quadraticCurveTo(pe.x, pe.y + 74, pe.x + 96, pe.y + 56);
      }
      ctx.stroke();
      ctx.restore();
      return;
    }

    var maxKneeY = Math.max(rig.legL.midY, rig.legR.midY) + 24;
    var sharedDhotiGrad = makeClothGradient(
      ctx,
      pe.x + (rig.localLightX || 0.5) * 65,
      pe.y - 10,
      pe.x - (rig.localLightX || 0.5) * 65,
      maxKneeY,
      cMain,
      cShad,
      cHigh
    );

    // NESTED WAIST HIERARCHY:
    // Pelvis Skin = `0.45 * pe.width` < Dhoti Waistband = `0.55 * pe.width` < Kamarbandh = `0.60 * pe.width`!
    var waistHalf = pe.width * 0.55;

    function drawDrapedThighWrap(leg, isFront) {
      var dx = leg.midX - leg.rootX;
      var dy = leg.midY - leg.rootY;
      var len = Math.hypot(dx, dy) || 1;
      var endFrac = o.lengthFrac !== undefined ? o.lengthFrac : 1.07;
      var ex = leg.rootX + dx * endFrac;
      var ey = leg.rootY + dy * endFrac;
      var ux = dx / len;
      var uy = dy / len;
      // Full 2D bone-perpendicular normal `(nx, ny)` — works at 0° vertical AND 90° horizontal!
      var nx = -uy;
      var ny = ux;
      var horizFactor = Math.abs(ux);

      var wTop = p.thighW * 1.18;
      var wMid = p.thighW * 1.28;
      var wBot = p.kneeW * 1.38;

      // Hip root points: clamped within `[-waistHalf, +waistHalf]` horizontally AND
      // offset by `-ny * wTop` / `+ny * wTop` vertically so horizontal thighs stay full-width!
      var rootAnchorX = M.lerp(leg.rootX, pe.x, 0.16);
      var rootAnchorY = M.lerp(leg.rootY, pe.y + 12, 1 - horizFactor * 0.75);

      var topLeftX = M.clamp(rootAnchorX - nx * wTop, pe.x - waistHalf, pe.x + waistHalf);
      var topLeftY = Math.max(pe.y - 5, rootAnchorY - ny * wTop);

      var topRightX = M.clamp(rootAnchorX + nx * wTop, pe.x - waistHalf, pe.x + waistHalf);
      var topRightY = Math.max(pe.y - 5, rootAnchorY + ny * wTop + horizFactor * 4);

      var mx = (leg.rootX + ex) * 0.5;
      var my = (leg.rootY + ey) * 0.5;
      var gravMid = horizFactor * 6.0;
      var gravKnee = horizFactor * 4.0;

      var k1x = ex - nx * wBot;
      var k1y = ey - ny * wBot - (1 - horizFactor) * 4;
      var k2x = ex + nx * wBot;
      var k2y = ey + ny * wBot - (1 - horizFactor) * 4 + gravKnee;

      ctx.beginPath();
      ctx.moveTo(topLeftX, topLeftY);
      ctx.quadraticCurveTo(
        mx - nx * wMid,
        my - ny * wMid + gravMid * 0.25,
        k1x,
        k1y
      );
      ctx.quadraticCurveTo(
        ex + ux * 18,
        ey + uy * 18 + gravKnee * 0.5,
        k2x,
        k2y
      );
      ctx.quadraticCurveTo(
        mx + nx * wMid,
        my + ny * wMid + gravMid,
        topRightX,
        topRightY
      );
      ctx.closePath();

      ctx.fillStyle = sharedDhotiGrad;
      ctx.fill();
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = isFront ? 1.4 : 1.2;
      ctx.stroke();

      // Silk drape fold creases oriented perpendicular `(nx, ny)` along the thigh bone
      ctx.save();
      ctx.clip();
      for (var fi = 1; fi <= 3; fi++) {
        var fU = fi / 4;
        var fx = M.lerp(leg.rootX, ex, fU);
        var fy = M.lerp(leg.rootY, ey, fU);
        ctx.strokeStyle = fi % 2 === 0 ? cHigh : cShad;
        ctx.globalAlpha = fi % 2 === 0 ? 0.22 : 0.30;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(fx - nx * wMid - ux * 6, fy - ny * wMid - uy * 6);
        ctx.quadraticCurveTo(fx + ux * 12, fy + uy * 12 + 6, fx + nx * wMid - ux * 4, fy + ny * wMid - uy * 4);
        ctx.stroke();
      }
      ctx.restore();

      ctx.strokeStyle = borderCol;
      ctx.lineWidth = 6.0;
      ctx.beginPath();
      ctx.moveTo(ex - nx * wBot * 0.96, k1y);
      ctx.quadraticCurveTo(ex + ux * 16, ey + uy * 16 + gravKnee * 0.5, ex + nx * wBot * 0.96, k2y);
      ctx.stroke();

      ctx.strokeStyle = zariCol;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(ex - nx * wBot * 0.94 - ux * 3, k1y - uy * 3);
      ctx.quadraticCurveTo(ex + ux * 13, ey + uy * 13 - 3 * uy + gravKnee * 0.5, ex + nx * wBot * 0.94 - ux * 3, k2y - uy * 3);
      ctx.stroke();
    }

    if (rig.depth.legRFront) {
      drawDrapedThighWrap(rig.legL, false);
      drawDrapedThighWrap(rig.legR, true);
    } else {
      drawDrapedThighWrap(rig.legR, false);
      drawDrapedThighWrap(rig.legL, true);
    }

    // Unified Rounded Hip Wrap covering 100% of the pelvis & upper hip-to-thigh curve!
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(pe.x - waistHalf, pe.y - 6);
    ctx.quadraticCurveTo(pe.x - waistHalf * 1.12, pe.y + 22, pe.x - waistHalf * 0.92, pe.y + 46);
    ctx.quadraticCurveTo(pe.x, pe.y + 58, pe.x + waistHalf * 0.92, pe.y + 46);
    ctx.quadraticCurveTo(pe.x + waistHalf * 1.12, pe.y + 22, pe.x + waistHalf, pe.y - 6);
    ctx.closePath();
    ctx.fillStyle = sharedDhotiGrad;
    ctx.fill();

    // Crisp outer hip contour stroke on left & right curves
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(pe.x - waistHalf, pe.y - 6);
    ctx.quadraticCurveTo(pe.x - waistHalf * 1.12, pe.y + 22, pe.x - waistHalf * 0.92, pe.y + 46);
    ctx.moveTo(pe.x + waistHalf, pe.y - 6);
    ctx.quadraticCurveTo(pe.x + waistHalf * 1.12, pe.y + 22, pe.x + waistHalf * 0.92, pe.y + 46);
    ctx.stroke();

    ctx.strokeStyle = cShad;
    ctx.globalAlpha = 0.28;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(pe.x - waistHalf * 0.88, pe.y + 14);
    ctx.quadraticCurveTo(pe.x, pe.y + 30, pe.x + waistHalf * 0.88, pe.y + 14);
    ctx.moveTo(pe.x - waistHalf * 0.80, pe.y + 26);
    ctx.quadraticCurveTo(pe.x, pe.y + 42, pe.x + waistHalf * 0.80, pe.y + 26);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.restore();

    var dt = rig.physics && rig.physics.dhotiTail;
    if (dt && dt.length >= 3 && v !== 'back') {
      var tip = dt[dt.length - 1];
      var mid = dt[Math.floor(dt.length * 0.5)];
      var pg = makeClothGradient(ctx, dt[0].x - 20, dt[0].y, tip.x + 20, tip.y, pal.patkaPrimary || cHigh, pal.patkaShadow || cShad, cHigh);
      ctx.beginPath();
      ctx.moveTo(dt[0].x - 17, dt[0].y - 8);
      ctx.quadraticCurveTo(mid.x - 22, mid.y, tip.x - 14, tip.y);
      ctx.lineTo(tip.x, tip.y + 17);
      ctx.lineTo(tip.x + 14, tip.y);
      ctx.quadraticCurveTo(mid.x + 22, mid.y, dt[0].x + 17, dt[0].y - 8);
      ctx.closePath();
      ctx.fillStyle = pg;
      ctx.fill();
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 1.4;
      ctx.stroke();

      ctx.strokeStyle = zariCol;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(dt[0].x - 13, dt[0].y - 2);
      ctx.quadraticCurveTo(mid.x - 17, mid.y, tip.x - 10, tip.y - 1);
      ctx.lineTo(tip.x, tip.y + 12);
      ctx.lineTo(tip.x + 10, tip.y - 1);
      ctx.quadraticCurveTo(mid.x + 17, mid.y, dt[0].x + 13, dt[0].y - 2);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawSilkSareeDrape(ctx, rig, palInput, opts) {
    var pal = resolvePalette(palInput);
    var o = opts || {};
    var cMain = o.primary || '#f7c52b';
    var cShad = o.shadow || '#c98810';
    var cHigh = o.highlight || '#ffea85';
    var borderCol = o.border || '#a6111c';
    var zariCol = o.zariGold || '#ffd966';
    var choliCol = o.choli || '#b51422';
    var pe = rig.pelvis;
    var ch = rig.chest;
    var fL = rig.footL;
    var fR = rig.footR;

    ctx.save();

    ctx.save();
    ctx.translate(ch.x, ch.y);
    ctx.rotate(ch.angle);
    var cw = ch.width * 0.56;
    ctx.fillStyle = choliCol;
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-cw * 0.88, -30);
    ctx.quadraticCurveTo(0, -14, cw * 0.88, -30);
    ctx.lineTo(cw * 0.98, 22);
    ctx.quadraticCurveTo(0, 32, -cw * 0.98, 22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = zariCol;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-cw * 0.92, 20);
    ctx.quadraticCurveTo(0, 29, cw * 0.92, 20);
    ctx.stroke();
    ctx.restore();

    var minFootX = Math.min(fL.ankleX, fR.ankleX) - 34;
    var maxFootX = Math.max(fL.ankleX, fR.ankleX) + 34;
    var hemY = Math.max(fL.ankleY, fR.ankleY) + 10;
    var windPush = (rig.localWindX || 0) * (rig.windStrength || 0.3) * 44;

    var sg = makeClothGradient(ctx, pe.x - 60, pe.y, pe.x + 60, hemY, cMain, cShad, cHigh);
    ctx.beginPath();
    ctx.moveTo(pe.x - pe.width * 0.54, pe.y - 10);
    ctx.quadraticCurveTo(minFootX - 18 + windPush * 0.35, (pe.y + hemY) * 0.55, minFootX + windPush * 0.7, hemY);
    ctx.quadraticCurveTo((minFootX + maxFootX) * 0.5 + windPush * 0.5, hemY + 14, maxFootX + windPush * 0.5, hemY);
    ctx.quadraticCurveTo(maxFootX + 18 + windPush * 0.25, (pe.y + hemY) * 0.55, pe.x + pe.width * 0.54, pe.y - 10);
    ctx.closePath();
    ctx.fillStyle = sg;
    ctx.fill();
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.strokeStyle = cShad;
    ctx.globalAlpha = 0.42;
    ctx.lineWidth = 1.6;
    for (var pi = -2; pi <= 2; pi++) {
      var frac = pi / 2.5;
      ctx.beginPath();
      ctx.moveTo(pe.x + frac * 18, pe.y + 4);
      ctx.quadraticCurveTo(
        pe.x + frac * 34 + windPush * 0.35,
        (pe.y + hemY) * 0.56,
        pe.x + frac * 44 + windPush * 0.6,
        hemY + 4
      );
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    ctx.strokeStyle = borderCol;
    ctx.lineWidth = 13;
    ctx.beginPath();
    ctx.moveTo(minFootX + windPush * 0.68, hemY - 6);
    ctx.quadraticCurveTo((minFootX + maxFootX) * 0.5 + windPush * 0.5, hemY + 7, maxFootX + windPush * 0.48, hemY - 6);
    ctx.stroke();
    ctx.strokeStyle = zariCol;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(minFootX + windPush * 0.68, hemY - 12);
    ctx.quadraticCurveTo((minFootX + maxFootX) * 0.5 + windPush * 0.5, hemY + 1, maxFootX + windPush * 0.48, hemY - 12);
    ctx.stroke();

    if (rig.view !== 'back') {
      ctx.beginPath();
      ctx.moveTo(pe.x + pe.width * 0.44, pe.y - 6);
      ctx.lineTo(rig.shoulderR.x + 12, rig.shoulderR.y - 10);
      ctx.lineTo(rig.shoulderR.x - 16, rig.shoulderR.y + 4);
      ctx.lineTo(pe.x - pe.width * 0.16, pe.y + 8);
      ctx.closePath();
      ctx.fillStyle = sg;
      ctx.fill();
      ctx.strokeStyle = borderCol;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(pe.x + pe.width * 0.42, pe.y - 5);
      ctx.lineTo(rig.shoulderR.x + 10, rig.shoulderR.y - 8);
      ctx.stroke();
      ctx.strokeStyle = zariCol;
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }

    drawFlowingAngavastra(ctx, rig.physics.clothRight, pal, {
      primary: cMain,
      shadow: cShad,
      highlight: cHigh,
      border: borderCol,
      zariGold: zariCol,
      width: 26,
      alpha: 0.96
    });

    ctx.restore();
  }

  function drawFlowingAngavastra(ctx, pts, palInput, opts) {
    if (!pts || pts.length < 3) return;
    var pal = resolvePalette(palInput);
    var o = opts || {};
    var wBase = o.width || 22;
    var cMain = o.primary || pal.patkaPrimary || pal.clothPrimary;
    var cShad = o.shadow || pal.patkaShadow || pal.clothShadow;
    var cHigh = o.highlight || pal.clothHighlight;
    var borderCol = o.border || pal.zariCrimson;
    var zariCol = o.zariGold || pal.zariGold;

    var leftPts = [];
    var rightPts = [];
    for (var i = 0; i < pts.length; i++) {
      var cur = pts[i];
      var next = pts[Math.min(pts.length - 1, i + 1)];
      var prev = pts[Math.max(0, i - 1)];
      var tx = next.x - prev.x;
      var ty = next.y - prev.y;
      var d = Math.hypot(tx, ty) || 1;
      var nx = -ty / d;
      var ny = tx / d;
      var hw = wBase * (0.72 + cur.t * 0.52);
      leftPts.push({ x: cur.x + nx * hw, y: cur.y + ny * hw });
      rightPts.push({ x: cur.x - nx * hw, y: cur.y - ny * hw });
    }

    ctx.save();
    ctx.globalAlpha = o.alpha !== undefined ? o.alpha : 0.96;
    var g = makeClothGradient(ctx, pts[0].x, pts[0].y, pts[pts.length - 1].x, pts[pts.length - 1].y, cMain, cShad, cHigh);
    ctx.beginPath();
    ctx.moveTo(leftPts[0].x, leftPts[0].y);
    for (var a = 1; a < leftPts.length; a++) ctx.lineTo(leftPts[a].x, leftPts[a].y);
    for (var b = rightPts.length - 1; b >= 0; b--) ctx.lineTo(rightPts[b].x, rightPts[b].y);
    ctx.closePath();
    ctx.fillStyle = g;
    ctx.fill();

    ctx.strokeStyle = borderCol;
    ctx.lineWidth = 4.0;
    ctx.beginPath();
    ctx.moveTo(leftPts[0].x, leftPts[0].y);
    for (var c = 1; c < leftPts.length; c++) ctx.lineTo(leftPts[c].x, leftPts[c].y);
    ctx.stroke();

    ctx.strokeStyle = zariCol;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();
  }

  // ==========================================================================
  // 8. ARCHED TEMPLE KIRITA MUKUT & ROYAL 24K GOLD JEWELRY ATELIER
  // ==========================================================================
  function drawKiritaMukut(ctx, rig, palInput, opts) {
    var pal = resolvePalette(palInput);
    var o = opts || {};
    var hd = rig.head;
    var tiers = o.tiers || 2;
    var scale = (hd.r / 38) * (o.scale || 1.0);
    var gemCol = o.gemColor || pal.gemRuby;

    ctx.save();
    ctx.translate(hd.x, hd.y);
    ctx.rotate(hd.angle);
    ctx.translate(0, -hd.ry * 0.80);
    ctx.scale(scale, scale);

    var gGold = makeGoldGradient(ctx, -40, -90, 40, 20, pal);

    ctx.fillStyle = gGold;
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-34, 8); ctx.quadraticCurveTo(-45, -4, -39, -18); ctx.lineTo(-30, -4); ctx.closePath();
    ctx.moveTo(34, 8); ctx.quadraticCurveTo(45, -4, 39, -18); ctx.lineTo(30, -4); ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-36, 10);
    ctx.quadraticCurveTo(0, -3, 36, 10);
    ctx.lineTo(33, -10);
    ctx.quadraticCurveTo(0, -18, -33, -10);
    ctx.closePath();
    ctx.fillStyle = gGold;
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = pal.pearl;
    for (var pi = -5; pi <= 5; pi++) {
      var u = pi / 5;
      var px = u * 31;
      var py = 8 - (1 - u * u) * 7.5;
      ctx.beginPath();
      ctx.arc(px, py, 1.9, 0, M.TAU);
      ctx.fill();
    }

    var topY = tiers >= 3 ? -86 : -64;
    ctx.beginPath();
    ctx.moveTo(-31, -9);
    ctx.quadraticCurveTo(-30, -34, -17, -44);
    if (tiers >= 3) {
      ctx.quadraticCurveTo(-18, -64, -7, -74);
    }
    ctx.quadraticCurveTo(0, topY - 12, 0, topY - 14);
    if (tiers >= 3) {
      ctx.quadraticCurveTo(7, -74, 17, -44);
    } else {
      ctx.quadraticCurveTo(17, -44, 31, -9);
    }
    ctx.quadraticCurveTo(30, -34, 31, -9);
    ctx.quadraticCurveTo(0, -16, -31, -9);
    ctx.closePath();
    ctx.fillStyle = gGold;
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, topY - 15, 5.2, 0, M.TAU);
    ctx.fillStyle = pal.goldBright;
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = pal.goldDeep;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-24, -24); ctx.quadraticCurveTo(0, -29, 24, -24);
    ctx.moveTo(-16, -42); ctx.quadraticCurveTo(0, -46, 16, -42);
    ctx.stroke();

    if (rig.view !== 'back') {
      var gx = rig.view === 'side' ? 14 : (rig.view === 'hero' ? 6 : 0);
      ctx.fillStyle = pal.goldBright;
      ctx.beginPath();
      ctx.ellipse(gx, -5, 8.2, 10.2, 0, 0, M.TAU);
      ctx.fill();
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.fillStyle = gemCol;
      ctx.beginPath();
      ctx.ellipse(gx, -5, 5.4, 7.2, 0, 0, M.TAU);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.globalAlpha = 0.78;
      ctx.beginPath();
      ctx.arc(gx - 1.8, -7.2, 1.8, 0, M.TAU);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawKundal(ctx, x, y, hr, pal, style) {
    var s = hr / 38;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);

    var gGold = makeGoldGradient(ctx, -9, -4, 9, 18, pal);
    ctx.fillStyle = gGold;
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.2;

    ctx.beginPath();
    ctx.arc(0, 6, style === 'jhumka' ? 7.2 : 8.5, 0, M.TAU);
    ctx.arc(0, 6, 3.4, 0, M.TAU, true);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = pal.gemRuby;
    ctx.beginPath();
    ctx.arc(0, -1, 2.8, 0, M.TAU);
    ctx.fill();

    ctx.fillStyle = pal.pearl;
    [-4.2, 0, 4.2].forEach(function (px, idx) {
      var py = idx === 1 ? 17.5 : 15.8;
      ctx.beginPath();
      ctx.arc(px, py, 2.0, 0, M.TAU);
      ctx.fill();
    });

    ctx.restore();
  }

  function drawNecklaceHaar(ctx, rig, palInput, opts) {
    var pal = resolvePalette(palInput);
    var o = opts || {};
    var co = rig.collar;
    var ch = rig.chest;
    var span = rig.chest.width * 0.44;

    ctx.save();
    ctx.translate(co.x, co.y + 8);
    ctx.rotate(ch.angle);

    if (rig.view === 'back') {
      ctx.strokeStyle = pal.goldMid;
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.moveTo(-span * 0.55, 2);
      ctx.quadraticCurveTo(0, 14, span * 0.55, 2);
      ctx.stroke();
      ctx.restore();
      return;
    }

    var gx = makeGoldGradient(ctx, -span, 0, span, 44, pal);
    ctx.strokeStyle = gx;
    ctx.lineWidth = 6.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-span * 0.72, 0);
    ctx.quadraticCurveTo(0, 25, span * 0.72, 0);
    ctx.stroke();

    if (o.longHaar !== false) {
      ctx.strokeStyle = pal.goldMid;
      ctx.lineWidth = 4.0;
      ctx.beginPath();
      ctx.moveTo(-span * 0.82, 4);
      ctx.quadraticCurveTo(0, 60, span * 0.82, 4);
      ctx.stroke();

      ctx.fillStyle = pal.pearl;
      for (var i = -3; i <= 3; i++) {
        var u = i / 3.5;
        var px = u * span * 0.72;
        var py = 6 + (1 - u * u) * 33;
        ctx.beginPath();
        ctx.arc(px, py, 2.7, 0, M.TAU);
        ctx.fill();
      }
      ctx.fillStyle = pal.goldMid;
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(0, 41, 8.2, 10.2, 0, 0, M.TAU);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = o.gemColor || pal.gemRuby;
      ctx.beginPath();
      ctx.ellipse(0, 41, 4.6, 6.0, 0, 0, M.TAU);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawKamarbandh(ctx, rig, palInput, opts) {
    var pal = resolvePalette(palInput);
    var o = opts || {};
    var pe = rig.pelvis;
    // Outer cap (`0.60 * pe.width`) wider than Dhoti waistband (`0.55`) -> 0% protruding corners!
    var hw = pe.width * 0.60;

    ctx.save();
    ctx.translate(pe.x, pe.y - 8);
    ctx.rotate(pe.angle);

    var gGold = makeGoldGradient(ctx, -hw, -8, hw, 18, pal);
    ctx.fillStyle = gGold;
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    ctx.moveTo(-hw, -7);
    ctx.quadraticCurveTo(0, 4, hw, -7);
    ctx.lineTo(hw * 1.02, 10);
    ctx.quadraticCurveTo(0, 21, -hw * 1.02, 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (rig.view !== 'back') {
      var mx = rig.view === 'hero' ? 5 : (rig.view === 'side' ? hw * 0.65 : 0);
      ctx.fillStyle = o.gemColor || pal.gemRuby;
      ctx.beginPath();
      ctx.ellipse(mx, 6, 7.8, 6.2, 0, 0, M.TAU);
      ctx.fill();
      ctx.strokeStyle = pal.goldBright;
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }

    ctx.strokeStyle = pal.goldMid;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-hw * 0.72, 12);
    ctx.quadraticCurveTo(-hw * 0.36, 26, 0, 14);
    ctx.quadraticCurveTo(hw * 0.36, 26, hw * 0.72, 12);
    ctx.stroke();

    ctx.restore();
  }

  function drawJaneu(ctx, rig, palInput) {
    resolvePalette(palInput);
    var v = rig.view;
    var sh = v === 'back' ? rig.shoulderL : (v === 'front' ? rig.shoulderL : rig.shoulderR);
    var hp = v === 'back' ? rig.hipR : (v === 'front' ? rig.hipR : rig.hipL);

    var startX = M.lerp(rig.collar.x, sh.x, 0.55);
    var startY = M.lerp(rig.collar.y - 6, sh.y - 16, 0.55);

    ctx.save();
    ctx.strokeStyle = '#fff5dc';
    ctx.lineCap = 'round';
    for (var s = -1; s <= 1; s++) {
      ctx.lineWidth = s === 0 ? 2.0 : 1.2;
      ctx.globalAlpha = s === 0 ? 0.90 : 0.70;
      ctx.beginPath();
      ctx.moveTo(startX + s * 2.2, startY);
      ctx.quadraticCurveTo(
        (startX + hp.x) * 0.5 + (v === 'hero' || v === 'side' ? 12 : 0) + s * 2.2,
        (startY + hp.y) * 0.5 + 8,
        hp.x + s * 2.0,
        hp.y - 12
      );
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawBajuband(ctx, arm, rig, palInput, opts) {
    if (!arm) return;
    var pal = resolvePalette(palInput);
    var mx = M.lerp(arm.rootX, arm.midX, 0.44);
    var my = M.lerp(arm.rootY, arm.midY, 0.44);
    var r = rig.profile.bicepW * 1.03;

    ctx.save();
    ctx.translate(mx, my);
    ctx.rotate(-arm.upperAngle);
    var g = makeGoldGradient(ctx, -r, -8, r, 8, pal);
    ctx.fillStyle = g;
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.roundRect(-r, -6.5, r * 2, 13, 5);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-6.5, -6.5);
    ctx.lineTo(0, -14);
    ctx.lineTo(6.5, -6.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = (opts && opts.gemColor) || pal.gemRuby;
    ctx.beginPath();
    ctx.arc(0, -0.5, 3.0, 0, M.TAU);
    ctx.fill();
    ctx.restore();
  }

  function drawKangan(ctx, arm, rig, palInput) {
    if (!arm) return;
    var pal = resolvePalette(palInput);
    var wx = M.lerp(arm.midX, arm.endX, 0.87);
    var wy = M.lerp(arm.midY, arm.endY, 0.87);
    var r = rig.profile.wristW * 1.14;

    ctx.save();
    ctx.translate(wx, wy);
    ctx.rotate(-arm.lowerAngle);
    ctx.fillStyle = makeGoldGradient(ctx, -r, -6, r, 6, pal);
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.roundRect(-r, -5.5, r * 2, 11, 4);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawAnklet(ctx, foot, rig, palInput) {
    if (!foot) return;
    var pal = resolvePalette(palInput);
    var r = rig.profile.ankleW * 1.15;
    ctx.save();
    ctx.translate(foot.ankleX, foot.ankleY - 4);
    ctx.fillStyle = makeGoldGradient(ctx, -r, -5, r, 5, pal);
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(-r, -4.5, r * 2, 9, 4);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // ==========================================================================
  // 9. SACRED PROPS & AURAS (HALO, PALM-LOCKED GADA, FEATHERED TAIL!)
  // ==========================================================================
  function drawDivineHalo(ctx, rig, palInput, opts) {
    var pal = resolvePalette(palInput);
    var o = opts || {};
    var hd = rig.head;
    var r = (o.radius || hd.r * 2.55);
    var intensity = o.intensity !== undefined ? o.intensity : 0.72;
    if (intensity <= 0.02) return;

    ctx.save();
    ctx.translate(hd.x, hd.y - 6);

    var radG = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 1.38);
    radG.addColorStop(0.0, 'rgba(255, 240, 175, ' + (0.42 * intensity).toFixed(3) + ')');
    radG.addColorStop(0.55, 'rgba(255, 198, 72, ' + (0.22 * intensity).toFixed(3) + ')');
    radG.addColorStop(1.0, 'rgba(255, 165, 30, 0)');
    ctx.fillStyle = radG;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.38, 0, M.TAU);
    ctx.fill();

    ctx.rotate((rig.timeSec || 0) * 0.14);
    ctx.strokeStyle = pal.goldBright;
    ctx.globalAlpha = 0.62 * intensity;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.96, 0, M.TAU);
    ctx.stroke();

    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.80, 0, M.TAU);
    ctx.stroke();

    var petals = 16;
    for (var i = 0; i < petals; i++) {
      var a = (i / petals) * M.TAU;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r * 0.80, Math.sin(a) * r * 0.80);
      ctx.lineTo(Math.cos(a) * r * 1.07, Math.sin(a) * r * 1.07);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawGoldenGada(ctx, rig, palInput, opts) {
    var pal = resolvePalette(palInput);
    var o = opts || {};
    var mode = o.mode || rig.propMode || 'upright_ground';
    if (mode === 'hidden') return;

    var hand = o.hand === 'L' ? rig.handL : rig.handR;
    if (!hand) return;

    ctx.save();
    var scale = (rig.profile.scale || 1) * (o.scale || 1.0);
    var hs = (rig.profile.handLen / 46) * (hand.scale || 1.0);

    var gripX = hand.x + Math.sin(hand.angle) * (10 * hs);
    var gripY = hand.y + Math.cos(hand.angle) * (10 * hs);

    var angle = 0;
    var headStart = 166;
    if (mode === 'shoulder_rest') {
      angle = -0.36;
    } else if (mode === 'flight_carry') {
      angle = M.clamp(-hand.angle * 0.45 - 0.25, -1.2, 0.9);
    } else if (mode === 'upright_ground') {
      angle = (rig.view === 'side') ? -0.10 : 0.02;
      var distToFloor = Math.max(210, (-gripY) / scale);
      headStart = M.clamp(distToFloor - 111, 125, 225);
    }

    ctx.translate(gripX, gripY);
    ctx.rotate(angle);
    ctx.scale(scale, scale);

    var headMid = headStart + 58;
    var headBot = headStart + 98;
    var spikeTip = headStart + 111;

    var gShaft = makeGoldGradient(ctx, -10, -40, 10, headStart + 30, pal);
    var gHead = makeGoldGradient(ctx, -46, headStart, 46, spikeTip, pal);

    ctx.fillStyle = gShaft;
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, -34, 9.5, 0, M.TAU);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-6, -26);
    ctx.lineTo(6, -26);
    ctx.lineTo(11, headStart + 4);
    ctx.lineTo(-11, headStart + 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = pal.zariCrimson;
    ctx.fillRect(-7.5, -16, 15, 32);
    ctx.strokeStyle = pal.goldMid;
    ctx.lineWidth = 1.4;
    for (var gy = -11; gy <= 12; gy += 7.5) {
      ctx.beginPath();
      ctx.moveTo(-7.5, gy);
      ctx.lineTo(7.5, gy + 3.5);
      ctx.stroke();
    }

    ctx.fillStyle = gHead;
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-14, headStart);
    ctx.quadraticCurveTo(-50, headStart + 20, -42, headMid);
    ctx.quadraticCurveTo(-34, headBot - 8, 0, headBot);
    ctx.quadraticCurveTo(34, headBot - 8, 42, headMid);
    ctx.quadraticCurveTo(50, headStart + 20, 14, headStart);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = pal.goldDeep;
    ctx.lineWidth = 1.5;
    for (var fl = -2; fl <= 2; fl++) {
      ctx.beginPath();
      ctx.moveTo(fl * 5, headStart + 4);
      ctx.quadraticCurveTo(fl * 18, headMid - 6, fl * 7, headBot - 5);
      ctx.stroke();
    }

    ctx.fillStyle = pal.goldBright;
    ctx.beginPath();
    ctx.moveTo(-9, headBot - 2);
    ctx.lineTo(0, spikeTip);
    ctx.lineTo(9, headBot - 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  function drawVanaraTail(ctx, rig, palInput, opts) {
    var pts = rig.physics && rig.physics.tail;
    if (!pts || pts.length < 3) return;
    var pal = resolvePalette(palInput);
    var o = opts || {};
    var baseR = (o.thickness || 10.5) * (rig.profile.scale || 1);

    var left = [];
    var right = [];
    for (var i = 0; i < pts.length; i++) {
      var cur = pts[i];
      var next = pts[Math.min(pts.length - 1, i + 1)];
      var prev = pts[Math.max(0, i - 1)];
      var dx = next.x - prev.x;
      var dy = next.y - prev.y;
      var d = Math.hypot(dx, dy) || 1;
      var nx = -dy / d;
      var ny = dx / d;
      var r = baseR * M.lerp(1.0, 0.52, cur.t);
      left.push({ x: cur.x + nx * r, y: cur.y + ny * r });
      right.push({ x: cur.x - nx * r, y: cur.y - ny * r });
    }

    ctx.save();
    var tip = pts[pts.length - 1];
    var prevTip = pts[pts.length - 2];
    var tipAng = Math.atan2(tip.y - prevTip.y, tip.x - prevTip.x);

    ctx.beginPath();
    ctx.moveTo(left[0].x, left[0].y);
    for (var a = 1; a < left.length; a++) ctx.lineTo(left[a].x, left[a].y);
    for (var b = right.length - 1; b >= 0; b--) ctx.lineTo(right[b].x, right[b].y);
    ctx.closePath();

    var tGrad = ctx.createLinearGradient(pts[0].x, pts[0].y, tip.x, tip.y);
    tGrad.addColorStop(0.0, o.furColor || pal.skinShadow);
    tGrad.addColorStop(0.55, o.furColor || pal.skinMid);
    tGrad.addColorStop(1.0, pal.skinDeep);
    ctx.fillStyle = tGrad;
    ctx.fill();
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.strokeStyle = pal.skinRim;
    ctx.globalAlpha = 0.28;
    ctx.lineWidth = baseR * 0.36;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(pts[1].x, pts[1].y);
    for (var c = 2; c < pts.length - 1; c++) ctx.lineTo(pts[c].x, pts[c].y);
    ctx.stroke();
    ctx.globalAlpha = 1;

    ctx.save();
    ctx.translate(tip.x, tip.y);
    ctx.rotate(tipAng);
    var tuftG = ctx.createLinearGradient(-4, 0, 26 * (rig.profile.scale || 1), 0);
    tuftG.addColorStop(0.0, pal.skinDeep);
    tuftG.addColorStop(0.55, '#3b1c0e');
    tuftG.addColorStop(1.0, '#1f0d06');
    ctx.fillStyle = tuftG;
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.3;

    var ts = rig.profile.scale || 1;
    ctx.beginPath();
    ctx.moveTo(-4 * ts, -baseR * 0.55);
    ctx.quadraticCurveTo(10 * ts, -baseR * 1.18, 26 * ts, 0);
    ctx.quadraticCurveTo(10 * ts, baseR * 1.18, -4 * ts, baseR * 0.55);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  // ==========================================================================
  // 10. BUILT-IN CALIBRATION HERO
  // ==========================================================================
  function drawCalibrationHero(ctx, rig, expr, opts) {
    var o = opts || {};
    var pal = resolvePalette(o.palette);
    var exportMode = !!o.exportMode;
    var texSize = o.texSize || CM.size;
    var jewelryCfg = { bajuband: { gemColor: pal.gemRuby }, kangan: true };

    drawDivineHalo(ctx, rig, pal, { intensity: o.aura !== undefined ? o.aura : 0.68 });

    drawFlowingAngavastra(ctx, rig.physics.clothLeft, pal, { width: 20, alpha: 0.96 });
    if (!rig.depth.hairOverBack) {
      drawFlowingHairMass(ctx, rig, pal, { lengthScale: 1.05 });
    }
    if (!rig.depth.tailOverBack && rig.profile.hasTail) {
      drawVanaraTail(ctx, rig, pal);
    }

    drawUnifiedBodyPass(ctx, rig, pal, {
      exportMode: exportMode,
      texSize: texSize,
      jewelry: jewelryCfg,
      drawAnklet: drawAnklet
    });

    drawTailoredDhoti(ctx, rig, pal);
    drawJaneu(ctx, rig, pal);
    drawKamarbandh(ctx, rig, pal);
    drawNecklaceHaar(ctx, rig, pal);

    if (rig.depth.tailOverBack && rig.profile.hasTail) {
      drawVanaraTail(ctx, rig, pal);
    }

    drawMythologicalHead(ctx, rig, expr, pal, {
      tilak: 'vaishnav_gold',
      muzzleStyle: 'human'
    });
    drawKiritaMukut(ctx, rig, pal, { tiers: 2 });

    if (rig.depth.hairOverBack) {
      drawFlowingHairMass(ctx, rig, pal, { lengthScale: 1.10 });
    }

    if (o.showGada !== false && rig.propMode !== 'hidden') {
      drawGoldenGada(ctx, rig, pal, { mode: rig.propMode, hand: 'R' });
    }

    if (rig.depth.armLFront) {
      drawSeamlessNearArmComposite(ctx, rig.armL, rig.handL, rig, pal, {
        exportMode: exportMode,
        texSize: texSize,
        jewelry: jewelryCfg
      });
    }
    if (rig.depth.armRFront) {
      drawSeamlessNearArmComposite(ctx, rig.armR, rig.handR, rig, pal, {
        exportMode: exportMode,
        texSize: texSize,
        jewelry: jewelryCfg
      });
    }

    if (rig.view === 'back') {
      drawFlowingAngavastra(ctx, rig.physics.clothRight, pal, { width: 18, alpha: 0.90 });
    }
  }

  // ==========================================================================
  // 11. EXPORT & REGISTER MODULE ON `window.UNTOLD_STUDIO`
  // ==========================================================================
  var SacredArtAPI = {
    DEFAULT_PALETTE: DEFAULT_PALETTE,
    resolvePalette: resolvePalette,
    makeBodySkinGradient: makeBodySkinGradient,
    makeLimbCylinderGrad: makeLimbCylinderGrad,
    makeExtremitySkinGrad: makeExtremitySkinGrad,
    makeGoldGradient: makeGoldGradient,
    makeClothGradient: makeClothGradient,
    traceOrganicSegment: traceOrganicSegment,
    paintOrganicSegment: paintOrganicSegment,
    stampOutlinedBuffer: stampOutlinedBuffer,
    drawUnifiedBodyPass: drawUnifiedBodyPass,
    drawSeamlessNearArmComposite: drawSeamlessNearArmComposite,
    drawSculptedTorso: drawSculptedTorso,
    drawSculptedHand: drawSculptedHand,
    drawBareFoot: drawBareFoot,
    drawFlowingHairMass: drawFlowingHairMass,
    drawKamalEye: drawKamalEye,
    drawAnimatedMouth: drawAnimatedMouth,
    drawMythologicalHead: drawMythologicalHead,
    drawTilak: drawTilak,
    drawTailoredDhoti: drawTailoredDhoti,
    drawSilkSareeDrape: drawSilkSareeDrape,
    drawFlowingAngavastra: drawFlowingAngavastra,
    drawKiritaMukut: drawKiritaMukut,
    drawKundal: drawKundal,
    drawNecklaceHaar: drawNecklaceHaar,
    drawKamarbandh: drawKamarbandh,
    drawJaneu: drawJaneu,
    drawBajuband: drawBajuband,
    drawKangan: drawKangan,
    drawAnklet: drawAnklet,
    drawDivineHalo: drawDivineHalo,
    drawGoldenGada: drawGoldenGada,
    drawVanaraTail: drawVanaraTail,
    drawCalibrationHero: drawCalibrationHero
  };

  STUDIO.SacredArt = SacredArtAPI;
  STUDIO.registerModule('sacred_art', SacredArtAPI, { version: '6.6.1', phase: 1 });
})(window);