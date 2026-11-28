import React, { useEffect, useState } from 'react';
import { Atom, Compass, Code2, Moon, X } from 'lucide-react';
import type { EngagementMap, HeroSlide } from '../types';
import { KatexFormula, RichArticleContent } from './MathText';
import CodeBlock from './CodeBlock';
import { CommentPanel, EngagementBar } from './EngagementBar';

interface HeroDetailModalProps {
  slide: HeroSlide | null;
  onClose: () => void;
  engagement: EngagementMap;
  onLike: (targetId: string) => void | Promise<void>;
  onAddComment: (
    targetId: string,
    text: string,
    author: string
  ) => Promise<'admin-trigger' | 'posted'>;
  isAdmin?: boolean;
  onDeleteComment?: (targetId: string, commentId: string) => void | Promise<void>;
}

const PYTHON_STARTER = `# Python (Guido van Rossum, 1991)
# Readability-first syntax with dynamic typing

def sieve_primes(limit: int) -> list[int]:
    is_prime = [True] * (limit + 1)
    for num in range(2, int(limit ** 0.5) + 1):
        if is_prime[num]:
            for multiple in range(num * num, limit + 1, num):
                is_prime[multiple] = False
    return [n for n in range(2, limit + 1) if is_prime[n]]

primes = sieve_primes(30)
print(f"Primes up to 30: {primes}")`;

const JAVA_STARTER = `// Java (James Gosling, 1995)
// Statically typed, compiled to portable JVM bytecode

import java.util.ArrayList;
import java.util.List;

public class PrimeSieve {
    public static List<Integer> sievePrimes(int limit) {
        boolean[] isPrime = new boolean[limit + 1];
        java.util.Arrays.fill(isPrime, true);
        for (int num = 2; num * num <= limit; num++) {
            if (isPrime[num]) {
                for (int m = num * num; m <= limit; m += num) {
                    isPrime[m] = false;
                }
            }
        }
        List<Integer> primes = new ArrayList<>();
        for (int n = 2; n <= limit; n++) {
            if (isPrime[n]) primes.add(n);
        }
        return primes;
    }

    public static void main(String[] args) {
        System.out.println("Primes up to 30: " + sievePrimes(30));
    }
}`;

const HeroDetailModal: React.FC<HeroDetailModalProps> = ({
  slide,
  onClose,
  engagement,
  onLike,
  onAddComment,
  isAdmin = false,
  onDeleteComment,
}) => {
  const [massGrams, setMassGrams] = useState(1);
  const [geometryMode, setGeometryMode] = useState<'golden' | 'thales' | 'polygon'>('golden');
  const [polygonSides, setPolygonSides] = useState(6);

  useEffect(() => {
    if (!slide) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [slide, onClose]);

  if (!slide) return null;

  const targetId = `slide:${slide.id}`;
  const kind = slide.templateKind || (slide.id === 'einstein' || slide.id === 'euclid' || slide.id === 'pioneers' ? slide.id : 'article');

  const c = 299_792_458;
  const massKg = massGrams / 1000;
  const energyJoules = massKg * c * c;
  const energyGWh = energyJoules / 3.6e12;
  const tntTons = energyJoules / 4.184e9;

  const polygonInteriorAngle = ((polygonSides - 2) * 180) / polygonSides;
  const polygonPoints = Array.from({ length: polygonSides }, (_, idx) => {
    const angle = (idx * 2 * Math.PI) / polygonSides - Math.PI / 2;
    const x = 140 + 82 * Math.cos(angle);
    const y = 110 + 82 * Math.sin(angle);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={slide.title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-6 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-white/15 bg-[#0B111C] shadow-2xl"
      >
        <div className="relative h-52 sm:h-64 w-full overflow-hidden">
          <img
            src={slide.imageUrl}
            alt={slide.title}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B111C] via-[#0B111C]/60 to-transparent" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close detail view"
            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white backdrop-blur-md hover:bg-white/15 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
          <div className="absolute bottom-4 left-5 right-5 sm:left-8 sm:right-8">
            <p className="text-xs font-medium text-emerald-300">{slide.kicker}</p>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-white">
              {slide.title}
            </h2>
          </div>
        </div>

        <div className="space-y-8 p-5 sm:p-8 text-[15px] leading-relaxed text-slate-300">
          {kind === 'einstein' && (
            <>
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-blue-300 font-display text-lg font-semibold">
                  <Atom className="h-5 w-5" />
                  <h3>Mass–Energy Equivalence Explained</h3>
                </div>
                <p>
                  In September 1905—his <em>Annus Mirabilis</em>—Albert Einstein published a concise paper
                  asking whether a body’s inertia depends upon its energy content. His derivation showed
                  that when an object emits electromagnetic radiation of energy <KatexFormula latex="L" />,
                  its inertial mass decreases by <KatexFormula latex="L / c^2" />.
                </p>
                <div className="rounded-xl border border-blue-500/20 bg-slate-900/70 p-5 text-center">
                  <KatexFormula latex="E = mc^2 \qquad\text{and}\qquad E^2 = (pc)^2 + (m_0 c^2)^2" displayMode />
                  <p className="mt-2 text-xs text-slate-400">
                    For a particle at rest (<KatexFormula latex="p = 0" />), total energy reduces directly to rest mass energy{' '}
                    <KatexFormula latex="m_0 c^2" />.
                  </p>
                </div>
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                <div className="rounded-xl border border-white/10 bg-slate-900/50 p-5">
                  <h4 className="font-display text-base font-semibold text-white">
                    How It Works
                  </h4>
                  <p className="mt-2 text-sm text-slate-300">
                    Because the speed of light <KatexFormula latex="c \approx 2.998 \times 10^8\text{ m/s}" /> is enormous,
                    squaring it yields <KatexFormula latex="c^2 \approx 8.988 \times 10^{16}\text{ J/kg}" />. Even a tiny
                    mass defect inside atomic nuclei corresponds to immense binding energy.
                  </p>
                </div>
                <div className="rounded-xl border border-white/10 bg-slate-900/50 p-5">
                  <h4 className="font-display text-base font-semibold text-white">
                    Real-World Impact
                  </h4>
                  <ul className="mt-2 space-y-1.5 text-sm text-slate-300 list-disc pl-4 marker:text-emerald-400">
                    <li>Solar fusion converts ~4 million metric tons of hydrogen mass into sunlight every second.</li>
                    <li>PET medical scanners detect 511 keV gamma photons produced by electron–positron annihilation.</li>
                    <li>Carbon-free nuclear fission reactors harness nuclear binding energy mass deficits.</li>
                  </ul>
                </div>
              </div>

              <div className="rounded-xl border border-emerald-500/25 bg-[#08131E] p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="font-display text-base font-semibold text-white">
                    Interactive Mass–Energy Calculator
                  </h4>
                  <span className="font-mono text-xs text-emerald-300 tabular-nums">
                    m = {massGrams.toFixed(2)} g
                  </span>
                </div>

                <div className="mt-4">
                  <label htmlFor="mass-slider" className="sr-only">
                    Mass in grams
                  </label>
                  <input
                    id="mass-slider"
                    type="range"
                    min={0.1}
                    max={50}
                    step={0.1}
                    value={massGrams}
                    onChange={(e) => setMassGrams(Number(e.target.value))}
                    className="w-full accent-emerald-400 cursor-pointer"
                  />
                  <div className="mt-2 flex flex-wrap gap-2">
                    {[
                      { label: '0.5 g (Pinch of salt)', val: 0.5 },
                      { label: '1.0 g (Paperclip)', val: 1 },
                      { label: '5.0 g (Coin)', val: 5 },
                      { label: '25.0 g (Small apple slice)', val: 25 },
                    ].map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => setMassGrams(preset.val)}
                        className="rounded-md border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-slate-300 hover:border-blue-400/50 hover:text-white transition-colors cursor-pointer"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-5 grid gap-3 sm:grid-cols-3">
                  <div className="rounded-lg border border-white/10 bg-slate-950/70 p-3.5">
                    <p className="text-xs text-slate-400">Energy (Joules)</p>
                    <p className="mt-1 font-mono text-lg font-semibold text-blue-300 tabular-nums">
                      {energyJoules.toExponential(3)} J
                    </p>
                  </div>
                  <div className="rounded-lg border border-white/10 bg-slate-950/70 p-3.5">
                    <p className="text-xs text-slate-400">Electricity Equivalent</p>
                    <p className="mt-1 font-mono text-lg font-semibold text-emerald-300 tabular-nums">
                      {energyGWh.toFixed(2)} GWh
                    </p>
                  </div>
                  <div className="rounded-lg border border-white/10 bg-slate-950/70 p-3.5">
                    <p className="text-xs text-slate-400">TNT Equivalent</p>
                    <p className="mt-1 font-mono text-lg font-semibold text-slate-100 tabular-nums">
                      {Math.round(tntTons).toLocaleString()} tons
                    </p>
                  </div>
                </div>
              </div>
            </>
          )}

          {kind === 'euclid' && (
            <>
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-emerald-300 font-display text-lg font-semibold">
                  <Compass className="h-5 w-5" />
                  <h3>Euclid, Pioneers of Mathematics &amp; Classical Geometry</h3>
                </div>
                <p>
                  Around 300 BCE in Alexandria, <strong>Euclid</strong> compiled <em>The Elements</em>—a thirteen-book
                  treatise that transformed geometry from practical land-surveying rules into a deductive axiomatic
                  science built from five fundamental postulates. Alongside him stand pioneers like{' '}
                  <strong>Pythagoras</strong>, <strong>Archimedes</strong> (exhaustion method &amp; <KatexFormula latex="\pi" />),
                  and <strong>Al-Khwarizmi</strong> (algebraic unification).
                </p>
              </div>

              <div className="rounded-xl border border-white/10 bg-slate-900/60 p-5">
                <h4 className="font-display text-base font-semibold text-white">
                  Euclid’s Five Postulates
                </h4>
                <ol className="mt-3 space-y-2 text-sm text-slate-300 list-decimal pl-5 marker:text-emerald-400">
                  <li>A straight line segment can be drawn joining any two points.</li>
                  <li>Any straight line segment can be extended indefinitely in a straight line.</li>
                  <li>Given any straight line segment, a circle can be drawn with the segment as radius and one endpoint as center.</li>
                  <li>All right angles are congruent (<KatexFormula latex="90^\circ" />).</li>
                  <li>
                    <strong>Parallel Postulate:</strong> Through a point not on a given line, exactly one line passes parallel to the given line.
                  </li>
                </ol>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-white/10 bg-slate-900/50 p-4">
                  <p className="text-xs text-slate-400">Pythagorean Theorem</p>
                  <div className="mt-2">
                    <KatexFormula latex="a^2 + b^2 = c^2" displayMode />
                  </div>
                </div>
                <div className="rounded-xl border border-white/10 bg-slate-900/50 p-4">
                  <p className="text-xs text-slate-400">Golden Ratio &amp; Euler Polyhedral Law</p>
                  <div className="mt-2">
                    <KatexFormula latex="\varphi = \frac{1+\sqrt{5}}{2}, \quad V - E + F = 2" displayMode />
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-emerald-500/25 bg-[#08131E] p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h4 className="font-display text-base font-semibold text-white">
                    Interactive Geometric Explorer
                  </h4>
                  <div className="flex flex-wrap gap-1.5 rounded-lg bg-slate-950/70 p-1">
                    {[
                      { id: 'golden', label: 'Golden Ratio Spiral' },
                      { id: 'thales', label: 'Thales Theorem' },
                      { id: 'polygon', label: 'Regular Polygons' },
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setGeometryMode(tab.id as 'golden' | 'thales' | 'polygon')}
                        className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                          geometryMode === tab.id
                            ? 'bg-emerald-600 text-white'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-5 grid gap-5 md:grid-cols-2 items-center">
                  <div className="flex items-center justify-center rounded-xl border border-white/10 bg-[#05080F] p-4">
                    {geometryMode === 'golden' && (
                      <svg viewBox="0 0 280 200" className="h-48 w-full max-w-[280px]">
                        <rect x="20" y="20" width="240" height="148.3" fill="none" stroke="#3B82F6" strokeWidth="1.5" />
                        <line x1="168.3" y1="20" x2="168.3" y2="168.3" stroke="#3B82F6" strokeOpacity="0.5" strokeWidth="1" />
                        <line x1="168.3" y1="111.7" x2="260" y2="111.7" stroke="#3B82F6" strokeOpacity="0.5" strokeWidth="1" />
                        <line x1="203.3" y1="111.7" x2="203.3" y2="168.3" stroke="#3B82F6" strokeOpacity="0.5" strokeWidth="1" />
                        <path
                          d="M 20 168.3 A 148.3 148.3 0 0 1 168.3 20 A 91.7 91.7 0 0 1 260 111.7 A 56.6 56.6 0 0 1 203.3 168.3 A 35 35 0 0 1 168.3 133.3"
                          fill="none"
                          stroke="#10B981"
                          strokeWidth="2.5"
                        />
                        <text x="58" y="102" fill="#93C5FD" fontSize="13" fontFamily="monospace">
                          φ ≈ 1.618
                        </text>
                      </svg>
                    )}

                    {geometryMode === 'thales' && (
                      <svg viewBox="0 0 280 200" className="h-48 w-full max-w-[280px]">
                        <circle cx="140" cy="115" r="76" fill="none" stroke="#3B82F6" strokeWidth="1.5" />
                        <line x1="64" y1="115" x2="216" y2="115" stroke="#64748B" strokeWidth="1.5" strokeDasharray="4 4" />
                        <polygon
                          points="64,115 178,49 216,115"
                          fill="rgba(16,185,129,0.12)"
                          stroke="#10B981"
                          strokeWidth="2"
                        />
                        <circle cx="178" cy="49" r="3.5" fill="#34D399" />
                        <text x="165" y="38" fill="#34D399" fontSize="11" fontFamily="monospace">
                          90° Inscribed
                        </text>
                      </svg>
                    )}

                    {geometryMode === 'polygon' && (
                      <svg viewBox="0 0 280 220" className="h-48 w-full max-w-[280px]">
                        <circle cx="140" cy="110" r="82" fill="none" stroke="#1E293B" strokeWidth="1.2" strokeDasharray="3 3" />
                        <polygon
                          points={polygonPoints}
                          fill="rgba(59,130,246,0.14)"
                          stroke="#60A5FA"
                          strokeWidth="2"
                        />
                        <text x="140" y="114" textAnchor="middle" fill="#34D399" fontSize="13" fontFamily="monospace">
                          n = {polygonSides}
                        </text>
                      </svg>
                    )}
                  </div>

                  <div className="space-y-3 text-sm">
                    {geometryMode === 'golden' && (
                      <p>
                        A Golden Rectangle of aspect <KatexFormula latex="1 : \varphi" /> subdivides infinitely into a square
                        and another Golden Rectangle, generating the logarithmic Fibonacci spiral found in shells and galaxies.
                      </p>
                    )}
                    {geometryMode === 'thales' && (
                      <p>
                        <strong>Thales’s Theorem:</strong> Whenever a triangle’s vertices lie on a circle and one side is
                        the diameter, the opposite inscribed angle is always a right angle (<KatexFormula latex="90^\circ" />).
                      </p>
                    )}
                    {geometryMode === 'polygon' && (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <label htmlFor="poly-sides" className="text-xs font-medium text-slate-300">
                            Polygon Sides: {polygonSides}
                          </label>
                          <span className="font-mono text-xs text-emerald-300 tabular-nums">
                            Interior Angle: {polygonInteriorAngle.toFixed(1)}°
                          </span>
                        </div>
                        <input
                          id="poly-sides"
                          type="range"
                          min={3}
                          max={12}
                          value={polygonSides}
                          onChange={(e) => setPolygonSides(Number(e.target.value))}
                          className="w-full accent-blue-400 cursor-pointer"
                        />
                        <KatexFormula
                          latex={`\\theta = \\frac{(${polygonSides} - 2) \\times 180^\\circ}{${polygonSides}} = ${polygonInteriorAngle.toFixed(1)}^\\circ`}
                          displayMode
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </>
          )}

          {kind === 'pioneers' && (
            <>
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-blue-300 font-display text-lg font-semibold">
                  <Code2 className="h-5 w-5" />
                  <h3>Python (1991) &amp; Java (1995): Origins and Design Philosophy</h3>
                </div>
                <p>
                  Two languages shaped modern software engineering from opposite yet complementary directions:
                  expressive developer velocity versus statically typed, cross-platform enterprise reliability.
                </p>
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                <div className="rounded-xl border border-emerald-500/25 bg-slate-900/55 p-5">
                  <p className="text-xs font-medium text-emerald-300">1991 · CWI Amsterdam</p>
                  <h4 className="mt-1 font-display text-lg font-bold text-white">
                    Guido van Rossum &amp; Python
                  </h4>
                  <p className="mt-2 text-sm text-slate-300">
                    Seeking a cleaner successor to the ABC language during Christmas 1989, Guido van Rossum
                    released Python 0.9.0 in February 1991—named after <em>Monty Python’s Flying Circus</em>.
                    Python prioritizes human readability, indentation-based blocks, and rapid scientific &amp; AI prototyping.
                  </p>
                </div>

                <div className="rounded-xl border border-blue-500/25 bg-slate-900/55 p-5">
                  <p className="text-xs font-medium text-blue-300">1995 · Sun Microsystems</p>
                  <h4 className="mt-1 font-display text-lg font-bold text-white">
                    James Gosling &amp; Java
                  </h4>
                  <p className="mt-2 text-sm text-slate-300">
                    Initiated in 1991 as Project Oak for networked consumer devices, James Gosling’s team
                    unveiled Java 1.0 in 1995. By compiling source into portable bytecode for the Java Virtual
                    Machine (JVM), Java delivered <em>“Write Once, Run Anywhere”</em> across servers and Android.
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="font-display text-base font-semibold text-white">
                  Side-by-Side Starter Code: Sieve of Eratosthenes
                </h4>
                <div className="grid gap-4 lg:grid-cols-2">
                  <CodeBlock code={PYTHON_STARTER} language="python" title="sieve.py" />
                  <CodeBlock code={JAVA_STARTER} language="java" title="PrimeSieve.java" />
                </div>
              </div>
            </>
          )}

          {kind === 'article' && (
            <>
              <div className="space-y-4">
                <div className="flex items-center gap-2 font-display text-lg font-semibold text-emerald-300">
                  {slide.topic === 'Islamic Corner' ? (
                    <Moon className="h-5 w-5" />
                  ) : (
                    <Atom className="h-5 w-5 text-blue-300" />
                  )}
                  <h3>{slide.topic} Deep Dive</h3>
                </div>

                <div className="rounded-xl border border-blue-500/20 bg-slate-900/70 p-5 text-center">
                  <KatexFormula latex={slide.equationPreview} displayMode />
                </div>

                {slide.articleContent ? (
                  <RichArticleContent content={slide.articleContent} />
                ) : (
                  <p>{slide.subtitle}</p>
                )}

                {slide.highlights && slide.highlights.length > 0 && (
                  <div className="rounded-xl border border-white/10 bg-slate-900/55 p-5">
                    <h4 className="font-display text-base font-semibold text-white">
                      Key Takeaways
                    </h4>
                    <ul className="mt-2.5 space-y-2 text-sm text-slate-300 list-disc pl-5 marker:text-emerald-400">
                      {slide.highlights.map((pt, idx) => (
                        <li key={idx}>{pt}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </>
          )}

          {/* Engagement Bar + Comments */}
          <div className="space-y-4 border-t border-white/10 pt-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-medium text-slate-400">
                Enjoyed this topic? Leave a like or share a comment below.
              </span>
              <EngagementBar
                targetId={targetId}
                entry={engagement[targetId]}
                onLike={onLike}
              />
            </div>

            <CommentPanel
              targetId={targetId}
              entry={engagement[targetId]}
              onAddComment={onAddComment}
              isAdmin={isAdmin}
              onDeleteComment={onDeleteComment}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default HeroDetailModal;
