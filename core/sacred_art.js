/**
 * ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO (v6.2)
 * FILE #5: core/sacred_art.js
 * ----------------------------------------------------------------------------
 * Painted Cinema Art Engine (*The Legend of Hanuman* Standard + 4K Vector Crisp):
 *  1. Dynamic Vector Super-Sampling (`texSize` 960..3072 across all scratch
 *     buffers -> ZERO pixelation at 720p/1080p/2K/4K & 350% close-ups!)
 *  2. Per-Part 3D Cylindrical Volume Shading (Sun Rim -> Lit Crown -> Mid ->
 *     Warm Subsurface Terminator -> Deep Core Shadow -> Cool Ambient Bounce!)
 *     -> 100% consistent golden-bronze skin from Face to Hands to Bare Feet!
 *  3. Sculpted Multi-Curve Muscle Anatomy (Straight muscular neck + SCM tendons,
 *     smooth trapezius, rounded deltoids, 3D-shaded pecs/6-pack abs/obliques,
 *     bulging bicep/forearm & athletic quad/patella/calf curves!)
 *  4. `destination-out` Zero-Seam Near Shoulder Blend + Subtle Cinema Ink (1.1px)
 *  5. Organic Rounded Draped Silk Dhoti (ZERO sharp boxy hip corners!), Opaque
 *     Shaded Angavastra, Valmiki Zari Saree, Carved Temple Mukut (clear Tilak!),
 *     and Reference-Grade Dark-Brush Sweeping Vanara Tail!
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
  // 1. REUSABLE SUPER-SAMPLED SCRATCH BUFFERS (SUPPORTS 960 -> 2048 -> 3072!)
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
    var s = Math.max(512, Math.round(size || CM.size));
    if (_scratch.size === s && _scratch.bodyCanvas) return _scratch;
    _scratch.size = s;

    function resizeOrMake(existing) {
      var c = existing || document.createElement('canvas');
      c.width = s;
      c.height = s;
      return { canvas: c, ctx: c.getContext('2d') };
    }

    var b = resizeOrMake(_scratch.bodyCanvas);
    var k = resizeOrMake(_scratch.inkCanvas);
    var n = resizeOrMake(_scratch.nearCanvas);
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

  /**
   * Stamps subtle exterior-only cinema ink outline + blits full super-sampled
   * painted interior cleanly `1:1` into canonical targetCtx space (Flip-Safe!).
   * Optional `punchCircle` erases shoulder-socket outline on near arm (`0% seam!`).
   */
  function stampOutlinedBuffer(targetCtx, srcCanvas, inkColor, outlinePx, exportMode, punchCircle) {
    var sz = srcCanvas.width;
    var texScale = sz / CM.size;
    var sc = ensureScratch(sz);
    var ik = sc.inkCtx;

    ik.setTransform(1, 0, 0, 1, 0, 0);
    ik.clearRect(0, 0, sz, sz);
    ik.globalCompositeOperation = 'source-over';
    ik.drawImage(srcCanvas, 0, 0);
    ik.globalCompositeOperation = 'source-in';
    ik.fillStyle = inkColor || '#2c130b';
    ik.fillRect(0, 0, sz, sz);

    // Optional Zero-Seam Shoulder Socket Punch (removes ONLY inner shoulder outline!)
    if (punchCircle && punchCircle.r > 0) {
      var px = (CM.originX + punchCircle.x) * texScale;
      var py = (CM.groundY + punchCircle.y) * texScale;
      var pr = punchCircle.r * texScale;
      ik.globalCompositeOperation = 'destination-out';
      var pg = ik.createRadialGradient(px, py, pr * 0.45, px, py, pr);
      pg.addColorStop(0.0, 'rgba(0,0,0,1)');
      pg.addColorStop(0.75, 'rgba(0,0,0,0.95)');
      pg.addColorStop(1.0, 'rgba(0,0,0,0)');
      ik.fillStyle = pg;
      ik.beginPath();
      ik.arc(px, py, pr, 0, M.TAU);
      ik.fill();
    }
    ik.globalCompositeOperation = 'source-over';

    // Subtle refined painted-cinema outline (NEVER thick flat cartoon border!)
    var taps = exportMode ? TAPS_EXPORT : TAPS_PREVIEW;
    var r = outlinePx !== undefined ? outlinePx : 1.15;
    targetCtx.save();
    targetCtx.globalAlpha = 0.84;
    for (var i = 0; i < taps.length; i++) {
      targetCtx.drawImage(
        sc.inkCanvas,
        -CM.originX + taps[i][0] * r,
        -CM.groundY + taps[i][1] * r,
        CM.size,
        CM.size
      );
    }
    targetCtx.globalAlpha = 1.0;
    // Blit crisp full super-sampled interior right on top!
    targetCtx.drawImage(srcCanvas, -CM.originX, -CM.groundY, CM.size, CM.size);
    targetCtx.restore();
  }

  // ==========================================================================
  // 2. CINEMA DIGITAL-PAINTING PALETTE & 3D CYLINDRICAL LIGHTING SHADERS
  // ==========================================================================
  var DEFAULT_PALETTE = {
    skinRim: '#ffdfb8',          // Sun-edge highlight catch
    skinLight: '#dfa06c',        // Lit golden-bronze muscle crown
    skinMid: '#be7644',          // Rich Indian hero warm skin midtone
    skinSubsurface: '#964522',   // Warm terracotta subsurface scatter terminator!
    skinShadow: '#6e3219',       // Sculpted core shadow
    skinDeep: '#4a1f0f',         // Deep crease occlusion
    skinBounce: '#7d5342',       // Subtle cool-ambient sky bounce rim on shadow edge!
    ink: '#2a120a',
    hairBase: '#130e19',
    hairMid: '#241a30',
    hairSheen: '#5c4d73',
    clothPrimary: '#c72a1c',     // Rich royal crimson-vermilion cinema dhoti (Reference vibe!)
    clothShadow: '#6b0d0d',
    clothHighlight: '#ee5c32',
    angavastraMain: '#e8781a',
    angavastraShadow: '#8c3108',
    angavastraHigh: '#ffb54d',
    zariCrimson: '#7a0c16',
    zariGold: '#f7ca54',
    goldBright: '#fff4be',
    goldMid: '#ebb338',
    goldDark: '#9e5f12',
    goldDeep: '#4d2704',
    gemRuby: '#d91939',
    gemEmerald: '#18a86b',
    pearl: '#fff7e8',
    lipColor: '#9e443d',
    lipDark: '#591c1d',
    eyeIris: '#33170b',
    auraColor: '#ffd46b',
    furLight: '#b56d3b',
    furMid: '#7d411d',
    furDark: '#3f1b0b',
    furBrush: '#2e1007'
  };

  function resolvePalette(pal) {
    return Object.assign({}, DEFAULT_PALETTE, pal || {});
  }

  // Horizontal 3D Torso Cylinder Gradient (consistent skin tone from collarbone to waist!)
  function makeBodySkinGradient(ctx, rig, pal) {
    var lx = M.clamp(rig.localLightX || 0.55, -1, 1);
    var dir = lx >= 0 ? 1 : -1;
    var span = Math.max(76, rig.chest.width * 0.62);
    var cx = rig.chest.x;
    var cy = rig.chest.y;
    var g = ctx.createLinearGradient(cx + dir * span, cy - 25, cx - dir * span, cy + 25);
    g.addColorStop(0.00, pal.skinRim);
    g.addColorStop(0.18, pal.skinLight);
    g.addColorStop(0.50, pal.skinMid);
    g.addColorStop(0.76, pal.skinSubsurface);
    g.addColorStop(0.92, pal.skinShadow);
    g.addColorStop(1.00, pal.skinBounce);
    return g;
  }

  // Per-Limb Transverse 3D Cylindrical Volume Gradient -> ZERO Dark Hands/Feet Bug!
  function makeLimbCylinderGrad(ctx, x1, y1, x2, y2, radius, rig, pal) {
    var dx = x2 - x1;
    var dy = y2 - y1;
    var len = Math.hypot(dx, dy) || 1;
    var nx = -dy / len;
    var ny = dx / len;
    var mx = (x1 + x2) * 0.5;
    var my = (y1 + y2) * 0.5;
    var lx = rig.localLightX !== undefined ? rig.localLightX : 0.55;
    var ly = -(rig.lightDirY !== undefined ? rig.lightDirY : 0.65); // canvas Y is inverted up
    var dot = nx * lx + ny * ly;
    var sign = dot >= 0 ? 1 : -1;
    var r = Math.max(10, radius * 1.18);

    var g = ctx.createLinearGradient(
      mx + nx * sign * r, my + ny * sign * r,
      mx - nx * sign * r, my - ny * sign * r
    );
    g.addColorStop(0.00, pal.skinRim);
    g.addColorStop(0.20, pal.skinLight);
    g.addColorStop(0.52, pal.skinMid);
    g.addColorStop(0.77, pal.skinSubsurface);
    g.addColorStop(0.92, pal.skinShadow);
    g.addColorStop(1.00, pal.skinBounce);
    return g;
  }

  // Local Radial/Linear Gradient for Hands & Bare Feet (matches Arm & Leg Luminance 100%!)
  function makeExtremitySkinGrad(ctx, cx, cy, r, rig, pal) {
    var dir = (rig.localLightX || 0.55) >= 0 ? 1 : -1;
    var g = ctx.createLinearGradient(cx + dir * r, cy - r * 0.4, cx - dir * r, cy + r * 0.6);
    g.addColorStop(0.00, pal.skinLight);
    g.addColorStop(0.48, pal.skinMid);
    g.addColorStop(0.84, pal.skinSubsurface);
    g.addColorStop(1.00, pal.skinShadow);
    return g;
  }

  function makeGoldGradient(ctx, x0, y0, x1, y1, pal) {
    var p = pal || DEFAULT_PALETTE;
    var g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0.00, p.goldBright);
    g.addColorStop(0.22, p.goldMid);
    g.addColorStop(0.52, p.goldBright);
    g.addColorStop(0.76, p.goldDark);
    g.addColorStop(1.00, p.goldDeep);
    return g;
  }

  function makeClothGradient(ctx, x0, y0, x1, y1, primary, shadow, highlight) {
    var g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0.00, highlight || primary);
    g.addColorStop(0.38, primary);
    g.addColorStop(0.82, shadow || primary);
    g.addColorStop(1.00, primary); // subtle bounce edge
    return g;
  }

  // ==========================================================================
  // 3. SCULPTED MULTI-CURVE ANATOMICAL MUSCLE LIMBS (ZERO PENCIL TUBES!)
  // ==========================================================================
  /**
   * Traces an organic sculpted muscle limb capsule with outward caps (`anticlockwise=true`)
   * and 2-point cubic Bezier anatomical contours (bicep/tricep, brachioradialis, quad, calf!).
   */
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
    var t1 = bulgeT !== undefined ? bulgeT : 0.34;
    var t2 = Math.min(0.86, t1 + 0.36);

    var p1x = x1 + dx * t1, p1y = y1 + dy * t1;
    var p2x = x1 + dx * t2, p2y = y1 + dy * t2;

    var wA1 = M.lerp(r1, r2, t1) * (bulgeA !== undefined ? bulgeA : 1.16);
    var wA2 = M.lerp(r1, r2, t2) * (0.94 + (bulgeA !== undefined ? (bulgeA - 1) * 0.25 : 0.04));
    var wB1 = M.lerp(r1, r2, t1) * (bulgeB !== undefined ? bulgeB : 1.10);
    var wB2 = M.lerp(r1, r2, t2) * (0.94 + (bulgeB !== undefined ? (bulgeB - 1) * 0.25 : 0.02));

    var a1 = Math.atan2(ny, nx);
    var a2 = a1 + Math.PI;

    ctx.beginPath();
    ctx.arc(x1, y1, r1, a2, a1, true);
    ctx.bezierCurveTo(
      p1x + nx * wA1, p1y + ny * wA1,
      p2x + nx * wA2, p2y + ny * wA2,
      x2 + nx * r2, y2 + ny * r2
    );
    ctx.arc(x2, y2, r2, a1, a2, true);
    ctx.bezierCurveTo(
      p2x - nx * wB2, p2y - ny * wB2,
      p1x - nx * wB1, p1y - ny * wB1,
      x1 - nx * r1, y1 - ny * r1
    );
    ctx.closePath();
  }

  function paintOrganicSegment(ctx, x1, y1, x2, y2, r1, r2, fillStyle, pal, rigOrLightX, bulgeA, bulgeB, bulgeT, muscleKind) {
    var isRig = rigOrLightX && typeof rigOrLightX === 'object';
    var rig = isRig ? rigOrLightX : { localLightX: rigOrLightX || 0.55, lightDirY: 0.65 };
    var grad = makeLimbCylinderGrad(ctx, x1, y1, x2, y2, Math.max(r1, r2), rig, pal);

    traceOrganicSegment(ctx, x1, y1, x2, y2, r1, r2, bulgeA, bulgeB, bulgeT);
    ctx.fillStyle = grad;
    ctx.fill();

    // Soft Painted Muscle-Belly Specular Crown & Sculpted Tendon Shading (ZERO ruler lines!)
    var dx = x2 - x1;
    var dy = y2 - y1;
    var len = Math.hypot(dx, dy);
    if (len > 24 && muscleKind) {
      var ux = dx / len, uy = dy / len;
      var nx = -uy, ny = ux;
      var sideSign = (nx * (rig.localLightX || 0.55)) >= 0 ? 1 : -1;
      var peakT = muscleKind === 'calf' ? 0.32 : (muscleKind === 'forearm' ? 0.30 : 0.42);
      var bx = x1 + dx * peakT + nx * sideSign * (r1 * 0.28);
      var by = y1 + dy * peakT + ny * sideSign * (r1 * 0.28);
      var br = Math.max(10, (r1 + r2) * 0.68);

      ctx.save();
      ctx.clip();
      var mg = ctx.createRadialGradient(bx, by, 1, bx, by, br);
      mg.addColorStop(0.0, 'rgba(255, 224, 182, 0.28)');
      mg.addColorStop(0.55, 'rgba(255, 210, 160, 0.08)');
      mg.addColorStop(1.0, 'rgba(255, 210, 160, 0.0)');
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, M.TAU);
      ctx.fill();

      // Subtle inter-muscular definition cleft (bicep-tricep separation / calf gastrocnemius / quad sweep)
      if (muscleKind === 'bicep' || muscleKind === 'thigh' || muscleKind === 'calf') {
        ctx.strokeStyle = pal.skinDeep;
        ctx.globalAlpha = 0.22;
        ctx.lineWidth = Math.max(1.4, r2 * 0.11);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x1 + dx * 0.22 - nx * sideSign * r1 * 0.15, y1 + dy * 0.22 - ny * sideSign * r1 * 0.15);
        ctx.quadraticCurveTo(
          x1 + dx * 0.50 - nx * sideSign * r1 * 0.08,
          y1 + dy * 0.50 - ny * sideSign * r1 * 0.08,
          x1 + dx * 0.78 - nx * sideSign * r2 * 0.18,
          y1 + dy * 0.78 - ny * sideSign * r2 * 0.18
        );
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // --- Sculpted 5-Finger Indian Cinema Hand (CONSISTENT SKIN TONE + 0% GAP!) -
  function drawSculptedHand(ctx, hand, rig, pal) {
    if (!hand) return;
    var p = rig.profile;
    var hs = (p.handLen / 46) * (hand.scale || 1.0);
    var g = hand.gesture || 'relaxed';
    var dir = (rig.view === 'front' && hand.side === 'R') || (rig.view === 'back' && hand.side === 'L') ? -1 : 1;

    ctx.save();
    ctx.translate(hand.x, hand.y);
    ctx.rotate(-hand.angle);
    ctx.scale(hs * dir, hs);

    var skin = makeExtremitySkinGrad(ctx, 0, 12, 16, rig, pal);
    ctx.fillStyle = skin;

    // Seamless wrist-heel overlap bridge (0% wrist gap!)
    ctx.beginPath();
    ctx.ellipse(0, -3, 11.2, 9.5, 0, 0, M.TAU);
    ctx.fill();

    if (g === 'fist' || g === 'hold_gada') {
      ctx.beginPath();
      ctx.roundRect(-12, -5, 24, 27, 9.5);
      ctx.fill();
      ctx.strokeStyle = pal.skinDeep;
      ctx.globalAlpha = 0.40;
      ctx.lineWidth = 1.3;
      for (var k = -5; k <= 6; k += 5.5) {
        ctx.beginPath();
        ctx.moveTo(k, 8);
        ctx.lineTo(k, 20);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = pal.skinLight;
      ctx.beginPath();
      ctx.ellipse(-5.5, 9, 8.5, 4.8, 0.35, 0, M.TAU);
      ctx.fill();
      ctx.strokeStyle = pal.skinDeep;
      ctx.globalAlpha = 0.34;
      ctx.stroke();
    } else if (g === 'namaste' || g === 'anjali') {
      ctx.beginPath();
      ctx.moveTo(-9, -6);
      ctx.quadraticCurveTo(-11.5, 14, -4, 34);
      ctx.quadraticCurveTo(0, 42, 4, 34);
      ctx.quadraticCurveTo(10.5, 14, 8.5, -6);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = pal.skinShadow;
      ctx.globalAlpha = 0.40;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0, 10);
      ctx.lineTo(0, 35);
      ctx.stroke();
    } else if (g === 'abhaya') {
      ctx.beginPath();
      ctx.ellipse(0, 11, 12.5, 14.5, 0, 0, M.TAU);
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
        paintOrganicSegment(ctx, f.x, f.y, f.x + Math.sin(f.ang) * f.len, f.y + Math.cos(f.ang) * f.len, f.w, f.w * 0.62, skin, pal, rig, 1.0, 1.0, 0.5);
      }
      ctx.strokeStyle = pal.goldMid;
      ctx.globalAlpha = 0.58;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(0, 13, 5.5, 0, M.TAU);
      ctx.stroke();
    } else if (g === 'point') {
      ctx.beginPath();
      ctx.ellipse(0, 10, 10.5, 13, 0, 0, M.TAU);
      ctx.fill();
      paintOrganicSegment(ctx, -8, 10, -15, 22, 3.2, 2.2, skin, pal, rig, 1.0, 1.0, 0.5);
      paintOrganicSegment(ctx, -4, 18, -5, 44, 3.2, 2.0, skin, pal, rig, 1.0, 1.0, 0.5);
      ctx.fillStyle = pal.skinShadow;
      ctx.beginPath();
      ctx.ellipse(4.5, 17, 6.5, 6.5, 0.15, 0, M.TAU);
      ctx.fill();
    } else if (g === 'chin_mudra') {
      ctx.beginPath();
      ctx.ellipse(0, 10, 10.5, 12.5, 0, 0, M.TAU);
      ctx.fill();
      paintOrganicSegment(ctx, 1, 18, 2, 39, 2.9, 1.9, skin, pal, rig, 1.0, 1.0, 0.5);
      paintOrganicSegment(ctx, 5, 17, 9, 36, 2.7, 1.8, skin, pal, rig, 1.0, 1.0, 0.5);
      paintOrganicSegment(ctx, 8.5, 15, 14, 31, 2.4, 1.6, skin, pal, rig, 1.0, 1.0, 0.5);
      ctx.strokeStyle = pal.skinMid;
      ctx.lineWidth = 4.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(-6.5, 21, 6.5, 0, M.TAU);
      ctx.stroke();
    } else {
      var spread = g === 'open_grace' ? 1.35 : 0.95;
      ctx.beginPath();
      ctx.moveTo(-9.5, -6);
      ctx.quadraticCurveTo(-11.5, 9, -8.5, 21);
      ctx.quadraticCurveTo(0, 24.5, 9, 20);
      ctx.quadraticCurveTo(11, 8, 9, -6);
      ctx.closePath();
      ctx.fill();

      var fingers = [
        { x: -8.5, y: 11, len: 16, ang: -0.52 * spread, w: 3.1 },
        { x: -5.5, y: 19, len: 20, ang: -0.10 * spread, w: 2.8 },
        { x: -1.0, y: 20, len: 22.5, ang: 0.02 * spread, w: 2.9 },
        { x: 3.6, y: 19.5, len: 20.5, ang: 0.13 * spread, w: 2.7 },
        { x: 7.5, y: 17.5, len: 16, ang: 0.26 * spread, w: 2.4 }
      ];
      for (var fi = 0; fi < fingers.length; fi++) {
        var fg = fingers[fi];
        paintOrganicSegment(ctx, fg.x, fg.y, fg.x + Math.sin(fg.ang) * fg.len, fg.y + Math.cos(fg.ang) * fg.len, fg.w, fg.w * 0.56, skin, pal, rig, 1.02, 1.02, 0.45);
      }
    }

    ctx.restore();
  }

  // --- Sculpted Barefoot (CONSISTENT GOLDEN-BRONZE SKIN TONE!) --------------
  function drawBareFoot(ctx, foot, rig, pal) {
    if (!foot) return;
    var p = rig.profile;
    var fs = (p.footLen / 66) * (foot.scale || 1.0);
    var v = rig.view;

    ctx.save();
    ctx.translate(foot.ankleX, foot.ankleY);
    ctx.rotate(foot.angle || 0);
    ctx.scale(fs, fs);

    var skin = makeExtremitySkinGrad(ctx, 10, 12, 26, rig, pal);
    ctx.fillStyle = skin;

    if (v === 'front') {
      var sideSign = foot.side === 'R' ? -1 : 1;
      ctx.beginPath();
      ctx.moveTo(-13, -7);
      ctx.quadraticCurveTo(-18, 12, -16, 25);
      ctx.quadraticCurveTo(0, 29, 16, 25);
      ctx.quadraticCurveTo(18, 12, 13, -7);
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
      ctx.moveTo(-11, -8);
      ctx.quadraticCurveTo(-14, 12, -12, 24);
      ctx.quadraticCurveTo(0, 28, 12, 24);
      ctx.quadraticCurveTo(14, 12, 11, -8);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = pal.skinShadow;
      ctx.globalAlpha = 0.35;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.lineTo(0, 14);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(-12, -8);
      ctx.quadraticCurveTo(-19, 10, -14, 24);
      ctx.quadraticCurveTo(-3, 26.5, 8, 23.5);
      ctx.quadraticCurveTo(22, 26.5, 40, 26);
      ctx.quadraticCurveTo(49, 25, 48, 18.5);
      ctx.quadraticCurveTo(45, 13, 35, 13.5);
      ctx.quadraticCurveTo(20, 8, 11, -8);
      ctx.closePath();
      ctx.fill();

      // Subtle instep highlight & toe shadows
      ctx.strokeStyle = pal.skinRim;
      ctx.globalAlpha = 0.30;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(8, 2);
      ctx.quadraticCurveTo(24, 12, 38, 15);
      ctx.stroke();

      ctx.strokeStyle = pal.skinDeep;
      ctx.globalAlpha = 0.32;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(39, 16); ctx.quadraticCurveTo(43, 20, 40, 24.5);
      ctx.moveTo(34, 16.5); ctx.quadraticCurveTo(37, 20, 35, 24.5);
      ctx.stroke();
    }

    ctx.restore();
  }

  // --- Sculpted Muscular Cinema Torso (STRAIGHT NECK + 3D PECS & 6-PACK ABS!)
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
    var waW = wa.width * 0.5;
    var hiW = pe.width * 0.5;
    var shL = rig.shoulderL;
    var shR = rig.shoulderR;
    var delR = p.deltoidR * (v === 'side' ? 0.85 : 0.94);

    ctx.save();
    ctx.fillStyle = fillStyle;

    var cosC = Math.cos(ch.angle), sinC = Math.sin(ch.angle);
    var cosW = Math.cos(wa.angle), sinW = Math.sin(wa.angle);
    var cosP = Math.cos(pe.angle), sinP = Math.sin(pe.angle);

    function pt(center, cosA, sinA, lx, ly) {
      return {
        x: center.x + lx * cosA - ly * sinA,
        y: center.y + lx * sinA + ly * cosA
      };
    }

    var neckHalf = p.neckW * 0.48 * (v === 'side' ? 0.86 : 1.0);
    var sideBias = vg.chestForwardBias || 0;
    var leftSh = shR.x <= shL.x ? shR : shL;
    var rightSh = shR.x <= shL.x ? shL : shR;

    var cLeft = pt(ch, cosC, sinC, -chW + sideBias * 0.22, -2);
    var cRight = pt(ch, cosC, sinC, chW + sideBias * 0.58, -2);
    var wLeft = pt(wa, cosW, sinW, -waW, 2);
    var wRight = pt(wa, cosW, sinW, waW + sideBias * 0.32, 2);
    var pLeft = pt(pe, cosP, sinP, -hiW, p.hipSocketDrop + 12);
    var pRight = pt(pe, cosP, sinP, hiW + sideBias * 0.20, p.hipSocketDrop + 12);
    var pBot = pt(pe, cosP, sinP, sideBias * 0.10, p.hipSocketDrop + 24);

    // REAL MUSCULAR CYLINDRICAL NECK (straight sides down to throat -> smooth trapezius slope -> rounded deltoids!)
    var neckBaseY = co.y - 6;
    ctx.beginPath();
    ctx.moveTo(nk.x - neckHalf, nk.y - 10);
    ctx.lineTo(nk.x + neckHalf, nk.y - 10);
    // Straight muscular neck cylinder down to base of neck!
    ctx.lineTo(co.x + neckHalf * 1.04, neckBaseY);
    // Smooth athletic Trapezius slope into outer right Deltoid
    ctx.quadraticCurveTo(M.lerp(co.x + neckHalf, rightSh.x, 0.55), neckBaseY + 6, rightSh.x + delR * 0.30, rightSh.y - delR * 0.55);
    ctx.quadraticCurveTo(rightSh.x + delR * 0.96, rightSh.y - delR * 0.12, rightSh.x + delR * 0.68, rightSh.y + delR * 0.88);
    // Ribcage / Lats (or feminine bust curve)
    if (p.bustFactor > 0.5 && (v === 'hero' || v === 'side')) {
      ctx.quadraticCurveTo(cRight.x + 15, cRight.y + 18, wRight.x, wRight.y);
    } else {
      ctx.quadraticCurveTo(cRight.x + 6, cRight.y + 16, wRight.x, wRight.y);
    }
    ctx.quadraticCurveTo(pRight.x + (p.bustFactor > 0.5 ? 10 : 2), pRight.y - 16, pRight.x, pRight.y);
    ctx.quadraticCurveTo(pBot.x, pBot.y, pLeft.x, pLeft.y);
    ctx.quadraticCurveTo(pLeft.x - (p.bustFactor > 0.5 ? 10 : 2), pLeft.y - 16, wLeft.x, wLeft.y);
    ctx.quadraticCurveTo(cLeft.x - 6, cLeft.y + 16, leftSh.x - delR * 0.68, leftSh.y + delR * 0.88);
    ctx.quadraticCurveTo(leftSh.x - delR * 0.96, leftSh.y - delR * 0.12, leftSh.x - delR * 0.30, leftSh.y - delR * 0.55);
    ctx.quadraticCurveTo(M.lerp(co.x - neckHalf, leftSh.x, 0.55), neckBaseY + 6, co.x - neckHalf * 1.04, neckBaseY);
    ctx.closePath();
    ctx.fill();

    // Seamless Hip Bridges
    var hipR = p.thighW * 0.92;
    ctx.beginPath();
    ctx.arc(rig.hipL.x, rig.hipL.y, hipR, 0, M.TAU);
    ctx.arc(rig.hipR.x, rig.hipR.y, hipR, 0, M.TAU);
    ctx.fill();

    // ========================================================================
    // 3D PAINTERLY SCULPTED ANATOMY VOLUME SHADING (REFERENCE IMAGE #1 VIBE!)
    // ========================================================================
    ctx.save();
    ctx.clip();

    var lx = M.clamp(rig.localLightX || 0.55, -1, 1);

    // 1. Cast Chin Shadow + Sculpted Neck SCM V-Tendons
    ctx.fillStyle = pal.skinDeep;
    ctx.globalAlpha = 0.44;
    ctx.beginPath();
    ctx.ellipse(nk.x, nk.y + 5, neckHalf * 1.02, p.neckLen * 0.40, nk.angle, 0, M.TAU);
    ctx.fill();

    if (v !== 'back') {
      // Sculpted Sternocleidomastoid (SCM) Neck Tendons + Suprasternal Hollow!
      ctx.strokeStyle = pal.skinShadow;
      ctx.globalAlpha = 0.34;
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(nk.x - neckHalf * 0.72, nk.y + 4);
      ctx.lineTo(co.x - 5, co.y - 2);
      ctx.moveTo(nk.x + neckHalf * 0.72, nk.y + 4);
      ctx.lineTo(co.x + 5, co.y - 2);
      ctx.stroke();

      ctx.fillStyle = pal.skinShadow;
      ctx.globalAlpha = 0.35;
      ctx.beginPath();
      ctx.ellipse(co.x, co.y - 1, 6, 4, 0, 0, M.TAU);
      ctx.fill();
    }

    // 2. Sculpted Male Heroic Pectorals, 6-Pack Abs, Obliques & Clavicles
    if (v === 'back') {
      ctx.strokeStyle = pal.skinDeep;
      ctx.globalAlpha = 0.34;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(co.x, co.y + 8);
      ctx.quadraticCurveTo(ch.x, ch.y + 18, wa.x, wa.y + 16);
      ctx.stroke();

      // Sculpted Lat & Scapula volume shadows
      ctx.fillStyle = pal.skinShadow;
      ctx.globalAlpha = 0.25;
      ctx.beginPath();
      ctx.ellipse(ch.x - chW * 0.48, ch.y - 6, chW * 0.32, 26, 0.22, 0, M.TAU);
      ctx.ellipse(ch.x + chW * 0.48, ch.y - 6, chW * 0.32, 26, -0.22, 0, M.TAU);
      ctx.fill();
    } else if (p.bustFactor < 0.3 && p.id !== 'newborn_infant' && p.id !== 'bal_child') {
      ctx.save();
      ctx.translate(ch.x + sideBias * 0.35, ch.y - 2);
      ctx.rotate(ch.angle);
      var pecSpan = chW * (v === 'side' ? 0.56 : 0.84);

      if (v !== 'side') {
        // A. Deep Sculpted Under-Pectoral Shadow Crescents (3D volume!)
        var drawPec = function (sign) {
          var px = sign * pecSpan * 0.50;
          var py = -2;
          // Lit upper pectoral crest
          var litG = ctx.createRadialGradient(px + lx * 8, py - 8, 2, px, py, pecSpan * 0.52);
          litG.addColorStop(0.0, 'rgba(255, 224, 184, 0.34)');
          litG.addColorStop(0.6, 'rgba(223, 160, 108, 0.08)');
          litG.addColorStop(1.0, 'rgba(223, 160, 108, 0.0)');
          ctx.globalAlpha = 1;
          ctx.fillStyle = litG;
          ctx.beginPath();
          ctx.ellipse(px, py - 4, pecSpan * 0.48, 20, sign * -0.08, 0, M.TAU);
          ctx.fill();

          // Warm subsurface & core shadow directly beneath pectoral ledge!
          var shG = ctx.createLinearGradient(px, py + 6, px, py + 24);
          shG.addColorStop(0.0, 'rgba(74, 31, 15, 0.46)');
          shG.addColorStop(0.55, 'rgba(150, 69, 34, 0.24)');
          shG.addColorStop(1.0, 'rgba(150, 69, 34, 0.0)');
          ctx.fillStyle = shG;
          ctx.beginPath();
          ctx.moveTo(sign * 3, py + 8);
          ctx.quadraticCurveTo(sign * pecSpan * 0.50, py + 25, sign * pecSpan * 0.96, py + 5);
          ctx.quadraticCurveTo(sign * pecSpan * 0.50, py + 15, sign * 3, py + 8);
          ctx.closePath();
          ctx.fill();
        };
        drawPec(-1);
        drawPec(1);

        // B. Sculpted 6-Pack Abdominal Blocks (Soft 3D Pillow Shading — Reference Image #1!)
        var abRows = [
          { y: 26, w: 23, h: 11 },
          { y: 46, w: 22, h: 11 },
          { y: 66, w: 19, h: 12 }
        ];
        for (var r = 0; r < abRows.length; r++) {
          var row = abRows[r];
          for (var s = -1; s <= 1; s += 2) {
            var ax = s * (row.w * 0.56);
            var ay = row.y;
            // Lit muscle belly crown
            var abLit = ctx.createRadialGradient(ax + lx * 3, ay - 3, 1, ax, ay, row.w * 0.65);
            abLit.addColorStop(0.0, 'rgba(255, 222, 180, 0.26)');
            abLit.addColorStop(1.0, 'rgba(255, 222, 180, 0.0)');
            ctx.fillStyle = abLit;
            ctx.beginPath();
            ctx.ellipse(ax, ay, row.w * 0.48, row.h * 0.72, 0, 0, M.TAU);
            ctx.fill();

            // Soft sculpted lower crease shadow
            ctx.strokeStyle = pal.skinDeep;
            ctx.globalAlpha = 0.28;
            ctx.lineWidth = 2.0;
            ctx.beginPath();
            ctx.moveTo(ax - row.w * 0.38, ay + row.h * 0.52);
            ctx.quadraticCurveTo(ax, ay + row.h * 0.78, ax + row.w * 0.38, ay + row.h * 0.52);
            ctx.stroke();
          }
        }
        // Central Linea Alba + Ribcage Oblique Taper Shadows
        ctx.strokeStyle = pal.skinDeep;
        ctx.globalAlpha = 0.30;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(0, 12); ctx.lineTo(0, 76);
        ctx.stroke();

        // Clavicle highlight ridges
        ctx.strokeStyle = pal.skinRim;
        ctx.globalAlpha = 0.36;
        ctx.lineWidth = 3.0;
        ctx.beginPath();
        ctx.moveTo(-pecSpan * 0.82, -26);
        ctx.quadraticCurveTo(-pecSpan * 0.36, -21, -8, -24);
        ctx.moveTo(8, -24);
        ctx.quadraticCurveTo(pecSpan * 0.36, -21, pecSpan * 0.82, -26);
        ctx.stroke();
      } else {
        // Side profile chest depth shading
        ctx.fillStyle = pal.skinDeep;
        ctx.globalAlpha = 0.32;
        ctx.beginPath();
        ctx.moveTo(2, 14);
        ctx.quadraticCurveTo(pecSpan * 0.90, 24, pecSpan * 1.12, 4);
        ctx.quadraticCurveTo(pecSpan * 0.80, 15, 2, 14);
        ctx.fill();
      }
      ctx.restore();
    }

    ctx.restore();
    ctx.restore();
  }

  // ==========================================================================
  // 4. UNIFIED ZERO-JOINT BODY COMPOSITOR + ZERO-SEAM NEAR ARM BRIDGE
  // ==========================================================================
  function drawLegOnCtx(ctx, leg, foot, rig, pal, drawAnkletFn) {
    var p = rig.profile;
    // Sculpted Quad Thigh -> Patella Union -> Athletic Flared Calf -> Barefoot!
    paintOrganicSegment(ctx, leg.rootX, leg.rootY, leg.midX, leg.midY, p.thighW, p.kneeW, null, pal, rig, 1.18, 1.10, 0.36, 'thigh');
    ctx.fillStyle = makeExtremitySkinGrad(ctx, leg.midX, leg.midY, p.kneeW * 1.1, rig, pal);
    ctx.beginPath();
    ctx.arc(leg.midX, leg.midY, p.kneeW * 0.98, 0, M.TAU);
    ctx.fill();
    // Subtle sculpted kneecap highlight
    ctx.fillStyle = 'rgba(255, 224, 184, 0.24)';
    ctx.beginPath();
    ctx.ellipse(leg.midX + (rig.localLightX || 0.5) * 4, leg.midY - 3, p.kneeW * 0.42, p.kneeW * 0.35, 0, 0, M.TAU);
    ctx.fill();

    paintOrganicSegment(ctx, leg.midX, leg.midY, leg.endX, leg.endY, p.kneeW * 0.94, p.ankleW, null, pal, rig, 1.24, 1.14, 0.30, 'calf');
    drawBareFoot(ctx, foot, rig, pal);
    if (drawAnkletFn) drawAnkletFn(ctx, foot, rig, pal);
  }

  function drawArmOnCtx(ctx, arm, hand, rig, pal, jewelryOpts) {
    var p = rig.profile;
    // Sculpted Bicep/Tricep -> Seamless Elbow Union -> Powerful Tapered Forearm -> Hand!
    paintOrganicSegment(ctx, arm.rootX, arm.rootY, arm.midX, arm.midY, p.bicepW, p.forearmW, null, pal, rig, 1.18, 1.10, 0.40, 'bicep');
    ctx.fillStyle = makeExtremitySkinGrad(ctx, arm.midX, arm.midY, p.forearmW * 1.05, rig, pal);
    ctx.beginPath();
    ctx.arc(arm.midX, arm.midY, p.forearmW * 0.97, 0, M.TAU);
    ctx.fill();
    paintOrganicSegment(ctx, arm.midX, arm.midY, arm.endX, arm.endY, p.forearmW * 0.96, p.wristW, null, pal, rig, 1.16, 1.08, 0.28, 'forearm');
    drawSculptedHand(ctx, hand, rig, pal);
    if (jewelryOpts) {
      if (jewelryOpts.bajuband) drawBajuband(ctx, arm, rig, pal, jewelryOpts.bajuband);
      if (jewelryOpts.kangan) drawKangan(ctx, arm, rig, pal, jewelryOpts.kangan);
    }
  }

  function drawUnifiedBodyPass(targetCtx, rig, palInput, opts) {
    var pal = resolvePalette(palInput);
    var o = opts || {};
    var texSize = o.texSize || CM.size;
    var texScale = texSize / CM.size;
    var sc = ensureScratch(texSize);
    var sctx = sc.bodyCtx;

    sctx.setTransform(1, 0, 0, 1, 0, 0);
    sctx.clearRect(0, 0, texSize, texSize);
    sctx.setTransform(texScale, 0, 0, texScale, CM.originX * texScale, CM.groundY * texScale);

    var bodyGrad = makeBodySkinGradient(sctx, rig, pal);
    var farArmJ = o.jewelry ? { bajuband: o.jewelry.bajuband, kangan: o.jewelry.kangan } : null;

    // 1. BAJUBAND DEPTH LAW: Paint Far Arm(s) BEFORE Torso!
    if (!rig.depth.armLFront && !o.skipArmL) {
      drawArmOnCtx(sctx, rig.armL, rig.handL, rig, pal, farArmJ);
    }
    if (!rig.depth.armRFront && !o.skipArmR) {
      drawArmOnCtx(sctx, rig.armR, rig.handR, rig, pal, farArmJ);
    }

    // 2. Both Legs & Bare Feet
    if (!o.skipLegs) {
      if (rig.depth.legRFront) {
        drawLegOnCtx(sctx, rig.legL, rig.footL, rig, pal, o.drawAnklet);
        drawLegOnCtx(sctx, rig.legR, rig.footR, rig, pal, o.drawAnklet);
      } else {
        drawLegOnCtx(sctx, rig.legR, rig.footR, rig, pal, o.drawAnklet);
        drawLegOnCtx(sctx, rig.legL, rig.footL, rig, pal, o.drawAnklet);
      }
    }

    // 3. Sculpted Muscular Neck + Trapezius + Torso + Pelvis
    if (!o.skipTorso) {
      drawSculptedTorso(sctx, rig, pal, bodyGrad);
    }

    if (typeof o.customBodyDetails === 'function') {
      o.customBodyDetails(sctx, rig, pal, bodyGrad);
    }

    stampOutlinedBuffer(targetCtx, sc.bodyCanvas, pal.ink, o.outlineWidth !== undefined ? o.outlineWidth : 1.15, !!o.exportMode, null);
    return bodyGrad;
  }

  function drawSeamlessNearArmComposite(targetCtx, arm, hand, rig, palInput, opts) {
    if (!arm) return;
    var pal = resolvePalette(palInput);
    var o = opts || {};
    var texSize = o.texSize || CM.size;
    var texScale = texSize / CM.size;
    var sc = ensureScratch(texSize);
    var nctx = sc.nearCtx;

    nctx.setTransform(1, 0, 0, 1, 0, 0);
    nctx.clearRect(0, 0, texSize, texSize);
    nctx.setTransform(texScale, 0, 0, texScale, CM.originX * texScale, CM.groundY * texScale);

    var armJ = o.jewelry ? { bajuband: o.jewelry.bajuband, kangan: o.jewelry.kangan } : null;

    // Rounded sculpted deltoid root cap matching chest lighting
    nctx.fillStyle = makeExtremitySkinGrad(nctx, arm.rootX, arm.rootY + 2, rig.profile.deltoidR, rig, pal);
    nctx.beginPath();
    nctx.arc(arm.rootX, arm.rootY + 3, rig.profile.deltoidR * 0.90, 0, M.TAU);
    nctx.fill();

    drawArmOnCtx(nctx, arm, hand, rig, pal, armJ);

    // Punch out ONLY the inner shoulder-socket edge from the outline buffer -> 0.00% shoulder cut-line!
    var inwardDir = arm.rootX < rig.chest.x ? 1 : -1;
    var punch = o.noShoulderFeather ? null : {
      x: arm.rootX + inwardDir * rig.profile.deltoidR * 0.42,
      y: arm.rootY - rig.profile.deltoidR * 0.15,
      r: rig.profile.deltoidR * 1.15
    };

    stampOutlinedBuffer(targetCtx, sc.nearCanvas, pal.ink, o.outlineWidth !== undefined ? o.outlineWidth : 1.10, !!o.exportMode, punch);

    // Soft deltoid-to-trapezius painter's feather blend
    if (!o.noShoulderFeather) {
      var fr = rig.profile.deltoidR * 1.05;
      var fx = arm.rootX + inwardDir * fr * 0.36;
      var fy = arm.rootY + 2;
      targetCtx.save();
      var fg = targetCtx.createRadialGradient(fx, fy, fr * 0.12, fx, fy, fr);
      fg.addColorStop(0.0, pal.skinMid);
      fg.addColorStop(0.65, 'rgba(190,118,68,0.45)');
      fg.addColorStop(1.0, 'rgba(190,118,68,0.0)');
      targetCtx.fillStyle = fg;
      targetCtx.beginPath();
      targetCtx.arc(fx, fy, fr, 0, M.TAU);
      targetCtx.fill();
      targetCtx.restore();
    }
  }

  // ==========================================================================
  // 5. SILKY TAPERED FLOWING HAIR
  // ==========================================================================
  function drawFlowingHairMass(ctx, rig, palInput, opts) {
    var pal = resolvePalette(palInput);
    var o = opts || {};
    var locks = rig.physics && rig.physics.hairLocks;
    if (!locks || !locks.length) return;

    var lengthScale = o.lengthScale !== undefined ? o.lengthScale : 1.0;
    var thickness = (o.thickness !== undefined ? o.thickness : 1.0) * (rig.head.r / 38);

    ctx.save();
    for (var li = 0; li < locks.length; li++) {
      var pts = locks[li];
      if (!pts || pts.length < 3) continue;
      var centerWeight = 1.0 - Math.abs((li - 2) / 2.2) * 0.28;
      var rootW = 14.5 * thickness * centerWeight;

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
        var halfW = rootW * Math.pow(1 - u, 0.85);

        leftEdge.push({ x: sx + nx * halfW, y: sy + ny * halfW });
        rightEdge.push({ x: sx - nx * halfW, y: sy - ny * halfW });
        if (i === pts.length - 1) lastPt = { x: sx, y: sy };
      }

      var hg = ctx.createLinearGradient(pts[0].x, pts[0].y, lastPt.x, lastPt.y);
      hg.addColorStop(0.0, pal.hairBase);
      hg.addColorStop(0.45, pal.hairMid);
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
      ctx.lineWidth = 1.0;
      ctx.stroke();

      ctx.strokeStyle = pal.hairSheen;
      ctx.globalAlpha = 0.36;
      ctx.lineWidth = Math.max(1.4, rootW * 0.22);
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
  // 6. 4-VIEW SCULPTED PAINTERLY MYTHOLOGICAL HEAD (MATCHES TORSO SKIN 100%!)
  // ==========================================================================
  function drawKamalEye(ctx, cx, cy, ew, eh, expr, pal, sideScaleX) {
    var open = M.clamp(expr.eyeOpen !== undefined ? expr.eyeOpen : 0.95, 0, 1.15);
    var sx = sideScaleX || 1;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(sx, 1);

    if (open < 0.08) {
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 2.2;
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

    // Soft eye-socket brow-shadow depth behind eye!
    ctx.fillStyle = 'rgba(74, 31, 15, 0.22)';
    ctx.beginPath();
    ctx.ellipse(0, -effH * 0.45, ew * 1.18, effH * 1.35, 0, 0, M.TAU);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(-ew, 1.0);
    ctx.quadraticCurveTo(-ew * 0.25, -effH * 1.15, ew, -1.2);
    ctx.quadraticCurveTo(ew * 0.2, effH * 0.95 - lowerLift, -ew, 1.0);
    ctx.closePath();

    ctx.fillStyle = '#fff8f0';
    ctx.fill();

    ctx.save();
    ctx.clip();

    var gx = (expr.gazeX || 0) * ew * 0.28;
    var gy = (expr.gazeY || 0) * eh * 0.22;
    var irisR = eh * 0.88 * (expr.pupilScale || 1.0);

    var ig = ctx.createRadialGradient(gx, gy - irisR * 0.15, irisR * 0.15, gx, gy, irisR);
    ig.addColorStop(0.0, '#120806');
    ig.addColorStop(0.48, pal.eyeIris);
    ig.addColorStop(0.84, '#7a4222');
    ig.addColorStop(1.0, '#1a0b06');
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

    ctx.fillStyle = '#0a0504';
    ctx.beginPath();
    ctx.arc(gx, gy, irisR * 0.46, 0, M.TAU);
    ctx.fill();

    ctx.fillStyle = 'rgba(40, 16, 10, 0.26)';
    ctx.fillRect(-ew - 2, -effH * 1.3, ew * 2 + 4, effH * 0.62);

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(gx + irisR * 0.28, gy - irisR * 0.30, Math.max(1.2, irisR * 0.24), 0, M.TAU);
    ctx.fill();
    ctx.globalAlpha = 0.65;
    ctx.beginPath();
    ctx.arc(gx - irisR * 0.28, gy + irisR * 0.26, Math.max(0.7, irisR * 0.12), 0, M.TAU);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-ew * 1.02, 1.0);
    ctx.quadraticCurveTo(-ew * 0.25, -effH * 1.18, ew * 1.12, -1.8);
    ctx.stroke();

    ctx.lineWidth = 0.95;
    ctx.globalAlpha = 0.50;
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
      ctx.lineWidth = isFeminine ? 2.2 : 1.7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-halfW, cornerY);
      ctx.quadraticCurveTo(-halfW * 0.35, -3.5 - open * 2, 0, -2.0 - open * 1.8);
      ctx.quadraticCurveTo(halfW * 0.35, -3.5 - open * 2, halfW, cornerY);
      ctx.stroke();

      ctx.strokeStyle = pal.lipColor;
      ctx.lineWidth = isFeminine ? 2.4 : 1.6;
      ctx.beginPath();
      ctx.moveTo(-halfW * 0.85, cornerY + 1);
      ctx.quadraticCurveTo(0, cavityH + 2.4, halfW * 0.85, cornerY + 1);
      ctx.stroke();
    } else {
      // Painted Sculpted Upper & Lower Lip Planes
      ctx.fillStyle = isFeminine ? pal.lipColor : 'rgba(135, 58, 44, 0.45)';
      ctx.beginPath();
      ctx.moveTo(-halfW, cornerY);
      ctx.quadraticCurveTo(-halfW * 0.38, -3.2, 0, -1.6);
      ctx.quadraticCurveTo(halfW * 0.38, -3.2, halfW, cornerY);
      ctx.quadraticCurveTo(0, 4.4 + curve * 1.4, -halfW, cornerY);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = pal.lipDark;
      ctx.lineWidth = 1.65;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-halfW, cornerY);
      ctx.quadraticCurveTo(0, 1.3 - curve * 1.7, halfW, cornerY);
      ctx.stroke();

      // Subtle lower lip catchlight & chin dip shadow
      ctx.strokeStyle = pal.skinRim;
      ctx.globalAlpha = 0.28;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(-halfW * 0.42, 3.0);
      ctx.quadraticCurveTo(0, 3.8, halfW * 0.42, 3.0);
      ctx.stroke();

      ctx.strokeStyle = pal.skinDeep;
      ctx.globalAlpha = 0.30;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-halfW * 0.48, 5.4);
      ctx.quadraticCurveTo(0, 6.8, halfW * 0.48, 5.4);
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

    // EXACT SAME 5-STOP GOLDEN-BRONZE LIGHTING CURVE AS TORSO & LIMBS!
    // Guarantees 100% seamless Face-to-Neck skin luminance match!
    var dir = (rig.localLightX || 0.55) >= 0 ? 1 : -1;
    var hGrad = ctx.createLinearGradient(dir * rx * 1.15, -ry * 0.4, -dir * rx * 1.15, ry * 0.5);
    hGrad.addColorStop(0.00, pal.skinRim);
    hGrad.addColorStop(0.18, pal.skinLight);
    hGrad.addColorStop(0.52, pal.skinMid);
    hGrad.addColorStop(0.78, pal.skinSubsurface);
    hGrad.addColorStop(0.93, pal.skinShadow);
    hGrad.addColorStop(1.00, pal.skinBounce);

    // VIEW A: BACK VIEW
    if (v === 'back') {
      ctx.fillStyle = pal.skinShadow;
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 1.4;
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
      ctx.lineWidth = 1.5;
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

    // VIEW B: TRUE 90° SIDE PROFILE VIEW
    if (v === 'side') {
      ctx.beginPath();
      ctx.arc(-rx * 0.14, -ry * 0.12, ry * 0.92, 0.7, M.TAU - 0.5);
      ctx.fillStyle = pal.hairBase;
      ctx.fill();

      var lipOpen = M.clamp(expr.mouthOpen || 0, 0, 1) * 8.5;
      var muzzlePush = muzzle === 'vanara' ? 6.5 : (muzzle === 'bear' ? 14 : 0);

      ctx.beginPath();
      ctx.moveTo(-rx * 0.72, -ry * 0.75);
      ctx.quadraticCurveTo(rx * 0.45, -ry * 1.05, rx * 0.80, -ry * 0.34);
      ctx.lineTo(rx * 0.78, -ry * 0.10);
      ctx.quadraticCurveTo(rx * 1.16 + muzzlePush * 0.35, ry * 0.14, rx * 1.12 + muzzlePush * 0.4, ry * 0.25);
      ctx.lineTo(rx * 0.82 + muzzlePush * 0.55, ry * 0.31);
      ctx.quadraticCurveTo(rx * 0.96 + muzzlePush * 0.75, ry * 0.44, rx * 0.76 + muzzlePush * 0.5, ry * 0.50);
      if (lipOpen > 0.6) {
        ctx.lineTo(rx * 0.52 + muzzlePush * 0.2, ry * 0.53 + lipOpen * 0.3);
        ctx.lineTo(rx * 0.76 + muzzlePush * 0.5, ry * 0.56 + lipOpen);
      }
      ctx.quadraticCurveTo(rx * 0.92 + muzzlePush * 0.55, ry * 0.67 + lipOpen * 0.7, rx * 0.72 + muzzlePush * 0.3, ry * 0.89 + lipOpen * 0.45);
      ctx.quadraticCurveTo(rx * 0.48, ry * 1.05 + lipOpen * 0.25, -rx * 0.05, ry * 0.92);
      ctx.quadraticCurveTo(-rx * 0.68, ry * 0.65, -rx * 0.85, 0);
      ctx.quadraticCurveTo(-rx * 0.92, -ry * 0.55, -rx * 0.72, -ry * 0.75);
      ctx.closePath();

      ctx.fillStyle = hGrad;
      ctx.fill();
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 1.4;
      ctx.stroke();

      if (lipOpen > 0.6) {
        ctx.fillStyle = '#4a1016';
        ctx.beginPath();
        ctx.moveTo(rx * 0.76 + muzzlePush * 0.5, ry * 0.50);
        ctx.lineTo(rx * 0.52 + muzzlePush * 0.2, ry * 0.53 + lipOpen * 0.3);
        ctx.lineTo(rx * 0.76 + muzzlePush * 0.5, ry * 0.56 + lipOpen);
        ctx.closePath();
        ctx.fill();
      }

      drawKamalEye(ctx, rx * 0.48, ry * 0.03, hr * 0.20, hr * 0.125, expr, pal, 0.95);

      var bLift = (expr.browInnerY || 0) * 5;
      ctx.strokeStyle = pal.hairBase;
      ctx.lineWidth = isFem ? 2.4 : 3.3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(rx * 0.20, -ry * 0.20 - bLift * 0.6);
      ctx.quadraticCurveTo(rx * 0.52, -ry * 0.28 - bLift, rx * 0.76, -ry * 0.18 - bLift * 0.4);
      ctx.stroke();

      ctx.fillStyle = pal.hairBase;
      ctx.beginPath();
      ctx.moveTo(rx * 0.44, -ry * 0.94);
      ctx.quadraticCurveTo(rx * 0.14, -ry * 0.74, -rx * 0.06, -ry * 0.14);
      ctx.quadraticCurveTo(-rx * 0.28, ry * 0.28, -rx * 0.76, ry * 0.48);
      ctx.quadraticCurveTo(-rx * 1.02, -ry * 0.12, -rx * 0.80, -ry * 0.76);
      ctx.quadraticCurveTo(-rx * 0.32, -ry * 1.12, rx * 0.44, -ry * 0.94);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = pal.skinMid;
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(-rx * 0.12, ry * 0.12, 7.5, 13, -0.1, 0, M.TAU);
      ctx.fill();
      ctx.stroke();
      if (o.kundal !== false) drawKundal(ctx, -rx * 0.12, ry * 0.38, hr, pal, o.kundalStyle);

      drawTilak(ctx, rx * 0.74, -ry * 0.40, hr * 0.92, tilakStyle, pal, true);

      ctx.restore();
      return;
    }

    // VIEW C & D: FRONT VIEW & HERO 3/4 VIEW (SCULPTED 3D FACE PLANES!)
    var isHero = (v === 'hero');
    var faceShiftX = isHero ? rx * 0.20 : 0;

    ctx.fillStyle = pal.skinShadow;
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.35;
    ctx.beginPath();
    ctx.ellipse(-rx * 0.96, ry * 0.10, 6.8, 12.5, -0.08, 0, M.TAU);
    ctx.fill();
    ctx.stroke();
    if (!isHero) {
      ctx.fillStyle = pal.skinLight;
      ctx.beginPath();
      ctx.ellipse(rx * 0.96, ry * 0.10, 6.8, 12.5, 0.08, 0, M.TAU);
      ctx.fill();
      ctx.stroke();
    }

    // Noble chiseled Indian jawline
    ctx.beginPath();
    if (isHero) {
      ctx.moveTo(0, -ry);
      ctx.quadraticCurveTo(rx * 1.02, -ry * 0.92, rx * 0.96, -ry * 0.02);
      ctx.quadraticCurveTo(rx * 0.92, ry * 0.56, faceShiftX + rx * 0.18, ry * 1.02);
      ctx.quadraticCurveTo(faceShiftX - rx * 0.14, ry * 1.06, -rx * 0.62, ry * 0.72);
      ctx.quadraticCurveTo(-rx * 0.98, ry * 0.26, -rx * 0.94, -ry * 0.20);
      ctx.quadraticCurveTo(-rx * 0.94, -ry * 0.96, 0, -ry);
    } else {
      ctx.moveTo(0, -ry);
      ctx.quadraticCurveTo(rx * 1.02, -ry * 0.92, rx * 0.96, -ry * 0.02);
      ctx.quadraticCurveTo(rx * 0.88, ry * 0.68, rx * 0.24, ry * 1.00);
      ctx.quadraticCurveTo(0, ry * 1.06, -rx * 0.24, ry * 1.00);
      ctx.quadraticCurveTo(-rx * 0.88, ry * 0.68, -rx * 0.96, -ry * 0.02);
      ctx.quadraticCurveTo(-rx * 1.02, -ry * 0.92, 0, -ry);
    }
    ctx.closePath();
    ctx.fillStyle = hGrad;
    ctx.fill();

    // Soft Sculpted 3D Cheekbone & Jawline Plane Shading (clipped inside head!)
    ctx.save();
    ctx.clip();
    var fg = ctx.createRadialGradient(faceShiftX + dir * 6, -ry * 0.34, 2, faceShiftX, -ry * 0.26, rx * 0.65);
    fg.addColorStop(0.0, 'rgba(255, 224, 184, 0.28)');
    fg.addColorStop(1.0, 'rgba(255, 224, 184, 0.0)');
    ctx.fillStyle = fg;
    ctx.fillRect(-rx, -ry, rx * 2, ry * 2);

    // Subtle sculpted cheekbone hollow beneath outer cheek
    ctx.fillStyle = 'rgba(74, 31, 15, 0.18)';
    ctx.beginPath();
    ctx.ellipse(faceShiftX - dir * rx * 0.56, ry * 0.42, rx * 0.28, ry * 0.30, dir * 0.3, 0, M.TAU);
    ctx.fill();

    // Subtle chin highlight
    ctx.fillStyle = 'rgba(255, 224, 184, 0.22)';
    ctx.beginPath();
    ctx.ellipse(faceShiftX, ry * 0.84, rx * 0.22, ry * 0.12, 0, 0, M.TAU);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.35;
    ctx.stroke();

    if (muzzle === 'vanara') {
      ctx.save();
      ctx.fillStyle = pal.skinLight;
      ctx.globalAlpha = 0.36;
      ctx.beginPath();
      ctx.ellipse(faceShiftX * 1.05, ry * 0.60, rx * 0.54, ry * 0.33, 0, 0, M.TAU);
      ctx.fill();
      ctx.restore();
    } else if (muzzle === 'bear') {
      ctx.save();
      ctx.fillStyle = pal.skinLight;
      ctx.beginPath();
      ctx.ellipse(faceShiftX * 1.05, ry * 0.48, rx * 0.52, ry * 0.35, 0, 0, M.TAU);
      ctx.fill();
      ctx.restore();
    }

    if (expr.cheekWarmth > 0.06) {
      ctx.save();
      ctx.fillStyle = '#e05858';
      ctx.globalAlpha = expr.cheekWarmth * (isFem ? 0.22 : 0.09);
      var chkOff = hr * 0.48;
      ctx.beginPath();
      ctx.ellipse(faceShiftX - chkOff, ry * 0.28, hr * 0.22, hr * 0.12, 0, 0, M.TAU);
      ctx.ellipse(faceShiftX + chkOff * (isHero ? 0.72 : 1), ry * 0.28, hr * 0.20, hr * 0.12, 0, 0, M.TAU);
      ctx.fill();
      ctx.restore();
    }

    var eyeOff = hr * 0.39;
    var eyeY = ry * 0.05;
    var ew = hr * 0.23;
    var eh = hr * 0.125;

    var leftEyeX = faceShiftX - eyeOff * (isHero ? 0.92 : 1.0);
    var rightEyeX = faceShiftX + eyeOff * (isHero ? 0.84 : 1.0);
    drawKamalEye(ctx, leftEyeX, eyeY, ew, eh, expr, pal, 1.0);
    drawKamalEye(ctx, rightEyeX, eyeY, ew, eh, expr, pal, isHero ? -0.82 : -1.0);

    var bInner = (expr.browInnerY || 0) * 5.8;
    var bOuter = (expr.browOuterY || 0) * 4.8;
    var browY = eyeY - eh * 1.90;
    ctx.strokeStyle = pal.hairBase;
    ctx.lineWidth = isFem ? 2.3 : 3.3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(leftEyeX - ew * 1.05, browY - bOuter);
    ctx.quadraticCurveTo(leftEyeX, browY - 4.2 - (bInner + bOuter) * 0.4, leftEyeX + ew * 0.92, browY - bInner);
    ctx.moveTo(rightEyeX + ew * (isHero ? 0.86 : 1.05), browY - bOuter);
    ctx.quadraticCurveTo(rightEyeX, browY - 4.2 - (bInner + bOuter) * 0.4, rightEyeX - ew * 0.86, browY - bInner);
    ctx.stroke();

    // Sculpted 3D Nose Bridge Highlight + Warm Side Shadow
    var noseX = faceShiftX + (isHero ? 3.5 : 0);
    ctx.strokeStyle = pal.skinRim;
    ctx.globalAlpha = 0.40;
    ctx.lineWidth = 2.0;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(noseX + (isHero ? 1 : 0.8), eyeY + 1);
    ctx.lineTo(noseX + (isHero ? 2.5 : 0.5), ry * 0.28);
    ctx.stroke();
    ctx.globalAlpha = 1;

    ctx.strokeStyle = pal.skinDeep;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    if (isHero) {
      ctx.moveTo(noseX - 2, eyeY + 2);
      ctx.quadraticCurveTo(noseX + 4.5, ry * 0.27, noseX + 1.5, ry * 0.34);
      ctx.quadraticCurveTo(noseX - 3, ry * 0.37, noseX - 5.5, ry * 0.33);
    } else {
      ctx.moveTo(noseX - 1.5, eyeY + 4);
      ctx.lineTo(noseX - 2.2, ry * 0.30);
      ctx.moveTo(noseX - 5, ry * 0.33);
      ctx.quadraticCurveTo(noseX, ry * 0.38, noseX + 5, ry * 0.33);
    }
    ctx.stroke();

    drawAnimatedMouth(ctx, faceShiftX + (isHero ? 1.5 : 0), ry * 0.61, hr * (isFem ? 0.30 : 0.34), expr, pal, isFem);

    // High Sculpted Hairline
    ctx.fillStyle = pal.hairBase;
    ctx.beginPath();
    ctx.moveTo(-rx * 0.97, -ry * 0.08);
    ctx.quadraticCurveTo(-rx * 0.86, -ry * 0.62, faceShiftX - rx * 0.54, -ry * 0.68);
    ctx.quadraticCurveTo(faceShiftX, -ry * (isFem ? 0.62 : 0.72), rx * 0.84, -ry * 0.56);
    ctx.quadraticCurveTo(rx * 1.00, -ry * 0.24, rx * 0.98, -ry * 0.48);
    ctx.quadraticCurveTo(rx * 0.96, -ry * 1.08, 0, -ry * 1.08);
    ctx.quadraticCurveTo(-rx * 1.02, -ry * 1.08, -rx * 1.00, -ry * 0.24);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = pal.hairSheen;
    ctx.globalAlpha = 0.34;
    ctx.lineWidth = 4.0;
    ctx.beginPath();
    ctx.arc(0, -ry * 0.34, rx * 0.76, -2.4, -0.75);
    ctx.stroke();
    ctx.globalAlpha = 1;

    drawTilak(ctx, faceShiftX + (isHero ? 2.2 : 0), browY - 10.5, hr, tilakStyle, pal, false);

    if (o.kundal !== false) {
      drawKundal(ctx, -rx * 0.96, ry * 0.34, hr, pal, o.kundalStyle);
      if (!isHero) drawKundal(ctx, rx * 0.96, ry * 0.34, hr, pal, o.kundalStyle);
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
      ctx.ellipse(0, 0, isSide ? 2.2 : 3.6, 4.4, 0, 0, M.TAU);
      ctx.fill();
      ctx.fillStyle = '#ffd978';
      ctx.beginPath();
      ctx.arc(0, 0, 1.3, 0, M.TAU);
      ctx.fill();
    } else if (style === 'tripundra_shaiva') {
      ctx.strokeStyle = '#fff5dc';
      ctx.lineWidth = 1.7;
      for (var i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.moveTo(isSide ? -3 : -8.5, i * 3.2);
        ctx.lineTo(isSide ? 1 : 8.5, i * 3.2);
        ctx.stroke();
      }
      ctx.fillStyle = '#d41c24';
      ctx.beginPath();
      ctx.arc(0, 0, 2.3, 0, M.TAU);
      ctx.fill();
    } else {
      ctx.strokeStyle = '#fff6d6';
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(isSide ? -2 : -3.8, -8.5);
      ctx.lineTo(isSide ? -1 : -2.6, 3.0);
      ctx.quadraticCurveTo(0, 6.2, isSide ? 1 : 2.6, 3.0);
      ctx.lineTo(isSide ? 2 : 3.8, -8.5);
      ctx.stroke();
      ctx.strokeStyle = '#db2214';
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.moveTo(0, -7.5);
      ctx.lineTo(0, 3.2);
      ctx.stroke();
    }
    ctx.restore();
  }

  // ==========================================================================
  // 7. ORGANIC ROUNDED DRAPED SILK DHOTI (ZERO SHARP BOXY HIP CORNERS!)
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
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      if (pv === 'side') {
        ctx.moveTo(pe.x - 38, pe.y - 6);
        ctx.quadraticCurveTo(pe.x + 125, pe.y + 8, pe.x + 118, pe.y + 52);
        ctx.quadraticCurveTo(pe.x + 42, pe.y + 74, pe.x - 42, pe.y + 58);
        ctx.quadraticCurveTo(pe.x - 52, pe.y + 26, pe.x - 38, pe.y - 6);
      } else {
        var span = pv === 'hero' ? 115 : 126;
        ctx.moveTo(pe.x - pe.width * 0.52, pe.y - 8);
        ctx.quadraticCurveTo(pe.x - span * 1.12, pe.y + 22, pe.x - span * 0.92, pe.y + 62);
        ctx.quadraticCurveTo(pe.x, pe.y + 82, pe.x + span * 0.92, pe.y + 62);
        ctx.quadraticCurveTo(pe.x + span * 1.12, pe.y + 22, pe.x + pe.width * 0.52, pe.y - 8);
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

    // ORGANIC HIP-HUGGING ROUNDED SILK LEG DRAPES (ZERO protruding 90° top corners!)
    var hw = pe.width * 0.53;
    var waistTopY = pe.y - 8;

    function drawRoundedThighDrape(leg, isLeftSide) {
      var dx = leg.midX - leg.rootX;
      var dy = leg.midY - leg.rootY;
      var len = Math.hypot(dx, dy) || 1;
      var ux = dx / len, uy = dy / len;
      var nx = -uy, ny = ux;
      var endFrac = o.lengthFrac !== undefined ? o.lengthFrac : 0.94; // Sleek mid-to-knee royal drape (Reference Image #1!)
      var ex = leg.rootX + dx * endFrac;
      var ey = leg.rootY + dy * endFrac;
      var mx = (leg.rootX + ex) * 0.5;
      var my = (leg.rootY + ey) * 0.5;

      var wBot = p.kneeW * 1.24;
      var wMid = p.thighW * 1.16;

      // Top of drape starts smoothly INSIDE the hip waist curve -> ZERO sharp sticking-out corners!
      var topOutX = pe.x + (isLeftSide ? -hw : hw);
      var topInX = pe.x;
      var outSideSign = isLeftSide ? -1 : 1;

      var hemOutX = ex + (nx * outSideSign >= 0 ? nx * wBot : -nx * wBot);
      var hemOutY = ey + (nx * outSideSign >= 0 ? ny * wBot : -ny * wBot);
      var hemInX = ex - (nx * outSideSign >= 0 ? nx * wBot : -nx * wBot);
      var hemInY = ey - (nx * outSideSign >= 0 ? ny * wBot : -ny * wBot);

      var midOutX = mx + outSideSign * wMid * 1.06;
      var midOutY = my - 8;

      var lx = rig.localLightX || 0.55;
      var cg = makeClothGradient(ctx, mx + lx * wMid, waistTopY, mx - lx * wMid, ey, cMain, cShad, cHigh);

      ctx.beginPath();
      ctx.moveTo(topInX, waistTopY);
      ctx.quadraticCurveTo(M.lerp(topInX, topOutX, 0.6), waistTopY + 2, topOutX, waistTopY + 12);
      // Smooth rounded hip-to-outer-thigh drape curve!
      ctx.quadraticCurveTo(midOutX, midOutY, hemOutX, hemOutY);
      // Graceful curved silk hem
      ctx.quadraticCurveTo(ex + ux * 15, ey + uy * 15, hemInX, hemInY);
      // Inner thigh seam rising cleanly into pelvis
      ctx.quadraticCurveTo(M.lerp(hemInX, topInX, 0.55), M.lerp(hemInY, pe.y + 38, 0.55), topInX, pe.y + 26);
      ctx.closePath();

      ctx.fillStyle = cg;
      ctx.fill();

      // Clipped soft silk fold creases & warm highlight rim
      ctx.save();
      ctx.clip();
      ctx.strokeStyle = cShad;
      ctx.globalAlpha = 0.42;
      ctx.lineWidth = 2.4;
      for (var fi = 0; fi < 3; fi++) {
        var ft = 0.24 + fi * 0.24;
        var fx = leg.rootX + dx * ft;
        var fy = leg.rootY + dy * ft;
        ctx.beginPath();
        ctx.moveTo(topInX, waistTopY + 14 + fi * 14);
        ctx.quadraticCurveTo(fx, fy + 8, hemOutX + outSideSign * 8, fy + 16);
        ctx.stroke();
      }
      // Deep inner-leg fold occlusion shadow
      ctx.fillStyle = 'rgba(42, 8, 8, 0.26)';
      ctx.fillRect(topInX - 10, pe.y + 18, 20, len);
      ctx.restore();

      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 1.25;
      ctx.stroke();

      // Sleek 24K Gold & Crimson Zari Hem Trim
      ctx.strokeStyle = zariCol;
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(hemOutX, hemOutY - 1);
      ctx.quadraticCurveTo(ex + ux * 13, ey + uy * 13 - 1, hemInX, hemInY - 1);
      ctx.stroke();

      ctx.strokeStyle = borderCol;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(hemOutX, hemOutY + 2);
      ctx.quadraticCurveTo(ex + ux * 15, ey + uy * 15 + 2, hemInX, hemInY + 2);
      ctx.stroke();
    }

    // Determine left/right visual side cleanly across all 4 views
    var lIsLeft = rig.hipL.x < rig.hipR.x;
    if (rig.depth.legRFront) {
      drawRoundedThighDrape(rig.legL, lIsLeft);
      drawRoundedThighDrape(rig.legR, !lIsLeft);
    } else {
      drawRoundedThighDrape(rig.legR, !lIsLeft);
      drawRoundedThighDrape(rig.legL, lIsLeft);
    }

    // Smooth Continuous Upper Pelvis Silk Wrap (melts cleanly under Kamarbandh!)
    ctx.save();
    ctx.translate(pe.x, pe.y);
    ctx.rotate(pe.angle);
    var hg = makeClothGradient(ctx, -hw, -10, hw, 40, cMain, cShad, cHigh);
    ctx.beginPath();
    ctx.moveTo(-hw * 0.96, -8);
    ctx.quadraticCurveTo(-hw * 1.02, 14, -hw * 0.94, 34);
    ctx.quadraticCurveTo(0, 48, hw * 0.94, 34);
    ctx.quadraticCurveTo(hw * 1.02, 14, hw * 0.96, -8);
    ctx.closePath();
    ctx.fillStyle = hg;
    ctx.fill();

    // Soft curved draped hip pleats + golden diagonal trim edge
    ctx.strokeStyle = cShad;
    ctx.globalAlpha = 0.36;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-hw * 0.85, 6); ctx.quadraticCurveTo(0, 26, hw * 0.85, 6);
    ctx.moveTo(-hw * 0.86, 18); ctx.quadraticCurveTo(0, 38, hw * 0.86, 18);
    ctx.stroke();
    ctx.globalAlpha = 1;

    ctx.strokeStyle = zariCol;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-hw * 0.92, 2);
    ctx.quadraticCurveTo(0, 20, hw * 0.92, 2);
    ctx.stroke();
    ctx.restore();

    // Graceful Sleek Center Draped Pleat Sash (Reference Image #1 style!)
    var dt = rig.physics && rig.physics.dhotiTail;
    if (dt && dt.length >= 3 && v !== 'back') {
      var tip = dt[dt.length - 1];
      var mid = dt[Math.floor(dt.length * 0.5)];
      var pg = makeClothGradient(ctx, dt[0].x - 14, dt[0].y, tip.x + 14, tip.y, cHigh, cShad, cHigh);
      ctx.beginPath();
      ctx.moveTo(dt[0].x - 13, dt[0].y - 8);
      ctx.quadraticCurveTo(mid.x - 15, mid.y, tip.x - 9, tip.y - 16);
      ctx.quadraticCurveTo(tip.x, tip.y - 2, tip.x + 9, tip.y - 16);
      ctx.quadraticCurveTo(mid.x + 15, mid.y, dt[0].x + 13, dt[0].y - 8);
      ctx.closePath();
      ctx.fillStyle = pg;
      ctx.fill();
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 1.25;
      ctx.stroke();

      ctx.strokeStyle = zariCol;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(dt[0].x - 10, dt[0].y - 2); ctx.quadraticCurveTo(mid.x - 12, mid.y, tip.x - 7, tip.y - 17);
      ctx.moveTo(dt[0].x + 10, dt[0].y - 2); ctx.quadraticCurveTo(mid.x + 12, mid.y, tip.x + 7, tip.y - 17);
      ctx.stroke();
    }

    ctx.restore();
  }

  // --- Valmiki Silk Saree & Choli Drape (100% OPAQUE RICH SILK!) ------------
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
    ctx.lineWidth = 1.35;
    ctx.beginPath();
    ctx.moveTo(-cw * 0.88, -28);
    ctx.quadraticCurveTo(0, -12, cw * 0.88, -28);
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
    ctx.moveTo(pe.x - pe.width * 0.54, pe.y - 12);
    ctx.quadraticCurveTo(minFootX - 18 + windPush * 0.35, (pe.y + hemY) * 0.55, minFootX + windPush * 0.7, hemY);
    ctx.quadraticCurveTo((minFootX + maxFootX) * 0.5 + windPush * 0.5, hemY + 14, maxFootX + windPush * 0.5, hemY);
    ctx.quadraticCurveTo(maxFootX + 18 + windPush * 0.25, (pe.y + hemY) * 0.55, pe.x + pe.width * 0.54, pe.y - 12);
    ctx.closePath();
    ctx.fillStyle = sg;
    ctx.fill();
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.4;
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
      width: 24,
      alpha: 1.0
    });

    ctx.restore();
  }

  function drawFlowingAngavastra(ctx, pts, palInput, opts) {
    if (!pts || pts.length < 3) return;
    var pal = resolvePalette(palInput);
    var o = opts || {};
    var wBase = o.width || 19;
    var cMain = o.primary || pal.angavastraMain;
    var cShad = o.shadow || pal.angavastraShadow;
    var cHigh = o.highlight || pal.angavastraHigh;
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
      var hw = wBase * (0.68 + cur.t * 0.46);
      leftPts.push({ x: cur.x + nx * hw, y: cur.y + ny * hw });
      rightPts.push({ x: cur.x - nx * hw, y: cur.y - ny * hw });
    }

    ctx.save();
    ctx.globalAlpha = o.alpha !== undefined ? o.alpha : 1.0;
    var g = makeClothGradient(ctx, pts[0].x, pts[0].y, pts[pts.length - 1].x, pts[pts.length - 1].y, cMain, cShad, cHigh);
    ctx.beginPath();
    ctx.moveTo(leftPts[0].x, leftPts[0].y);
    for (var a = 1; a < leftPts.length; a++) ctx.lineTo(leftPts[a].x, leftPts[a].y);
    for (var b = rightPts.length - 1; b >= 0; b--) ctx.lineTo(rightPts[b].x, rightPts[b].y);
    ctx.closePath();
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.strokeStyle = cHigh;
    ctx.globalAlpha = 0.42;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (var m = 1; m < pts.length; m++) ctx.lineTo(pts[m].x, pts[m].y);
    ctx.stroke();
    ctx.globalAlpha = o.alpha !== undefined ? o.alpha : 1.0;

    ctx.strokeStyle = borderCol;
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(leftPts[0].x, leftPts[0].y);
    for (var c = 1; c < leftPts.length; c++) ctx.lineTo(leftPts[c].x, leftPts[c].y);
    ctx.stroke();

    ctx.strokeStyle = zariCol;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }

  // ==========================================================================
  // 8. EMBOSSED 24K GOLD TEMPLE JEWELRY ATELIER
  // ==========================================================================
  function drawKiritaMukut(ctx, rig, palInput, opts) {
    var pal = resolvePalette(palInput);
    var o = opts || {};
    var hd = rig.head;
    var tiers = o.tiers || 2;
    var scale = (hd.r / 39) * (o.scale || 1.0);
    var gemCol = o.gemColor || pal.gemRuby;
    var offsetY = o.offsetY !== undefined ? o.offsetY : 0;

    ctx.save();
    ctx.translate(hd.x, hd.y);
    ctx.rotate(hd.angle);
    ctx.translate(0, -hd.ry * 0.84 + offsetY);
    ctx.scale(scale, scale);

    var gGold = makeGoldGradient(ctx, -40, -96, 40, 14, pal);
    var gGoldInner = makeGoldGradient(ctx, 28, -80, -28, 12, pal);

    // Subtle Back Temple Wing Flares
    ctx.fillStyle = gGoldInner;
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-34, 4);
    ctx.quadraticCurveTo(-46, -8, -40, -22);
    ctx.quadraticCurveTo(-34, -14, -29, -12);
    ctx.closePath();
    ctx.moveTo(34, 4);
    ctx.quadraticCurveTo(46, -8, 40, -22);
    ctx.quadraticCurveTo(34, -14, 29, -12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    var spireTopY = tiers >= 3 ? -86 : -66;
    ctx.fillStyle = gGold;
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.4;

    ctx.beginPath();
    ctx.moveTo(-32, -2);
    ctx.quadraticCurveTo(-36, -24, -22, -32);
    ctx.lineTo(22, -32);
    ctx.quadraticCurveTo(36, -24, 32, -2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-22, -31);
    ctx.quadraticCurveTo(-24, -49, -12, -55);
    if (tiers >= 3) {
      ctx.quadraticCurveTo(-15, -69, -6, -77);
      ctx.quadraticCurveTo(0, spireTopY - 8, 6, -77);
      ctx.quadraticCurveTo(15, -69, 12, -55);
    } else {
      ctx.quadraticCurveTo(0, spireTopY - 10, 12, -55);
    }
    ctx.quadraticCurveTo(24, -49, 22, -31);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = pal.goldBright;
    ctx.beginPath();
    ctx.ellipse(0, spireTopY - 9, 5.2, 6.8, 0, 0, M.TAU);
    ctx.fill();
    ctx.stroke();

    // Arched Royal Diadem Band (curves UPWARD -> NEVER covers Tilak!)
    ctx.fillStyle = gGold;
    ctx.beginPath();
    ctx.moveTo(-36, 9);
    ctx.quadraticCurveTo(0, -2, 36, 9);
    ctx.lineTo(33, -9);
    ctx.quadraticCurveTo(0, -20, -33, -9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = pal.goldDeep;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-26, -18); ctx.quadraticCurveTo(0, -24, 26, -18);
    ctx.moveTo(-21, -33); ctx.quadraticCurveTo(0, -39, 21, -33);
    ctx.moveTo(-13, -52); ctx.quadraticCurveTo(0, -56, 13, -52);
    ctx.stroke();

    ctx.fillStyle = pal.pearl;
    for (var pi = -4; pi <= 4; pi++) {
      var u = pi / 4;
      var px = u * 30;
      var py = 3.5 + u * u * 4.5;
      ctx.beginPath();
      ctx.arc(px, py, 1.8, 0, M.TAU);
      ctx.fill();
    }

    if (rig.view !== 'back') {
      var gx = rig.view === 'side' ? 14 : (rig.view === 'hero' ? 6 : 0);
      ctx.fillStyle = pal.goldBright;
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.moveTo(gx - 9, -6);
      ctx.quadraticCurveTo(gx, -24, gx + 9, -6);
      ctx.quadraticCurveTo(gx, 3, gx - 9, -6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = gemCol;
      ctx.beginPath();
      ctx.ellipse(gx, -8, 4.8, 6.6, 0, 0, M.TAU);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.globalAlpha = 0.78;
      ctx.beginPath();
      ctx.arc(gx - 1.6, -10.5, 1.7, 0, M.TAU);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawKundal(ctx, x, y, hr, pal, style) {
    var s = hr / 38;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.strokeStyle = pal.goldMid;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(0, 6, style === 'jhumka' ? 6.5 : 8.5, 0, M.TAU);
    ctx.stroke();
    ctx.fillStyle = pal.gemRuby;
    ctx.beginPath();
    ctx.arc(0, 14, 3.2, 0, M.TAU);
    ctx.fill();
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
    ctx.lineWidth = 6.0;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-span * 0.72, 0);
    ctx.quadraticCurveTo(0, 24, span * 0.72, 0);
    ctx.stroke();

    if (o.longHaar !== false) {
      ctx.strokeStyle = pal.goldMid;
      ctx.lineWidth = 3.8;
      ctx.beginPath();
      ctx.moveTo(-span * 0.80, 4);
      ctx.quadraticCurveTo(0, 58, span * 0.80, 4);
      ctx.stroke();

      ctx.fillStyle = pal.pearl;
      for (var i = -3; i <= 3; i++) {
        var u = i / 3.5;
        var px = u * span * 0.70;
        var py = 6 + (1 - u * u) * 31;
        ctx.beginPath();
        ctx.arc(px, py, 2.6, 0, M.TAU);
        ctx.fill();
      }
      ctx.fillStyle = pal.goldMid;
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.ellipse(0, 39, 8.2, 10.2, 0, 0, M.TAU);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = o.gemColor || pal.gemRuby;
      ctx.beginPath();
      ctx.ellipse(0, 39, 4.6, 6.0, 0, 0, M.TAU);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawKamarbandh(ctx, rig, palInput, opts) {
    var pal = resolvePalette(palInput);
    var o = opts || {};
    var pe = rig.pelvis;
    var hw = pe.width * 0.55;

    ctx.save();
    ctx.translate(pe.x, pe.y - 8);
    ctx.rotate(pe.angle);

    var gGold = makeGoldGradient(ctx, -hw, -8, hw, 18, pal);
    ctx.fillStyle = gGold;
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.3;

    ctx.beginPath();
    ctx.moveTo(-hw, -7);
    ctx.quadraticCurveTo(0, 5, hw, -7);
    ctx.lineTo(hw * 1.02, 11);
    ctx.quadraticCurveTo(0, 23, -hw * 1.02, 11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Embossed gold scroll trim inside Kamarbandh
    ctx.strokeStyle = pal.goldDeep;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-hw * 0.85, 2);
    ctx.quadraticCurveTo(0, 14, hw * 0.85, 2);
    ctx.stroke();

    if (rig.view !== 'back') {
      var mx = rig.view === 'hero' ? 5 : (rig.view === 'side' ? hw * 0.65 : 0);
      ctx.fillStyle = pal.goldBright;
      ctx.beginPath();
      ctx.ellipse(mx, 7, 12, 9.5, 0, 0, M.TAU);
      ctx.fill();
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 1.1;
      ctx.stroke();

      ctx.fillStyle = o.gemColor || pal.gemRuby;
      ctx.beginPath();
      ctx.ellipse(mx, 7, 7.2, 5.8, 0, 0, M.TAU);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawJaneu(ctx, rig) {
    var v = rig.view;
    var sh = v === 'back' ? rig.shoulderL : (v === 'front' ? rig.shoulderL : rig.shoulderR);
    var hp = v === 'back' ? rig.hipR : (v === 'front' ? rig.hipR : rig.hipL);

    ctx.save();
    ctx.strokeStyle = '#fff5dc';
    ctx.lineCap = 'round';
    for (var s = -1; s <= 1; s++) {
      ctx.lineWidth = s === 0 ? 1.8 : 1.1;
      ctx.globalAlpha = s === 0 ? 0.88 : 0.66;
      ctx.beginPath();
      ctx.moveTo(sh.x + s * 2.0, sh.y - 12);
      ctx.quadraticCurveTo(
        (sh.x + hp.x) * 0.5 + (v === 'hero' || v === 'side' ? 14 : 0) + s * 2.0,
        (sh.y + hp.y) * 0.5 + 8,
        hp.x + s * 1.8,
        hp.y - 10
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
    var r = rig.profile.bicepW * 1.04;

    ctx.save();
    ctx.translate(mx, my);
    ctx.rotate(-arm.upperAngle);
    var g = makeGoldGradient(ctx, -r, -8, r, 8, pal);
    ctx.fillStyle = g;
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.roundRect(-r, -7, r * 2, 14, 5);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-7, -7);
    ctx.lineTo(0, -14);
    ctx.lineTo(7, -7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = (opts && opts.gemColor) || pal.gemRuby;
    ctx.beginPath();
    ctx.arc(0, -1, 3.0, 0, M.TAU);
    ctx.fill();
    ctx.restore();
  }

  function drawKangan(ctx, arm, rig, palInput) {
    if (!arm) return;
    var pal = resolvePalette(palInput);
    var wx = M.lerp(arm.midX, arm.endX, 0.86);
    var wy = M.lerp(arm.midY, arm.endY, 0.86);
    var r = rig.profile.wristW * 1.16;

    ctx.save();
    ctx.translate(wx, wy);
    ctx.rotate(-arm.lowerAngle);
    ctx.fillStyle = makeGoldGradient(ctx, -r, -7, r, 7, pal);
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(-r, -6.5, r * 2, 13, 4);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawAnklet(ctx, foot, rig, palInput) {
    if (!foot) return;
    var pal = resolvePalette(palInput);
    var r = rig.profile.ankleW * 1.18;
    ctx.save();
    ctx.translate(foot.ankleX, foot.ankleY - 4);
    ctx.fillStyle = makeGoldGradient(ctx, -r, -6, r, 6, pal);
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(-r, -5.5, r * 2, 10, 4);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // ==========================================================================
  // 9. SACRED PROPS, HALO & REFERENCE-GRADE DARK-BRUSH VANARA TAIL
  // ==========================================================================
  function drawDivineHalo(ctx, rig, palInput, opts) {
    var pal = resolvePalette(palInput);
    var o = opts || {};
    var hd = rig.head;
    var r = (o.radius || hd.r * 2.55);
    var intensity = o.intensity !== undefined ? o.intensity : 0.65;
    if (intensity <= 0.02) return;

    ctx.save();
    ctx.translate(hd.x, hd.y - 10);

    var radG = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 1.35);
    radG.addColorStop(0.0, 'rgba(255, 238, 168, ' + (0.34 * intensity).toFixed(3) + ')');
    radG.addColorStop(0.55, 'rgba(255, 194, 64, ' + (0.18 * intensity).toFixed(3) + ')');
    radG.addColorStop(1.0, 'rgba(255, 160, 28, 0)');
    ctx.fillStyle = radG;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.35, 0, M.TAU);
    ctx.fill();

    ctx.rotate((rig.timeSec || 0) * 0.14);
    ctx.strokeStyle = pal.goldBright;
    ctx.globalAlpha = 0.54 * intensity;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.96, 0, M.TAU);
    ctx.stroke();

    ctx.lineWidth = 1.2;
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
    var angle = 0.04;
    if (mode === 'shoulder_rest') angle = -0.36;
    else if (mode === 'flight_carry') angle = M.clamp(-hand.angle * 0.45 - 0.25, -1.2, 0.9);

    ctx.translate(hand.x, hand.y);
    ctx.rotate(angle);

    var scale = (rig.profile.scale || 1) * (o.scale || 1.0);
    ctx.scale(scale, scale);

    var gShaft = makeGoldGradient(ctx, -10, -40, 10, 220, pal);
    var gHead = makeGoldGradient(ctx, -46, 150, 46, 265, pal);

    ctx.fillStyle = gShaft;
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, -44, 11, 0, M.TAU);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-7, -36);
    ctx.lineTo(7, -36);
    ctx.lineTo(12, 168);
    ctx.lineTo(-12, 168);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = pal.zariCrimson;
    ctx.fillRect(-8.5, -18, 17, 36);
    ctx.strokeStyle = pal.goldMid;
    ctx.lineWidth = 1.5;
    for (var gy = -12; gy <= 14; gy += 8) {
      ctx.beginPath();
      ctx.moveTo(-8.5, gy);
      ctx.lineTo(8.5, gy + 4);
      ctx.stroke();
    }

    ctx.fillStyle = gHead;
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-14, 164);
    ctx.quadraticCurveTo(-52, 184, -44, 224);
    ctx.quadraticCurveTo(-36, 256, 0, 264);
    ctx.quadraticCurveTo(36, 256, 44, 224);
    ctx.quadraticCurveTo(52, 184, 14, 164);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Carved Lotus Petal Flutes + Specular Gold Gleams (Reference Image #1 vibe!)
    ctx.strokeStyle = pal.goldDeep;
    ctx.lineWidth = 1.7;
    for (var fl = -2; fl <= 2; fl++) {
      ctx.beginPath();
      ctx.moveTo(fl * 5, 168);
      ctx.quadraticCurveTo(fl * 20, 214, fl * 7, 258);
      ctx.stroke();
    }
    ctx.strokeStyle = pal.goldBright;
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(-6, 174);
    ctx.quadraticCurveTo(-22, 214, -9, 252);
    ctx.stroke();
    ctx.globalAlpha = 1;

    ctx.fillStyle = pal.goldBright;
    ctx.beginPath();
    ctx.moveTo(-10, 261);
    ctx.lineTo(0, 278);
    ctx.lineTo(10, 261);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  /**
   * Reference-Grade Open Sweeping Vanara Tail with 3D Fur Shading & Lush Dark Brush Tip!
   */
  function drawVanaraTail(ctx, rig, palInput, opts) {
    var pts = rig.physics && rig.physics.tail;
    if (!pts || pts.length < 5) return;
    var pal = resolvePalette(palInput);
    var o = opts || {};
    var baseR = (o.thickness || 10.5) * (rig.profile.scale || 1);

    var left = [];
    var right = [];
    var normals = [];

    for (var i = 0; i < pts.length; i++) {
      var cur = pts[i];
      var next = pts[Math.min(pts.length - 1, i + 1)];
      var prev = pts[Math.max(0, i - 1)];
      var dx = next.x - prev.x;
      var dy = next.y - prev.y;
      var d = Math.hypot(dx, dy) || 1;
      var nx = -dy / d;
      var ny = dx / d;
      // Sleek muscular root tapering gracefully down to slender neck before dark brush tip
      var r = baseR * M.lerp(1.05, 0.44, Math.pow(cur.t, 0.78));
      left.push({ x: cur.x + nx * r, y: cur.y + ny * r });
      right.push({ x: cur.x - nx * r, y: cur.y - ny * r });
      normals.push({ nx: nx, ny: ny, r: r, ux: dx / d, uy: dy / d });
    }

    var tip = pts[pts.length - 1];
    var tipN = normals[normals.length - 1];
    var furLight = o.furLight || pal.furLight;
    var furMid = o.furMid || pal.furMid;
    var furDark = o.furDark || pal.furDark;
    var furBrush = o.furBrush || pal.furBrush;

    ctx.save();

    // 1. Main Cylindrical Furred Tail Shaft (Smooth Quadratic Spline)
    ctx.beginPath();
    ctx.moveTo(left[0].x, left[0].y);
    for (var a = 1; a < left.length - 1; a++) {
      ctx.quadraticCurveTo(left[a].x, left[a].y, (left[a].x + left[a + 1].x) * 0.5, (left[a].y + left[a + 1].y) * 0.5);
    }
    ctx.lineTo(left[left.length - 1].x, left[left.length - 1].y);
    ctx.lineTo(right[right.length - 1].x, right[right.length - 1].y);
    for (var b = right.length - 2; b >= 1; b--) {
      ctx.quadraticCurveTo(right[b].x, right[b].y, (right[b].x + right[b - 1].x) * 0.5, (right[b].y + right[b - 1].y) * 0.5);
    }
    ctx.lineTo(right[0].x, right[0].y);
    ctx.closePath();

    var tg = ctx.createLinearGradient(pts[0].x, pts[0].y, tip.x, tip.y);
    tg.addColorStop(0.0, furMid);
    tg.addColorStop(0.45, furLight);
    tg.addColorStop(0.85, furMid);
    tg.addColorStop(1.0, furDark);
    ctx.fillStyle = tg;
    ctx.fill();

    // Clipped 3D cylindrical fur highlight + underside shadow
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = furDark;
    ctx.globalAlpha = 0.50;
    ctx.lineWidth = baseR * 0.65;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(right[0].x, right[0].y);
    for (var s = 1; s < right.length; s++) ctx.lineTo(right[s].x, right[s].y);
    ctx.stroke();

    ctx.strokeStyle = pal.skinRim;
    ctx.globalAlpha = 0.34;
    ctx.lineWidth = baseR * 0.30;
    ctx.beginPath();
    ctx.moveTo(left[1].x, left[1].y);
    for (var h = 2; h < left.length - 1; h++) ctx.lineTo(left[h].x, left[h].y);
    ctx.stroke();
    ctx.restore();

    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.25;
    ctx.stroke();

    // 2. Iconic Hanging Lush Dark Feathered Fur-Brush Tip (EXACT Reference Image #1!)
    var bLen = baseR * 4.4;
    var bW = baseR * 1.48;
    var bStartX = tip.x - tipN.ux * 4;
    var bStartY = tip.y - tipN.uy * 4;
    var bEndX = tip.x + tipN.ux * bLen;
    var bEndY = tip.y + tipN.uy * bLen;
    var bMidX = tip.x + tipN.ux * bLen * 0.42;
    var bMidY = tip.y + tipN.uy * bLen * 0.42;

    var bg = ctx.createLinearGradient(bStartX, bStartY, bEndX, bEndY);
    bg.addColorStop(0.0, furMid);
    bg.addColorStop(0.32, furDark);
    bg.addColorStop(1.0, furBrush);

    ctx.beginPath();
    ctx.moveTo(bStartX, bStartY);
    ctx.quadraticCurveTo(bMidX + tipN.nx * bW, bMidY + tipN.ny * bW, bEndX, bEndY);
    ctx.quadraticCurveTo(bMidX - tipN.nx * bW, bMidY - tipN.ny * bW, bStartX, bStartY);
    ctx.closePath();
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.1;
    ctx.stroke();

    // Fine feathery fur-strand highlights inside brush tip
    ctx.strokeStyle = furLight;
    ctx.globalAlpha = 0.36;
    ctx.lineWidth = 1.2;
    for (var st = -1; st <= 1; st++) {
      ctx.beginPath();
      ctx.moveTo(bStartX + tipN.nx * st * 3, bStartY + tipN.ny * st * 3);
      ctx.quadraticCurveTo(
        bMidX + tipN.nx * st * bW * 0.48,
        bMidY + tipN.ny * st * bW * 0.48,
        bEndX - tipN.ux * (Math.abs(st) * 8) + tipN.nx * st * 4,
        bEndY - tipN.uy * (Math.abs(st) * 8) + tipN.ny * st * 4
      );
      ctx.stroke();
    }

    ctx.restore();
  }

  // ==========================================================================
  // 10. BUILT-IN PHASE 1 CALIBRATION HERO (SCULPTED CINEMA STANDARD!)
  // ==========================================================================
  function drawCalibrationHero(ctx, rig, expr, opts) {
    var o = opts || {};
    var pal = resolvePalette(o.palette);
    var exportMode = !!o.exportMode;
    var texSize = o.texSize || CM.size;
    var jewelryCfg = { bajuband: { gemColor: pal.gemRuby }, kangan: true };

    // Layer 1: Divine Chakra Halo behind everything
    drawDivineHalo(ctx, rig, pal, { intensity: o.aura !== undefined ? o.aura : 0.60 });

    // Layer 2: Opaque Shaded Angavastra Flowing Gracefully BEHIND Shoulders + Hair + Open Tail!
    drawFlowingAngavastra(ctx, rig.physics.clothLeft, pal, { width: 18, alpha: 1.0 });
    drawFlowingAngavastra(ctx, rig.physics.clothRight, pal, { width: 19, alpha: 1.0 });

    if (!rig.depth.hairOverBack) {
      drawFlowingHairMass(ctx, rig, pal, { lengthScale: 1.05 });
    }
    if (!rig.depth.tailOverBack && rig.profile.hasTail) {
      drawVanaraTail(ctx, rig, pal);
    }

    // Layer 3: ZERO-JOINT SUPER-SAMPLED SCULPTED BODY PASS (Consistent Golden-Bronze Skin!)
    drawUnifiedBodyPass(ctx, rig, pal, {
      exportMode: exportMode,
      texSize: texSize,
      jewelry: jewelryCfg,
      drawAnklet: drawAnklet
    });

    // Layer 4: Organic Rounded Silk Dhoti (ZERO sharp hip corners!) + Janeu + Jewelry
    drawTailoredDhoti(ctx, rig, pal);
    drawJaneu(ctx, rig, pal);
    drawKamarbandh(ctx, rig, pal);
    drawNecklaceHaar(ctx, rig, pal);

    // Layer 5: Back-View Vanara Tail OVER Dhoti!
    if (rig.depth.tailOverBack && rig.profile.hasTail) {
      drawVanaraTail(ctx, rig, pal);
    }

    // Layer 6: Sculpted 4-View Mythological Head (100% matched skin tone!) + Carved Temple Mukut
    drawMythologicalHead(ctx, rig, expr, pal, {
      tilak: 'vaishnav_gold',
      muzzleStyle: 'human'
    });
    drawKiritaMukut(ctx, rig, pal, { tiers: 2 });

    // Layer 7: Back-View Flowing Hair Cascading OVER Nape & Upper Back!
    if (rig.depth.hairOverBack) {
      drawFlowingHairMass(ctx, rig, pal, { lengthScale: 1.1 });
    }

    // Layer 8: Upright Carved 24K Gold Gada anchored to gripping hand
    if (o.showGada !== false && rig.propMode !== 'hidden') {
      drawGoldenGada(ctx, rig, pal, { mode: rig.propMode, hand: 'R' });
    }

    // Layer 9: Zero-Seam Near Foreground Arm(s) with `destination-out` Shoulder Punch!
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
  STUDIO.registerModule('sacred_art', SacredArtAPI, { version: '6.2.0', phase: 1 });
})(window);