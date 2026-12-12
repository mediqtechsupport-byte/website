/**
 * ACTIVE THEORY (/work) — "WHAT ARE YOU LOOKING FOR?" 3D HELICAL SPINE,
 * LANDSCAPE SMOKY-GLASS PLATES, KINETIC RGB GLITCH TYPOGRAPHY & TERMINAL
 * ============================================================================
 * Exact 1:1 recreation of the Active Theory /work video (00:00 - 00:15):
 *   1. Central 3D Biomechanical / Iridescent Vertebral Spine Column + 320
 *      orbiting 3D faceted triangular crystal shards at Z = 0px inside the
 *      preserve-3d world (foreground cards pass IN FRONT of the spine;
 *      background cards pass BEHIND the spine).
 *   2. Wide Landscape Smoky-Glass Metallic Cards (500x300, 14px radius)
 *      orbiting Left and Right around the central spine.
 *   3. Kinetic Character-Stutter + Vertical RGB Scanline Slice Glitch on card
 *      titles during scroll/orbit ("RAAYOONNE  EEMMVV ||"), snapping into
 *      crisp focus when centered.
 *   4. Bottom-Left "WHAT ARE YOU LOOKING FOR?" ChatDOM Terminal with
 *      "0123456789" random-digit scramble reveal + "[ ASK ME ANYTHING... ]".
 *   5. Click-to-Inspect Centered 16:10 Landscape Detail Stage (00:11 - 00:15
 *      "DAY 1 CLUB" style) with giant matte-black 3D embossed background
 *      typography, interactive packshot, glowing pill CTA, and "<- CLOSE".
 */
(function initProductsActiveTheoryShowcase() {
  'use strict';

  const CATALOG = {
    // ========================================================================
    // SUBPAGE 1: ESTABLISHED OPHTHALMOLOGY PORTFOLIO (Rayner UK Intraocular Lenses)
    // ========================================================================
    1: {
      subpageTitle: 'ESTABLISHED OPHTHALMOLOGY · RAYNER IOLs',
      prompt: 'WHAT ARE YOU LOOKING FOR?',
      filters: [
        { label: 'ALL LENSES', slug: 'all' },
        { label: 'NEW · GALAXY SPIRAL IOL', slug: 'galaxy' },
        { label: 'EXTENDED DEPTH OF FOCUS (EMV)', slug: 'emv' },
        { label: 'TRIFOCAL OPTICS', slug: 'trifocal' },
        { label: 'TORIC ASTIGMATISM', slug: 'toric' },
        { label: 'MONOFOCAL ASPHERIC', slug: 'monofocal' },
        { label: 'PSEUDOPHAKIC SUPPLEMENTARY', slug: 'sulcoflex' }
      ],
      items: [
        {
          id: 'rayone-galaxy',
          code: 'RAO605G',
          brand: 'RAYNER UK',
          kicker: 'NEW / RAYNER UK / SPIRAL OPTIC / FULL RANGE IOL',
          title: 'RAYONE\nGALAXY',
          emboss: 'GALAXY SPIRAL IOL',
          subtitle: 'The new spiral IOL — a smooth, continuous full range of vision with minimised dysphotopsia and 0% loss of transmitted light.',
          desc: 'UNIQUE SPIRAL EXTENDED DEPTH OF FOCUS OPTIC · 6.0 MM BICONVEX ABERRATION-CORRECTING OPTIC · RAYACRYL HYDROPHILIC ACRYLIC · +5.0 TO +30.0 D · FULLY PRELOADED 2.2 MM INCISION.',
          badge: 'NEW · Spiral Optic · Preloaded',
          packshot: 'assets/img/packshots/galaxy_carton.png?v=2',
          accent: '#2c7cb0',
          tags: ['all', 'galaxy'],
          keywords: ['galaxy', 'spiral', 'new', 'full range', 'extended depth of focus', 'edof', 'rao605g', 'latest'],
          detailSlide: 1,
          iolStage: 0
        },
        {
          id: 'rayone-galaxy-toric',
          code: 'RAO615X',
          brand: 'RAYNER UK',
          kicker: 'NEW / RAYNER UK / SPIRAL OPTIC / TORIC IOL',
          title: 'GALAXY\nTORIC',
          emboss: 'GALAXY TORIC',
          subtitle: 'Galaxy spiral full-range optics with astigmatism correction from +0.75 D to +4.5 D cylinder.',
          desc: 'SPIRAL OPTIC WITH ANTI-VAULTING HAPTIC (AVH) ROTATIONAL STABILITY · SE +6.0 TO +30.0 D · CYL +0.75 TO +4.5 D · AMON-APPLE 360° SQUARE EDGE.',
          badge: 'NEW · Toric · Cyl +0.75 to +4.5 D',
          packshot: 'assets/img/packshots/galaxy_toric_carton.png?v=2',
          accent: '#d6dde8',
          tags: ['all', 'galaxy', 'toric'],
          keywords: ['galaxy', 'toric', 'spiral', 'astigmatism', 'new', 'rao615x', 'latest'],
          detailSlide: 1,
          iolStage: 1
        },
        {
          id: 'rayone-emv',
          code: 'RAO200E',
          brand: 'RAYNER UK',
          kicker: '2026 / RAYNER UK / EXTENDED DEPTH OF FOCUS / IOL',
          title: 'RAYONE EMV',
          emboss: 'RAYONE EMV OPTIC',
          subtitle: 'Have you experienced up to 1.5 D extended depth of focus with a natural binocular transition?',
          desc: 'PATENTED POSITIVE SPHERICAL ABERRATION OPTIC DESIGNED WITH PROF. GRAHAM BARRETT FOR EXTENDED DEPTH OF FOCUS WITH MINIMISED DYSPHOTOPSIA.',
          badge: 'Up to 1.5 D Depth of Focus · Preloaded',
          packshot: 'assets/img/packshots/authentic_emv.png',
          accent: '#d81b76',
          tags: ['all', 'emv'],
          keywords: ['emv', 'extended depth of focus', 'edof', 'range', 'depth', 'barrett', '200e'],
          detailSlide: 1,
          iolStage: 2
        },
        {
          id: 'rayone-trifocal',
          code: 'RAO603F',
          brand: 'RAYNER UK',
          kicker: '2026 / RAYNER UK / FULL-RANGE TRIFOCAL / IOL',
          title: 'RAYONE\nTRIFOCAL',
          emboss: 'TRIFOCAL 89%',
          subtitle: 'Engineered for 89% retinal light transmission (3.0 mm pupil) across distance, intermediate, and near vision.',
          desc: 'PATENTED 16-STEP DIFFRACTIVE TRIFOCAL OPTIC TRANSMITTING 89% OF LIGHT TO THE RETINA (3.0 MM PUPIL) FOR DISTANCE, INTERMEDIATE, AND NEAR VISION.',
          badge: '89% Light (3.0 mm Pupil) · 16-Step',
          packshot: 'assets/img/packshots/authentic_trifocal.png',
          accent: '#3aa3c0',
          tags: ['all', 'trifocal'],
          keywords: ['trifocal', 'multifocal', 'near', 'intermediate', 'spectacle', '603f'],
          detailSlide: 1,
          iolStage: 4
        },
        {
          id: 'rayone-trifocal-toric',
          code: 'RAO613Z',
          brand: 'RAYNER UK',
          kicker: '2026 / RAYNER UK / ASTIGMATIC TRIFOCAL / IOL',
          title: 'TRIFOCAL\nTORIC',
          emboss: 'TORIC STABILITY',
          subtitle: 'Combining 16-step trifocal optics with anti-vaulting haptic rotational stability (1.83° mean rotation at 3–6 months).',
          desc: 'PATENTED ANTI-VAULTING HAPTIC (AVH) TECHNOLOGY DELIVERING 1.83° MEAN ROTATIONAL STABILITY WITH 16-STEP TRIFOCAL OPTICS.',
          badge: '1.83° Mean Rotation (3–6 mo) · AVH',
          packshot: 'assets/img/packshots/authentic_trifocal_toric.png',
          accent: '#2563c8',
          tags: ['all', 'trifocal', 'toric'],
          keywords: ['toric', 'astigmatism', 'trifocal', 'rotation', '613z'],
          detailSlide: 1,
          iolStage: 5
        },
        {
          id: 'rayone-aspheric',
          code: 'RAO600C',
          brand: 'RAYNER UK',
          kicker: '2026 / RAYNER UK / ABERRATION-NEUTRAL / IOL',
          title: 'RAYONE\nASPHERIC',
          emboss: 'GLISTENING-FREE',
          subtitle: 'Glistening-free hydrophilic acrylic optic delivered through a 1.65 mm preloaded nozzle.',
          desc: 'ABERRATION-NEUTRAL ASPHERIC MONOFOCAL OPTIC WITH HIGH CONTRAST SENSITIVITY AND A GLISTENING-FREE MATERIAL.',
          badge: '1.65 mm Nozzle · Glistening-Free',
          packshot: 'assets/img/packshots/authentic_aspheric.png',
          accent: '#943588',
          tags: ['all', 'monofocal'],
          keywords: ['aspheric', 'monofocal', '600c', 'contrast', 'clear'],
          detailSlide: 1,
          iolStage: 6
        },
        {
          id: 'rayone-emv-toric',
          code: 'RAO210T',
          brand: 'RAYNER UK',
          kicker: '2026 / RAYNER UK / EXTENDED DEPTH OF FOCUS TORIC / IOL',
          title: 'RAYONE\nEMV TORIC',
          emboss: 'EMV TORIC',
          subtitle: 'Up to 1.5 D extended depth of focus combined with precise astigmatism correction and Lock & Roll delivery.',
          desc: 'PATENTED POSITIVE SPHERICAL ABERRATION EXTENDED DEPTH OF FOCUS OPTIC WITH ANTI-VAULTING HAPTIC (AVH) ROTATIONAL STABILITY FOR ASTIGMATIC PATIENTS.',
          badge: 'Up to 1.5 D Depth of Focus · Toric AVH',
          packshot: 'assets/img/packshots/authentic_emv_toric.png',
          accent: '#ee6228',
          tags: ['all', 'emv', 'toric'],
          keywords: ['emv', 'toric', 'extended depth of focus', 'edof', 'astigmatism', 'rao210t', '210t'],
          detailSlide: 1,
          iolStage: 3
        },
        {
          id: 'sulcoflex-aspheric',
          code: '653L',
          brand: 'RAYNER UK',
          kicker: '2026 / RAYNER UK / PSEUDOPHAKIC SUPPLEMENTARY / IOL',
          title: 'SULCOFLEX\nASPHERIC',
          emboss: 'SULCOFLEX 653L',
          subtitle: 'Pseudophakic supplementary sulcus lens for reversible residual refractive error correction.',
          desc: 'LARGE 6.5 MM ROUND-EDGED SULCUS OPTIC WITH UNDULATING 10° POSTERIOR-ANGULATED HAPTICS DESIGNED TO REDUCE UVEAL CONTACT AND PIGMENT DISPERSION.',
          badge: 'Supplementary Sulcus · 6.5 mm Optic',
          packshot: 'assets/img/packshots/authentic_sulcoflex.png',
          accent: '#9c2c77',
          tags: ['all', 'sulcoflex', 'monofocal'],
          keywords: ['sulcoflex', 'aspheric', 'supplementary', 'duet', 'sulcus', '653l'],
          detailSlide: 1,
          iolStage: 7
        }
      ]
    },

    // ========================================================================
    // SUBPAGE 2: OPHTHALMIC SOLUTIONS & VERIFIED OVDs (Ophteis OVDs & AEON Eye Solutions)
    // ========================================================================
    2: {
      subpageTitle: 'OPHTHALMIC SOLUTIONS · OPHTEIS & AEON™ (ON INQUIRY)',
      prompt: 'WHAT ARE YOU LOOKING FOR?',
      filters: [
        { label: 'ALL OPHTHALMIC SOLUTIONS', slug: 'all' },
        { label: 'OPHTEIS OVDs', slug: 'ovd' },
        { label: 'OPHTHALMIC EYE SOLUTIONS (AEON™)', slug: 'aeon' },
        { label: 'DISPERSIVE PROTECTION', slug: 'dispersive' },
        { label: 'OCULAR SURFACE CARE', slug: 'dryeye' }
      ],
      items: [
        {
          id: 'ophteis-adaptive-pro',
          code: 'OVD-AP',
          brand: 'OPHTEIS OVD',
          kicker: 'RAYNER / NaHA WITH 4% SORBITOL / ADAPTIVE OVD',
          title: 'OPHTEIS\nADAPTIVE PRO',
          emboss: 'ADAPTIVE PRO',
          subtitle: 'Bio-engineered sodium hyaluronate viscoelastic with Sorbitol antioxidant for free-radical scavenging.',
          desc: 'SODIUM HYALURONATE VISCOELASTIC WITH 4% SORBITOL DESIGNED TO PROTECT CORNEAL ENDOTHELIAL CELLS ACROSS EVERY PHASE OF CATARACT SURGERY.',
          badge: 'NaHA + 4% Sorbitol · Adaptive',
          packshot: 'assets/img/packshots/ophteis_adaptive_clean.png',
          accent: '#967eb8',
          tags: ['all', 'ovd'],
          keywords: ['ophteis', 'adaptive', 'fr pro', 'sorbitol', 'ovd', 'viscoelastic'],
          detailSlide: 2,
          medStage: 1,
          ophteisIdx: 0
        },
        {
          id: 'ophteis-cohesive',
          code: 'OVD-CO',
          brand: 'OPHTEIS OVD',
          kicker: 'RAYNER / COHESIVE OVD / 1.1 ML SYRINGE',
          title: 'OPHTEIS\nCOHESIVE',
          emboss: 'OPHTEIS COHESIVE',
          subtitle: 'High molecular weight sodium hyaluronate viscoelastic for chamber depth and capsulorhexis control.',
          desc: 'COHESIVE SODIUM HYALURONATE SOLUTION ENGINEERED FOR ANTERIOR CHAMBER MAINTENANCE AND RAPID BOLUS ASPIRATION.',
          badge: '1.1 mL Syringe · Cohesive',
          packshot: 'assets/img/packshots/ophteis_cohesive_clean.png',
          accent: '#3aa3c0',
          tags: ['all', 'ovd'],
          keywords: ['ophteis', 'cohesive', 'ovd', 'viscoelastic', '1.1'],
          detailSlide: 2,
          medStage: 1,
          ophteisIdx: 1
        },
        {
          id: 'ophteis-dispersive',
          code: 'OVD-DI',
          brand: 'OPHTEIS OVD',
          kicker: 'RAYNER / DISPERSIVE OVD / ENDOTHELIAL SHIELD',
          title: 'OPHTEIS\nDISPERSIVE',
          emboss: 'ENDOTHELIAL SHIELD',
          subtitle: 'Persistent dispersive endothelial coating shield during ultrasonic phacoemulsification.',
          desc: 'DISPERSIVE FORMULATION THAT ADHERES TO CORNEAL ENDOTHELIAL CELLS TO SHIELD INTRAOCULAR TISSUES FROM ULTRASONIC TURBULENCE.',
          badge: 'Dispersive · Endothelial Shield',
          packshot: 'assets/img/packshots/ophteis_dispersive_clean.png',
          accent: '#eba63e',
          tags: ['all', 'ovd', 'dispersive'],
          keywords: ['ophteis', 'dispersive', 'ovd', 'endothelial'],
          detailSlide: 2,
          medStage: 1,
          ophteisIdx: 2
        },
        {
          id: 'aeon-protect',
          code: 'AEON-PR',
          brand: 'AEON™ EYE CARE',
          kicker: 'RAYNER / 0.3% NaHA + SCO™ / 10 ML · PF ON EYE',
          title: 'AEON\nPROTECT',
          emboss: 'AEON PROTECT',
          subtitle: 'Lubricating artificial tear drops formulated for the relief of mild to moderate dry eye.',
          desc: '0.3% SODIUM HYALURONATE WITH SCO™ (STABILISED OXYCHLORO COMPLEX) — PHOSPHATE FREE AND PRESERVATIVE FREE ON THE EYE (10 ML).',
          badge: '0.3% NaHA + SCO™ · 10 mL · PF on Eye',
          packshot: 'assets/img/packshots/aeon_protect.png',
          accent: '#00a986',
          tags: ['all', 'aeon', 'dryeye'],
          keywords: ['aeon', 'protect', 'dry eye', 'lubricating', 'drops'],
          detailSlide: 2,
          medStage: 2,
          aeonIdx: 0
        },
        {
          id: 'aeon-protect-plus',
          code: 'AEON-PP',
          brand: 'AEON™ EYE CARE',
          kicker: 'RAYNER / 0.3% CROSS-LINKED NaHA / PERI-OPERATIVE',
          title: 'AEON\nPROTECT PLUS',
          emboss: 'AEON PROTECT+',
          subtitle: 'Cross-linked 0.3% sodium hyaluronate drops for before and after eye surgery.',
          desc: 'PRESERVATIVE-FREE AND PHOSPHATE-FREE 0.3% CROSS-LINKED SODIUM HYALURONATE DESIGNED FOR MODERATE TO SEVERE DRY EYE (10 ML).',
          badge: '0.3% Cross-Linked NaHA · PF',
          packshot: 'assets/img/packshots/aeon_protect_plus.png',
          accent: '#e8c644',
          tags: ['all', 'aeon', 'dryeye'],
          keywords: ['aeon', 'protect plus', 'cross-linked', 'post-op', 'drops'],
          detailSlide: 2,
          medStage: 2,
          aeonIdx: 1
        },
        {
          id: 'aeon-repair',
          code: 'AEON-RP',
          brand: 'AEON™ EYE CARE',
          kicker: 'RAYNER / 0.15% NaHA + VITAMINS A & E / POST-OP',
          title: 'AEON\nREPAIR',
          emboss: 'VITAMINS A & E',
          subtitle: 'Post-surgical ocular surface recovery drops enhanced with Vitamins A and E.',
          desc: '0.15% SODIUM HYALURONATE ENRICHED WITH ANTIOXIDANT VITAMINS A & E FOR POST-SURGICAL OCULAR SURFACE HEALING — PHOSPHATE & PRESERVATIVE FREE (10 ML).',
          badge: '0.15% NaHA + Vit A & E · PF',
          packshot: 'assets/img/packshots/aeon_repair.png',
          accent: '#8e67b9',
          tags: ['all', 'aeon', 'dryeye'],
          keywords: ['aeon', 'repair', 'vitamin', 'vitamins a e', 'post-op'],
          detailSlide: 2,
          medStage: 2,
          aeonIdx: 2
        }
      ]
    },

    // ========================================================================
    // SUBPAGE 3: FUTURE PORTFOLIO DEVELOPMENT (Strategic Possibilities)
    // ========================================================================
    3: {
      subpageTitle: 'FUTURE PORTFOLIO DEVELOPMENT · STRATEGIC POSSIBILITIES',
      prompt: 'STRATEGIC DEVELOPMENT AREAS:',
      filters: [
        { label: 'ALL STRATEGIC POSSIBILITIES', slug: 'all' },
        { label: 'COMPLEMENTARY MEDICAL DEVICES', slug: 'devices-dev' },
        { label: 'PHARMACEUTICAL OPPORTUNITIES', slug: 'pharma-dev' },
        { label: 'DIAGNOSTIC TECHNOLOGIES', slug: 'diagnostics-dev' },
        { label: 'HOSPITAL SUPPLIES & EQUIPMENT', slug: 'equipment-dev' }
      ],
      items: [
        {
          id: 'future-medical-devices',
          code: 'DEV-01',
          brand: 'FUTURE PORTFOLIO',
          kicker: 'STRATEGIC POSSIBILITY / SUBJECT TO AUTHORIZATIONS',
          title: 'MEDICAL\nDEVICES',
          emboss: 'STRATEGIC PIPELINE',
          subtitle: 'Exploring complementary medical devices and surgical technologies — strategic possibilities subject to applicable authorizations and supplier rights.',
          desc: 'STRATEGIC EXPLORATION OF COMPLEMENTARY MEDICAL DEVICES AND SPECIALTY SURGICAL TECHNOLOGIES FOR PHILIPPINE HEALTHCARE INSTITUTIONS, SUBJECT TO LOCAL REGULATORY STATUS AND SUPPLIER RIGHTS.',
          badge: 'Strategic Possibility · Subject to Authorizations',
          packshot: 'assets/img/packshots/authentic_emv.png',
          accent: '#d81b76',
          tags: ['all', 'devices-dev'],
          keywords: ['devices', 'medical', 'complementary', 'future', 'strategic'],
          detailSlide: 3
        },
        {
          id: 'future-pharmaceuticals',
          code: 'DEV-02',
          brand: 'FUTURE PORTFOLIO',
          kicker: 'STRATEGIC POSSIBILITY / SUBJECT TO AUTHORIZATIONS',
          title: 'PHARMACEUTICAL\nPIPELINE',
          emboss: 'FUTURE PHARMA',
          subtitle: 'Exploring future pharmaceutical opportunities — strategic possibilities, not current licensed offerings, subject to applicable regulatory authorizations.',
          desc: 'FUTURE PORTFOLIO DEVELOPMENT EXPLORING SPECIALTY AND THERAPEUTIC PHARMACEUTICAL OPPORTUNITIES SUBJECT TO APPLICABLE PHILIPPINE FDA AUTHORIZATIONS AND SUPPLIER AGREEMENTS.',
          badge: 'Strategic Possibility · Not Current Licensed Offering',
          packshot: 'assets/img/packshots/aeon_protect_plus.png',
          accent: '#e8c644',
          tags: ['all', 'pharma-dev'],
          keywords: ['pharmaceutical', 'pharma', 'pipeline', 'future', 'authorizations'],
          detailSlide: 3
        },
        {
          id: 'future-diagnostics',
          code: 'DEV-03',
          brand: 'FUTURE PORTFOLIO',
          kicker: 'STRATEGIC POSSIBILITY / SUBJECT TO AUTHORIZATIONS',
          title: 'DIAGNOSTIC\nOPPORTUNITIES',
          emboss: 'FUTURE DIAGNOSTICS',
          subtitle: 'Exploring clinical and specialty diagnostic opportunities — strategic possibilities subject to applicable authorizations.',
          desc: 'EVALUATING COMPLEMENTARY DIAGNOSTIC TECHNOLOGIES AND CLINICAL SCREENING PLATFORMS AS FUTURE PORTFOLIO DEVELOPMENT POSSIBILITIES SUBJECT TO APPLICABLE AUTHORIZATIONS.',
          badge: 'Strategic Possibility · Subject to Authorizations',
          packshot: 'assets/img/packshots/authentic_trifocal_toric.png',
          accent: '#2563c8',
          tags: ['all', 'diagnostics-dev'],
          keywords: ['diagnostics', 'diagnostic', 'screening', 'future'],
          detailSlide: 3
        },
        {
          id: 'future-hospital-equipment',
          code: 'DEV-04',
          brand: 'FUTURE PORTFOLIO',
          kicker: 'STRATEGIC POSSIBILITY / SUBJECT TO AUTHORIZATIONS',
          title: 'HOSPITAL SUPPLIES\n& EQUIPMENT',
          emboss: 'HOSPITAL SUPPLIES',
          subtitle: 'Exploring hospital supplies and medical equipment — strategic possibilities subject to applicable authorizations and supplier rights.',
          desc: 'STRATEGIC ASSESSMENT OF INSTITUTIONAL HOSPITAL SUPPLIES AND CLINICAL EQUIPMENT OPPORTUNITIES FOR FUTURE COMMERCIALIZATION SUBJECT TO APPLICABLE AUTHORIZATIONS.',
          badge: 'Strategic Possibility · Subject to Authorizations',
          packshot: 'assets/img/packshots/authentic_aspheric.png',
          accent: '#943588',
          tags: ['all', 'equipment-dev'],
          keywords: ['hospital', 'supplies', 'equipment', 'future'],
          detailSlide: 3
        }
      ]
    },

    // ========================================================================
    // SUBPAGE 4: PRODUCT CATALOGS (Clinical Monographs & Technical Dossiers)
    // ========================================================================
    4: {
      subpageTitle: 'PRODUCT CATALOGS · CLINICAL MONOGRAPHS',
      prompt: 'WHAT ARE YOU LOOKING FOR?',
      filters: [
        { label: 'ALL PUBLICATIONS', slug: 'all' },
        { label: 'IOL CLINICAL COMPENDIUM', slug: 'iol-cat' },
        { label: 'OVD & DRY EYE MONOGRAPHS', slug: 'pharma-cat' },
        { label: 'CLINICAL EVIDENCE & GUIDES', slug: 'nomogram' }
      ],
      items: [
        {
          id: 'cat-rayone-compendium',
          code: 'DOC-01',
          brand: 'CLINICAL COMPENDIUM',
          kicker: 'RAYNER UK / 12-PAGE PLATFORM BROCHURE / PDF',
          title: 'RAYONE IOL\nCOMPENDIUM',
          emboss: 'COMPENDIUM',
          subtitle: 'Platform overview covering RayOne optic geometry, diopter ranges, and preloaded injector workflow.',
          desc: '12-PAGE RAYONE PLATFORM BROCHURE COVERING RAYONE EMV, TRIFOCAL, TRIFOCAL TORIC, ASPHERIC, HYDROPHOBIC, AND SULCOFLEX.',
          badge: '12-Page Platform Brochure',
          packshot: 'assets/img/packshots/authentic_emv.png',
          accent: '#d81b76',
          tags: ['all', 'iol-cat'],
          keywords: ['brochure', 'compendium', 'catalog', 'rayone'],
          detailSlide: 4,
          openBrochure: true
        },
        {
          id: 'cat-emv-monograph',
          code: 'DOC-02',
          brand: 'CLINICAL MONOGRAPH',
          kicker: '2026 / PEER-REVIEWED / DEFOCUS CURVES / EVIDENCE',
          title: 'EMV CLINICAL\nMONOGRAPH',
          emboss: 'EMV EVIDENCE',
          subtitle: 'Peer-reviewed Asian clinical outcomes (Singapore 2025, India 2024), binocular defocus curves, and monovision targeting.',
          desc: 'PEER-REVIEWED ASIAN VISUAL ACUITY RESULTS AND DEFOCUS CURVES FOR EXTENDED DEPTH OF FOCUS SURGERY.',
          badge: 'Clinical Study · Defocus Curves',
          packshot: 'assets/img/packshots/authentic_trifocal.png',
          accent: '#3aa3c0',
          tags: ['all', 'iol-cat', 'nomogram'],
          keywords: ['monograph', 'emv', 'barrett', 'defocus'],
          detailSlide: 4,
          openBrochure: true
        },
        {
          id: 'cat-ophteis-dossier',
          code: 'DOC-03',
          brand: 'RHEOLOGY DOSSIER',
          kicker: '2026 / RAYNER / SHEAR-VISCOSITY CURVES / DOSSIER',
          title: 'OPHTEIS OVD\nDOSSIER',
          emboss: 'OVD RHEOLOGY',
          subtitle: 'Zero-shear viscosity curves, molecular weight distribution, and endothelial protection data (available upon inquiry, subject to authorization).',
          desc: 'TECHNICAL OVERVIEW OF OPHTEIS SODIUM HYALURONATE COHESIVE, DISPERSIVE, AND ADAPTIVE VISCOELASTICS.',
          badge: 'Available Upon Inquiry · Rheology Dossier',
          packshot: 'assets/img/packshots/ophteis_cohesive_clean.png',
          accent: '#3aa3c0',
          tags: ['all', 'pharma-cat'],
          keywords: ['ophteis', 'rheology', 'ovd', 'dossier'],
          detailSlide: 4,
          openBrochure: true
        },
        {
          id: 'cat-aeon-protocol',
          code: 'DOC-04',
          brand: 'SURGICAL PROTOCOL',
          kicker: '2026 / MEDIQ PHARMA / PERI-OPERATIVE PROTOCOL / GUIDE',
          title: 'AEON OCULAR\nSURFACE GUIDE',
          emboss: 'AEON PROTOCOL',
          subtitle: 'Standardized pre- and post-operative dry eye management guide for cataract surgery (available upon inquiry, subject to authorization).',
          desc: 'CLINICAL DECISION MATRIX FOR AEON PROTECT, AEON PROTECT PLUS, AND AEON REPAIR.',
          badge: 'Available Upon Inquiry · Protocol Guide',
          packshot: 'assets/img/packshots/aeon_protect_plus.png',
          accent: '#e8c644',
          tags: ['all', 'pharma-cat', 'nomogram'],
          keywords: ['aeon', 'protocol', 'dry eye', 'guide'],
          detailSlide: 4,
          openBrochure: true
        }
      ]
    }
  };

  // ============================================================================
  // ACTIVE THEORY RANDOM-DIGIT SCRAMBLE ("0123456789")
  // ============================================================================
  const SCRAMBLE_DIGITS = '0123456789';

  function scrambleStringWithDigits(targetStr, progress) {
    if (progress >= 1) return targetStr;
    if (progress <= 0) return '';
    const totalLen = targetStr.length;
    const visibleLen = Math.max(1, Math.floor(totalLen * Math.min(1, progress * 1.15)));
    const lockIndex = Math.floor(totalLen * Math.max(0, (progress - 0.18) / 0.82));
    let out = '';
    for (let i = 0; i < visibleLen; i++) {
      const ch = targetStr[i];
      if (ch === ' ' || ch === '\n') {
        out += ch;
      } else if (i < lockIndex) {
        out += ch;
      } else if (i < 2 && targetStr.startsWith('->')) {
        out += ch;
      } else {
        out += SCRAMBLE_DIGITS[Math.floor(Math.random() * 10)];
      }
    }
    return out;
  }

  function animateScrambleElement(el, finalText, durationMs = 600, delayMs = 0, onDone) {
    if (!el) return;
    if (el._scrambleTimer) clearTimeout(el._scrambleTimer);
    if (el._scrambleIv) clearInterval(el._scrambleIv);
    el.textContent = '';

    const startTimer = setTimeout(() => {
      const t0 = performance.now();
      el._scrambleIv = setInterval(() => {
        const elapsed = performance.now() - t0;
        const p = Math.min(1, elapsed / durationMs);
        const eased = 1 - Math.pow(1 - p, 2);
        el.textContent = scrambleStringWithDigits(finalText, eased);
        if (p >= 1) {
          clearInterval(el._scrambleIv);
          el._scrambleIv = null;
          el.textContent = finalText;
          if (typeof onDone === 'function') onDone();
        }
      }, 28);
    }, delayMs);
    el._scrambleTimer = startTimer;
  }

  // ============================================================================
  // PROGRESSIVE LEFT-TO-RIGHT KINETIC GLITCH GENERATOR (00:00 - 00:16 in video)
  // - Stage A (absRel < 0.06): 100% clean text ("CHILE 20", "E.C.H.O.", "PAPER PLANES")
  // - Stage B (0.06 <= absRel < 0.24): Left 78% clean, trailing right characters doubled/sliced ("CHILE 200", "E.C.H.O..", "SECRET|")
  // - Stage C (absRel >= 0.24): Full doubled characters ("PPAAPPEERR\nPPLLAANNEESS", "FFRROONNTTIIEERR\nWWIITTHHIINN")
  // ============================================================================
  function buildProgressiveGlitchText(text, absRel) {
    if (absRel < 0.06) return text;
    const lines = String(text || '').split('\n');

    // Stage B: Near-center settling — only trailing 1-2 chars on the right edge of each line stutter/slice
    if (absRel < 0.24) {
      const cleanFraction = Math.max(0.55, 1 - (absRel - 0.06) / 0.22);
      return lines
        .map((line) => {
          const splitIdx = Math.max(1, Math.floor(line.length * cleanFraction));
          const cleanPart = line.slice(0, splitIdx);
          const tailPart = line.slice(splitIdx);
          let glitchedTail = '';
          for (let i = 0; i < tailPart.length; i++) {
            const ch = tailPart[i];
            glitchedTail += ch === ' ' ? ' ' : ch + ch;
          }
          if (absRel > 0.12 && tailPart.length > 0) {
            glitchedTail += '|';
          }
          return cleanPart + glitchedTail;
        })
        .join('\n');
    }

    // Stage C & D: Side-wing / Mid-orbit — every non-space character is doubled ("PPAAPPEERR PPLLAANNEESS")
    return lines
      .map((line) => {
        let out = '';
        for (let i = 0; i < line.length; i++) {
          const ch = line[i];
          out += ch === ' ' ? '  ' : ch + ch;
        }
        return out;
      })
      .join('\n');
  }

  // ============================================================================
  // MOUNT DOM STAGE INSIDE #products
  // ============================================================================
  const prodSec = document.getElementById('products');
  if (!prodSec) return;

  let host = document.getElementById('at-products-work-stage');
  if (!host) {
    host = document.createElement('div');
    host.id = 'at-products-work-stage';
    host.className = 'at-work-stage is-hidden';
    host.setAttribute('aria-label', 'Interactive 3D Product Showcase');
    prodSec.appendChild(host);
  }

  host.innerHTML = `
    <!-- 1. Diagonal Atmospheric Dust & Streak Canvas (Behind everything) -->
    <canvas id="at-work-bg-dust-canvas" class="at-work-bg-dust-canvas" aria-hidden="true"></canvas>

    <!-- 2. Interactive WebGL2 Warp Carousel Viewport (Transparent over dark MedTech background) -->
    <div id="at-work-viewport" class="at-work-viewport">
      <div id="at-work-warp-mount" style="position:relative;width:100%;height:100%;"></div>
      <div class="pointer-events-none absolute bottom-6 left-1/2 -translate-x-1/2 z-30 hidden sm:flex items-center gap-2.5 px-4 py-1.5 rounded-full border border-sky/25 bg-[#050814]/70 text-[10px] font-mono tracking-[0.2em] uppercase text-[#a8d4f5]/90 backdrop-blur-md">
        <span class="size-1.5 rounded-full bg-[#38bdf8]"></span>
        <span>Drag / Scroll to Rotate &middot; Click Center Card to Inspect</span>
      </div>
    </div>

    <!-- 3. Centered 16:10 Landscape Detail Stage (Opens on card press) -->
    <div id="at-work-detail-drawer" class="at-work-detail-drawer is-hidden" aria-live="polite"></div>

    <!-- 5. Floating Return Button when inspecting card detail or 3D box -->
    <button type="button" id="at-work-back-spiral-btn" class="at-work-back-spiral-btn is-hidden">
      <span>&larr; Back</span>
    </button>

    <!-- 6. Bottom-Left "WHAT ARE YOU LOOKING FOR?" ChatDOM Terminal -->
    <div id="at-chat-wrapper" class="at-chat-wrapper">
      <div id="at-chat-messages" class="at-chat-messages" role="log" aria-live="polite"></div>
      <form id="at-chat-form" class="at-chat-input-form" autocomplete="off">
        <input
          id="at-chat-input"
          type="text"
          maxlength="120"
          class="at-chat-input"
          placeholder="ASK ME ANYTHING..."
          aria-label="Ask about any MediQ product or filter"
        />
      </form>
    </div>
  `;

  // References
  const bgDustCanvas = document.getElementById('at-work-bg-dust-canvas');
  const viewportEl = document.getElementById('at-work-viewport');
  const warpMountEl = document.getElementById('at-work-warp-mount');
  const detailDrawerEl = document.getElementById('at-work-detail-drawer');
  const kickerEl = document.getElementById('at-work-kicker');
  const counterCurEl = document.getElementById('at-work-counter-cur');
  const counterTotEl = document.getElementById('at-work-counter-tot');
  const backSpiralBtn = document.getElementById('at-work-back-spiral-btn');
  const chatMessages = document.getElementById('at-chat-messages');
  const chatForm = document.getElementById('at-chat-form');
  const chatInput = document.getElementById('at-chat-input');

  // State
  let activeSubpage = 0;
  let currentFilter = 'all';
  let visibleItems = [];
  let detailMode = false;
  let box3dMode = false;
  let activeDetailItem = null;
  let filterTransitioning = false;
  let isStageVisible = false;

  // ============================================================================
  // 1. LIGHTWEIGHT DIAGONAL DUST STREAKS (Visibility-gated; 0 CPU off-screen)
  // ============================================================================
  const bgCtx = bgDustCanvas ? bgDustCanvas.getContext('2d') : null;
  let vw = window.innerWidth;
  let vh = window.innerHeight;
  let vdpr = 1;

  function resizeCanvases() {
    if (!host || host.classList.contains('is-hidden')) return;
    vdpr = 1;
    vw = host.clientWidth || prodSec.clientWidth || window.innerWidth;
    vh = host.clientHeight || (prodSec.clientHeight - 128) || (window.innerHeight - 128);
    if (bgDustCanvas) {
      bgDustCanvas.width = Math.max(1, Math.floor(vw * vdpr));
      bgDustCanvas.height = Math.max(1, Math.floor(vh * vdpr));
      bgDustCanvas.style.width = vw + 'px';
      bgDustCanvas.style.height = vh + 'px';
    }
  }
  window.addEventListener('resize', resizeCanvases, { passive: true });

  const DUST_COUNT = 52;
  const dustStreaks = Array.from({ length: DUST_COUNT }, () => {
    const alpha = 0.08 + Math.random() * 0.24;
    return {
      x: Math.random(),
      y: Math.random(),
      len: 8 + Math.random() * 20,
      speed: 0.025 + Math.random() * 0.048,
      alpha,
      strokeStyle: `rgba(210, 225, 255, ${alpha.toFixed(3)})`,
      size: 0.8 + Math.random() * 1.3
    };
  });

  let dustRafId = 0;
  let lastDustTs = 0;
  function stopDust() {
    if (dustRafId) {
      cancelAnimationFrame(dustRafId);
      dustRafId = 0;
    }
    lastDustTs = 0;
  }
  function shouldRunDust() {
    return false;
  }
  if (bgCtx) {
    bgCtx.setTransform(1, 0, 0, 1, 0, 0);
    bgCtx.clearRect(0, 0, vw, vh);
  }
  function drawDustFrame(now) {
    dustRafId = 0;
  }
  function kickDust() {
    stopDust();
    if (bgCtx) {
      bgCtx.setTransform(1, 0, 0, 1, 0, 0);
      bgCtx.clearRect(0, 0, vw, vh);
    }
  }

  function notifyProductsStageChange() {
    window.dispatchEvent(new CustomEvent('mediq:products-stage-change', {
      detail: {
        activeSubpage,
        detailMode,
        box3dMode,
        spiralCovering: prodSec.classList.contains('at-spiral-active')
      }
    }));
  }

  if ('IntersectionObserver' in window) {
    const stageIo = new IntersectionObserver((entries) => {
      isStageVisible = entries.some((en) => en.isIntersecting);
      if (isStageVisible) kickDust();
      else stopDust();
      notifyProductsStageChange();
    }, { rootMargin: '120px 0px', threshold: 0.01 });
    stageIo.observe(prodSec);
  } else {
    isStageVisible = true;
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopDust();
    else kickDust();
  });

  const SUBNAV_ITEMS = [
    { label: 'OVERVIEW', slide: 0 },
    { label: 'OPHTHALMOLOGY \u00B7 IOLS', slide: 1 },
    { label: 'OPHTHALMIC OVDS', slide: 2 },
    { label: 'FUTURE PORTFOLIO', slide: 3 },
    { label: 'PRODUCT CATALOGS', slide: 4 }
  ];

  function clearChatMessages() {
    if (!chatMessages) return;
    Array.from(chatMessages.children).forEach((child) => {
      if (child._scrambleIv) clearInterval(child._scrambleIv);
      if (child._scrambleTimer) clearTimeout(child._scrambleTimer);
    });
    chatMessages.innerHTML = '';
    chatMessages.dataset.menuMode = '';
  }

  function appendChatLine(tag, className, text, opts = {}) {
    if (!chatMessages) return null;
    const el = document.createElement(tag);
    el.className = className;
    if (opts.color) el.style.color = opts.color;
    if (opts.href) el.setAttribute('href', opts.href);
    if (opts.slug) el.setAttribute('data-filter-slug', opts.slug);
    if (typeof opts.slide === 'number') el.setAttribute('data-subnav-slide', String(opts.slide));

    chatMessages.insertBefore(el, chatMessages.firstChild);

    if (opts.animate !== false) {
      animateScrambleElement(el, text, opts.duration || 560, opts.delay || 0, opts.onDone);
    } else {
      el.textContent = text;
    }
    return el;
  }

  function renderSpiralChatMenu(subpageIdx, forceRescramble = false) {
    if (!chatMessages) return;

    // If the sub-navbar menu is already rendered in ChatDOM, simply update the active highlight smoothly
    if (!forceRescramble && chatMessages.dataset.menuMode === 'subnav') {
      chatMessages.querySelectorAll('[data-subnav-slide]').forEach((a) => {
        const sIdx = Number(a.getAttribute('data-subnav-slide'));
        a.classList.toggle('active', sIdx === subpageIdx);
      });
      return;
    }

    clearChatMessages();
    chatMessages.dataset.menuMode = 'subnav';

    appendChatLine('p', 'at-chat-line at-chat-prompt', 'WHAT ARE YOU LOOKING FOR?', {
      color: '#f4f4f4',
      duration: 480,
      delay: 30
    });

    SUBNAV_ITEMS.forEach((navItem, idx) => {
      const isAct = navItem.slide === subpageIdx;
      const a = appendChatLine(
        'a',
        'at-chat-line at-chat-filter' + (isAct ? ' active' : ''),
        `-> ${navItem.label}`,
        {
          slide: navItem.slide,
          duration: 580,
          delay: 90 + idx * 80
        }
      );
      if (a) {
        a.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          if (detailMode || box3dMode) {
            exitDetailMode(false);
          }
          if (navItem.slide === 0) {
            if (typeof window.goToProductSlide === 'function') {
              window.goToProductSlide(0);
            }
            return;
          }
          if (navItem.slide === activeSubpage && currentFilter === 'all') {
            buildHelixCards(visibleItems, 0);
            return;
          }
          if (typeof window.goToProductSlide === 'function') {
            window.goToProductSlide(navItem.slide);
          } else {
            window.__activateProductsActiveTheory(navItem.slide);
          }
        });
      }
    });
  }

  // Detail Mode Chat Brief (Exact 00:11 - 00:15 layout in video)
  function renderDetailChatBrief(item) {
    clearChatMessages();

    appendChatLine('p', 'at-chat-line at-chat-prompt', item.title.replace(/\n/g, ' '), {
      color: '#ffffff',
      duration: 440,
      delay: 20
    });

    appendChatLine('p', 'at-chat-line', item.kicker, {
      color: item.accent || '#f43f5e',
      duration: 540,
      delay: 140
    });

    appendChatLine('p', 'at-chat-line', item.desc, {
      color: '#d4dce8',
      duration: 720,
      delay: 280
    });

    const closeLink = appendChatLine('a', 'at-chat-line at-chat-close', '<- CLOSE', {
      duration: 460,
      delay: 520
    });
    if (closeLink) {
      closeLink.addEventListener('click', (e) => {
        e.preventDefault();
        exitDetailMode(true);
      });
    }
  }

  // Handle "ASK ME ANYTHING..." input
  if (chatInput && chatForm) {
    chatInput.addEventListener('focus', () => chatInput.classList.add('extended'));
    chatInput.addEventListener('blur', () => {
      if (!chatInput.value.trim()) chatInput.classList.remove('extended');
    });

    chatForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = (chatInput.value || '').trim();
      if (!q) return;
      chatInput.value = '';

      const userLine = appendChatLine('p', 'at-chat-line at-chat-user blink', `> ${q.toUpperCase()}`, {
        color: '#00ffff',
        duration: 360,
        delay: 0
      });

      const qLower = q.toLowerCase();
      const cat = CATALOG[activeSubpage] || CATALOG[1];
      let bestItem = null;
      let bestScore = 0;

      const scoreItem = (it) => {
        let s = 0;
        if (it.title.toLowerCase().includes(qLower)) s += 6;
        if (it.subtitle.toLowerCase().includes(qLower)) s += 4;
        if (it.desc.toLowerCase().includes(qLower)) s += 3;
        (it.keywords || []).forEach((kw) => {
          if (qLower.includes(kw) || kw.includes(qLower)) s += 5;
        });
        return s;
      };

      cat.items.forEach((it) => {
        const sc = scoreItem(it);
        if (sc > bestScore) {
          bestScore = sc;
          bestItem = it;
        }
      });

      if (!bestItem) bestItem = visibleItems[0] || cat.items[0];

      setTimeout(() => {
        if (userLine) userLine.classList.remove('blink');
        if (detailMode || box3dMode) exitDetailMode(false);

        const idx = visibleItems.findIndex((x) => x.id === bestItem.id);
        if (idx >= 0) {
          // warp carousel index synced
        } else {
          applyFilter('all', bestItem.id);
        }

        appendChatLine(
          'p',
          'at-chat-line',
          `MATCHED: ${bestItem.title.replace(/\n/g, ' ')} (${bestItem.code})`,
          { color: '#ffffff', duration: 520, delay: 40 }
        );

        const openMatch = appendChatLine(
          'a',
          'at-chat-line at-chat-action active',
          `-> OPEN ${bestItem.title.replace(/\n/g, ' ')}`,
          { duration: 480, delay: 180 }
        );
        if (openMatch) {
          openMatch.addEventListener('click', (ev) => {
            ev.preventDefault();
            enterDetailMode(bestItem);
          });
        }
      }, 380);
    });
  }

  // ============================================================================
  // 3. WARP CAROUSEL CARD MAPPING & FILTERING (Mesh matched 1:1 to Box Color)
  // ============================================================================
  const WARP_SPECS = {
    'rayone-galaxy': { value: '0%', unit: '', detail: 'ring', preset: 'obsidian' },
    'rayone-galaxy-toric': { value: '0%', unit: '', detail: 'ring', preset: 'pearl' },
    'rayone-emv': { value: '1.5', unit: 'D', detail: 'slider', labels: ['Monofocal', 'Binocular EDoF'], preset: 'magenta' },
    'rayone-trifocal': { value: '89', unit: '%', detail: 'ring', preset: 'cerulean' },
    'rayone-trifocal-toric': { value: '1.8', unit: '°', detail: 'cross', labels: ['AVH', 'Haptic', 'Toric'], preset: 'cobalt' },
    'rayone-aspheric': { value: '1.65', unit: 'mm', detail: 'wave', preset: 'plum' },
    'rayone-emv-toric': { value: '1.5', unit: 'D', detail: 'ring', preset: 'orange' },
    'sulcoflex-aspheric': { value: '6.5', unit: 'mm', detail: 'cross', labels: ['Sulcus', 'Aspheric', '10°'], preset: 'aubergine' },
    'ophteis-adaptive-pro': { value: '4.0', unit: '%', detail: 'slider', labels: ['Sorbitol', 'Adaptive'], preset: 'lavender' },
    'ophteis-cohesive': { value: '1.1', unit: 'ml', detail: 'ring', preset: 'cerulean' },
    'ophteis-dispersive': { value: '02', unit: '', detail: 'cross', labels: ['Coat', 'Shield', 'Phaco'], preset: 'marigold' },
    'aeon-protect': { value: '0.3', unit: '%', detail: 'slider', labels: ['NaHA', 'SCO™ PF'], preset: 'emerald' },
    'aeon-protect-plus': { value: '0.3', unit: '%', detail: 'wave', preset: 'gold' },
    'aeon-repair': { value: '0.15', unit: '%', detail: 'ring', preset: 'amethyst' },
    'future-medical-devices': { value: '01', unit: '', detail: 'slider', labels: ['Devices', 'Surgical'], preset: 'magenta' },
    'future-pharmaceuticals': { value: '02', unit: '', detail: 'cross', labels: ['FDA', 'Pipeline', 'PH'], preset: 'gold' },
    'future-diagnostics': { value: '03', unit: '', detail: 'ring', preset: 'cobalt' },
    'future-hospital-equipment': { value: '04', unit: '', detail: 'wave', preset: 'plum' },
    'cat-rayone-compendium': { value: '12', unit: 'p', detail: 'slider', labels: ['RayOne', 'Brochure'], preset: 'magenta' },
    'cat-emv-monograph': { value: '1.5', unit: 'D', detail: 'cross', labels: ['Defocus', 'EMV', 'Study'], preset: 'cerulean' },
    'cat-ophteis-dossier': { value: '03', unit: '', detail: 'ring', preset: 'cerulean' },
    'cat-aeon-protocol': { value: '04', unit: '', detail: 'wave', preset: 'gold' }
  };
  const PRESET_ORDER = ['magenta', 'cerulean', 'cobalt', 'plum', 'orange', 'aubergine'];

  function toWarpCard(item, idx) {
    const presets = window.MEDIQ_WARP_MESH_PRESETS || {};
    const spec = WARP_SPECS[item.id] || {};
    const pKey = spec.preset || PRESET_ORDER[idx % PRESET_ORDER.length];
    const p = presets[pKey] || presets.cyan || {};
    const titleLines = item.title.includes('\n') ? item.title : item.title.replace(/\s+/, '\n');
    const shortBadge = (item.badge || '').split('·')[0].trim();
    const has3dBox = item.detailSlide === 1 || item.detailSlide === 2;
    return {
      title: titleLines,
      value: spec.value || String(idx + 1).padStart(2, '0'),
      unit: spec.unit !== undefined ? spec.unit : '',
      footer: 'Explore more →',
      ctaPrimary: item.openBrochure ? 'Open Brochure' : (has3dBox ? 'Explore 3D Box' : 'Inquire'),
      codeTag: item.code || '',
      image: item.packshot || '',
      mesh: p.mesh,
      numeral: p.numeral,
      glow: p.glow || item.accent,
      accent: p.accent || item.accent,
      lightCard: !!p.lightCard,
      detail: spec.detail || ['slider', 'cross', 'ring', 'wave'][idx % 4],
      labels: spec.labels || ['MediQ', 'in', 'out'],
      itemRef: item
    };
  }

  function openProductInquiry(it) {
    if (!it) return;
    if ((detailMode || box3dMode) && typeof exitDetailMode === 'function') {
      exitDetailMode(false);
    }
    const cleanTitle = (it.title || '').replace(/\n/g, ' ').replace(/\s+/g, ' ').trim();
    const codePart = it.code ? ` (${it.code})` : '';
    const preferredTopic = 'IOL portfolio';
    const topicBtn = document.querySelector(`#contact-topic-pills button[data-contact-topic="${preferredTopic}"]`);
    if (topicBtn) topicBtn.click();
    const prodSel = document.getElementById('inq-product');
    if (prodSel && prodSel.options && cleanTitle) {
      const titleLow = cleanTitle.toLowerCase();
      let matchedVal = '';
      for (let i = 0; i < prodSel.options.length; i++) {
        const optVal = prodSel.options[i].value || '';
        const optLow = optVal.toLowerCase();
        if (optLow.includes(titleLow) || (titleLow.includes('trifocal') && optLow.includes('trifocal')) || (titleLow.includes('aspheric') && optLow.includes('aspheric')) || (titleLow.includes('hydrophobic') && optLow.includes('hydrophobic')) || (titleLow.includes('sulcoflex') && optLow.includes('sulcoflex')) || (titleLow.includes('ophteis') && optLow.includes('ophteis')) || (titleLow.includes('aeon') && optLow.includes('aeon'))) {
          matchedVal = optVal;
          break;
        }
      }
      if (matchedVal) {
        prodSel.value = matchedVal;
        prodSel.dispatchEvent(new Event('change'));
      }
    }
    const subj = document.getElementById('inq-subject');
    if (subj) {
      subj.value = `Product Inquiry: ${cleanTitle}${codePart}`;
    }
    const msg = document.getElementById('inq-message');
    if (msg && (!msg.value.trim() || msg.value.startsWith('I would like to inquire about '))) {
      msg.value = `I would like to inquire about ${cleanTitle}${codePart}.`;
    }
    if (typeof window.navigateToSection === 'function') {
      window.navigateToSection('#contact');
    } else {
      if (typeof window.goToProductSlide === 'function') window.goToProductSlide(0);
      if (typeof window.__unlockOuterPageScroll === 'function') window.__unlockOuterPageScroll({ skipRestore: true });
      const contactSec = document.getElementById('contact');
      if (contactSec) contactSec.scrollIntoView({ behavior: 'smooth' });
    }
    if (msg && window.innerWidth >= 1024) {
      setTimeout(() => { try { msg.focus({ preventScroll: true }); } catch (_) {} }, 600);
    }
  }

  let warpCtrl = null;
  function ensureWarpCarousel() {
    if (warpCtrl || !warpMountEl || typeof window.createMediqWarpCarousel !== 'function') return warpCtrl;
    warpCtrl = window.createMediqWarpCarousel({
      container: warpMountEl,
      interval: 4.2,
      step: 1,
      warp: 0,
      onIndexChange(frontIdx, card) {
        if (counterCurEl) {
          counterCurEl.textContent = String((frontIdx || 0) + 1).padStart(2, '0');
        }
        const it = card && card.itemRef;
        if (it && !detailMode) {
          const acc = (card && (card.glow || card.accent)) || it.accent || '#2c7cb0';
          host.style.setProperty('--at-stage-accent', acc);
          host.style.setProperty('--at-stage-glow', `${acc}26`);
        }
      },
      onFrontClick(card) {
        const it = card && card.itemRef;
        if (it) enterDetailMode(it);
      },
      onInquireClick(card) {
        openProductInquiry(card && card.itemRef);
      }
    });
    return warpCtrl;
  }

  let helixBuildSeq = 0;
  function buildHelixCards(items, focusIndex) {
    helixBuildSeq += 1;
    if (counterTotEl) {
      counterTotEl.textContent = String(items.length).padStart(2, '0');
    }
    const ctrl = ensureWarpCarousel();
    if (ctrl) {
      const warpCards = items.map((item, idx) => toWarpCard(item, idx));
      ctrl.setCards(warpCards, focusIndex || 0);
      ctrl.setPaused(activeSubpage === 0 || detailMode || box3dMode);
    }
  }

  function applyFilter(slug, focusItemId) {
    if (filterTransitioning) return;
    const cat = CATALOG[activeSubpage];
    if (!cat) return;

    currentFilter = slug || 'all';
    if (chatMessages) {
      chatMessages.querySelectorAll('.at-chat-filter').forEach((a) => {
        a.classList.toggle('active', a.getAttribute('data-filter-slug') === currentFilter);
      });
    }

    const nextItems = currentFilter === 'all'
      ? cat.items.slice()
      : cat.items.filter((it) => (it.tags || []).includes(currentFilter));

    filterTransitioning = true;
    visibleItems = nextItems.length ? nextItems : cat.items.slice();
    let nextIdx = 0;
    if (focusItemId) {
      const found = visibleItems.findIndex((x) => x.id === focusItemId);
      if (found >= 0) nextIdx = found;
    }
    buildHelixCards(visibleItems, nextIdx);
    setTimeout(() => { filterTransitioning = false; }, 120);
  }

  // 4. CENTERED 16:10 LANDSCAPE DETAIL SHOWCASE (00:11 - 00:15 "DAY 1 CLUB" STYLE)
  // ============================================================================
  function escapeHtmlAttr(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function renderCenteredDetailShowcase(item) {
    if (!detailDrawerEl || !item) return;
    const has3dBox = item.detailSlide === 1 || item.detailSlide === 2;
    const ctaLabel = item.openBrochure
      ? 'OPEN CLINICAL BROCHURE'
      : has3dBox
      ? 'EXPLORE 3D BOX'
      : 'INQUIRE / REQUEST SPEC';

    const cleanTitle = String(item.title || '').replace(/\n/g, ' ');
    const embossWords = String(item.emboss || cleanTitle).split(' ');
    const embossRepeated = Array.from({ length: 9 }, (_, i) => embossWords[i % embossWords.length]).join(' ');
    const safePackshot = /^(?:assets\/|https:\/\/)/.test(String(item.packshot || '')) ? escapeHtmlAttr(item.packshot) : '';

    detailDrawerEl.innerHTML = `
      <div class="at-detail-showcase-frame">
        <!-- Giant Matte-Black 3D Embossed Background Letters (00:12 - 00:15 in video) -->
        <div class="at-detail-embossed-bg" aria-hidden="true">${escapeHtmlAttr(embossRepeated)}</div>

        <!-- Center Hero Lockup (Packshot + Giant Display Title + Subtitle + Pill CTA) -->
        <div class="at-detail-hero-center">
          <img
            src="${safePackshot}"
            alt="${escapeHtmlAttr(cleanTitle)}"
            class="at-detail-packshot-float"
            draggable="false"
          />
          <h2 class="at-detail-giant-title">${escapeHtmlAttr(cleanTitle)}</h2>
          <p class="at-detail-sub-question">${escapeHtmlAttr(item.subtitle || '')}</p>
          <button type="button" id="at-detail-primary-cta" class="at-detail-prove-btn">
            <span>${escapeHtmlAttr(ctaLabel)}</span>
          </button>
        </div>

        <!-- Bottom Partner & Regulatory Credits Bar (00:14 - 00:15 in video) -->
        <div class="at-detail-footer-bar">
          <span>RAYNER UK EXCLUSIVE</span>
          <span>SUBJECT TO APPLICABLE PH FDA AUTHORIZATIONS</span>
          <span>MEDIQ OPHTHALMIC DISTRIBUTION</span>
        </div>
      </div>
    `;

    detailDrawerEl.classList.remove('is-hidden');

    const ctaBtn = document.getElementById('at-detail-primary-cta');
    if (ctaBtn) {
      ctaBtn.addEventListener('click', () => {
        if (item.openBrochure) {
          const openBtn = document.getElementById('open-brochure-modal');
          if (openBtn) openBtn.click();
          return;
        }
        if (has3dBox) {
          enter3dBoxInspectMode(item);
        } else {
          openProductInquiry(item);
        }
      });
    }
  }

  let stageActivatedAt = 0;
  let lastBuiltSubpage = 0;
  let pendingDirectOpen = null;

  function enterDetailMode(item, opts) {
    if (!item) return;
    if (!(opts && opts.force) && performance.now() - stageActivatedAt < 380) return;
    if (item.openBrochure) {
      const openBtn = document.getElementById('open-brochure-modal');
      if (openBtn) openBtn.click();
      return;
    }
    const has3dBox = item.detailSlide === 1 || item.detailSlide === 2;
    if (has3dBox) {
      activeDetailItem = item;
      enter3dBoxInspectMode(item);
      return;
    }
    openProductInquiry(item);
  }

  // Optional deeper zoom into the full 360° rotatable 3D box stage on Slides 1 & 2
  function enter3dBoxInspectMode(item) {
    box3dMode = true;
    stopDust();
    host.classList.add('is-3d-box-mode');
    prodSec.classList.remove('at-spiral-active');
    if (detailDrawerEl) detailDrawerEl.classList.add('is-hidden');
    if (backSpiralBtn) backSpiralBtn.classList.remove('is-hidden');
    notifyProductsStageChange();

    if (item.detailSlide === 1 && typeof item.iolStage === 'number') {
      if (typeof window.jumpIolStage === 'function') window.jumpIolStage(item.iolStage);
    } else if (item.detailSlide === 2) {
      if (typeof item.medStage === 'number' && typeof window.jumpMedSuppliesStage === 'function') {
        window.jumpMedSuppliesStage(item.medStage, { instant: true });
      }
      if (typeof item.ophteisIdx === 'number' && typeof window.selectOphteisTab === 'function') {
        window.selectOphteisTab(item.ophteisIdx);
      }
      if (typeof item.aeonIdx === 'number' && typeof window.selectAeonTab === 'function') {
        window.selectAeonTab(item.aeonIdx);
      }
    }
  }

  function exitDetailMode(restoreChat = true) {
    if (!detailMode && !box3dMode) return;
    const prevDetailItem = activeDetailItem;
    detailMode = false;
    box3dMode = false;
    activeDetailItem = null;

    host.classList.remove('is-detail-mode', 'is-3d-box-mode');
    if (window.MediqIolInjector3D && typeof window.MediqIolInjector3D.unmount === 'function') {
      window.MediqIolInjector3D.unmount();
    }
    document.querySelectorAll('.sv-scene[data-view="injector"]').forEach((sc) => {
      sc.setAttribute('data-view', 'front');
      sc.querySelectorAll('.sv-box-btn').forEach((b) => b.setAttribute('aria-pressed', 'false'));
      const inj = sc.querySelector('.sv-injector-stage');
      if (inj) inj.setAttribute('aria-hidden', 'true');
    });
    if (detailDrawerEl) detailDrawerEl.classList.add('is-hidden');
    if (activeSubpage >= 1) {
      prodSec.classList.add('at-spiral-active');
    }
    if (backSpiralBtn) backSpiralBtn.classList.add('is-hidden');
    if (activeSubpage >= 1 && activeSubpage !== 3 && activeSubpage !== 4 && CATALOG[activeSubpage]) {
      if (!warpCtrl || lastBuiltSubpage !== activeSubpage) {
        const sub = activeSubpage;
        const cat = CATALOG[sub];
        const items = visibleItems && visibleItems.length ? visibleItems : cat.items.slice();
        const focusIdx = prevDetailItem ? Math.max(0, items.findIndex((it) => it.id === prevDetailItem.id)) : 0;
        lastBuiltSubpage = sub;
        requestAnimationFrame(() => {
          if (activeSubpage === sub && !detailMode && !box3dMode) {
            resizeCanvases();
            buildHelixCards(items, focusIdx);
          }
        });
      } else {
        warpCtrl.setPaused(false);
      }
    } else if (warpCtrl) {
      warpCtrl.setPaused(true);
    }
    kickDust();
    notifyProductsStageChange();

    if (restoreChat) {
      renderSpiralChatMenu(activeSubpage);
    }
  }

  if (backSpiralBtn) {
    backSpiralBtn.addEventListener('click', () => exitDetailMode(true));
  }

  if (detailDrawerEl) {
    detailDrawerEl.addEventListener('click', (e) => {
      if (e.target === detailDrawerEl) {
        exitDetailMode(true);
      }
    });
  }

  function applyWheelImpulse(deltaY) {
    if (warpCtrl) warpCtrl.wheel(deltaY);
  }

  host.addEventListener('wheel', (e) => {
    if (activeSubpage === 0 || box3dMode) return;
    if (detailMode) {
      e.preventDefault();
      return;
    }
    if (Math.abs(e.deltaY) < 2) return;
    e.preventDefault();
    e.stopPropagation();
    applyWheelImpulse(e.deltaY);
  }, { passive: false });

  window.addEventListener('keydown', (e) => {
    if (activeSubpage === 0) return;
    if (e.key === 'Escape' && (detailMode || box3dMode)) {
      exitDetailMode(true);
    } else if (!detailMode && !box3dMode && warpCtrl) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        e.preventDefault();
        warpCtrl.step(1);
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        e.preventDefault();
        warpCtrl.step(-1);
      } else if (e.key === 'Enter' && document.activeElement !== chatInput) {
        e.preventDefault();
        warpCtrl.openFront();
      }
    }
  });

  // 6. SUBPAGE HOOKS, IDLE PACKSHOT PRELOAD & SELF-HEALING ACTIVATION
  // ============================================================================
  let prewarmedSubpage = 0;

  function preloadAllCatalogPackshots() {
    const urls = [];
    const seen = new Set();
    [1, 2, 4].forEach((k) => {
      const cat = CATALOG[k];
      if (!cat || !cat.items) return;
      cat.items.forEach((it) => {
        if (it.packshot && !seen.has(it.packshot)) {
          seen.add(it.packshot);
          urls.push(it.packshot);
        }
      });
    });
    if (typeof window.__mediqWarpPreloadImages === 'function') {
      window.__mediqWarpPreloadImages(urls);
    } else {
      urls.forEach((src) => {
        const pre = new Image();
        pre.decoding = 'async';
        pre.src = src;
      });
    }
  }

  function prewarmWarpStage() {
    if (warpCtrl || activeSubpage !== 0 || !warpMountEl) return;
    const cat = CATALOG[1];
    if (!cat || !cat.items) return;
    resizeCanvases();
    const ctrl = ensureWarpCarousel();
    if (ctrl) {
      const items = cat.items.slice();
      visibleItems = items;
      ctrl.setCards(items.map((item, idx) => toWarpCard(item, idx)), 0);
      ctrl.setPaused(true);
      prewarmedSubpage = 1;
    }
  }

  function schedulePrewarm() {
    // Never compile WebGL2 / upload textures automatically on scroll — keeps About <-> Products <-> Brands at 60fps.
    // Packshot images preload lazily in the background; WebGL2 prewarms on explicit hover/focus of "View Products".
    if (typeof window.requestIdleCallback === 'function') {
      window.requestIdleCallback(() => {
        if (activeSubpage === 0) preloadAllCatalogPackshots();
      }, { timeout: 2600 });
    } else {
      setTimeout(() => {
        if (activeSubpage === 0) preloadAllCatalogPackshots();
      }, 900);
    }
  }

  // Instant hover/focus prewarm on "View Products" CTA and Products nav triggers
  const triggerHoverPrewarm = () => {
    preloadAllCatalogPackshots();
    if (!warpCtrl && activeSubpage === 0) {
      prewarmWarpStage();
    }
  };
  if (prodSec) {
    prodSec.querySelectorAll('.mq-zen-btn, [data-prod-pill]').forEach((btn) => {
      btn.addEventListener('pointerenter', triggerHoverPrewarm, { once: true, passive: true });
      btn.addEventListener('focus', triggerHoverPrewarm, { once: true, passive: true });
    });
  }
  const navProductsLink = document.getElementById('nav-products');
  if (navProductsLink) {
    navProductsLink.addEventListener('pointerenter', triggerHoverPrewarm, { once: true, passive: true });
  }

  if (typeof IntersectionObserver !== 'undefined' && prodSec) {
    let prewarmScheduled = false;
    const preIo = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting && e.intersectionRatio >= 0.6) && !prewarmScheduled) {
        prewarmScheduled = true;
        preIo.disconnect();
        schedulePrewarm();
      }
    }, { rootMargin: '0px', threshold: [0.6] });
    preIo.observe(prodSec);
  }

  window.__activateProductsActiveTheory = function(slideIdx) {
    const idx = Number(slideIdx) || 0;
    if (
      idx >= 1 &&
      idx !== 3 &&
      idx !== 4 &&
      idx === activeSubpage &&
      currentFilter === 'all' &&
      !detailMode &&
      !box3dMode &&
      !host.classList.contains('is-hidden')
    ) {
      if (warpCtrl) warpCtrl.setPaused(false);
      kickDust();
      return;
    }
    activeSubpage = idx;
    if (idx >= 1 && idx !== 3 && idx !== 4 && CATALOG[idx]) {
      const cat = CATALOG[idx];
      currentFilter = 'all';
      visibleItems = cat.items.slice();
      detailMode = false;
      box3dMode = false;
      activeDetailItem = null;

      prodSec.classList.add('at-spiral-active');
      host.classList.remove('is-hidden', 'is-detail-mode', 'is-3d-box-mode');
      stageActivatedAt = performance.now();
      if (detailDrawerEl) detailDrawerEl.classList.add('is-hidden');
      if (backSpiralBtn) backSpiralBtn.classList.add('is-hidden');
      if (kickerEl) kickerEl.textContent = cat.subpageTitle;

      resizeCanvases();
      // If navigating directly to a specific product's 3D box (e.g. from global search),
      // skip synchronous WebGL2 helix texture compilation and jump straight into the 3D box view.
      if (pendingDirectOpen && pendingDirectOpen.subpageIdx === idx && pendingDirectOpen.item) {
        const targetItem = pendingDirectOpen.item;
        pendingDirectOpen = null;
        if (warpCtrl) warpCtrl.setPaused(true);
        renderSpiralChatMenu(idx);
        enterDetailMode(targetItem, { force: true });
        return;
      }

      if (idx === 1 && prewarmedSubpage === 1 && warpCtrl) {
        prewarmedSubpage = 0;
        lastBuiltSubpage = 1;
        if (counterTotEl) counterTotEl.textContent = String(visibleItems.length).padStart(2, '0');
        warpCtrl.setPaused(false);
        if (typeof warpCtrl.replayIntro === 'function') warpCtrl.replayIntro(0);
      } else if (warpCtrl) {
        prewarmedSubpage = 0;
        lastBuiltSubpage = idx;
        buildHelixCards(visibleItems, 0);
      } else {
        prewarmedSubpage = 0;
        lastBuiltSubpage = idx;
        const seq = helixBuildSeq;
        requestAnimationFrame(() => {
          if (seq === helixBuildSeq && activeSubpage === idx && !detailMode && !box3dMode) {
            buildHelixCards(visibleItems, 0);
          }
        });
      }
      renderSpiralChatMenu(idx);
      kickDust();
      notifyProductsStageChange();
    } else {
      pendingDirectOpen = null;
      prodSec.classList.remove('at-spiral-active');
      host.classList.add('is-hidden');
      if (detailDrawerEl) detailDrawerEl.classList.add('is-hidden');
      detailMode = false;
      box3dMode = false;
      stopDust();
      if (warpCtrl) warpCtrl.setPaused(true);
      notifyProductsStageChange();
    }
  };

  window.__openProductCatalogItem = function(subpageIdx, itemId) {
    const idx = Number(subpageIdx) || 1;
    const cat = CATALOG[idx];
    const targetItem = (cat && itemId)
      ? cat.items.find((it) => it.id === itemId) || null
      : null;

    if (targetItem) {
      pendingDirectOpen = { subpageIdx: idx, item: targetItem };
    } else {
      pendingDirectOpen = null;
    }

    if (typeof window.goToProductSlide === 'function') {
      window.goToProductSlide(idx);
    } else {
      window.__activateProductsActiveTheory(idx);
    }

    // If we were already on the same subpage (so goToProductSlide did not re-enter __activate),
    // jump straight to the requested product without rebuilding the WebGL helix.
    if (pendingDirectOpen && pendingDirectOpen.item) {
      const directItem = pendingDirectOpen.item;
      pendingDirectOpen = null;
      if (warpCtrl) warpCtrl.setPaused(true);
      enterDetailMode(directItem, { force: true });
    }
  };

  window.__onProductsActiveTheoryWheel = function(deltaY) {
    if (activeSubpage === 0) return false;
    if (box3dMode) return false;
    if (detailMode) return true;

    applyWheelImpulse(deltaY);
    return true;
  };

  window.__isProductsActiveTheoryDetailMode = function() {
    return box3dMode;
  };

  function bindGoToProductSlideWrapper() {
    if (typeof window.goToProductSlide === 'function' && !window.goToProductSlide.__atWrapped) {
      const origFn = window.goToProductSlide;
      const wrapped = function(idx) {
        const res = origFn.apply(this, arguments);
        const nextIdx = Number(idx) || 0;
        if (activeSubpage !== nextIdx) {
          window.__activateProductsActiveTheory(nextIdx);
        }
        return res;
      };
      wrapped.__atWrapped = true;
      window.goToProductSlide = wrapped;
    }
  }
  bindGoToProductSlideWrapper();
  setTimeout(bindGoToProductSlideWrapper, 250);
  setTimeout(bindGoToProductSlideWrapper, 1000);

  const productSlides = Array.from(prodSec.querySelectorAll('.product-slide'));
  if (productSlides.length && typeof MutationObserver !== 'undefined') {
    const slideObserver = new MutationObserver(() => {
      bindGoToProductSlideWrapper();
      let detectedIdx = 0;
      productSlides.forEach((sl) => {
        const idx = Number(sl.getAttribute('data-product-index') || 0);
        if (idx >= 1 && sl.classList.contains('opacity-100')) {
          detectedIdx = idx;
        }
      });
      if (detectedIdx !== activeSubpage) {
        window.__activateProductsActiveTheory(detectedIdx);
      }
    });
    productSlides.forEach((sl) => {
      slideObserver.observe(sl, { attributes: true, attributeFilter: ['class'] });
    });
  }

  document.querySelectorAll('[data-product-slide]').forEach((link) => {
    link.addEventListener('click', () => {
      const targetIdx = Number(link.getAttribute('data-product-slide') || 0);
      setTimeout(() => {
        if (activeSubpage !== targetIdx) {
          window.__activateProductsActiveTheory(targetIdx);
        }
      }, 60);
    });
  });

  document.querySelectorAll('[data-prod-pill]').forEach((pill) => {
    pill.addEventListener('click', () => {
      const targetIdx = Number(pill.getAttribute('data-prod-pill') || 0);
      setTimeout(() => {
        if (activeSubpage !== targetIdx) {
          window.__activateProductsActiveTheory(targetIdx);
        }
      }, 40);
    });
  });

  if (typeof window.__productsDeckCurrentIndex === 'number' && window.__productsDeckCurrentIndex >= 1) {
    window.__activateProductsActiveTheory(window.__productsDeckCurrentIndex);
  } else {
    productSlides.forEach((sl) => {
      const idx = Number(sl.getAttribute('data-product-index') || 0);
      if (idx >= 1 && sl.classList.contains('opacity-100')) {
        window.__activateProductsActiveTheory(idx);
      }
    });
  }
})();
