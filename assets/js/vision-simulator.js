/* =========================================================================
 * MEDIQ Interactive Vision Simulator (Multi-Plane Optical & Halo Engine)
 * Modeled cleanly for MEDIQ-distributed Rayner IOL architectures.
 * Pure client-side 60fps canvas optical pipeline + future MP4 hook ready.
 * ========================================================================= */
(function () {
  'use strict';

  const CACHE_W = 1280;
  const CACHE_H = 720;
  const VIDEO_W = 1280;
  const VIDEO_H = 720;
  const CAR_PAD = 28;
  const VP_X = 0.486;
  const VP_Y = 0.342;

  const NIGHT_TRAFFIC_CARS = [
    {
      id: 'car-oncoming',
      src: 'assets/img/simulator/car-oncoming.png?v=2.0',
      refCx: 0.302,
      refBy: 0.415,
      refW: 0.088,
      refH: 0.070,
      mode: 'oncoming',
      lights: [
        { ox: 0.21, oy: 0.54, size: 1.05, kind: 'headlight', rgb: '220,242,255' },
        { ox: 0.62, oy: 0.52, size: 1.00, kind: 'headlight', rgb: '220,242,255' }
      ]
    },
    {
      id: 'car-left',
      src: 'assets/img/simulator/car-left.png?v=2.0',
      refCx: 0.498,
      refBy: 0.414,
      refW: 0.0625,
      refH: 0.0781,
      mode: 'cruise',
      lights: [
        { ox: 0.24, oy: 0.44, size: 0.86, kind: 'taillight', rgb: '255,56,70' },
        { ox: 0.76, oy: 0.44, size: 0.86, kind: 'taillight', rgb: '255,56,70' }
      ]
    },
    {
      id: 'car-mid',
      src: 'assets/img/simulator/car-mid.png?v=2.0',
      refCx: 0.630,
      refBy: 0.436,
      refW: 0.090,
      refH: 0.099,
      mode: 'ahead-mid',
      lights: [
        { ox: 0.32, oy: 0.44, size: 0.82, kind: 'taillight', rgb: '255,56,70' },
        { ox: 0.83, oy: 0.45, size: 0.82, kind: 'taillight', rgb: '255,56,70' }
      ]
    },
    {
      id: 'car-right',
      src: 'assets/img/simulator/car-right.png?v=2.0',
      refCx: 0.776,
      refBy: 0.440,
      refW: 0.128,
      refH: 0.107,
      mode: 'ahead-right',
      lights: [
        { ox: 0.48, oy: 0.44, size: 0.78, kind: 'taillight', rgb: '255,56,70' },
        { ox: 0.90, oy: 0.45, size: 0.78, kind: 'taillight', rgb: '255,56,70' }
      ]
    }
  ];

  const DESK_PHONE_SPRITES = {
    flat: { id: 'desk-phone-flat', src: 'assets/img/simulator/desk-phone-flat.png?v=2.0', x: 0.2006, y: 0.7135, w: 0.1388, h: 0.2031 },
    hand: { id: 'desk-hand-phone', src: 'assets/img/simulator/desk-hand-phone.png?v=2.0', x: 0.0836, y: 0.3633, w: 0.2740, h: 0.6367 }
  };

  // -------------------------------------------------------------------------
  // 1. BESPOKE MEDIQ POV SCENES (Coordinates verified against generated assets)
  // -------------------------------------------------------------------------
  const SCENES = {
    'night-driving': {
      id: 'night-driving',
      label: 'Night Driving',
      src: 'assets/img/simulator/scene-night-driving.jpg?v=5.0',
      videoSrc: 'assets/video/simulator-night-driving.mp4?v=5.1',
      isNight: true,
      swayAmp: 0.008,
      zoomBase: 1.022,
      // 3-plane optical depth masks calibrated to the 1080p deep-focus MEDIQ POV night-driving video:
      //   DIST (unmasked)  = 100% razor-sharp windshield road, MEDIQ 2026 sedan, flanking cars, trees, signs & mirrors
      //   MID  (masks.mid) = dashboard brow, recessed digital speedometer (55 / 1.6), right GPS nav display & A-pillar
      //   NEAR (masks.near) = arched matte-black steering wheel rim, engraved MEDIQ center hub, spokes & 9-and-3 hands
      buildMasks(midCtx, nearCtx, w, h) {
        // --- INTERMEDIATE PLANE (Dashboard, recessed digital gauges 55 / 1.6, right GPS display, interior A-pillar) ---
        midCtx.clearRect(0, 0, w, h);
        midCtx.save();
        midCtx.filter = 'blur(6px)';
        midCtx.fillStyle = '#ffffff';

        // Full interior cabin below the clean dashboard brow & left window sill (leaves side mirror crisp at distance)
        midCtx.beginPath();
        midCtx.moveTo(0, h * 0.735);
        midCtx.lineTo(w * 0.130, h * 0.722);
        midCtx.lineTo(w * 0.288, h * 0.562);
        midCtx.lineTo(w * 0.405, h * 0.554);
        midCtx.lineTo(w * 0.600, h * 0.542);
        midCtx.lineTo(w * 1.000, h * 0.556);
        midCtx.lineTo(w * 1.000, h * 1.000);
        midCtx.lineTo(0, h * 1.000);
        midCtx.closePath();
        midCtx.fill();

        // Interior left A-pillar (leaves left side window & side-mirror glass 100% crisp at distance)
        midCtx.beginPath();
        midCtx.moveTo(0, 0);
        midCtx.lineTo(w * 0.285, 0);
        midCtx.lineTo(w * 0.230, h * 0.130);
        midCtx.lineTo(w * 0.234, h * 0.260);
        midCtx.lineTo(w * 0.288, h * 0.568);
        midCtx.lineTo(w * 0.178, h * 0.640);
        midCtx.lineTo(w * 0.136, h * 0.350);
        midCtx.lineTo(w * 0.082, h * 0.155);
        midCtx.lineTo(0, h * 0.030);
        midCtx.closePath();
        midCtx.fill();
        midCtx.restore();

        // --- NEAR PLANE (Arched steering wheel rim, engraved MEDIQ center hub, spokes & 9-and-3 hands) ---
        // Leaves the upper speedometer arch (x=0.35..0.65, y=0.59..0.78) OPEN so 55 / 1.6 gauges stay at MID blur!
        nearCtx.clearRect(0, 0, w, h);
        nearCtx.save();
        nearCtx.filter = 'blur(5px)';
        nearCtx.fillStyle = '#ffffff';
        nearCtx.strokeStyle = '#ffffff';
        nearCtx.lineCap = 'round';
        nearCtx.lineJoin = 'round';

        // 1. Circular matte-black leather steering wheel arch
        nearCtx.lineWidth = w * 0.036;
        nearCtx.beginPath();
        nearCtx.ellipse(w * 0.499, h * 0.902, w * 0.191, h * 0.340, 0, 0, Math.PI * 2);
        nearCtx.stroke();

        // 2. Center MEDIQ engraved airbag hub pad
        nearCtx.beginPath();
        nearCtx.ellipse(w * 0.499, h * 0.928, w * 0.100, h * 0.148, 0, 0, Math.PI * 2);
        nearCtx.fill();

        // 3. Left & right horizontal control spokes
        nearCtx.beginPath();
        nearCtx.moveTo(w * 0.316, h * 0.838);
        nearCtx.lineTo(w * 0.422, h * 0.812);
        nearCtx.lineTo(w * 0.415, h * 0.962);
        nearCtx.lineTo(w * 0.324, h * 0.952);
        nearCtx.closePath();
        nearCtx.fill();

        nearCtx.beginPath();
        nearCtx.moveTo(w * 0.576, h * 0.812);
        nearCtx.lineTo(w * 0.682, h * 0.838);
        nearCtx.lineTo(w * 0.674, h * 0.952);
        nearCtx.lineTo(w * 0.583, h * 0.962);
        nearCtx.closePath();
        nearCtx.fill();

        // 4. Left gripping hand, thumb & foreground wrist
        nearCtx.beginPath();
        nearCtx.moveTo(w * 0.228, h * 1.000);
        nearCtx.lineTo(w * 0.240, h * 0.865);
        nearCtx.lineTo(w * 0.272, h * 0.785);
        nearCtx.lineTo(w * 0.302, h * 0.758);
        nearCtx.lineTo(w * 0.356, h * 0.802);
        nearCtx.lineTo(w * 0.348, h * 0.875);
        nearCtx.lineTo(w * 0.326, h * 1.000);
        nearCtx.closePath();
        nearCtx.fill();

        // 5. Right gripping hand, thumb & foreground wrist
        nearCtx.beginPath();
        nearCtx.moveTo(w * 0.672, h * 1.000);
        nearCtx.lineTo(w * 0.650, h * 0.875);
        nearCtx.lineTo(w * 0.640, h * 0.802);
        nearCtx.lineTo(w * 0.694, h * 0.758);
        nearCtx.lineTo(w * 0.728, h * 0.785);
        nearCtx.lineTo(w * 0.754, h * 0.865);
        nearCtx.lineTo(w * 0.764, h * 1.000);
        nearCtx.closePath();
        nearCtx.fill();

        nearCtx.restore();

        // --- TRIFOCAL UPPER DASHBOARD DECK MASK (Only the flat shelf behind the steering wheel, above gauges & GPS) ---
        // Keeps the steering wheel arch, 55 / 1.6 gauges, right GPS display, and hands 100% CLEAR while softening
        // only the intermediate-to-distance dashboard deck right behind the top of the wheel.
        if (arguments.length >= 5 && arguments[4]) {
          const dashCtx = arguments[4];
          dashCtx.clearRect(0, 0, w, h);
          dashCtx.save();
          dashCtx.filter = 'blur(5px)';
          dashCtx.fillStyle = '#ffffff';
          dashCtx.beginPath();
          dashCtx.moveTo(w * 0.255, h * 0.562);
          dashCtx.lineTo(w * 0.405, h * 0.554);
          dashCtx.lineTo(w * 0.600, h * 0.542);
          dashCtx.lineTo(w * 1.000, h * 0.556);
          dashCtx.lineTo(w * 1.000, h * 0.680);
          dashCtx.lineTo(w * 0.640, h * 0.665);
          dashCtx.lineTo(w * 0.365, h * 0.665);
          dashCtx.lineTo(w * 0.235, h * 0.685);
          dashCtx.closePath();
          dashCtx.fill();

          // Punch out the foreground steering wheel arch so the wheel rim stays 100% crisp in front of the blurred dash shelf
          dashCtx.globalCompositeOperation = 'destination-out';
          dashCtx.strokeStyle = '#ffffff';
          dashCtx.lineWidth = w * 0.036;
          dashCtx.beginPath();
          dashCtx.ellipse(w * 0.499, h * 0.902, w * 0.191, h * 0.340, 0, 0, Math.PI * 2);
          dashCtx.stroke();
          dashCtx.restore();
        }
      },
      // Highway lamp corridors & 3-lane sedan taillight anchors aligned to 1080p Frame 0 fallback
      lights: [
        { x: 0.420, y: 0.100, size: 0.90, kind: 'lamp', rgb: '255,222,166' },
        { x: 0.448, y: 0.150, size: 0.74, kind: 'lamp', rgb: '255,222,166' },
        { x: 0.462, y: 0.180, size: 0.60, kind: 'lamp', rgb: '255,220,162' },
        { x: 0.618, y: 0.100, size: 0.90, kind: 'lamp', rgb: '255,222,166' },
        { x: 0.595, y: 0.150, size: 0.74, kind: 'lamp', rgb: '255,222,166' },
        { x: 0.580, y: 0.180, size: 0.60, kind: 'lamp', rgb: '255,220,162' },
        { x: 0.664, y: 0.228, size: 0.52, kind: 'lamp', rgb: '120,255,200' },
        { x: 0.690, y: 0.228, size: 0.52, kind: 'lamp', rgb: '120,255,200' },
        { x: 0.332, y: 0.365, size: 0.70, kind: 'taillight', rgb: '255,62,68' },
        { x: 0.388, y: 0.365, size: 0.70, kind: 'taillight', rgb: '255,62,68' },
        { x: 0.468, y: 0.405, size: 0.86, kind: 'taillight', rgb: '255,58,64' },
        { x: 0.578, y: 0.405, size: 0.86, kind: 'taillight', rgb: '255,58,64' },
        { x: 0.673, y: 0.365, size: 0.76, kind: 'taillight', rgb: '255,62,68' },
        { x: 0.737, y: 0.365, size: 0.76, kind: 'taillight', rgb: '255,62,68' }
      ]
    },

    'reading-desk': {
      id: 'reading-desk',
      label: 'Reading & Digital Desk',
      src: 'assets/img/simulator/scene-reading-desk.jpg?v=2.0',
      videoSrc: 'assets/video/simulator-reading-desk.mp4?v=2.0',
      isNight: false,
      swayAmp: 0.005,
      zoomBase: 1.015,
      // Live video: phone/hand are lifted between ~1.0s and ~6.5s; blend depth masks smoothly with that motion
      heldWeight(t) {
        const sm = (x) => { const c = Math.max(0, Math.min(1, x)); return c * c * (3 - 2 * c); };
        if (t < 2.0) return sm((t - 0.8) / 1.2);
        if (t < 5.2) return 1;
        return 1 - sm((t - 5.2) / 1.4);
      },
      buildHeldMasks(midCtx, nearCtx, w, h) {
        // Held pose: phone + hand are the NEAR plane, laptop behind is the INTERMEDIATE plane
        midCtx.clearRect(0, 0, w, h);
        midCtx.filter = 'blur(14px)';
        midCtx.fillStyle = '#ffffff';
        midCtx.fillRect(w * 0.26, h * 0.11, w * 0.10, h * 0.56);
        midCtx.fillRect(w * 0.60, h * 0.11, w * 0.08, h * 0.50);
        midCtx.fillRect(w * 0.71, h * 0.27, w * 0.13, h * 0.31);
        midCtx.fillRect(0, h * 0.50, w * 0.34, h * 0.25);
        midCtx.filter = 'none';

        nearCtx.clearRect(0, 0, w, h);
        nearCtx.filter = 'blur(10px)';
        nearCtx.fillStyle = '#ffffff';
        nearCtx.fillRect(w * 0.35, h * 0.12, w * 0.26, h * 0.74);
        nearCtx.fillRect(w * 0.36, h * 0.52, w * 0.62, h * 0.48);
        nearCtx.fillRect(0, h * 0.78, w * 0.36, h * 0.22);
        nearCtx.filter = 'none';
      },
      buildMasks(midCtx, nearCtx, w, h) {
        // Rest pose: phone lies flat low-center, laptop/cup/table are INTERMEDIATE, phone + hand strip + brochure NEAR
        midCtx.clearRect(0, 0, w, h);
        midCtx.filter = 'blur(14px)';
        midCtx.fillStyle = '#ffffff';
        midCtx.fillRect(w * 0.26, h * 0.11, w * 0.42, h * 0.58);
        midCtx.fillRect(w * 0.71, h * 0.27, w * 0.13, h * 0.31);
        midCtx.fillRect(0, h * 0.50, w, h * 0.22);
        midCtx.filter = 'none';

        nearCtx.clearRect(0, 0, w, h);
        nearCtx.filter = 'blur(10px)';
        nearCtx.fillStyle = '#ffffff';
        nearCtx.fillRect(w * 0.40, h * 0.70, w * 0.60, h * 0.30);
        nearCtx.fillRect(w * 0.72, h * 0.56, w * 0.28, h * 0.26);
        nearCtx.fillRect(0, h * 0.78, w * 0.40, h * 0.22);
        nearCtx.filter = 'none';
      },
      lights: []
    },

    'daytime-outdoors': {
      id: 'daytime-outdoors',
      label: 'Daytime Outdoors',
      src: 'assets/img/simulator/scene-daytime-outdoors.jpg?v=2.0',
      videoSrc: 'assets/video/simulator-daytime-outdoors.mp4?v=3.0',
      // clip is pre-trimmed to the 4.5 s where the map is in hand (loops natively)
      isNight: false,
      swayAmp: 0.006,
      zoomBase: 1.016,
      buildMasks(midCtx, nearCtx, w, h) {
        // Intermediate: stone wall + sea-side ledge flanking the path
        midCtx.clearRect(0, 0, w, h);
        midCtx.filter = 'blur(18px)';
        midCtx.fillStyle = '#ffffff';
        midCtx.fillRect(0, h * 0.38, w * 0.36, h * 0.32);
        midCtx.fillRect(w * 0.76, h * 0.52, w * 0.24, h * 0.48);
        midCtx.filter = 'none';

        // Near: both hands + wristwatch + the PARK MAP & GUIDE (moves close/far)
        nearCtx.clearRect(0, 0, w, h);
        nearCtx.filter = 'blur(10px)';
        nearCtx.fillStyle = '#ffffff';
        nearCtx.fillRect(w * 0.30, h * 0.10, w * 0.54, h * 0.90);
        nearCtx.fillRect(0, h * 0.60, w * 0.34, h * 0.40);
        nearCtx.filter = 'none';
      },
      lights: [
        { x: 0.840, y: 0.435, size: 0.42, kind: 'glint', rgb: '236,248,255' },
        { x: 0.915, y: 0.520, size: 0.42, kind: 'glint', rgb: '236,248,255' }
      ]
    },

    'evening-dining': {
      id: 'evening-dining',
      label: 'Evening Dining',
      src: 'assets/img/simulator/scene-evening-dining.jpg?v=2.0',
      videoSrc: null,
      isNight: true,
      swayAmp: 0.006,
      zoomBase: 1.016,
      buildMasks(midCtx, nearCtx, w, h) {
        // Intermediate: Candle, plates, cutlery, tables
        midCtx.clearRect(0, 0, w, h);
        const midGrad = midCtx.createLinearGradient(0, h * 0.46, 0, h * 0.60);
        midGrad.addColorStop(0, 'rgba(255,255,255,0)');
        midGrad.addColorStop(1, 'rgba(255,255,255,1)');
        midCtx.fillStyle = midGrad;
        midCtx.fillRect(0, h * 0.46, w, h * 0.54);

        // Near: Ivory dinner menu & foreground crystal water glass
        nearCtx.clearRect(0, 0, w, h);
        const nearGrad = nearCtx.createLinearGradient(0, h * 0.58, 0, h * 0.69);
        nearGrad.addColorStop(0, 'rgba(255,255,255,0)');
        nearGrad.addColorStop(1, 'rgba(255,255,255,1)');
        nearCtx.fillStyle = nearGrad;
        nearCtx.fillRect(0, h * 0.58, w, h * 0.42);
      },
      lights: [
        { x: 0.145, y: 0.233, size: 0.90, kind: 'lamp', rgb: '255,210,138' },
        { x: 0.283, y: 0.289, size: 0.70, kind: 'lamp', rgb: '255,210,138' },
        { x: 0.340, y: 0.340, size: 0.56, kind: 'lamp', rgb: '255,210,138' },
        { x: 0.384, y: 0.369, size: 0.48, kind: 'lamp', rgb: '255,210,138' },
        { x: 0.506, y: 0.180, size: 0.96, kind: 'lamp', rgb: '255,216,152' },
        { x: 0.616, y: 0.172, size: 0.96, kind: 'lamp', rgb: '255,216,152' },
        { x: 0.750, y: 0.167, size: 0.96, kind: 'lamp', rgb: '255,216,152' },
        { x: 0.887, y: 0.157, size: 0.94, kind: 'lamp', rgb: '255,216,152' },
        { x: 0.568, y: 0.629, size: 0.64, kind: 'lamp', rgb: '255,204,118' }
      ]
    }
  };

  // -------------------------------------------------------------------------
  // 2. EYE CONDITIONS & RAYNER / MEDIQ IOL OPTICAL ARCHITECTURE
  // -------------------------------------------------------------------------
  const CONDITIONS = {
    cataracts: {
      id: 'cataracts',
      label: 'Cataracts',
      shortNote: 'Clouding and amber yellowing of the natural crystalline lens scatters incoming light, reducing contrast and causing noticeable night glare.',
      hasCataract: true,
      hasAstigmatism: false,
      uncorrectedBlur: { dist: 4.8, mid: 4.9, near: 5.4 },
      uncorrectedHaze: 0.44,
      uncorrectedSepia: 0.55,
      uncorrectedSat: 0.70,
      uncorrectedContrast: 0.78,
      haloType: 'cataract-veil'
    },
    astigmatism: {
      id: 'astigmatism',
      label: 'Astigmatism',
      shortNote: 'An irregular corneal curvature prevents light rays from meeting at a single focal point, producing directional elongation, text ghosting, and streaks along the astigmatic meridian.',
      hasCataract: false,
      hasAstigmatism: true,
      uncorrectedBlur: { dist: 1.2, mid: 1.3, near: 1.8 },
      uncorrectedHaze: 0.02,
      uncorrectedSepia: 0,
      uncorrectedSat: 0.98,
      uncorrectedContrast: 0.92,
      haloType: 'astigmatism-streaks'
    },
    'cataracts-astigmatism': {
      id: 'cataracts-astigmatism',
      label: 'Cataracts + Astigmatism',
      shortNote: 'Combined crystalline lens clouding with corneal astigmatism produces warm hazy contrast loss alongside oblique directional ghosting and elongated light streaks.',
      hasCataract: true,
      hasAstigmatism: true,
      uncorrectedBlur: { dist: 4.4, mid: 4.6, near: 5.2 },
      uncorrectedHaze: 0.44,
      uncorrectedSepia: 0.55,
      uncorrectedSat: 0.70,
      uncorrectedContrast: 0.78,
      haloType: 'cataract-astigmatism'
    },
    presbyopia: {
      id: 'presbyopia',
      label: 'Presbyopia',
      shortNote: 'Age-related stiffening of the natural lens preserves crisp distance clarity while progressively blurring intermediate and near reading objects.',
      hasCataract: false,
      hasAstigmatism: false,
      uncorrectedBlur: { dist: 0, mid: 4.8, near: 11.5 },
      uncorrectedHaze: 0,
      uncorrectedSepia: 0,
      uncorrectedSat: 1.0,
      uncorrectedContrast: 1.0,
      haloType: 'none'
    },
    'presbyopia-astigmatism': {
      id: 'presbyopia-astigmatism',
      label: 'Presbyopia + Astigmatism',
      shortNote: 'Age-related loss of near focus combined with corneal astigmatism keeps natural night colors clear while causing oblique streaking across distance lights and heavy intermediate/near blur.',
      hasCataract: false,
      hasAstigmatism: true,
      uncorrectedBlur: { dist: 1.2, mid: 5.0, near: 11.8 },
      uncorrectedHaze: 0.02,
      uncorrectedSepia: 0,
      uncorrectedSat: 0.98,
      uncorrectedContrast: 0.93,
      haloType: 'astigmatism-streaks'
    },
    healthy: {
      id: 'healthy',
      label: 'Healthy Clear Vision',
      shortNote: 'Clear natural ocular media with full accommodation across near, intermediate, and distance viewing.',
      hasCataract: false,
      hasAstigmatism: false,
      uncorrectedBlur: { dist: 0, mid: 0, near: 0 },
      uncorrectedHaze: 0,
      uncorrectedSepia: 0,
      uncorrectedSat: 1.0,
      uncorrectedContrast: 1.0,
      haloType: 'none'
    }
  };

  const LENSES = {
    none: {
      id: 'none',
      label: 'Select Lens',
      toricLabel: 'Select Lens',
      rangeTag: '',
      category: 'Baseline Ocular State',
      contactValue: 'General Inquiry',
      summary: 'Displays your selected Eye Condition directly before intraocular lens implantation.',
      haloLabel: 'Condition-dependent'
    },
    monofocal: {
      id: 'monofocal',
      label: 'Monofocal',
      toricLabel: 'Monofocal Toric',
      rangeTag: '',
      category: 'Aberration-Neutral Monofocal IOL Architecture',
      contactValue: 'RayOne Aspheric / Hydrophobic Monofocal',
      blur: { dist: 0, mid: 5.8, near: 12.5 },
      contrast: 1.05,
      saturate: 1.02,
      haloType: 'monofocal-clean',
      haloLabel: 'Lowest (Clean single-focus optic)',
      scores: { dist: 'Ultra-Crisp', mid: 'Soft', near: 'Blurred', night: 'Cleanest' },
      summary: 'Provides high-quality distance vision without spectacles; reading glasses remain needed for intermediate and near reading.'
    },
    emv: {
      id: 'emv',
      label: 'RayOne EMV',
      toricLabel: 'RayOne EMV Toric',
      rangeTag: 'Extended Depth of Focus',
      category: 'Extended Depth of Focus • Up to 1.5 D',
      contactValue: 'RayOne EMV — Extended Depth of Focus IOL',
      blur: { dist: 0, mid: 1.25, near: 5.0 },
      dashShelfBlur: 2.6,
      contrast: 1.02,
      saturate: 1.02,
      haloType: 'edof-low',
      haloLabel: 'Low (Monofocal-like night comfort)',
      scores: { dist: 'Crisp', mid: 'Sharp', near: 'Functional', night: 'Low Halo' },
      summary: 'An extended depth of focus IOL delivering high-quality distance vision and functional intermediate vision with monofocal-grade night comfort.'
    },
    trifocal: {
      id: 'trifocal',
      label: 'Trifocal',
      toricLabel: 'Trifocal Toric',
      rangeTag: 'Full Range of Focus',
      category: 'Diffractive Trifocal • 16-Ring Splitting',
      contactValue: 'RayOne Trifocal / Trifocal Toric IOL',
      blur: { dist: 0.05, mid: 0.06, near: 0.06 },
      dashShelfBlur: 4.2,
      contrast: 0.89,
      saturate: 0.86,
      contrastVeil: 0.105,
      haloType: 'diffractive-rings',
      haloLabel: 'Concentric Rings + Slight Contrast Loss (Diffractive)',
      scores: { dist: 'Clear', mid: 'Clear', near: 'Clear', night: 'Ring Halos' },
      summary: 'A full range of focus diffractive IOL offering sharp vision at distance, dashboard displays, and near, while introducing characteristic circular night halos and slight light-greyish contrast reduction.'
    },
    galaxy: {
      id: 'galaxy',
      label: 'RayOne Galaxy',
      toricLabel: 'RayOne Galaxy Toric',
      rangeTag: 'Full Range of Focus',
      category: 'Spiral Full-Range IOL • 0% Transmitted Light Loss',
      contactValue: 'RayOne Galaxy — Spiral Full-Range IOL',
      toricContactValue: 'Galaxy Toric — Spiral Astigmatic IOL',
      blur: { dist: 0, mid: 0, near: 0 },
      contrast: 1.04,
      saturate: 1.03,
      haloType: 'spiral-minimal',
      haloLabel: 'Minimized (Spiral 0% transmitted light loss)',
      scores: { dist: 'Crisp', mid: 'Seamless', near: 'Functional', night: 'Minimal Halo' },
      summary: 'AI-designed spiral extended depth of focus optic providing continuous full range of focus from distance to near with deep contrast and minimized night halos.'
    }
  };

  const PRESET_MAP = {
    galaxy: 'galaxy',
    'galaxy-toric': 'galaxy',
    emv: 'emv',
    'emv-toric': 'emv',
    trifocal: 'trifocal',
    'trifocal-toric': 'trifocal',
    aspheric: 'monofocal',
    sulcoflex: 'monofocal',
    monofocal: 'monofocal'
  };

  // -------------------------------------------------------------------------
  // 3. STATE & DOM REFERENCES
  // -------------------------------------------------------------------------
  const state = {
    open: false,
    sceneId: 'night-driving',
    conditionId: 'cataracts',
    lensAId: 'none',
    lensBId: 'galaxy',
    compare: true,
    split: 0.5,
    motionEnabled: !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    infoSide: null,
    dragging: false,
    rafId: 0,
    simTime: 0,
    lastFrameNow: 0,
    lastScrollLockRestore: null
  };

  const imageCache = new Map();
  const videoCache = new Map();
  const maskCache = new Map();
  const carSpriteCache = new Map();
  const deskSpriteCache = new Map();

  let sideCanvasA = null;
  let sideCanvasB = null;
  let tmpPlaneCanvas = null;
  let videoSideA = null;
  let videoSideB = null;
  let videoTmpCanvas = null;
  let videoRawCanvas = null;
  let videoBlurCanvas = null;
  let psfSrcCanvas = null;
  let psfLampCanvas = null;
  let psfTailCanvas = null;
  let psfRingCanvas = null;
  let psfOutCanvas = null;
  let psfLampData = null;
  let psfTailData = null;
  let psfCachedKey = '';
  let psfCachedSrc = null;
  let lastVideoComposeNow = 0;
  let carCacheA = {};
  let carCacheB = {};
  let deskCacheA = {};
  let deskCacheB = {};
  let keySigA = '';
  let keySigB = '';
  let needsDisplayRepaint = true;
  let stageCssW = 0;
  let stageCssH = 0;
  let stageResizeObs = null;
  let pausedPageVideos = [];
  let cachedProfKey = '';
  let cachedProfA = null;
  let cachedProfB = null;

  // Precomputed 24-tap unit circle offsets for zero-trig PSF ring stamping
  const PSF_TAPS = 24;
  const PSF_RING_COS = new Float32Array(PSF_TAPS);
  const PSF_RING_SIN = new Float32Array(PSF_TAPS);
  for (let k = 0; k < PSF_TAPS; k += 1) {
    const a = (k / PSF_TAPS) * Math.PI * 2;
    PSF_RING_COS[k] = Math.cos(a);
    PSF_RING_SIN[k] = Math.sin(a);
  }

  const els = {};

  function createOffscreen(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }

  function ensureCanvases() {
    if (!sideCanvasA) sideCanvasA = createOffscreen(CACHE_W, CACHE_H);
    if (!sideCanvasB) sideCanvasB = createOffscreen(CACHE_W, CACHE_H);
    if (!tmpPlaneCanvas) tmpPlaneCanvas = createOffscreen(CACHE_W, CACHE_H);
    if (!videoSideA) videoSideA = createOffscreen(VIDEO_W, VIDEO_H);
    if (!videoSideB) videoSideB = createOffscreen(VIDEO_W, VIDEO_H);
    if (!videoTmpCanvas) videoTmpCanvas = createOffscreen(VIDEO_W, VIDEO_H);
    if (!videoRawCanvas) videoRawCanvas = createOffscreen(VIDEO_W, VIDEO_H);
    // 640x360 cuts Gaussian blur pixel fill by 36% with indistinguishable smoothness on blurred planes
    if (!videoBlurCanvas) videoBlurCanvas = createOffscreen(640, 360);
  }

  function getCachedProfiles() {
    const key = `${state.sceneId}|${state.conditionId}|${state.lensAId}|${state.lensBId}|${state.compare ? 1 : 0}`;
    if (cachedProfKey !== key) {
      cachedProfA = computeOpticalProfile(state.conditionId, state.lensAId);
      cachedProfB = state.compare ? computeOpticalProfile(state.conditionId, state.lensBId) : null;
      cachedProfKey = key;
    }
    return { profA: cachedProfA, profB: cachedProfB };
  }

  function profileUsesVectorLights(scene, prof) {
    if (!prof || !prof.haloType || prof.haloType === 'none') return false;
    if (scene.id === 'night-driving' && (prof.haloType === 'diffractive-rings' || prof.haloType === 'spiral-minimal')) {
      return false;
    }
    return true;
  }

  function pauseBackgroundPageVideos() {
    pausedPageVideos = [];
    document.querySelectorAll('video').forEach((v) => {
      if (els.modal && els.modal.contains(v)) return;
      if (!v.paused && !v.ended) {
        pausedPageVideos.push(v);
        try { v.pause(); } catch (_) {}
      }
    });
  }

  function resumeBackgroundPageVideos() {
    const list = pausedPageVideos;
    pausedPageVideos = [];
    for (let i = 0; i < list.length; i += 1) {
      const v = list[i];
      if (v && v.isConnected) {
        try { v.play().catch(() => {}); } catch (_) {}
      }
    }
  }

  // Baked once (not per frame): steering wheel emblem region
  const EMBLEM_ENABLED = false;
  let emblemCanvas = null;
  let emblemBakedFor = '';
  const EMBLEM_RECT = { x: VIDEO_W * 0.468 - VIDEO_W * 0.075, y: VIDEO_H * 0.932 - VIDEO_H * 0.055, w: VIDEO_W * 0.15, h: VIDEO_H * 0.11 };

  function stampVideoSourceFrame(scene, vid) {
    const rCtx = videoRawCanvas.getContext('2d');
    const w = VIDEO_W;
    const h = VIDEO_H;
    rCtx.imageSmoothingEnabled = true;
    rCtx.imageSmoothingQuality = 'high';
    rCtx.drawImage(vid, 0, 0, w, h);

    // MEDIQ steering-wheel emblem removed (per request) — raw video frame is used as-is
    if (EMBLEM_ENABLED && scene && scene.id === 'night-driving') {
      const fontsReady = (document.fonts && document.fonts.status === 'loaded') ? 'f' : 'n';
      if (!emblemCanvas || emblemBakedFor !== fontsReady) {
        if (!emblemCanvas) {
          emblemCanvas = createOffscreen(Math.ceil(EMBLEM_RECT.w), Math.ceil(EMBLEM_RECT.h));
        }
        const eCtx = emblemCanvas.getContext('2d');
        eCtx.clearRect(0, 0, emblemCanvas.width, emblemCanvas.height);
        eCtx.save();
        eCtx.translate(-EMBLEM_RECT.x, -EMBLEM_RECT.y);
        paintEmblem(eCtx, scene, w, h);
        eCtx.restore();
        emblemBakedFor = fontsReady;
      }
      rCtx.drawImage(emblemCanvas, EMBLEM_RECT.x, EMBLEM_RECT.y);
    }
    return videoRawCanvas;
  }

  function paintEmblem(rCtx, scene, w, h) {
    // Seamless leather blend + embossed brushed-chrome MEDIQ automotive brand emblem on steering wheel hub
    if (scene && scene.id === 'night-driving') {
      const cx = w * 0.468;
      const cy = h * 0.932;
      const rx = w * 0.056;
      const ry = h * 0.036;
      rCtx.save();

      // Sample-matched warm matte-charcoal leather cover tightly over original horn-pad emblem
      const padGrad = rCtx.createRadialGradient(cx + rx * 0.16, cy - ry * 0.25, 2, cx, cy, rx * 1.15);
      padGrad.addColorStop(0.00, '#2a241e');
      padGrad.addColorStop(0.62, '#1f1a16');
      padGrad.addColorStop(0.84, 'rgba(26, 22, 18, 0.92)');
      padGrad.addColorStop(1.00, 'rgba(22, 18, 15, 0)');
      rCtx.fillStyle = padGrad;
      rCtx.beginPath();
      rCtx.ellipse(cx, cy, rx * 1.18, ry * 1.18, 0, 0, Math.PI * 2);
      rCtx.fill();

      // Embossed brushed-chrome automotive wordmark ("M E D I Q")
      const fontSize = Math.round(h * 0.029);
      rCtx.font = `600 ${fontSize}px "Instrument Sans", "Inter", system-ui, sans-serif`;
      rCtx.textAlign = 'center';
      rCtx.textBaseline = 'middle';
      const letters = ['M', 'E', 'D', 'I', 'Q'];
      const track = fontSize * 0.22;
      const widths = letters.map((ch) => rCtx.measureText(ch).width);
      const totalW = widths.reduce((a, b) => a + b, 0) + track * (letters.length - 1);

      // Recessed deboss shadow beneath metallic letters
      rCtx.fillStyle = 'rgba(0, 0, 0, 0.82)';
      let curX = cx - totalW * 0.5;
      for (let i = 0; i < letters.length; i += 1) {
        rCtx.fillText(letters[i], curX + widths[i] * 0.5, cy + 1.5);
        curX += widths[i] + track;
      }

      // 3D Brushed-silver chrome metallic vertical gradient
      const chromeGrad = rCtx.createLinearGradient(cx, cy - fontSize * 0.52, cx, cy + fontSize * 0.52);
      chromeGrad.addColorStop(0.00, '#fffaf0');
      chromeGrad.addColorStop(0.32, '#d8dde4');
      chromeGrad.addColorStop(0.54, '#8b94a0');
      chromeGrad.addColorStop(0.78, '#ced5df');
      chromeGrad.addColorStop(1.00, '#78818d');
      rCtx.fillStyle = chromeGrad;
      rCtx.shadowColor = 'rgba(0, 0, 0, 0.55)';
      rCtx.shadowBlur = 2.5;
      rCtx.shadowOffsetY = 1;

      curX = cx - totalW * 0.5;
      for (let i = 0; i < letters.length; i += 1) {
        rCtx.fillText(letters[i], curX + widths[i] * 0.5, cy);
        curX += widths[i] + track;
      }

      // Thin brushed-chrome underline accent framing the badge
      rCtx.shadowBlur = 0;
      rCtx.shadowOffsetY = 0;
      const barW = totalW * 0.62;
      const barGrad = rCtx.createLinearGradient(cx - barW * 0.5, cy, cx + barW * 0.5, cy);
      barGrad.addColorStop(0, 'rgba(210, 218, 228, 0)');
      barGrad.addColorStop(0.5, 'rgba(226, 232, 240, 0.45)');
      barGrad.addColorStop(1, 'rgba(210, 218, 228, 0)');
      rCtx.fillStyle = barGrad;
      rCtx.fillRect(cx - barW * 0.5, cy + fontSize * 0.56, barW, 1.2);

      rCtx.restore();
    }
  }

  function loadSceneVideo(scene, preloadMode) {
    if (!scene || !scene.videoSrc) return null;
    if (videoCache.has(scene.id)) {
      const existing = videoCache.get(scene.id);
      if (preloadMode === 'auto' && existing.preload !== 'auto') {
        existing.preload = 'auto';
      }
      return existing;
    }
    const vid = document.createElement('video');
    vid.src = scene.videoSrc;
    vid.muted = true;
    vid.loop = true;
    vid.playsInline = true;
    vid.preload = preloadMode || 'auto';
    vid.setAttribute('playsinline', '');
    vid.setAttribute('muted', '');
    vid.addEventListener('error', () => {
      vid.__failed = true;
      keySigA = '';
      keySigB = '';
      needsDisplayRepaint = true;
      loadSceneImage(scene.id);
    });
    vid.addEventListener('loadeddata', () => {
      keySigA = '';
      keySigB = '';
      needsDisplayRepaint = true;
      if (state.open && state.motionEnabled && state.sceneId === scene.id) {
        vid.play().catch(() => {});
      }
    });
    videoCache.set(scene.id, vid);
    return vid;
  }

  function syncVideoPlayback() {
    videoCache.forEach((vid, id) => {
      if (state.open && state.motionEnabled && state.sceneId === id) {
        if (vid.paused) vid.play().catch(() => {});
      } else if (!vid.paused) {
        vid.pause();
      }
    });
  }

  function loadCarSprites() {
    const tasks = NIGHT_TRAFFIC_CARS.map((spec) => {
      if (carSpriteCache.has(spec.id)) return Promise.resolve(carSpriteCache.get(spec.id));
      return new Promise((resolve) => {
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => {
          carSpriteCache.set(spec.id, img);
          resolve(img);
        };
        img.onerror = () => resolve(null);
        img.src = spec.src;
      });
    });
    return Promise.all(tasks);
  }

  function loadDeskPhoneSprites() {
    const specs = [DESK_PHONE_SPRITES.flat, DESK_PHONE_SPRITES.hand];
    const tasks = specs.map((spec) => {
      if (deskSpriteCache.has(spec.id)) return Promise.resolve(deskSpriteCache.get(spec.id));
      return new Promise((resolve) => {
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => {
          deskSpriteCache.set(spec.id, img);
          resolve(img);
        };
        img.onerror = () => resolve(null);
        img.src = spec.src;
      });
    });
    return Promise.all(tasks);
  }

  function ensureSceneMasks(sceneId) {
    const scene = SCENES[sceneId] || SCENES['night-driving'];
    if (maskCache.has(scene.id)) return maskCache.get(scene.id);
    const mid = createOffscreen(CACHE_W, CACHE_H);
    const near = createOffscreen(CACHE_W, CACHE_H);
    const dashShelf = scene.id === 'night-driving' ? createOffscreen(CACHE_W, CACHE_H) : null;
    scene.buildMasks(
      mid.getContext('2d'),
      near.getContext('2d'),
      CACHE_W,
      CACHE_H,
      dashShelf ? dashShelf.getContext('2d') : null
    );
    const masks = { mid, near, dashShelf };
    maskCache.set(scene.id, masks);
    if (typeof scene.buildHeldMasks === 'function') {
      const hMid = createOffscreen(CACHE_W, CACHE_H);
      const hNear = createOffscreen(CACHE_W, CACHE_H);
      scene.buildHeldMasks(hMid.getContext('2d'), hNear.getContext('2d'), CACHE_W, CACHE_H);
      maskCache.set(scene.id + ':held', { mid: hMid, near: hNear });
    }
    return masks;
  }

  function loadSceneImage(sceneId) {
    const scene = SCENES[sceneId] || SCENES['night-driving'];
    ensureSceneMasks(scene.id);
    const trafficPromise = scene.id === 'night-driving' ? loadCarSprites() : Promise.resolve([]);
    const deskPromise = scene.id === 'reading-desk' ? loadDeskPhoneSprites() : Promise.resolve([]);
    const extraPromise = Promise.all([trafficPromise, deskPromise]);
    if (imageCache.has(scene.id)) {
      return extraPromise.then(() => {
        keySigA = '';
        keySigB = '';
        needsDisplayRepaint = true;
        return imageCache.get(scene.id);
      });
    }

    const platePromise = new Promise((resolve, reject) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        imageCache.set(scene.id, img);
        resolve(img);
      };
      img.onerror = reject;
      img.src = scene.src;
    });

    return Promise.all([platePromise, extraPromise]).then(([img]) => {
      keySigA = '';
      keySigB = '';
      needsDisplayRepaint = true;
      return img;
    });
  }

  // -------------------------------------------------------------------------
  // 4a. OPTICAL MODEL: through-focus (defocus) acuity curves -> logMAR -> blur kernel
  //     Curves are ILLUSTRATIVE approximations of published mean defocus-curve ranges
  //     (monofocal / EDOF / trifocal / spiral full-range). Not patient-specific, not a clinical measurement.
  //     x = defocus vergence in dioptres from the lens' distance focus (0 D = optical infinity, 1.5 D ~ 66 cm, 2.5 D ~ 40 cm)
  // -------------------------------------------------------------------------
  const PLANE_VERGENCE = { dist: 0, mid: 1.5, near: 2.5 };
  const DEFOCUS_CURVES = {
    // [defocus D, logMAR]
    monofocal: [[0, 0.04], [0.5, 0.17], [1.0, 0.33], [1.5, 0.47], [2.0, 0.60], [2.5, 0.74], [3.0, 0.88], [4.0, 1.0]],
    emv:       [[0, 0.10], [0.5, 0.11], [1.0, 0.13], [1.5, 0.175], [2.0, 0.31], [2.5, 0.46], [3.0, 0.64], [4.0, 0.88]],
    trifocal:  [[0, 0.05], [0.67, 0.16], [1.33, 0.06], [1.5, 0.06], [2.0, 0.15], [2.5, 0.06], [2.67, 0.065], [3.3, 0.24], [4.0, 0.46]],
    galaxy:    [[0, 0.04], [1.0, 0.045], [1.5, 0.05], [2.0, 0.055], [2.5, 0.055], [3.3, 0.14], [4.0, 0.30]]
  };

  function interpCurve(curve, x) {
    if (x <= curve[0][0]) return curve[0][1];
    for (let i = 1; i < curve.length; i += 1) {
      if (x <= curve[i][0]) {
        const t = (x - curve[i - 1][0]) / (curve[i][0] - curve[i - 1][0]);
        return curve[i - 1][1] + t * (curve[i][1] - curve[i - 1][1]);
      }
    }
    return curve[curve.length - 1][1];
  }

  // Night scenes: larger scotopic pupil (~5 mm vs ~3 mm) enlarges geometric defocus blur
  function pupilBlurFactor() {
    const sc = SCENES[state.sceneId];
    return sc && sc.isNight ? 1.35 : 1.0;
  }

  // logMAR visual acuity -> equivalent Gaussian blur radius in canvas px (1280 px frame)
  function logMarToBlurPx(logMar) {
    const lin = (Math.pow(10, logMar) - 1.12) / (10 - 1.12);
    return Math.max(0, Math.min(1, lin)) ** 0.9 * 16 * pupilBlurFactor();
  }

  function snellenFromLogMar(logMar) {
    const den = Math.max(20, Math.round((20 * Math.pow(10, logMar)) / 5) * 5);
    return `20/${den}`;
  }

  function modelPlanes(curve, extraLogMar) {
    const ac = {};
    const blur = {};
    Object.keys(PLANE_VERGENCE).forEach((k) => {
      const lm = Math.min(1.1, interpCurve(curve, PLANE_VERGENCE[k]) + (extraLogMar || 0));
      ac[k] = lm;
      blur[k] = logMarToBlurPx(lm);
    });
    return { ac, blur };
  }

  // -------------------------------------------------------------------------
  // 4. OPTICAL PROFILE SOLVER (Eye Condition x Selected IOL)
  // -------------------------------------------------------------------------
  function computeOpticalProfile(conditionId, lensId) {
    const cond = CONDITIONS[conditionId] || CONDITIONS.cataracts;
    const lens = LENSES[lensId] || LENSES.none;

    // Case A: Baseline Uncorrected Eye
    if (lens.id === 'none') {
      // Presbyopia: emmetropic eye with lost accommodation behaves like a distance-focused monofocal
      let blur = { ...cond.uncorrectedBlur };
      let ac = null;
      if (cond.id === 'presbyopia' || cond.id === 'presbyopia-astigmatism') {
        const m = modelPlanes(DEFOCUS_CURVES.monofocal, cond.hasAstigmatism ? 0.12 : 0);
        blur = m.blur;
        ac = m.ac;
      } else if (cond.id === 'healthy') {
        ac = { dist: -0.1, mid: -0.1, near: -0.1 };
      } else if (cond.hasCataract) {
        const base = cond.hasAstigmatism ? 0.62 : 0.55;
        ac = { dist: base, mid: base + 0.03, near: base + 0.06 };
      } else {
        ac = { dist: 0.22, mid: 0.25, near: 0.30 };
      }
      const sn = (k) => snellenFromLogMar(ac[k]);
      return {
        label: cond.label,
        shortName: cond.label,
        blur,
        astigmatism: cond.hasAstigmatism ? 1.0 : 0,
        haze: cond.uncorrectedHaze,
        sepia: cond.uncorrectedSepia,
        saturate: cond.uncorrectedSat,
        contrast: cond.uncorrectedContrast,
        haloType: cond.haloType,
        toricCorrectedNote: false,
        acuity: ac,
        scores: {
          dist: sn('dist'),
          mid: sn('mid'),
          near: sn('near'),
          night: cond.hasCataract ? 'Heavy Glare' : (cond.hasAstigmatism ? 'Streaking' : 'Clear')
        },
        note: cond.shortNote,
        condLabel: cond.label,
        lensMeta: lens
      };
    }

    // Case B: Implanted IOL replaces natural lens -> eliminates cataract haze, yellowing & switches to Toric when Astigmatism is active
    const shortName = cond.hasAstigmatism && lens.toricLabel ? lens.toricLabel : lens.label;
    const displayLabel = lens.rangeTag ? `${shortName} (${lens.rangeTag})` : shortName;
    const curve = DEFOCUS_CURVES[lens.id];
    const modeled = curve ? modelPlanes(curve, 0) : null;
    return {
      label: displayLabel,
      shortName,
      blur: modeled ? modeled.blur : { ...lens.blur },
      dashShelfBlur: lens.dashShelfBlur || 0,
      astigmatism: 0,
      haze: 0,
      contrastVeil: lens.contrastVeil || 0,
      sepia: 0,
      saturate: lens.saturate,
      contrast: lens.contrast,
      haloType: lens.haloType,
      toricCorrectedNote: cond.hasAstigmatism,
      acuity: modeled ? modeled.ac : null,
      scores: modeled
        ? {
            dist: snellenFromLogMar(modeled.ac.dist),
            mid: snellenFromLogMar(modeled.ac.mid),
            near: snellenFromLogMar(modeled.ac.near),
            night: lens.scores.night
          }
        : { ...lens.scores },
      note: lens.summary,
      condLabel: cond.label,
      lensMeta: lens
    };
  }

  // -------------------------------------------------------------------------
  // 5. OFFSCREEN MULTI-PLANE CONVOLUTION CACHE (Runs only when inputs change)
  // -------------------------------------------------------------------------
  function drawDirectionalPlane(targetCtx, img, w, h, blurPx, astigAmt, contrast, saturate, sepia) {
    targetCtx.clearRect(0, 0, w, h);
    // Optical blur is authored for a 1280 px wide frame; scale it for larger (HQ) frames so the look stays identical
    const wsc = w / 1280;
    blurPx *= wsc;
    if (blurPx <= 0.35 && astigAmt <= 0.05 && sepia === 0 && Math.abs(contrast - 1) <= 0.04 && Math.abs(saturate - 1) <= 0.04) {
      targetCtx.filter = 'none';
      targetCtx.globalAlpha = 1;
      targetCtx.drawImage(img, 0, 0, w, h);
      return;
    }
    const useHalfBlur = (blurPx >= 1.8 || astigAmt > 0.05) && videoBlurCanvas;
    if (useHalfBlur) {
      const bw = videoBlurCanvas.width;
      const bh = videoBlurCanvas.height;
      const sx = bw / w;
      const sy = bh / h;
      const bCtx = videoBlurCanvas.getContext('2d');
      bCtx.clearRect(0, 0, bw, bh);
      const parts = [];
      if (contrast !== 1) parts.push(`contrast(${contrast.toFixed(2)})`);
      if (saturate !== 1) parts.push(`saturate(${saturate.toFixed(2)})`);
      if (sepia > 0) parts.push(`sepia(${sepia.toFixed(2)})`);
      const scaledBlur = blurPx * sx;
      if (scaledBlur > 0.05) parts.push(`blur(${scaledBlur.toFixed(2)}px)`);
      bCtx.filter = parts.length ? parts.join(' ') : 'none';

      if (astigAmt > 0.05) {
        const taps = 11;
        const angle = 1.24;
        const span = 14.0 * astigAmt * sx * wsc;
        const dx = Math.cos(angle) * span;
        const dy = Math.sin(angle) * span;
        for (let i = 0; i < taps; i += 1) {
          const t = -1 + (2 * i) / (taps - 1);
          bCtx.globalAlpha = 1 / (i + 1);
          bCtx.drawImage(img, t * dx, t * dy, bw, bh);
        }
        bCtx.globalAlpha = 0.16 * astigAmt;
        bCtx.drawImage(
          img,
          Math.cos(angle + 0.55) * 8.0 * astigAmt * sx,
          Math.sin(angle + 0.55) * 8.0 * astigAmt * sy,
          bw,
          bh
        );
        bCtx.globalAlpha = 1;
      } else {
        bCtx.globalAlpha = 1;
        bCtx.drawImage(img, 0, 0, bw, bh);
      }
      bCtx.filter = 'none';

      targetCtx.filter = 'none';
      targetCtx.globalAlpha = 1;
      targetCtx.imageSmoothingEnabled = true;
      targetCtx.drawImage(videoBlurCanvas, 0, 0, bw, bh, 0, 0, w, h);
      return;
    }

    const parts = [];
    if (contrast !== 1) parts.push(`contrast(${contrast.toFixed(2)})`);
    if (saturate !== 1) parts.push(`saturate(${saturate.toFixed(2)})`);
    if (sepia > 0) parts.push(`sepia(${sepia.toFixed(2)})`);
    if (blurPx > 0.05) parts.push(`blur(${blurPx.toFixed(2)}px)`);
    targetCtx.filter = parts.length ? parts.join(' ') : 'none';

    if (astigAmt > 0.05) {
      // True 11-tap unweighted directional smear along ~71 deg astigmatic meridian (no sharp core beneath)
      const taps = 11;
      const angle = 1.24; // ~71 deg oblique-vertical meridian
      const span = 14.0 * astigAmt * wsc;
      const dx = Math.cos(angle) * span;
      const dy = Math.sin(angle) * span;
      for (let i = 0; i < taps; i += 1) {
        const t = -1 + (2 * i) / (taps - 1);
        targetCtx.globalAlpha = 1 / (i + 1);
        targetCtx.drawImage(img, t * dx, t * dy, w, h);
      }
      // Subtle oblique double-edge ghost echo simulating astigmatic diplopia on signage & print
      targetCtx.globalAlpha = 0.16 * astigAmt;
      targetCtx.drawImage(img, Math.cos(angle + 0.55) * 8.0 * astigAmt, Math.sin(angle + 0.55) * 8.0 * astigAmt, w, h);
      targetCtx.globalAlpha = 1;
    } else {
      targetCtx.globalAlpha = 1;
      targetCtx.drawImage(img, 0, 0, w, h);
    }
    targetCtx.filter = 'none';
  }

  function buildMaskedPlane(tmpCtx, maskCanvas, img, w, h, blurPx, astigAmt, contrast, saturate, sepia) {
    drawDirectionalPlane(tmpCtx, img, w, h, blurPx, astigAmt, contrast, saturate, sepia);
    tmpCtx.globalCompositeOperation = 'destination-in';
    tmpCtx.drawImage(maskCanvas, 0, 0, w, h);
    tmpCtx.globalCompositeOperation = 'source-over';
  }

  function rebuildSideCache(targetCanvas, scene, img, masks, profile, workTmp, clipRect, psfFrameKey) {
    const ctx = targetCanvas.getContext('2d');
    const tmp = workTmp || tmpPlaneCanvas;
    const tmpCtx = tmp.getContext('2d');
    const w = targetCanvas.width;
    const h = targetCanvas.height;

    if (clipRect && clipRect.w > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(clipRect.x, 0, clipRect.w, h);
      ctx.clip();
    }

    // 1. Distance base plane across full frame
    drawDirectionalPlane(
      ctx, img, w, h,
      profile.blur.dist, profile.astigmatism,
      profile.contrast, profile.saturate, profile.sepia
    );

    // 2. Intermediate focal plane overlay (skip work if nearly identical to distance)
    if (Math.abs(profile.blur.mid - profile.blur.dist) > 0.35) {
      buildMaskedPlane(
        tmpCtx, masks.mid, img, w, h,
        profile.blur.mid, profile.astigmatism,
        profile.contrast, profile.saturate, profile.sepia
      );
      ctx.drawImage(tmp, 0, 0);
    }

    // 3. Near focal plane overlay (skip if nearly identical to intermediate/distance)
    if (Math.abs(profile.blur.near - profile.blur.mid) > 0.35 || Math.abs(profile.blur.near - profile.blur.dist) > 0.35) {
      buildMaskedPlane(
        tmpCtx, masks.near, img, w, h,
        profile.blur.near, profile.astigmatism,
        profile.contrast, profile.saturate, profile.sepia
      );
      ctx.drawImage(tmp, 0, 0);
    }

    // 3b. Trifocal upper dashboard deck softening (flat shelf right behind top of steering wheel only — keeps
    //     steering wheel rim, MEDIQ hub, 55 / 1.6 gauges, GPS screen & hands 100% crisp and clear!)
    if (profile.dashShelfBlur > 0.35 && masks.dashShelf) {
      buildMaskedPlane(
        tmpCtx, masks.dashShelf, img, w, h,
        profile.dashShelfBlur, profile.astigmatism,
        profile.contrast, profile.saturate, profile.sepia
      );
      ctx.drawImage(tmp, 0, 0);
    }

    // 4. Cataract forward-scatter (Stiles–Holladay veiling glare): bright regions bleed light over the whole field,
    //    plus a warm brunescent tint. Implemented as a large-radius bloom of the frame itself (screen blend).
    if (profile.haze > 0.01) {
      if (videoBlurCanvas) {
        const bw = videoBlurCanvas.width;
        const bh = videoBlurCanvas.height;
        const bctx = videoBlurCanvas.getContext('2d');
        bctx.save();
        bctx.clearRect(0, 0, bw, bh);
        bctx.filter = `blur(${Math.round(16 + profile.haze * 14)}px) brightness(1.15) saturate(0.9)`;
        bctx.drawImage(targetCanvas, 0, 0, w, h, 0, 0, bw, bh);
        bctx.restore();
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = Math.min(0.62, profile.haze * 1.15);
        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(videoBlurCanvas, 0, 0, bw, bh, 0, 0, w, h);
        ctx.restore();
      }
      ctx.save();
      const grad = ctx.createRadialGradient(w * 0.5, h * 0.42, w * 0.08, w * 0.5, h * 0.45, w * 0.72);
      grad.addColorStop(0, `rgba(218, 186, 126, ${(profile.haze * 0.30).toFixed(3)})`);
      grad.addColorStop(1, `rgba(176, 142, 84, ${(profile.haze * 0.40).toFixed(3)})`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }

    // 4b. Diffractive light-splitting contrast reduction (Trifocal cool-neutral light-greyish veil):
    //     Lifts deep blacks across cabin, dashboard & night sky without blurring sharp details.
    if (profile.contrastVeil > 0.005) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = `rgba(176, 184, 194, ${(profile.contrastVeil * 0.88).toFixed(3)})`;
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = `rgba(196, 202, 210, ${(profile.contrastVeil * 0.36).toFixed(3)})`;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }

    // 4c. Pixel-locked 2D Optical Ring PSF Convolution for Night Driving (Trifocal prominent rings & Galaxy slight minimal halo):
    //     Convolves every blazing overhead lamp bulb & all 6 crimson-red sedan taillights directly from the
    //     exact current video frame — 100% fixed to every light source (0ms lag, zero jumping, zero flickering!).
    if (scene.id === 'night-driving') {
      const psfMode = (profile.haloType === 'diffractive-rings' || profile.haloType === 'diffractive-astig')
        ? 'trifocal'
        : (profile.haloType === 'spiral-minimal' ? 'galaxy' : null);
      if (psfMode) {
        const haloLayer = renderNightOpticalHalos(img, psfMode, psfFrameKey);
        if (haloLayer) {
          ctx.save();
          ctx.globalCompositeOperation = 'screen';
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(haloLayer, 0, 0, haloLayer.width, haloLayer.height, 0, 0, w, h);
          ctx.restore();
        }
      }
    }

    if (clipRect && clipRect.w > 0) {
      ctx.restore();
    }
  }

  function renderNightOpticalHalos(srcImg, mode, frameKey) {
    const PW = 320;
    const PH = 180;
    if (!psfSrcCanvas) {
      psfSrcCanvas = createOffscreen(PW, PH);
      psfLampCanvas = createOffscreen(PW, PH);
      psfTailCanvas = createOffscreen(PW, PH);
      psfRingCanvas = createOffscreen(PW, PH);
      psfOutCanvas = createOffscreen(PW, PH);
      psfLampData = psfLampCanvas.getContext('2d').createImageData(PW, PH);
      psfTailData = psfTailCanvas.getContext('2d').createImageData(PW, PH);
    }

    const cacheKey = frameKey || '';
    if (!cacheKey || psfCachedKey !== cacheKey || psfCachedSrc !== srcImg) {
      const sCtx = psfSrcCanvas.getContext('2d', { willReadFrequently: true });
      sCtx.drawImage(srcImg, 0, 0, PW, PH);
      const scanH = Math.ceil(PH * 0.45);
      let srcData;
      try { srcData = sCtx.getImageData(0, 0, PW, scanH).data; } catch (e) { return null; }

      const lCtx = psfLampCanvas.getContext('2d');
      const tCtx = psfTailCanvas.getContext('2d');
      const ld = psfLampData.data;
      const td = psfTailData.data;
      // Zero only the active upper scan band (fast memset, zero GC allocation per frame)
      ld.fill(0, 0, PW * scanH * 4);
      td.fill(0, 0, PW * scanH * 4);

      const lampMaxY = Math.floor(PH * 0.27);
      const tailMinY = Math.floor(PH * 0.34);
      const tailMaxY = Math.floor(PH * 0.44);
      const xMin = Math.floor(PW * 0.25);
      const xMax = Math.floor(PW * 0.78);

      // 1. Overhead streetlamp bulbs & green highway signals (smooth continuous ramp + sky contrast filter)
      for (let y = 5; y < lampMaxY; y += 1) {
        const persp = 0.56 + 0.44 * Math.max(0, 1 - y / lampMaxY);
        const rowOff = y * PW;
        for (let x = xMin; x < xMax; x += 1) {
          const idx = (rowOff + x) * 4;
          const r = srcData[idx], g = srcData[idx + 1], b = srcData[idx + 2];
          const luma = 0.299 * r + 0.587 * g + 0.114 * b;
          const isGreen = g >= 200 && (g - r) >= 48 && b >= 115;
          const tw = (r >= 224 && g >= 188 && luma >= 214) ? Math.min(1, (luma - 210) / 40) : 0;
          const tg = isGreen ? Math.min(1, (g - 196) / 55) : 0;
          if (tw <= 0 && tg <= 0) continue;

          let alpha = 0;
          if (tw > 0) {
            const jL = (rowOff + (x - 5)) * 4;
            const jR = (rowOff + (x + 5)) * 4;
            const jU = ((y - 5) * PW + x) * 4;
            const jD = ((y + 5) * PW + x) * 4;
            const bg = (
              (0.299 * srcData[jL] + 0.587 * srcData[jL + 1] + 0.114 * srcData[jL + 2]) +
              (0.299 * srcData[jR] + 0.587 * srcData[jR + 1] + 0.114 * srcData[jR + 2]) +
              (0.299 * srcData[jU] + 0.587 * srcData[jU + 1] + 0.114 * srcData[jU + 2]) +
              (0.299 * srcData[jD] + 0.587 * srcData[jD + 1] + 0.114 * srcData[jD + 2])
            ) * 0.25;
            const cw = Math.min(1, Math.max(0, (luma - bg - 44) / 56));
            alpha = tw * cw * persp;
          }
          if (tg > alpha) {
            ld[idx] = 125;
            ld[idx + 1] = 255;
            ld[idx + 2] = 210;
            ld[idx + 3] = Math.round(tg * 0.85 * 255);
          } else if (alpha > 0.02) {
            ld[idx] = 248;
            ld[idx + 1] = 242;
            ld[idx + 2] = 224;
            ld[idx + 3] = Math.round(alpha * 255);
          }
        }
      }

      // 2. All 6 crimson/burgundy sedan taillights across ALL 3 cars (pureRed rejects orange asphalt & white paint,
      //    while catching both blazing crimson LEDs AND darker burgundy/white-core housings on silver & white cars!)
      for (let y = tailMinY; y < tailMaxY; y += 1) {
        const rowOff = y * PW;
        for (let x = xMin; x < xMax; x += 1) {
          const idx = (rowOff + x) * 4;
          const r = srcData[idx], g = srcData[idx + 1], b = srcData[idx + 2];
          if (r < 105) continue;
          // Subtract yellow/orange component (g - b) so warm orange asphalt = 0 while true red/burgundy taillights peak!
          const pureRed = (r - g) - Math.max(0, g - b) * 1.15;
          if (pureRed <= 24) continue;
          const t = Math.min(1, (pureRed - 24) / 44);
          td[idx] = 255;
          td[idx + 1] = 62;
          td[idx + 2] = 50;
          td[idx + 3] = Math.round(Math.pow(t, 0.85) * 255);
        }
      }

      lCtx.putImageData(psfLampData, 0, 0, 0, 0, PW, scanH);
      tCtx.putImageData(psfTailData, 0, 0, 0, 0, PW, scanH);
      psfCachedKey = cacheKey;
      psfCachedSrc = srcImg;
    }

    // 3. True 2D Optical Ring PSF Convolution:
    //    Linear identity Blur(Sum(shift_k(I))) === Sum(Blur(shift_k(I))) reduces 48 GPU blur passes to 2 passes (24x faster!)
    //    while producing identical pixel-locked circular diffraction rings with 0 drift.
    const oCtx = psfOutCanvas.getContext('2d');
    const rCtx = psfRingCanvas.getContext('2d');
    oCtx.globalCompositeOperation = 'source-over';
    oCtx.globalAlpha = 1;
    oCtx.filter = 'none';
    oCtx.clearRect(0, 0, PW, PH);
    oCtx.globalCompositeOperation = 'lighter';

    const isGalaxy = mode === 'galaxy';

    // Streetlamps: central bloom + single-blur 24-tap ring
    oCtx.filter = isGalaxy ? 'blur(2.4px)' : 'blur(3.2px)';
    oCtx.globalAlpha = isGalaxy ? 0.22 : 0.34;
    oCtx.drawImage(psfLampCanvas, 0, 0);

    rCtx.globalCompositeOperation = 'source-over';
    rCtx.filter = 'none';
    rCtx.clearRect(0, 0, PW, PH);
    rCtx.globalCompositeOperation = 'lighter';
    rCtx.globalAlpha = isGalaxy ? 0.085 : 0.22;
    const R_LAMP = isGalaxy ? 4.4 : 7.6;
    for (let k = 0; k < PSF_TAPS; k += 1) {
      rCtx.drawImage(psfLampCanvas, PSF_RING_COS[k] * R_LAMP, PSF_RING_SIN[k] * R_LAMP);
    }
    oCtx.filter = isGalaxy ? 'blur(1.1px)' : 'blur(0.85px)';
    oCtx.globalAlpha = 1;
    oCtx.drawImage(psfRingCanvas, 0, 0);

    // Crimson taillights: central bloom + single-blur 24-tap ring
    oCtx.filter = isGalaxy ? 'blur(2.4px)' : 'blur(3.2px)';
    oCtx.globalAlpha = isGalaxy ? 0.22 : 0.32;
    oCtx.drawImage(psfTailCanvas, 0, 0);

    rCtx.globalCompositeOperation = 'source-over';
    rCtx.clearRect(0, 0, PW, PH);
    rCtx.globalCompositeOperation = 'lighter';
    rCtx.globalAlpha = isGalaxy ? 0.085 : 0.22;
    const R_TAIL = isGalaxy ? 4.2 : 7.2;
    for (let k = 0; k < PSF_TAPS; k += 1) {
      rCtx.drawImage(psfTailCanvas, PSF_RING_COS[k] * R_TAIL, PSF_RING_SIN[k] * R_TAIL);
    }
    oCtx.filter = isGalaxy ? 'blur(1.1px)' : 'blur(0.8px)';
    oCtx.globalAlpha = 1;
    oCtx.drawImage(psfRingCanvas, 0, 0);

    rCtx.globalAlpha = 1;
    rCtx.globalCompositeOperation = 'source-over';
    oCtx.filter = 'none';
    oCtx.globalAlpha = 1;
    oCtx.globalCompositeOperation = 'source-over';
    return psfOutCanvas;
  }

  function filterOpticalSprite(img, profile, blurPx) {
    const cw = img.width + CAR_PAD * 2;
    const ch = img.height + CAR_PAD * 2;
    const canvas = createOffscreen(cw, ch);
    const cCtx = canvas.getContext('2d');

    const parts = [];
    if (profile.contrast !== 1) parts.push(`contrast(${profile.contrast.toFixed(2)})`);
    if (profile.saturate !== 1) parts.push(`saturate(${profile.saturate.toFixed(2)})`);
    if (profile.sepia > 0) parts.push(`sepia(${profile.sepia.toFixed(2)})`);
    if (blurPx > 0.05) parts.push(`blur(${blurPx.toFixed(2)}px)`);
    cCtx.filter = parts.length ? parts.join(' ') : 'none';

    if (profile.astigmatism > 0.05) {
      const taps = 11;
      const angle = 1.24;
      const span = 14.0 * profile.astigmatism;
      const dx = Math.cos(angle) * span;
      const dy = Math.sin(angle) * span;
      for (let i = 0; i < taps; i += 1) {
        const t = -1 + (2 * i) / (taps - 1);
        cCtx.globalAlpha = 1 / (i + 1);
        cCtx.drawImage(img, CAR_PAD + t * dx, CAR_PAD + t * dy);
      }
      cCtx.globalAlpha = 0.16 * profile.astigmatism;
      cCtx.drawImage(
        img,
        CAR_PAD + Math.cos(angle + 0.55) * 8.0 * profile.astigmatism,
        CAR_PAD + Math.sin(angle + 0.55) * 8.0 * profile.astigmatism
      );
      cCtx.globalAlpha = 1;
    } else {
      cCtx.drawImage(img, CAR_PAD, CAR_PAD);
    }
    cCtx.filter = 'none';

    if (profile.haze > 0.01) {
      cCtx.save();
      cCtx.globalCompositeOperation = 'source-atop';
      cCtx.fillStyle = `rgba(210, 178, 120, ${(profile.haze * 0.62).toFixed(3)})`;
      cCtx.fillRect(0, 0, cw, ch);
      cCtx.restore();
    }

    return canvas;
  }

  function rebuildCarSpriteCache(targetMap, profile) {
    for (let i = 0; i < NIGHT_TRAFFIC_CARS.length; i += 1) {
      const spec = NIGHT_TRAFFIC_CARS[i];
      const img = carSpriteCache.get(spec.id);
      if (img) {
        targetMap[spec.id] = filterOpticalSprite(img, profile, profile.blur.dist);
      }
    }
  }

  function rebuildDeskSpriteCache(targetMap, profile) {
    const flatImg = deskSpriteCache.get(DESK_PHONE_SPRITES.flat.id);
    if (flatImg) {
      targetMap.flat = filterOpticalSprite(flatImg, profile, profile.blur.mid * 0.45 + profile.blur.near * 0.55);
    }
    const handImg = deskSpriteCache.get(DESK_PHONE_SPRITES.hand.id);
    if (handImg) {
      targetMap.hand = filterOpticalSprite(handImg, profile, profile.blur.near);
    }
  }

  function computeTrafficPose(spec, simTime) {
    let depth = 1.0;
    let alpha = 1.0;
    let lateralShift = 0;

    if (spec.mode === 'oncoming') {
      const phase = ((simTime * 0.18) + 0.52) % 1.0;
      depth = 0.24 + phase * 1.46; // Approaching camera smoothly along concrete divider
      alpha = Math.min(1, Math.max(0, (phase - 0.02) / 0.14)) * Math.min(1, Math.max(0, (0.98 - phase) / 0.10));
    } else if (spec.mode === 'cruise') {
      depth = 0.96 - Math.sin(simTime * 0.52) * 0.16;
      lateralShift = Math.sin(simTime * 0.35) * 0.003;
    } else if (spec.mode === 'ahead-mid') {
      const phase = ((simTime * 0.095) + 0.37) % 1.0;
      depth = 1.34 - phase * 0.92; // Receding steadily down center-right lane
      alpha = Math.min(1, Math.max(0, phase / 0.12)) * Math.min(1, Math.max(0, (1.0 - phase) / 0.14));
    } else if (spec.mode === 'ahead-right') {
      const phase = ((simTime * 0.075) + 0.36) % 1.0;
      depth = 1.28 - phase * 0.84; // Receding smoothly down outer right lane
      alpha = Math.min(1, Math.max(0, phase / 0.12)) * Math.min(1, Math.max(0, (1.0 - phase) / 0.14));
    }

    const cx = VP_X + (spec.refCx - VP_X) * depth + lateralShift;
    const bottomY = VP_Y + (spec.refBy - VP_Y) * depth;
    const normW = spec.refW * depth;
    const normH = spec.refH * depth;
    return { depth, cx, bottomY, normW, normH, alpha };
  }

  function clipWindshield(ctx, drawX, drawY, drawW, drawH) {
    const px = (nx) => drawX + nx * drawW;
    const py = (ny) => drawY + ny * drawH;
    ctx.beginPath();
    ctx.moveTo(px(0.175), py(0.015));
    ctx.lineTo(px(0.995), py(0.015));
    ctx.lineTo(px(0.995), py(0.165));
    ctx.lineTo(px(0.790), py(0.165));
    ctx.lineTo(px(0.768), py(0.215));
    ctx.lineTo(px(0.775), py(0.275));
    ctx.lineTo(px(0.815), py(0.300));
    ctx.lineTo(px(0.995), py(0.305));
    ctx.lineTo(px(0.995), py(0.558));
    ctx.lineTo(px(0.620), py(0.542));
    ctx.lineTo(px(0.505), py(0.534));
    ctx.lineTo(px(0.380), py(0.542));
    ctx.lineTo(px(0.285), py(0.562));
    ctx.lineTo(px(0.245), py(0.510));
    ctx.lineTo(px(0.205), py(0.290));
    ctx.closePath();
    ctx.clip();
  }

  function drawHighwayTraffic(ctx, carCache, profile, drawX, drawY, drawW, drawH, simTime) {
    const poses = [];
    for (let i = 0; i < NIGHT_TRAFFIC_CARS.length; i += 1) {
      const spec = NIGHT_TRAFFIC_CARS[i];
      const spriteCanvas = carCache[spec.id];
      const rawImg = carSpriteCache.get(spec.id);
      if (!spriteCanvas || !rawImg) continue;
      const pose = computeTrafficPose(spec, simTime);
      if (pose.alpha <= 0.02) continue;
      poses.push({ spec, spriteCanvas, rawImg, pose });
    }

    poses.sort((a, b) => a.pose.depth - b.pose.depth);

    const dynamicLights = [];

    ctx.save();
    clipWindshield(ctx, drawX, drawY, drawW, drawH);

    for (let i = 0; i < poses.length; i += 1) {
      const { spec, spriteCanvas, rawImg, pose } = poses[i];
      const carW = pose.normW * drawW;
      const carH = pose.normH * drawH;
      const carX = drawX + (pose.cx - pose.normW * 0.5) * drawW;
      const carY = drawY + (pose.bottomY - pose.normH) * drawH;

      // Subtle wet asphalt contact reflection beneath vehicle tires
      ctx.save();
      ctx.globalAlpha = pose.alpha * (1 - profile.haze * 0.65);
      const rg = ctx.createRadialGradient(
        carX + carW * 0.5, carY + carH * 0.96, carW * 0.08,
        carX + carW * 0.5, carY + carH * 0.98, carW * 0.68
      );
      if (spec.mode === 'oncoming') {
        rg.addColorStop(0, 'rgba(205, 232, 255, 0.24)');
      } else {
        rg.addColorStop(0, 'rgba(255, 42, 58, 0.20)');
      }
      rg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.ellipse(carX + carW * 0.5, carY + carH * 0.99, carW * 0.66, Math.max(4, carH * 0.22), 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Draw optical-filtered car sprite with transparent pad compensation
      const scaleX = carW / rawImg.width;
      const scaleY = carH / rawImg.height;
      ctx.save();
      ctx.globalAlpha = pose.alpha;
      ctx.drawImage(
        spriteCanvas,
        carX - CAR_PAD * scaleX,
        carY - CAR_PAD * scaleY,
        spriteCanvas.width * scaleX,
        spriteCanvas.height * scaleY
      );
      ctx.restore();

      // Emit moving headlights/taillights into optical halo pipeline
      for (let j = 0; j < spec.lights.length; j += 1) {
        const lt = spec.lights[j];
        dynamicLights.push({
          x: pose.cx - pose.normW * 0.5 + pose.normW * lt.ox,
          y: pose.bottomY - pose.normH + pose.normH * lt.oy,
          size: lt.size * Math.min(1.45, Math.max(0.45, pose.depth)),
          kind: lt.kind,
          rgb: lt.rgb,
          alpha: pose.alpha
        });
      }
    }

    ctx.restore();
    return dynamicLights;
  }

  function easeInOutCubic(t) {
    const u = Math.max(0, Math.min(1, t));
    return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
  }

  function drawDeskPhoneAnimation(ctx, deskCache, profile, drawX, drawY, drawW, drawH, simTime) {
    const rawFlat = deskSpriteCache.get(DESK_PHONE_SPRITES.flat.id);
    const rawHand = deskSpriteCache.get(DESK_PHONE_SPRITES.hand.id);
    const flatCanvas = deskCache.flat;
    const handCanvas = deskCache.hand;
    if (!rawFlat || !rawHand || !flatCanvas || !handCanvas) return;

    const CYCLE = 8.6;
    const t = ((simTime % CYCLE) + CYCLE) % CYCLE;

    let liftU = 0;
    let flatAlpha = 1;
    let handAlpha = 0;
    let swayX = 0;
    let swayY = 0;

    if (t < 0.90) {
      liftU = 0;
      flatAlpha = 1;
      handAlpha = 0;
    } else if (t < 2.15) {
      liftU = easeInOutCubic((t - 0.90) / 1.25);
      flatAlpha = Math.max(0, Math.min(1, 1 - (t - 0.90) / 0.42));
      handAlpha = Math.max(0, Math.min(1, (t - 0.90) / 0.34));
    } else if (t < 7.20) {
      liftU = 1;
      flatAlpha = 0;
      handAlpha = 1;
      swayY = Math.sin((t - 2.15) * 1.45) * 0.004 * drawH;
      swayX = Math.cos((t - 2.15) * 0.95) * 0.0025 * drawW;
    } else if (t < 8.25) {
      liftU = 1 - easeInOutCubic((t - 7.20) / 1.05);
      flatAlpha = Math.max(0, Math.min(1, (t - 7.82) / 0.38));
      handAlpha = Math.max(0, Math.min(1, (8.25 - t) / 0.34));
    } else {
      liftU = 0;
      flatAlpha = 1;
      handAlpha = 0;
    }

    const flatSpec = DESK_PHONE_SPRITES.flat;
    const flatW = flatSpec.w * drawW;
    const flatH = flatSpec.h * drawH;
    const flatX = drawX + flatSpec.x * drawW;
    const flatY = drawY + flatSpec.y * drawH - liftU * 0.022 * drawH;

    // Soft elliptical cast shadow on oak table beneath phone
    const shCx = drawX + (flatSpec.x + flatSpec.w * 0.5) * drawW;
    const shCy = drawY + (flatSpec.y + flatSpec.h * 0.62) * drawH;
    const shRx = flatW * (0.62 + 0.14 * liftU);
    const shRy = flatH * (0.48 + 0.10 * liftU);
    const shOpacity = 0.22 * (1 - 0.55 * liftU) * (1 - (profile.haze || 0) * 0.55);
    if (shOpacity > 0.01) {
      ctx.save();
      ctx.translate(shCx, shCy);
      ctx.scale(shRx, shRy);
      const sg = ctx.createRadialGradient(0, 0, 0.1, 0, 0, 1);
      sg.addColorStop(0, `rgba(28, 18, 10, ${shOpacity.toFixed(3)})`);
      sg.addColorStop(0.65, `rgba(28, 18, 10, ${(shOpacity * 0.42).toFixed(3)})`);
      sg.addColorStop(1, 'rgba(28, 18, 10, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(0, 0, 1, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (flatAlpha > 0.01) {
      const fScaleX = flatW / rawFlat.width;
      const fScaleY = flatH / rawFlat.height;
      ctx.save();
      ctx.globalAlpha = flatAlpha;
      ctx.drawImage(
        flatCanvas,
        flatX - CAR_PAD * fScaleX,
        flatY - CAR_PAD * fScaleY,
        flatCanvas.width * fScaleX,
        flatCanvas.height * fScaleY
      );
      ctx.restore();
    }

    if (handAlpha > 0.01) {
      const handSpec = DESK_PHONE_SPRITES.hand;
      const handW = handSpec.w * drawW;
      const handH = handSpec.h * drawH;
      const handX = drawX + handSpec.x * drawW;
      const handY = drawY + handSpec.y * drawH;
      const hScaleX = handW / rawHand.width;
      const hScaleY = handH / rawHand.height;

      const offsetX = (1 - liftU) * -0.025 * drawW + swayX;
      const offsetY = (1 - liftU) * 0.29 * drawH + swayY;
      const scale = 0.85 + 0.15 * liftU;
      const rot = (1 - liftU) * -0.085;
      const pivotX = handX + handW * 0.28;
      const pivotY = handY + handH * 0.92;

      ctx.save();
      ctx.globalAlpha = handAlpha;
      ctx.translate(pivotX + offsetX, pivotY + offsetY);
      ctx.rotate(rot);
      ctx.scale(scale, scale);
      ctx.translate(-pivotX, -pivotY);
      ctx.drawImage(
        handCanvas,
        handX - CAR_PAD * hScaleX,
        handY - CAR_PAD * hScaleY,
        handCanvas.width * hScaleX,
        handCanvas.height * hScaleY
      );
      ctx.restore();
    }
  }

  // -------------------------------------------------------------------------
  // 6. REAL-TIME PHOTIC PHENOMENA & HALO RENDERER (60fps additive lighting)
  // -------------------------------------------------------------------------
  function drawPhoticEffects(ctx, scene, profile, drawX, drawY, drawW, drawH, timeSec, extraLights, lightsOverride) {
    const type = profile.haloType;
    if (!type || type === 'none') return;
    const baseLights = lightsOverride || scene.lights || [];
    const allLights = extraLights && extraLights.length
      ? baseLights.concat(extraLights)
      : baseLights;
    if (!allLights.length) return;

    // Keep optical halos completely steady & fixed to light sources (zero artificial pulsing/wobble)
    const pulse = 1.0;

    ctx.save();
    ctx.globalCompositeOperation = 'screen';

    for (let i = 0; i < allLights.length; i += 1) {
      const L = allLights[i];
      const lAlpha = L.alpha !== undefined ? L.alpha : 1.0;
      if (lAlpha <= 0.02) continue;
      // Align point light strictly to the aspect-preserved full-page frame rect
      const cx = drawX + L.x * drawW;
      const cy = drawY + L.y * drawH;
      // Larger scotopic pupil at night widens photic phenomena; small daytime pupil narrows them
      const baseR = Math.max(24, drawW * 0.048 * L.size * (scene.isNight ? 1.18 : 0.92));
      const pAlpha = pulse * lAlpha;

      if (type === 'cataract-veil' || type === 'cataract-astigmatism') {
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, baseR * 2.45 * pulse);
        g.addColorStop(0, `rgba(255, 232, 182, ${(0.44 * pAlpha).toFixed(3)})`);
        g.addColorStop(0.32, `rgba(244, 198, 124, ${(0.24 * pAlpha).toFixed(3)})`);
        g.addColorStop(1, 'rgba(244, 198, 124, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(cx, cy, baseR * 2.45 * pulse, 0, Math.PI * 2);
        ctx.fill();
      }

      if (type === 'astigmatism-streaks' || type === 'astigmatism-residual' || type === 'cataract-astigmatism' || type === 'diffractive-astig') {
        // Primary oblique-vertical corneal astigmatic streak (matches 1.24 rad smear meridian)
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(1.24);
        ctx.scale(2.9, 0.16);
        const sg = ctx.createRadialGradient(0, 0, 0, 0, 0, baseR * 1.45);
        sg.addColorStop(0.00, `rgba(255, 255, 255, ${(0.42 * pAlpha).toFixed(3)})`);
        sg.addColorStop(0.32, `rgba(${L.rgb}, ${(0.34 * pAlpha).toFixed(3)})`);
        sg.addColorStop(0.72, `rgba(${L.rgb}, ${(0.12 * pAlpha).toFixed(3)})`);
        sg.addColorStop(1.00, `rgba(${L.rgb}, 0)`);
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(0, 0, baseR * 1.45, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Subtle perpendicular cross-wisp + core bloom
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(1.24 + Math.PI * 0.5);
        ctx.scale(1.15, 0.14);
        const xg = ctx.createRadialGradient(0, 0, 0, 0, 0, baseR * 1.15);
        xg.addColorStop(0.00, `rgba(${L.rgb}, ${(0.22 * pAlpha).toFixed(3)})`);
        xg.addColorStop(1.00, `rgba(${L.rgb}, 0)`);
        ctx.fillStyle = xg;
        ctx.beginPath();
        ctx.arc(0, 0, baseR * 1.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      if ((type === 'diffractive-rings' || type === 'diffractive-astig') && L.kind !== 'glint' && scene.id !== 'night-driving') {
        // Authentic Rayner-style Trifocal diffractive halos: compact delicate circular halo discs centered strictly on each light
        const isTail = L.kind === 'taillight';
        const haloR = Math.max(12, w * (isTail ? 0.032 : 0.026) * L.size) * pulse;
        const ringRgb = isTail ? '255,66,54' : '244,238,220';
        const coreRgb = isTail ? '255,214,192' : '255,252,242';

        // Pass 1: Translucent circular halo orb + crisp delicate outer diffraction ring
        const hg = ctx.createRadialGradient(cx, cy, 0, cx, cy, haloR);
        hg.addColorStop(0.00, `rgba(${coreRgb}, ${(isTail ? 0.48 : 0.44) * pAlpha})`);
        hg.addColorStop(0.18, `rgba(${ringRgb}, ${(isTail ? 0.36 : 0.22) * pAlpha})`);
        hg.addColorStop(0.42, `rgba(${ringRgb}, ${(isTail ? 0.18 : 0.11) * pAlpha})`);
        hg.addColorStop(0.62, `rgba(${ringRgb}, ${(isTail ? 0.12 : 0.08) * pAlpha})`);
        hg.addColorStop(0.76, `rgba(${ringRgb}, ${(isTail ? 0.30 : 0.24) * pAlpha})`);
        hg.addColorStop(0.86, `rgba(${ringRgb}, ${(isTail ? 0.36 : 0.28) * pAlpha})`);
        hg.addColorStop(0.94, `rgba(${ringRgb}, ${(isTail ? 0.10 : 0.07) * pAlpha})`);
        hg.addColorStop(1.00, `rgba(${ringRgb}, 0)`);
        ctx.fillStyle = hg;
        ctx.beginPath();
        ctx.arc(cx, cy, haloR, 0, Math.PI * 2);
        ctx.fill();

        // Pass 2: Subtle ambient diffractive glow skirt
        const cg = ctx.createRadialGradient(cx, cy, haloR * 0.28, cx, cy, haloR * 1.22);
        cg.addColorStop(0.00, `rgba(${ringRgb}, ${(isTail ? 0.13 : 0.08) * pAlpha})`);
        cg.addColorStop(0.55, `rgba(${ringRgb}, ${(isTail ? 0.08 : 0.05) * pAlpha})`);
        cg.addColorStop(1.00, `rgba(${ringRgb}, 0)`);
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.arc(cx, cy, haloR * 1.22, 0, Math.PI * 2);
        ctx.fill();
      } else if (type === 'edof-low' && L.kind !== 'glint') {
        // Non-diffractive RayOne EMV: monofocal-grade night comfort with ultra-clean minimal sheen
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, baseR * 0.44);
        g.addColorStop(0, `rgba(${L.rgb}, ${(0.16 * pAlpha).toFixed(3)})`);
        g.addColorStop(0.55, `rgba(${L.rgb}, ${(0.05 * pAlpha).toFixed(3)})`);
        g.addColorStop(1, `rgba(${L.rgb}, 0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(cx, cy, baseR * 0.44, 0, Math.PI * 2);
        ctx.fill();
      } else if (type === 'spiral-minimal' && L.kind !== 'glint' && scene.id !== 'night-driving') {
        // Ultra-clean pinpoint micro-sheen (zero diffractive rings, preserved night contrast)
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, baseR * 0.42);
        g.addColorStop(0, `rgba(${L.rgb}, ${(0.18 * pAlpha).toFixed(3)})`);
        g.addColorStop(1, `rgba(${L.rgb}, 0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(cx, cy, baseR * 0.42, 0, Math.PI * 2);
        ctx.fill();
      } else if (type === 'monofocal-clean' && L.kind !== 'glint') {
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, baseR * 0.34);
        g.addColorStop(0, `rgba(${L.rgb}, ${(0.14 * pAlpha).toFixed(3)})`);
        g.addColorStop(1, `rgba(${L.rgb}, 0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(cx, cy, baseR * 0.34, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  }

  // -------------------------------------------------------------------------
  // 7. FRAME COMPOSITOR & ANIMATION LOOP
  // -------------------------------------------------------------------------
  let videoComposeEma = 20;
  let lastVideoTime = -1;
  let lastLightScan = 0;
  let videoLights = [];
  let lightScanCanvas = null;
  let blendMaskMid = null;
  let blendMaskNear = null;

  // Depth masks that follow the hand lifting/lowering the phone (rest pose <-> held pose)
  function getVideoMasks(scene, masks, vt) {
    if (typeof scene.heldWeight !== 'function') return masks;
    const held = maskCache.get(scene.id + ':held');
    if (!held) return masks;
    const hw = scene.heldWeight(vt);
    if (hw <= 0.01) return masks;
    if (hw >= 0.99) return held;
    if (!blendMaskMid) {
      blendMaskMid = createOffscreen(CACHE_W, CACHE_H);
      blendMaskNear = createOffscreen(CACHE_W, CACHE_H);
    }
    [[blendMaskMid, masks.mid, held.mid], [blendMaskNear, masks.near, held.near]].forEach(([dst, a, b]) => {
      const c = dst.getContext('2d');
      c.clearRect(0, 0, CACHE_W, CACHE_H);
      c.globalAlpha = 1 - hw;
      c.drawImage(a, 0, 0);
      c.globalAlpha = hw;
      c.drawImage(b, 0, 0);
      c.globalAlpha = 1;
    });
    return { mid: blendMaskMid, near: blendMaskNear };
  }

  // Finds real bright light sources in the live video frame so halos track the video (not the old still plate)
  function detectVideoLights(frame) {
    const GW = 160;
    const GH = 90;
    if (!lightScanCanvas || lightScanCanvas.width !== GW || lightScanCanvas.height !== GH) {
      lightScanCanvas = document.createElement('canvas');
      lightScanCanvas.width = GW;
      lightScanCanvas.height = GH;
    }
    const sctx = lightScanCanvas.getContext('2d', { willReadFrequently: true });
    sctx.drawImage(frame, 0, 0, GW, GH);
    const lampMaxY = Math.floor(GH * 0.26);
    const tailScanMinY = Math.floor(GH * 0.355);
    const tailMaxY = Math.floor(GH * 0.435);
    let data;
    try { data = sctx.getImageData(0, 0, GW, Math.min(GH, tailMaxY + 3)).data; } catch (e) { return []; }
    const lampCands = [];
    const tailCands = [];

    // Zone 1: Overhead highway streetlamp bulbs & green signals — strict blazing-bulb core + sub-pixel centroid lock!
    for (let y = 3; y < lampMaxY; y += 1) {
      for (let x = Math.floor(GW * 0.28); x < Math.floor(GW * 0.77); x += 1) {
        const i = (y * GW + x) * 4;
        const r = data[i], g = data[i + 1], b = data[i + 2];
        const luma = 0.299 * r + 0.587 * g + 0.114 * b;
        const isWarmBulb = luma >= 218 && r >= 230 && g >= 195;
        const isGreenSignal = g >= 205 && (g - r) >= 50 && b >= 120;
        if (!isWarmBulb && !isGreenSignal) continue;
        // Strict local 3x3 maximum
        let isMax = true;
        for (let dy = -1; dy <= 1 && isMax; dy += 1) {
          for (let dx = -1; dx <= 1; dx += 1) {
            if (!dx && !dy) continue;
            const j = ((y + dy) * GW + (x + dx)) * 4;
            const l2 = 0.299 * data[j] + 0.587 * data[j + 1] + 0.114 * data[j + 2];
            if (l2 > luma) { isMax = false; break; }
          }
        }
        if (!isMax) continue;
        // Ring contrast check (radius 3): only point-light bulbs against dark sky pass (rejects poles & road signs)
        let ringSum = 0;
        const offsets = [[-3, 0], [3, 0], [0, -3], [0, 3], [-2, -2], [2, -2], [-2, 2], [2, 2]];
        for (let o = 0; o < offsets.length; o += 1) {
          const j = ((y + offsets[o][1]) * GW + (x + offsets[o][0])) * 4;
          ringSum += 0.299 * data[j] + 0.587 * data[j + 1] + 0.114 * data[j + 2];
        }
        const ringAvg = ringSum / offsets.length;
        if ((luma - ringAvg) < 55 && !isGreenSignal) continue;
        // Sub-pixel intensity-weighted centroid inside 5x5 core -> zero grid snapping or drift!
        let sw = 0, sx = 0, sy = 0;
        for (let dy = -2; dy <= 2; dy += 1) {
          for (let dx = -2; dx <= 2; dx += 1) {
            const j = ((y + dy) * GW + (x + dx)) * 4;
            const l2 = 0.299 * data[j] + 0.587 * data[j + 1] + 0.114 * data[j + 2];
            const wt = Math.max(0, l2 - 175);
            if (wt > 0) {
              const w2 = wt * wt;
              sw += w2;
              sx += (x + dx + 0.5) * w2;
              sy += (y + dy + 0.5) * w2;
            }
          }
        }
        const cx = sw > 0 ? (sx / sw) : (x + 0.5);
        const cy = sw > 0 ? (sy / sw) : (y + 0.5);
        const score = isGreenSignal ? Math.max(luma, g * 1.05) : (luma + (luma - ringAvg) * 0.45);
        lampCands.push({ x: cx, y: cy, gx: x, gy: y, luma: score, r, g, b, isRedTail: false, isGreenSignal });
      }
    }

    // Zone 2: True blazing CRIMSON-RED sedan taillights (y = 0.355..0.435) — rejects warm orange asphalt completely!
    const redScoreAt = (xx, yy) => {
      let sumRed = 0;
      let peakR = 0;
      for (let dy = -1; dy <= 1; dy += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          const j = ((yy + dy) * GW + (xx + dx)) * 4;
          const rr = data[j], gg = data[j + 1];
          if (rr > peakR) peakR = rr;
          sumRed += Math.max(0, rr - gg * 1.35);
        }
      }
      const avgRed = sumRed / 9;
      return peakR >= 195 && avgRed >= 48 ? (avgRed * 1.8 + peakR * 0.40) : 0;
    };
    for (let y = tailScanMinY; y < tailMaxY; y += 1) {
      for (let x = Math.floor(GW * 0.28); x < Math.floor(GW * 0.77); x += 1) {
        const s = redScoreAt(x, y);
        if (s <= 0) continue;
        let isMax = true;
        for (let dy = -1; dy <= 1 && isMax; dy += 1) {
          for (let dx = -1; dx <= 1; dx += 1) {
            if (!dx && !dy) continue;
            if (redScoreAt(x + dx, y + dy) > s) { isMax = false; break; }
          }
        }
        if (!isMax) continue;
        // Sub-pixel crimson-red centroid inside 5x5 around the LED bar -> dead-centered on taillight!
        let sw = 0, sx = 0, sy = 0;
        for (let dy = -2; dy <= 2; dy += 1) {
          for (let dx = -2; dx <= 2; dx += 1) {
            const j = ((y + dy) * GW + (x + dx)) * 4;
            const rr = data[j], gg = data[j + 1];
            const rd = Math.max(0, rr - gg * 1.35);
            if (rd > 28) {
              const w2 = rd * rd;
              sw += w2;
              sx += (x + dx + 0.5) * w2;
              sy += (y + dy + 0.5) * w2;
            }
          }
        }
        const cx = sw > 0 ? (sx / sw) : (x + 0.5);
        const cy = sw > 0 ? (sy / sw) : (y + 0.5);
        const i = (y * GW + x) * 4;
        tailCands.push({ x: cx, y: cy, gx: x, gy: y, luma: s, r: data[i], g: data[i + 1], b: data[i + 2], isRedTail: true });
      }
    }

    tailCands.sort((a, b) => b.luma - a.luma);
    lampCands.sort((a, b) => b.luma - a.luma);
    const out = [];
    const pushCluster = (list, cap, minDist) => {
      let added = 0;
      for (let k = 0; k < list.length && added < cap; k += 1) {
        const c = list[k];
        if (out.some((o) => Math.hypot(o.gx - c.x, o.gy - c.y) < minDist)) continue;
        const m = Math.max(c.r, c.g, c.b, 1);
        const rgb = c.isRedTail
          ? '255,54,60'
          : (c.isGreenSignal
            ? '120,255,205'
            : `${Math.round(c.r / m * 255)},${Math.round(c.g / m * 255)},${Math.round(c.b / m * 255)}`);
        // Perspective depth scaling: upper closer streetlamps & lower closer sedan taillights scale naturally
        const ny = c.y / GH;
        const lampScale = Math.max(0.38, Math.min(0.95, 1.06 - ny * 2.65));
        const tailScale = Math.max(0.60, Math.min(0.96, 0.56 + (ny - 0.355) * 5.0));
        out.push({
          gx: c.x,
          gy: c.y,
          x: c.x / GW,
          y: ny,
          size: c.isRedTail ? tailScale : lampScale,
          kind: c.isRedTail ? 'taillight' : 'lamp',
          rgb
        });
        added += 1;
      }
    };
    // Track all 6 red sedan taillights + clean receding overhead streetlamp bulbs (0ms lag, sub-pixel locked!)
    pushCluster(tailCands, 6, 4.8);
    pushCluster(lampCands, 14, 4.0);
    return out;
  }
  function syncOffscreenCaches(now) {
    ensureCanvases();
    const scene = SCENES[state.sceneId] || SCENES['night-driving'];
    const masks = ensureSceneMasks(scene.id);
    if (!masks) return null;

    const vid = scene.videoSrc ? loadSceneVideo(scene, 'auto') : null;
    const useVideo = Boolean(vid && vid.readyState >= 2 && vid.videoWidth > 0);
    // Never flash the old still plate while the live video is still buffering
    if (vid && !useVideo && !vid.__failed) {
      let pct = 0;
      try {
        if (vid.duration > 0 && vid.buffered.length) pct = Math.min(99, Math.round((vid.buffered.end(vid.buffered.length - 1) / vid.duration) * 100));
      } catch (e) { pct = 0; }
      return { loading: true, pct, didCompose: true };
    }
    if (useVideo && scene.videoLoop) {
      const loopA = scene.videoLoop[0];
      const loopB = scene.videoLoop[1];
      if (vid.currentTime < loopA - 0.05 || vid.currentTime >= loopB) vid.currentTime = loopA;
    }
    const sigA = `${scene.id}|${state.conditionId}|${state.lensAId}|${useVideo ? 'v' : 'i'}`;
    const sigB = `${scene.id}|${state.conditionId}|${state.lensBId}|${useVideo ? 'v' : 'i'}`;
    const { profA, profB } = getCachedProfiles();

    if (useVideo) {
      const sigChanged = keySigA !== sigA || (state.compare && keySigB !== sigB);
      const interval = Math.max(16, Math.min(50, videoComposeEma * 1.15));
      const vt = vid.currentTime;
      const newVideoFrame = vt !== lastVideoTime;
      const dueForFrame = !lastVideoComposeNow || (state.motionEnabled && newVideoFrame && (now - lastVideoComposeNow) >= interval);
      let didCompose = false;
      if (sigChanged || dueForFrame) {
        const t0 = performance.now();
        const rawFrame = stampVideoSourceFrame(scene, vid);
        lastVideoTime = vt;
        // Skip vector light scanning unless at least one active side renders vector photic halos
        if (scene.id === 'night-driving') {
          const needVec = profileUsesVectorLights(scene, profA) || (state.compare && profileUsesVectorLights(scene, profB));
          if (needVec) {
            videoLights = detectVideoLights(rawFrame);
            lastLightScan = t0;
          } else {
            videoLights = [];
          }
        }
        const vMasks = getVideoMasks(scene, masks, vt);
        const psfKey = `v:${scene.id}:${vt.toFixed(4)}`;
        // Render full-width offscreen buffers once per video frame so dragging the comparison slider is 100% instant 60fps
        rebuildSideCache(videoSideA, scene, rawFrame, vMasks, profA, videoTmpCanvas, null, psfKey);
        keySigA = sigA;
        if (state.compare && profB) {
          rebuildSideCache(videoSideB, scene, rawFrame, vMasks, profB, videoTmpCanvas, null, psfKey);
          keySigB = sigB;
        }
        lastVideoComposeNow = now || performance.now();
        const cost = performance.now() - t0;
        videoComposeEma = videoComposeEma * 0.8 + cost * 0.2;
        didCompose = true;
      }
      return { srcA: videoSideA, srcB: videoSideB, isVideo: true, didCompose, lights: scene.id === 'night-driving' ? videoLights : [] };
    }

    const img = imageCache.get(scene.id);
    if (!img) {
      loadSceneImage(scene.id);
      return { loading: true, pct: 0, didCompose: true };
    }

    let didCompose = false;
    const stillPsfKey = `i:${scene.id}`;
    if (keySigA !== sigA) {
      rebuildSideCache(sideCanvasA, scene, img, masks, profA, tmpPlaneCanvas, null, stillPsfKey);
      if (scene.id === 'night-driving') rebuildCarSpriteCache(carCacheA, profA);
      if (scene.id === 'reading-desk') rebuildDeskSpriteCache(deskCacheA, profA);
      keySigA = sigA;
      didCompose = true;
    }

    if (state.compare && profB) {
      if (keySigB !== sigB) {
        rebuildSideCache(sideCanvasB, scene, img, masks, profB, tmpPlaneCanvas, null, stillPsfKey);
        if (scene.id === 'night-driving') rebuildCarSpriteCache(carCacheB, profB);
        if (scene.id === 'reading-desk') rebuildDeskSpriteCache(deskCacheB, profB);
        keySigB = sigB;
        didCompose = true;
      }
    }

    return { srcA: sideCanvasA, srcB: sideCanvasB, isVideo: false, didCompose };
  }

  function updateStageMetrics() {
    if (!els.stage) return;
    const rect = els.stage.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      stageCssW = rect.width;
      stageCssH = rect.height;
      needsDisplayRepaint = true;
    }
  }

  function resizeStageCanvas() {
    const canvas = els.canvas;
    const stage = els.stage;
    if (!canvas || !stage) return false;
    if (!stageCssW || !stageCssH) updateStageMetrics();
    if (!stageCssW || !stageCssH) return false;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    // Cap display canvas to native 1280x720 HD video dimensions — zero wasted HiDPI upscaling fill
    const targetW = Math.min(VIDEO_W, Math.max(320, Math.round(stageCssW * dpr)));
    const targetH = Math.min(VIDEO_H, Math.max(180, Math.round(stageCssH * dpr)));
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
      needsDisplayRepaint = true;
      return true;
    }
    return false;
  }

  function drawFrame(now) {
    if (!state.open) {
      state.rafId = 0;
      return;
    }

    if (!state.lastFrameNow) state.lastFrameNow = now;
    const dt = Math.min(0.05, Math.max(0, (now - state.lastFrameNow) * 0.001));
    state.lastFrameNow = now;
    if (state.motionEnabled) {
      state.simTime += dt;
    }

    resizeStageCanvas();
    const frameSrc = syncOffscreenCaches(now);
    const canvas = els.canvas;
    if (canvas && frameSrc && frameSrc.loading) {
      const lctx = canvas.getContext('2d');
      lctx.clearRect(0, 0, canvas.width, canvas.height);
      lctx.fillStyle = '#05070b';
      lctx.fillRect(0, 0, canvas.width, canvas.height);
      lctx.fillStyle = 'rgba(186, 214, 240, 0.78)';
      lctx.font = `500 ${Math.max(12, Math.round(canvas.height * 0.032))}px "Instrument Sans", "Inter", system-ui, sans-serif`;
      lctx.textAlign = 'center';
      lctx.textBaseline = 'middle';
      lctx.fillText(frameSrc.pct > 0 ? `Loading live video… ${frameSrc.pct}%` : 'Loading live video…', canvas.width / 2, canvas.height / 2);
      needsDisplayRepaint = true;
    } else if (canvas && frameSrc) {
      // Skip redundant GPU repaints when displaying a steady video frame (or paused still) with no UI/slider changes
      const animatedStill = !frameSrc.isVideo && state.motionEnabled;
      if (frameSrc.didCompose || needsDisplayRepaint || animatedStill) {
        needsDisplayRepaint = false;
        const ctx = canvas.getContext('2d');
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'medium';
        const w = canvas.width;
        const h = canvas.height;
        const scene = SCENES[state.sceneId] || SCENES['night-driving'];
        const timeSec = state.simTime;

        const sway = (state.motionEnabled && !frameSrc.isVideo) ? scene.swayAmp : 0;
        const zoom = (state.motionEnabled && !frameSrc.isVideo) ? (scene.zoomBase + Math.sin(timeSec * 0.7) * 0.006) : 1.0;
        const motionX = Math.sin(timeSec * 0.9) * w * sway;
        const motionY = Math.cos(timeSec * 1.15) * h * (sway * 0.7);

        const drawW = w * zoom;
        const drawH = h * zoom;
        const drawX = (w - drawW) * 0.5 + motionX;
        const drawY = (h - drawH) * 0.5 + motionY;

        ctx.clearRect(0, 0, w, h);

        const splitX = state.compare ? Math.round(w * state.split) : w;
        const { profA, profB } = getCachedProfiles();

        // Left / Full Frame
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, splitX, h);
        ctx.clip();
        ctx.drawImage(frameSrc.srcA, drawX, drawY, drawW, drawH);
        const dynLightsA = (scene.id === 'night-driving' && !frameSrc.isVideo)
          ? drawHighwayTraffic(ctx, carCacheA, profA, drawX, drawY, drawW, drawH, timeSec)
          : null;
        if (scene.id === 'reading-desk' && !frameSrc.isVideo) {
          drawDeskPhoneAnimation(ctx, deskCacheA, profA, drawX, drawY, drawW, drawH, timeSec);
        }
        drawPhoticEffects(ctx, scene, profA, drawX, drawY, drawW, drawH, timeSec, dynLightsA, frameSrc.isVideo ? (frameSrc.lights || []) : null);
        ctx.restore();

        // Right Comparison Frame
        if (state.compare && profB && splitX < w) {
          ctx.save();
          ctx.beginPath();
          ctx.rect(splitX, 0, w - splitX, h);
          ctx.clip();
          ctx.drawImage(frameSrc.srcB, drawX, drawY, drawW, drawH);
          const dynLightsB = (scene.id === 'night-driving' && !frameSrc.isVideo)
            ? drawHighwayTraffic(ctx, carCacheB, profB, drawX, drawY, drawW, drawH, timeSec)
            : null;
          if (scene.id === 'reading-desk' && !frameSrc.isVideo) {
            drawDeskPhoneAnimation(ctx, deskCacheB, profB, drawX, drawY, drawW, drawH, timeSec);
          }
          drawPhoticEffects(ctx, scene, profB, drawX, drawY, drawW, drawH, timeSec, dynLightsB, frameSrc.isVideo ? (frameSrc.lights || []) : null);
          ctx.restore();
        }
      }
    }

    state.rafId = requestAnimationFrame(drawFrame);
  }

  function startLoop() {
    state.lastFrameNow = performance.now();
    if (!state.rafId) {
      state.rafId = requestAnimationFrame(drawFrame);
    }
  }

  function stopLoop() {
    if (state.rafId) {
      cancelAnimationFrame(state.rafId);
      state.rafId = 0;
    }
  }

  // -------------------------------------------------------------------------
  // 8. UI SYNC, CLINICAL INFO POPOVER & INTERACTIVE SPLIT HANDLERS
  // -------------------------------------------------------------------------
  function syncLensOptionLabels() {
    const cond = CONDITIONS[state.conditionId] || CONDITIONS.cataracts;
    const isAstig = cond.hasAstigmatism === true;
    [els.lensASelect, els.lensBSelect].forEach((sel) => {
      if (!sel) return;
      Array.from(sel.options).forEach((opt) => {
        const meta = LENSES[opt.value];
        if (!meta) return;
        opt.textContent = opt.value === 'none'
          ? 'Select Lens'
          : (isAstig ? meta.toricLabel : meta.label);
      });
    });
  }

  function updateBadgeUI() {
    syncLensOptionLabels();
    const profA = computeOpticalProfile(state.conditionId, state.lensAId);
    const profB = computeOpticalProfile(state.conditionId, state.lensBId);

    const compactBadges = state.compare && window.innerWidth <= 639;
    if (els.badgeLeftLabel) {
      els.badgeLeftLabel.textContent = compactBadges ? profA.shortName : profA.label;
    }
    if (els.badgeRight) {
      els.badgeRight.classList.toggle('is-hidden', !state.compare);
      if (els.badgeRightLabel) {
        els.badgeRightLabel.textContent = compactBadges ? profB.shortName : profB.label;
      }
    }
    if (els.lensBSelect) {
      els.lensBSelect.disabled = !state.compare;
      if (els.lensBWrap) {
        els.lensBWrap.classList.toggle('is-disabled', !state.compare);
      }
    }
    if (els.compareToggle) {
      els.compareToggle.setAttribute('aria-checked', state.compare ? 'true' : 'false');
      els.compareToggle.classList.toggle('is-on', state.compare);
    }
    if (els.divider) {
      els.divider.classList.toggle('is-hidden', !state.compare);
      els.divider.style.left = `${(state.split * 100).toFixed(2)}%`;
      els.divider.setAttribute('aria-valuenow', String(Math.round(state.split * 100)));
    }
    if (els.resetSplitBtn) {
      els.resetSplitBtn.style.display = state.compare ? '' : 'none';
    }
    if (els.telemetry) {
      if (state.compare) {
        els.telemetry.innerHTML =
          `<span class="mq-sim-tel-chip"><b>L: ${profA.shortName}</b> (${profA.scores.dist} / ${profA.scores.near})</span>` +
          `<span class="mq-sim-tel-chip"><b>R: ${profB.shortName}</b> (${profB.scores.dist} / ${profB.scores.near})</span>`;
      } else {
        els.telemetry.innerHTML =
          `<span class="mq-sim-tel-chip"><b>Dist:</b> ${profA.scores.dist}</span>` +
          `<span class="mq-sim-tel-chip"><b>Mid:</b> ${profA.scores.mid}</span>` +
          `<span class="mq-sim-tel-chip"><b>Near:</b> ${profA.scores.near}</span>` +
          `<span class="mq-sim-tel-chip"><b>Night:</b> ${profA.scores.night}</span>`;
      }
    }
    if (els.motionBtn) {
      els.motionBtn.setAttribute('aria-pressed', state.motionEnabled ? 'true' : 'false');
      if (els.motionLabel) {
        els.motionLabel.textContent = state.motionEnabled ? 'Live Motion' : 'Paused';
      }
    }
    if (state.infoSide) {
      renderInfoPopover(state.infoSide);
    }
  }

  function renderInfoPopover(side) {
    if (!els.popover) return;
    if (!side) {
      els.popover.classList.remove('is-open');
      state.infoSide = null;
      return;
    }
    state.infoSide = side;
    const lensId = side === 'right' ? state.lensBId : state.lensAId;
    const prof = computeOpticalProfile(state.conditionId, lensId);
    const lens = prof.lensMeta;

    els.popoverTitle.textContent = prof.label;
    els.popoverCat.textContent = lens.id === 'none'
      ? `Baseline: ${prof.condLabel}`
      : `${lens.category}`;
    els.popoverBody.textContent = prof.note;
    els.popoverHalo.textContent = lens.haloLabel;
    els.popoverDist.textContent = prof.scores.dist;
    els.popoverMid.textContent = prof.scores.mid;
    els.popoverNear.textContent = prof.scores.near;

    if (prof.toricCorrectedNote) {
      els.popoverWarn.textContent = 'Simulated with toric astigmatism correction when Eye Condition includes Astigmatism.';
      els.popoverWarn.style.background = 'rgba(56, 189, 248, 0.14)';
      els.popoverWarn.style.borderColor = 'rgba(114, 197, 248, 0.36)';
      els.popoverWarn.style.color = '#bae6fd';
      els.popoverWarn.hidden = false;
    } else {
      els.popoverWarn.hidden = true;
    }

    els.popover.classList.toggle('is-right', side === 'right');
    els.popover.classList.add('is-open');
  }

  function setSplitFromClientX(clientX) {
    if (!els.stage) return;
    const rect = els.stage.getBoundingClientRect();
    if (!rect.width) return;
    const ratio = Math.max(0.05, Math.min(0.95, (clientX - rect.left) / rect.width));
    state.split = ratio;
    needsDisplayRepaint = true;
    if (els.divider) {
      els.divider.style.left = `${(ratio * 100).toFixed(2)}%`;
      els.divider.setAttribute('aria-valuenow', String(Math.round(ratio * 100)));
    }
  }

  function bindElements() {
    els.modal = document.getElementById('mediq-vision-sim-modal');
    if (!els.modal) return false;
    els.shell = els.modal.querySelector('.mq-sim-shell');
    els.closeBtn = document.getElementById('mq-sim-close');
    els.inquireBtn = document.getElementById('mq-sim-inquire-btn');
    els.sceneSelect = document.getElementById('mq-sim-scene');
    els.condSelect = document.getElementById('mq-sim-condition');
    els.lensASelect = document.getElementById('mq-sim-lens-a');
    els.compareToggle = document.getElementById('mq-sim-compare-toggle');
    els.lensBWrap = document.getElementById('mq-sim-lens-b-wrap');
    els.lensBSelect = document.getElementById('mq-sim-lens-b');
    els.stage = document.getElementById('mq-sim-stage');
    els.canvas = document.getElementById('mq-sim-canvas');
    els.divider = document.getElementById('mq-sim-divider');
    els.badgeLeft = document.getElementById('mq-sim-badge-left');
    els.badgeLeftLabel = document.getElementById('mq-sim-badge-left-label');
    els.infoBtnLeft = document.getElementById('mq-sim-info-btn-left');
    els.badgeRight = document.getElementById('mq-sim-badge-right');
    els.badgeRightLabel = document.getElementById('mq-sim-badge-right-label');
    els.infoBtnRight = document.getElementById('mq-sim-info-btn-right');
    els.popover = document.getElementById('mq-sim-info-popover');
    els.popoverClose = document.getElementById('mq-sim-popover-close');
    els.popoverTitle = document.getElementById('mq-sim-popover-title');
    els.popoverCat = document.getElementById('mq-sim-popover-cat');
    els.popoverBody = document.getElementById('mq-sim-popover-body');
    els.popoverDist = document.getElementById('mq-sim-popover-dist');
    els.popoverMid = document.getElementById('mq-sim-popover-mid');
    els.popoverNear = document.getElementById('mq-sim-popover-near');
    els.popoverHalo = document.getElementById('mq-sim-popover-halo');
    els.popoverWarn = document.getElementById('mq-sim-popover-warn');
    els.telemetry = document.getElementById('mq-sim-telemetry');
    els.motionBtn = document.getElementById('mq-sim-motion-btn');
    els.motionLabel = document.getElementById('mq-sim-motion-label');
    els.resetSplitBtn = document.getElementById('mq-sim-reset-split');
    return true;
  }

  function wireEvents() {
    if (!bindElements()) return;

    els.closeBtn?.addEventListener('click', window.closeMediqVisionSimulator);

    els.modal.addEventListener('click', (e) => {
      if (e.target === els.modal) window.closeMediqVisionSimulator();
    });

    // Block background snap wheel propagation while simulator modal is open
    els.modal.addEventListener('wheel', (e) => {
      e.stopPropagation();
    }, { passive: true });
    els.modal.addEventListener('touchmove', (e) => {
      e.stopPropagation();
    }, { passive: true });

    els.sceneSelect?.addEventListener('change', (e) => {
      state.sceneId = e.target.value;
      if (state.sceneId === 'reading-desk') {
        state.simTime = 0;
      }
      const nextScene = SCENES[state.sceneId] || SCENES['night-driving'];
      ensureSceneMasks(nextScene.id);
      keySigA = '';
      keySigB = '';
      lastVideoTime = -1;
      lastVideoComposeNow = 0;
      needsDisplayRepaint = true;
      if (nextScene.videoSrc) {
        loadSceneVideo(nextScene, 'auto');
      } else {
        loadSceneImage(nextScene.id);
      }
      syncVideoPlayback();
    });

    els.condSelect?.addEventListener('change', (e) => {
      state.conditionId = e.target.value;
      // Always showcase the newly chosen Eye Condition immediately (Left when comparing, full view otherwise)
      state.lensAId = 'none';
      if (els.lensASelect) els.lensASelect.value = 'none';
      keySigA = '';
      keySigB = '';
      needsDisplayRepaint = true;
      updateBadgeUI();
    });

    els.lensASelect?.addEventListener('change', (e) => {
      state.lensAId = e.target.value;
      keySigA = '';
      needsDisplayRepaint = true;
      updateBadgeUI();
    });

    els.lensBSelect?.addEventListener('change', (e) => {
      state.lensBId = e.target.value;
      keySigB = '';
      needsDisplayRepaint = true;
      updateBadgeUI();
    });

    els.compareToggle?.addEventListener('click', () => {
      state.compare = !state.compare;
      if (state.compare && state.lensBId === 'none') {
        state.lensBId = 'galaxy';
        if (els.lensBSelect) els.lensBSelect.value = 'galaxy';
      }
      if (state.compare) keySigB = '';
      needsDisplayRepaint = true;
      renderInfoPopover(null);
      updateBadgeUI();
    });

    els.infoBtnLeft?.addEventListener('click', (e) => {
      e.stopPropagation();
      renderInfoPopover(state.infoSide === 'left' ? null : 'left');
    });

    els.infoBtnRight?.addEventListener('click', (e) => {
      e.stopPropagation();
      renderInfoPopover(state.infoSide === 'right' ? null : 'right');
    });

    els.popoverClose?.addEventListener('click', () => renderInfoPopover(null));

    els.stage?.addEventListener('click', (e) => {
      if (state.infoSide && els.popover && !els.popover.contains(e.target)) {
        renderInfoPopover(null);
      }
    });

    // Split-screen dragging via pointer events (mouse + touch)
    const onPointerMove = (e) => {
      if (!state.dragging) return;
      setSplitFromClientX(e.clientX);
    };
    const onPointerUp = () => {
      if (!state.dragging) return;
      state.dragging = false;
      els.stage?.classList.remove('is-dragging');
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };

    els.divider?.addEventListener('pointerdown', (e) => {
      if (!state.compare) return;
      e.preventDefault();
      state.dragging = true;
      els.stage?.classList.add('is-dragging');
      setSplitFromClientX(e.clientX);
      window.addEventListener('pointermove', onPointerMove);
      window.addEventListener('pointerup', onPointerUp);
    });

    els.stage?.addEventListener('pointerdown', (e) => {
      if (!state.compare) return;
      if (e.target.closest('button, select, .mq-sim-popover')) return;
      state.dragging = true;
      els.stage.classList.add('is-dragging');
      setSplitFromClientX(e.clientX);
      window.addEventListener('pointermove', onPointerMove);
      window.addEventListener('pointerup', onPointerUp);
    });

    // Keyboard slider adjustment
    els.divider?.addEventListener('keydown', (e) => {
      if (!state.compare) return;
      let next = null;
      if (e.key === 'ArrowLeft') next = Math.max(0.05, state.split - 0.04);
      if (e.key === 'ArrowRight') next = Math.min(0.95, state.split + 0.04);
      if (next !== null) {
        e.preventDefault();
        state.split = next;
        needsDisplayRepaint = true;
        updateBadgeUI();
      }
    });

    els.motionBtn?.addEventListener('click', () => {
      state.motionEnabled = !state.motionEnabled;
      needsDisplayRepaint = true;
      syncVideoPlayback();
      updateBadgeUI();
    });

    els.resetSplitBtn?.addEventListener('click', () => {
      state.split = 0.5;
      needsDisplayRepaint = true;
      updateBadgeUI();
    });

    // Inquire button handoff straight to #contact with Product pre-selected
    els.inquireBtn?.addEventListener('click', () => {
      const targetId = state.compare && state.lensBId !== 'none'
        ? state.lensBId
        : (state.lensAId !== 'none' ? state.lensAId : 'galaxy');
      const lens = LENSES[targetId] || LENSES.galaxy;
      const cond = CONDITIONS[state.conditionId] || CONDITIONS.cataracts;
      const desiredValue = (cond.hasAstigmatism && lens.toricContactValue)
        ? lens.toricContactValue
        : lens.contactValue;
      window.closeMediqVisionSimulator();
      setTimeout(() => {
        if (typeof window.navigateToSection === 'function') {
          window.navigateToSection('#contact');
        } else {
          document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
        }
        setTimeout(() => {
          const topicBtn = document.querySelector('#contact-topic-pills [data-contact-topic="IOL portfolio"]');
          if (topicBtn) topicBtn.click();
          const select = document.getElementById('inq-product');
          if (select && desiredValue) {
            const match = Array.from(select.options).find((o) => o.value === desiredValue);
            if (match) select.value = match.value;
          }
        }, 120);
      }, 100);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && state.open) {
        if (state.infoSide) {
          renderInfoPopover(null);
        } else {
          window.closeMediqVisionSimulator();
        }
      }
    });

    if ('ResizeObserver' in window && els.stage && !stageResizeObs) {
      stageResizeObs = new ResizeObserver((entries) => {
        const cr = entries[0] && entries[0].contentRect;
        if (cr && cr.width > 0 && cr.height > 0) {
          stageCssW = cr.width;
          stageCssH = cr.height;
          needsDisplayRepaint = true;
        }
      });
      stageResizeObs.observe(els.stage);
    }

    window.addEventListener('resize', () => {
      if (state.open) {
        updateStageMetrics();
        updateBadgeUI();
      }
    });

    // Quietly prewarm default night-driving masks & offscreen canvases during idle time (0ms lag on first open!)
    let prewarmedCanvases = false;
    const prewarmEngineIdle = () => {
      if (prewarmedCanvases) return;
      prewarmedCanvases = true;
      try {
        ensureCanvases();
        ensureSceneMasks('night-driving');
      } catch (_) {}
    };
    if (typeof window.requestIdleCallback === 'function') {
      window.requestIdleCallback(prewarmEngineIdle, { timeout: 3500 });
    } else {
      setTimeout(prewarmEngineIdle, 2600);
    }

    // Prewarm default night-driving video on hover/touch of simulator trigger buttons
    let prewarmedDefault = false;
    const prewarmDefaultSimVideo = () => {
      prewarmEngineIdle();
      if (prewarmedDefault) return;
      prewarmedDefault = true;
      if (SCENES['night-driving'] && SCENES['night-driving'].videoSrc) {
        loadSceneVideo(SCENES['night-driving'], 'auto');
      }
    };
    document.querySelectorAll('[data-sim-lens], [onclick*="openMediqVisionSimulator"]').forEach((btn) => {
      btn.addEventListener('pointerenter', prewarmDefaultSimVideo, { passive: true, once: true });
      btn.addEventListener('touchstart', prewarmDefaultSimVideo, { passive: true, once: true });
    });
  }

  // -------------------------------------------------------------------------
  // 9. PUBLIC API
  // -------------------------------------------------------------------------
  window.openMediqVisionSimulator = function (presetLensId) {
    if (!els.modal && !wireEvents()) return;
    if (!els.modal) wireEvents();

    const raw = String(presetLensId || '').toLowerCase();
    const mapped = PRESET_MAP[raw] || 'galaxy';
    const chosen = LENSES[mapped] && mapped !== 'none' ? mapped : 'galaxy';
    const isToricPreset = raw.endsWith('-toric');

    state.sceneId = 'night-driving';
    state.conditionId = isToricPreset ? 'cataracts-astigmatism' : 'cataracts';
    state.lensAId = 'none';
    state.lensBId = chosen;
    state.compare = true;
    state.split = 0.5;
    state.infoSide = null;
    state.simTime = 0;
    state.lastFrameNow = performance.now();
    carCacheA = {};
    carCacheB = {};
    deskCacheA = {};
    deskCacheB = {};

    if (els.sceneSelect) els.sceneSelect.value = state.sceneId;
    if (els.condSelect) els.condSelect.value = state.conditionId;
    if (els.lensASelect) els.lensASelect.value = state.lensAId;
    if (els.lensBSelect) els.lensBSelect.value = state.lensBId;

    keySigA = '';
    keySigB = '';
    lastVideoTime = -1;
    lastVideoComposeNow = 0;
    needsDisplayRepaint = true;
    renderInfoPopover(null);
    updateBadgeUI();

    // Free GPU/H.264 decoder bandwidth by pausing background page videos & rAF loops while fullscreen modal is open
    pauseBackgroundPageVideos();
    state.open = true;
    els.modal.classList.add('is-open');
    els.modal.setAttribute('aria-hidden', 'false');
    document.documentElement.classList.add('mq-sim-open');
    window.dispatchEvent(new CustomEvent('mediq-sim-toggle', { detail: { open: true } }));

    // Start streaming the live video immediately without blocking on fallback still images or unused sprites
    const activeScene = SCENES[state.sceneId] || SCENES['night-driving'];
    if (activeScene.videoSrc) {
      loadSceneVideo(activeScene, 'auto');
    } else {
      loadSceneImage(activeScene.id);
    }
    syncVideoPlayback();

    // Defer initial canvas/mask warm by 1 frame so the modal fades open with 0ms click-to-paint stutter
    requestAnimationFrame(() => {
      if (!state.open) return;
      updateStageMetrics();
      ensureCanvases();
      ensureSceneMasks(activeScene.id);
      startLoop();
    });
  };

  window.closeMediqVisionSimulator = function () {
    if (!els.modal) return;
    state.open = false;
    state.dragging = false;
    syncVideoPlayback();
    renderInfoPopover(null);
    els.modal.classList.remove('is-open');
    els.modal.setAttribute('aria-hidden', 'true');
    document.documentElement.classList.remove('mq-sim-open');
    stopLoop();
    resumeBackgroundPageVideos();
    window.dispatchEvent(new CustomEvent('mediq-sim-toggle', { detail: { open: false } }));
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', wireEvents);
  } else {
    wireEvents();
  }
})();
