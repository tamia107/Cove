import { useState, useEffect, useRef } from 'react'

function useScrollReveal(threshold = 0.15) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setVisible(true); obs.unobserve(el) } },
      { threshold }
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [threshold])
  return { ref, visible }
}

function FadeUp({ children, delay = 0, className = '' }: { children: React.ReactNode; delay?: number; className?: string }) {
  const { ref, visible } = useScrollReveal()
  return (
    <div
      ref={ref}
      className={`transition-all duration-700 ease-out ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  )
}

function FadeIn({ children, delay = 0, className = '' }: { children: React.ReactNode; delay?: number; className?: string }) {
  const { ref, visible } = useScrollReveal()
  return (
    <div
      ref={ref}
      className={`transition-all duration-700 ease-out ${visible ? 'opacity-100' : 'opacity-0'} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  )
}

const drops = [
  { name: 'Drop 01 — Matte Ti', img: '/cove-drop1-matte-ti-black-ceramic.png', color: 'from-zinc-400 to-zinc-600', price: '$149', badge: 'Matte Ti / Black Ceramic / Forged Carbon' },
  { name: 'Drop 02 — Gunmetal', img: '/cove-drop2-gunmetal-white-ceramic.png', color: 'from-slate-500 to-slate-700', price: '$179', badge: 'Gunmetal PVD / White Ceramic / Twill Carbon' },
  { name: 'Drop 03 — Bronze', img: '/cove-drop3-bronze-black-ceramic.png', color: 'from-amber-600 to-amber-800', price: '$169', badge: 'Bronze PVD / Black Ceramic / G10' },
  { name: 'Limited — Raw Ti', img: '/cove-limited-raw-ti-ceramic.png', color: 'from-gray-300 to-gray-400', price: '$199', badge: 'Raw Ti / Raw Ceramic / 100 Units' },
]

const boldDrops = [
  { name: 'Deep Red', img: '/cove-b1-deep-red-black-ceramic.png', color: 'from-red-800 to-red-950' },
  { name: 'Electric Blue', img: '/cove-b2-electric-blue-white-ceramic.png', color: 'from-blue-600 to-blue-800' },
  { name: 'Midnight Purple', img: '/cove-b3-midnight-purple-black-ceramic.png', color: 'from-purple-700 to-purple-900' },
  { name: 'Aqua Cyan', img: '/cove-b4-aqua-cyan-black-ceramic.png', color: 'from-cyan-600 to-cyan-800' },
]

function App() {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle')
  const [errorMessage, setErrorMessage] = useState('')
  const [memberNumber, setMemberNumber] = useState<number | null>(null)
  const [activeMaterial, setActiveMaterial] = useState<'titanium' | 'ceramic' | 'carbon'>('titanium')
  const [activeDrop, setActiveDrop] = useState(0)
  const [cursorPos, setCursorPos] = useState({ x: 0, y: 0 })
  const [particles, setParticles] = useState<{ x: number; y: number; size: number; delay: number; drift: number }[]>([])

  useEffect(() => {
    const dots = Array.from({ length: 30 }).map(() => ({
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 2.5 + 0.5,
      delay: Math.random() * 6,
      drift: (Math.random() - 0.5) * 20
    }))
    setParticles(dots)
  }, [])

  useEffect(() => {
    const handleMouse = (e: MouseEvent) => {
      setCursorPos({ x: e.clientX / window.innerWidth, y: e.clientY / window.innerHeight })
    }
    window.addEventListener('mousemove', handleMouse)
    return () => window.removeEventListener('mousemove', handleMouse)
  }, [])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!email || !email.includes('@')) {
      setStatus('error')
      setErrorMessage('Please enter a valid email address.')
      return
    }
    setStatus('submitting')
    setErrorMessage('')
    const existing = JSON.parse(localStorage.getItem('cove_waitlist') || '[]')
    if (existing.some((e: any) => e.email === email)) {
      setStatus('error')
      setErrorMessage('This email is already registered on our waitlist!')
      return
    }
    existing.push({ email, signedUpAt: new Date().toISOString() })
    localStorage.setItem('cove_waitlist', JSON.stringify(existing))
    const count = existing.length
    setStatus('success')
    setMemberNumber(1024 + count)
  }

  const materials = {
    titanium: {
      name: 'Aerospace Grade 5 Titanium',
      description: 'Milled from ultra-dense aerospace-grade titanium alloy. Chosen for its extreme strength-to-weight ratio and superb corrosion resistance. It offers the solid mechanical presence of a premium Swiss timekeeper on your keys without adding bulk.',
      spec: 'Tensile Strength: 950 MPa | Weight: 4.43g/cm³ | Finish: Blast-Matte Tactile',
      useCase: 'Best for: Absolute indestructibility and classic metallic feel.',
      img: '/cove-crescent-hero.png'
    },
    ceramic: {
      name: 'Technical Zirconia Ceramic',
      description: 'Diamond-hard technical ceramic used in super-car braking systems and luxury watch bezels. It provides complete scratch resistance and a luxurious, cool glassiness that feels incredibly satisfying to handle.',
      spec: 'Vickers Hardness: 1200 HV | Chemical Inertness: 100% | Finish: Liquid-Gloss Polish',
      useCase: 'Best for: Zero-wear luxury aesthetic and a unique tactile smoothness.',
      img: '/cove-crescent-angle.png'
    },
    carbon: {
      name: 'Multi-Directional Forged Carbon',
      description: 'Sourced from premium hypercar chassis manufacturers. Unlike standard carbon weave, forged carbon uses chopped fibers pressed under immense load to create a deep, organic marble pattern. No two pieces are ever identical.',
      spec: 'Fiber Volume Fraction: 62% | Layup: Multi-directional | Vibe: Organic Technical',
      useCase: 'Best for: Weightless strength and highly unique, numbered edition exclusivity.',
      img: '/cove-deployment-action.png'
    }
  }

  return (
    <div className="min-h-screen bg-[#060608] text-white font-sans relative overflow-x-hidden selection:bg-phosphor-cyan/20 selection:text-phosphor-cyan scroll-smooth">
      
      {/* Parallax bg layers */}
      <div
        className="fixed inset-0 pointer-events-none z-0 transition-transform duration-1000 ease-out"
        style={{
          transform: `translate(${(cursorPos.x - 0.5) * -15}px, ${(cursorPos.y - 0.5) * -15}px)`
        }}
      >
        <div className="absolute top-0 left-0 w-full h-[800px] bg-gradient-to-b from-[#08080c] to-transparent" />
        <div
          className="absolute top-[15%] left-[5%] w-[45%] h-[45%] rounded-full bg-[radial-gradient(circle_at_center,rgba(0,245,255,0.05),transparent_60%)] blur-[150px]"
          style={{ transform: `translate(${(cursorPos.x - 0.5) * 30}px, ${(cursorPos.y - 0.5) * 30}px)` }}
        />
        <div
          className="absolute top-[55%] right-[5%] w-[55%] h-[55%] rounded-full bg-[radial-gradient(circle_at_center,rgba(165,169,180,0.04),transparent_60%)] blur-[150px]"
          style={{ transform: `translate(${(cursorPos.x - 0.5) * -20}px, ${(cursorPos.y - 0.5) * -20}px)` }}
        />
      </div>
      
      {/* Ambient Star Particles */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        {particles.map((p, idx) => (
          <div
            key={idx}
            className="absolute bg-white/15 rounded-full"
            style={{
              left: `${p.x}%`,
              top: `${p.y}%`,
              width: `${p.size}px`,
              height: `${p.size}px`,
              animation: `pulse-glow ${3 + p.drift * 0.3}s ease-in-out infinite`,
              animationDelay: `${p.delay}s`,
            }}
          />
        ))}
      </div>

      {/* Sticky Premium Nav */}
      <header className="sticky top-0 z-50 bg-[#060608]/80 backdrop-blur-xl border-b border-white/[0.04]">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <a href="#" className="flex items-center gap-3 group">
            <img 
              src="/branding/cove_logo.png" 
              alt="Cove Logo" 
              className="h-7 w-auto object-contain brightness-95 group-hover:brightness-100 transition-all duration-500"
            />
            <span className="font-semibold text-sm tracking-[0.25em] text-white uppercase group-hover:text-phosphor-cyan transition-colors duration-300">
              Cove
            </span>
          </a>
          
          <nav className="hidden md:flex gap-10 text-[10px] uppercase tracking-[0.2em] text-titanium-grey">
            <a href="#about" className="hover:text-white transition-colors duration-200 relative after:absolute after:-bottom-1 after:left-0 after:w-0 after:h-[1px] after:bg-phosphor-cyan after:transition-all after:duration-300 hover:after:w-full">The Story</a>
            <a href="#drops" className="hover:text-white transition-colors duration-200 relative after:absolute after:-bottom-1 after:left-0 after:w-0 after:h-[1px] after:bg-phosphor-cyan after:transition-all after:duration-300 hover:after:w-full">Drops</a>
            <a href="#materials" className="hover:text-white transition-colors duration-200 relative after:absolute after:-bottom-1 after:left-0 after:w-0 after:h-[1px] after:bg-phosphor-cyan after:transition-all after:duration-300 hover:after:w-full">Materials</a>
            <a href="#unboxing" className="hover:text-white transition-colors duration-200 relative after:absolute after:-bottom-1 after:left-0 after:w-0 after:h-[1px] after:bg-phosphor-cyan after:transition-all after:duration-300 hover:after:w-full">Unboxing</a>
          </nav>

          <div>
            <a
              href="#waitlist"
              className="text-[10px] uppercase tracking-[0.2em] px-5 py-2.5 rounded-full border border-titanium-grey/25 bg-graphite/40 hover:bg-white hover:text-black hover:border-white transition-all duration-300 shadow-sm"
            >
              Reserve Drop 01
            </a>
          </div>
        </div>
      </header>

      {/* === HERO SECTION === */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 pt-16 pb-24 md:pt-28 md:pb-40">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Hero Content */}
          <FadeUp className="lg:col-span-6 flex flex-col items-start" delay={100}>
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full border border-phosphor-cyan/20 bg-phosphor-cyan/[0.03] mb-6 backdrop-blur-md">
              <span className="w-1.5 h-1.5 rounded-full bg-phosphor-cyan animate-pulse" />
              <span className="text-[9px] uppercase tracking-[0.25em] text-phosphor-cyan font-semibold">Drop 01 Waitlist Open</span>
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-6xl font-light tracking-tight text-white leading-[1.1]">
              Safety, <br />
              <span className="font-serif italic text-titanium-grey">engineered like a tool</span>. <br />
              <span className="font-bold bg-gradient-to-r from-white via-white to-titanium-grey bg-clip-text text-transparent">Designed like nothing else.</span>
            </h1>
            
            <p className="text-sm md:text-base text-titanium-grey max-w-lg mt-6 tracking-wide leading-relaxed font-light">
              Aerospace materials, a proprietary form factor, and a satisfying, tactile deployment mechanism. Built to work flawlessly when you need it, and feel exceptional to carry every second before that.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
              <a
                href="#waitlist"
                className="px-8 py-4 rounded-full bg-white text-black text-xs uppercase tracking-[0.2em] font-semibold hover:bg-phosphor-cyan hover:shadow-[0_0_30px_rgba(0,245,255,0.5)] transition-all duration-500 text-center hover:scale-[1.02] active:scale-[0.98]"
              >
                Join the Drop 01 Waitlist
              </a>
              <a
                href="#drops"
                className="px-8 py-4 rounded-full bg-graphite/40 text-titanium-grey text-xs uppercase tracking-[0.2em] border border-white/[0.08] hover:border-titanium-grey/40 hover:text-white transition-all duration-300 text-center hover:scale-[1.02]"
              >
                View Drops
              </a>
            </div>

            <div className="mt-12 flex items-center gap-8 border-t border-white/[0.05] pt-8 w-full">
              <div className="group cursor-default">
                <span className="block text-[10px] font-mono tracking-widest text-titanium-grey uppercase group-hover:text-phosphor-cyan transition-colors">STATUS</span>
                <span className="block text-sm font-semibold text-white mt-1">Ready for Drop</span>
              </div>
              <div className="group cursor-default">
                <span className="block text-[10px] font-mono tracking-widest text-titanium-grey uppercase group-hover:text-phosphor-cyan transition-colors">EDITIONS</span>
                <span className="block text-sm font-semibold text-white mt-1">Strictly Limited</span>
              </div>
              <div className="group cursor-default">
                <span className="block text-[10px] font-mono tracking-widest text-phosphor-cyan uppercase">ORIGIN</span>
                <span className="block text-sm font-semibold text-white mt-1">Aerospace Tolerances</span>
              </div>
            </div>
          </FadeUp>

          {/* Hero Visual — Product Render */}
          <FadeIn className="lg:col-span-6 relative" delay={300}>
            <div className="absolute -inset-4 bg-gradient-to-r from-phosphor-cyan/10 via-transparent to-transparent rounded-3xl blur-2xl opacity-30 pointer-events-none" />
            <div className="relative bg-white/[0.03] border border-white/[0.06] rounded-2xl p-2 md:p-3 shadow-2xl backdrop-blur-xl">
              <div className="flex justify-between items-center py-2 px-4 border-b border-white/[0.04]">
                <div className="flex gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-400/40" />
                  <span className="w-2.5 h-2.5 rounded-full bg-yellow-400/40" />
                  <span className="w-2.5 h-2.5 rounded-full bg-green-400/40" />
                </div>
                <span className="text-[9px] font-mono tracking-widest text-titanium-grey/60">THE CRESCENT // COVE EDC</span>
              </div>
              
              <div className="relative rounded-xl overflow-hidden aspect-[4/3] group">
                <img
                  src="/cove-crescent-hero.png"
                  alt="Cove Crescent — The flagship self-defense keychain"
                  className="w-full h-full object-cover opacity-90 group-hover:opacity-100 group-hover:scale-[1.03] transition-all duration-1000 ease-out"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#060608]/80 via-transparent to-transparent pointer-events-none" />
                <div className="absolute bottom-4 left-4 right-4 bg-black/60 backdrop-blur-xl border border-white/[0.08] p-4 rounded-lg
                  transform transition-all duration-500 group-hover:translate-y-0 translate-y-2 group-hover:opacity-100 opacity-90">
                  <span className="text-[9px] font-mono text-phosphor-cyan uppercase tracking-widest">[ THE CRESCENT // PRIMARY ]</span>
                  <p className="text-xs text-white mt-1 font-light flex items-center gap-2">
                    <span>Grade 5 Titanium body</span>
                    <span className="w-1 h-1 rounded-full bg-white/30" />
                    <span>Zirconia ceramic striker</span>
                    <span className="w-1 h-1 rounded-full bg-white/30" />
                    <span>40g</span>
                  </p>
                </div>
              </div>
            </div>
          </FadeIn>

        </div>
      </section>

      {/* === MISSION / STORY === */}
      <section id="about" className="relative z-10 border-t border-white/[0.04] py-28 md:py-36">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <FadeUp>
            <span className="text-[10px] uppercase tracking-[0.3em] text-phosphor-cyan font-bold block mb-4">THE MISSION</span>
            <h2 className="text-3xl sm:text-4xl font-light tracking-tight text-white mb-8">
              The best protection is the one you're <span className="font-serif italic text-titanium-grey">already carrying</span>.
            </h2>
          </FadeUp>
          
          <FadeUp delay={150}>
            <div className="space-y-6 text-base md:text-lg text-titanium-grey font-light leading-relaxed max-w-3xl mx-auto">
              <p className="backdrop-blur-sm">
                Cove exists because most self-defense tools are left at home — too bulky, too ugly, too uncomfortable to live with. We engineered Cove to be so effortless to carry, so natural to keep on your keys, that it's always with you. Never in your way. Always in reach.
              </p>
              <p className="text-white/90">
                Your keys go everywhere you do. Now your protection does too. No extra bag. No bulky clip. No lifestyle change. Just safety that fits so seamlessly into your day, you'll forget it's there — until the moment you're glad it is.
              </p>
              <p className="font-serif italic text-white text-xl pt-4">
                It's not armor. It's your keychain. And that's exactly why it works.
              </p>
            </div>
          </FadeUp>
        </div>
      </section>

      {/* === PRODUCT SHOWCASE GALLERY === */}
      <section className="relative z-10 py-20 md:py-28 border-t border-white/[0.04] bg-white/[0.01]">
        <div className="max-w-7xl mx-auto px-6">
          <FadeUp className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-[10px] uppercase tracking-[0.3em] text-titanium-grey font-bold block mb-3">FORM FOLLOWS FUNCTION</span>
            <h2 className="text-3xl md:text-4xl font-light text-white tracking-tight">The Crescent, in detail</h2>
          </FadeUp>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <FadeUp delay={0} className="group">
              <div className="bg-white/[0.02] border border-white/[0.06] rounded-2xl overflow-hidden backdrop-blur-sm hover:border-phosphor-cyan/20 transition-all duration-500 hover:shadow-[0_0_30px_rgba(0,245,255,0.06)]">
                <div className="aspect-square overflow-hidden">
                  <img src="/cove-crescent-angle.png" alt="Crescent three-quarter view" className="w-full h-full object-cover group-hover:scale-105 transition-all duration-700" />
                </div>
                <div className="p-4">
                  <span className="text-[9px] font-mono text-phosphor-cyan tracking-widest uppercase">Sculptural Form</span>
                  <p className="text-xs text-titanium-grey mt-1 font-light">2.6" × 0.9" × 0.45" — aerospace wing profile inspiration</p>
                </div>
              </div>
            </FadeUp>

            <FadeUp delay={100} className="group">
              <div className="bg-white/[0.02] border border-white/[0.06] rounded-2xl overflow-hidden backdrop-blur-sm hover:border-phosphor-cyan/20 transition-all duration-500 hover:shadow-[0_0_30px_rgba(0,245,255,0.06)]">
                <div className="aspect-square overflow-hidden">
                  <img src="/cove-deployment-action.png" alt="Deployment mechanism" className="w-full h-full object-cover group-hover:scale-105 transition-all duration-700" />
                </div>
                <div className="p-4">
                  <span className="text-[9px] font-mono text-phosphor-cyan tracking-widest uppercase">Tension-Slide Mechanism</span>
                  <p className="text-xs text-titanium-grey mt-1 font-light">Three-phase action: detent → crisp break → hard stop</p>
                </div>
              </div>
            </FadeUp>

            <FadeUp delay={200} className="group">
              <div className="bg-white/[0.02] border border-white/[0.06] rounded-2xl overflow-hidden backdrop-blur-sm hover:border-phosphor-cyan/20 transition-all duration-500 hover:shadow-[0_0_30px_rgba(0,245,255,0.06)]">
                <div className="aspect-square overflow-hidden">
                  <img src="/cove-keychain-carried.png" alt="Cove on keychain" className="w-full h-full object-cover group-hover:scale-105 transition-all duration-700" />
                </div>
                <div className="p-4">
                  <span className="text-[9px] font-mono text-phosphor-cyan tracking-widest uppercase">Everyday Carry</span>
                  <p className="text-xs text-titanium-grey mt-1 font-light">Always on your keys. Never in your way. Always in reach.</p>
                </div>
              </div>
            </FadeUp>
          </div>
        </div>
      </section>

      {/* === DROPS / COLORWAY SWATCHES === */}
      <section id="drops" className="relative z-10 py-24 md:py-32 border-t border-white/[0.04]">
        <div className="max-w-7xl mx-auto px-6">
          <FadeUp className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-[10px] uppercase tracking-[0.3em] text-phosphor-cyan font-bold block mb-3">LIMITED EDITIONS</span>
            <h2 className="text-3xl md:text-4xl font-light text-white tracking-tight">Choose your drop</h2>
            <p className="text-sm text-titanium-grey mt-4 font-light">Each drop is a strictly numbered edition with unique material combinations.</p>
          </FadeUp>

          {/* Drop selector */}
          <div className="flex flex-wrap justify-center gap-2 mb-12">
            {drops.map((d, i) => (
              <button
                key={i}
                onClick={() => setActiveDrop(i)}
                className={`px-4 py-2 rounded-full text-[9px] uppercase tracking-[0.2em] font-semibold transition-all duration-300 ${
                  activeDrop === i
                    ? 'bg-white text-black'
                    : 'bg-white/[0.04] text-titanium-grey border border-white/[0.06] hover:bg-white/10'
                }`}
              >
                {d.name}
              </button>
            ))}
          </div>

          {/* Drop showcase */}
          <FadeUp key={activeDrop} className="max-w-4xl mx-auto">
            <div className="bg-white/[0.02] border border-white/[0.06] rounded-3xl overflow-hidden backdrop-blur-md shadow-2xl">
              <div className="grid grid-cols-1 md:grid-cols-2">
                <div className="aspect-square overflow-hidden bg-gradient-to-br from-[#0a0a0f] to-[#111]">
                  <img
                    src={drops[activeDrop].img}
                    alt={drops[activeDrop].name}
                    className="w-full h-full object-cover hover:scale-105 transition-all duration-1000"
                  />
                </div>
                <div className="p-8 md:p-12 flex flex-col justify-center">
                  <span className="text-[9px] font-mono text-phosphor-cyan tracking-widest uppercase mb-2">Edition</span>
                  <h3 className="text-2xl font-light text-white mb-2">{drops[activeDrop].name}</h3>
                  <div className="flex items-center gap-2 mb-4">
                    <div className={`w-4 h-4 rounded-full bg-gradient-to-br ${drops[activeDrop].color}`} />
                    <span className="text-xs text-titanium-grey">{drops[activeDrop].badge}</span>
                  </div>
                  <p className="text-3xl font-light text-white mb-6">{drops[activeDrop].price}</p>
                  <div className="flex items-center gap-2 text-[10px] font-mono text-titanium-grey/60">
                    <span className="w-2 h-2 rounded-full bg-green-400/60 animate-pulse" />
                    <span>Available for pre-order</span>
                  </div>
                </div>
              </div>
            </div>
          </FadeUp>

          {/* Bold colorway previews */}
          <FadeUp delay={200} className="mt-16">
            <div className="text-center mb-8">
              <span className="text-[10px] uppercase tracking-[0.3em] text-titanium-grey font-bold">Future Bold Colorways</span>
              <p className="text-xs text-titanium-grey/60 mt-2">Coming in later drops — sign up for early access</p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {boldDrops.map((d, i) => (
                <div key={i} className="group relative rounded-2xl overflow-hidden border border-white/[0.04] hover:border-phosphor-cyan/20 transition-all duration-500">
                  <div className="aspect-[3/4] overflow-hidden">
                    <img src={d.img} alt={d.name} className="w-full h-full object-cover group-hover:scale-110 transition-all duration-700" />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-[#060608]/80 via-transparent to-transparent" />
                  <div className="absolute bottom-3 left-3">
                    <div className={`w-3 h-3 rounded-full bg-gradient-to-br ${d.color} mb-1`} />
                    <span className="text-[10px] font-mono text-white/70 tracking-wider">{d.name}</span>
                  </div>
                </div>
              ))}
            </div>
          </FadeUp>
        </div>
      </section>

      {/* === DIFFERENTIATORS === */}
      <section className="relative z-10 py-24 md:py-32 border-t border-white/[0.04] bg-white/[0.01]">
        <div className="max-w-7xl mx-auto px-6">
          <FadeUp className="text-center max-w-2xl mx-auto mb-20">
            <span className="text-[10px] uppercase tracking-[0.3em] text-titanium-grey font-bold block mb-3">ENGINEERING INTEGRITY</span>
            <h2 className="text-3xl md:text-4xl font-light text-white tracking-tight">
              What Makes Cove Truly Different
            </h2>
          </FadeUp>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { icon: 'M4 5a1 1 0 011-1h11.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a1 1 0 01-1 1H5a1 1 0 01-1-1V5z', title: 'Proprietary Form Factor', desc: 'Not a claw, not a kubotan, not a whistle. An original sculptural design that breaks every aggressive, tactical cliché in the category.' },
              { icon: 'M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z', title: 'Built Like a Tool', desc: 'Aerospace titanium, technical zirconia ceramic, and forged carbon fiber. Tolerances of fractions of a millimeter. No stamped parts.' },
              { icon: 'M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4', title: 'Anti-Tactical Aesthetic', desc: 'No skulls, no aggression. Clean, sculptural, mysterious. It looks expensive because it is built to function, not to threaten.' },
              { icon: 'M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4', title: 'Scarcity Drops', desc: 'Limited material runs, numbered editions. Each Cove is functional and collectible — built to work and crafted to treasure.' }
            ].map((item, i) => (
              <FadeUp key={i} delay={i * 80}>
                <div className="p-8 rounded-xl bg-white/[0.02] border border-white/[0.05] hover:border-phosphor-cyan/20 hover:bg-white/[0.04] transition-all duration-500 group h-full backdrop-blur-sm hover:shadow-[0_0_25px_rgba(0,245,255,0.04)]">
                  <div className="w-10 h-10 rounded-lg bg-white/[0.03] flex items-center justify-center text-phosphor-cyan mb-6 border border-white/[0.06] group-hover:border-phosphor-cyan/30 group-hover:bg-phosphor-cyan/[0.03] transition-all duration-500">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={item.icon} />
                    </svg>
                  </div>
                  <h3 className="text-base font-semibold text-white tracking-wider uppercase mb-3">{item.title}</h3>
                  <p className="text-xs text-titanium-grey leading-relaxed font-light">{item.desc}</p>
                </div>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      {/* === MATERIALS DEEP DIVE === */}
      <section id="materials" className="relative z-10 py-24 md:py-32 border-t border-white/[0.04]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            <FadeUp className="lg:col-span-5 flex flex-col items-start">
              <span className="text-[10px] uppercase tracking-[0.3em] text-phosphor-cyan font-bold block mb-3">MATERIAL SCIENCE</span>
              <h2 className="text-3xl md:text-4xl font-light text-white tracking-tight leading-tight">
                Aerospace engineering tolerances.
              </h2>
              <p className="text-sm text-titanium-grey mt-4 font-light leading-relaxed">
                We design with materials normally reserved for satellites and high-end watches. Select a finish below to view technical specifications.
              </p>

              <div className="mt-8 flex flex-col gap-3.5 w-full">
                {(Object.keys(materials) as Array<keyof typeof materials>).map((key) => (
                  <button
                    key={key}
                    onClick={() => setActiveMaterial(key)}
                    className={`w-full text-left p-4 rounded-xl border transition-all duration-500 flex items-center justify-between group ${
                      activeMaterial === key
                        ? 'border-phosphor-cyan bg-white/[0.04] text-white shadow-[0_0_20px_rgba(0,245,255,0.08)]'
                        : 'border-white/[0.05] bg-white/[0.01] text-titanium-grey hover:border-white/20 hover:text-white'
                    }`}
                  >
                    <div className="flex flex-col">
                      <span className="text-xs uppercase tracking-[0.15em] font-semibold">
                        {key === 'titanium' ? 'Grade 5 Titanium' : key === 'ceramic' ? 'Zirconia Ceramic' : 'Forged Carbon Fiber'}
                      </span>
                    </div>
                    <span className={`text-[9px] font-mono tracking-widest ${
                      activeMaterial === key ? 'text-phosphor-cyan' : 'text-titanium-grey/40 group-hover:text-titanium-grey'
                    }`}>
                      {activeMaterial === key ? '[ VIEWING SPEC ]' : '[ INSPECT ]'}
                    </span>
                  </button>
                ))}
              </div>
            </FadeUp>

            <FadeIn className="lg:col-span-7" delay={150}>
              <div className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-6 md:p-8 backdrop-blur-md relative overflow-hidden flex flex-col justify-between min-h-[400px] shadow-2xl hover:border-phosphor-cyan/10 transition-all duration-500">
                
                <div className="absolute top-0 right-0 p-4 font-mono text-[9px] text-white/20 tracking-widest uppercase">
                  SPEC // {activeMaterial.toUpperCase()}
                </div>

                <div className="mb-6">
                  <h3 className="text-xl font-semibold uppercase tracking-wider text-white mb-2">
                    {materials[activeMaterial].name}
                  </h3>
                  <span className="inline-block text-[9px] font-mono tracking-widest text-phosphor-cyan uppercase mb-4 bg-phosphor-cyan/[0.05] border border-phosphor-cyan/10 px-2 py-0.5 rounded">
                    {activeMaterial === 'titanium' ? 'Grade 5 Aerospace' : activeMaterial === 'ceramic' ? 'Zirconia Bezels' : 'Multidirectional Chopped'}
                  </span>
                  <p className="text-sm text-titanium-grey leading-relaxed font-light">
                    {materials[activeMaterial].description}
                  </p>
                  <p className="text-xs text-white/80 font-medium mt-3">
                    {materials[activeMaterial].useCase}
                  </p>
                </div>

                <div className="aspect-video rounded-xl overflow-hidden bg-white/[0.02] border border-white/[0.04] mb-4">
                  <img src={materials[activeMaterial].img} alt={materials[activeMaterial].name} className="w-full h-full object-cover opacity-80 hover:opacity-100 transition-opacity duration-500" />
                </div>

                <div className="pt-4 border-t border-white/[0.04]">
                  <span className="text-[10px] uppercase tracking-widest font-mono text-phosphor-cyan block mb-2">
                    Laboratory Diagnostics
                  </span>
                  <div className="bg-white/[0.03] border border-white/[0.04] p-3 rounded-lg font-mono text-[10px] md:text-xs text-titanium-grey leading-relaxed">
                    {materials[activeMaterial].spec}
                  </div>
                </div>

              </div>
            </FadeIn>

          </div>
        </div>
      </section>

      {/* === UNBOXING SECTION === */}
      <section id="unboxing" className="relative z-10 py-24 md:py-32 border-t border-white/[0.04] bg-white/[0.01]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            <FadeUp className="lg:col-span-5 flex flex-col items-start">
              <span className="text-[10px] uppercase tracking-[0.3em] text-titanium-grey font-bold block mb-3">THE UNBOXING EXPERIENCE</span>
              <h2 className="text-3xl md:text-4xl font-light text-white tracking-tight leading-tight">
                An initiation, <br />
                <span className="font-serif italic text-titanium-grey">not just a parcel</span>.
              </h2>
              <p className="text-sm text-titanium-grey mt-4 font-light leading-relaxed">
                Opening a Cove feels like being admitted to an exclusive membership. Inside the high-tech, soft LED-illuminated chamber, you find a collection of hand-serialized artifacts designed to celebrate your commitment to premium safety:
              </p>

              <div className="mt-8 flex flex-col gap-4 text-xs font-light text-titanium-grey w-full">
                {[
                  { num: '[01]', title: 'A Welcome Letter', desc: 'Personalized cardstock with silver-foil branding, formally accepting you into the Cove collective.' },
                  { num: '[02]', title: 'An Enamel Membership Badge', desc: 'An ultra-premium, heavy enamel badge symbolizing belonging. Subtle enough to wear or display.' },
                  { num: '[03]', title: 'A Collectible Token', desc: 'A heavy, CNC-milled collectible token commemorating Drop 01. Feels like receiving a precision trophy.' },
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-4 p-4 rounded-lg bg-white/[0.02] border border-white/[0.04] hover:border-phosphor-cyan/10 hover:bg-white/[0.03] transition-all duration-300">
                    <span className="font-mono text-phosphor-cyan">{item.num}</span>
                    <div>
                      <span className="font-semibold text-white block">{item.title}</span>
                      {item.desc}
                    </div>
                  </div>
                ))}
              </div>
            </FadeUp>

            <FadeIn className="lg:col-span-7" delay={150}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                
                {/* LED Box showcase */}
                <div className="sm:col-span-2 bg-white/[0.02] border border-white/[0.05] rounded-2xl overflow-hidden shadow-xl backdrop-blur-sm hover:border-phosphor-cyan/10 transition-all duration-500">
                  <div className="relative">
                    <div className="absolute inset-0 bg-gradient-to-t from-phosphor-cyan/[0.03] via-transparent to-transparent pointer-events-none" />
                    <img src="/cove-unboxing.png" alt="Cove unboxing experience" className="w-full aspect-video object-cover" />
                    {/* LED glow effect overlay */}
                    <div className="absolute bottom-0 left-0 right-0 h-1/3 bg-gradient-to-t from-phosphor-cyan/[0.06] to-transparent" />
                  </div>
                  <div className="p-5">
                    <span className="text-[9px] font-mono text-phosphor-cyan tracking-wider">LED-ILLUMINATED CHAMBER</span>
                    <p className="text-xs text-titanium-grey mt-1 font-light">
                      Matte black box with soft LED lighting that activates upon sliding open, showcasing the Cove like high jewelry in a display case.
                    </p>
                  </div>
                </div>

                {/* Box detail */}
                <div className="bg-white/[0.02] border border-white/[0.05] rounded-2xl p-4 backdrop-blur-sm hover:border-phosphor-cyan/10 transition-all duration-500">
                  <span className="text-[9px] font-mono text-titanium-grey/60 tracking-wider">EMBOSSED LID</span>
                  <div className="aspect-[4/3] rounded-lg overflow-hidden bg-gradient-to-br from-[#111] to-[#1a1a1a] mt-3 border border-white/[0.04] flex items-center justify-center">
                    <div className="text-center">
                      <svg className="w-12 h-12 mx-auto text-white/20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 5a1 1 0 011-1h11.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a1 1 0 01-1 1H5a1 1 0 01-1-1V5z" />
                      </svg>
                      <span className="text-[8px] font-mono text-white/20 block mt-2 tracking-widest">COVE ▲</span>
                    </div>
                  </div>
                  <p className="text-[11px] text-titanium-grey font-light mt-3 leading-relaxed">
                    Cove logo debossed on the lid — subtle, premium, and unmistakable.
                  </p>
                </div>

                {/* Satin interior */}
                <div className="bg-white/[0.02] border border-white/[0.05] rounded-2xl p-4 backdrop-blur-sm hover:border-phosphor-cyan/10 transition-all duration-500">
                  <span className="text-[9px] font-mono text-titanium-grey/60 tracking-wider">VELVET INTERIOR</span>
                  <div className="aspect-[4/3] rounded-lg overflow-hidden mt-3 border border-white/[0.04] bg-gradient-to-br from-[#1a0a1a] via-[#0d0d15] to-[#111] flex items-center justify-center">
                    <div className="text-center px-4">
                      <div className="w-full h-1 rounded-full bg-gradient-to-r from-transparent via-phosphor-cyan/20 to-transparent mb-3" />
                      <span className="text-[7px] font-mono text-white/15 block tracking-[0.3em] uppercase">Satin-lined precision cradle</span>
                      <div className="w-full h-1 rounded-full bg-gradient-to-r from-transparent via-phosphor-cyan/20 to-transparent mt-3" />
                    </div>
                  </div>
                  <p className="text-[11px] text-titanium-grey font-light mt-3 leading-relaxed">
                    Premium satin or velvet lining holds the Cove securely — presentation worthy of a haute horology timepiece.
                  </p>
                </div>

              </div>
            </FadeIn>

          </div>
        </div>
      </section>

      {/* === WAITLIST === */}
      <section id="waitlist" className="relative z-10 py-24 md:py-32 border-t border-white/[0.04]">
        <div className="max-w-4xl mx-auto px-6">
          <FadeUp>
            <div className="bg-white/[0.02] border border-white/[0.05] rounded-3xl p-8 md:p-16 backdrop-blur-md relative overflow-hidden shadow-2xl text-center hover:border-phosphor-cyan/10 transition-all duration-500">
              
              <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-phosphor-cyan/30 to-transparent opacity-60" />

              <span className="text-[10px] uppercase tracking-[0.3em] text-phosphor-cyan font-bold block mb-4">MEMBERSHIP ACCESS</span>
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-light tracking-tight text-white">
                Secure Your Position
              </h2>
              <p className="text-sm text-titanium-grey max-w-lg mx-auto mt-4 font-light leading-relaxed">
                Cove is built in limited batches. Membership guarantees priority allocations for serial numbered drops and private reservation updates. No financial commitment required today.
              </p>

              <div className="max-w-md mx-auto mt-10">
                {status === 'success' ? (
                  <div className="p-6 rounded-2xl border border-phosphor-cyan/30 bg-phosphor-cyan/[0.02] text-center animate-fade-in">
                    <svg className="w-12 h-12 text-phosphor-cyan mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                    </svg>
                    <h3 className="text-lg font-semibold text-white tracking-wide">Welcome to the Cove Collective.</h3>
                    <p className="text-xs text-titanium-grey mt-2">
                      Your spot is confirmed. You are officially registered as <strong className="text-phosphor-cyan">Member #{memberNumber}</strong>. We will contact you with private checkout instructions and material options.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      disabled={status === 'submitting'}
                      placeholder="ENTER YOUR EMAIL FOR DROP ACCESS"
                      className="w-full px-5 py-4 rounded-full bg-white/[0.03] border border-white/[0.08] focus:outline-none focus:border-phosphor-cyan focus:ring-1 focus:ring-phosphor-cyan/20 text-xs text-white placeholder-white/30 tracking-widest transition-all duration-300 uppercase"
                      required
                    />
                    <button
                      type="submit"
                      disabled={status === 'submitting'}
                      className="w-full sm:w-auto px-8 py-4 rounded-full bg-white text-black text-xs uppercase tracking-[0.2em] font-semibold hover:bg-phosphor-cyan hover:shadow-[0_0_25px_rgba(0,245,255,0.5)] disabled:opacity-50 transition-all duration-300 whitespace-nowrap cursor-pointer hover:scale-[1.02] active:scale-[0.98]"
                    >
                      {status === 'submitting' ? 'SECURING...' : 'JOIN WAITLIST'}
                    </button>
                  </form>
                )}

                {status === 'error' && (
                  <p className="text-xs text-rose-400 mt-3 tracking-wide">{errorMessage}</p>
                )}

                <div className="mt-10 pt-8 border-t border-white/[0.05] flex flex-col items-center">
                  <span className="text-[9px] font-mono text-titanium-grey/40 tracking-widest uppercase block mb-3">
                    Optional Drop 01 VIP Pre-Order
                  </span>
                  
                  <button
                    type="button"
                    onClick={() => alert("Payment link integration placeholder — Stripe links will activate when physical stock is serialized.")}
                    className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-[#635BFF] text-white text-[11px] font-medium uppercase tracking-[0.15em] hover:bg-[#7a73ff] hover:shadow-[0_0_20px_rgba(99,91,255,0.3)] transition-all duration-300 cursor-pointer border border-white/[0.05] hover:scale-[1.02] active:scale-[0.98]"
                  >
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M20 4H4c-1.11 0-1.99.89-1.99 2L2 18c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V6c0-1.11-.89-2-2-2zm0 14H4v-6h16v6zm0-10H4V6h16v2z" />
                    </svg>
                    <span>VIP Place Reservation ($10 Deposit via Stripe)</span>
                  </button>
                  
                  <p className="text-[9px] text-titanium-grey/50 mt-4 leading-normal max-w-sm">
                    VIP members get guaranteed serial numbers #1-100, custom engraving option, and early shipping. Securely processed by Stripe. Refundable anytime.
                  </p>
                </div>

              </div>

            </div>
          </FadeUp>
        </div>
      </section>

      {/* === FOOTER === */}
      <footer className="relative z-10 border-t border-white/[0.04] bg-[#060608] py-12 md:py-16 text-xs text-titanium-grey">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-8">
          
          <div className="flex items-center gap-4">
            <img 
              src="/branding/cove_logo.png" 
              alt="Cove Logo" 
              className="h-6 w-auto object-contain opacity-70"
            />
            <span className="font-semibold tracking-[0.25em] text-white uppercase text-xs">Cove</span>
            <span className="text-white/10">|</span>
            <span className="font-light text-titanium-grey/60">© 2026 Cove Defense. Engineered for carry.</span>
          </div>

          <div className="flex gap-8 font-mono text-[9px] tracking-widest text-titanium-grey/50">
            <span className="hover:text-phosphor-cyan transition-colors cursor-default">NO WHISTLES</span>
            <span className="opacity-30">|</span>
            <span className="hover:text-phosphor-cyan transition-colors cursor-default">NO CLAWS</span>
            <span className="opacity-30">|</span>
            <span className="hover:text-phosphor-cyan transition-colors cursor-default">GRADE 5 TITANIUM</span>
          </div>

        </div>
      </footer>

      <style>{`
        @keyframes pulse-glow {
          0%, 100% { opacity: 0.15; transform: scale(1); }
          50% { opacity: 0.4; transform: scale(1.3); }
        }
        html {
          scroll-behavior: smooth;
        }
      `}</style>
    </div>
  )
}

export default App