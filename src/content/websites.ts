import type { ApkAppItem, WebsiteItem } from '../types';

// Intentionally empty so the site owner can upload their own .APK builds
export const SEED_APPS: ApkAppItem[] = [];

export const SEED_WEBSITES: WebsiteItem[] = [
  {
    id: 'seed-web-orbit',
    title: 'Relativity & Orbital Mechanics Lab',
    url: 'https://phet.colorado.edu/en/simulations/gravity-and-orbits',
    category: 'Physics Simulation',
    techStack: 'WebGL · TypeScript · Runge-Kutta',
    description:
      'Interactive gravitational orbit simulator demonstrating Keplerian ellipses, escape velocity, and relativistic precession.',
    authorId: 'refat',
    isPublished: true,
    isSeed: true,
  },
  {
    id: 'seed-web-desmos',
    title: 'Graphing & Parametric Geometry Studio',
    url: 'https://www.desmos.com/calculator',
    category: 'Mathematics Tool',
    techStack: 'Canvas 2D · Symbolic Parser',
    description:
      'High-speed parametric curve plotter for conic sections, Fourier series approximations, and polar rose curves.',
    authorId: 'refat',
    isPublished: true,
    isSeed: true,
  },
  {
    id: 'seed-web-quran',
    title: 'Quran.com Study & Tajwid Archive',
    url: 'https://quran.com',
    category: 'Islamic Study',
    techStack: 'Arabic Script · Audio Recitation',
    description:
      'Authentic Qur’anic text, word-by-word linguistic breakdown, tafsir notes, and multi-reciter audio playback.',
    authorId: 'refat',
    isPublished: true,
    isSeed: true,
  },
  {
    id: 'seed-web-python',
    title: 'Python Standard Library Reference',
    url: 'https://docs.python.org/3/',
    category: 'Programming Docs',
    techStack: 'Python 3 · CPython · Algorithms',
    description:
      'Curated guide to Pythonic data structures, itertools, dataclasses, and asymptotic runtime benchmarks.',
    authorId: 'refat',
    isPublished: true,
    isSeed: true,
  },
  {
    id: 'seed-web-euclid',
    title: "Euclid's Elements Interactive Edition",
    url: 'https://mathcs.clarku.edu/~djoyce/java/elements/elements.html',
    category: 'Geometry Archive',
    techStack: 'HTML5 · Interactive Proofs',
    description:
      'Complete thirteen-book digital edition of Euclid’s Elements featuring dynamic propositions and interactive geometric proofs.',
    authorId: 'refat',
    isPublished: true,
    isSeed: true,
  },
  {
    id: 'seed-web-mit',
    title: 'MIT OpenCourseWare — Physics & Math',
    url: 'https://ocw.mit.edu',
    category: 'Open Science',
    techStack: 'Lecture Notes · Problem Sets',
    description:
      'University-level open courseware spanning quantum physics, linear algebra, multivariable calculus, and algorithms.',
    authorId: 'refat',
    isPublished: true,
    isSeed: true,
  },
];
