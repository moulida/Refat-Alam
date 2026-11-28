import type { HeroSlide } from '../types';

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'einstein',
    topic: 'Physics',
    templateKind: 'einstein',
    kicker: 'refatsweb.com · Physics & Relativity',
    title: 'Albert Einstein & Mass–Energy Equivalence',
    subtitle:
      'How a four-page 1905 paper unified mass and energy, unlocked nuclear physics, and still keeps GPS satellites accurate to the meter.',
    equationPreview: 'E = mc^2',
    imageUrl: '/src/assets/images/hero_einstein_relativity_1795770663976.jpg',
    accent: 'blue',
    ctaLabel: 'Explore Relativity',
    isSeed: true,
  },
  {
    id: 'physics-quantum',
    topic: 'Physics',
    templateKind: 'article',
    kicker: 'refatsweb.com · Physics · Slide 02',
    title: 'Quantum Mechanics & Wave–Particle Duality',
    subtitle:
      'From Max Planck’s energy quanta to Schrödinger’s wave equation—discover how matter behaves simultaneously as particles and probability waves.',
    equationPreview: 'i\\hbar\\frac{\\partial \\psi}{\\partial t} = \\hat{H}\\psi',
    imageUrl: '/src/assets/images/slide_physics_quantum_1795857043564.jpg',
    accent: 'blue',
    ctaLabel: 'Explore Quantum Physics',
    highlights: [
      'De Broglie wavelength links momentum directly to wave interference: λ = h / p.',
      'Born’s probability density |ψ(x,t)|² predicts where electrons appear in atomic orbitals.',
      'Quantum tunneling powers modern flash memory, LEDs, and scanning tunneling microscopes.',
    ],
    articleContent: `At atomic scales, classical trajectories give way to wavefunctions. In 1924, Louis de Broglie proposed that every moving particle with momentum $p$ exhibits a characteristic wavelength:

$$\\lambda = \\frac{h}{p}$$

Two years later, Erwin Schrödinger formulated the non-relativistic wave equation governing how the quantum state $\\psi(\\mathbf{r}, t)$ evolves over time:

$$i\\hbar\\frac{\\partial \\psi}{\\partial t} = \\left(-\\frac{\\hbar^2}{2m}\\nabla^2 + V(\\mathbf{r}, t)\\right)\\psi$$

In double-slit experiments, single electrons fired one by one still accumulate into bright and dark interference fringes—demonstrating that probability amplitudes interfere before a measurement collapses the state.`,
    isSeed: true,
  },
  {
    id: 'physics-thermo',
    topic: 'Physics',
    templateKind: 'article',
    kicker: 'refatsweb.com · Physics · Slide 03',
    title: 'Thermodynamics, Heat Engines & Entropy',
    subtitle:
      'Why energy always flows spontaneously from hot to cold, setting an upper ceiling on engine efficiency and defining the arrow of time.',
    equationPreview: 'S = k_B \\ln \\Omega',
    imageUrl: '/src/assets/images/slide_physics_thermo_1795857043787.jpg',
    accent: 'emerald',
    ctaLabel: 'Explore Thermodynamics',
    highlights: [
      'Carnot efficiency η = 1 - T_cold / T_hot limits every heat engine in the universe.',
      'Boltzmann’s entropy formula S = k_B ln Ω connects macroscopic heat to microscopic states.',
      'The Second Law ΔS_universe ≥ 0 explains irreversibility in physics and computation.',
    ],
    articleContent: `Thermodynamics bridges macroscopic engineering—steam turbines, refrigerators, and rocket propulsion—with statistical mechanics at the molecular scale.

Ludwig Boltzmann carved the statistical definition of entropy onto his gravestone:

$$S = k_B \\ln \\Omega$$

Here $\\Omega$ counts the number of microscopic particle arrangements corresponding to the same macroscopic state. For any reversible heat engine operating between reservoirs at absolute temperatures $T_H$ and $T_C$, Sadi Carnot proved the maximum possible efficiency:

$$\\eta_{\\text{max}} = 1 - \\frac{T_C}{T_H}$$

Even ideal engines must exhaust waste heat to a colder reservoir to satisfy the Second Law of Thermodynamics.`,
    isSeed: true,
  },
  {
    id: 'physics-maxwell',
    topic: 'Physics',
    templateKind: 'article',
    kicker: 'refatsweb.com · Physics · Slide 04',
    title: 'Electromagnetism & Maxwell’s Equations',
    subtitle:
      'Four coupled differential laws unified electricity, magnetism, and light itself into self-propagating transverse electromagnetic waves.',
    equationPreview: '\\nabla \\times \\mathbf{B} = \\mu_0\\mathbf{J} + \\mu_0\\varepsilon_0\\frac{\\partial \\mathbf{E}}{\\partial t}',
    imageUrl: '/src/assets/images/slide_physics_maxwell_1795857043382.jpg',
    accent: 'blue',
    ctaLabel: 'Explore Electromagnetism',
    highlights: [
      'Changing magnetic fields induce electric loops (Faraday’s Law) used in generators.',
      'Maxwell’s displacement current term predicted electromagnetic radio and light waves.',
      'Light speed c = 1 / √(μ₀ε₀) emerged purely from electric and magnetic constants.',
    ],
    articleContent: `In the 1860s, James Clerk Maxwell synthesized Gauss’s laws, Faraday’s induction law, and Ampère’s circuital law by adding a single crucial term—the **displacement current**.

In free space ($\\rho = 0, \\mathbf{J} = \\mathbf{0}$), combining Faraday’s and Ampère–Maxwell’s curl equations yields the electromagnetic wave equation:

$$\\nabla^2 \\mathbf{E} = \\mu_0 \\varepsilon_0 \\frac{\\partial^2 \\mathbf{E}}{\\partial t^2}$$

Comparing this directly to a classical wave equation revealed the propagation speed:

$$c = \\frac{1}{\\sqrt{\\mu_0 \\varepsilon_0}} \\approx 2.998 \\times 10^8\\text{ m/s}$$

Radio, Wi-Fi, fiber optics, X-rays, and visible starlight are all manifestations of this single unified field theory.`,
    isSeed: true,
  },
  {
    id: 'physics-blackhole',
    topic: 'Physics',
    templateKind: 'article',
    kicker: 'refatsweb.com · Physics · Slide 05',
    title: 'Astrophysics & Schwarzschild Event Horizons',
    subtitle:
      'When stellar mass collapses inside its gravitational radius, spacetime curvature traps light and stretches time to a standstill for distant observers.',
    equationPreview: 'R_s = \\frac{2GM}{c^2}',
    imageUrl: '/src/assets/images/slide_physics_blackhole_1795857043623.jpg',
    accent: 'emerald',
    ctaLabel: 'Explore Astrophysics',
    highlights: [
      'A star compressed below its Schwarzschild radius R_s = 2GM/c² forms an event horizon.',
      'Earth’s Schwarzschild radius is just ~8.9 millimeters—smaller than a marble.',
      'Hawking radiation predicts black holes slowly emit thermal quanta at quantum boundaries.',
    ],
    articleContent: `In 1916, Karl Schwarzschild solved Einstein’s field equations around a spherical mass $M$, discovering a critical boundary where escape velocity reaches the speed of light:

$$R_s = \\frac{2GM}{c^2}$$

Near the horizon $r \\to R_s$, gravitational time dilation slows proper time $\\tau$ relative to coordinate time $t$ far away:

$$d\\tau = \\sqrt{1 - \\frac{R_s}{r}}\\,dt$$

The Event Horizon Telescope’s interferometric images of M87* and Sagittarius A* directly confirmed light-bending photon rings predicted by general relativity.`,
    isSeed: true,
  },
  {
    id: 'islamic-faith-discovery',
    topic: 'Islamic Corner',
    templateKind: 'article',
    kicker: 'refatsweb.com · Islamic Corner · Featured',
    title: 'Where Faith Meets Mathematics & Discovery',
    subtitle:
      'From calculating precise Qibla directions and prayer times using spherical trigonometry to inventing algebra and experimental optics, Muslim scholars showed that reason and revelation flourish together.',
    equationPreview: '\\sin c = \\sin a \\sin B',
    imageUrl: '/src/assets/images/post_islamic_golden_age_1795775686241.jpg',
    accent: 'emerald',
    ctaLabel: 'Explore Faith & Discovery',
    highlights: [
      'Spherical trigonometry transformed Qibla determination and astronomical tables (Zij).',
      'Al-Khwarizmi’s Kitab al-Jabr formalized symbolic and geometric equation balancing.',
      'Ibn al-Haytham pioneered controlled optical experiments and mathematical proof.',
    ],
    articleContent: `Seeking beneficial knowledge (*‘ilm nafi‘*) has always stood at the center of Islamic scholarship. Across Baghdad, Cairo, Damascus, Fez, and Cordoba, polymaths treated mathematics and natural science as tools for honoring precision, service, and contemplation.

1. **Al-Khwarizmi (c. 780–850 CE)**: Formalized systematic linear and quadratic equations (*al-jabr*) and positional Hindu–Arabic arithmetic (*Algoritmi*).
2. **Ibn al-Haytham (965–1040 CE)**: In *Kitab al-Manazir* (Book of Optics), tested hypotheses through dark-chamber (*camera obscura*) experiments and geometric ray proofs.
3. **Al-Biruni (973–1048 CE)**: Measured Earth’s radius within roughly 1% using mountain-peak trigonometry and a calibrated astrolabe.`,
    isSeed: true,
  },
  {
    id: 'islamic-qibla-trig',
    topic: 'Islamic Corner',
    templateKind: 'article',
    kicker: 'refatsweb.com · Islamic Corner · Slide 02',
    title: 'Spherical Trigonometry & Qibla Calculation',
    subtitle:
      'How Al-Biruni and Al-Battani mapped great-circle arcs across Earth’s curved surface to determine exact Qibla azimuths and solar prayer times.',
    equationPreview: '\\tan q = \\frac{\\sin\\Delta\\lambda}{\\cos\\phi_1\\tan\\phi_2 - \\sin\\phi_1\\cos\\Delta\\lambda}',
    imageUrl: '/src/assets/images/slide_islamic_qibla_astrolabe_1795857043107.jpg',
    accent: 'emerald',
    ctaLabel: 'Explore Qibla Mathematics',
    highlights: [
      'Great-circle navigation minimizes spherical distance along Earth’s curvature.',
      'Al-Battani introduced sine and tangent ratios into astronomical spherical triangles.',
      'Brass astrolabes served as portable analog computers for solar altitude and twilight.',
    ],
    articleContent: `Determining the Qibla direction toward Makkah from any city on a spherical Earth required moving beyond flat planar geometry into **spherical trigonometry**.

Given an observer at latitude $\\phi_1$ and longitude $\\lambda_1$, and Makkah at $(\\phi_2, \\lambda_2)$ with $\\Delta\\lambda = \\lambda_2 - \\lambda_1$, the great-circle bearing $q$ satisfies:

$$\\tan q = \\frac{\\sin(\\Delta\\lambda)}{\\cos\\phi_1 \\tan\\phi_2 - \\sin\\phi_1 \\cos(\\Delta\\lambda)}$$

Scholars like **Abu Rayhan al-Biruni** and **Muhammad ibn Jabir al-Battani** compiled precision *Zij* tables that remained standard across the Mediterranean for centuries.`,
    isSeed: true,
  },
  {
    id: 'islamic-al-jazari',
    topic: 'Islamic Corner',
    templateKind: 'article',
    kicker: 'refatsweb.com · Islamic Corner · Slide 03',
    title: 'Al-Jazari & Precision Mechanical Engineering',
    subtitle:
      'In 1206 CE, Ismail al-Jazari documented crankshafts, camshafts, and feedback-controlled water clocks—laying foundations for modern robotics.',
    equationPreview: '\\tau = r \\times F',
    imageUrl: '/src/assets/images/slide_islamic_geometry_clock_1795857043967.jpg',
    accent: 'blue',
    ctaLabel: 'Explore Al-Jazari',
    highlights: [
      'Authored The Book of Knowledge of Ingenious Mechanical Devices in 1206 CE.',
      'Invented the crank-connecting rod mechanism converting rotary to linear motion.',
      'Designed programmable water clocks and closed-loop float valve regulators.',
    ],
    articleContent: `Badi‘ al-Zaman **Ismail al-Jazari** (1136–1206 CE) bridged geometric craftsmanship and mechanical engineering. His illustrated treatise detailed over fifty machines with exact dimensions, materials, and assembly diagrams.

Among his enduring contributions:
- **Crank-Slider & Camshafts**: Transforming continuous rotational waterwheel power into rhythmic reciprocating pumping.
- **Elephant Water Clock**: Combined Archimedes’ water-float timing with automated visual and acoustic timekeeping.
- **Feedback Control**: Used float chambers to keep hydrostatic pressure constant—an early precursor to modern control engineering.`,
    isSeed: true,
  },
  {
    id: 'islamic-ibn-sina',
    topic: 'Islamic Corner',
    templateKind: 'article',
    kicker: 'refatsweb.com · Islamic Corner · Slide 04',
    title: 'Ibn Sina (Avicenna) & The Canon of Medicine',
    subtitle:
      'How Ibn Sina formulated early clinical trial rules, quarantine principles, and impetus physics in eleventh-century Central Asia and Persia.',
    equationPreview: 'p = mv',
    imageUrl: '/src/assets/images/post_prime_geometry_1795770666035.jpg',
    accent: 'emerald',
    ctaLabel: 'Explore Ibn Sina',
    highlights: [
      'Al-Qanun fi al-Tibb served as a primary medical reference for over 600 years.',
      'Outlined seven rules for testing remedies—precursors to controlled clinical trials.',
      'Described projectile inclination (mayl), anticipating Newton’s First Law of inertia.',
    ],
    articleContent: `**Ibn Sina** (980–1037 CE) synthesized medicine, logic, physics, and astronomy into *Al-Qanun fi al-Tibb* (*The Canon of Medicine*) and *Kitab al-Shifa* (*The Book of Healing*).

In pharmacology, Ibn Sina insisted that treatments must be free of accidental bias, tested on single conditions, observed across time, and verified consistently in human patients rather than solely assumed from theory.

In mechanics, he reasoned that a body in motion continues unless opposed by an external obstacle (*mayl*), anticipating the modern concept of **momentum** $p = mv$.`,
    isSeed: true,
  },
  {
    id: 'islamic-qarawiyyin',
    topic: 'Islamic Corner',
    templateKind: 'article',
    kicker: 'refatsweb.com · Islamic Corner · Slide 05',
    title: 'Fatima al-Fihri, Al-Qarawiyyin & Girih Geometry',
    subtitle:
      'From founding the world’s oldest continuously operating university in 859 CE Fez to quasicrystalline girih star tessellations.',
    equationPreview: '\\theta_n = \\frac{(n - 2)\\pi}{n}',
    imageUrl: '/src/assets/images/hero_euclid_geometry_1795770664864.jpg',
    accent: 'emerald',
    ctaLabel: 'Explore Sacred Geometry',
    highlights: [
      'Founded in 859 CE in Fez by Fatima al-Fihri with endowment (waqf) libraries.',
      'Al-Qarawiyyin hosted scholars across astronomy, medicine, law, and mathematics.',
      'Girih five-fold star tilings anticipate aperiodic Penrose quasicrystals by 500 years.',
    ],
    articleContent: `In 859 CE in Fez, Morocco, **Fatima al-Fihri** dedicated her inheritance to establishing **Al-Qarawiyyin**, recognized by UNESCO as the oldest continually operating higher-learning institution in the world.

Across Maghrebi and Persian architectural traditions, master artisans (*muhandisun*) applied compass-and-straightedge geometry to construct ten-fold and twelve-fold **girih** star polygons without gaps. Modern physicists later showed that several medieval girih assemblies exhibit non-repeating **quasicrystalline symmetry** obeying golden-ratio proportions.`,
    isSeed: true,
  },
  {
    id: 'euclid',
    topic: 'Mathematics',
    templateKind: 'euclid',
    kicker: 'refatsweb.com · Inventors of Mathematics & Geometry',
    title: 'Euclid & The Foundations of Geometry',
    subtitle:
      'From five timeless postulates in Alexandria to the Golden Ratio and modern vector spaces—trace the axioms that built mathematics.',
    equationPreview: '\\varphi = \\frac{1 + \\sqrt{5}}{2} \\approx 1.618',
    imageUrl: '/src/assets/images/hero_euclid_geometry_1795770664864.jpg',
    accent: 'emerald',
    ctaLabel: 'Explore Geometry',
    isSeed: true,
  },
  {
    id: 'pioneers',
    topic: 'Programming',
    templateKind: 'pioneers',
    kicker: 'refatsweb.com · Programming Pioneers',
    title: 'Python & Java: Two Pillars of Modern Code',
    subtitle:
      'Guido van Rossum’s clarity-first Python (1991) and James Gosling’s portable Java JVM (1995), explored side by side with runnable code.',
    equationPreview: 'def & class // 1991 · 1995',
    imageUrl: '/src/assets/images/hero_python_java_1795770665277.jpg',
    accent: 'blue',
    ctaLabel: 'Compare Languages',
    isSeed: true,
  },
];
