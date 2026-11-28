import type { PostItem } from '../types';

export const SEED_POSTS: PostItem[] = [
  {
    id: 'seed-post-islamic-golden-age',
    title: 'Al-Khwarizmi, Ibn al-Haytham & The Islamic Golden Age',
    category: 'Islamic',
    readTime: '6 min read',
    authorId: 'refat',
    authorName: 'Refat',
    createdAtLabel: 'Nov 2026',
    isPublished: true,
    isSeed: true,
    imageUrl: '/src/assets/images/post_islamic_golden_age_1795775686241.jpg',
    summary:
      'How scholars of the House of Wisdom united faith-inspired curiosity with mathematical rigor—giving the world algebra, algorithms, and experimental optics.',
    content: `During the Islamic Golden Age (8th–14th centuries), scholars across Baghdad, Cairo, and Cordoba viewed the study of mathematics, astronomy, and nature as a means of appreciating creation’s order.

1. **Muhammad ibn Musa al-Khwarizmi (c. 780–850 CE)**: Working at Baghdad’s House of Wisdom (*Bayt al-Hikma*), he authored *Al-Kitab al-Mukhtasar fi Hisab al-Jabr wal-Muqabala*. His systematic method of balancing equations gave us the word **algebra** (*al-jabr*), while the Latinization of his name (*Algoritmi*) became the word **algorithm**.
2. **Hasan Ibn al-Haytham (Alhazen, 965–1040 CE)**: In his monumental *Book of Optics* (*Kitab al-Manazir*), he championed controlled experimentation, mathematical proof, and repeatable observation—laying the foundation of the modern scientific method.

Consider Al-Khwarizmi’s geometric completion of the square for solving:

$$x^2 + 10x = 39 \\implies (x + 5)^2 = 39 + 25 = 64 \\implies x = 3$$

This bridge between geometric areas and symbolic algebra continues to underpin modern computer science and engineering.`,
  },
  {
    id: 'seed-post-islamic-biruni',
    title: 'Al-Biruni, Spherical Trigonometry & Measuring the Earth',
    category: 'Islamic',
    readTime: '6 min read',
    authorId: 'refat',
    authorName: 'Refat',
    createdAtLabel: 'Nov 2026',
    isPublished: true,
    isSeed: true,
    imageUrl: '/src/assets/images/slide_islamic_qibla_astrolabe_1795857043107.jpg',
    summary:
      'Using a calibrated astrolabe, a mountain peak, and trigonometric dip angles, eleventh-century polymath Al-Biruni calculated Earth’s radius within roughly one percent.',
    content: `In the early eleventh century, **Abu Rayhan al-Biruni** (973–1048 CE) devised an ingenious trigonometric method near Nandana to measure Earth’s circumference without walking around the globe.

First, he measured the height $h$ of a steep mountain overlooking a flat plain by taking sightings from two points in line with its summit. Then, climbing to the peak, he measured the **dip angle** $\\theta$ between the true horizontal and the distant horizon.

Because the line of sight to the horizon forms a right triangle with Earth’s radius $R$ at the point of tangency:

$$R = \\frac{h \\cos\\theta}{1 - \\cos\\theta}$$

Using this single geometric insight—alongside his advances in **spherical trigonometry** for global Qibla azimuths—Al-Biruni estimated Earth’s radius to within roughly $1\\%$ of modern satellite geodesy.`,
  },
  {
    id: 'seed-post-islamic-jazari',
    title: 'Al-Jazari, Girih Geometry & Classical Islamic Engineering',
    category: 'Islamic',
    readTime: '5 min read',
    authorId: 'refat',
    authorName: 'Refat',
    createdAtLabel: 'Nov 2026',
    isPublished: true,
    isSeed: true,
    imageUrl: '/src/assets/images/slide_islamic_geometry_clock_1795857043967.jpg',
    summary:
      'From 1206 CE crankshafts and float-regulated water clocks to quasicrystalline girih star stonework—discover how craftsmanship met precision engineering.',
    content: `Across medieval workshops and observatories, Muslim engineers (*muhandisun*) merged mathematical symmetry with practical mechanical design.

1. **Ismail al-Jazari (1136–1206 CE)**: In *The Book of Knowledge of Ingenious Mechanical Devices*, he documented rotary-to-linear **crank-slider mechanisms**, multi-cylinder water pumps, camshafts, and closed-loop float valves that maintained steady hydraulic flow.
2. **Girih Tessellations**: Architectural masters constructed five-fold and ten-fold star polygons using compass-and-straightedge proportions linked to the golden ratio $\\varphi = \\frac{1 + \\sqrt{5}}{2}$, creating non-repeating patterns centuries before modern quasicrystal mathematics.

Together, these traditions show how geometric precision served daily community life, timekeeping, and enduring beauty.`,
  },
  {
    id: 'seed-post-scientific-method',
    title: 'The Experimental Method: From Ibn al-Haytham to Modern Science',
    category: 'Science',
    readTime: '5 min read',
    authorId: 'refat',
    authorName: 'Refat',
    createdAtLabel: 'Nov 2026',
    isPublished: true,
    isSeed: true,
    imageUrl: '/src/assets/images/slide_islamic_qibla_astrolabe_1795857043107.jpg',
    summary:
      'How skepticism, repeatable optical trials, and quantitative error bounds turned natural philosophy into modern empirical science.',
    content: `Before the eleventh century, scholars often debated optics solely through pure deduction. **Hasan Ibn al-Haytham** insisted that any claim about nature must survive controlled experiment (*i‘tibar*).

Using dark chambers (*al-bayt al-muzlim*) with tiny apertures, he proved that light travels in straight lines and enters the eye rather than radiating outward from it.

Modern experimental physics preserves the same four-stage loop:
1. Formulate a testable hypothesis with mathematical predictions.
2. Isolate variables in a repeatable apparatus.
3. Measure outcomes quantitatively with uncertainty bounds $\\sigma$.
4. Revise or reject models whenever observations diverge.`,
  },
  {
    id: 'seed-post-dna-science',
    title: 'Molecular Biology & Information: How DNA Encodes Life',
    category: 'Science',
    readTime: '6 min read',
    authorId: 'refat',
    authorName: 'Refat',
    createdAtLabel: 'Nov 2026',
    isPublished: true,
    isSeed: true,
    imageUrl: '/src/assets/images/slide_physics_quantum_1795857043564.jpg',
    summary:
      'From Rosalind Franklin’s X-ray diffraction Photo 51 to base-4 genetic codons—how chemistry stores digital biological instructions.',
    content: `Every living cell stores hereditary instructions in a four-letter molecular alphabet: Adenine ($A$), Thymine ($T$), Cytosine ($C$), and Guanine ($G$).

Three-letter **codons** yield $4^3 = 64$ possible triplets to encode 20 amino acids plus start/stop signals—providing built-in error resilience against point mutations.

$$H = -\\sum_{i=1}^{4} p_i \\log_2 p_i \\approx 2\\text{ bits per base pair}$$

With roughly $3.1 \\times 10^9$ base pairs in the human genome, a single microscopic cell holds over 750 megabytes of tightly coiled biochemical code.`,
  },
  {
    id: 'seed-post-spectroscopy-science',
    title: 'Light, Spectroscopy & Reading Distant Atmospheres',
    category: 'Science',
    readTime: '5 min read',
    authorId: 'refat',
    authorName: 'Refat',
    createdAtLabel: 'Nov 2026',
    isPublished: true,
    isSeed: true,
    imageUrl: '/src/assets/images/slide_physics_maxwell_1795857043382.jpg',
    summary:
      'Every chemical element absorbs and emits unique photon wavelengths—allowing astronomers to determine the composition of stars and exoplanets light-years away.',
    content: `When starlight passes through a prism or diffraction grating, dark **absorption lines** appear at exact wavelengths corresponding to electronic transitions inside atoms and molecules.

Each absorbed photon matches an exact energy gap $\\Delta E$ governed by the Planck–Einstein relation:

$$\\Delta E = hf = \\frac{hc}{\\lambda}$$

Because hydrogen, oxygen, sodium, and water vapor each leave unmistakable spectral barcodes, telescopes can analyze both stellar fusion chemistry and atmospheric molecules around distant planets without ever sending a probe.`,
  },
  {
    id: 'seed-post-spacetime',
    title: 'Spacetime Curvature & Why GPS Satellites Need Relativity',
    category: 'Physics',
    readTime: '6 min read',
    authorId: 'refat',
    authorName: 'Refat',
    createdAtLabel: 'Nov 2026',
    isPublished: true,
    isSeed: true,
    imageUrl: '/src/assets/images/post_spacetime_physics_1795770666157.jpg',
    summary:
      'Without accounting for both special and general relativistic time dilation, satellite navigation would drift by over 11 kilometers every single day.',
    content: `When you open a navigation tool on your phone, you are relying on Einstein's relativity every second. GPS satellites orbit at roughly $20{,}200\\text{ km}$ above Earth at speeds near $3.87\\text{ km/s}$.

Two competing relativistic effects alter the atomic clocks aboard each satellite:

1. **Special Relativity (Velocity Time Dilation)**: Moving clocks tick slower relative to clocks on the ground. At orbital speed, satellite clocks lose about $7.2\\text{ microseconds}$ per day.
2. **General Relativity (Gravitational Time Dilation)**: Clocks deeper in a gravitational well tick slower. Because satellites sit in weaker gravity than receivers on Earth's surface, their clocks gain about $45.8\\text{ microseconds}$ per day.

$$\\Delta t_{\\text{net}} \\approx +45.8\\,\\mu\\text{s} - 7.2\\,\\mu\\text{s} = +38.6\\,\\mu\\text{s/day}$$

Multiplying $38.6\\,\\mu\\text{s}$ by the speed of light $c \\approx 2.998 \\times 10^8\\text{ m/s}$ produces a positional error exceeding $11.5\\text{ km/day}$ if uncorrected. Engineers calibrate satellite oscillators before launch so ground receivers stay synchronized to sub-meter precision.`,
  },
  {
    id: 'seed-post-quantum-tunneling',
    title: 'Quantum Superposition, Tunneling & Modern Electronics',
    category: 'Physics',
    readTime: '6 min read',
    authorId: 'refat',
    authorName: 'Refat',
    createdAtLabel: 'Nov 2026',
    isPublished: true,
    isSeed: true,
    imageUrl: '/src/assets/images/slide_physics_quantum_1795857043564.jpg',
    summary:
      'Why subatomic particles cross energy barriers they classically could not climb—powering solar fusion in stars and solid-state flash memory.',
    content: `In classical mechanics, a particle with energy $E < V_0$ bounces strictly back from a potential barrier. In quantum mechanics, the wavefunction $\\psi(x)$ does not drop instantaneously to zero inside the barrier—instead it decays exponentially:

$$\\psi(x) \\propto e^{-\\kappa x}, \\qquad \\kappa = \\frac{\\sqrt{2m(V_0 - E)}}{\\hbar}$$

If the barrier is thin enough, a nonzero amplitude emerges on the far side—a phenomenon called **quantum tunneling**.

Without tunneling, protons inside the Sun's core would lack sufficient thermal energy to overcome electrostatic repulsion and fuse into helium, and modern NAND flash storage inside phones and laptops could not trap electrons across insulating oxide gates.`,
  },
  {
    id: 'seed-post-entropy-thermo',
    title: 'Entropy, Carnot Engines & The Arrow of Time',
    category: 'Physics',
    readTime: '5 min read',
    authorId: 'refat',
    authorName: 'Refat',
    createdAtLabel: 'Nov 2026',
    isPublished: true,
    isSeed: true,
    imageUrl: '/src/assets/images/slide_physics_thermo_1795857043787.jpg',
    summary:
      'While Newton’s and Schrödinger’s equations run symmetrically forward and backward, statistical thermodynamics explains why heat flows only one way.',
    content: `Why does a hot cup of tea cool to room temperature instead of spontaneously boiling while freezing the air around it? Both directions conserve total energy, yet only one occurs in nature.

Ludwig Boltzmann answered this statistically: macroscopic states with vastly more microscopic particle arrangements $\\Omega$ dominate probability:

$$S = k_B \\ln \\Omega$$

For any engine converting heat between temperatures $T_H$ and $T_C$, the Second Law bounds ideal efficiency at:

$$\\eta_{\\text{max}} = 1 - \\frac{T_C}{T_H}$$

Thermodynamic entropy thus sets both the fundamental efficiency limits of power plants and the macroscopic **arrow of time**.`,
  },
  {
    id: 'seed-post-primes',
    title: 'Inside the Ulam Spiral: Hidden Geometry in Prime Numbers',
    category: 'Mathematics',
    readTime: '5 min read',
    authorId: 'refat',
    authorName: 'Refat',
    createdAtLabel: 'Nov 2026',
    isPublished: true,
    isSeed: true,
    imageUrl: '/src/assets/images/post_prime_geometry_1795770666035.jpg',
    summary:
      'In 1963, Stanislaw Ulam doodled integers in a square spiral and noticed primes aligning along striking diagonal lines—revealing deep quadratic structure.',
    content: `Prime numbers often feel unpredictable along the number line, yet arranging positive integers outward in a square grid reveals unmistakable diagonal streaks.

Consider Euler's famous prime-generating polynomial:

$$f(n) = n^2 + n + 41$$

For every integer $0 \\le n \\le 39$, $f(n)$ produces a prime number! Along an Ulam spiral, quadratic polynomials of the form $4n^2 + bn + c$ trace straight diagonal rays.

\`\`\`python
def is_prime(n: int) -> bool:
    if n < 2:
        return False
    for d in range(2, int(n ** 0.5) + 1):
        if n % d == 0:
            return False
    return True

euler_primes = [n*n + n + 41 for n in range(40)]
print("All 40 prime?", all(is_prime(p) for p in euler_primes))
\`\`\`

While the spiral doesn't break RSA cryptography, it bridges number theory and visual geometry—showing how algebraic residues create order inside apparent randomness.`,
  },
  {
    id: 'seed-post-euclid-modular',
    title: "Euclid's Algorithm, Modular Arithmetic & Modern Security",
    category: 'Mathematics',
    readTime: '5 min read',
    authorId: 'refat',
    authorName: 'Refat',
    createdAtLabel: 'Nov 2026',
    isPublished: true,
    isSeed: true,
    imageUrl: '/src/assets/images/hero_euclid_geometry_1795770664864.jpg',
    summary:
      'A 2,300-year-old method from Euclid’s Elements remains one of the fastest algorithms in modern cryptography for computing modular inverses.',
    content: `In Book VII of *The Elements*, **Euclid** proved that the greatest common divisor of two positive integers $a$ and $b$ satisfies a recursive reduction:

$$\\gcd(a, b) = \\gcd(b,\\, a \\bmod b)$$

Because remainders shrink at least geometrically every two steps, Euclid’s algorithm finishes in $O(\\log(\\min(a,b)))$ operations—even for 2048-bit cryptographic integers!

\`\`\`python
def extended_gcd(a: int, b: int) -> tuple[int, int, int]:
    if b == 0:
        return a, 1, 0
    g, x1, y1 = extended_gcd(b, a % b)
    return g, y1, x1 - (a // b) * y1
\`\`\`

Extending this identity produces Bézout coefficients $ax + by = \\gcd(a, b)$, enabling modular inverses essential for RSA key generation and digital signatures.`,
  },
  {
    id: 'seed-post-fourier-waves',
    title: 'Fourier Series: Decomposing Any Signal into Pure Waves',
    category: 'Mathematics',
    readTime: '6 min read',
    authorId: 'refat',
    authorName: 'Refat',
    createdAtLabel: 'Nov 2026',
    isPublished: true,
    isSeed: true,
    imageUrl: '/src/assets/images/slide_physics_blackhole_1795857043623.jpg',
    summary:
      'How Joseph Fourier showed that square waves, acoustic voices, and medical images all decompose into sums of orthogonal sines and cosines.',
    content: `Any well-behaved periodic function $f(x)$ of period $2\\pi$ can be expressed as a weighted superposition of harmonic sine and cosine waves:

$$f(x) = \\frac{a_0}{2} + \\sum_{n=1}^{\\infty} \\bigl(a_n \\cos(nx) + b_n \\sin(nx)\\bigr)$$

Because trigonometric harmonics are orthogonal under integration over $[0, 2\\pi]$, each frequency coefficient isolates cleanly:

$$a_n = \\frac{1}{\\pi} \\int_{0}^{2\\pi} f(x)\\cos(nx)\\,dx$$

Paired with the Fast Fourier Transform (FFT), this theorem underpins Wi-Fi OFDM modulation, JPEG/MP3 compression, and MRI image reconstruction.`,
  },
  {
    id: 'seed-post-compilers',
    title: 'From Source Code to Bytecode: How Python & Java Execute',
    category: 'Programming',
    readTime: '7 min read',
    authorId: 'refat',
    authorName: 'Refat',
    createdAtLabel: 'Nov 2026',
    isPublished: true,
    isSeed: true,
    imageUrl: '/src/assets/images/post_compiler_arch_1795770666315.jpg',
    summary:
      'Explore lexical tokenization, abstract syntax trees (AST), bytecode emission, and why JVM JIT compilation differs from CPython’s bytecode loop.',
    content: `Both Python and Java compile human-readable text into intermediate **bytecode** before execution—yet their runtime architectures make radically different trade-offs.

1. **Lexical Analysis & Parsing**: Source characters become tokens, which a parser turns into an Abstract Syntax Tree (AST).
2. **Bytecode Emission**:
   - **CPython** compiles \`.py\` modules into stack-based \`.pyc\` bytecode executed by the CPython virtual machine loop.
   - **Java** compiles \`.java\` source via \`javac\` into statically typed \`.class\` bytecode, then the **HotSpot JVM** uses Just-In-Time (JIT) compilation to emit native machine instructions for hot loops.

\`\`\`java
public class FibonacciBench {
    public static long fib(int n) {
        long a = 0, b = 1;
        for (int i = 0; i < n; i++) {
            long next = a + b;
            a = b;
            b = next;
        }
        return a;
    }
}
\`\`\`

Understanding the AST-to-bytecode boundary lets you write cleaner, faster code in both ecosystems.`,
  },
  {
    id: 'seed-post-algorithms-bigo',
    title: 'Asymptotic Complexity, Hashing & Graph Traversal in Practice',
    category: 'Programming',
    readTime: '6 min read',
    authorId: 'refat',
    authorName: 'Refat',
    createdAtLabel: 'Nov 2026',
    isPublished: true,
    isSeed: true,
    imageUrl: '/src/assets/images/hero_python_java_1795770665277.jpg',
    summary:
      'Why choosing between a linear scan, a hash table, or breadth-first search changes runtime from hours to milliseconds at scale.',
    content: `When input size $n$ grows from $1{,}000$ to $10{,}000{,}000$, algorithmic scaling matters far more than micro-optimizations:

- **Hash Table Lookup**: $O(1)$ average time by mapping keys through a deterministic hash function.
- **Binary Search**: $O(\\log n)$ time on sorted arrays by halving the search interval each comparison.
- **Breadth-First Search (BFS)**: $O(V + E)$ shortest-path exploration across unweighted graphs.

\`\`\`python
from collections import deque

def shortest_hops(graph: dict[str, list[str]], start: str, goal: str) -> int:
    queue = deque([(start, 0)])
    visited = {start}
    while queue:
        node, dist = queue.popleft()
        if node == goal:
            return dist
        for nxt in graph.get(node, []):
            if nxt not in visited:
                visited.add(nxt)
                queue.append((nxt, dist + 1))
    return -1
\`\`\`

Mastering complexity analysis lets you design responsive web backends, mobile tools, and scientific simulations.`,
  },
  {
    id: 'seed-post-async-concurrency',
    title: 'Concurrency, Async Event Loops & Race-Free State',
    category: 'Programming',
    readTime: '5 min read',
    authorId: 'refat',
    authorName: 'Refat',
    createdAtLabel: 'Nov 2026',
    isPublished: true,
    isSeed: true,
    imageUrl: '/src/assets/images/post_compiler_arch_1795770666315.jpg',
    summary:
      'Understanding the difference between cooperative async I/O event loops and parallel multi-threading when building reliable servers.',
    content: `Modern applications handle thousands of simultaneous network requests without blocking. Two primary concurrency models make this possible:

1. **Event-Driven Async I/O (Node.js / TypeScript / asyncio)**: A single event loop multiplexes non-blocking sockets via OS kernel polling (\`epoll\` / \`kqueue\`), resuming callbacks as responses arrive.
2. **Thread Pools & Message Passing (Java Virtual Threads / Worker Pools)**: CPU-bound work runs in parallel across cores while avoiding shared-memory race conditions through immutable state or synchronized queues.

\`\`\`java
import java.util.concurrent.CompletableFuture;

public class AsyncFetchDemo {
    public static CompletableFuture<String> loadSummary(String topic) {
        return CompletableFuture.supplyAsync(() -> "Loaded summary for " + topic);
    }
}
\`\`\`

Keeping I/O non-blocking and mutations atomic ensures high reliability under heavy concurrent traffic.`,
  },
];
