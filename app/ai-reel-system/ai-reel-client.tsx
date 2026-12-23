"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useCart } from "@/contexts/cart-context"
import { getActivePixelId, trackAddToCart, trackViewContent } from "@/lib/pixel"
import { toast } from "@/hooks/use-toast"
import type { Product } from "@/lib/types"
import {
  Check,
  Copy,
  Play,
  Volume2,
  VolumeX,
  X,
  Zap,
  ShieldCheck,
  Infinity as InfinityIcon,
  ChevronDown,
  Sparkles,
} from "lucide-react"

const MEDIA = {
  heroVideo: "/videos/ai-reel-system/hero-demo.mp4",
  heroPoster: "",
  proofReels: [
    {
      handle: "@igeeksblog",
      views: "64M views",
      followers: "250K followers",
      mult: "256× their follower count",
      cutLabel: "0:00 Hook · 0:08 3D Cut",
      note: "3D product motion, built with Gemini",
      video: "https://motion.rohitautomates.com/wp-content/uploads/2026/12/3D-airpodes-reel.mp4",
      poster: "https://motion.rohitautomates.com/wp-content/uploads/2026/12/airpods-reel-v2-poster.webp",
    },
    {
      handle: "@arthshala.wave",
      views: "12M views",
      followers: "1,448 followers",
      mult: "8,287× their follower count",
      cutLabel: "0:00 Hook · 0:12 Chart Cut",
      note: "Finance explainer, built with Gemini",
      video: "https://motion.rohitautomates.com/wp-content/uploads/2026/12/3D-SIP-vs-FD-reel.mp4",
      poster: "https://motion.rohitautomates.com/wp-content/uploads/2026/12/sip-vs-fd-reel-v2-poster.webp",
    },
    {
      handle: "@zackdfilms",
      views: "114M views",
      followers: "11M followers",
      mult: "10× their follower count",
      cutLabel: "0:00 Hook · 0:15 Story Cut",
      note: "1-min+ storytelling, built with Gemini",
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
      cutSummary: "0:03 Hook → Animated Split → 0:60 CTA",
      prompt: "/reel where your salary goes --60s",
      tags: ["English", "Finance"],
      video: "https://motion.rohitautomates.com/wp-content/uploads/2026/12/niche-reel-money-inr.mp4",
      poster: "https://motion.rohitautomates.com/wp-content/uploads/2026/12/niche-reel-money-inr.webp",
    },
    {
      likes: "1.1M",
      shares: "300K",
      handle: "@yourbrand",
      caption: "Why nobody's really watching you",
      cutSummary: "0:03 Hook → Kinetic Text → Scene Edit",
      prompt: "/reel the spotlight effect --edit-ready",
      tags: ["English", "Psychology"],
      video: "https://motion.rohitautomates.com/wp-content/uploads/2026/12/niche-reel-mind.mp4",
      poster: "https://motion.rohitautomates.com/wp-content/uploads/2026/12/niche-reel-mind.webp",
    },
    {
      likes: "2.9M",
      shares: "846K",
      handle: "@yourbrand",
      caption: "Get 10 hours a week back with AI",
      cutSummary: "0:03 Hook → List Cards → Voice Sync",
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
  tutorialVideo: "/videos/ai-reel-system/how-to-use.mp4",
  tutorialPoster: "",
}

const EDIT_DEMOS = [
  {
    label: "60s Extend",
    prompt: '"Extend this reel to 60 seconds, punch up the hook, and add stats"',
    result: "Gemini expands your script, re-syncs voiceover, extends motion to 1:00, and re-renders MP4.",
  },
  {
    label: "Swap Hook",
    prompt: '"Replace the first 3-second hook with a pattern-interrupt question + whoosh SFX"',
    result: "Gemini rewrites opening scene, swaps animation & audio cue without touching the rest.",
  },
  {
    label: "Edit Scene 3",
    prompt: '"Edit Scene 3: replace chart with before/after card and adjust voice pacing"',
    result: "Gemini regenerates Scene 3 motion component and updates timing across your full video.",
  },
  {
    label: "Restyle Captions",
    prompt: '"Switch captions across the entire 1-minute video to bold highlight style"',
    result: "Gemini updates global caption styling across every frame and exports fresh 60FPS MP4.",
  },
]

const DEVICE_GUIDES = {
  laptop: [
    {
      num: "01",
      title: "Download Instant Pack",
      desc: "Checkout for ₹299 on GrabNext and download the complete AI Reel System folder to your Windows or Mac laptop.",
      tag: "Instant",
    },
    {
      num: "02",
      title: "Connect Free Gemini Plan",
      desc: "Follow the 10-minute setup video to load it in Google Gemini — zero ₹1,800/mo Claude subscription required.",
      tag: "₹0 / month",
    },
    {
      num: "03",
      title: "Create 1-Min+ Reels & Edit",
      desc: 'Type "/reel your topic --60s" for a full 1-minute MP4, then prompt Gemini to edit any hook, scene, voice, or caption.',
      tag: "Full Video Edit",
    },
  ],
  android: [
    {
      num: "01",
      title: "Download on Your Phone",
      desc: "Pay ₹299 once and get instant email & WhatsApp delivery right on your Android phone.",
      tag: "Mobile Ready",
    },
    {
      num: "02",
      title: "Open in Google Gemini App",
      desc: "Unlike desktop-only Claude, run this inside Google Gemini's free plan directly on your phone.",
      tag: "No PC Needed",
    },
    {
      num: "03",
      title: "Edit & Post to Go Viral",
      desc: "Generate 10s hooks or full 1-minute reels, edit any scene via chat, and upload directly to Reels & Shorts.",
      tag: "Viral Ready",
    },
  ],
}

function GeminiLogo({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-label="Google Gemini">
      <defs>
        <linearGradient id="gnGeminiSpark" x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#c084fc" />
          <stop offset="50%" stopColor="#ec4899" />
          <stop offset="100%" stopColor="#f97316" />
        </linearGradient>
      </defs>
      <path
        d="M12 1.5C12.5 7.2 16.8 11.5 22.5 12C16.8 12.5 12.5 16.8 12 22.5C11.5 16.8 7.2 12.5 1.5 12C7.2 11.5 11.5 7.2 12 1.5Z"
        fill="url(#gnGeminiSpark)"
      />
    </svg>
  )
}

const MODULES = [
  { folder: "01_engines/", desc: "Motion graphics engine: spring physics, zoom kicks, whip pans and 3D depth.", tag: "Motion", isBonus: false },
  { folder: "02_writing/", desc: "Hook formulas, curiosity loops and 1-minute+ script pacing rules.", tag: "1-Min+ Scripts", isBonus: false },
  { folder: "03_voice/", desc: "Natural AI voiceover in any language, or use your own voice.", tag: "Voice", isBonus: false },
  { folder: "04_sound/", desc: "Music and sound effects on every beat, mixed under the voice.", tag: "Audio", isBonus: false },
  { folder: "05_captions/", desc: "Word-timed kinetic captions, kept inside Instagram’s safe zones.", tag: "Text", isBonus: false },
  { folder: "06_scenes/", desc: "Ready scenes: hooks, lists, charts, comparisons and calls-to-action.", tag: "Library", isBonus: false },
  { folder: "07_full_editor/", desc: "Edit the entire video via Gemini prompts — swap hooks, scenes, or captions anytime.", tag: "Full Edit", isBonus: false },
  { folder: "08_setup/", desc: "Guided setup: Works on Google Gemini Free Plan (Android Phone + Windows/Mac).", tag: "Phone + PC", isBonus: false },
  { folder: "09_licence/", desc: "Commercial licence: make reels for your own brand or for clients.", tag: "Commercial", isBonus: false },
  { folder: "setup_video/", desc: "Step-by-step video guide for Android Phone (Gemini App) & Windows/Mac Laptop.", tag: "Included", isBonus: true },
]

export function AiReelClient({ initialProduct }: { initialProduct: Product }) {
  const router = useRouter()
  const { replaceCart } = useCart()
  const [product] = useState<Product>(initialProduct)

  const price = Number(product.price) || 299
  const originalPrice = Number(product.originalPrice) || 999
  const discountPercent =
    originalPrice > price ? Math.round(((originalPrice - price) / originalPrice) * 100) : 70

  const faqs = [
    {
      q: "Still paying for Claude? Can I run this on Gemini's FREE plan?",
      a: "Yes! Claude subscriptions cost ₹1,800+/month and only work on desktop. This system runs on Google Gemini's FREE plan (₹0/mo) on both Android phones and Windows/Mac laptops.",
    },
    {
      q: "Is it only 10-second clips, or can I make 1-minute videos and edit the entire video?",
      a: "You are NOT stuck at 10 seconds! You can generate complete 1-minute+ (60-second) reels and edit the entire video — swap hooks, change individual scenes, adjust voiceover, or restyle captions with simple Gemini prompts.",
    },
    {
      q: "Will this work on both my Android phone and Windows laptop?",
      a: "Yes! Step-by-step setup guides for both Android Phones (Google Gemini App) and Windows/Mac Laptops are included so you know exactly how to use it on your device with zero confusion.",
    },
    {
      q: "What exactly will I receive after I pay ₹" + price + "?",
      a: "You get an instant download link via email and WhatsApp containing the complete AI Reel System for Google Gemini (all 10 modules) plus step-by-step setup videos for Android Phone and Windows/Mac Laptop.",
    },
    {
      q: "Do I need coding or video editing skills to use these?",
      a: "No coding or editing skills needed. You type plain words like /reel your topic, and the guided setup + video guide walks you through everything.",
    },
    {
      q: "Can I generate these reels from my mobile phone?",
      a: "Yes! You can use it inside the Google Gemini App directly on your Mobile Phone (Android & iOS) as well as on Windows or Mac Desktop/Laptop — create reels from anywhere.",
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
      q: `Is ₹${price} a one-time payment, or does it renew?`,
      a: "THIS IS A ONE TIME PAYMENT ONLY with LIFETIME VALIDITY. No subscription or recurring charges.",
    },
    {
      q: "How can I contact support?",
      a: "You can reach our official GrabNext WhatsApp support directly at +91 75001 67987 or via our Contact page anytime.",
    },
  ]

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
  const [activeEditIdx, setActiveEditIdx] = useState(0)
  const [deviceTab, setDeviceTab] = useState<"laptop" | "android">("laptop")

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
        .gn-ai-reel {
          --gn-bg: #070811;
          --gn-card: #101223;
          --gn-card2: #161930;
          --gn-p: #cbd5e1;
          --gn-mu: #94a3b8;
          --gn-purple: #9333ea;
          --gn-pink: #ec4899;
          --gn-orange: #f97316;
          --gn-grad: linear-gradient(135deg, #9333ea 0%, #ec4899 52%, #f97316 100%);
          --gn-fh: "Space Grotesk", -apple-system, BlinkMacSystemFont, sans-serif;
          --gn-f: "Inter", -apple-system, BlinkMacSystemFont, sans-serif;
          --gn-m: "JetBrains Mono", monospace;
          background: var(--gn-bg);
          color: #f8fafc;
          font-family: var(--gn-f);
          -webkit-font-smoothing: antialiased;
        }
        .gn-ai-reel ::selection {
          background: #9333ea;
          color: #ffffff;
        }
        @keyframes gnPulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(34, 197, 94, 0.55); }
          50% { box-shadow: 0 0 0 7px rgba(34, 197, 94, 0); }
        }
        @keyframes gnCaret {
          0%, 49% { opacity: 1; }
          50%, 100% { opacity: 0; }
        }
        @keyframes gnShine {
          0% { transform: translateX(-140%) skewX(-20deg); }
          45%, 100% { transform: translateX(260%) skewX(-20deg); }
        }
        .gn-dot-pulse { animation: gnPulse 2s infinite; }
        .gn-caret { animation: gnCaret 1.05s infinite; }
        .gn-shine-el { animation: gnShine 3.2s infinite; }
        .gn-brand-grad {
          background: linear-gradient(135deg, #9333ea 0%, #ec4899 52%, #f97316 100%);
        }
        .gn-text-grad {
          background: linear-gradient(95deg, #c084fc 0%, #f472b6 50%, #fb923c 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .gn-view-grad {
          background: linear-gradient(180deg, #ffffff 0%, #f0abfc 50%, #fb923c 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        @keyframes gnFlash {
          0%, 100% {
            box-shadow: 0 0 0 0 rgba(236, 72, 153, 0.72), 0 8px 26px -4px rgba(236, 72, 153, 0.55);
            transform: scale(1);
          }
          50% {
            box-shadow: 0 0 0 10px rgba(236, 72, 153, 0), 0 12px 34px -2px rgba(249, 115, 22, 0.72);
            transform: scale(1.018);
          }
        }
        .gn-btn-primary {
          position: relative;
          overflow: hidden;
          border-radius: 999px;
          background: linear-gradient(135deg, #9333ea 0%, #ec4899 52%, #f97316 100%);
          color: #ffffff;
          font-family: var(--gn-f);
          font-weight: 700;
          box-shadow: 0 8px 26px -4px rgba(236, 72, 153, 0.55), 0 4px 14px rgba(147, 51, 234, 0.45);
          animation: gnFlash 2.3s ease-in-out infinite;
          transition: transform 0.2s ease, box-shadow 0.2s ease, filter 0.2s ease;
        }
        .gn-btn-primary::after {
          content: "";
          position: absolute;
          top: -40%;
          left: -70%;
          width: 42%;
          height: 180%;
          background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.38), transparent);
          transform: rotate(22deg);
          animation: gnShine 3s ease-in-out infinite;
          pointer-events: none;
        }
        .gn-btn-primary:hover {
          animation-play-state: paused;
          transform: translateY(-2px) scale(1.02);
          filter: brightness(1.06);
          box-shadow: 0 12px 32px -4px rgba(236, 72, 153, 0.75), 0 6px 18px rgba(147, 51, 234, 0.55);
        }
        .gn-btn-secondary {
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(192, 132, 252, 0.35);
          color: #f8fafc;
          font-family: var(--gn-f);
          font-weight: 600;
          transition: transform 0.2s ease, border-color 0.2s ease, background 0.2s ease;
        }
        .gn-btn-secondary:hover {
          transform: translateY(-2px);
          background: rgba(168, 85, 247, 0.12);
          border-color: rgba(244, 114, 182, 0.65);
        }
      `}</style>

      {/* Website StoreHeader intentionally hidden for clean, high-converting funnel */}
      <div className="gn-ai-reel min-h-screen w-full overflow-x-hidden pb-28 sm:pb-24">
        {/* 1. Top Announcement Strip (GrabNext Brand Gradient) */}
        <div className="w-full gn-brand-grad text-white text-center py-2 px-3 text-[11px] sm:text-[13px] font-bold tracking-wide uppercase">
          🔥 GEMINI FREE PLAN · WORKS ON ANDROID &amp; WINDOWS · 1-MIN+ REELS &amp; FULL EDITING · ₹{price} ONLY
        </div>

        {/* 2. HERO SECTION (Clean Funnel Brand Logo + No Sticky Website Header) */}
        <section
          className="w-full border-b border-white/10 pt-6 pb-12 sm:pt-10 sm:pb-16 lg:py-[72px]"
          style={{
            background:
              "radial-gradient(60% 50% at 85% 25%, rgba(147,51,234,0.22) 0%, transparent 62%), radial-gradient(45% 45% at 15% 70%, rgba(249,115,22,0.12) 0%, transparent 65%), #070811",
          }}
        >
          <div className="max-w-[1260px] mx-auto px-4 sm:px-[30px]">
            {/* Compact Brand Identity Strip inside Funnel (No Nav/Search Website Header) */}
            <div className="flex items-center justify-between gap-3 mb-7 sm:mb-10">
              <Link href="/" className="inline-flex items-center shrink-0">
                <div className="bg-white/95 px-2.5 sm:px-3 py-1 rounded-xl shadow-md flex items-center">
                  <img
                    src="/logo.webp"
                    alt="GrabNext Logo"
                    className="h-6 sm:h-8 w-auto object-contain"
                  />
                </div>
              </Link>

              <button
                type="button"
                onClick={handleBuy}
                className="gn-btn-primary px-4 sm:px-5 py-2 sm:py-2.5 text-xs sm:text-sm cursor-pointer shrink-0"
              >
                Get Instant Access
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              {/* Left Column */}
              <div className="lg:col-span-7 space-y-4 sm:space-y-5">
                {/* Pill */}
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#161930] border border-purple-400/25 text-xs sm:text-[13px] text-slate-200 font-medium">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#22c55e] gn-dot-pulse inline-block shrink-0" />
                  <GeminiLogo className="h-4 w-4 shrink-0" />
                  <span>Google Gemini Free Plan · Android Phone &amp; Windows Laptop</span>
                </div>

                {/* H1 Headline */}
                <h1
                  className="text-[31px] sm:text-[46px] lg:text-[54px] font-semibold leading-[1.1] tracking-[-1.2px] text-white"
                  style={{ fontFamily: "var(--gn-fh)" }}
                >
                  <span className="block">
                    Still paying for Claude?<span className="text-[#ec4899] gn-caret ml-0.5">|</span>
                  </span>
                  <span className="block mt-1">
                    Gemini builds your{" "}
                    <span className="relative inline-block gn-text-grad">
                      1-min+ entire reel.
                      <svg
                        viewBox="0 0 280 18"
                        fill="none"
                        className="w-full h-3 sm:h-3.5 -mt-0.5 block"
                        preserveAspectRatio="none"
                      >
                        <defs>
                          <linearGradient id="gnSquiggle" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="#9333ea" />
                            <stop offset="52%" stopColor="#ec4899" />
                            <stop offset="100%" stopColor="#f97316" />
                          </linearGradient>
                        </defs>
                        <path
                          d="M2 12 C 65 3, 195 3, 278 11"
                          stroke="url(#gnSquiggle)"
                          strokeWidth="4.5"
                          strokeLinecap="round"
                        />
                      </svg>
                    </span>
                  </span>
                </h1>

                {/* Subheadline */}
                <p className="text-base sm:text-[21px] text-slate-200 font-medium leading-snug">
                  Not just 10-second clips — create{" "}
                  <span className="gn-text-grad font-bold">full 1-minute videos &amp; edit the entire reel</span> on phone or laptop.
                </p>

                {/* Lead Copy */}
                <p className="text-sm sm:text-[17px] text-[#cbd5e1] leading-relaxed max-w-[600px]">
                  Claude subscriptions cost ₹1,800+/month and only run on desktop. Run our system on{" "}
                  <strong className="text-white">Google Gemini&apos;s FREE plan</strong> on{" "}
                  <strong className="text-white">Android Phone or Windows/Mac</strong> — type{" "}
                  <code
                    className="inline-block px-2 py-0.5 rounded-md bg-[#161930] border border-purple-400/30 text-fuchsia-300 text-xs sm:text-[14px] break-all sm:break-normal"
                    style={{ fontFamily: "var(--gn-m)" }}
                  >
                    /reel your topic --60s
                  </code>{" "}
                  and get script, voiceover, motion graphics, captions &amp; full scene-editing power.
                </p>

                {/* Pricing Line */}
                <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-1">
                  <span className="text-2xl sm:text-[30px] font-bold text-white" style={{ fontFamily: "var(--gn-fh)" }}>
                    ₹{price}
                  </span>
                  <span className="text-base sm:text-lg text-[#94a3b8] line-through">
                    ₹{originalPrice.toLocaleString("en-IN")}
                  </span>
                  <span className="inline-flex items-center px-2.5 py-1 rounded-md gn-brand-grad text-white text-[10px] sm:text-[11px] font-bold tracking-wider uppercase shadow-sm">
                    {discountPercent}% OFF · ONE-TIME PAYMENT
                  </span>
                </div>

                {/* CTAs */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={handleBuy}
                    className="gn-btn-primary w-full sm:w-auto px-6 sm:px-7 py-3.5 sm:py-4 text-sm sm:text-[17px] cursor-pointer text-center"
                  >
                    Get the AI Reel System - ₹{price}
                  </button>
                  <a
                    href="#proof"
                    className="gn-btn-secondary w-full sm:w-auto px-6 sm:px-7 py-3.5 sm:py-4 text-sm sm:text-[16px] inline-flex items-center justify-center"
                  >
                    See sample reels
                  </a>
                </div>

                {/* Social Proof Pill */}
                <div className="inline-flex flex-wrap items-center gap-3 pt-1">
                  <div className="flex -space-x-2.5 shrink-0">
                    <img src={MEDIA.avatars.anjali} alt="Customer 1" className="h-8 w-8 sm:h-9 sm:w-9 rounded-full object-cover border-2 border-[#070811]" />
                    <img src={MEDIA.avatars.abhinav} alt="Customer 2" className="h-8 w-8 sm:h-9 sm:w-9 rounded-full object-cover border-2 border-[#070811]" />
                    <img src={MEDIA.avatars.aditya} alt="Customer 3" className="h-8 w-8 sm:h-9 sm:w-9 rounded-full object-cover border-2 border-[#070811]" />
                  </div>
                  <div className="flex items-center gap-1.5 text-xs sm:text-sm">
                    <span className="font-bold text-white">4.92/5</span>
                    <span className="text-[#facc15] tracking-tight">★★★★★</span>
                    <span className="text-[#cbd5e1]">Loved by Creators</span>
                  </div>
                </div>
              </div>

              {/* Right Column: Demo Video Window + Coupon Card */}
              <div className="lg:col-span-5 space-y-5 w-full">
                {/* Demo Window */}
                <div className="rounded-2xl border border-purple-400/25 overflow-hidden shadow-2xl bg-[#101223]">
                  <div className="px-4 py-2.5 border-b border-white/10 bg-[#161930] flex items-center justify-between text-[11px] sm:text-xs text-slate-400">
                    <div className="flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
                      <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
                      <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
                    </div>
                    <span className="truncate px-2" style={{ fontFamily: "var(--gn-m)" }}>
                      ai-reel-system · demo.mp4
                    </span>
                    <span className="w-6 shrink-0" />
                  </div>

                  <div className="relative aspect-video bg-black">
                    <video
                      ref={heroVideoRef}
                      src={`${MEDIA.heroVideo}#t=0.5`}
                      poster={MEDIA.heroPoster || undefined}
                      preload="metadata"
                      playsInline
                      className="w-full h-full object-cover"
                    />
                    {!heroPlaying && (
                      <button
                        type="button"
                        onClick={toggleHeroPlay}
                        aria-label="Play the AI Reel System demo video with sound"
                        className="absolute inset-0 flex flex-col justify-between p-4 sm:p-5 text-left bg-gradient-to-br from-[#161930]/95 via-[#0b0d1b]/90 to-[#070811]/95 hover:brightness-110 transition-all cursor-pointer group"
                      >
                        <div className="flex items-center justify-between gap-2 w-full">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full gn-brand-grad text-[10px] font-bold tracking-wider uppercase text-white shadow">
                            <GeminiLogo className="h-3 w-3" />
                            AI REEL SYSTEM · DEMO
                          </span>
                          <span className="px-2 py-0.5 rounded bg-black/60 border border-white/15 text-[10px] text-slate-200" style={{ fontFamily: "var(--gn-m)" }}>
                            0:35 · HD
                          </span>
                        </div>

                        <div className="flex items-center gap-3.5 sm:gap-4 my-auto">
                          <div className="h-14 w-14 sm:h-16 sm:w-16 rounded-2xl bg-[#101223] border border-purple-400/40 flex items-center justify-center shrink-0 shadow-lg">
                            <GeminiLogo className="h-8 w-8 sm:h-9 sm:w-9" />
                          </div>
                          <div className="min-w-0 space-y-1">
                            <p className="text-[10px] sm:text-[11px] uppercase tracking-wider text-pink-300 font-bold" style={{ fontFamily: "var(--gn-m)" }}>
                              Google Gemini Free Plan
                            </p>
                            <p className="text-sm sm:text-lg font-bold text-white leading-tight" style={{ fontFamily: "var(--gn-fh)" }}>
                              1 Line → Full 1-Min+ Reel &amp; Complete Video Editor
                            </p>
                            <p className="text-[11px] text-slate-300">
                              Runs on Android Phone &amp; Windows/Mac Laptop
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between w-full">
                          <span className="text-[11px] text-slate-400" style={{ fontFamily: "var(--gn-m)" }}>
                            Tap to play with sound
                          </span>
                          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full gn-brand-grad text-white text-xs font-bold shadow-[0_0_24px_rgba(236,72,153,0.6)] group-hover:scale-105 transition-transform">
                            <Play className="h-3.5 w-3.5 fill-white" />
                            Watch Demo
                          </span>
                        </div>
                      </button>
                    )}
                  </div>

                  <div
                    className="px-4 py-2.5 border-t border-white/10 flex items-center justify-between text-[10px] sm:text-[11px] text-slate-400"
                    style={{ fontFamily: "var(--gn-m)" }}
                  >
                    <span>setup → one line → finished reel</span>
                    <span>0:35</span>
                  </div>
                </div>

                {/* Coupon & Countdown Card */}
                <div className="relative rounded-2xl bg-[#101223] border border-purple-400/30 p-4 sm:p-5 pt-6">
                  <div className="absolute -top-3 left-4 gn-brand-grad text-white text-[10px] sm:text-[11px] font-bold px-3 py-1 rounded-md tracking-wider uppercase shadow-md">
                    FLAT 10% OFF | LIMITED TIME OFFER
                  </div>

                  <div className="flex items-center justify-between gap-2 bg-white rounded-full p-1.5 pl-4 mt-1">
                    <span
                      className="text-sm sm:text-base font-bold text-[#070811] tracking-wider truncate"
                      style={{ fontFamily: "var(--gn-m)" }}
                    >
                      LIMITED10
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyCoupon}
                      className={`px-3.5 sm:px-4 py-2 rounded-full text-xs font-bold text-white transition-all flex items-center gap-1.5 cursor-pointer shrink-0 ${
                        copiedCode ? "bg-[#22c55e]" : "gn-brand-grad hover:brightness-110"
                      }`}
                    >
                      {copiedCode ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      {copiedCode ? "Copied!" : "Copy code"}
                    </button>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2.5">
                    <p className="text-xs text-[#cbd5e1]">Apply it at checkout for an extra 10% off.</p>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-[#94a3b8]">Offer ends in</span>
                      <div className="flex items-center gap-1.5" style={{ fontFamily: "var(--gn-m)" }}>
                        <div className="px-2 py-1 rounded bg-[#161930] border border-purple-400/20 text-center">
                          <span className="text-xs sm:text-sm font-bold text-pink-300">{cMin}</span>
                          <span className="block text-[9px] text-[#94a3b8]">Min</span>
                        </div>
                        <span className="text-pink-300 font-bold">:</span>
                        <div className="px-2 py-1 rounded bg-[#161930] border border-purple-400/20 text-center">
                          <span className="text-xs sm:text-sm font-bold text-pink-300">{cSec}</span>
                          <span className="block text-[9px] text-[#94a3b8]">Sec</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. TRUST STRIP */}
        <section className="w-full bg-[#0d1020] border-b border-white/10 py-4">
          <div className="max-w-[1260px] mx-auto px-4 sm:px-[30px] grid grid-cols-2 sm:flex sm:flex-wrap items-center justify-center sm:justify-between gap-3 sm:gap-4 text-xs sm:text-sm text-slate-200 font-medium">
            {[
              "Gemini Free Plan (₹0/mo)",
              "Android Phone & Windows/Mac",
              "Full 1-Min+ Reels & Editing",
              "Step-by-step video",
              "Lifetime access",
            ].map((item) => (
              <div key={item} className="flex items-center gap-2">
                <span className="h-5 w-5 rounded-full bg-purple-500/20 text-pink-300 flex items-center justify-center shrink-0">
                  <Check className="h-3 w-3 stroke-[3]" />
                </span>
                <span>{item}</span>
              </div>
            ))}
          </div>
        </section>

        {/* 3B. HOW GOOGLE GEMINI BUILDS & EDITS FULL 1-MINUTE VIDEOS */}
        <section className="w-full border-b border-white/10 py-14 sm:py-[72px]">
          <div className="max-w-[1260px] mx-auto px-4 sm:px-[30px]">
            <div className="rounded-3xl bg-[#101223] border border-purple-400/25 p-5 sm:p-10 space-y-8 shadow-2xl">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 pb-6 border-b border-white/10">
                <div className="flex items-start sm:items-center gap-4">
                  <div className="h-14 w-14 rounded-2xl bg-[#161930] border border-purple-400/35 flex items-center justify-center shrink-0">
                    <GeminiLogo className="h-8 w-8" />
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-[2.4px] gn-text-grad font-bold" style={{ fontFamily: "var(--gn-fh)" }}>
                      Still Paying for Claude? Switch to Google Gemini
                    </p>
                    <h2 className="text-2xl sm:text-[36px] font-semibold leading-tight text-white mt-1" style={{ fontFamily: "var(--gn-fh)" }}>
                      Build <span className="gn-text-grad">1-minute+ reels</span> &amp; edit the entire video — even on your phone.
                    </h2>
                  </div>
                </div>
                <span className="px-4 py-2 rounded-xl bg-[#161930] border border-purple-400/25 text-xs text-slate-100 font-semibold shrink-0 self-start lg:self-auto" style={{ fontFamily: "var(--gn-m)" }}>
                  ✓ Gemini Free Plan · Phone + PC
                </span>
              </div>

              {/* Claude vs Gemini Contrast */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-2xl bg-[#0b0d1a] border border-white/10 p-5 space-y-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400" style={{ fontFamily: "var(--gn-m)" }}>
                    ✕ Expensive Claude Systems
                  </span>
                  <h3 className="text-lg font-semibold text-slate-200">₹1,800+/month · Desktop Only</h3>
                  <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                    Forces a costly monthly Claude subscription and only works on desktop computers — unusable on your phone.
                  </p>
                </div>

                <div className="rounded-2xl bg-gradient-to-br from-purple-600/20 via-pink-500/10 to-[#161930] border border-purple-400/45 p-5 space-y-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-pink-300" style={{ fontFamily: "var(--gn-m)" }}>
                    ✓ GrabNext Gemini System
                  </span>
                  <h3 className="text-lg font-semibold text-white">Gemini Free Plan · Phone &amp; Laptop · Go Viral</h3>
                  <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                    Runs on Google Gemini&apos;s free plan on both Android phones &amp; Windows/Mac laptops. Generate 60s+ reels and edit every scene.
                  </p>
                </div>
              </div>

              {/* 4-Step Gemini Pipeline */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { tag: "01 · GEMINI SCRIPT", title: "1-Min+ Story & Hook", desc: "Not stuck at 10-second clips — writes structured 60-second+ scripts with viral retention hooks." },
                  { tag: "02 · VOICE + SFX", title: "Studio Audio Synced", desc: "Natural English, Hinglish, or Hindi voiceover locked with whooshes, risers, and background music." },
                  { tag: "03 · 60FPS MOTION", title: "Graphics & Captions", desc: "Compiles animated charts, kinetic text, real visuals, and beat-synced captions at 1080×1920." },
                  { tag: "04 · FULL EDITOR", title: "Edit the Entire Video", desc: "Change Scene 3, swap the hook, extend to 1 minute, or restyle captions with a single prompt." },
                ].map((s) => (
                  <div key={s.tag} className="rounded-2xl bg-[#161930] border border-white/10 p-4 space-y-2">
                    <div className="text-[11px] font-bold text-pink-400" style={{ fontFamily: "var(--gn-m)" }}>{s.tag}</div>
                    <h3 className="text-base font-semibold text-white">{s.title}</h3>
                    <p className="text-xs text-slate-300 leading-relaxed">{s.desc}</p>
                  </div>
                ))}
              </div>

              {/* Interactive Entire-Video Editing Prompt Preview */}
              <div className="rounded-2xl bg-[#0b0d1a] border border-purple-400/25 p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1 min-w-0">
                  <div className="text-[11px] font-bold uppercase text-pink-300" style={{ fontFamily: "var(--gn-m)" }}>
                    Click to Preview Full-Video Editing Prompts
                  </div>
                  <p className="text-xs sm:text-sm text-white truncate" style={{ fontFamily: "var(--gn-m)" }}>
                    {EDIT_DEMOS[activeEditIdx].prompt}
                  </p>
                  <p className="text-xs text-slate-300">→ {EDIT_DEMOS[activeEditIdx].result}</p>
                </div>
                <div className="flex flex-wrap gap-2 shrink-0">
                  {EDIT_DEMOS.map((d, i) => (
                    <button
                      key={d.label}
                      type="button"
                      onClick={() => setActiveEditIdx(i)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                        activeEditIdx === i ? "gn-brand-grad text-white" : "bg-[#161930] text-slate-300 hover:text-white"
                      }`}
                      style={{ fontFamily: "var(--gn-m)" }}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="text-center pt-1">
                <button type="button" onClick={handleBuy} className="gn-btn-primary w-full sm:w-auto px-8 py-4 text-base sm:text-[17px] cursor-pointer">
                  Switch to Gemini Free Plan — ₹{price}
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* 4. VIRAL PROOF SECTION (#proof) */}
        <section
          id="proof"
          className="w-full border-b border-white/10 py-14 sm:py-[80px]"
          style={{
            background: "radial-gradient(at top center, rgba(147,51,234,0.16) 0%, #070811 40%)",
          }}
        >
          <div className="max-w-[1260px] mx-auto px-4 sm:px-[30px]">
            <div className="text-center max-w-3xl mx-auto space-y-3">
              <p className="text-xs sm:text-[16px] uppercase tracking-[2.7px] gn-text-grad font-bold" style={{ fontFamily: "var(--gn-fh)" }}>
                The format works
              </p>
              <h2 className="text-2xl sm:text-[40px] font-medium leading-[1.15] tracking-[-0.6px] text-white" style={{ fontFamily: "var(--gn-fh)" }}>
                Creators are pulling millions of views with AI-animated reels.
              </h2>
              <p className="text-sm sm:text-[17px] text-[#cbd5e1]">
                Faceless, AI-animated explainers are all over your feed, and the best ones cross a million views. The AI Reel System makes reels in this exact style, from one line.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                {[
                  "190M+ views across these 3 reels",
                  "All 3 crossed 1M",
                  "Up to 8,287× follower count",
                ].map((stat) => (
                  <span
                    key={stat}
                    className="px-3 py-1.5 rounded-full bg-[#161930] border border-purple-400/20 text-xs font-medium text-slate-100"
                  >
                    {stat}
                  </span>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-10 sm:mt-12">
              {MEDIA.proofReels.map((reel, idx) => {
                const isUnmuted = proofUnmutedIdx === idx
                return (
                  <div
                    key={reel.handle}
                    className="rounded-2xl bg-[#101223] border border-purple-400/20 overflow-hidden flex flex-col max-w-[360px] w-full mx-auto"
                  >
                    <div className="px-3.5 py-2 bg-[#161930] border-b border-white/10 flex items-center justify-between text-[11px] text-slate-300" style={{ fontFamily: "var(--gn-m)" }}>
                      <span>{reel.cutLabel}</span>
                      <span className="text-pink-300 font-semibold">Short Demo Cut</span>
                    </div>
                    <div className="relative aspect-[4/5] max-h-[340px] bg-black">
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
                            ? "gn-brand-grad border-white/40 text-white"
                            : "bg-black/75 border-white/25 text-white hover:bg-black/90"
                        }`}
                      >
                        {isUnmuted ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
                        <span>{isUnmuted ? "Sound on" : "Tap for sound"}</span>
                      </button>
                    </div>
                    <div className="p-4 space-y-2">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-2xl font-bold gn-view-grad" style={{ fontFamily: "var(--gn-fh)" }}>
                          {reel.views}
                        </span>
                        <span className="text-xs text-[#94a3b8]">{reel.followers}</span>
                      </div>
                      <div className="inline-block px-2.5 py-0.5 rounded-full bg-purple-500/20 text-pink-300 text-[11px] font-semibold">
                        {reel.mult}
                      </div>
                      <div className="pt-1.5 flex items-center justify-between text-xs text-[#cbd5e1] border-t border-white/10">
                        <span className="font-semibold text-white">{reel.handle}</span>
                        <span>{reel.note}</span>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>

            <div className="mt-10 text-center space-y-2">
              <button type="button" onClick={handleBuy} className="gn-btn-primary w-full sm:w-auto px-8 py-4 text-base sm:text-[17px] cursor-pointer">
                Make reels like these - ₹{price}
              </button>
              <p className="text-xs text-[#94a3b8]">The complete AI Reel System · one-time ₹{price}</p>
            </div>
          </div>
        </section>

        {/* 5. PROBLEM / MARKET TIMING SECTION */}
        <section className="w-full border-b border-white/10 py-14 sm:py-[80px]">
          <div className="max-w-[1260px] mx-auto px-4 sm:px-[30px]">
            <div className="text-center max-w-3xl mx-auto space-y-3">
              <p className="text-xs sm:text-[16px] uppercase tracking-[2.7px] gn-text-grad font-bold" style={{ fontFamily: "var(--gn-fh)" }}>
                Don&apos;t be left behind
              </p>
              <h2 className="text-2xl sm:text-[40px] font-medium leading-[1.15] tracking-[-0.6px] text-white" style={{ fontFamily: "var(--gn-fh)" }}>
                AI-animated reels are the new gold rush. The window is still open.
              </h2>
              <p className="text-sm sm:text-[17px] text-[#cbd5e1]">
                Every few years a new format rewards whoever moves first. Right now it&apos;s AI-animated reels, and very few creators have a system that makes them well.
              </p>
            </div>

            {/* Progress Bar */}
            <div className="max-w-3xl mx-auto mt-10 mb-8">
              <div className="relative h-3 rounded-full bg-gradient-to-r from-[#22c55e] via-[#ec4899] to-[#ef4444]">
                <div
                  className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-5 w-5 rounded-full bg-[#22c55e] border-2 border-white gn-dot-pulse"
                  style={{ left: "14%" }}
                />
              </div>
              <div className="flex justify-between text-[11px] text-[#94a3b8] mt-2" style={{ fontFamily: "var(--gn-m)" }}>
                <span className="text-emerald-400 font-bold">You are here (14%)</span>
                <span>Mass adoption</span>
                <span>Saturated</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="rounded-2xl p-5 sm:p-6 bg-gradient-to-br from-purple-600/20 via-pink-500/10 to-[#101223] border border-purple-400/50 space-y-2.5">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-[11px] font-bold uppercase tracking-wider">
                  You are here
                </span>
                <h3 className="text-xl font-semibold text-white" style={{ fontFamily: "var(--gn-fh)" }}>
                  Now: early
                </h3>
                <p className="text-sm text-slate-200">
                  Very few creators do it well yet. Huge reach for whoever shows up.
                </p>
              </div>

              <div className="rounded-2xl p-5 sm:p-6 bg-[#101223] border border-white/10 space-y-2.5">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-white/10 text-slate-300 text-[11px] font-bold uppercase tracking-wider">
                  Next year
                </span>
                <h3 className="text-xl font-semibold text-white" style={{ fontFamily: "var(--gn-fh)" }}>
                  Crowded
                </h3>
                <p className="text-sm text-[#94a3b8]">
                  Every page starts posting AI reels. Reach gets harder.
                </p>
              </div>

              <div className="rounded-2xl p-5 sm:p-6 bg-[#101223] border border-white/10 space-y-2.5">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-white/10 text-[#94a3b8] text-[11px] font-bold uppercase tracking-wider">
                  After that
                </span>
                <h3 className="text-xl font-semibold text-white" style={{ fontFamily: "var(--gn-fh)" }}>
                  Saturated
                </h3>
                <p className="text-sm text-[#94a3b8]">
                  Only the best-made reels get seen. Early wins are gone.
                </p>
              </div>
            </div>

            <p className="text-center text-xl sm:text-2xl font-semibold mt-10 gn-text-grad" style={{ fontFamily: "var(--gn-fh)" }}>
              Jo pehle aayega, wahi jeetega.
            </p>
          </div>
        </section>

        {/* 6. ANY NICHE / LANGUAGE SHOWCASE (#reels) */}
        <section id="reels" className="w-full border-b border-white/10 py-14 sm:py-[80px]">
          <div className="max-w-[1260px] mx-auto px-4 sm:px-[30px]">
            <div className="text-center max-w-3xl mx-auto space-y-3">
              <p className="text-xs sm:text-[16px] uppercase tracking-[2.7px] gn-text-grad font-bold" style={{ fontFamily: "var(--gn-fh)" }}>
                One line in · Reel out
              </p>
              <h2 className="text-2xl sm:text-[40px] font-medium leading-[1.15] tracking-[-0.6px] text-white" style={{ fontFamily: "var(--gn-fh)" }}>
                Any niche. Any language. One prompt.
              </h2>
              <p className="text-sm sm:text-[17px] text-[#cbd5e1]">
                Finance, cafés, tech, fitness, real estate, coaching. Type the topic and get a reel like these.
              </p>
              <div className="pt-2">
                <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#161930] border border-purple-400/25 text-xs sm:text-sm text-purple-200 font-medium">
                  <Sparkles className="h-3.5 w-3.5 text-pink-400 shrink-0" />
                  Make unlimited reels on any topic, in just 1 prompt
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-10 sm:mt-12">
              {MEDIA.nicheReels.map((item, idx) => {
                const isUnmuted = nicheUnmutedIdx === idx
                return (
                  <div key={item.prompt} className="flex flex-col items-center space-y-3">
                    {/* Compact Open Clip Cut Frame */}
                    <div className="w-full max-w-[340px] rounded-2xl p-2 bg-[#161930] border border-purple-400/30 shadow-2xl">
                      <div className="relative aspect-[4/5] max-h-[320px] rounded-xl overflow-hidden bg-black">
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
                        <div className="absolute inset-x-0 bottom-0 p-3.5 bg-gradient-to-t from-black/90 via-black/45 to-transparent pointer-events-none">
                          <div className="flex items-end justify-between gap-2">
                            <div className="space-y-0.5 text-left">
                              <p className="text-xs font-bold text-white">{item.handle}</p>
                              <p className="text-[11px] text-white/90">{item.caption}</p>
                            </div>
                            <div className="flex flex-col items-center gap-1 text-[10px] font-semibold text-white">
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
                              ? "gn-brand-grad border-white/40 text-white"
                              : "bg-black/75 border-white/25 text-white"
                          }`}
                        >
                          {isUnmuted ? <Volume2 className="h-3 w-3" /> : <VolumeX className="h-3 w-3" />}
                          <span>{isUnmuted ? "On" : "Sound"}</span>
                        </button>
                      </div>
                    </div>

                    {/* Prompt + Open Cut Breakdown Card */}
                    <div className="w-full max-w-[340px] rounded-xl bg-[#101223] border border-purple-400/20 p-3.5 space-y-2">
                      <code
                        className="block text-xs text-fuchsia-300 font-semibold truncate"
                        style={{ fontFamily: "var(--gn-m)" }}
                      >
                        {item.prompt}
                      </code>
                      <p className="text-[11px] text-slate-300">{item.cutSummary}</p>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {item.tags.map((t) => (
                          <span
                            key={t}
                            className="px-2 py-0.5 rounded bg-[#161930] border border-white/10 text-[10px] text-slate-200"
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
              <button type="button" onClick={handleBuy} className="gn-btn-primary w-full sm:w-auto px-8 py-4 text-base sm:text-[17px] cursor-pointer">
                Get the AI Reel System - ₹{price}
              </button>
              <p className="text-xs text-[#94a3b8]">One-time ₹{price} · No monthly subscription · Mobile &amp; Desktop</p>
            </div>
          </div>
        </section>

        {/* 7. WHAT'S INSIDE / SYSTEM MODULES (#inside) */}
        <section
          id="inside"
          className="w-full border-b border-white/10 py-14 sm:py-[80px]"
          style={{
            background: "radial-gradient(at top center, rgba(147,51,234,0.16) 0%, #070811 40%)",
          }}
        >
          <div className="max-w-[1260px] mx-auto px-4 sm:px-[30px]">
            <div className="text-center max-w-3xl mx-auto space-y-3">
              <p className="text-xs sm:text-[16px] uppercase tracking-[2.7px] gn-text-grad font-bold" style={{ fontFamily: "var(--gn-fh)" }}>
                What&apos;s inside?
              </p>
              <h2 className="text-2xl sm:text-[40px] font-medium leading-[1.15] tracking-[-0.6px] text-white" style={{ fontFamily: "var(--gn-fh)" }}>
                Every secret behind these viral AI reels. Yours today.
              </h2>
              <p className="text-sm sm:text-[17px] text-[#cbd5e1]">
                Not a PDF. Not a prompt list. A complete working system that Google Gemini runs for you: 9 modules, each one handling a part of the reel.
              </p>
            </div>

            {/* Terminal Tree Window */}
            <div className="max-w-4xl mx-auto mt-10 rounded-2xl border border-purple-400/25 overflow-hidden bg-[#0e1020] shadow-2xl">
              <div className="px-4 py-3 border-b border-white/10 bg-[#161930] flex items-center justify-between text-xs text-slate-400">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
                </div>
                <span className="font-semibold text-white" style={{ fontFamily: "var(--gn-m)" }}>
                  ai-reel-system/
                </span>
                <span className="w-8" />
              </div>

              <div className="divide-y divide-white/10">
                {MODULES.map((m) => (
                  <div
                    key={m.folder}
                    className={`px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                      m.isBonus ? "bg-emerald-500/10" : ""
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-4 min-w-0">
                      <div className="flex items-center justify-between gap-2 sm:w-32 shrink-0">
                        <code
                          className={`text-sm font-bold ${m.isBonus ? "text-emerald-400" : "text-pink-400"}`}
                          style={{ fontFamily: "var(--gn-m)" }}
                        >
                          {m.folder}
                        </code>
                        <span
                          className={`sm:hidden text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            m.isBonus ? "bg-emerald-400 text-black" : "bg-white/10 text-slate-200"
                          }`}
                          style={{ fontFamily: "var(--gn-m)" }}
                        >
                          {m.tag}
                        </span>
                      </div>
                      <span className="text-xs sm:text-sm text-slate-200">{m.desc}</span>
                    </div>
                    <span
                      className={`hidden sm:inline-block shrink-0 text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                        m.isBonus ? "bg-emerald-400 text-black" : "bg-white/10 text-slate-200"
                      }`}
                      style={{ fontFamily: "var(--gn-m)" }}
                    >
                      {m.tag}
                    </span>
                  </div>
                ))}
              </div>

              <div
                className="px-4 sm:px-6 py-3 border-t border-white/10 bg-[#161930] text-[11px] sm:text-xs text-slate-400"
                style={{ fontFamily: "var(--gn-m)" }}
              >
                10 modules · runs inside Google Gemini App (Mobile) &amp; Desktop (Win + Mac)
              </div>
            </div>

            {/* Contrast Pills */}
            <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 mt-8">
              {["₹1,800/mo Claude fee", "Paid monthly tools", "Video courses"].map((bad) => (
                <span
                  key={bad}
                  className="px-3.5 py-1.5 rounded-full bg-[#101223] border border-white/10 text-xs sm:text-sm text-[#94a3b8] line-through"
                >
                  {bad}
                </span>
              ))}
              <span className="px-4 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/50 text-xs sm:text-sm text-emerald-300 font-semibold">
                ✓ Faster &amp; cheaper Gemini system (Mobile + PC)
              </span>
            </div>

            <div className="mt-8 text-center space-y-2">
              <button type="button" onClick={handleBuy} className="gn-btn-primary w-full sm:w-auto px-8 py-4 text-base sm:text-[17px] cursor-pointer">
                Get the AI Reel System - ₹{price}
              </button>
              <p className="text-xs text-[#94a3b8]">One-time ₹{price} · No monthly subscription · Mobile &amp; Desktop</p>
            </div>
          </div>
        </section>

        {/* 8. COST COMPARISON TABLE */}
        <section className="w-full border-b border-white/10 py-14 sm:py-[80px]">
          <div className="max-w-[1260px] mx-auto px-4 sm:px-[30px]">
            <div className="text-center max-w-3xl mx-auto space-y-3">
              <p className="text-xs sm:text-[16px] uppercase tracking-[2.7px] gn-text-grad font-bold" style={{ fontFamily: "var(--gn-fh)" }}>
                The ₹{price} math
              </p>
              <h2 className="text-2xl sm:text-[40px] font-medium leading-[1.15] tracking-[-0.6px] text-white" style={{ fontFamily: "var(--gn-fh)" }}>
                One reel from an editor costs more than this entire system.
              </h2>
            </div>

            <div className="max-w-4xl mx-auto mt-8 sm:mt-10 overflow-x-auto rounded-2xl border border-purple-400/25 bg-[#0e1020]">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-white/15">
                    <th className="p-3 sm:p-4 text-[#94a3b8] font-semibold">Metric</th>
                    <th className="p-3 sm:p-4 text-slate-300 font-semibold">Editor / Claude Pro</th>
                    <th className="p-3 sm:p-4 text-emerald-400 font-bold bg-emerald-950/40">✓ Gemini AI Reel System</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {[
                    ["Cost", "₹800–3,000 / reel", `₹${price} once`],
                    ["Monthly Subscription", "₹1,800+/mo (Claude Pro)", "₹0/mo (No paid sub!)"],
                    ["Speed & Output", "Slower / 1–3 days", "Faster — ready in minutes"],
                    ["Device Support", "Desktop only / limited", "Mobile (Gemini App) + Desktop"],
                    ["30 reels / mo", "₹24,000–90,000", "No extra cost"],
                    ["Languages", "Usually 1–2", "Any language"],
                  ].map(([metric, editor, sys]) => (
                    <tr key={metric}>
                      <td className="p-3 sm:p-4 font-medium text-white">{metric}</td>
                      <td className="p-3 sm:p-4 text-[#94a3b8]">{editor}</td>
                      <td className="p-3 sm:p-4 font-semibold text-emerald-300 bg-emerald-950/25">{sys}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-8 sm:mt-10 text-center">
              <button type="button" onClick={handleBuy} className="gn-btn-primary w-full sm:w-auto px-8 py-4 text-base sm:text-[17px] cursor-pointer">
                Get the AI Reel System - ₹{price}
              </button>
            </div>
          </div>
        </section>

        {/* 10. PRICING CARD SECTION (#price) */}
        <section
          id="price"
          className="w-full border-b border-white/10 py-14 sm:py-[80px]"
          style={{
            background: "radial-gradient(at center right, rgba(236,72,153,0.14) 0%, #070811 52%)",
          }}
        >
          <div className="max-w-[1260px] mx-auto px-4 sm:px-[30px] grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 items-center">
            <div className="lg:col-span-6 space-y-4">
              <p className="text-xs sm:text-[16px] uppercase tracking-[2.7px] gn-text-grad font-bold" style={{ fontFamily: "var(--gn-fh)" }}>
                Launch pricing
              </p>
              <h2 className="text-2xl sm:text-[40px] font-medium leading-[1.15] tracking-[-0.6px] text-white" style={{ fontFamily: "var(--gn-fh)" }}>
                The complete AI Reel System + Setup Video Guide, for a one-time payment of ₹{price}
              </h2>
              <p className="text-sm sm:text-[17px] text-[#cbd5e1]">
                Everything you need to post a reel every day: works on both Mobile (Google Gemini App) &amp; Desktop, with zero Claude monthly subscription. Pay once, use it forever.
              </p>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-2xl bg-[#101223] border border-purple-400/35 p-5 sm:p-8 shadow-2xl space-y-5">
                <div className="divide-y divide-white/10 text-sm sm:text-base">
                  <div className="py-3 flex items-center justify-between gap-4">
                    <span className="text-white font-medium">AI Reel System for Google Gemini</span>
                    <span className="text-[#cbd5e1] shrink-0">₹{originalPrice.toLocaleString("en-IN")}</span>
                  </div>
                  <div className="py-3 flex items-center justify-between gap-4">
                    <span className="text-white font-medium">Step-by-step setup video guide</span>
                    <span className="text-[#cbd5e1] shrink-0">Included</span>
                  </div>
                  <div className="py-3 flex items-center justify-between gap-4">
                    <span className="text-white font-medium">Mobile (Gemini App) + Desktop Access</span>
                    <span className="text-emerald-400 font-bold shrink-0" style={{ fontFamily: "var(--gn-m)" }}>Included</span>
                  </div>
                  <div className="py-3 flex items-center justify-between gap-4">
                    <span className="text-white font-medium">No Claude / Monthly Paid Subscription</span>
                    <span className="text-emerald-400 font-bold shrink-0" style={{ fontFamily: "var(--gn-m)" }}>₹0 / mo</span>
                  </div>
                  <div className="py-3 flex items-center justify-between gap-4">
                    <span className="text-white font-medium">Lifetime access &amp; future updates</span>
                    <span className="text-[#cbd5e1] shrink-0">Included</span>
                  </div>
                </div>

                <div className="pt-3 border-t border-white/20 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="text-xs uppercase tracking-wider text-[#94a3b8] block">Today</span>
                    <div className="flex items-baseline gap-2.5">
                      <span className="text-base text-[#94a3b8] line-through">
                        ₹{originalPrice.toLocaleString("en-IN")}
                      </span>
                      <span className="text-3xl sm:text-4xl font-bold text-white" style={{ fontFamily: "var(--gn-fh)" }}>
                        ₹{price}
                      </span>
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded gn-brand-grad text-white text-[10px] sm:text-[11px] font-bold uppercase tracking-wider">
                    {discountPercent}% OFF · ONE-TIME PAYMENT
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleBuy}
                  className="gn-btn-primary w-full py-4 text-base sm:text-[17px] cursor-pointer"
                >
                  Get the AI Reel System - ₹{price}
                </button>

                <div className="pt-2 space-y-3 text-center">
                  <div className="flex items-center gap-3 text-xs text-[#94a3b8]">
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
        <section id="bz-reviews" className="w-full border-b border-white/10 py-14 sm:py-[80px]">
          <div className="max-w-[1260px] mx-auto px-4 sm:px-[30px]">
            <div className="text-center max-w-3xl mx-auto space-y-3">
              <p className="text-xs sm:text-[16px] uppercase tracking-[2.7px] gn-text-grad font-bold" style={{ fontFamily: "var(--gn-fh)" }}>
                What they say
              </p>
              <h2 className="text-2xl sm:text-[40px] font-medium leading-[1.15] tracking-[-0.6px] text-white" style={{ fontFamily: "var(--gn-fh)" }}>
                Reviews from creators using our Google Gemini AI System
              </h2>
            </div>

            {/* 4 WhatsApp Screenshots */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mt-8 sm:mt-10">
              {MEDIA.whatsappScreenshots.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => setLightboxSrc(src)}
                  className="group relative rounded-2xl overflow-hidden border border-purple-400/20 bg-[#101223] text-left cursor-pointer hover:border-pink-400/60 transition-colors"
                >
                  <img
                    src={src}
                    alt={`Customer review screenshot ${i + 1}`}
                    loading="lazy"
                    className="w-full h-auto object-cover group-hover:scale-[1.02] transition-transform"
                  />
                  <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-full bg-black/75 border border-white/20 text-[10px] font-semibold text-white">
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
                    `Honestly, ₹${price} mein itna complete system expect nahi kiya tha. Script, AI voiceover, animations, captions aur music sab ek hi workflow mein! Reels create karna pehle ke comparison mein kaafi easier ho gaya.`,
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
                <div key={t.name} className="rounded-2xl bg-[#101223] border border-purple-400/20 p-5 sm:p-6 flex flex-col justify-between space-y-4">
                  <div className="space-y-3">
                    <div className="text-[#facc15] text-sm">★★★★★</div>
                    <p className="text-sm text-slate-200 leading-relaxed">&ldquo;{t.quote}&rdquo;</p>
                  </div>
                  <div className="flex items-center gap-3 pt-3 border-t border-white/10">
                    <img src={t.avatar} alt={t.name} className="h-10 w-10 rounded-full object-cover" />
                    <div>
                      <p className="text-sm font-semibold text-white">{t.name}</p>
                      <p className="text-xs text-[#94a3b8]">{t.role}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-10 text-center space-y-2">
              <button type="button" onClick={handleBuy} className="gn-btn-primary w-full sm:w-auto px-8 py-4 text-base sm:text-[17px] cursor-pointer">
                Get the AI Reel System - ₹{price}
              </button>
              <p className="text-xs text-[#94a3b8]">One-time ₹{price} · No monthly subscription · Mobile &amp; Desktop</p>
            </div>
          </div>
        </section>

        {/* 12. HOW-TO VIDEO TUTORIAL & 3 STEPS (#tutorial) */}
        <section id="tutorial" className="w-full border-b border-white/10 py-14 sm:py-[80px]">
          <div className="max-w-[1260px] mx-auto px-4 sm:px-[30px]">
            <div className="text-center max-w-2xl mx-auto space-y-3">
              <p className="text-xs sm:text-[16px] uppercase tracking-[2.7px] gn-text-grad font-bold" style={{ fontFamily: "var(--gn-fh)" }}>
                Video tutorial
              </p>
              <h2 className="text-2xl sm:text-[40px] font-medium leading-[1.15] tracking-[-0.6px] text-white" style={{ fontFamily: "var(--gn-fh)" }}>
                How to Use the AI Reel System?
              </h2>
              <p className="text-sm sm:text-[17px] text-[#cbd5e1]">
                Simply download it, add it to Google Gemini and type one line. That&apos;s it!
              </p>
            </div>

            {/* Tutorial Video Window */}
            <div className="max-w-3xl mx-auto mt-8 sm:mt-10 rounded-2xl border border-purple-400/25 overflow-hidden bg-[#101223] shadow-2xl">
              <div className="px-4 py-2.5 border-b border-white/10 bg-[#161930] flex items-center justify-between text-xs text-slate-400">
                <span style={{ fontFamily: "var(--gn-m)" }}>how-to · ai-reel-system.mp4</span>
                <span className="px-2 py-0.5 rounded bg-white/10 text-white" style={{ fontFamily: "var(--gn-m)" }}>
                  0:33
                </span>
              </div>
              <div className="relative aspect-video bg-black">
                <video
                  ref={tutVideoRef}
                  src={`${MEDIA.tutorialVideo}#t=0.5`}
                  poster={MEDIA.tutorialPoster || undefined}
                  preload="metadata"
                  playsInline
                  className="w-full h-full object-cover"
                />
                {!tutPlaying && (
                  <button
                    type="button"
                    onClick={toggleTutorialPlay}
                    aria-label="Play the 33-second how-to video with sound"
                    className="absolute inset-0 flex flex-col items-center justify-center bg-black/35 hover:bg-black/25 transition-colors cursor-pointer group px-3"
                  >
                    <div className="h-14 w-14 sm:h-16 sm:w-16 rounded-full gn-brand-grad group-hover:scale-110 transition-transform flex items-center justify-center shadow-[0_0_30px_rgba(236,72,153,0.65)]">
                      <Play className="h-6 w-6 sm:h-7 sm:w-7 text-white fill-white ml-1" />
                    </div>
                    <span className="mt-3 sm:mt-4 px-3.5 py-1.5 rounded-full bg-black/75 border border-white/20 text-[11px] sm:text-xs font-medium text-white">
                      Play 33-second tutorial with sound
                    </span>
                  </button>
                )}
              </div>
            </div>

            {/* Zero-Confusion Device Setup Switcher (Phone vs Laptop) */}
            <div className="mt-10 rounded-2xl bg-[#101223] border border-purple-400/25 p-5 sm:p-7 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
                <div>
                  <p className="text-[11px] font-bold uppercase text-pink-300" style={{ fontFamily: "var(--gn-m)" }}>
                    Zero Confusion · Choose Your Device
                  </p>
                  <h3 className="text-lg sm:text-2xl font-semibold text-white mt-0.5" style={{ fontFamily: "var(--gn-fh)" }}>
                    Works on Android Phone &amp; Windows Laptop — No Paid Subscription
                  </h3>
                </div>
                <div className="inline-flex p-1 rounded-full bg-[#161930] border border-white/15 self-start shrink-0">
                  <button
                    type="button"
                    onClick={() => setDeviceTab("laptop")}
                    className={`px-4 py-2 rounded-full text-xs font-bold cursor-pointer transition-colors ${
                      deviceTab === "laptop" ? "gn-brand-grad text-white" : "text-slate-300 hover:text-white"
                    }`}
                    style={{ fontFamily: "var(--gn-m)" }}
                  >
                    Windows / Mac
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeviceTab("android")}
                    className={`px-4 py-2 rounded-full text-xs font-bold cursor-pointer transition-colors ${
                      deviceTab === "android" ? "gn-brand-grad text-white" : "text-slate-300 hover:text-white"
                    }`}
                    style={{ fontFamily: "var(--gn-m)" }}
                  >
                    Android Phone
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {DEVICE_GUIDES[deviceTab].map((step) => (
                  <div key={step.num} className="rounded-2xl bg-[#161930] border border-purple-400/20 p-5 flex flex-col justify-between space-y-4">
                    <div className="space-y-2.5">
                      <span className="text-xs font-bold text-pink-400" style={{ fontFamily: "var(--gn-m)" }}>
                        {step.num}
                      </span>
                      <h4 className="text-lg font-semibold text-white" style={{ fontFamily: "var(--gn-fh)" }}>
                        {step.title}
                      </h4>
                      <p className="text-sm text-[#cbd5e1] leading-relaxed">{step.desc}</p>
                    </div>
                    <span className="self-start px-2.5 py-0.5 rounded-full bg-[#101223] border border-purple-400/20 text-[11px] font-semibold text-purple-200">
                      {step.tag}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Compatibility Strip */}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-2.5 text-xs text-[#cbd5e1]">
              <span className="text-[#94a3b8] font-semibold uppercase">Runs on:</span>
              {["Google Gemini App (Mobile)", "Desktop (Windows & Mac)", "No Paid Subscription"].map((c) => (
                <span key={c} className="px-3 py-1 rounded-full bg-[#101223] border border-purple-400/20 text-white">
                  {c}
                </span>
              ))}
              <span className="text-[#94a3b8] font-semibold uppercase sm:ml-2">Posts to:</span>
              {["Instagram Reels", "YouTube Shorts"].map((c) => (
                <span key={c} className="px-3 py-1 rounded-full bg-[#101223] border border-purple-400/20 text-white">
                  {c}
                </span>
              ))}
            </div>

            <div className="mt-10 text-center space-y-2">
              <button type="button" onClick={handleBuy} className="gn-btn-primary w-full sm:w-auto px-8 py-4 text-base sm:text-[17px] cursor-pointer">
                Get the AI Reel System - ₹{price}
              </button>
              <p className="text-xs text-[#94a3b8]">One-time ₹{price} · No monthly subscription · Mobile &amp; Desktop</p>
            </div>
          </div>
        </section>

        {/* 13. FAQ SECTION (#faq) */}
        <section id="faq" className="w-full border-b border-white/10 py-14 sm:py-[80px]">
          <div className="max-w-3xl mx-auto px-4 sm:px-[30px]">
            <div className="text-center space-y-3 mb-8 sm:mb-10">
              <p className="text-xs sm:text-[16px] uppercase tracking-[2.7px] gn-text-grad font-bold" style={{ fontFamily: "var(--gn-fh)" }}>
                Questions
              </p>
              <h2 className="text-2xl sm:text-[40px] font-medium leading-[1.15] tracking-[-0.6px] text-white" style={{ fontFamily: "var(--gn-fh)" }}>
                Frequently Asked Questions
              </h2>
            </div>

            <div className="space-y-3">
              {faqs.map((faq) => (
                <details
                  key={faq.q}
                  className="group rounded-2xl bg-[#101223] border border-purple-400/20 px-4 sm:px-5 py-4 open:border-pink-400/50 transition-colors"
                >
                  <summary className="flex items-center justify-between gap-4 cursor-pointer list-none font-semibold text-sm sm:text-base text-slate-100">
                    <span>{faq.q}</span>
                    <ChevronDown className="h-4 w-4 text-pink-400 shrink-0 transition-transform group-open:rotate-180" />
                  </summary>
                  <p className="mt-3 text-sm text-[#cbd5e1] leading-relaxed">{faq.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* 14. FINAL CTA BOX */}
        <section className="w-full py-14 sm:py-[80px]">
          <div className="max-w-4xl mx-auto px-4 sm:px-[30px]">
            <div
              className="rounded-3xl p-6 sm:p-12 text-center space-y-4 sm:space-y-5"
              style={{
                background: "linear-gradient(137deg, rgba(147,51,234,0.22) 0%, rgba(236,72,153,0.12) 45%, #070811 85%)",
                border: "1px solid rgba(192,132,252,0.5)",
              }}
            >
              <span className="inline-block px-3.5 py-1 rounded-full bg-[#161930] border border-purple-400/30 text-xs font-medium text-purple-200">
                ~ Stop editing. Start posting
              </span>
              <h2 className="text-2xl sm:text-[40px] font-medium leading-[1.15] text-white" style={{ fontFamily: "var(--gn-fh)" }}>
                You&apos;re just one decision away from posting a reel every day
              </h2>
              <p className="text-sm sm:text-[17px] text-[#cbd5e1] max-w-2xl mx-auto">
                One reel from an editor costs about ₹1,000. This entire system costs ₹{price} and makes unlimited reels, in any language, for as long as you want.
              </p>
              <p className="text-base sm:text-xl font-semibold gn-text-grad" style={{ fontFamily: "var(--gn-fh)" }}>
                Soch lo: ek reel ka kharcha, ya poora reel studio?
              </p>
              <div className="pt-2 space-y-2.5">
                <button type="button" onClick={handleBuy} className="gn-btn-primary w-full sm:w-auto px-8 py-4 text-base sm:text-[17px] cursor-pointer">
                  Get the AI Reel System - ₹{price}
                </button>
                <p className="text-xs text-pink-300" style={{ fontFamily: "var(--gn-m)" }}>
                  Launch price ends in {lHrs}:{lMin}:{lSec}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 15. LEGAL FOOTER */}
        <footer className="w-full border-t border-white/10 py-8 sm:py-10 text-center text-xs text-[#94a3b8] space-y-4">
          <div className="flex flex-wrap items-center justify-center gap-4 px-4">
            <span className="font-semibold text-white">GrabNext © 2026</span>
            <Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-white transition-colors">Terms and Conditions</Link>
            <Link href="/refund" className="hover:text-white transition-colors">Refund Policy</Link>
            <Link href="/contact" className="hover:text-white transition-colors">Contact Us</Link>
          </div>
          <p className="text-[11px] text-slate-500">Copyright 2026 GrabNext. All rights reserved.</p>
        </footer>

        {/* STICKY BOTTOM OFFER BAR */}
        <div className="fixed bottom-0 inset-x-0 z-50 bg-[#070811]/95 backdrop-blur-md border-t border-purple-400/25 px-3 sm:px-4 py-2.5 shadow-[0_-10px_30px_rgba(0,0,0,0.85)]">
          <div className="max-w-[1260px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 sm:gap-3">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 text-xs">
              <span className="text-[#94a3b8] line-through font-semibold">Rs. {originalPrice}/-</span>
              <span className="px-2 py-0.5 rounded gn-brand-grad text-white font-bold">Rs. {price}/- Only</span>
              <span className="text-slate-300 hidden xs:inline sm:inline">(Limited Time Offer)</span>
              <span className="hidden md:inline-flex items-center gap-1 text-emerald-400">
                <Zap className="h-3.5 w-3.5" /> Instant Access
              </span>
              <span className="hidden md:inline-flex items-center gap-1 text-emerald-400">
                <InfinityIcon className="h-3.5 w-3.5" /> Lifetime Validity
              </span>
            </div>
            <button
              type="button"
              onClick={handleBuy}
              className="relative overflow-hidden w-full sm:w-auto sm:min-w-[280px] px-5 py-2.5 sm:py-3 rounded-xl gn-brand-grad border border-white/40 text-white font-bold text-xs sm:text-sm tracking-wide uppercase cursor-pointer shadow-[0_6px_22px_rgba(236,72,153,0.45)] hover:brightness-110 transition-all"
            >
              <span className="relative z-10 flex items-center justify-center gap-2">
                <ShieldCheck className="h-4 w-4 shrink-0" />
                <span>YES, I WANT THIS OFFER!</span>
              </span>
              <span className="absolute inset-y-0 w-1/3 bg-white/30 blur-sm gn-shine-el pointer-events-none" />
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
              <img src={lightboxSrc} alt="Customer Review" className="w-full h-auto rounded-2xl border border-purple-400/30 shadow-2xl" />
            </div>
          </div>
        )}
      </div>
    </>
  )
}
