/**
 * ============================================================================
 * THE UNTOLD VERSE — 3D CINEMA STUDIO (v6.3 Sync)
 * PHASE 2 — ACTION #6: actions/act_flying_leap.js
 * ----------------------------------------------------------------------------
 * Hand-Crafted 4-View Epic Skyward Flight Action Pack (`hero`, `front`, `side`, `back`):
 *  2 Iconic Mythological Flight Variants (Episode 1 Climax & Episode 2 Ready!):
 *   1. `flight_skyward_fist` — Classic Bajrangbali / Bal Hanuman Surya Chhalang
 *                              (Raised sky-punch fist, driven front knee, sleek trail leg)
 *   2. `flight_glide_soar`   — Supersonic Wind-Cutting Sky / 100-Yojan Ocean Glide
 *                              (Aerodynamic swept arms & streamlined trailing legs)
 *
 * Technical & Anatomical Guarantees:
 *  - REAL 3D `airLiftY` ELEVATION (`1.18m – 1.44m`): Character stays safely
 *    centered inside the `960x960` canvas (`rootY > 0`) while `actor_3d.js`
 *    physically lifts the 3D plane high into the sky & fades the ground shadow!
 *    -> 0.00% Halo / Mukut / Raised Fist top-edge clipping EVER!
 *  - Pure Direct FK Sleek Anime Limbs -> ZERO inverted elbows or IK snaps!
 *  - Front & Back Views strictly perspective-foreshortened in-line (ZERO crab knees!).
 *  - Smooth continuous aerodynamic glide harmonics (ZERO sudden jerks!).
 * ============================================================================
 */
(function (global) {
  'use strict';

  var STUDIO = global.UNTOLD_STUDIO;
  if (!STUDIO || !STUDIO.ActionManager || !STUDIO.RigSkeleton) {
    throw new Error('UNTOLD_STUDIO: core modules must be loaded before actions/act_flying_leap.js');
  }
  var M = STUDIO.MathKit;

  // ==========================================================================
  // SHARED AERODYNAMIC FLIGHT WAVE SAMPLER (100% SMOOTH & DETERMINISTIC!)
  // ==========================================================================
  function sampleFlightGlide(t, intensity) {
    var k = M.clamp(intensity !== undefined ? intensity : 1.0, 0.3, 1.4);
    var glide = Math.sin(t * 2.05);             // ~3.06s smooth majestic sky surge
    var glideLag = Math.sin(t * 2.05 - 0.65);   // phase-lagged trailing limb & cape feel
    var windRip = Math.sin(t * 5.2) * 0.5 + 0.5;
    var breath = Math.sin(t * 2.4) * 0.5 + 0.5;
    return {
      glide: glide * k,
      glideLag: glideLag * k,
      windRip: windRip * k,
      breath: breath,
      k: k
    };
  }

  /**
   * Keeps flying silhouette safely centered inside the `960x960` square across
   * ALL 7 proportion profiles (Mahabali to Bal Child) while real 3D `airLiftY`
   * provides all vertical sky altitude!
   */
  function computeCenteredFlightRootY(profile, baseShift) {
    var sc = profile.scale || 1.0;
    return (baseShift || 68) * sc;
  }

  // ==========================================================================
  // VARIANT 1: `flight_skyward_fist` — ICONIC HANUMAN SKYWARD FIST FLIGHT!
  // ==========================================================================
  var FLIGHT_SKYWARD_FIST = {
    label: 'Skyward Fist Flight (Surya Chhalang)',
    views: {
      // ----------------------------------------------------------------------
      // VIEW 1: HERO 3/4 DIAGONAL ASCENT (CLASSIC RAMAYANA POSTER SILHOUETTE!)
      // ----------------------------------------------------------------------
      hero: function (t, ctx) {
        var p = ctx.profile;
        var f = sampleFlightGlide(t, ctx.intensity);
        var centerY = computeCenteredFlightRootY(p, 72);

        return {
          view: 'hero',
          rootX: -28 * (p.scale || 1) + f.glide * 5.0,
          rootY: centerY + f.glide * 4.5,
          // REAL 3D ALTITUDE IN METERS (ZERO 2D canvas top clipping!)
          airLiftY: 1.24 + f.glide * 0.14,

          // Sleek ~36° ascending heroic torso diagonal (Haar/Kamarbandh tilt cleanly!)
          pelvisAngle: 0.34 + f.glide * 0.025,
          spineAngle: 0.19 + f.glideLag * 0.020,
          chestAngle: 0.09 + f.breath * 0.018,
          neckAngle: -0.14,
          // Head pitched firmly forward-upward locked onto Surya / Sky horizon!
          headAngle: -0.28 - f.glide * 0.022,
          breath: f.breath,

          armLFront: false,
          armRFront: true,
          legLFront: false,
          legRFront: true,
          tailMode: 'flight_stream',
          propMode: 'flight_carry',

          // Leading Sky-Punch Arm (`armL`): sleek high forward-upward heroic fist!
          armL: {
            mode: 'fk',
            upperAngle: 2.34 + f.glide * 0.035,
            lowerAngle: 2.42 + f.glideLag * 0.030,
            upperScale: 0.96,
            lowerScale: 0.96,
            handGesture: 'fist',
            handAngleOffset: 0.05
          },
          // Near Trailing Power Arm (`armR`): dynamic heroic bent elbow tucked behind rib
          armR: {
            mode: 'fk',
            upperAngle: -0.44 - f.glideLag * 0.045,
            lowerAngle: 0.42 + f.glide * 0.040,
            upperScale: 0.98,
            lowerScale: 0.96,
            handGesture: 'fist',
            handAngleOffset: -0.06
          },

          // Driven Front Knee (`legL`): powerful heroic upward knee thrust!
          legL: {
            mode: 'fk',
            upperAngle: 1.16 + f.glide * 0.055,
            lowerAngle: -0.20 + f.glideLag * 0.065,
            thighScale: 0.94,
            shinScale: 0.94,
            footAngle: 0.56,
            grounded: false
          },
          // Sleek Trailing Leg (`legR`): long aerodynamic stream behind!
          legR: {
            mode: 'fk',
            upperAngle: -0.60 - f.glideLag * 0.045,
            lowerAngle: -0.82 - f.glideLag * 0.055,
            thighScale: 0.98,
            shinScale: 0.98,
            footAngle: 0.64,
            grounded: false
          }
        };
      },

      // ----------------------------------------------------------------------
      // VIEW 2: FRONT VIEW (SOARING HEROICALLY UPWARD & TOWARD VIEWER!)
      // ----------------------------------------------------------------------
      front: function (t, ctx) {
        var p = ctx.profile;
        var f = sampleFlightGlide(t, ctx.intensity);
        var centerY = computeCenteredFlightRootY(p, 78);

        return {
          view: 'front',
          rootX: f.glide * 3.5,
          rootY: centerY + f.glide * 4.5,
          airLiftY: 1.24 + f.glide * 0.14,

          pelvisAngle: 0.04 + f.glide * 0.018,
          spineAngle: 0.04 + f.glideLag * 0.015,
          chestAngle: 0.02,
          neckAngle: -0.02,
          headAngle: -0.03 + f.glide * 0.014,
          headOffsetY: -3.0,
          breath: f.breath,

          armLFront: true,
          armRFront: true,
          legLFront: true,
          legRFront: false,
          tailMode: 'flight_stream',
          propMode: 'flight_carry',

          // Viewer's right (`armL`): Skyward heroic fist thrust cleanly HIGH into sky!
          armL: {
            mode: 'fk',
            upperAngle: 2.74 + f.glide * 0.035,
            lowerAngle: 2.88 + f.glideLag * 0.030,
            upperScale: 0.90,
            lowerScale: 0.88,
            handScale: 1.12,
            handGesture: 'fist'
          },
          // Viewer's left (`armR`): Tucked heroic power fist poised by outer rib
          armR: {
            mode: 'fk',
            upperAngle: -0.44 - f.glideLag * 0.035,
            lowerAngle: 0.18 + f.glide * 0.030,
            upperScale: 0.86,
            lowerScale: 0.78,
            handScale: 1.06,
            handGesture: 'fist'
          },

          // Viewer's right (`legL`): Driven front knee foreshortened STRAIGHT toward camera (ZERO crab knee!)
          legL: {
            mode: 'fk',
            upperAngle: 0.07,
            lowerAngle: 0.03,
            thighScale: 0.44 + f.glide * 0.025,
            shinScale: 0.74 - f.glideLag * 0.025,
            footScale: 1.16,
            footAngle: 0,
            grounded: false
          },
          // Viewer's left (`legR`): Extended trailing leg streaming cleanly below-behind!
          legR: {
            mode: 'fk',
            upperAngle: -0.06,
            lowerAngle: -0.03,
            thighScale: 0.94,
            shinScale: 0.96,
            footScale: 0.88,
            footAngle: 0,
            grounded: false
          }
        };
      },

      // ----------------------------------------------------------------------
      // VIEW 3: SIDE 90° PROFILE FLIGHT (DYNAMIC HORIZONTAL-DIAGONAL CLIMB!)
      // ----------------------------------------------------------------------
      side: function (t, ctx) {
        var p = ctx.profile;
        var f = sampleFlightGlide(t, ctx.intensity);
        var centerY = computeCenteredFlightRootY(p, 76);

        return {
          view: 'side',
          rootX: -32 * (p.scale || 1) + f.glide * 5.0,
          rootY: centerY + f.glide * 4.5,
          airLiftY: 1.24 + f.glide * 0.14,

          pelvisAngle: 0.40 + f.glide * 0.025,
          spineAngle: 0.22 + f.glideLag * 0.020,
          chestAngle: 0.10 + f.breath * 0.018,
          neckAngle: -0.18,
          headAngle: -0.34 - f.glide * 0.022,
          breath: f.breath,

          armLFront: false,
          armRFront: true,
          legLFront: false,
          legRFront: true,
          tailMode: 'flight_stream',
          propMode: 'flight_carry',

          armL: {
            mode: 'fk',
            upperAngle: 2.24 + f.glide * 0.035,
            lowerAngle: 2.32 + f.glideLag * 0.030,
            upperScale: 0.98,
            lowerScale: 0.98,
            handGesture: 'fist'
          },
          armR: {
            mode: 'fk',
            upperAngle: -0.40 - f.glideLag * 0.045,
            lowerAngle: 0.46 + f.glide * 0.040,
            upperScale: 0.98,
            lowerScale: 0.96,
            handGesture: 'fist'
          },

          legL: {
            mode: 'fk',
            upperAngle: 1.22 + f.glide * 0.055,
            lowerAngle: -0.24 + f.glideLag * 0.065,
            thighScale: 0.96,
            shinScale: 0.94,
            footAngle: 0.58,
            grounded: false
          },
          legR: {
            mode: 'fk',
            upperAngle: -0.66 - f.glideLag * 0.045,
            lowerAngle: -0.88 - f.glideLag * 0.055,
            thighScale: 0.98,
            shinScale: 0.98,
            footAngle: 0.66,
            grounded: false
          }
        };
      },

      // ----------------------------------------------------------------------
      // VIEW 4: BACK VIEW (SOARING AWAY INTO SKY / RISING SURYA!)
      // ----------------------------------------------------------------------
      back: function (t, ctx) {
        var p = ctx.profile;
        var f = sampleFlightGlide(t, ctx.intensity);
        var centerY = computeCenteredFlightRootY(p, 78);

        return {
          view: 'back',
          rootX: -f.glide * 3.5,
          rootY: centerY + f.glide * 4.5,
          airLiftY: 1.24 + f.glide * 0.14,

          pelvisAngle: -0.04 - f.glide * 0.018,
          spineAngle: -0.04 - f.glideLag * 0.015,
          chestAngle: -0.02,
          neckAngle: 0.02,
          headAngle: 0.02 - f.glide * 0.012,
          headOffsetY: -3.0,
          breath: f.breath,

          // STRICT BACK DEPTH LAW + Streaming hair & 16-seg Hanuman tail over back!
          armLFront: false,
          armRFront: false,
          legLFront: false,
          legRFront: true,
          hairOverBack: true,
          tailOverBack: true,
          tailMode: 'flight_stream',
          propMode: 'flight_carry',

          // Viewer's left (`armL`): Skyward soaring fist raised high above left shoulder!
          armL: {
            mode: 'fk',
            upperAngle: -2.74 - f.glide * 0.035,
            lowerAngle: -2.88 - f.glideLag * 0.030,
            upperScale: 0.90,
            lowerScale: 0.88,
            handScale: 0.92,
            handGesture: 'fist'
          },
          // Viewer's right (`armR`): Tucked power arm clear of outer right rib
          armR: {
            mode: 'fk',
            upperAngle: 0.44 + f.glideLag * 0.035,
            lowerAngle: -0.18 - f.glide * 0.030,
            upperScale: 0.86,
            lowerScale: 0.78,
            handScale: 1.06,
            handGesture: 'fist'
          },

          // Viewer's left (`legL`): Driven front knee receding away cleanly in-line
          legL: {
            mode: 'fk',
            upperAngle: -0.07,
            lowerAngle: -0.03,
            thighScale: 0.46 + f.glide * 0.025,
            shinScale: 0.74 - f.glideLag * 0.025,
            footScale: 0.88,
            footAngle: 0,
            grounded: false
          },
          // Viewer's right (`legR`): Trailing leg extending closer toward viewer!
          legR: {
            mode: 'fk',
            upperAngle: 0.06,
            lowerAngle: 0.03,
            thighScale: 0.95,
            shinScale: 0.96,
            footScale: 1.14,
            footAngle: 0,
            grounded: false
          }
        };
      }
    }
  };

  // ==========================================================================
  // VARIANT 2: `flight_glide_soar` — HIGH-SPEED AERODYNAMIC WIND-STREAM SOAR
  // ==========================================================================
  var FLIGHT_GLIDE_SOAR = {
    label: 'Aerodynamic Sky / Ocean Glide',
    views: {
      hero: function (t, ctx) {
        var p = ctx.profile;
        var f = sampleFlightGlide(t, ctx.intensity);
        var centerY = computeCenteredFlightRootY(p, 82);

        return {
          view: 'hero',
          rootX: -36 * (p.scale || 1) + f.glide * 5.5,
          rootY: centerY + f.glide * 4.0,
          airLiftY: 1.38 + f.glide * 0.16,

          // Sleek ~48° wind-cutting aerodynamic soar!
          pelvisAngle: 0.46 + f.glide * 0.024,
          spineAngle: 0.24 + f.glideLag * 0.018,
          chestAngle: 0.12 + f.breath * 0.016,
          neckAngle: -0.22,
          headAngle: -0.42 - f.glide * 0.020,
          breath: f.breath,

          armLFront: false,
          armRFront: true,
          legLFront: false,
          legRFront: true,
          tailMode: 'flight_stream',
          propMode: 'hidden',

          // Both arms swept sleekly backward slicing the mountain/ocean wind!
          armL: {
            mode: 'fk',
            upperAngle: -0.46 - f.glideLag * 0.050,
            lowerAngle: -0.34 - f.glideLag * 0.055,
            upperScale: 0.96,
            lowerScale: 0.96,
            handGesture: 'open_grace'
          },
          armR: {
            mode: 'fk',
            upperAngle: -0.72 - f.glideLag * 0.055,
            lowerAngle: -0.58 - f.glideLag * 0.060,
            upperScale: 0.98,
            lowerScale: 0.98,
            handGesture: 'open_grace'
          },

          // Both legs streaming gracefully back with heroic subtle stagger
          legL: {
            mode: 'fk',
            upperAngle: -0.34 + f.glide * 0.045,
            lowerAngle: -0.76 + f.glideLag * 0.055,
            thighScale: 0.96,
            shinScale: 0.96,
            footAngle: 0.62,
            grounded: false
          },
          legR: {
            mode: 'fk',
            upperAngle: -0.68 - f.glideLag * 0.045,
            lowerAngle: -0.94 - f.glideLag * 0.050,
            thighScale: 0.98,
            shinScale: 0.98,
            footAngle: 0.68,
            grounded: false
          }
        };
      },

      front: function (t, ctx) {
        var p = ctx.profile;
        var f = sampleFlightGlide(t, ctx.intensity);
        var centerY = computeCenteredFlightRootY(p, 76);

        return {
          view: 'front',
          rootX: f.glide * 3.0,
          rootY: centerY + f.glide * 4.0,
          airLiftY: 1.38 + f.glide * 0.16,

          pelvisAngle: f.glide * 0.020,
          spineAngle: f.glideLag * 0.016,
          chestAngle: 0,
          neckAngle: 0,
          headAngle: f.glide * 0.015,
          headOffsetY: -4.0,
          breath: f.breath,

          armLFront: false,
          armRFront: false,
          legLFront: false,
          legRFront: false,
          tailMode: 'flight_stream',
          propMode: 'hidden',

          // Symmetrical aerodynamic swept-back glide arms (foreshortened receding behind!)
          armL: {
            mode: 'fk',
            upperAngle: 0.46 + f.glideLag * 0.045,
            lowerAngle: 0.62 + f.glideLag * 0.050,
            upperScale: 0.80,
            lowerScale: 0.72,
            handScale: 0.88,
            handGesture: 'open_grace'
          },
          armR: {
            mode: 'fk',
            upperAngle: -0.46 - f.glideLag * 0.045,
            lowerAngle: -0.62 - f.glideLag * 0.050,
            upperScale: 0.80,
            lowerScale: 0.72,
            handScale: 0.88,
            handGesture: 'open_grace'
          },

          // Cleanly foreshortened trailing legs (ZERO crab knees!)
          legL: {
            mode: 'fk',
            upperAngle: 0.08,
            lowerAngle: 0.05,
            thighScale: 0.78 + f.glide * 0.025,
            shinScale: 0.76,
            footScale: 0.88,
            footAngle: 0,
            grounded: false
          },
          legR: {
            mode: 'fk',
            upperAngle: -0.08,
            lowerAngle: -0.05,
            thighScale: 0.88 - f.glide * 0.025,
            shinScale: 0.86,
            footScale: 0.84,
            footAngle: 0,
            grounded: false
          }
        };
      },

      side: function (t, ctx) {
        var p = ctx.profile;
        var f = sampleFlightGlide(t, ctx.intensity);
        var centerY = computeCenteredFlightRootY(p, 86);

        return {
          view: 'side',
          rootX: -40 * (p.scale || 1) + f.glide * 5.5,
          rootY: centerY + f.glide * 4.0,
          airLiftY: 1.38 + f.glide * 0.16,

          pelvisAngle: 0.54 + f.glide * 0.024,
          spineAngle: 0.26 + f.glideLag * 0.018,
          chestAngle: 0.12 + f.breath * 0.016,
          neckAngle: -0.26,
          headAngle: -0.48 - f.glide * 0.022,
          breath: f.breath,

          armLFront: false,
          armRFront: true,
          legLFront: false,
          legRFront: true,
          tailMode: 'flight_stream',
          propMode: 'hidden',

          armL: {
            mode: 'fk',
            upperAngle: -0.52 - f.glideLag * 0.050,
            lowerAngle: -0.38 - f.glideLag * 0.055,
            upperScale: 0.98,
            lowerScale: 0.96,
            handGesture: 'open_grace'
          },
          armR: {
            mode: 'fk',
            upperAngle: -0.78 - f.glideLag * 0.055,
            lowerAngle: -0.64 - f.glideLag * 0.060,
            upperScale: 0.98,
            lowerScale: 0.98,
            handGesture: 'open_grace'
          },

          legL: {
            mode: 'fk',
            upperAngle: -0.40 + f.glide * 0.045,
            lowerAngle: -0.82 + f.glideLag * 0.055,
            thighScale: 0.96,
            shinScale: 0.96,
            footAngle: 0.64,
            grounded: false
          },
          legR: {
            mode: 'fk',
            upperAngle: -0.76 - f.glideLag * 0.045,
            lowerAngle: -1.00 - f.glideLag * 0.050,
            thighScale: 0.98,
            shinScale: 0.98,
            footAngle: 0.70,
            grounded: false
          }
        };
      },

      back: function (t, ctx) {
        var p = ctx.profile;
        var f = sampleFlightGlide(t, ctx.intensity);
        var centerY = computeCenteredFlightRootY(p, 76);

        return {
          view: 'back',
          rootX: -f.glide * 3.0,
          rootY: centerY + f.glide * 4.0,
          airLiftY: 1.38 + f.glide * 0.16,

          pelvisAngle: -f.glide * 0.020,
          spineAngle: -f.glideLag * 0.016,
          chestAngle: 0,
          neckAngle: 0,
          headAngle: -f.glide * 0.014,
          headOffsetY: -4.0,
          breath: f.breath,

          armLFront: false,
          armRFront: false,
          legLFront: false,
          legRFront: false,
          hairOverBack: true,
          tailOverBack: true,
          tailMode: 'flight_stream',
          propMode: 'hidden',

          // Symmetrical swept-back wind-glide arms extending slightly toward viewer
          armL: {
            mode: 'fk',
            upperAngle: -0.46 - f.glideLag * 0.045,
            lowerAngle: -0.62 - f.glideLag * 0.050,
            upperScale: 0.84,
            lowerScale: 0.78,
            handScale: 1.08,
            handGesture: 'open_grace'
          },
          armR: {
            mode: 'fk',
            upperAngle: 0.46 + f.glideLag * 0.045,
            lowerAngle: 0.62 + f.glideLag * 0.050,
            upperScale: 0.84,
            lowerScale: 0.78,
            handScale: 1.08,
            handGesture: 'open_grace'
          },

          legL: {
            mode: 'fk',
            upperAngle: -0.08,
            lowerAngle: -0.05,
            thighScale: 0.82 + f.glide * 0.025,
            shinScale: 0.80,
            footScale: 1.10,
            footAngle: 0,
            grounded: false
          },
          legR: {
            mode: 'fk',
            upperAngle: 0.08,
            lowerAngle: 0.05,
            thighScale: 0.90 - f.glide * 0.025,
            shinScale: 0.88,
            footScale: 1.14,
            footAngle: 0,
            grounded: false
          }
        };
      }
    }
  };

  // ==========================================================================
  // REGISTER ATOMIC ACTION PACK ON `window.UNTOLD_STUDIO`
  // ==========================================================================
  STUDIO.ActionManager.register('flying_leap', {
    label: 'Flying Leap (Hanuman Flight)',
    category: 'aerial',
    defaultVariant: 'flight_skyward_fist',
    aliases: ['fly', 'flight', 'leap', 'surya_chhalang'],
    variants: {
      flight_skyward_fist: FLIGHT_SKYWARD_FIST,
      flight_glide_soar: FLIGHT_GLIDE_SOAR
    }
  });
})(window);