/**
 * ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO v5.0
 * FILE 5: core/sacred_art.js
 * ----------------------------------------------------------------------------
 * Shared Royal Indian Mythological Art, Shading & Ornament Atelier:
 *  - Authentic Skin, Silk & 5-Stop Metallic Gold Palettes
 *  - Painterly 3-Tone Volume Limb Renderer (3D Light & Rim-Light Driven!)
 *  - Flowing Silk Ribbon + Double Gold Zari Border Renderer
 *  - All 11 Indian Mudra Hand Styles (Namaste, Abhaya, Chin, Fist, Stop...)
 *  - Expressive Kamal-Nayan Cinema Eyes & Viseme Lip-Sync Mouths
 *  - Royal Ornaments: Kirita Mukut, Apsara Maang-Tikka, Jhumka/Kundal,
 *    Multi-Layer Haar, Bajuband, Kamarbandh, Sacred Tilaks & Rotating
 *    Offscreen-Baked Divine Mandala Halos (60fps Tablet Safe!)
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
  // 1. OFFSCREEN CANVAS BAKING CACHE (Ultra-Detail @ 60fps on Android Tablet!)
  // --------------------------------------------------------------------------
  const _cacheMap = new Map();
  const MAX_CACHE_ENTRIES = 64;

  function getCachedCanvas(key, w, h, drawFn) {
    if (_cacheMap.has(key)) return _cacheMap.get(key);
    const c = document.createElement('canvas');
    c.width = Math.max(2, Math.round(w));
    c.height = Math.max(2, Math.round(h));
    const ctx = c.getContext('2d');
    drawFn(ctx, c.width, c.height);

    if (_cacheMap.size >= MAX_CACHE_ENTRIES) {
      const oldestKey = _cacheMap.keys().next().value;
      _cacheMap.delete(oldestKey);
    }
    _cacheMap.set(key, c);
    return c;
  }

  // --------------------------------------------------------------------------
  // 2. MYTHOLOGICAL MASTER PALETTES (Skin Ramps, Royal Silks, Sacred Metals)
  // --------------------------------------------------------------------------
  const PALETTES = {
    skin: {
      hanuman_golden: {
        highlight: '#ffe4b8',
        base: '#f2b368',
        midShadow: '#cc7b32',
        deepShadow: '#7d4013',
        blush: 'rgba(225, 92, 52, 0.22)',
        outline: '#451d08'
      },
      anjana_divine: {
        highlight: '#fff3e2',
        base: '#f7cba2',
        midShadow: '#d89b6e',
        deepShadow: '#945736',
        blush: 'rgba(235, 102, 102, 0.24)',
        outline: '#4d2316'
      },
      anjana_vanari: {
        highlight: '#fadcb8',
        base: '#db9f6b',
        midShadow: '#aa6c3d',
        deepShadow: '#66381a',
        blush: 'rgba(210, 95, 65, 0.2)',
        outline: '#3e1c0b'
      },
      jambavan_fur: {
        highlight: '#a98a6f',
        base: '#6b4d38',
        midShadow: '#432d1e',
        deepShadow: '#23150d',
        blush: 'rgba(180, 110, 80, 0.14)',
        outline: '#160c07'
      },
      vayudev_celestial: {
        highlight: '#f0fffc',
        base: '#b7f2e9',
        midShadow: '#5db7bd',
        deepShadow: '#245d6d',
        blush: 'rgba(130, 255, 240, 0.22)',
        outline: '#123945'
      },
      kesari_royal: {
        highlight: '#f9d59e',
        base: '#d99549',
        midShadow: '#a36124',
        deepShadow: '#5e2f0e',
        blush: 'rgba(215, 95, 55, 0.18)',
        outline: '#381907'
      },
      // Exact Valmiki Ramayana Simile: "पके हुए सुनहरे धान की बाली के समान आभा"
      bal_paddy_gold: {
        highlight: '#fff9d6',
        base: '#fbd56e',
        midShadow: '#dc9d2f',
        deepShadow: '#8c550e',
        blush: 'rgba(245, 118, 72, 0.28)',
        outline: '#542c06'
      }
    },

    silk: {
      // Exact Valmiki Uttara Kanda: Peela Vastra with Gehri Laal Zari Kinari!
      anjana_yellow_red: {
        light: '#fff08a',
        base: '#f4bc26',
        shadow: '#b8760a',
        deep: '#734204',
        border: '#b50e28',
        borderDark: '#690415',
        zari: '#ffe794'
      },
      hanuman_saffron: {
        light: '#ffba5c',
        base: '#f06818',
        shadow: '#ad3506',
        deep: '#661a02',
        border: '#8c0b1c',
        borderDark: '#4d030d',
        zari: '#ffd966'
      },
      apsara_swarglok: {
        light: '#ffe3f1',
        base: '#f29bc4',
        shadow: '#bd578b',
        deep: '#752753',
        border: '#1c969c',
        borderDark: '#0e5259',
        zari: '#ffe999'
      },
      vayu_celestial: {
        light: '#e8fffb',
        base: '#6ce2d6',
        shadow: '#279199',
        deep: '#104c59',
        border: '#d4f7ff',
        borderDark: '#52b8c7',
        zari: '#fff4c2'
      },
      royal_crimson: {
        light: '#f04c5f',
        base: '#b3122a',
        shadow: '#730618',
        deep: '#40020c',
        border: '#e5a92e',
        borderDark: '#8c5708',
        zari: '#ffea9c'
      },
      jambavan_sash: {
        light: '#e6c38c',
        base: '#b88542',
        shadow: '#7a4f1b',
        deep: '#45290b',
        border: '#7a1919',
        borderDark: '#420a0a',
        zari: '#f5d278'
      }
    }
  };

  // --------------------------------------------------------------------------
  // 3. 5-STOP SPECULAR METALLIC GOLD GRADIENT (Never Flat Yellow!)
  // --------------------------------------------------------------------------
  function createGoldGradient(ctx, x0, y0, x1, y1, tone = 'royal') {
    if (Math.hypot(x1 - x0, y1 - y0) < 0.5) x1 = x0 + 1;
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    if (tone === 'silver') {
      g.addColorStop(0.0, '#ffffff');
      g.addColorStop(0.24, '#d9f4fa');
      g.addColorStop(0.55, '#8cb8c7');
      g.addColorStop(0.82, '#4a6f7d');
      g.addColorStop(1.0, '#c2e5ed');
    } else if (tone === 'bronze') {
      g.addColorStop(0.0, '#ffe3a8');
      g.addColorStop(0.25, '#cf8f3a');
      g.addColorStop(0.58, '#8a5216');
      g.addColorStop(0.85, '#4d2907');
      g.addColorStop(1.0, '#b87a2a');
    } else {
      // 24K Temple Royal Gold
      g.addColorStop(0.0, '#fff9d6');
      g.addColorStop(0.22, '#ffd859');
      g.addColorStop(0.52, '#d49019');
      g.addColorStop(0.82, '#7d4905');
      g.addColorStop(1.0, '#eab33b');
    }
    return g;
  }

  // --------------------------------------------------------------------------
  // 4. PAINTERLY SCULPTED LIMB & ORGANIC BODY PART RENDERER (3D Lit + Rim!)
  // --------------------------------------------------------------------------
  function drawSculptedLimb(ctx, p0, p1, r0, r1, ramp, localEnv = null, opts = {}) {
    const dx = p1.x - p0.x;
    const dy = p1.y - p0.y;
    const len = Math.hypot(dx, dy);
    if (len < 1) return;

    const nx = -dy / len; // perpendicular left-side normal
    const ny = dx / len;
    const bulge = opts.muscleBulge || 0; // +0.25 muscular biceps/calves, -0.05 slender
    const midX = (p0.x + p1.x) * 0.5;
    const midY = (p0.y + p1.y) * 0.5;
    const midR = (r0 + r1) * 0.5 * (1 + bulge);

    // Light direction in local rig space (+1 = light hits front/+X side)
    const lightX = localEnv ? localEnv.localLightX : 0.6;
    const rimColor = localEnv ? localEnv.rimColor : '#99d6ff';
    const rimIntensity = localEnv ? clamp(localEnv.rimIntensity * 0.42, 0.15, 0.85) : 0.45;

    ctx.save();

    // Organic sculpted tapered capsule path
    ctx.beginPath();
    ctx.moveTo(p0.x + nx * r0, p0.y + ny * r0);
    ctx.quadraticCurveTo(
      midX + nx * midR,
      midY + ny * midR,
      p1.x + nx * r1,
      p1.y + ny * r1
    );
    ctx.arc(p1.x, p1.y, r1, Math.atan2(ny, nx), Math.atan2(-ny, -nx), false);
    ctx.quadraticCurveTo(
      midX - nx * midR,
      midY - ny * midR,
      p0.x - nx * r0,
      p0.y - ny * r0
    );
    ctx.arc(p0.x, p0.y, r0, Math.atan2(-ny, -nx), Math.atan2(ny, nx), false);
    ctx.closePath();

    // 3-Tone Volume Gradient driven by 3D World Key Light direction!
    const sideSign = lightX >= 0 ? 1 : -1;
    const maxR = Math.max(r0, r1, midR);
    const gx0 = midX + nx * maxR * sideSign;
    const gy0 = midY + ny * maxR * sideSign;
    const gx1 = midX - nx * maxR * sideSign;
    const gy1 = midY - ny * maxR * sideSign;

    const grad = ctx.createLinearGradient(gx0, gy0, gx1, gy1);
    grad.addColorStop(0.0, ramp.highlight);
    grad.addColorStop(0.32, ramp.base);
    grad.addColorStop(0.75, ramp.midShadow);
    grad.addColorStop(1.0, ramp.deepShadow);

    ctx.fillStyle = grad;
    ctx.fill();

    // Subtle Muscle Definition / Painterly Inner Highlight
    if (opts.muscleBulge && opts.muscleBulge > 0.12) {
      ctx.save();
      ctx.clip();
      ctx.strokeStyle = 'rgba(255, 245, 215, 0.22)';
      ctx.lineWidth = Math.max(2, r0 * 0.22);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(p0.x + nx * r0 * 0.35 * sideSign, p0.y + ny * r0 * 0.35 * sideSign);
      ctx.quadraticCurveTo(
        midX + nx * midR * 0.55 * sideSign,
        midY + ny * midR * 0.55 * sideSign,
        p1.x + nx * r1 * 0.25 * sideSign,
        p1.y + ny * r1 * 0.25 * sideSign
      );
      ctx.stroke();
      ctx.restore();
    }

    // 3D World Rim-Light Accent Edge (on back edge opposite key light!)
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = rimColor;
    ctx.globalAlpha = rimIntensity * (opts.rimScale ?? 0.65);
    ctx.lineWidth = Math.max(2, Math.min(r0, r1) * 0.28);
    ctx.beginPath();
    ctx.moveTo(p0.x - nx * r0 * sideSign, p0.y - ny * r0 * sideSign);
    ctx.quadraticCurveTo(
      midX - nx * midR * sideSign,
      midY - ny * midR * sideSign,
      p1.x - nx * r1 * sideSign,
      p1.y - ny * r1 * sideSign
    );
    ctx.stroke();
    ctx.restore();

    // Warm Painterly Ink Contour
    ctx.strokeStyle = ramp.outline || '#3b1c0b';
    ctx.lineWidth = opts.outlineWidth ?? Math.max(1.5, r1 * 0.1);
    ctx.stroke();

    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // 5. FLOWING SILK RIBBON + DOUBLE GOLD ZARI BORDER (Pallu / Uttariya / Sash)
  // --------------------------------------------------------------------------
  function drawSilkRibbon(ctx, pts, widthStart, widthEnd, silk, opts = {}) {
    if (!pts || pts.length < 2) return;
    const n = pts.length;
    const leftEdge = [];
    const rightEdge = [];

    for (let i = 0; i < n; i++) {
      const frac = i / (n - 1);
      const prev = pts[Math.max(0, i - 1)];
      const next = pts[Math.min(n - 1, i + 1)];
      let tx = next.x - prev.x;
      let ty = next.y - prev.y;
      const tLen = Math.hypot(tx, ty) || 1;
      tx /= tLen;
      ty /= tLen;
      const nx = -ty;
      const ny = tx;

      const halfW = (widthStart + (widthEnd - widthStart) * frac) * 0.5;
      leftEdge.push({ x: pts[i].x + nx * halfW, y: pts[i].y + ny * halfW });
      rightEdge.push({ x: pts[i].x - nx * halfW, y: pts[i].y - ny * halfW });
    }

    ctx.save();
    if (opts.alpha !== undefined) ctx.globalAlpha = opts.alpha;

    // Main flowing silk polygon
    ctx.beginPath();
    ctx.moveTo(leftEdge[0].x, leftEdge[0].y);
    for (let i = 1; i < n; i++) ctx.lineTo(leftEdge[i].x, leftEdge[i].y);
    for (let i = n - 1; i >= 0; i--) ctx.lineTo(rightEdge[i].x, rightEdge[i].y);
    ctx.closePath();

    const grad = ctx.createLinearGradient(pts[0].x, pts[0].y, pts[n - 1].x, pts[n - 1].y);
    grad.addColorStop(0.0, silk.light);
    grad.addColorStop(0.45, silk.base);
    grad.addColorStop(0.85, silk.shadow);
    grad.addColorStop(1.0, silk.deep);
    ctx.fillStyle = grad;
    ctx.fill();

    // Inner painterly silk sheen & pleat fold lines
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = 'rgba(255, 255, 235, 0.26)';
    ctx.lineWidth = Math.max(1.5, widthStart * 0.08);
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const mx = pts[i].x + (leftEdge[i].x - pts[i].x) * 0.35;
      const my = pts[i].y + (leftEdge[i].y - pts[i].y) * 0.35;
      if (i === 0) ctx.moveTo(mx, my);
      else ctx.lineTo(mx, my);
    }
    ctx.stroke();

    ctx.strokeStyle = 'rgba(60, 20, 5, 0.18)';
    ctx.lineWidth = Math.max(1.2, widthStart * 0.06);
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const mx = pts[i].x + (rightEdge[i].x - pts[i].x) * 0.38;
      const my = pts[i].y + (rightEdge[i].y - pts[i].y) * 0.38;
      if (i === 0) ctx.moveTo(mx, my);
      else ctx.lineTo(mx, my);
    }
    ctx.stroke();
    ctx.restore();

    // Authentic Indian Border + Gold Zari Piping along both cloth edges!
    const borderW = opts.borderWidth ?? Math.max(4, widthEnd * 0.13);
    drawZariBorderAlongPoints(ctx, leftEdge, borderW, silk.border, silk.zari);
    drawZariBorderAlongPoints(ctx, rightEdge, borderW, silk.border, silk.zari);

    // Rich Decorative Pallu End-Band (Crimson + Gold Zari Tassels/Fringes)
    if (opts.palluEnd !== false) {
      const lEnd = leftEdge[n - 1];
      const rEnd = rightEdge[n - 1];
      ctx.strokeStyle = silk.border;
      ctx.lineWidth = borderW * 1.4;
      ctx.lineCap = 'butt';
      ctx.beginPath();
      ctx.moveTo(lEnd.x, lEnd.y);
      ctx.lineTo(rEnd.x, rEnd.y);
      ctx.stroke();

      ctx.strokeStyle = silk.zari;
      ctx.lineWidth = Math.max(1.5, borderW * 0.34);
      ctx.beginPath();
      ctx.moveTo(lEnd.x, lEnd.y);
      ctx.lineTo(rEnd.x, rEnd.y);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawZariBorderAlongPoints(ctx, edgePts, width, borderColor, zariColor = '#ffe794') {
    if (!edgePts || edgePts.length < 2) return;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Base rich crimson/contrast border stripe
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(edgePts[0].x, edgePts[0].y);
    for (let i = 1; i < edgePts.length; i++) ctx.lineTo(edgePts[i].x, edgePts[i].y);
    ctx.stroke();

    // Inner gleaming woven gold zari thread (dashed diamond effect!)
    ctx.strokeStyle = zariColor;
    ctx.lineWidth = Math.max(1.2, width * 0.3);
    ctx.setLineDash([width * 0.9, width * 0.6]);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // 6. ALL 11 EXPRESSIVE INDIAN MUDRA HANDS + GOLD KANGAN CUFFS
  // --------------------------------------------------------------------------
  function drawMudraHand(ctx, wrist, tip, handStyle, scale, ramp, opts = {}) {
    const dx = tip.x - wrist.x;
    const dy = tip.y - wrist.y;
    const ang = Math.atan2(dy, dx);
    const s = Math.max(10, scale);

    ctx.save();
    ctx.translate(wrist.x, wrist.y);
    ctx.rotate(ang);

    // Optional Gold Kangan / Bangles at wrist
    if (opts.kangan !== false) {
      const kCount = opts.bangleCount || 2;
      for (let i = 0; i < kCount; i++) {
        const kx = -s * (0.12 + i * 0.16);
        ctx.fillStyle = createGoldGradient(ctx, kx, -s * 0.45, kx, s * 0.45);
        ctx.beginPath();
        ctx.roundRect(kx - s * 0.06, -s * 0.42, s * 0.12, s * 0.84, s * 0.06);
        ctx.fill();
        ctx.strokeStyle = '#693b04';
        ctx.lineWidth = Math.max(1, s * 0.035);
        ctx.stroke();
      }
    }

    const fillPalm = () => {
      const g = ctx.createLinearGradient(0, -s * 0.4, s * 0.9, s * 0.4);
      g.addColorStop(0, ramp.highlight);
      g.addColorStop(0.55, ramp.base);
      g.addColorStop(1, ramp.midShadow);
      return g;
    };

    ctx.fillStyle = fillPalm();
    ctx.strokeStyle = ramp.outline || '#451d08';
    ctx.lineWidth = Math.max(1.2, s * 0.055);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    switch (handStyle) {
      case 'fist':
      case 'hold_weapon': {
        ctx.beginPath();
        ctx.roundRect(0, -s * 0.36, s * 0.72, s * 0.72, s * 0.24);
        ctx.fill();
        ctx.stroke();
        // Folded knuckle creases + tucked thumb
        ctx.beginPath();
        ctx.moveTo(s * 0.22, -s * 0.18); ctx.lineTo(s * 0.62, -s * 0.18);
        ctx.moveTo(s * 0.22, 0); ctx.lineTo(s * 0.64, 0);
        ctx.moveTo(s * 0.22, s * 0.18); ctx.lineTo(s * 0.6, s * 0.18);
        ctx.stroke();
        // Thumb wrapping over
        ctx.beginPath();
        ctx.roundRect(s * 0.14, -s * 0.42, s * 0.44, s * 0.24, s * 0.1);
        ctx.fill();
        ctx.stroke();
        break;
      }

      case 'namaste': {
        // Graceful joined palms pointing upward/forward
        ctx.beginPath();
        ctx.moveTo(0, -s * 0.26);
        ctx.quadraticCurveTo(s * 0.55, -s * 0.32, s * 1.12, -s * 0.04);
        ctx.quadraticCurveTo(s * 0.6, s * 0.3, 0, s * 0.24);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Delicate center seam between pressed palms
        ctx.beginPath();
        ctx.moveTo(s * 0.15, 0);
        ctx.lineTo(s * 1.02, -s * 0.02);
        ctx.stroke();
        break;
      }

      case 'abhaya':
      case 'palm_stop':
      case 'varada': {
        // Open divine blessing palm with slender tapered fingers + optional palm lotus/alta tint
        ctx.beginPath();
        ctx.ellipse(s * 0.36, 0, s * 0.38, s * 0.32, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // 4 graceful fingers + thumb
        const fingers = [
          { y: -s * 0.24, len: s * 0.85, w: s * 0.12, ang: -0.14 },
          { y: -s * 0.08, len: s * 0.96, w: s * 0.125, ang: -0.04 },
          { y: s * 0.08,  len: s * 0.92, w: s * 0.12, ang: 0.05 },
          { y: s * 0.23,  len: s * 0.76, w: s * 0.105, ang: 0.16 }
        ];
        fingers.forEach((f) => {
          ctx.save();
          ctx.translate(s * 0.34, f.y);
          ctx.rotate(f.ang);
          ctx.beginPath();
          ctx.roundRect(0, -f.w * 0.5, f.len * 0.72, f.w, f.w * 0.5);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        });
        // Thumb
        ctx.save();
        ctx.translate(s * 0.18, -s * 0.26);
        ctx.rotate(-0.62);
        ctx.beginPath();
        ctx.roundRect(0, -s * 0.08, s * 0.52, s * 0.16, s * 0.08);
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        // Sacred divine golden dot / alta tint in center of blessing palm!
        if (handStyle === 'abhaya' || handStyle === 'varada') {
          ctx.fillStyle = 'rgba(255, 200, 75, 0.55)';
          ctx.beginPath();
          ctx.arc(s * 0.38, 0, s * 0.14, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }

      case 'chin_mudra': {
        // Thumb & index finger forming sacred circle, 3 fingers gracefully extended!
        ctx.beginPath();
        ctx.ellipse(s * 0.34, 0, s * 0.34, s * 0.28, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // 3 graceful extended fingers
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.roundRect(s * 0.42, (-0.1 + i * 0.14) * s, s * (0.58 - i * 0.06), s * 0.11, s * 0.05);
          ctx.fill();
          ctx.stroke();
        }
        // Sacred O-ring formed by index & thumb
        ctx.strokeStyle = ramp.outline || '#451d08';
        ctx.lineWidth = Math.max(2, s * 0.09);
        ctx.beginPath();
        ctx.arc(s * 0.52, -s * 0.24, s * 0.16, 0, Math.PI * 2);
        ctx.stroke();
        break;
      }

      case 'pointing': {
        // Wise storyteller pointing finger
        ctx.beginPath();
        ctx.roundRect(0, -s * 0.28, s * 0.58, s * 0.56, s * 0.18);
        ctx.fill();
        ctx.stroke();
        // Extended index finger
        ctx.beginPath();
        ctx.roundRect(s * 0.42, -s * 0.24, s * 0.68, s * 0.15, s * 0.07);
        ctx.fill();
        ctx.stroke();
        break;
      }

      case 'hold_cloth': {
        // Delicate curved grip holding silk pallu
        ctx.beginPath();
        ctx.ellipse(s * 0.36, 0, s * 0.36, s * 0.28, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.roundRect(s * 0.36, (-0.2 + i * 0.16) * s, s * 0.38, s * 0.13, s * 0.06);
          ctx.fill();
          ctx.stroke();
        }
        break;
      }

      default: {
        // Graceful open / relaxed Indian classical hand
        ctx.beginPath();
        ctx.moveTo(0, -s * 0.24);
        ctx.quadraticCurveTo(s * 0.42, -s * 0.34, s * 0.96, -s * 0.12);
        ctx.quadraticCurveTo(s * 1.05, 0, s * 0.9, s * 0.18);
        ctx.quadraticCurveTo(s * 0.42, s * 0.32, 0, s * 0.24);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Subtle finger separation lines
        ctx.lineWidth = Math.max(1, s * 0.035);
        ctx.beginPath();
        ctx.moveTo(s * 0.55, -s * 0.08); ctx.lineTo(s * 0.92, -s * 0.04);
        ctx.moveTo(s * 0.55, s * 0.06); ctx.lineTo(s * 0.88, s * 0.09);
        ctx.stroke();
        break;
      }
    }

    // Optional delicate crimson Alta tint on fingertips (for Mata Anjana / Apsara!)
    if (opts.altaTint) {
      ctx.fillStyle = 'rgba(204, 24, 52, 0.36)';
      ctx.beginPath();
      ctx.arc(s * 0.88, 0, s * 0.16, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // 7. EXPRESSIVE KAMAL-NAYAN CINEMA EYE & VISEME LIP-SYNC MOUTH
  // --------------------------------------------------------------------------
  function drawCinemaEye(ctx, cx, cy, rx, ry, opts = {}) {
    const open = clamp(opts.eyeOpen ?? 1.0, 0, 1);
    const lookX = clamp(opts.lookX ?? 0.2, -1, 1);
    const lookY = clamp(opts.lookY ?? 0.0, -1, 1);
    const irisColor = opts.irisColor || '#4a2511';
    const irisGlow = opts.irisGlow || '#a65e26';
    const kajal = opts.kajal ?? 0.65; // Higher for Apsara/Anjana, moderate for heroes

    ctx.save();
    ctx.translate(cx, cy);

    // Closed eye / Meditative peaceful lash arc
    if (open < 0.12) {
      ctx.strokeStyle = '#240f08';
      ctx.lineWidth = Math.max(2, ry * 0.32);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-rx * 1.02, -ry * 0.08);
      ctx.quadraticCurveTo(0, ry * 0.62, rx * 1.08, -ry * 0.05);
      ctx.stroke();

      // Delicate upper eyelid fold line
      ctx.strokeStyle = 'rgba(90, 42, 22, 0.42)';
      ctx.lineWidth = Math.max(1.2, ry * 0.14);
      ctx.beginPath();
      ctx.moveTo(-rx * 0.85, -ry * 0.45);
      ctx.quadraticCurveTo(0, -ry * 0.9, rx * 0.85, -ry * 0.4);
      ctx.stroke();
      ctx.restore();
      return;
    }

    const curRy = ry * open;

    // 1. Lotus/Almond Sclera Shape
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-rx, 0);
    ctx.bezierCurveTo(-rx * 0.45, -curRy * 1.25, rx * 0.55, -curRy * 1.2, rx, 0);
    ctx.bezierCurveTo(rx * 0.5, curRy * 1.08, -rx * 0.5, curRy * 1.08, -rx, 0);
    ctx.closePath();

    // Warm realistic sclera (never sterile pure neon white!)
    const sclGrad = ctx.createLinearGradient(0, -curRy, 0, curRy);
    sclGrad.addColorStop(0.0, '#d8cfc6'); // soft shadow under upper lid
    sclGrad.addColorStop(0.32, '#fffbf5');
    sclGrad.addColorStop(1.0, '#efe3d8');
    ctx.fillStyle = sclGrad;
    ctx.fill();

    // Clip Iris & Pupil cleanly inside eye opening
    ctx.clip();

    const irisR = Math.min(rx * 0.58, ry * 0.95);
    const ix = lookX * rx * 0.28;
    const iy = lookY * curRy * 0.25;

    // Multi-stop luminous Iris
    const iGrad = ctx.createRadialGradient(ix, iy + irisR * 0.22, irisR * 0.1, ix, iy, irisR);
    iGrad.addColorStop(0.0, irisGlow);
    iGrad.addColorStop(0.6, irisColor);
    iGrad.addColorStop(1.0, '#140905');
    ctx.fillStyle = iGrad;
    ctx.beginPath();
    ctx.arc(ix, iy, irisR, 0, Math.PI * 2);
    ctx.fill();

    // Deep Pupil
    ctx.fillStyle = '#090403';
    ctx.beginPath();
    ctx.arc(ix, iy, irisR * 0.48, 0, Math.PI * 2);
    ctx.fill();

    // Twin Wet Specular Catchlights (Makes eyes look 100% ALIVE!)
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ix - irisR * 0.3, iy - irisR * 0.3, irisR * 0.24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 250, 225, 0.78)';
    ctx.beginPath();
    ctx.arc(ix + irisR * 0.28, iy + irisR * 0.25, irisR * 0.11, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore(); // End eye clip

    // 2. Crisp Upper Lash / Kajal Wing
    ctx.strokeStyle = '#1b0b07';
    ctx.lineWidth = Math.max(2, ry * (0.24 + kajal * 0.18));
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-rx * 1.05, ry * 0.04);
    ctx.bezierCurveTo(-rx * 0.45, -curRy * 1.28, rx * 0.58, -curRy * 1.24, rx * (1.08 + kajal * 0.18), -curRy * 0.14);
    ctx.stroke();

    // Soft lower lash contour
    ctx.strokeStyle = 'rgba(42, 18, 12, 0.55)';
    ctx.lineWidth = Math.max(1.2, ry * 0.14);
    ctx.beginPath();
    ctx.moveTo(-rx * 0.88, curRy * 0.16);
    ctx.quadraticCurveTo(0, curRy * 1.02, rx * 0.9, curRy * 0.12);
    ctx.stroke();

    // Upper eyelid depth crease
    ctx.strokeStyle = 'rgba(95, 45, 24, 0.45)';
    ctx.lineWidth = Math.max(1.2, ry * 0.12);
    ctx.beginPath();
    ctx.moveTo(-rx * 0.85, -curRy * 1.15);
    ctx.quadraticCurveTo(0, -curRy * 1.72, rx * 0.92, -curRy * 1.05);
    ctx.stroke();

    ctx.restore();
  }

  function drawCinemaMouth(ctx, cx, cy, width, opts = {}) {
    const open = clamp(opts.mouthOpen ?? 0, 0, 1);
    const smile = clamp(opts.mouthSmile ?? 0.15, -1, 1);
    const shape = opts.mouthShape || 'neutral';
    const lipColor = opts.lipColor || '#b84c4c';
    const lipDark = opts.lipDark || '#6e1f24';

    ctx.save();
    ctx.translate(cx, cy);

    const w = width * (shape === 'oh' || shape === 'oo' ? 0.68 : 1.0);
    const cornerY = -smile * width * 0.2;

    if (open < 0.06 || shape === 'closed') {
      // Closed expressive painted lips (Cupid's bow upper lip + warm lower sheen)
      ctx.strokeStyle = lipDark;
      ctx.lineWidth = Math.max(2, width * 0.09);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-w * 0.5, cornerY);
      ctx.quadraticCurveTo(0, smile * width * 0.12, w * 0.5, cornerY);
      ctx.stroke();

      // Upper lip tint
      ctx.fillStyle = lipColor;
      ctx.beginPath();
      ctx.moveTo(-w * 0.46, cornerY);
      ctx.quadraticCurveTo(-w * 0.16, -width * 0.16, 0, -width * 0.07);
      ctx.quadraticCurveTo(w * 0.16, -width * 0.16, w * 0.46, cornerY);
      ctx.quadraticCurveTo(0, smile * width * 0.1, -w * 0.46, cornerY);
      ctx.fill();

      // Lower lip soft highlight
      ctx.fillStyle = 'rgba(255, 220, 210, 0.32)';
      ctx.beginPath();
      ctx.ellipse(0, width * 0.12 + smile * width * 0.05, w * 0.24, width * 0.06, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    // Open Speaking / Lip-Sync Viseme Mouth
    const h = Math.max(width * 0.12, open * width * (shape === 'ah' ? 0.55 : shape === 'oh' ? 0.48 : 0.34));

    ctx.beginPath();
    ctx.moveTo(-w * 0.5, cornerY);
    ctx.quadraticCurveTo(0, -h * 0.32, w * 0.5, cornerY);
    ctx.quadraticCurveTo(0, h * 1.15, -w * 0.5, cornerY);
    ctx.closePath();

    // Dark warm oral cavity
    ctx.fillStyle = '#471015';
    ctx.fill();

    // Subtle upper teeth glint & tongue hint inside clipped mouth
    ctx.save();
    ctx.clip();
    ctx.fillStyle = '#fff5ea';
    ctx.fillRect(-w * 0.36, -h * 0.35, w * 0.72, h * 0.34);
    ctx.fillStyle = '#a8343d';
    ctx.beginPath();
    ctx.ellipse(0, h * 0.85, w * 0.34, h * 0.38, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Lip contour
    ctx.strokeStyle = lipColor;
    ctx.lineWidth = Math.max(2, width * 0.085);
    ctx.stroke();

    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // 8. ROYAL INDIAN ORNAMENTS & SACRED DETAILS
  // --------------------------------------------------------------------------
  function drawTilak(ctx, x, y, scale, style = 'sindoor_flame') {
    const s = Math.max(6, scale);
    ctx.save();
    ctx.translate(x, y);

    if (style === 'chandrakor_bindi') {
      // Mata Anjana's graceful crescent + crimson bindi + pearl dot!
      ctx.fillStyle = '#c7122a';
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffe58f';
      ctx.lineWidth = Math.max(1, s * 0.11);
      ctx.beginPath();
      ctx.arc(0, -s * 0.12, s * 0.62, 0.25 * Math.PI, 0.75 * Math.PI);
      ctx.stroke();
      ctx.fillStyle = '#fff9d6';
      ctx.beginPath();
      ctx.arc(0, -s * 0.65, s * 0.16, 0, Math.PI * 2);
      ctx.fill();
    } else if (style === 'vaishnav_urdhva') {
      // Sacred Urdhva Pundra (Chandan white/gold U + central crimson Shri line)
      ctx.strokeStyle = '#fff4cc';
      ctx.lineWidth = Math.max(2, s * 0.22);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-s * 0.42, -s * 0.9);
      ctx.lineTo(-s * 0.36, s * 0.3);
      ctx.quadraticCurveTo(0, s * 0.65, s * 0.36, s * 0.3);
      ctx.lineTo(s * 0.42, -s * 0.9);
      ctx.stroke();
      ctx.strokeStyle = '#d91a2a';
      ctx.lineWidth = Math.max(1.8, s * 0.18);
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.78);
      ctx.lineTo(0, s * 0.25);
      ctx.stroke();
    } else if (style === 'tripundra') {
      ctx.strokeStyle = '#fff6e0';
      ctx.lineWidth = Math.max(1.5, s * 0.16);
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.moveTo(-s * 0.7, i * s * 0.3);
        ctx.quadraticCurveTo(0, i * s * 0.3 + s * 0.12, s * 0.7, i * s * 0.3);
        ctx.stroke();
      }
      ctx.fillStyle = '#d92121';
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.22, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Heroic Sindoor Flame Tilak (Hanuman / Kesari!)
      const g = ctx.createLinearGradient(0, -s * 1.1, 0, s * 0.6);
      g.addColorStop(0, '#ff8c2b');
      g.addColorStop(0.55, '#e82e12');
      g.addColorStop(1, '#990c0c');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(0, -s * 1.15);
      ctx.quadraticCurveTo(s * 0.48, -s * 0.2, 0, s * 0.55);
      ctx.quadraticCurveTo(-s * 0.48, -s * 0.2, 0, -s * 1.15);
      ctx.fill();
      ctx.strokeStyle = '#ffe58a';
      ctx.lineWidth = Math.max(1, s * 0.08);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawMukut(ctx, cx, cy, width, height, style = 'kirita_royal', opts = {}) {
    ctx.save();
    ctx.translate(cx, cy);

    const tone = opts.metalTone || 'royal';
    const gemColor = opts.gemColor || '#d41336';
    const gemGlow = opts.gemGlow || '#ff8599';

    if (style === 'apsara_tiara') {
      // Ethereal Swarglok Coronet + Hanging Pearl Chains + Maang-Tikka!
      ctx.fillStyle = createGoldGradient(ctx, -width * 0.6, -height, width * 0.6, height * 0.2, tone);
      ctx.strokeStyle = '#6e3d05';
      ctx.lineWidth = Math.max(1.5, width * 0.025);

      // Filigree lotus arches
      ctx.beginPath();
      ctx.moveTo(-width * 0.55, 0);
      ctx.quadraticCurveTo(-width * 0.35, -height * 0.65, -width * 0.18, -height * 0.45);
      ctx.quadraticCurveTo(0, -height * 1.15, width * 0.18, -height * 0.45);
      ctx.quadraticCurveTo(width * 0.35, -height * 0.65, width * 0.55, 0);
      ctx.quadraticCurveTo(0, height * 0.2, -width * 0.55, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Central Ruby Lotus Gem
      drawGemstone(ctx, 0, -height * 0.48, width * 0.1, width * 0.14, gemColor, gemGlow);
      // Hanging Maang-Tikka on forehead
      ctx.strokeStyle = '#ffe38a';
      ctx.lineWidth = Math.max(1.5, width * 0.02);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, height * 0.38);
      ctx.stroke();
      drawGemstone(ctx, 0, height * 0.44, width * 0.075, width * 0.095, gemColor, gemGlow);

      // Tiny hanging pearls along tiara base
      ctx.fillStyle = '#fff9ee';
      for (let i = -3; i <= 3; i++) {
        ctx.beginPath();
        ctx.arc(i * width * 0.14, height * 0.12 - Math.abs(i) * 1.5, width * 0.028, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (style === 'hanuman_circlet') {
      // Heroic Warrior Golden Circlet + Central Sun-Crest!
      ctx.fillStyle = createGoldGradient(ctx, -width * 0.55, -height * 0.3, width * 0.55, height * 0.25, tone);
      ctx.strokeStyle = '#5e3104';
      ctx.lineWidth = Math.max(1.8, width * 0.028);
      ctx.beginPath();
      ctx.roundRect(-width * 0.56, -height * 0.22, width * 1.12, height * 0.36, height * 0.14);
      ctx.fill();
      ctx.stroke();

      // Flame-shaped heroic crest
      ctx.beginPath();
      ctx.moveTo(-width * 0.2, -height * 0.2);
      ctx.quadraticCurveTo(0, -height * 1.05, width * 0.2, -height * 0.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      drawGemstone(ctx, 0, -height * 0.25, width * 0.1, width * 0.13, gemColor, gemGlow);
    } else {
      // Grand Kirita Mukut (Multi-tiered Golden Temple Crown for Vayudev, Kesari, Devas!)
      const tiers = 3;
      for (let t = 0; t < tiers; t++) {
        const w = width * (1.0 - t * 0.23);
        const yBot = -t * height * 0.34;
        const yTop = -(t + 1) * height * 0.36;
        ctx.fillStyle = createGoldGradient(ctx, -w * 0.5, yBot, w * 0.5, yTop, tone);
        ctx.strokeStyle = '#593004';
        ctx.lineWidth = Math.max(1.6, width * 0.025);
        ctx.beginPath();
        ctx.moveTo(-w * 0.52, yBot);
        ctx.lineTo(-w * 0.42, yTop);
        ctx.quadraticCurveTo(0, yTop - height * 0.16, w * 0.42, yTop);
        ctx.lineTo(w * 0.52, yBot);
        ctx.quadraticCurveTo(0, yBot + height * 0.12, -w * 0.52, yBot);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      // Kalash / Lotus Spire Pinnacle
      ctx.fillStyle = createGoldGradient(ctx, -width * 0.12, -height * 1.38, width * 0.12, -height, tone);
      ctx.beginPath();
      ctx.moveTo(0, -height * 1.42);
      ctx.quadraticCurveTo(width * 0.16, -height * 1.12, 0, -height * 0.96);
      ctx.quadraticCurveTo(-width * 0.16, -height * 1.12, 0, -height * 1.42);
      ctx.fill();
      ctx.stroke();

      // Royal Forehead Gem + Side Gems
      drawGemstone(ctx, 0, -height * 0.18, width * 0.11, width * 0.15, gemColor, gemGlow);
      drawGemstone(ctx, -width * 0.3, -height * 0.14, width * 0.06, width * 0.08, '#19a874', '#8cffcc');
      drawGemstone(ctx, width * 0.3, -height * 0.14, width * 0.06, width * 0.08, '#19a874', '#8cffcc');
    }

    ctx.restore();
  }

  function drawGemstone(ctx, cx, cy, rx, ry, color = '#d41336', glow = '#ff94a8') {
    ctx.save();
    // Gold bezel setting
    ctx.fillStyle = '#ffd866';
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx * 1.24, ry * 1.24, 0, 0, Math.PI * 2);
    ctx.fill();

    // Faceted gemstone body
    const g = ctx.createRadialGradient(cx - rx * 0.3, cy - ry * 0.3, rx * 0.1, cx, cy, Math.max(rx, ry));
    g.addColorStop(0.0, glow);
    g.addColorStop(0.55, color);
    g.addColorStop(1.0, '#2e040c');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();

    // Crisp specular pinpoint
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath();
    ctx.ellipse(cx - rx * 0.28, cy - ry * 0.32, rx * 0.26, ry * 0.2, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawKundalEarring(ctx, x, y, scale, style = 'makara_gold', swayRad = 0) {
    const s = Math.max(8, scale);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(swayRad);

    if (style === 'jhumka_pearl') {
      // Classic Hanging Royal Indian Jhumka Bell + Tiny Pearls!
      ctx.fillStyle = createGoldGradient(ctx, -s * 0.5, 0, s * 0.5, s * 1.3);
      ctx.strokeStyle = '#663804';
      ctx.lineWidth = Math.max(1.2, s * 0.08);
      // Top stud
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.26, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Bell dome
      ctx.beginPath();
      ctx.moveTo(0, s * 0.22);
      ctx.quadraticCurveTo(s * 0.55, s * 0.55, s * 0.52, s * 1.05);
      ctx.lineTo(-s * 0.52, s * 1.05);
      ctx.quadraticCurveTo(-s * 0.55, s * 0.55, 0, s * 0.22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Hanging pearls along bell rim
      ctx.fillStyle = '#fffaf0';
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.arc(i * s * 0.22, s * 1.18, s * 0.1, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Heavy Heroic Gold Kundal Ring (Hanuman / Vayudev / Kesari!)
      ctx.strokeStyle = createGoldGradient(ctx, -s * 0.5, 0, s * 0.5, s);
      ctx.lineWidth = Math.max(3, s * 0.28);
      ctx.beginPath();
      ctx.arc(0, s * 0.45, s * 0.42, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#6e3d05';
      ctx.lineWidth = Math.max(1, s * 0.06);
      ctx.stroke();
      drawGemstone(ctx, 0, s * 0.88, s * 0.16, s * 0.18, '#d41336', '#ff94a8');
    }

    ctx.restore();
  }

  function drawNecklaceHaar(ctx, cx, cy, width, scale, opts = {}) {
    const s = Math.max(8, scale);
    const tone = opts.metalTone || 'royal';
    const gemColor = opts.gemColor || '#d41336';
    const layers = opts.layers || 2;

    ctx.save();
    ctx.translate(cx, cy);

    for (let L = 0; L < layers; L++) {
      const w = width * (0.5 + L * 0.16);
      const drop = s * (0.95 + L * 1.15);

      ctx.strokeStyle = createGoldGradient(ctx, -w, 0, w, drop, tone);
      ctx.lineWidth = Math.max(3, s * (0.36 - L * 0.08));
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-w, 0);
      ctx.quadraticCurveTo(0, drop * 1.35, w, 0);
      ctx.stroke();

      // Pearl / Gold Bead Detailing along chain
      const beads = 7 + L * 2;
      ctx.fillStyle = L === 1 ? '#fff7e6' : '#ffe68c';
      for (let i = 1; i < beads; i++) {
        const u = i / beads;
        const bx = (1 - u) * (1 - u) * (-w) + u * u * w;
        const by = 2 * (1 - u) * u * (drop * 1.35);
        ctx.beginPath();
        ctx.arc(bx, by, s * 0.14, 0, Math.PI * 2);
        ctx.fill();
      }

      // Central Pendant on outer layer
      if (L === layers - 1) {
        drawGemstone(ctx, 0, drop * 0.82, s * 0.34, s * 0.44, gemColor, '#ff9eb0');
      }
    }

    ctx.restore();
  }

  function drawBajuband(ctx, p0, p1, radius, tone = 'royal') {
    const mx = p0.x + (p1.x - p0.x) * 0.42;
    const my = p0.y + (p1.y - p0.y) * 0.42;
    const ang = Math.atan2(p1.y - p0.y, p1.x - p0.x);

    ctx.save();
    ctx.translate(mx, my);
    ctx.rotate(ang);
    ctx.fillStyle = createGoldGradient(ctx, -radius * 0.4, -radius, radius * 0.4, radius, tone);
    ctx.strokeStyle = '#663804';
    ctx.lineWidth = Math.max(1.4, radius * 0.07);
    ctx.beginPath();
    ctx.roundRect(-radius * 0.34, -radius * 1.06, radius * 0.68, radius * 2.12, radius * 0.25);
    ctx.fill();
    ctx.stroke();
    drawGemstone(ctx, 0, 0, radius * 0.22, radius * 0.3, '#c9122e', '#ff8aa0');
    ctx.restore();
  }

  function drawKamarbandh(ctx, cx, cy, width, height, opts = {}) {
    const tone = opts.metalTone || 'royal';
    ctx.save();
    ctx.translate(cx, cy);

    // Ornate golden waistband
    ctx.fillStyle = createGoldGradient(ctx, -width * 0.5, -height * 0.5, width * 0.5, height * 0.5, tone);
    ctx.strokeStyle = '#5e3104';
    ctx.lineWidth = Math.max(1.5, height * 0.1);
    ctx.beginPath();
    ctx.moveTo(-width * 0.52, -height * 0.42);
    ctx.quadraticCurveTo(0, height * 0.08, width * 0.52, -height * 0.42);
    ctx.lineTo(width * 0.5, height * 0.42);
    ctx.quadraticCurveTo(0, height * 0.9, -width * 0.5, height * 0.42);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Central clasp gem + scalloped chains
    drawGemstone(ctx, 0, height * 0.22, height * 0.42, height * 0.42, opts.gemColor || '#d41336', '#ff94a8');

    ctx.strokeStyle = '#ffe58a';
    ctx.lineWidth = Math.max(1.4, height * 0.11);
    ctx.beginPath();
    ctx.moveTo(-width * 0.42, height * 0.48);
    ctx.quadraticCurveTo(-width * 0.2, height * 1.45, 0, height * 0.6);
    ctx.quadraticCurveTo(width * 0.2, height * 1.45, width * 0.42, height * 0.48);
    ctx.stroke();

    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // 9. OFFSCREEN-BAKED ROTATING DIVINE MANDALA HALO (Zero Tablet Lag!)
  // --------------------------------------------------------------------------
  function drawDivineHalo(ctx, cx, cy, radius, t = 0, opts = {}) {
    const intensity = clamp(opts.intensity ?? 0.85, 0, 1.5);
    if (intensity < 0.02) return;

    const colorCore = opts.colorCore || '#ffe484';
    const colorOuter = opts.colorOuter || '#ff9b26';
    const styleKey = `halo_${colorCore}_${colorOuter}_${Math.round(radius / 12) * 12}`;
    const bakeSize = Math.min(512, Math.max(128, Math.round(radius * 2.4)));

    // Bake intricate 16-petal sacred lotus + sun-rays ONCE onto hidden canvas!
    const baked = getCachedCanvas(styleKey, bakeSize, bakeSize, (bctx, bw, bh) => {
      const r = bw * 0.42;
      bctx.translate(bw * 0.5, bh * 0.5);

      // Soft radial divine glow
      const glow = bctx.createRadialGradient(0, 0, r * 0.1, 0, 0, r * 1.15);
      glow.addColorStop(0.0, 'rgba(255, 250, 215, 0.78)');
      glow.addColorStop(0.45, colorCore + '66');
      glow.addColorStop(0.8, colorOuter + '26');
      glow.addColorStop(1.0, 'rgba(0,0,0,0)');
      bctx.fillStyle = glow;
      bctx.beginPath();
      bctx.arc(0, 0, r * 1.15, 0, Math.PI * 2);
      bctx.fill();

      // 24 Sacred Sun Rays
      bctx.strokeStyle = colorCore;
      for (let i = 0; i < 24; i++) {
        const a = (i * Math.PI * 2) / 24;
        const inner = r * 0.55;
        const outer = i % 2 === 0 ? r * 1.02 : r * 0.86;
        bctx.lineWidth = i % 2 === 0 ? 2.4 : 1.3;
        bctx.globalAlpha = i % 2 === 0 ? 0.8 : 0.45;
        bctx.beginPath();
        bctx.moveTo(Math.cos(a) * inner, Math.sin(a) * inner);
        bctx.lineTo(Math.cos(a) * outer, Math.sin(a) * outer);
        bctx.stroke();
      }

      // 12-Petal Lotus Mandala Ring
      bctx.globalAlpha = 0.72;
      bctx.lineWidth = 2.0;
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI * 2) / 12;
        bctx.save();
        bctx.rotate(a);
        bctx.beginPath();
        bctx.moveTo(r * 0.42, 0);
        bctx.quadraticCurveTo(r * 0.65, -r * 0.14, r * 0.82, 0);
        bctx.quadraticCurveTo(r * 0.65, r * 0.14, r * 0.42, 0);
        bctx.stroke();
        bctx.restore();
      }

      // Concentric sacred chakra rings
      bctx.globalAlpha = 0.85;
      bctx.lineWidth = 2.2;
      bctx.beginPath();
      bctx.arc(0, 0, r * 0.56, 0, Math.PI * 2);
      bctx.stroke();
      bctx.setLineDash([6, 6]);
      bctx.beginPath();
      bctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
      bctx.stroke();
      bctx.setLineDash([]);
    });

    // Stamp baked mandala at 60fps with gentle serene rotation & pulse!
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(t * (opts.rotSpeed ?? 0.22));
    const pulse = 1 + Math.sin(t * 2.4) * 0.035;
    ctx.globalAlpha = clamp(intensity * 0.88, 0, 1);
    const drawD = radius * 2.4 * pulse;
    ctx.drawImage(baked, -drawD * 0.5, -drawD * 0.5, drawD, drawD);
    ctx.restore();
  }

  // Export clean Atelier Kit onto window.UNTOLD_STUDIO
  const SacredArt = {
    PALETTES,
    getCachedCanvas,
    createGoldGradient,
    drawSculptedLimb,
    drawSilkRibbon,
    drawZariBorderAlongPoints,
    drawMudraHand,
    drawCinemaEye,
    drawCinemaMouth,
    drawTilak,
    drawMukut,
    drawGemstone,
    drawKundalEarring,
    drawNecklaceHaar,
    drawBajuband,
    drawKamarbandh,
    drawDivineHalo
  };

  STUDIO.SacredArt = SacredArt;
  STUDIO.modules.sacredArt = SacredArt;

  STUDIO.log('📦 Module Loaded: core/sacred_art.js (Royal Indian Atelier + Offscreen Baking Ready)');
})(window);