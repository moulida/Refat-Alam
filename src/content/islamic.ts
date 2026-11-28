import type { IslamicResource, IslamicSpotlightSlide } from '../types';

export const ISLAMIC_SPOTLIGHT_SLIDES: IslamicSpotlightSlide[] = [
  {
    id: 'islamic-spotlight-faith-math',
    kicker: 'Seeking Knowledge as Worship · Featured',
    title: 'Where Faith Meets Mathematics & Discovery',
    summary:
      'From calculating precise Qibla directions and prayer times using spherical trigonometry to inventing algebra and experimental optics, Muslim scholars showed that reason and revelation flourish together.',
    imageUrl: '/src/assets/images/post_islamic_golden_age_1795775686241.jpg',
    equationLatex: '\\sin c = \\sin a \\sin B',
    arabic: 'رَّبِّ زِدْنِي عِلْمًا',
    transliteration: 'Rabbi zidni ilma',
    reference: 'Surah Taha (20:114)',
    fullContent: `From calculating precise Qibla directions and prayer times using spherical trigonometry to inventing algebra and experimental optics, Muslim scholars showed that reason and revelation flourish together.

At Baghdad’s **House of Wisdom** (*Bayt al-Hikma*), **Al-Khwarizmi** systematized algebraic equations (*al-jabr*), **Ibn al-Haytham** pioneered empirical laboratory optics (*Kitab al-Manazir*), and **Al-Biruni** combined spherical trigonometry with astrolabe measurements to compute Earth’s radius and global Qibla bearings.`,
    isFaithDiscoveryTrigger: true,
    isSeed: true,
  },
  {
    id: 'islamic-spotlight-qibla',
    kicker: 'Islamic Corner · Slide 02 · Spherical Astronomy',
    title: 'Qibla Azimuths & Al-Biruni’s Spherical Trigonometry',
    summary:
      'Great-circle spherical formulas allowed scholars across continents to align mosques and solar prayer tables to fractions of a degree.',
    imageUrl: '/src/assets/images/slide_islamic_qibla_astrolabe_1795857043107.jpg',
    equationLatex: '\\tan q = \\frac{\\sin(\\Delta\\lambda)}{\\cos\\phi_1\\tan\\phi_2 - \\sin\\phi_1\\cos(\\Delta\\lambda)}',
    reference: 'Kitab Tahdid Nihayat al-Amakin (c. 1025 CE)',
    fullContent: `To determine the exact Qibla direction $q$ toward Makkah $(\\phi_2, \\lambda_2)$ from any location $(\\phi_1, \\lambda_1)$, classical Muslim astronomers solved spherical triangles on the celestial sphere using sine and tangent theorems.

By pairing these mathematical relations with calibrated brass astrolabes, they could read local solar altitude, twilight horizons for Fajr and Isha, and meridian noon with remarkable precision.`,
    isSeed: true,
  },
  {
    id: 'islamic-spotlight-jazari',
    kicker: 'Islamic Corner · Slide 03 · Mechanical Ingenuity',
    title: 'Al-Jazari’s Crankshafts & Programmable Water Clocks',
    summary:
      'In 1206 CE, Ismail al-Jazari engineered rotary-to-linear crankshafts, automated float valves, and monumental water clocks with complete blueprints.',
    imageUrl: '/src/assets/images/slide_islamic_geometry_clock_1795857043967.jpg',
    equationLatex: 'Q = C_d A \\sqrt{2gh}',
    reference: 'Al-Jami‘ bayn al-‘Ilm wal-‘Amal al-Nafi‘ (1206 CE)',
    fullContent: `Ismail al-Jazari documented over fifty automated hydraulic and mechanical devices—from twin-cylinder water pumps driven by paddle wheels to precision escapements and float-regulated reservoirs obeying Torricelli’s outflow law $Q = C_d A \\sqrt{2gh}$.

His crank-connecting rod mechanism remains foundational in internal combustion engines, compressors, and robotic actuators today.`,
    isSeed: true,
  },
  {
    id: 'islamic-spotlight-ibn-sina',
    kicker: 'Islamic Corner · Slide 04 · Medicine & Physics',
    title: 'Ibn Sina (Avicenna): Clinical Trials & Motion Impetus',
    summary:
      'Authored The Canon of Medicine with systematic drug-testing rules while formulating impetus physics centuries before Newtonian inertia.',
    imageUrl: '/src/assets/images/post_prime_geometry_1795770666035.jpg',
    equationLatex: 'p = mv',
    reference: 'Al-Qanun fi al-Tibb (1025 CE)',
    fullContent: `Ibn Sina’s five-volume *Canon of Medicine* established rigorous clinical testing standards: remedies had to be evaluated in pure form, tested on isolated illnesses, verified across different severities, and observed consistently over time.

In *The Book of Healing*, he also analyzed projectile motion through acquired inclination (*mayl*), arguing that a moving body persists in motion unless slowed by air resistance or weight.`,
    isSeed: true,
  },
  {
    id: 'islamic-spotlight-qarawiyyin',
    kicker: 'Islamic Corner · Slide 05 · Heritage & Geometry',
    title: 'Al-Qarawiyyin & Girih Quasicrystalline Tessellations',
    summary:
      'Established by Fatima al-Fihri in 859 CE, Fez’s historic university preserved mathematical manuscripts alongside aperiodic geometric stonework.',
    imageUrl: '/src/assets/images/hero_euclid_geometry_1795770664864.jpg',
    equationLatex: '\\varphi = \\frac{1 + \\sqrt{5}}{2}',
    reference: 'Founded 859 CE · Fez, Morocco',
    fullContent: `Founded in 859 CE by Fatima al-Fihri, Al-Qarawiyyin became a cross-cultural bridge where scholars translated and expanded trigonometry, optics, medicine, and astronomy.

Meanwhile, master geometricians crafted five- and ten-fold **girih** star patterns whose non-periodic tile subdivisions follow the golden ratio $\\varphi$—a mathematical structure rediscovered in modern quasicrystals.`,
    isSeed: true,
  },
];

export const SEED_ISLAMIC_RESOURCES: IslamicResource[] = [
  {
    id: 'islamic-dua-knowledge',
    title: 'Supplication for Beneficial Knowledge',
    kind: 'Supplication (Dua)',
    arabic: 'رَّبِّ زِدْنِي عِلْمًا',
    transliteration: 'Rabbi zidni ilma',
    translation: '“My Lord, increase me in knowledge.”',
    reference: 'Surah Taha (20:114)',
    notes:
      'A concise daily supplication taught in the Qur’an before embarking on study, research, or problem solving.',
    isSeed: true,
  },
  {
    id: 'islamic-dua-ease',
    title: 'Supplication for Clarity & Ease in Work',
    kind: 'Supplication (Dua)',
    arabic: 'رَبِّ اشْرَحْ لِي صَدْرِي وَيَسِّرْ لِي أَمْرِي',
    transliteration: 'Rabbish-rahli sadri wa yassirli amri',
    translation:
      '“My Lord, expand for me my chest [with assurance] and ease for me my task.”',
    reference: 'Surah Taha (20:25–26)',
    notes:
      'Prophet Musa’s (AS) supplication for composure, clear speech, and focus when facing challenging responsibilities.',
    isSeed: true,
  },
  {
    id: 'islamic-dua-goodness',
    title: 'Comprehensive Dua for Both Worlds',
    kind: 'Supplication (Dua)',
    arabic: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ',
    transliteration:
      'Rabbana atina fid-dunya hasanatan wa fil-akhirati hasanatan wa qina adhaban-nar',
    translation:
      '“Our Lord, grant us good in this world and good in the Hereafter, and protect us from the torment of the Fire.”',
    reference: 'Surah Al-Baqarah (2:201)',
    notes:
      'One of the most frequently recited prophetic supplications uniting worldly excellence, beneficial work, and spiritual salvation.',
    isSeed: true,
  },
  {
    id: 'islamic-dua-gratitude',
    title: 'Supplication for Remembrance & Gratitude',
    kind: 'Supplication (Dua)',
    arabic: 'اللَّهُمَّ أَعِنِّي عَلَى ذِكْرِكَ وَشُكْرِكَ وَحُسْنِ عِبَادَتِكَ',
    transliteration:
      "Allahumma a'inni 'ala dhikrika wa shukrika wa husni 'ibadatik",
    translation:
      '“O Allah, help me to remember You, to give thanks to You, and to worship You in the best manner.”',
    reference: 'Sunan Abi Dawud (1522)',
    notes:
      'Taught by the Prophet Muhammad (peace be upon him) to Mu‘adh ibn Jabal for steadfastness after every prayer.',
    isSeed: true,
  },
  {
    id: 'islamic-reflection-creation',
    title: 'Contemplating the Heavens & Earth',
    kind: 'Quranic Reflection',
    arabic:
      'إِنَّ فِي خَلْقِ السَّمَاوَاتِ وَالْأَرْضِ وَاخْتِلَافِ اللَّيْلِ وَالنَّهَارِ لَآيَاتٍ لِّأُولِي الْأَلْبَابِ',
    transliteration:
      'Inna fi khalqis-samawati wal-ardi wakhtilafil-layli wan-nahari la-ayatin li-ulil-albab',
    translation:
      '“Indeed, in the creation of the heavens and the earth and the alternation of the night and the day are signs for those of understanding.”',
    reference: 'Surah Al-Imran (3:190)',
    notes:
      'Encourages deep reflection on astronomy, natural laws, and the mathematical harmony of the cosmos.',
    isSeed: true,
  },
  {
    id: 'islamic-reflection-read',
    title: 'The First Revelation: Read & Learn',
    kind: 'Quranic Reflection',
    arabic: 'اقْرَأْ بِاسْمِ رَبِّكَ الَّذِي خَلَقَ',
    transliteration: 'Iqra bismi rabbikal-ladhi khalaq',
    translation: '“Read in the name of your Lord who created.”',
    reference: "Surah Al-'Alaq (96:1)",
    notes:
      'Placed literacy, inquiry, and recording knowledge by the pen at the heart of Islamic civilization.',
    isSeed: true,
  },
  {
    id: 'islamic-reflection-water',
    title: 'Water & The Origin of Living Things',
    kind: 'Quranic Reflection',
    arabic: 'وَجَعَلْنَا مِنَ الْمَاءِ كُلَّ شَيْءٍ حَيٍّ أَفَلَا يُؤْمِنُونَ',
    transliteration: "Wa ja'alna minal-ma'i kulla shay'in hayy afala yu'minun",
    translation:
      '“And We made from water every living thing. Then will they not believe?”',
    reference: 'Surah Al-Anbiya (21:30)',
    notes:
      'Invites reflection on biochemistry, cellular life, and why liquid water remains the universal foundation of biology.',
    isSeed: true,
  },
  {
    id: 'islamic-reflection-orbits',
    title: 'Celestial Bodies Swimming in Orbits',
    kind: 'Quranic Reflection',
    arabic: 'وَكُلٌّ فِي فَلَكٍ يَسْبَحُونَ',
    transliteration: 'Wa kullun fi falakin yasbahun',
    translation: '“And each, in an orbit, is swimming [gliding along].”',
    reference: 'Surah Ya-Sin (36:40)',
    notes:
      'Highlights the ordered orbital motion of the sun, moon, and planetary bodies governed by physical harmony.',
    isSeed: true,
  },
  {
    id: 'islamic-scholar-khwarizmi',
    title: 'Muhammad ibn Musa al-Khwarizmi (c. 780–850 CE)',
    kind: 'Golden Age Pioneer',
    translation:
      'Mathematician and astronomer at Baghdad’s House of Wisdom whose treatise founded systematic Algebra (al-jabr) and whose name inspired the word Algorithm.',
    reference: 'Kitab al-Jabr wal-Muqabala',
    notes:
      'Introduced Hindu–Arabic positional numerals and step-by-step equation solving across linear and quadratic problems.',
    isSeed: true,
  },
  {
    id: 'islamic-scholar-haytham',
    title: 'Hasan Ibn al-Haytham (Alhazen, 965–1040 CE)',
    kind: 'Golden Age Pioneer',
    translation:
      'Pioneered the experimental scientific method, proved light travels in straight rays into the eye, and analyzed the camera obscura mathematically.',
    reference: 'Kitab al-Manazir (Book of Optics)',
    notes:
      'Combined empirical verification with geometric proofs centuries before the European Renaissance.',
    isSeed: true,
  },
  {
    id: 'islamic-scholar-zahrawi',
    title: 'Abu al-Qasim al-Zahrawi (Abulcasis, 936–1013 CE)',
    kind: 'Golden Age Pioneer',
    translation:
      'Andalusian physician hailed as the father of operative surgery, designing over 200 surgical instruments and introducing dissolvable catgut sutures.',
    reference: 'Kitab al-Tasrif',
    notes:
      'His 30-volume medical encyclopedia guided surgical training across both Islamic and European universities for centuries.',
    isSeed: true,
  },
  {
    id: 'islamic-scholar-asturlabi',
    title: 'Maryam al-Asturlabi (10th Century CE)',
    kind: 'Golden Age Pioneer',
    translation:
      'Renowned astronomer and master instrument-maker in Aleppo whose precision brass astrolabes solved celestial altitude, navigation, and timekeeping problems.',
    reference: 'Aleppo Astronomical Guild',
    notes:
      'Celebrated for complex stereographic star projections that served scholars and travelers across the Levant.',
    isSeed: true,
  },
];
