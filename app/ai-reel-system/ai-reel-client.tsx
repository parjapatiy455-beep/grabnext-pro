"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { StoreHeader } from "@/components/store-header"
import { useCart } from "@/contexts/cart-context"
import { getActivePixelId, trackAddToCart, trackViewContent } from "@/lib/pixel"
import { toast } from "@/hooks/use-toast"
import type { Product } from "@/lib/types"
import { Check, Copy, Play, Volume2, VolumeX, X, Zap, ShieldCheck, Infinity as InfinityIcon, ChevronDown } from "lucide-react"

const MEDIA = {
  heroVideo: "https://motion.rohitautomates.com/wp-content/uploads/2026/12/ai-reels-system-hero-section-video-motion.rohitautomates.mp4",
  heroPoster: "https://motion.rohitautomates.com/wp-content/uploads/2026/12/how-to-use-poster-v2.webp",
  proofReels: [
    {
      handle: "@igeeksblog",
      views: "64M views",
      followers: "250K followers",
      mult: "256× their follower count",
      note: "3D animation, all by Gemini",
      video: "https://motion.rohitautomates.com/wp-content/uploads/2026/12/3D-airpodes-reel.mp4",
      poster: "https://motion.rohitautomates.com/wp-content/uploads/2026/12/airpods-reel-v2-poster.webp",
    },
    {
      handle: "@arthshala.wave",
      views: "12M views",
      followers: "1,448 followers",
      mult: "8,287× their follower count",
      note: "Fully animated by Gemini",
      video: "https://motion.rohitautomates.com/wp-content/uploads/2026/12/3D-SIP-vs-FD-reel.mp4",
      poster: "https://motion.rohitautomates.com/wp-content/uploads/2026/12/sip-vs-fd-reel-v2-poster.webp",
    },
    {
      handle: "@zackdfilms",
      views: "114M views",
      followers: "11M followers",
      mult: "10× their follower count",
      note: "Fully animated by Gemini",
      video: "https://motion.rohitautomates.com/wp-content/uploads/2026/12/3D-soldier-reel.mp4",
      poster: "https://motion.rohitautomates.com/wp-content/uploads/2026/12/soldier-reel-v2-poster.webp",
    },
  ],
  nicheReels: [
    {
      likes: "4.2M",
      shares: "1.3M",
      handle: "@yourbrand",
      caption: "Where your salary really goes",
      prompt: "/reel where your salary goes",
      tags: ["English", "Finance"],
      video: "https://motion.rohitautomates.com/wp-content/uploads/2026/12/niche-reel-money-inr.mp4",
      poster: "https://motion.rohitautomates.com/wp-content/uploads/2026/12/niche-reel-money-inr.webp",
    },
    {
      likes: "1.1M",
      shares: "300K",
      handle: "@yourbrand",
      caption: "Why nobody's really watching you",
      prompt: "/reel the spotlight effect",
      tags: ["English", "Psychology"],
      video: "https://motion.rohitautomates.com/wp-content/uploads/2026/12/niche-reel-mind.mp4",
      poster: "https://motion.rohitautomates.com/wp-content/uploads/2026/12/niche-reel-mind.webp",
    },
    {
      likes: "2.9M",
      shares: "846K",
      handle: "@yourbrand",
      caption: "Get 10 hours a week back with AI",
      prompt: "/reel save 10 hours a week with AI",
      tags: ["English", "Tech & AI"],
      video: "https://motion.rohitautomates.com/wp-content/uploads/2026/12/niche-reel-ai.mp4",
      poster: "https://motion.rohitautomates.com/wp-content/uploads/2026/12/niche-reel-ai.webp",
    },
  ],
  avatars: {
    anjali: "https://motion.rohitautomates.com/wp-content/uploads/2026/12/reviews-anjali-verma.webp",
    abhinav: "https://motion.rohitautomates.com/wp-content/uploads/2026/12/reviews-guddu.webp",
    aditya: "https://motion.rohitautomates.com/wp-content/uploads/2026/12/reviews-aditya.webp",
  },
  paymentLogos: "https://motion.rohitautomates.com/wp-content/uploads/2026/12/payment-logos-600w.webp",
  whatsappScreenshots: [
    "https://motion.rohitautomates.com/wp-content/uploads/2026/12/Claude-Skills-Whatsapp-Reviews-05-1.webp",
    "https://motion.rohitautomates.com/wp-content/uploads/2026/12/Claude-Skills-Whatsapp-Reviews-06-1.webp",
    "https://motion.rohitautomates.com/wp-content/uploads/2026/12/Claude-Skills-Whatsapp-Reviews-07-1.webp",
    "https://motion.rohitautomates.com/wp-content/uploads/2026/12/Claude-Skills-Whatsapp-Reviews-08-1.webp",
  ],
  tutorialVideo: "https://motion.rohitautomates.com/wp-content/uploads/2026/12/how-to-use-ai-reels-system-video-motion.rohitautomates.mp4",
  tutorialPoster: "https://motion.rohitautomates.com/wp-content/uploads/2026/12/how-to-use-poster-v2.webp",
}

const MODULES = [
  { folder: "01_engines/", desc: "Motion graphics engine: spring physics, zoom kicks, whip pans and 3D depth.", tag: "Motion", isBonus: false },
  { folder: "02_writing/", desc: "Hook formulas, curiosity loops and the pacing rules that keep people watching.", tag: "Hooks", isBonus: false },
  { folder: "03_voice/", desc: "Natural AI voiceover in any language, or use your own voice.", tag: "Voice", isBonus: false },
  { folder: "04_sound/", desc: "Music and sound effects on every beat, mixed under the voice.", tag: "Audio", isBonus: false },
  { folder: "05_captions/", desc: "Word-timed kinetic captions, kept inside Instagram’s safe zones.", tag: "Text", isBonus: false },
  { folder: "06_scenes/", desc: "Ready scenes: hooks, lists, charts, comparisons and calls-to-action.", tag: "Library", isBonus: false },
  { folder: "07_quality/", desc: "Gemini watches its own render and fixes flat moments before you see it.", tag: "QA", isBonus: false },
  { folder: "08_setup/", desc: "Guided setup: Gemini checks your laptop and walks you through every step.", tag: "Win + Mac", isBonus: false },
  { folder: "09_licence/", desc: "Commercial licence: make reels for your own brand or for clients.", tag: "Commercial", isBonus: false },
  { folder: "bonus/", desc: "Step-by-step setup video guide and an Instagram content planner.", tag: "FREE", isBonus: true },
]

const FAQS = [
  {
    q: "What exactly will I receive after I pay?",
    a: "You get an instant download link via email and WhatsApp containing the full AI Reel System folder (all 9 modules), the Step-by-Step Setup Video Guide, and the Instagram Content Planner immediately after checkout.",
  },
  {
    q: 'Will I also receive "Step by Step Setup Videos"?',
    a: "YES. You receive complete step-by-step setup and reel generation videos showing everything clearly on Windows and Mac.",
  },
  {
    q: "Do I need a paid Gemini plan to use this?",
    a: "No! It runs inside Google Gemini (Gemini CLI / Antigravity) and works smoothly even on the free plan — no expensive monthly subscription required.",
  },
  {
    q: "Do I need coding or video editing skills to use these?",
    a: "No coding or editing skills needed. You type plain words like /reel your topic, and the guided setup + video guide walks you through everything.",
  },
  {
    q: "Can I generate these reels from my mobile phone?",
    a: "No. Reels are generated and rendered on a Windows or Mac laptop/PC, and then you can send the final video to your phone to post.",
  },
  {
    q: "How many languages does it support?",
    a: "It supports all languages — English, Hindi, Hinglish, Marathi, Tamil, Telugu, Spanish, Arabic, and more.",
  },
  {
    q: "Do I need to show my face or record my voice?",
    a: "No. You don't need to show your face or record your voice. The reels are fully animated with AI voiceover and Gemini does everything, making them ideal for faceless pages.",
  },
  {
    q: "Can I use these for my client work?",
    a: "Yes, commercial and client work is included so you can create reels for your own brand as well as for clients.",
  },
  {
    q: "Is ₹499 a one-time payment, or does it renew?",
    a: "THIS IS A ONE TIME PAYMENT ONLY with LIFETIME VALIDITY. No subscription or recurring charges.",
  },
  {
    q: "How can I contact support?",
    a: "You can reach our official GrabNext WhatsApp support directly at +91 75001 67987 or via our Contact page anytime.",
  },
]

export function AiReelClient({ initialProduct }: { initialProduct: Product }) {
  const router = useRouter()
  const { replaceCart } = useCart()
  const [product] = useState<Product>(initialProduct)

  const price = Number(product.price) || 499
  const originalPrice = Number(product.originalPrice) || 2499

  // Hero & Tutorial video play states
  const heroVideoRef = useRef<HTMLVideoElement>(null)
  const [heroPlaying, setHeroPlaying] = useState(false)
  const tutVideoRef = useRef<HTMLVideoElement>(null)
  const [tutPlaying, setTutPlaying] = useState(false)

  // Sound toggles for 3 proof reels & 3 niche reels
  const proofVideoRefs = useRef<Array<HTMLVideoElement | null>>([])
  const [proofUnmutedIdx, setProofUnmutedIdx] = useState<number | null>(null)
  const nicheVideoRefs = useRef<Array<HTMLVideoElement | null>>([])
  const [nicheUnmutedIdx, setNicheUnmutedIdx] = useState<number | null>(null)

  // Coupon & timers
  const [copiedCode, setCopiedCode] = useState(false)
  const [couponSeconds, setCouponSeconds] = useState(4 * 60 + 51)
  const [launchSeconds, setLaunchSeconds] = useState(11 * 3600 + 42 * 60 + 18)

  // Review screenshot lightbox
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null)

  // Track Meta Pixel ViewContent once with strict multi-pixel isolation
  const hasTrackedViewRef = useRef(false)
  useEffect(() => {
    if (hasTrackedViewRef.current) return
    hasTrackedViewRef.current = true
    try {
      const targetPixel = getActivePixelId(product.metaPixelId)
      trackViewContent(
        {
          content_name: product.title,
          content_ids: [product.id],
          contents: [{ id: product.id, quantity: 1, item_price: price }],
          value: price,
          currency: "INR",
        },
        undefined,
        targetPixel || product.metaPixelId || null
      )
    } catch {}
  }, [product.id, product.title, product.metaPixelId, price])

  // Countdown timers
  useEffect(() => {
    const id = setInterval(() => {
      setCouponSeconds((s) => (s > 1 ? s - 1 : 4 * 60 + 59))
      setLaunchSeconds((s) => (s > 1 ? s - 1 : 11 * 3600 + 59 * 60 + 59))
    }, 1000)
    return () => clearInterval(id)
  }, [])

  // Close lightbox on Escape
  useEffect(() => {
    if (!lightboxSrc) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxSrc(null)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [lightboxSrc])

  const handleBuy = () => {
    try {
      const targetPixel = getActivePixelId(product.metaPixelId)
      trackAddToCart(
        {
          content_name: product.title,
          content_ids: [product.id],
          contents: [{ id: product.id, quantity: 1, item_price: price }],
          value: price,
          currency: "INR",
        },
        undefined,
        targetPixel || product.metaPixelId || null
      )
    } catch {}
    replaceCart(product, 1, false)
    router.push("/checkout")
  }

  const handleCopyCoupon = () => {
    try {
      navigator.clipboard.writeText("LIMITED10")
      setCopiedCode(true)
      toast({ title: "✅ Coupon LIMITED10 copied! Apply it at checkout." })
      setTimeout(() => setCopiedCode(false), 3000)
    } catch {}
  }

  const toggleHeroPlay = () => {
    const vid = heroVideoRef.current
    if (!vid) return
    setHeroPlaying(true)
    vid.muted = false
    vid.controls = true
    vid.play().catch(() => {})
  }

  const toggleTutorialPlay = () => {
    const vid = tutVideoRef.current
    if (!vid) return
    setTutPlaying(true)
    vid.muted = false
    vid.controls = true
    vid.play().catch(() => {})
  }

  const toggleProofAudio = (idx: number) => {
    const next = proofUnmutedIdx === idx ? null : idx
    setProofUnmutedIdx(next)
    proofVideoRefs.current.forEach((v, i) => {
      if (!v) return
      v.muted = next !== i
      if (next === i) v.play().catch(() => {})
    })
  }

  const toggleNicheAudio = (idx: number) => {
    const next = nicheUnmutedIdx === idx ? null : idx
    setNicheUnmutedIdx(next)
    nicheVideoRefs.current.forEach((v, i) => {
      if (!v) return
      v.muted = next !== i
      if (next === i) v.play().catch(() => {})
    })
  }

  const cMin = String(Math.floor(couponSeconds / 60)).padStart(2, "0")
  const cSec = String(couponSeconds % 60).padStart(2, "0")
  const lHrs = String(Math.floor(launchSeconds / 3600)).padStart(2, "0")
  const lMin = String(Math.floor((launchSeconds % 3600) / 60)).padStart(2, "0")
  const lSec = String(launchSeconds % 60).padStart(2, "0")

  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link
        href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&display=swap"
        rel="stylesheet"
      />
      <style jsx global>{`
        .bzx {
          --bg: #0b0b0a;
          --card: #161310;
          --card2: #1b1815;
          --p: #c8c8c8;
          --p2: #bdbdbd;
          --mu: #909090;
          --or: #ff7a47;
          --or2: #ff8248;
          --or3: #ff682e;
          --grn: #36ff1c;
          --bd: rgba(255, 255, 255, 0.2);
          --bd2: rgba(246, 243, 238, 0.1);
          --line: rgba(255, 255, 255, 0.18);
          --fh: "Space Grotesk", -apple-system, BlinkMacSystemFont, sans-serif;
          --f: "Inter", -apple-system, BlinkMacSystemFont, sans-serif;
          --m: "JetBrains Mono", monospace;
          background: var(--bg);
          color: #ffffff;
          font-family: var(--f);
          -webkit-font-smoothing: antialiased;
        }
        .bzx ::selection {
          background: #ff6225;
          color: #ffffff;
        }
        @keyframes bzPulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(47, 211, 110, 0.55); }
          50% { box-shadow: 0 0 0 7px rgba(47, 211, 110, 0); }
        }
        @keyframes bzCaret {
          0%, 49% { opacity: 1; }
          50%, 100% { opacity: 0; }
        }
        @keyframes bzShine {
          0% { transform: translateX(-140%) skewX(-20deg); }
          45%, 100% { transform: translateX(260%) skewX(-20deg); }
        }
        .bz-dot-pulse { animation: bzPulse 2s infinite; }
        .bz-caret { animation: bzCaret 1.05s infinite; }
        .bz-shine-el { animation: bzShine 3.2s infinite; }
        .bz-hl {
          background: linear-gradient(90deg, #ff8557, #ffa07c, #ffded2);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .bz-view-grad {
          background: linear-gradient(180deg, #ffffff 0%, #ffd2bd 45%, #ff7a47 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .bz-b1 {
          border-radius: 999px;
          background: #ffffff;
          color: #000000;
          font-family: var(--f);
          font-weight: 600;
          box-shadow: 0 5px 13px rgba(255, 104, 46, 0.43);
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }
        .bz-b1:hover {
          transform: translateY(-3px);
          box-shadow: 0 10px 24px rgba(255, 104, 46, 0.58);
        }
        .bz-b2 {
          border-radius: 999px;
          background: #141414;
          border: 1px solid rgba(255, 255, 255, 0.34);
          color: #ffffff;
          font-family: var(--f);
          font-weight: 500;
          box-shadow: 0 5px 13px rgba(255, 255, 255, 0.14);
          transition: transform 0.2s ease, border-color 0.2s ease;
        }
        .bz-b2:hover {
          transform: translateY(-2px);
          border-color: rgba(255, 255, 255, 0.6);
        }
      `}</style>

      {product.lpShowHeader && <StoreHeader />}

      <div className="bzx min-h-screen w-full overflow-x-clip pb-28">
        {/* 1. Top Announcement Bar */}
        <div className="w-full bg-[#ff6f38] text-white text-center py-2 px-3 text-xs sm:text-[13px] font-bold tracking-wide uppercase">
          🔥 BUILD YOUR ENTIRE REEL USING GOOGLE GEMINI
        </div>

        {/* Custom GrabNext Funnel Header */}
        <header className="w-full border-b border-white/15 bg-[#0b0b0a]/95 backdrop-blur-md sticky top-0 z-40">
          <div className="max-w-[1260px] mx-auto px-4 sm:px-[30px] h-[68px] flex items-center justify-between gap-4">
            <Link href="/" className="flex items-center shrink-0">
              <div className="bg-white/95 px-3 py-1 rounded-xl shadow-sm flex items-center">
                <img
                  src="/logo.webp"
                  alt="GrabNext Logo"
                  className="h-7 sm:h-8 w-auto object-contain"
                />
              </div>
            </Link>

            <button
              type="button"
              onClick={handleBuy}
              className="px-5 py-2.5 rounded-full bg-[#ff6f38] hover:bg-[#ff7a47] text-white text-xs sm:text-sm font-bold shadow-[0_4px_16px_rgba(255,111,56,0.4)] transition-all hover:-translate-y-0.5 cursor-pointer"
            >
              Get Instant Access
            </button>
          </div>
        </header>

        {/* 2. HERO SECTION */}
        <section
          className="w-full border-b border-white/15 py-12 lg:py-[72px]"
          style={{
            background: "radial-gradient(at 100% 45%, rgba(255,82,29,.17) 0%, #0b0b0a 54%)",
          }}
        >
          <div className="max-w-[1260px] mx-auto px-4 sm:px-[30px] grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Left Column */}
            <div className="lg:col-span-7 space-y-5">
              {/* Pill */}
              <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-[#1b1815] border border-white/15 text-xs sm:text-[13px] text-[#e5e5e5] font-medium">
                <span className="h-2.5 w-2.5 rounded-full bg-[#2fd36e] bz-dot-pulse inline-block" />
                <span>For creators, coaches &amp; businesses</span>
              </div>

              {/* H1 Headline */}
              <h1
                className="text-[36px] sm:text-[48px] lg:text-[58px] font-semibold leading-[1.08] tracking-[-1.6px] text-white"
                style={{ fontFamily: "var(--fh)" }}
              >
                <span className="block">
                  Type one line.<span className="text-[#ff7a47] bz-caret ml-0.5">|</span>
                </span>
                <span className="block mt-1">
                  Gemini makes the{" "}
                  <span className="relative inline-block">
                    entire reel.
                    <svg
                      viewBox="0 0 280 18"
                      fill="none"
                      className="w-full h-3.5 -mt-1 block"
                      preserveAspectRatio="none"
                    >
                      <path
                        d="M2 12 C 65 3, 195 3, 278 11"
                        stroke="#ff7a2f"
                        strokeWidth="4.5"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                </span>
              </h1>

              {/* Subheadline */}
              <p className="text-lg sm:text-[22px] text-[#e8e8e8] font-medium leading-snug">
                …and you never pay a video editor{" "}
                <span className="text-[#ff7a47] font-bold">₹1,000 per reel</span> again.
              </p>

              {/* Lead Copy */}
              <p className="text-base sm:text-[18px] text-[#c8c8c8] leading-relaxed max-w-[600px]">
                Add it to Google Gemini once. Type{" "}
                <code
                  className="px-2 py-0.5 rounded-md bg-[#1b1815] border border-white/20 text-[#ffb294] text-sm sm:text-[15px]"
                  style={{ fontFamily: "var(--m)" }}
                >
                  make me a reel about (your topic)
                </code>{" "}
                and get a ready-to-post reel with script, voiceover, motion, captions and music, in any language.
              </p>

              {/* Pricing Line */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <span className="text-2xl sm:text-[30px] font-bold text-white" style={{ fontFamily: "var(--fh)" }}>
                  Rs. {price}.00
                </span>
                <span className="text-base sm:text-lg text-[#909090] line-through">
                  ₹ {originalPrice.toLocaleString("en-IN")}
                </span>
                <span className="hidden lg:inline-flex items-center px-2.5 py-1 rounded bg-[#ff0000] text-white text-[11px] font-bold tracking-wider uppercase">
                  80% OFF · ONE-TIME PAYMENT
                </span>
              </div>

              {/* CTAs */}
              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <button
                  type="button"
                  onClick={handleBuy}
                  className="bz-b1 px-7 py-4 text-base sm:text-[18px] cursor-pointer"
                >
                  Get the AI Reel System - ₹{price}
                </button>
                <a
                  href="#proof"
                  className="bz-b2 px-7 py-4 text-base sm:text-[17px] inline-flex items-center justify-center"
                >
                  See sample reels
                </a>
              </div>

              {/* Social Proof Pill */}
              <div className="inline-flex flex-wrap items-center gap-3 pt-2">
                <div className="flex -space-x-2.5">
                  <img src={MEDIA.avatars.anjali} alt="Customer 1" className="h-9 w-9 rounded-full object-cover border-2 border-[#0b0b0a]" />
                  <img src={MEDIA.avatars.abhinav} alt="Customer 2" className="h-9 w-9 rounded-full object-cover border-2 border-[#0b0b0a]" />
                  <img src={MEDIA.avatars.aditya} alt="Customer 3" className="h-9 w-9 rounded-full object-cover border-2 border-[#0b0b0a]" />
                </div>
                <div className="flex items-center gap-2 text-xs sm:text-sm">
                  <span className="font-bold text-white">4.92 /5</span>
                  <span className="text-[#ffb547] tracking-tight">★★★★★</span>
                  <span className="text-[#bdbdbd]">Loved by our Customers</span>
                </div>
              </div>
            </div>

            {/* Right Column: Demo Video Window + Coupon Card */}
            <div className="lg:col-span-5 space-y-5">
              {/* Demo Window */}
              <div
                className="rounded-2xl border border-white/20 overflow-hidden shadow-2xl"
                style={{ background: "linear-gradient(165deg, #1b1815, #141210 55%, #100f0e)" }}
              >
                <div className="px-4 py-2.5 border-b border-white/10 flex items-center justify-between text-xs text-[#9f988e]">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
                  </div>
                  <span style={{ fontFamily: "var(--m)" }}>ai-reel-system · demo.mp4</span>
                  <span className="w-8" />
                </div>

                <div className="relative aspect-video bg-black">
                  <video
                    ref={heroVideoRef}
                    src={MEDIA.heroVideo}
                    poster={MEDIA.heroPoster}
                    preload="metadata"
                    playsInline
                    className="w-full h-full object-cover"
                  />
                  {!heroPlaying && (
                    <button
                      type="button"
                      onClick={toggleHeroPlay}
                      aria-label="Play the 35-second demo video with sound"
                      className="absolute inset-0 flex flex-col items-center justify-center bg-black/35 hover:bg-black/25 transition-colors cursor-pointer group"
                    >
                      <div className="h-16 w-16 rounded-full bg-[#ff7a47] group-hover:scale-110 transition-transform flex items-center justify-center shadow-[0_0_30px_rgba(255,122,71,0.7)]">
                        <Play className="h-7 w-7 text-white fill-white ml-1" />
                      </div>
                      <span className="mt-4 px-3.5 py-1.5 rounded-full bg-black/75 border border-white/20 text-xs font-medium text-white">
                        Watch with sound · 0:35
                      </span>
                    </button>
                  )}
                </div>

                <div
                  className="px-4 py-2.5 border-t border-white/10 flex items-center justify-between text-[11px] text-[#9f988e]"
                  style={{ fontFamily: "var(--m)" }}
                >
                  <span>setup → one line → finished reel</span>
                  <span>0:35</span>
                </div>
              </div>

              {/* Coupon & Countdown Card */}
              <div className="relative rounded-2xl bg-[#17130f] border border-white/20 p-4 sm:p-5 pt-6">
                <div className="absolute -top-3 left-4 bg-[#ff0000] text-white text-[11px] font-bold px-3 py-1 rounded-md tracking-wider uppercase shadow-md">
                  FLAT 10% OFF | LIMITED TIME OFFER
                </div>

                <div className="flex items-center justify-between gap-2 bg-white rounded-full p-1.5 pl-4 mt-1">
                  <span
                    className="text-sm sm:text-base font-bold text-[#0b0b0a] tracking-wider"
                    style={{ fontFamily: "var(--m)" }}
                  >
                    LIMITED10
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyCoupon}
                    className={`px-4 py-2 rounded-full text-xs font-bold text-white transition-colors flex items-center gap-1.5 cursor-pointer ${
                      copiedCode ? "bg-[#22c55e]" : "bg-[#ff7a47] hover:bg-[#ff682e]"
                    }`}
                  >
                    {copiedCode ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copiedCode ? "Copied!" : "Copy code"}
                  </button>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs text-[#c8c8c8]">Apply it at checkout for an extra 10% off.</p>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-[#909090]">Offer ends in</span>
                    <div className="flex items-center gap-1.5" style={{ fontFamily: "var(--m)" }}>
                      <div className="px-2 py-1 rounded bg-[#241c17] border border-white/10 text-center">
                        <span className="text-sm font-bold text-[#ff9e9e]">{cMin}</span>
                        <span className="block text-[9px] text-[#909090]">Min</span>
                      </div>
                      <span className="text-[#ff9e9e] font-bold">:</span>
                      <div className="px-2 py-1 rounded bg-[#241c17] border border-white/10 text-center">
                        <span className="text-sm font-bold text-[#ff9e9e]">{cSec}</span>
                        <span className="block text-[9px] text-[#909090]">Sec</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. TRUST STRIP */}
        <section className="w-full bg-[#131311] border-b border-white/15 py-4">
          <div className="max-w-[1260px] mx-auto px-4 sm:px-[30px] flex flex-wrap items-center justify-center sm:justify-between gap-4 text-xs sm:text-sm text-[#e5e5e5] font-medium">
            {[
              "Instant download",
              "Unlimited reels",
              "Step-by-step video included",
              "Secure checkout",
              "Lifetime access",
            ].map((item) => (
              <div key={item} className="flex items-center gap-2">
                <span className="h-5 w-5 rounded-full bg-[#22c55e]/20 text-[#22c55e] flex items-center justify-center">
                  <Check className="h-3 w-3 stroke-[3]" />
                </span>
                <span>{item}</span>
              </div>
            ))}
          </div>
        </section>

        {/* 4. VIRAL PROOF SECTION (#proof) */}
        <section
          id="proof"
          className="w-full border-b border-white/15 py-16 sm:py-[80px]"
          style={{
            background: "radial-gradient(at top center, rgba(255,98,50,.13) 0%, #0b0b0a 35%)",
          }}
        >
          <div className="max-w-[1260px] mx-auto px-4 sm:px-[30px]">
            <div className="text-center max-w-3xl mx-auto space-y-3">
              <p className="text-sm sm:text-[17px] uppercase tracking-[2.7px] text-[#ff7a47] font-semibold" style={{ fontFamily: "var(--fh)" }}>
                The format works
              </p>
              <h2 className="text-3xl sm:text-[43px] font-medium leading-[1.15] tracking-[-0.7px] text-white" style={{ fontFamily: "var(--fh)" }}>
                Creators are pulling millions of views with AI-animated reels.
              </h2>
              <p className="text-base sm:text-[18px] text-[#c8c8c8]">
                Faceless, AI-animated explainers are all over your feed, and the best ones cross a million views. The AI Reel System makes reels in this exact style, from one line.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                {[
                  "190M+ views across these 3 reels",
                  "All 3 of them crossed 1M",
                  "Up to 8,287× their follower count",
                ].map((stat) => (
                  <span
                    key={stat}
                    className="px-3.5 py-1.5 rounded-full bg-[#1b1815] border border-white/15 text-xs sm:text-[13px] font-medium text-[#f1f1f1]"
                  >
                    {stat}
                  </span>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
              {MEDIA.proofReels.map((reel, idx) => {
                const isUnmuted = proofUnmutedIdx === idx
                return (
                  <div
                    key={reel.handle}
                    className="rounded-2xl bg-[#161310] border border-white/15 overflow-hidden flex flex-col"
                  >
                    <div className="relative aspect-[9/16] bg-black">
                      <video
                        ref={(el) => { proofVideoRefs.current[idx] = el }}
                        src={reel.video}
                        poster={reel.poster}
                        autoPlay
                        loop
                        muted={proofUnmutedIdx !== idx}
                        playsInline
                        preload="metadata"
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => toggleProofAudio(idx)}
                        className={`absolute bottom-3 left-3 px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 border backdrop-blur-md transition-colors cursor-pointer ${
                          isUnmuted
                            ? "bg-[#22c55e] border-[#22c55e] text-black"
                            : "bg-black/70 border-white/25 text-white hover:bg-black/90"
                        }`}
                      >
                        {isUnmuted ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
                        <span>{isUnmuted ? "Sound on" : "Tap for sound"}</span>
                      </button>
                    </div>
                    <div className="p-4 space-y-2">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-2xl font-bold bz-view-grad" style={{ fontFamily: "var(--fh)" }}>
                          {reel.views}
                        </span>
                        <span className="text-xs text-[#909090]">{reel.followers}</span>
                      </div>
                      <div className="inline-block px-2.5 py-0.5 rounded-full bg-[#22c55e]/15 text-[#4ade80] text-[11px] font-semibold">
                        {reel.mult}
                      </div>
                      <div className="pt-1 flex items-center justify-between text-xs text-[#c8c8c8] border-t border-white/10">
                        <span className="font-semibold text-white">{reel.handle}</span>
                        <span>{reel.note}</span>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>

            <div className="mt-10 text-center space-y-2">
              <button type="button" onClick={handleBuy} className="bz-b1 px-8 py-4 text-base sm:text-[18px] cursor-pointer">
                Make reels like these - ₹{price}
              </button>
              <p className="text-xs text-[#909090]">The complete AI Reel System · one-time ₹{price}</p>
            </div>
          </div>
        </section>

        {/* 5. PROBLEM / MARKET TIMING SECTION */}
        <section className="w-full border-b border-white/15 py-16 sm:py-[80px]">
          <div className="max-w-[1260px] mx-auto px-4 sm:px-[30px]">
            <div className="text-center max-w-3xl mx-auto space-y-3">
              <p className="text-sm sm:text-[17px] uppercase tracking-[2.7px] text-[#ff7a47] font-semibold" style={{ fontFamily: "var(--fh)" }}>
                Don&apos;t be left behind
              </p>
              <h2 className="text-3xl sm:text-[43px] font-medium leading-[1.15] tracking-[-0.7px] text-white" style={{ fontFamily: "var(--fh)" }}>
                AI-animated reels are the new gold rush. The window is still open.
              </h2>
              <p className="text-base sm:text-[18px] text-[#c8c8c8]">
                Every few years a new format rewards whoever moves first. Right now it&apos;s AI-animated reels, and very few creators have a system that makes them well.
              </p>
            </div>

            {/* Progress Bar */}
            <div className="max-w-3xl mx-auto mt-10 mb-8">
              <div className="relative h-3 rounded-full bg-gradient-to-r from-[#22c55e] via-[#f59e0b] to-[#ef4444]">
                <div
                  className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-5 w-5 rounded-full bg-[#2fd36e] border-2 border-white bz-dot-pulse"
                  style={{ left: "14%" }}
                />
              </div>
              <div className="flex justify-between text-[11px] text-[#909090] mt-2" style={{ fontFamily: "var(--m)" }}>
                <span className="text-[#4ade80] font-bold">You are here (14%)</span>
                <span>Mass adoption</span>
                <span>Saturated</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="rounded-2xl p-6 bg-gradient-to-br from-[#ff7a47]/20 to-[#161310] border border-[#ff7a47]/60 space-y-2.5">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#22c55e]/20 text-[#4ade80] text-[11px] font-bold uppercase tracking-wider">
                  You are here
                </span>
                <h3 className="text-xl font-semibold text-white" style={{ fontFamily: "var(--fh)" }}>
                  Now: early
                </h3>
                <p className="text-sm text-[#d4d4d4]">
                  Very few creators do it well yet. Huge reach for whoever shows up.
                </p>
              </div>

              <div className="rounded-2xl p-6 bg-[#161310] border border-white/15 space-y-2.5">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-white/10 text-[#bdbdbd] text-[11px] font-bold uppercase tracking-wider">
                  Next year
                </span>
                <h3 className="text-xl font-semibold text-white" style={{ fontFamily: "var(--fh)" }}>
                  Crowded
                </h3>
                <p className="text-sm text-[#909090]">
                  Every page starts posting AI reels. Reach gets harder.
                </p>
              </div>

              <div className="rounded-2xl p-6 bg-[#161310] border border-white/15 space-y-2.5">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-white/10 text-[#909090] text-[11px] font-bold uppercase tracking-wider">
                  After that
                </span>
                <h3 className="text-xl font-semibold text-white" style={{ fontFamily: "var(--fh)" }}>
                  Saturated
                </h3>
                <p className="text-sm text-[#909090]">
                  Only the best-made reels get seen. Early wins are gone.
                </p>
              </div>
            </div>

            <p className="text-center text-xl sm:text-2xl font-semibold text-white mt-10 bz-hl" style={{ fontFamily: "var(--fh)" }}>
              Jo pehle aayega, wahi jeetega.
            </p>
          </div>
        </section>

        {/* 6. ANY NICHE / LANGUAGE SHOWCASE (#reels) */}
        <section id="reels" className="w-full border-b border-white/15 py-16 sm:py-[80px]">
          <div className="max-w-[1260px] mx-auto px-4 sm:px-[30px]">
            <div className="text-center max-w-3xl mx-auto space-y-3">
              <p className="text-sm sm:text-[17px] uppercase tracking-[2.7px] text-[#ff7a47] font-semibold" style={{ fontFamily: "var(--fh)" }}>
                One line in · Reel out
              </p>
              <h2 className="text-3xl sm:text-[43px] font-medium leading-[1.15] tracking-[-0.7px] text-white" style={{ fontFamily: "var(--fh)" }}>
                Any niche. Any language. One prompt.
              </h2>
              <p className="text-base sm:text-[18px] text-[#c8c8c8]">
                Finance, cafés, tech, fitness, real estate, coaching. Type the topic and get a reel like these.
              </p>
              <div className="pt-2">
                <span className="inline-block px-4 py-1.5 rounded-full bg-[#1b1815] border border-white/15 text-xs sm:text-sm text-[#ffd2bd] font-medium">
                  Make unlimited reels on any topic, in just 1 prompt
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12">
              {MEDIA.nicheReels.map((item, idx) => {
                const isUnmuted = nicheUnmutedIdx === idx
                return (
                  <div key={item.prompt} className="flex flex-col items-center space-y-4">
                    {/* iPhone Mockup Frame */}
                    <div className="w-full max-w-[300px] rounded-[36px] p-2.5 bg-[#1b1815] border-2 border-white/20 shadow-2xl">
                      <div className="relative aspect-[9/16] rounded-[28px] overflow-hidden bg-black">
                        <video
                          ref={(el) => { nicheVideoRefs.current[idx] = el }}
                          src={item.video}
                          poster={item.poster}
                          autoPlay
                          loop
                          muted={nicheUnmutedIdx !== idx}
                          playsInline
                          preload="metadata"
                          className="w-full h-full object-cover"
                        />

                        {/* Simulated Instagram Reels UI Overlay */}
                        <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/85 via-black/35 to-transparent pointer-events-none">
                          <div className="flex items-end justify-between gap-2">
                            <div className="space-y-1 text-left">
                              <p className="text-xs font-bold text-white">{item.handle}</p>
                              <p className="text-[11px] text-white/85">{item.caption}</p>
                            </div>
                            <div className="flex flex-col items-center gap-2 text-[10px] font-semibold text-white">
                              <span>♥ {item.likes}</span>
                              <span>↗ {item.shares}</span>
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => toggleNicheAudio(idx)}
                          className={`absolute top-3 right-3 px-2.5 py-1 rounded-full text-[11px] font-semibold flex items-center gap-1 border backdrop-blur-md cursor-pointer ${
                            isUnmuted
                              ? "bg-[#22c55e] border-[#22c55e] text-black"
                              : "bg-black/70 border-white/25 text-white"
                          }`}
                        >
                          {isUnmuted ? <Volume2 className="h-3 w-3" /> : <VolumeX className="h-3 w-3" />}
                          <span>{isUnmuted ? "On" : "Sound"}</span>
                        </button>
                      </div>
                    </div>

                    {/* Prompt Card */}
                    <div className="w-full max-w-[320px] rounded-xl bg-[#161310] border border-white/15 p-3.5 space-y-2">
                      <code
                        className="block text-xs text-[#ffb294] font-semibold truncate"
                        style={{ fontFamily: "var(--m)" }}
                      >
                        {item.prompt}
                      </code>
                      <div className="flex items-center gap-1.5">
                        {item.tags.map((t) => (
                          <span
                            key={t}
                            className="px-2 py-0.5 rounded bg-[#1b1815] border border-white/10 text-[10px] text-[#c8c8c8]"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>

            <div className="mt-10 text-center space-y-2">
              <button type="button" onClick={handleBuy} className="bz-b1 px-8 py-4 text-base sm:text-[18px] cursor-pointer">
                Get the AI Reel System - ₹{price}
              </button>
              <p className="text-xs text-[#909090]">One-time ₹{price} · Instant download · 2 free gifts</p>
            </div>
          </div>
        </section>

        {/* 7. WHAT'S INSIDE / SYSTEM MODULES (#inside) */}
        <section
          id="inside"
          className="w-full border-b border-white/15 py-16 sm:py-[80px]"
          style={{
            background: "radial-gradient(at top center, rgba(255,98,50,.13) 0%, #0b0b0a 35%)",
          }}
        >
          <div className="max-w-[1260px] mx-auto px-4 sm:px-[30px]">
            <div className="text-center max-w-3xl mx-auto space-y-3">
              <p className="text-sm sm:text-[17px] uppercase tracking-[2.7px] text-[#ff7a47] font-semibold" style={{ fontFamily: "var(--fh)" }}>
                What&apos;s inside?
              </p>
              <h2 className="text-3xl sm:text-[43px] font-medium leading-[1.15] tracking-[-0.7px] text-white" style={{ fontFamily: "var(--fh)" }}>
                Every secret behind these viral AI reels. Yours today.
              </h2>
              <p className="text-base sm:text-[18px] text-[#c8c8c8]">
                Not a PDF. Not a prompt list. A complete working system that Google Gemini runs for you: 9 modules, each one handling a part of the reel.
              </p>
            </div>

            {/* Terminal Tree Window */}
            <div className="max-w-4xl mx-auto mt-10 rounded-2xl border border-white/20 overflow-hidden bg-[#141210] shadow-2xl">
              <div className="px-4 py-3 border-b border-white/10 bg-[#1b1815] flex items-center justify-between text-xs text-[#9f988e]">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
                </div>
                <span className="font-semibold text-white" style={{ fontFamily: "var(--m)" }}>
                  ai-reel-system/
                </span>
                <span className="w-8" />
              </div>

              <div className="divide-y divide-white/10">
                {MODULES.map((m) => (
                  <div
                    key={m.folder}
                    className={`px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                      m.isBonus ? "bg-[#22c55e]/10" : ""
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-4">
                      <code
                        className={`text-sm font-bold shrink-0 w-32 ${m.isBonus ? "text-[#36ff1c]" : "text-[#ff7a47]"}`}
                        style={{ fontFamily: "var(--m)" }}
                      >
                        {m.folder}
                      </code>
                      <span className="text-sm text-[#d4d4d4]">{m.desc}</span>
                    </div>
                    <span
                      className={`self-start sm:self-center shrink-0 text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                        m.isBonus
                          ? "bg-[#36ff1c] text-black"
                          : "bg-white/10 text-[#e5e5e5]"
                      }`}
                      style={{ fontFamily: "var(--m)" }}
                    >
                      {m.tag}
                    </span>
                  </div>
                ))}
              </div>

              <div
                className="px-4 sm:px-6 py-3 border-t border-white/10 bg-[#1b1815] text-xs text-[#9f988e]"
                style={{ fontFamily: "var(--m)" }}
              >
                10 folders · runs inside Google Gemini · Windows &amp; Mac
              </div>
            </div>

            {/* Contrast Pills */}
            <div className="flex flex-wrap items-center justify-center gap-3 mt-8">
              {["PDF guides", "Prompt lists", "Video courses"].map((bad) => (
                <span
                  key={bad}
                  className="px-4 py-2 rounded-full bg-[#161310] border border-white/10 text-xs sm:text-sm text-[#909090] line-through"
                >
                  {bad}
                </span>
              ))}
              <span className="px-4 py-2 rounded-full bg-[#22c55e]/15 border border-[#22c55e]/50 text-xs sm:text-sm text-[#4ade80] font-semibold">
                ✓ A working system Gemini runs
              </span>
            </div>

            <div className="mt-8 text-center space-y-2">
              <button type="button" onClick={handleBuy} className="bz-b1 px-8 py-4 text-base sm:text-[18px] cursor-pointer">
                Get the AI Reel System - ₹{price}
              </button>
              <p className="text-xs text-[#909090]">One-time ₹{price} · Instant download · 2 free gifts</p>
            </div>
          </div>
        </section>

        {/* 8. FREE BONUS ITEMS */}
        <section className="w-full border-b border-white/15 py-16 sm:py-[80px]">
          <div className="max-w-[1260px] mx-auto px-4 sm:px-[30px]">
            <div className="text-center max-w-2xl mx-auto space-y-3">
              <span className="inline-block px-3.5 py-1 rounded bg-[#ff0000] text-white text-xs font-bold uppercase tracking-wider">
                FREE GIFTS INCLUDED
              </span>
              <h2 className="text-3xl sm:text-[43px] font-medium leading-[1.15] tracking-[-0.7px] text-white" style={{ fontFamily: "var(--fh)" }}>
                2 bonuses worth ₹2,498, free with your order.
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto mt-10">
              <div className="rounded-2xl bg-[#161310] border border-white/15 p-6 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <span className="text-xs uppercase tracking-wider text-[#ff7a47] font-bold" style={{ fontFamily: "var(--m)" }}>
                    BONUS #1
                  </span>
                  <h3 className="text-xl font-semibold text-white" style={{ fontFamily: "var(--fh)" }}>
                    Step-by-Step Video Guide
                  </h3>
                  <p className="text-sm text-[#c8c8c8]">
                    Watch the full setup on Windows or Mac, then generate your first reel.
                  </p>
                </div>
                <div className="flex items-center gap-3 pt-2 border-t border-white/10">
                  <span className="text-sm text-[#909090] line-through">₹999</span>
                  <span className="text-sm font-bold text-[#36ff1c]" style={{ fontFamily: "var(--m)" }}>
                    FREE
                  </span>
                </div>
              </div>

              <div className="rounded-2xl bg-[#161310] border border-white/15 p-6 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <span className="text-xs uppercase tracking-wider text-[#ff7a47] font-bold" style={{ fontFamily: "var(--m)" }}>
                    BONUS #2
                  </span>
                  <h3 className="text-xl font-semibold text-white" style={{ fontFamily: "var(--fh)" }}>
                    Instagram Content Planner
                  </h3>
                  <p className="text-sm text-[#c8c8c8]">
                    Pick any idea, type it after /reel, and you&apos;ll always know what to post next.
                  </p>
                </div>
                <div className="flex items-center gap-3 pt-2 border-t border-white/10">
                  <span className="text-sm text-[#909090] line-through">₹1,499</span>
                  <span className="text-sm font-bold text-[#36ff1c]" style={{ fontFamily: "var(--m)" }}>
                    FREE
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 9. COST COMPARISON TABLE ("The ₹499 math") */}
        <section className="w-full border-b border-white/15 py-16 sm:py-[80px]">
          <div className="max-w-[1260px] mx-auto px-4 sm:px-[30px]">
            <div className="text-center max-w-3xl mx-auto space-y-3">
              <p className="text-sm sm:text-[17px] uppercase tracking-[2.7px] text-[#ff7a47] font-semibold" style={{ fontFamily: "var(--fh)" }}>
                The ₹{price} math
              </p>
              <h2 className="text-3xl sm:text-[43px] font-medium leading-[1.15] tracking-[-0.7px] text-white" style={{ fontFamily: "var(--fh)" }}>
                One reel from an editor costs more than this entire system.
              </h2>
            </div>

            <div className="max-w-4xl mx-auto mt-10 overflow-x-auto rounded-2xl border border-white/20 bg-[#141210]">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-white/15">
                    <th className="p-4 text-[#909090] font-semibold">Metric</th>
                    <th className="p-4 text-[#c8c8c8] font-semibold">Video editor</th>
                    <th className="p-4 text-[#4ade80] font-bold bg-[#166534]/25">✓ AI Reel System</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {[
                    ["Cost", "₹800–3,000 per reel", `₹${price} once`],
                    ["30 reels a month", "₹24,000–90,000", "No extra cost"],
                    ["Turnaround", "1–3 days per reel", "Minutes"],
                    ["Revisions", "More waiting, often extra cost", "Unlimited, instant"],
                    ["Languages", "Usually 1–2", "Any language"],
                    ["What you do", "Brief, follow up, wait", "Type one line"],
                  ].map(([metric, editor, sys]) => (
                    <tr key={metric}>
                      <td className="p-4 font-medium text-white">{metric}</td>
                      <td className="p-4 text-[#909090]">{editor}</td>
                      <td className="p-4 font-semibold text-[#5ee38f] bg-[#166534]/20">{sys}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-10 text-center">
              <button type="button" onClick={handleBuy} className="bz-b1 px-8 py-4 text-base sm:text-[18px] cursor-pointer">
                Get the AI Reel System - ₹{price}
              </button>
            </div>
          </div>
        </section>

        {/* 10. PRICING CARD SECTION (#price) */}
        <section
          id="price"
          className="w-full border-b border-white/15 py-16 sm:py-[80px]"
          style={{
            background: "radial-gradient(at center right, rgba(255,98,50,.14) 0%, #0b0b0a 51%)",
          }}
        >
          <div className="max-w-[1260px] mx-auto px-4 sm:px-[30px] grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-4">
              <p className="text-sm sm:text-[17px] uppercase tracking-[2.7px] text-[#ff7a47] font-semibold" style={{ fontFamily: "var(--fh)" }}>
                Launch pricing
              </p>
              <h2 className="text-3xl sm:text-[40px] font-medium leading-[1.15] tracking-[-0.7px] text-white" style={{ fontFamily: "var(--fh)" }}>
                The complete AI Reel System + Setup Video Guide, for a one-time payment of ₹{price}
              </h2>
              <p className="text-base sm:text-[18px] text-[#c8c8c8]">
                Everything you need to post a reel every day: the reel system for Google Gemini, guided setup, and 2 free bonuses. Pay once, use it forever.
              </p>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-2xl bg-[#161310] border border-white/25 p-6 sm:p-8 shadow-2xl space-y-5">
                <div className="divide-y divide-white/10 text-sm sm:text-base">
                  <div className="py-3 flex items-center justify-between gap-4">
                    <span className="text-white font-medium">AI Reel System for Google Gemini</span>
                    <span className="text-[#c8c8c8]">₹{originalPrice.toLocaleString("en-IN")}</span>
                  </div>
                  <div className="py-3 flex items-center justify-between gap-4">
                    <span className="text-white font-medium">Step-by-step setup video guide</span>
                    <span className="text-[#c8c8c8]">Included</span>
                  </div>
                  <div className="py-3 flex items-center justify-between gap-4">
                    <span className="text-white font-medium">Instagram Content Planner</span>
                    <span className="text-[#36ff1c] font-bold" style={{ fontFamily: "var(--m)" }}>FREE</span>
                  </div>
                  <div className="py-3 flex items-center justify-between gap-4">
                    <span className="text-white font-medium">Lifetime access &amp; future updates</span>
                    <span className="text-[#c8c8c8]">Included</span>
                  </div>
                </div>

                <div className="pt-3 border-t border-white/20 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="text-xs uppercase tracking-wider text-[#909090] block">Today</span>
                    <div className="flex items-baseline gap-2.5">
                      <span className="text-base text-[#909090] line-through">
                        ₹ {originalPrice.toLocaleString("en-IN")}
                      </span>
                      <span className="text-3xl sm:text-4xl font-bold text-white" style={{ fontFamily: "var(--fh)" }}>
                        ₹{price}
                      </span>
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded bg-[#ff0000] text-white text-[11px] font-bold uppercase tracking-wider">
                    80% OFF · ONE-TIME PAYMENT
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleBuy}
                  className="bz-b1 w-full py-4 text-base sm:text-[18px] cursor-pointer"
                >
                  Get the AI Reel System - ₹{price}
                </button>

                <div className="pt-2 space-y-3 text-center">
                  <div className="flex items-center gap-3 text-xs text-[#909090]">
                    <div className="h-px flex-1 bg-white/15" />
                    <span>Secure checkout</span>
                    <div className="h-px flex-1 bg-white/15" />
                  </div>
                  <img
                    src={MEDIA.paymentLogos}
                    alt="RuPay, UPI, Google Pay, Apple Pay, PhonePe or Paytm"
                    className="h-7 sm:h-8 w-auto mx-auto object-contain opacity-95"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 11. TESTIMONIALS / REVIEWS (#bz-reviews) */}
        <section id="bz-reviews" className="w-full border-b border-white/15 py-16 sm:py-[80px]">
          <div className="max-w-[1260px] mx-auto px-4 sm:px-[30px]">
            <div className="text-center max-w-3xl mx-auto space-y-3">
              <p className="text-sm sm:text-[17px] uppercase tracking-[2.7px] text-[#ff7a47] font-semibold" style={{ fontFamily: "var(--fh)" }}>
                What they say
              </p>
              <h2 className="text-3xl sm:text-[43px] font-medium leading-[1.15] tracking-[-0.7px] text-white" style={{ fontFamily: "var(--fh)" }}>
                Reviews from creators using our Google Gemini AI System
              </h2>
            </div>

            {/* 4 WhatsApp Screenshots */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-10">
              {MEDIA.whatsappScreenshots.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => setLightboxSrc(src)}
                  className="group relative rounded-2xl overflow-hidden border border-white/15 bg-[#161310] text-left cursor-pointer hover:border-[#ff7a47]/60 transition-colors"
                >
                  <img
                    src={src}
                    alt={`Customer review screenshot ${i + 1}`}
                    loading="lazy"
                    className="w-full h-auto object-cover group-hover:scale-[1.02] transition-transform"
                  />
                  <span className="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-full bg-black/75 border border-white/20 text-[10px] font-semibold text-white">
                    Tap to read
                  </span>
                </button>
              ))}
            </div>

            {/* 3 Written Testimonials */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-8">
              {[
                {
                  name: "Anjali Verma",
                  role: "Founder, CEO",
                  avatar: MEDIA.avatars.anjali,
                  quote:
                    "Honestly, ₹499 mein itna complete system expect nahi kiya tha. Script, AI voiceover, animations, captions aur music sab ek hi workflow mein! Reels create karna pehle ke comparison mein kaafi easier ho gaya.",
                },
                {
                  name: "Abhinav Kumar",
                  role: "Content Creator",
                  avatar: MEDIA.avatars.abhinav,
                  quote:
                    "I always had ideas for Instagram reels, but turning those ideas into properly animated videos was the difficult part. This system makes the entire process much more easier and now I do not have to do anything at all.",
                },
                {
                  name: "Aditya Verma",
                  role: "Content Creator",
                  avatar: MEDIA.avatars.aditya,
                  quote:
                    "Har reel ke liye editor ko brief karna aur phir wait karna kaafi time-consuming tha. Ab khud different topics par reels create kar sakta hu. Especially captions aur animations are top notch.",
                },
              ].map((t) => (
                <div key={t.name} className="rounded-2xl bg-[#161310] border border-white/15 p-6 flex flex-col justify-between space-y-4">
                  <div className="space-y-3">
                    <div className="text-[#ffb547] text-sm">★★★★★</div>
                    <p className="text-sm text-[#d4d4d4] leading-relaxed">&ldquo;{t.quote}&rdquo;</p>
                  </div>
                  <div className="flex items-center gap-3 pt-3 border-t border-white/10">
                    <img src={t.avatar} alt={t.name} className="h-10 w-10 rounded-full object-cover" />
                    <div>
                      <p className="text-sm font-semibold text-white">{t.name}</p>
                      <p className="text-xs text-[#909090]">{t.role}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-10 text-center space-y-2">
              <button type="button" onClick={handleBuy} className="bz-b1 px-8 py-4 text-base sm:text-[18px] cursor-pointer">
                Get the AI Reel System - ₹{price}
              </button>
              <p className="text-xs text-[#909090]">One-time ₹{price} · Instant download · 2 free gifts</p>
            </div>
          </div>
        </section>

        {/* 12. HOW-TO VIDEO TUTORIAL & 3 STEPS (#tutorial) */}
        <section id="tutorial" className="w-full border-b border-white/15 py-16 sm:py-[80px]">
          <div className="max-w-[1260px] mx-auto px-4 sm:px-[30px]">
            <div className="text-center max-w-2xl mx-auto space-y-3">
              <p className="text-sm sm:text-[17px] uppercase tracking-[2.7px] text-[#ff7a47] font-semibold" style={{ fontFamily: "var(--fh)" }}>
                Video tutorial
              </p>
              <h2 className="text-3xl sm:text-[43px] font-medium leading-[1.15] tracking-[-0.7px] text-white" style={{ fontFamily: "var(--fh)" }}>
                How to Use the AI Reel System?
              </h2>
              <p className="text-base sm:text-[18px] text-[#c8c8c8]">
                Simply download it, add it to Google Gemini and type one line. That&apos;s it!
              </p>
            </div>

            {/* Tutorial Video Window */}
            <div className="max-w-3xl mx-auto mt-10 rounded-2xl border border-white/20 overflow-hidden bg-[#141210] shadow-2xl">
              <div className="px-4 py-2.5 border-b border-white/10 bg-[#1b1815] flex items-center justify-between text-xs text-[#9f988e]">
                <span style={{ fontFamily: "var(--m)" }}>how-to · ai-reel-system.mp4</span>
                <span className="px-2 py-0.5 rounded bg-white/10 text-white" style={{ fontFamily: "var(--m)" }}>
                  0:33
                </span>
              </div>
              <div className="relative aspect-video bg-black">
                <video
                  ref={tutVideoRef}
                  src={MEDIA.tutorialVideo}
                  poster={MEDIA.tutorialPoster}
                  preload="metadata"
                  playsInline
                  className="w-full h-full object-cover"
                />
                {!tutPlaying && (
                  <button
                    type="button"
                    onClick={toggleTutorialPlay}
                    aria-label="Play the 33-second how-to video with sound"
                    className="absolute inset-0 flex flex-col items-center justify-center bg-black/35 hover:bg-black/25 transition-colors cursor-pointer group"
                  >
                    <div className="h-16 w-16 rounded-full bg-[#ff7a47] group-hover:scale-110 transition-transform flex items-center justify-center shadow-[0_0_30px_rgba(255,122,71,0.7)]">
                      <Play className="h-7 w-7 text-white fill-white ml-1" />
                    </div>
                    <span className="mt-4 px-3.5 py-1.5 rounded-full bg-black/75 border border-white/20 text-xs font-medium text-white">
                      Play 33-second tutorial with sound
                    </span>
                  </button>
                )}
              </div>
            </div>

            {/* 3-Step Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-10">
              {[
                {
                  num: "01",
                  title: "Download the system",
                  desc: "After purchase, you get an email and a WhatsApp message with the download link for the AI Reel System folder and both free gifts.",
                  tag: "Instant",
                },
                {
                  num: "02",
                  title: "Add it to Google Gemini",
                  desc: 'Open Gemini CLI / Antigravity, drop the folder in and say "set up". Gemini checks your laptop and installs what it needs.',
                  tag: "About 10 min, once",
                },
                {
                  num: "03",
                  title: "Type one line, get a reel",
                  desc: 'Type /reel and your topic, like "/reel 5 money habits, Hinglish". Gemini writes, voices, animates and renders it.',
                  tag: "Minutes per reel",
                },
              ].map((step) => (
                <div key={step.num} className="rounded-2xl bg-[#161310] border border-white/15 p-6 flex flex-col justify-between space-y-4">
                  <div className="space-y-2.5">
                    <span className="text-xs font-bold text-[#ff7a47]" style={{ fontFamily: "var(--m)" }}>
                      {step.num}
                    </span>
                    <h3 className="text-xl font-semibold text-white" style={{ fontFamily: "var(--fh)" }}>
                      {step.title}
                    </h3>
                    <p className="text-sm text-[#c8c8c8] leading-relaxed">{step.desc}</p>
                  </div>
                  <span className="self-start px-2.5 py-0.5 rounded-full bg-[#1b1815] border border-white/10 text-[11px] font-semibold text-[#ffd2bd]">
                    {step.tag}
                  </span>
                </div>
              ))}
            </div>

            {/* Compatibility Strip */}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3 text-xs text-[#c8c8c8]">
              <span className="text-[#909090] font-semibold uppercase">Runs on:</span>
              {["Google Gemini (Free)", "ElevenLabs free plan", "Windows or Mac"].map((c) => (
                <span key={c} className="px-3 py-1 rounded-full bg-[#161310] border border-white/15 text-white">
                  {c}
                </span>
              ))}
              <span className="text-[#909090] font-semibold uppercase ml-2">Posts to:</span>
              {["Instagram Reels", "YouTube Shorts"].map((c) => (
                <span key={c} className="px-3 py-1 rounded-full bg-[#161310] border border-white/15 text-white">
                  {c}
                </span>
              ))}
            </div>

            <div className="mt-10 text-center space-y-2">
              <button type="button" onClick={handleBuy} className="bz-b1 px-8 py-4 text-base sm:text-[18px] cursor-pointer">
                Get the AI Reel System - ₹{price}
              </button>
              <p className="text-xs text-[#909090]">One-time ₹{price} · Instant download · 2 free gifts</p>
            </div>
          </div>
        </section>

        {/* 13. FAQ SECTION (#faq) */}
        <section id="faq" className="w-full border-b border-white/15 py-16 sm:py-[80px]">
          <div className="max-w-3xl mx-auto px-4 sm:px-[30px]">
            <div className="text-center space-y-3 mb-10">
              <p className="text-sm sm:text-[17px] uppercase tracking-[2.7px] text-[#ff7a47] font-semibold" style={{ fontFamily: "var(--fh)" }}>
                Questions
              </p>
              <h2 className="text-3xl sm:text-[43px] font-medium leading-[1.15] tracking-[-0.7px] text-white" style={{ fontFamily: "var(--fh)" }}>
                Frequently Asked Questions
              </h2>
            </div>

            <div className="space-y-3">
              {FAQS.map((faq) => (
                <details
                  key={faq.q}
                  className="group rounded-2xl bg-[#161310] border border-white/15 px-5 py-4 open:border-[#ff7a47]/50 transition-colors"
                >
                  <summary className="flex items-center justify-between gap-4 cursor-pointer list-none font-semibold text-sm sm:text-base text-[#f6f3ee]">
                    <span>{faq.q}</span>
                    <ChevronDown className="h-4 w-4 text-[#ff7a47] shrink-0 transition-transform group-open:rotate-180" />
                  </summary>
                  <p className="mt-3 text-sm text-[#d4d4d4] leading-relaxed">{faq.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* 14. FINAL CTA BOX */}
        <section className="w-full py-16 sm:py-[80px]">
          <div className="max-w-4xl mx-auto px-4 sm:px-[30px]">
            <div
              className="rounded-3xl p-8 sm:p-12 text-center space-y-5"
              style={{
                background: "linear-gradient(137deg, rgba(255,98,50,.2) 0%, #0b0b0a 60%)",
                border: "1px solid rgba(255,121,70,.75)",
              }}
            >
              <span className="inline-block px-3.5 py-1 rounded-full bg-[#1b1815] border border-white/20 text-xs font-medium text-[#ffd2bd]">
                ~ Stop editing. Start posting
              </span>
              <h2 className="text-3xl sm:text-[40px] font-medium leading-[1.15] text-white" style={{ fontFamily: "var(--fh)" }}>
                You&apos;re just one decision away from posting a reel every day
              </h2>
              <p className="text-base sm:text-[18px] text-[#c8c8c8] max-w-2xl mx-auto">
                One reel from an editor costs about ₹1,000. This entire system costs ₹{price} and makes unlimited reels, in any language, for as long as you want.
              </p>
              <p className="text-lg sm:text-xl font-semibold text-[#ff7a47]" style={{ fontFamily: "var(--fh)" }}>
                Soch lo: ek reel ka kharcha, ya poora reel studio?
              </p>
              <div className="pt-2 space-y-2.5">
                <button type="button" onClick={handleBuy} className="bz-b1 px-8 py-4 text-base sm:text-[18px] cursor-pointer">
                  Get the AI Reel System - ₹{price}
                </button>
                <p className="text-xs text-[#ff9e9e]" style={{ fontFamily: "var(--m)" }}>
                  Launch price ends in {lHrs}:{lMin}:{lSec}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 15. LEGAL FOOTER */}
        <footer className="w-full border-t border-white/15 py-10 text-center text-xs text-[#909090] space-y-4">
          <div className="flex flex-wrap items-center justify-center gap-4 px-4">
            <span className="font-semibold text-white">GrabNext © 2026</span>
            <Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-white transition-colors">Terms and Conditions</Link>
            <Link href="/refund" className="hover:text-white transition-colors">Refund Policy</Link>
            <Link href="/contact" className="hover:text-white transition-colors">Contact Us</Link>
          </div>
          <p className="text-[11px] text-[#666]">Copyright 2026 GrabNext. All rights reserved.</p>
        </footer>

        {/* STICKY BOTTOM OFFER BAR */}
        <div className="fixed bottom-0 inset-x-0 z-50 bg-[#0b0b0a]/95 backdrop-blur-md border-t border-white/20 px-4 py-2.5 shadow-[0_-10px_30px_rgba(0,0,0,0.8)]">
          <div className="max-w-[1260px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5 text-xs">
              <span className="text-[#909090] line-through font-semibold">Rs. {originalPrice}/-</span>
              <span className="px-2 py-0.5 rounded bg-[#ff6f38] text-white font-bold">Rs. {price}/- Only</span>
              <span className="text-[#bdbdbd]">(Limited Time Offer)</span>
              <span className="hidden md:inline-flex items-center gap-1 text-[#4ade80]">
                <Zap className="h-3.5 w-3.5" /> Instant Access
              </span>
              <span className="hidden md:inline-flex items-center gap-1 text-[#4ade80]">
                <InfinityIcon className="h-3.5 w-3.5" /> Lifetime Validity
              </span>
            </div>
            <button
              type="button"
              onClick={handleBuy}
              className="relative overflow-hidden w-full sm:w-auto sm:min-w-[280px] px-6 py-3 rounded-xl bg-[#ff6f38] hover:bg-[#ff7a47] border border-white/70 text-white font-bold text-sm tracking-wide uppercase cursor-pointer shadow-[0_4px_20px_rgba(255,111,56,0.5)]"
            >
              <span className="relative z-10 flex items-center justify-center gap-2">
                <ShieldCheck className="h-4 w-4" />
                YES, I WANT THIS OFFER!
              </span>
              <span className="absolute inset-y-0 w-1/3 bg-white/30 blur-sm bz-shine-el pointer-events-none" />
            </button>
          </div>
        </div>

        {/* REVIEW LIGHTBOX MODAL */}
        {lightboxSrc && (
          <div
            role="dialog"
            aria-modal="true"
            onClick={() => setLightboxSrc(null)}
            className="fixed inset-0 z-[60] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <div className="relative max-w-xl w-full" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                onClick={() => setLightboxSrc(null)}
                aria-label="Close review preview"
                className="absolute -top-10 right-0 h-8 w-8 rounded-full bg-white text-black flex items-center justify-center font-bold cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
              <img src={lightboxSrc} alt="Customer Review" className="w-full h-auto rounded-2xl border border-white/20 shadow-2xl" />
            </div>
          </div>
        )}
      </div>
    </>
  )
}
