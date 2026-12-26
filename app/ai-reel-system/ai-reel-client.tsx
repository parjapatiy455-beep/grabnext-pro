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
  Pause,
  X,
  Zap,
  ShieldCheck,
  Infinity as InfinityIcon,
  ChevronDown,
  Smartphone,
  Laptop,
  Film,
  Mic,
  Wand2,
  SlidersHorizontal,
  Layers,
  BadgeCheck,
  ArrowRight,
} from "lucide-react"

const MEDIA = {
  heroVideo: "/videos/ai-reel-system/hero-demo.mp4",
  heroPoster: "/images/ai-reel-system/poster-hero-frame.webp",
  grabnextReels: [
    {
      title: "SIP vs FD Debate",
      formatBadge: "60fps · 9:16",
      tag: "Finance Explainer",
      prompt: "/reel sip vs fd --hinglish",
      video: "/videos/ai-reel-system/ig-top-1-sip-vs-fd.mp4",
      poster: "/images/ai-reel-system/poster-ig-1.webp",
      igUrl: "https://www.instagram.com/grabnextofficial/reel/DhQcR73u1bL/",
    },
    {
      title: "Dark Motion UI",
      formatBadge: "60fps · 9:16",
      tag: "Motion UI",
      prompt: "/reel viral dark ui motion",
      video: "/videos/ai-reel-system/ig-top-2-dark-ui.mp4",
      poster: "/images/ai-reel-system/poster-ig-2.webp",
      igUrl: "https://www.instagram.com/grabnextofficial/reel/DgXceSNul_6/",
    },
    {
      title: "Feed Poll Skit",
      formatBadge: "2D · 9:16",
      tag: "Cartoon Host",
      prompt: "/reel cartoon buddy skit",
      video: "/videos/ai-reel-system/ig-top-4-feed-poll.mp4",
      poster: "/images/ai-reel-system/poster-ig-4.webp",
      igUrl: "https://www.instagram.com/grabnextofficial/reel/DhQdyGkuCRR/",
    },
    {
      title: "₹0 Production Cost",
      formatBadge: "Motion · 9:16",
      tag: "Motion Card",
      prompt: "/reel zero production cost",
      video: "/videos/ai-reel-system/ig-top-3-zero-cost.mp4",
      poster: "/images/ai-reel-system/poster-ig-3.webp",
      igUrl: "https://www.instagram.com/grabnextofficial/reel/DgfP8_KORN0/",
    },
    {
      title: "Stop Editing All Night",
      formatBadge: "60fps · 9:16",
      tag: "Creator Hook",
      prompt: "/reel stop editing all night",
      video: "/videos/ai-reel-system/ig-top-5-edit-mat-karo.mp4",
      poster: "/images/ai-reel-system/poster-ig-5.webp",
      igUrl: "https://www.instagram.com/grabnextofficial/reel/DhQocOJOB3C/",
    },
    {
      title: "02:30 AM Export 47%",
      formatBadge: "3D · 9:16",
      tag: "3D Story",
      prompt: "/reel 3d late night editor",
      video: "/videos/ai-reel-system/ig-top-6-0230am.mp4",
      poster: "/images/ai-reel-system/poster-ig-6.webp",
      igUrl: "https://www.instagram.com/grabnextofficial/reel/DhQpoMFO6Zz/",
    },
  ],
  proofReels: [
    {
      handle: "@igeeksblog",
      views: "64M views",
      mult: "256× reach",
      cutLabel: "0:00 Hook · 3D Motion",
      video: "https://motion.rohitautomates.com/wp-content/uploads/2026/12/3D-airpodes-reel.mp4",
      poster: "/images/ai-reel-system/poster-proof-1.webp",
    },
    {
      handle: "@arthshala.wave",
      views: "12M views",
      mult: "8,287× reach",
      cutLabel: "0:00 Hook · Chart Cut",
      video: "https://motion.rohitautomates.com/wp-content/uploads/2026/12/3D-SIP-vs-FD-reel.mp4",
      poster: "/images/ai-reel-system/poster-proof-2.webp",
    },
    {
      handle: "@zackdfilms",
      views: "114M views",
      mult: "10× reach",
      cutLabel: "0:00 Hook · 1-Min Story",
      video: "https://motion.rohitautomates.com/wp-content/uploads/2026/12/3D-soldier-reel.mp4",
      poster: "/images/ai-reel-system/poster-proof-3.webp",
    },
  ],
  nicheReels: [
    {
      handle: "@finance",
      caption: "Where your salary goes",
      prompt: "/reel salary breakdown --60s",
      tag: "Finance · 1-Min",
      video: "https://motion.rohitautomates.com/wp-content/uploads/2026/12/niche-reel-money-inr.mp4",
      poster: "/images/ai-reel-system/poster-niche-1.webp",
    },
    {
      handle: "@psychology",
      caption: "The spotlight effect",
      prompt: "/reel spotlight effect --edit",
      tag: "Story · Edit Ready",
      video: "https://motion.rohitautomates.com/wp-content/uploads/2026/12/niche-reel-mind.mp4",
      poster: "/images/ai-reel-system/poster-niche-2.webp",
    },
    {
      handle: "@tech_ai",
      caption: "Save 10 hrs/week with AI",
      prompt: "/reel 3 AI tools --hinglish",
      tag: "Tech · Hinglish",
      video: "https://motion.rohitautomates.com/wp-content/uploads/2026/12/niche-reel-ai.mp4",
      poster: "/images/ai-reel-system/poster-niche-3.webp",
    },
  ],
  avatars: {
    anjali: "/images/ai-reel-system/avatar-anjali.webp",
    abhinav: "/images/ai-reel-system/avatar-abhinav.webp",
    aditya: "/images/ai-reel-system/avatar-aditya.webp",
  },
  paymentLogos: "/images/ai-reel-system/payment-logos.webp",
  whatsappScreenshots: [
    "/images/ai-reel-system/wa-review-1.webp",
    "/images/ai-reel-system/wa-review-2.webp",
    "/images/ai-reel-system/wa-review-3.webp",
    "/images/ai-reel-system/wa-review-4.webp",
  ],
  tutorialVideo: "/videos/ai-reel-system/how-to-use.mp4",
  tutorialPoster: "/images/claude-skill/poster-tutorial.webp",
}

const INSIDE_CARDS = [
  { icon: Film, title: "60FPS Motion Engine", sub: "3D zoom kicks, charts & transitions" },
  { icon: Wand2, title: "1-Min+ Viral Scripts", sub: "Not stuck at 10s — full 60s stories" },
  { icon: Mic, title: "5 Languages + SFX", sub: "Hinglish, हिंदी, English, ગુજરાતી, தமிழ்" },
  { icon: SlidersHorizontal, title: "Unlimited AI Edits", sub: "Edit hooks, scenes & captions via chat" },
  { icon: Layers, title: "All 4 AI Engines", sub: "Claude, Gemini Free, Antigravity & Muse" },
  { icon: Smartphone, title: "Android Phone Guide", sub: "Run cleanly from your mobile anywhere" },
  { icon: Laptop, title: "Windows / Mac Guide", sub: "10-min setup for fast laptop renders" },
  { icon: BadgeCheck, title: "Commercial Rights", sub: "Use for your brand & client reels" },
]

const WRITTEN_REVIEWS = [
  {
    name: "Anjali Verma",
    role: "Reels Creator · Delhi",
    avatar: "/images/ai-reel-system/avatar-anjali.webp",
    quote: "10 min mein setup ho gaya Gemini Free + Antigravity pe. First weekend mein 4 client reels bana ke deliver bhi kar di!",
    badge: "Setup in 10 mins",
  },
  {
    name: "Abhinav Tiwari",
    role: "Freelance Editor · Lucknow",
    avatar: "/images/ai-reel-system/avatar-abhinav.webp",
    quote: "Claude ke saath use kiya—ab ₹30k/mo ke editor wala kaam 1 prompt mein nikal jata hai. Client ne pehle hi reel approve kar diya.",
    badge: "Client Approved",
  },
  {
    name: "Aditya Sharma",
    role: "Finance Page · Pune",
    avatar: "/images/ai-reel-system/avatar-aditya.webp",
    quote: "Hinglish UPI vs Card explainer reel pehle hi week mein viral gaya aur 3 paid brand DMs aaye. Best ₹299 investment.",
    badge: "Views + Brand DMs",
  },
]

const HERO_STYLE_THUMBS = [
  { label: "SIP vs FD", img: "/images/ai-reel-system/poster-ig-1.webp" },
  { label: "3D Motion", img: "/images/ai-reel-system/poster-proof-1.webp" },
  { label: "UPI / Money", img: "/images/ai-reel-system/poster-niche-1.webp" },
  { label: "3D Story", img: "/images/ai-reel-system/poster-proof-3.webp" },
]

const ENGINE_STEPS = [
  { step: "01", title: "Script + Voice", desc: "Hook, voiceover & pacing in 5 languages" },
  { step: "02", title: "60fps Scenes", desc: "3D cards, kinetic charts & smooth motion" },
  { step: "03", title: "Captions + SFX", desc: "Synced subtitles, beat hits & whooshes" },
]

const LANGUAGE_PILLS = ["Hinglish", "हिंदी", "English", "ગુજરાતી", "தமிழ்"]

function AntigravityIcon({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 36 36" fill="none" aria-label="Antigravity">
      <defs>
        <linearGradient id="gnAgGrad" x1="4" y1="4" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="45%" stopColor="#818cf8" />
          <stop offset="80%" stopColor="#ec4899" />
          <stop offset="100%" stopColor="#fb923c" />
        </linearGradient>
      </defs>
      <path
        d="M18 4.5C19.2 4.5 20.1 5.2 20.6 6.4L30.2 28.4C30.8 29.8 29.8 31.3 28.3 31.3H23.8C22.9 31.3 22.1 30.7 21.8 29.9L19.9 24.8H16.1L14.2 29.9C13.9 30.7 13.1 31.3 12.2 31.3H7.7C6.2 31.3 5.2 29.8 5.8 28.4L15.4 6.4C15.9 5.2 16.8 4.5 18 4.5ZM18 12.6L16.3 18.6H19.7L18 12.6Z"
        fill="url(#gnAgGrad)"
      />
      <circle cx="18" cy="24.5" r="2.6" fill="#22c55e" />
    </svg>
  )
}

const WHO_FOR_CARDS = [
  {
    badge: "Creators & Theme Pages",
    title: "Reels & YouTube Shorts Creators",
    desc: "Post daily high-retention 3D & faceless reels in 15 mins without camera or paid tools.",
    img: "/images/ai-reel-system/audience-creator.webp",
  },
  {
    badge: "Coaches & Educators",
    title: "Trainers, Mentors & Course Sellers",
    desc: "Turn complex lessons into viral 1-minute explainer reels that bring daily DMs and leads.",
    img: "/images/ai-reel-system/audience-coach.webp",
  },
  {
    badge: "Editors & Agencies",
    title: "Freelance Editors & Content Teams",
    desc: "Deliver studio-grade motion reels for ₹3k–₹10k per client reel with zero After Effects lag.",
    img: "/images/ai-reel-system/audience-agency.webp",
  },
  {
    badge: "Founders & Businesses",
    title: "Small Business & D2C Owners",
    desc: "Launch scroll-stopping product & offer reels straight from your phone or office laptop.",
    img: "/images/ai-reel-system/audience-business.webp",
  },
]

function LazyReelFrame({
  videoKey,
  activeKey,
  videoSrc,
  posterSrc,
  alt,
  onToggle,
}: {
  videoKey: string
  activeKey: string | null
  videoSrc: string
  posterSrc: string
  alt: string
  onToggle: (key: string) => void
}) {
  const isPlaying = activeKey === videoKey
  return (
    <div className="relative aspect-[9/16] bg-black">
      {isPlaying ? (
        <>
          <video
            src={videoSrc}
            poster={posterSrc}
            autoPlay
            loop
            playsInline
            onClick={() => onToggle(videoKey)}
            className="w-full h-full object-cover cursor-pointer"
          />
          <button
            type="button"
            onClick={() => onToggle(videoKey)}
            aria-label={`Pause ${alt}`}
            className="absolute bottom-3 left-3 px-3 py-1.5 rounded-full bg-black/80 border border-white/30 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <Pause className="h-3.5 w-3.5" />
            <span>Pause</span>
          </button>
        </>
      ) : (
        <button
          type="button"
          onClick={() => onToggle(videoKey)}
          aria-label={`Play ${alt}`}
          className="absolute inset-0 w-full h-full cursor-pointer group overflow-hidden"
        >
          <img
            src={posterSrc}
            alt={alt}
            width={450}
            height={800}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover"
          />
          <span className="absolute inset-0 flex flex-col items-center justify-center bg-black/25 group-hover:bg-black/15 transition-colors">
            <span className="h-14 w-14 rounded-full gn-brand-grad flex items-center justify-center shadow-[0_0_26px_rgba(236,72,153,0.7)]">
              <Play className="h-6 w-6 text-white fill-white ml-0.5" />
            </span>
            <span className="mt-2.5 px-3 py-1 rounded-full bg-black/80 border border-white/20 text-[11px] font-semibold text-white">
              Tap to play
            </span>
          </span>
        </button>
      )}
    </div>
  )
}

const EDIT_DEMOS = [
  { label: "UPI vs Credit Card", prompt: '"Make me a reel about UPI vs Credit Card"' },
  { label: "Extend to 60s", prompt: '"Extend this reel to 1 minute with 5 scenes"' },
  { label: "Swap Hook", prompt: '"Change first 3s hook + add whoosh SFX"' },
  { label: "Edit Scene 3", prompt: '"Replace Scene 3 chart with comparison card"' },
  { label: "Restyle Text", prompt: '"Make captions bold across the entire video"' },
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
      q: "Which AI tools does this work on?",
      a: "Claude, Google Gemini (Free Plan ₹0/mo), Antigravity, aur Meta Muse — sab par chalta hai. Koi paid AI subscription mandatory nahi hai.",
    },
    {
      q: "Will it work on my Android phone and Windows laptop?",
      a: "Yes. Separate step-by-step setup guides are included for both Android Phones (Mobile App / browser) and Windows/Mac Laptops.",
    },
    {
      q: "Can it replace a ₹30,000/month editor for 1-minute reels?",
      a: "Yes — generate 10s hooks up to full 1-minute+ (60s) 3D & motion reels in Hinglish, Hindi, English, Gujarati or Tamil, and edit any scene with 1 prompt.",
    },
    {
      q: "Who is this AI Reel System best suited for?",
      a: "Content creators, faceless theme pages, coaches, educators, freelance video editors, and business owners who want viral reels fast without complex software.",
    },
    {
      q: `Is ₹${price} one-time, and how do I get it?`,
      a: `One-time ₹${price} with lifetime access. Download link + video guides arrive instantly via email and WhatsApp.`,
    },
  ]

  const [activeVideoKey, setActiveVideoKey] = useState<string | null>(null)

  const [copiedCode, setCopiedCode] = useState(false)

  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null)
  const [activeEditIdx, setActiveEditIdx] = useState(0)
  const [deviceTab, setDeviceTab] = useState<"android" | "laptop">("android")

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

  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) {
        setActiveVideoKey(null)
      }
    }
    document.addEventListener("visibilitychange", onVisibility)
    return () => document.removeEventListener("visibilitychange", onVisibility)
  }, [])

  const toggleVideoKey = (key: string) => {
    setActiveVideoKey((prev) => (prev === key ? null : key))
  }

  return (
    <>
      <style jsx global>{`
        .gn-ai-reel {
          --gn-bg: #070811;
          --gn-card: #101223;
          --gn-card2: #161930;
          --gn-fh: var(--font-geist-sans), -apple-system, BlinkMacSystemFont, sans-serif;
          --gn-f: var(--font-geist-sans), -apple-system, BlinkMacSystemFont, sans-serif;
          --gn-m: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
          background: var(--gn-bg);
          color: #f8fafc;
          font-family: var(--gn-f);
          -webkit-font-smoothing: antialiased;
        }
        .gn-cv-section {
          content-visibility: auto;
          contain-intrinsic-size: 1px 640px;
        }
        .gn-ai-reel ::selection {
          background: #9333ea;
          color: #ffffff;
        }
        .gn-no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .gn-no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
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
        @keyframes gnFloat3d {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-8px); }
        }
        .gn-3d-float {
          animation: gnFloat3d 4.2s ease-in-out infinite;
          filter: drop-shadow(0 18px 34px rgba(236, 72, 153, 0.28));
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

      <div className="gn-ai-reel min-h-screen w-full overflow-x-hidden pb-24 sm:pb-24">
        {/* 1. TOP PROMO BAR */}
        <div className="w-full gn-brand-grad text-white text-center py-2 px-3 text-[11px] sm:text-[13px] font-bold tracking-wide uppercase leading-snug">
          🔥 LIMITED TIME OFFER · WORKS ON CLAUDE, GEMINI &amp; ANTIGRAVITY · ₹{price} ONE-TIME
        </div>

        {/* 2. HERO SECTION */}
        <section
          className="w-full border-b border-white/10 pt-5 pb-10 sm:pt-10 sm:pb-16"
          style={{
            background:
              "radial-gradient(60% 50% at 85% 25%, rgba(147,51,234,0.22) 0%, transparent 62%), radial-gradient(45% 45% at 15% 70%, rgba(249,115,22,0.12) 0%, transparent 65%), #070811",
          }}
        >
          <div className="max-w-[1260px] mx-auto px-4 sm:px-[30px]">
            {/* Funnel Brand Bar */}
            <div className="flex items-center justify-between gap-3 mb-5 sm:mb-9">
              <Link href="/" className="inline-flex items-center shrink-0">
                <div className="bg-white/95 px-2.5 sm:px-3 py-1 rounded-xl shadow-md flex items-center">
                  <img src="/logo.webp" alt="GrabNext Logo" width={110} height={32} decoding="sync" className="h-6 sm:h-8 w-auto object-contain" />
                </div>
              </Link>

              <button
                type="button"
                onClick={handleBuy}
                className="gn-btn-primary px-4 sm:px-5 py-2 sm:py-2.5 text-xs sm:text-sm cursor-pointer shrink-0"
              >
                Get It Now — ₹{price}
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
              {/* Left Column — Ad-Matched Value Proposition */}
              <div className="lg:col-span-6 space-y-4 sm:space-y-5">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#161930] border border-purple-400/25 text-[11px] sm:text-xs text-slate-200 font-medium max-w-full">
                  <span className="h-2 w-2 rounded-full bg-[#22c55e] gn-dot-pulse shrink-0" />
                  <span className="truncate">Works With Any AI Tool · Free Gemini ₹0/mo Supported</span>
                </div>

                <h1
                  className="text-[27px] sm:text-[44px] lg:text-[50px] font-semibold leading-[1.09] tracking-[-0.8px] sm:tracking-[-1.2px] text-white"
                  style={{ fontFamily: "var(--gn-fh)" }}
                >
                  Create Viral 60fps AI Reels Without Hiring a{" "}
                  <span className="relative inline-block gn-text-grad">
                    ₹30,000/mo Editor.
                    <svg viewBox="0 0 240 16" fill="none" className="w-full h-3 -mt-0.5 block" preserveAspectRatio="none">
                      <defs>
                        <linearGradient id="gnSquiggle" x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="#9333ea" />
                          <stop offset="52%" stopColor="#ec4899" />
                          <stop offset="100%" stopColor="#f97316" />
                        </linearGradient>
                      </defs>
                      <path d="M2 11 C 60 3, 170 3, 238 10" stroke="url(#gnSquiggle)" strokeWidth="4" strokeLinecap="round" />
                    </svg>
                  </span>
                </h1>

                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-xl">
                  Bina editor hire kiye viral 3D &amp; motion reels banao — sirf 1 prompt mein script, AI voiceover, 60fps scenes, captions aur SFX ready.
                </p>

                {/* Pricing Line */}
                <div className="flex flex-wrap items-center gap-3 pt-0.5">
                  <span className="text-3xl sm:text-4xl font-bold text-white" style={{ fontFamily: "var(--gn-fh)" }}>
                    ₹{price}
                  </span>
                  <span className="text-lg text-[#94a3b8] line-through">
                    ₹{originalPrice.toLocaleString("en-IN")}
                  </span>
                  <span className="px-2.5 py-1 rounded-md gn-brand-grad text-white text-[11px] font-bold tracking-wider uppercase">
                    {discountPercent}% OFF · ONE-TIME
                  </span>
                </div>

                {/* CTAs */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3">
                  <button
                    type="button"
                    onClick={handleBuy}
                    className="gn-btn-primary w-full sm:w-auto px-7 py-3.5 sm:py-4 text-sm sm:text-base cursor-pointer text-center min-h-[48px]"
                  >
                    Get AI Reel System — ₹{price}
                  </button>
                  <a
                    href="#walkthrough"
                    className="gn-btn-secondary w-full sm:w-auto px-6 py-3.5 sm:py-4 text-sm sm:text-base inline-flex items-center justify-center gap-2 min-h-[46px]"
                  >
                    <Play className="h-4 w-4 text-pink-300 fill-pink-300" />
                    Watch How It Works (1:13)
                  </a>
                </div>

                {/* Social Proof Pill */}
                <div className="inline-flex items-center gap-3 pt-1">
                  <div className="flex -space-x-2 shrink-0">
                    <img src={MEDIA.avatars.anjali} alt="Creator" width={32} height={32} className="h-8 w-8 rounded-full object-cover border-2 border-[#070811]" />
                    <img src={MEDIA.avatars.abhinav} alt="Creator" width={32} height={32} className="h-8 w-8 rounded-full object-cover border-2 border-[#070811]" />
                    <img src={MEDIA.avatars.aditya} alt="Creator" width={32} height={32} className="h-8 w-8 rounded-full object-cover border-2 border-[#070811]" />
                  </div>
                  <div className="text-xs sm:text-sm text-slate-200">
                    <strong className="text-white">4.92/5</strong>{" "}
                    <span className="text-[#facc15]">★★★★★</span> · 1,800+ Creators
                  </div>
                </div>
              </div>

              {/* Right Column — "MAKE WITH ANY AI TOOL" Clear 4-Logo Visual Showcase + What You Get */}
              <div className="lg:col-span-6 space-y-3 sm:space-y-3.5 w-full">
                <div className="rounded-2xl border border-purple-400/35 overflow-hidden shadow-2xl bg-[#101223]">
                  <div className="px-3.5 sm:px-4 py-2.5 border-b border-white/10 bg-[#161930] flex items-center justify-between gap-2">
                    <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-white" style={{ fontFamily: "var(--gn-m)" }}>
                      Make With Any AI Tool
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-[10px] sm:text-[11px] font-bold shrink-0">
                      ₹0/MO FREE PLAN READY
                    </span>
                  </div>

                  {/* 2x2 Big Clear Logos for Claude, Gemini, Antigravity & Meta Muse */}
                  <div className="p-3.5 sm:p-5 space-y-3.5">
                    <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                      <div className="rounded-xl bg-[#090b16] border border-purple-400/25 p-3 sm:p-3.5 flex items-center gap-2.5 sm:gap-3">
                        <div className="h-11 w-11 sm:h-12 sm:w-12 rounded-xl bg-[#151830] border border-white/10 flex items-center justify-center shrink-0">
                          <img src="/images/ai-reel-system/claude-logo.webp" alt="Claude Logo" width={36} height={36} decoding="sync" className="h-7 w-7 sm:h-8 sm:w-8 object-contain" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs sm:text-sm font-bold text-white truncate">Claude</div>
                          <div className="text-[10px] sm:text-[11px] text-slate-400 truncate">Desktop &amp; Web</div>
                        </div>
                      </div>

                      <div className="rounded-xl bg-[#090b16] border border-emerald-400/30 p-3 sm:p-3.5 flex items-center gap-2.5 sm:gap-3">
                        <div className="h-11 w-11 sm:h-12 sm:w-12 rounded-xl bg-[#151830] border border-white/10 flex items-center justify-center shrink-0">
                          <img src="/images/ai-reel-system/gemini-logo.webp" alt="Google Gemini Logo" width={36} height={36} decoding="sync" className="h-8 w-8 sm:h-9 sm:w-9 object-contain" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs sm:text-sm font-bold text-white truncate">Google Gemini</div>
                          <div className="text-[10px] sm:text-[11px] font-semibold text-emerald-300 truncate">Free Plan (₹0)</div>
                        </div>
                      </div>

                      <div className="rounded-xl bg-[#090b16] border border-purple-400/25 p-3 sm:p-3.5 flex items-center gap-2.5 sm:gap-3">
                        <div className="h-11 w-11 sm:h-12 sm:w-12 rounded-xl bg-[#151830] border border-white/10 flex items-center justify-center shrink-0">
                          <AntigravityIcon className="h-8 w-8 sm:h-9 sm:w-9" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs sm:text-sm font-bold text-white truncate">Antigravity</div>
                          <div className="text-[10px] sm:text-[11px] text-purple-200 truncate">AI Studio IDE</div>
                        </div>
                      </div>

                      <div className="rounded-xl bg-[#090b16] border border-pink-400/30 p-3 sm:p-3.5 flex items-center gap-2.5 sm:gap-3">
                        <div className="h-11 w-11 sm:h-12 sm:w-12 rounded-xl bg-[#151830] border border-white/10 flex items-center justify-center shrink-0">
                          <img src="/images/ai-reel-system/muse-mascot.webp" alt="Meta Muse Logo" width={40} height={46} decoding="sync" className="h-9 w-9 sm:h-10 sm:w-10 object-contain gn-3d-float" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs sm:text-sm font-bold text-white truncate">Meta Muse</div>
                          <div className="text-[10px] sm:text-[11px] text-pink-200 truncate">Trending Free AI</div>
                        </div>
                      </div>
                    </div>

                    {/* Zero-Confusion Deliverables Summary */}
                    <div className="rounded-xl bg-[#090b16] border border-white/10 p-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-200">
                      <span className="font-semibold text-white">What you get (₹{price}):</span>
                      <div className="flex flex-wrap items-center gap-1.5 text-[10px] sm:text-[11px]">
                        <span className="px-2 py-0.5 rounded-md bg-[#161930] border border-purple-400/25 text-pink-200">AI Skill Pack</span>
                        <span className="px-2 py-0.5 rounded-md bg-[#161930] border border-purple-400/25 text-pink-200">Phone + PC Guides</span>
                        <span className="px-2 py-0.5 rounded-md bg-[#161930] border border-purple-400/25 text-pink-200">5 Languages</span>
                      </div>
                    </div>
                  </div>

                  {/* Ad Visual Continuity Strip — 4 Reel Style Previews */}
                  <a
                    href="#proof"
                    className="grid grid-cols-4 gap-1.5 p-2 bg-[#070914] border-t border-white/10 hover:bg-[#12152b] transition-colors"
                  >
                    {HERO_STYLE_THUMBS.map((thumb) => (
                      <div key={thumb.label} className="relative rounded-lg overflow-hidden aspect-[16/10] bg-black border border-white/10">
                        <img
                          src={thumb.img}
                          alt={thumb.label}
                          width={240}
                          height={150}
                          loading="eager"
                          decoding="async"
                          className="w-full h-full object-cover opacity-90"
                        />
                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/45 to-transparent px-1 py-1 text-[9px] sm:text-[10px] font-semibold text-white text-center truncate">
                          {thumb.label}
                        </div>
                      </div>
                    ))}
                  </a>
                </div>

                {/* Unified Coupon & Offer Strip (Mobile-Friendly Stack + Clear Copy Button) */}
                <div className="rounded-2xl bg-[#101223] border border-dashed border-purple-400/45 p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div className="flex items-center justify-between sm:justify-start gap-2.5 w-full sm:w-auto">
                    <span
                      className="px-3.5 py-2 rounded-xl bg-white text-[#070811] font-extrabold text-xs sm:text-sm tracking-wider select-all shrink-0"
                      style={{ fontFamily: "var(--gn-m)" }}
                    >
                      LIMITED10
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyCoupon}
                      className="min-h-[40px] px-4 py-2 rounded-xl gn-brand-grad text-white text-xs sm:text-sm font-bold flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 cursor-pointer touch-manipulation active:scale-95"
                    >
                      {copiedCode ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      <span>{copiedCode ? "Code Copied ✓" : "Copy 10% Off"}</span>
                    </button>
                  </div>
                  <div className="text-[11px] sm:text-xs text-pink-300 font-semibold text-center sm:text-right shrink-0" style={{ fontFamily: "var(--gn-m)" }}>
                    Extra {discountPercent}% Deal + 10% Coupon
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. EDITOR VS AI REEL SYSTEM COMPARISON + 3-STEP ENGINE + 5 LANGUAGES */}
        <section className="gn-cv-section w-full border-b border-white/10 py-10 sm:py-16">
          <div className="max-w-[1140px] mx-auto px-4 sm:px-[30px] space-y-8 sm:space-y-10">
            <div className="text-center space-y-2">
              <p className="text-xs uppercase tracking-[2.5px] gn-text-grad font-bold" style={{ fontFamily: "var(--gn-fh)" }}>
                Save ₹30,000/Month
              </p>
              <h2 className="text-2xl sm:text-[38px] font-semibold text-white" style={{ fontFamily: "var(--gn-fh)" }}>
                ₹30,000/mo Freelance Editor vs ₹{price} AI Reel System.
              </h2>
            </div>

            {/* 2 Visual Comparison Cards: Freelance Video Editor vs GrabNext AI Reel System */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
              {/* Freelance Editor Card */}
              <div className="rounded-2xl bg-[#101223] border border-white/10 p-5 sm:p-6 flex flex-col justify-between space-y-4 sm:space-y-5 opacity-90">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400" style={{ fontFamily: "var(--gn-m)" }}>
                    ✕ FREELANCE VIDEO EDITOR
                  </span>
                  <span className="text-lg sm:text-xl font-bold text-rose-400 line-through">₹30,000/mo</span>
                </div>
                <div className="grid grid-cols-3 gap-1.5 sm:gap-2 text-center text-[10px] sm:text-xs">
                  <div className="p-2 sm:p-3 rounded-xl bg-[#070811] border border-white/10">
                    <div className="text-xs sm:text-sm font-bold text-white mb-0.5">₹1,000/reel</div>
                    <div className="text-slate-400">Base Cost</div>
                  </div>
                  <div className="p-2 sm:p-3 rounded-xl bg-[#070811] border border-white/10">
                    <div className="text-xs sm:text-sm font-bold text-white mb-0.5">+₹400 / ₹600</div>
                    <div className="text-slate-400">Revisions &amp; Rush</div>
                  </div>
                  <div className="p-2 sm:p-3 rounded-xl bg-[#070811] border border-white/10">
                    <div className="text-xs sm:text-sm font-bold text-white mb-0.5">3–4 Days</div>
                    <div className="text-slate-400">Delivery Wait</div>
                  </div>
                </div>
              </div>

              {/* GrabNext AI Reel System Card */}
              <div className="rounded-2xl bg-gradient-to-br from-purple-600/20 via-pink-500/10 to-[#161930] border border-purple-400/50 p-4 sm:p-6 flex flex-col justify-between space-y-4 sm:space-y-5 shadow-xl relative overflow-hidden">
                <div className="flex items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-1.5">
                    <img src="/images/ai-reel-system/claude-logo.webp" alt="Claude" width={16} height={16} loading="lazy" decoding="async" className="h-4 w-4 object-contain" />
                    <img src="/images/ai-reel-system/gemini-logo.webp" alt="Gemini" width={16} height={16} loading="lazy" decoding="async" className="h-4 w-4 object-contain" />
                    <AntigravityIcon className="h-4 w-4 shrink-0" />
                    <img src="/images/ai-reel-system/muse-mascot.webp" alt="Meta Muse" width={20} height={20} loading="lazy" decoding="async" className="h-5 w-5 object-contain" />
                    <span className="text-xs font-bold uppercase tracking-wider text-pink-300" style={{ fontFamily: "var(--gn-m)" }}>
                      AI REEL SYSTEM
                    </span>
                  </div>
                  <span className="text-base sm:text-xl font-bold text-emerald-400">₹{price} One-Time</span>
                </div>
                <div className="grid grid-cols-3 gap-1.5 sm:gap-2 text-center text-[10px] sm:text-xs font-medium">
                  <div className="p-2 sm:p-3 rounded-xl bg-[#070811]/80 border border-purple-400/30">
                    <div className="text-xs sm:text-sm font-bold text-emerald-300 mb-0.5">4 Engines</div>
                    <div className="text-white">Any AI Tool</div>
                  </div>
                  <div className="p-2 sm:p-3 rounded-xl bg-[#070811]/80 border border-purple-400/30">
                    <div className="text-xs sm:text-sm font-bold text-emerald-300 mb-0.5">Minutes</div>
                    <div className="text-white">Instant 60fps</div>
                  </div>
                  <div className="p-2 sm:p-3 rounded-xl bg-[#070811]/80 border border-purple-400/30">
                    <div className="text-xs sm:text-sm font-bold text-emerald-300 mb-0.5">Unlimited</div>
                    <div className="text-white">1-Prompt Edits</div>
                  </div>
                </div>
              </div>
            </div>

            {/* 3-Step Engine Flow */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-4">
              {ENGINE_STEPS.map((st) => (
                <div key={st.step} className="rounded-2xl bg-[#101223] border border-purple-400/25 p-4 flex items-center gap-3.5">
                  <span className="h-10 w-10 rounded-xl gn-brand-grad text-white font-bold text-sm flex items-center justify-center shrink-0" style={{ fontFamily: "var(--gn-m)" }}>
                    {st.step}
                  </span>
                  <div>
                    <h3 className="text-sm sm:text-base font-semibold text-white">{st.title}</h3>
                    <p className="text-xs text-slate-300">{st.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Visual 3D Timeline + Interactive Prompt Bar + 5 Languages */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-center">
              <div className="lg:col-span-5 flex items-center justify-center gap-3 relative">
                <img
                  src="/images/ai-reel-system/3d-timeline-editor.webp"
                  alt="3D 1-Minute Full Video Editing Timeline"
                  width={560}
                  height={436}
                  loading="lazy"
                  decoding="async"
                  className="w-[74%] max-w-[330px] h-auto object-contain gn-3d-float"
                />
                <div className="flex flex-col items-center shrink-0">
                  <img
                    src="/images/ai-reel-system/muse-mascot.webp"
                    alt="Meta Muse AI Assistant Mascot"
                    width={320}
                    height={375}
                    loading="lazy"
                    decoding="async"
                    className="w-20 sm:w-28 h-auto object-contain gn-3d-float"
                  />
                  <span className="mt-1 px-2.5 py-0.5 rounded-full bg-[#161930] border border-purple-400/30 text-[10px] font-semibold text-pink-200">
                    All 4 AIs Ready
                  </span>
                </div>
              </div>
              <div className="lg:col-span-7 rounded-2xl bg-[#101223] border border-purple-400/25 p-4 sm:p-5 space-y-3.5 sm:space-y-4">
                <div className="space-y-1.5 min-w-0">
                  <div className="text-[11px] font-bold uppercase text-pink-300" style={{ fontFamily: "var(--gn-m)" }}>
                    Create &amp; Edit Your Entire 1-Minute+ Reel With 1 Prompt
                  </div>
                  <p className="text-xs sm:text-sm text-white break-words leading-relaxed bg-[#070811]/75 px-3 py-2.5 rounded-xl border border-white/10" style={{ fontFamily: "var(--gn-m)" }}>
                    {EDIT_DEMOS[activeEditIdx].prompt}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {EDIT_DEMOS.map((d, i) => (
                    <button
                      key={d.label}
                      type="button"
                      onClick={() => setActiveEditIdx(i)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                        activeEditIdx === i ? "gn-brand-grad text-white" : "bg-[#161930] text-slate-300 hover:text-white"
                      }`}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
                {/* 5 Supported Languages Showcase */}
                <div className="pt-2 border-t border-white/10 flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] text-slate-400 mr-1 font-medium">5 Voice + Caption Languages:</span>
                  {LANGUAGE_PILLS.map((lang) => (
                    <span
                      key={lang}
                      className="px-2.5 py-1 rounded-full bg-[#161930] border border-purple-400/25 text-[11px] font-semibold text-pink-200"
                    >
                      {lang}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="text-center">
              <button type="button" onClick={handleBuy} className="gn-btn-primary w-full sm:w-auto px-8 py-4 text-sm sm:text-base cursor-pointer">
                Start Saving ₹30,000/mo Now — ₹{price}
              </button>
            </div>
          </div>
        </section>

        {/* 3.5 FULL SYSTEM WALKTHROUGH VIDEO (SHIFTED FROM HERO FOR ZERO CONFUSION) */}
        <section id="walkthrough" className="gn-cv-section w-full border-b border-white/10 py-10 sm:py-14">
          <div className="max-w-[920px] mx-auto px-4 sm:px-[30px] space-y-5">
            <div className="text-center space-y-1.5">
              <p className="text-xs uppercase tracking-[2.5px] gn-text-grad font-bold" style={{ fontFamily: "var(--gn-fh)" }}>
                Official Walkthrough · 1:13
              </p>
              <h2 className="text-2xl sm:text-[34px] font-semibold text-white" style={{ fontFamily: "var(--gn-fh)" }}>
                See how 1 prompt builds your full reel
              </h2>
            </div>

            <div className="rounded-2xl border border-purple-400/30 overflow-hidden shadow-2xl bg-[#101223]">
              <div className="px-3.5 sm:px-4 py-2 sm:py-2.5 border-b border-white/10 bg-[#161930] flex items-center justify-between text-[11px] text-slate-300">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
                </div>
                <span className="truncate mx-2" style={{ fontFamily: "var(--gn-m)" }}>ai-reel-system · how-it-works.mp4</span>
                <span className="text-pink-300 font-semibold shrink-0">1:13</span>
              </div>

              <div className="relative aspect-video bg-black">
                {activeVideoKey === "hero" ? (
                  <video
                    src={MEDIA.heroVideo}
                    poster={MEDIA.heroPoster}
                    autoPlay
                    playsInline
                    controls
                    onEnded={() => setActiveVideoKey(null)}
                    onPause={() => setActiveVideoKey(null)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => toggleVideoKey("hero")}
                    aria-label="Watch Intro & How It Works (1:13)"
                    className="absolute inset-0 flex flex-col items-center justify-center cursor-pointer group overflow-hidden"
                  >
                    <img
                      src={MEDIA.heroPoster}
                      alt="AI Reel System Official Intro & How It Works Thumbnail"
                      width={960}
                      height={540}
                      loading="lazy"
                      decoding="async"
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors" />
                    <div className="relative z-10 flex flex-col items-center px-3">
                      <div className="h-14 w-14 sm:h-16 sm:w-16 rounded-full gn-brand-grad group-hover:scale-110 transition-transform flex items-center justify-center shadow-[0_0_34px_rgba(236,72,153,0.85)]">
                        <Play className="h-6 w-6 sm:h-7 sm:w-7 text-white fill-white ml-1" />
                      </div>
                      <span className="mt-2.5 sm:mt-3 px-3.5 sm:px-4 py-1 sm:py-1.5 rounded-full bg-black/85 border border-white/25 text-[11px] sm:text-xs font-semibold text-white shadow-lg">
                        ▶ Watch Full System Demo · 1:13
                      </span>
                    </div>
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* 4. REAL @GRABNEXTOFFICIAL AI REELS + 9:16 DEMO CLIPS (#proof) */}
        <section id="proof" className="gn-cv-section w-full border-b border-white/10 py-12 sm:py-16">
          <div className="max-w-[1260px] mx-auto px-4 sm:px-[30px]">
            <div className="text-center max-w-2xl mx-auto space-y-2 mb-10">
              <p className="text-xs uppercase tracking-[2.5px] gn-text-grad font-bold" style={{ fontFamily: "var(--gn-fh)" }}>
                Made With This System · @grabnextofficial
              </p>
              <h2 className="text-2xl sm:text-[38px] font-semibold text-white" style={{ fontFamily: "var(--gn-fh)" }}>
                Real 9:16 AI reels from our Instagram.
              </h2>
            </div>

            {/* Best-Performing @grabnextofficial Reels (Mobile Swipe + Desktop Grid, True 9:16) */}
            <div className="sm:hidden text-center text-[11px] text-pink-300 font-medium mb-3">
              ← Swipe sideways to watch 6 real reels →
            </div>
            <div className="flex overflow-x-auto snap-x snap-mandatory gap-3.5 pb-2 -mx-4 px-4 gn-no-scrollbar sm:mx-0 sm:px-0 sm:grid sm:grid-cols-2 lg:grid-cols-3 sm:gap-6 sm:overflow-visible">
              {MEDIA.grabnextReels.map((reel, idx) => (
                <div key={reel.igUrl} className="shrink-0 w-[72vw] max-w-[265px] sm:w-full sm:max-w-[290px] snap-center rounded-2xl bg-[#101223] border border-purple-400/25 overflow-hidden flex flex-col mx-auto">
                  <div className="px-3.5 py-2 bg-[#161930] border-b border-white/10 flex items-center justify-between text-[11px]">
                    <span className="text-pink-300 font-semibold">{reel.tag}</span>
                    <span className="text-emerald-300 font-semibold" style={{ fontFamily: "var(--gn-m)" }}>{reel.formatBadge}</span>
                  </div>
                  <LazyReelFrame
                    videoKey={`ig-${idx}`}
                    activeKey={activeVideoKey}
                    videoSrc={reel.video}
                    posterSrc={reel.poster}
                    alt={reel.title}
                    onToggle={toggleVideoKey}
                  />
                  <div className="p-3.5 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-white">{reel.title}</span>
                      <a
                        href={reel.igUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[11px] text-pink-300 hover:underline"
                      >
                        Instagram ↗
                      </a>
                    </div>
                    <code className="block text-[11px] text-slate-400 truncate" style={{ fontFamily: "var(--gn-m)" }}>
                      {reel.prompt}
                    </code>
                  </div>
                </div>
              ))}
            </div>

            {/* Viral Format Proof Reels (Mobile Swipe + Desktop Grid, True 9:16) */}
            <div className="text-center max-w-2xl mx-auto space-y-2 mt-12 sm:mt-14 mb-6 sm:mb-8">
              <p className="text-xs uppercase tracking-[2.5px] gn-text-grad font-bold" style={{ fontFamily: "var(--gn-fh)" }}>
                More 9:16 Formats
              </p>
              <h3 className="text-xl sm:text-3xl font-semibold text-white" style={{ fontFamily: "var(--gn-fh)" }}>
                3D Explainers &amp; Niche Demos
              </h3>
              <p className="sm:hidden text-[11px] text-pink-300 font-medium">
                ← Swipe sideways to explore formats →
              </p>
            </div>

            <div className="flex overflow-x-auto snap-x snap-mandatory gap-3.5 pb-2 -mx-4 px-4 gn-no-scrollbar sm:mx-0 sm:px-0 sm:grid sm:grid-cols-2 lg:grid-cols-3 sm:gap-6 sm:overflow-visible">
              {MEDIA.proofReels.map((reel, idx) => (
                <div key={reel.handle} className="shrink-0 w-[72vw] max-w-[265px] sm:w-full sm:max-w-[290px] snap-center rounded-2xl bg-[#101223] border border-purple-400/20 overflow-hidden flex flex-col mx-auto">
                  <div className="px-3.5 py-2 bg-[#161930] border-b border-white/10 flex items-center justify-between text-[11px] text-slate-300" style={{ fontFamily: "var(--gn-m)" }}>
                    <span>{reel.cutLabel}</span>
                    <span className="text-pink-300">{reel.views}</span>
                  </div>
                  <LazyReelFrame
                    videoKey={`proof-${idx}`}
                    activeKey={activeVideoKey}
                    videoSrc={reel.video}
                    posterSrc={reel.poster}
                    alt={reel.handle}
                    onToggle={toggleVideoKey}
                  />
                  <div className="p-3.5 flex items-center justify-between text-xs">
                    <span className="font-semibold text-white">{reel.handle}</span>
                    <span className="px-2 py-0.5 rounded-full bg-purple-500/20 text-pink-300 font-semibold">{reel.mult}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* 3 Niche Clips (Mobile Swipe + Desktop Grid, True 9:16) */}
            <div className="flex overflow-x-auto snap-x snap-mandatory gap-3.5 pb-2 -mx-4 px-4 gn-no-scrollbar sm:mx-0 sm:px-0 sm:grid sm:grid-cols-2 lg:grid-cols-3 sm:gap-6 sm:overflow-visible mt-6 sm:mt-8">
              {MEDIA.nicheReels.map((item, idx) => (
                <div key={item.prompt} className="shrink-0 w-[72vw] max-w-[265px] sm:w-full sm:max-w-[290px] snap-center rounded-2xl bg-[#101223] border border-purple-400/20 overflow-hidden flex flex-col mx-auto">
                  <div className="px-3.5 py-2 bg-[#161930] border-b border-white/10 flex items-center justify-between text-[11px]">
                    <span className="text-pink-300 font-semibold">{item.tag}</span>
                    <span className="text-slate-400 truncate max-w-[150px]" style={{ fontFamily: "var(--gn-m)" }}>{item.prompt}</span>
                  </div>
                  <LazyReelFrame
                    videoKey={`niche-${idx}`}
                    activeKey={activeVideoKey}
                    videoSrc={item.video}
                    posterSrc={item.poster}
                    alt={item.caption}
                    onToggle={toggleVideoKey}
                  />
                </div>
              ))}
            </div>

            <div className="mt-9 text-center">
              <button type="button" onClick={handleBuy} className="gn-btn-primary w-full sm:w-auto px-8 py-4 text-base cursor-pointer">
                Build &amp; Edit Reels Like These — ₹{price}
              </button>
            </div>
          </div>
        </section>

        {/* 4.5 WHO IS THIS BUILT FOR? (WITH REALISTIC STOCK PHOTOS) */}
        <section className="gn-cv-section w-full border-b border-white/10 py-10 sm:py-16">
          <div className="max-w-[1260px] mx-auto px-4 sm:px-[30px] space-y-7 sm:space-y-9">
            <div className="text-center max-w-2xl mx-auto space-y-2">
              <p className="text-xs uppercase tracking-[2.5px] gn-text-grad font-bold" style={{ fontFamily: "var(--gn-fh)" }}>
                Zero Confusion · Who Is This For?
              </p>
              <h2 className="text-2xl sm:text-[38px] font-semibold text-white" style={{ fontFamily: "var(--gn-fh)" }}>
                Built for creators, coaches &amp; businesses.
              </h2>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
              {WHO_FOR_CARDS.map((card) => (
                <div
                  key={card.title}
                  className="group rounded-2xl bg-[#101223] border border-purple-400/25 overflow-hidden flex flex-col shadow-lg hover:border-pink-400/50 transition-colors"
                >
                  <div className="relative h-28 sm:h-48 w-full overflow-hidden bg-[#0b0d19]">
                    <img
                      src={card.img}
                      alt={card.title}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#101223] via-transparent to-transparent opacity-90" />
                    <span className="absolute bottom-2 left-2 sm:bottom-2.5 sm:left-3 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full bg-black/75 border border-purple-400/35 text-[9px] sm:text-[11px] font-semibold text-pink-200 backdrop-blur-sm max-w-[90%] truncate">
                      {card.badge}
                    </span>
                  </div>
                  <div className="p-3 sm:p-5 space-y-1 sm:space-y-1.5 flex-1 flex flex-col justify-between">
                    <h3 className="text-xs sm:text-base font-semibold text-white leading-snug" style={{ fontFamily: "var(--gn-fh)" }}>
                      {card.title}
                    </h3>
                    <p className="text-[11px] sm:text-sm text-slate-300 leading-relaxed">{card.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="text-center">
              <button type="button" onClick={handleBuy} className="gn-btn-primary w-full sm:w-auto px-8 py-4 text-sm sm:text-base cursor-pointer">
                Unlock AI Reel System — ₹{price}
              </button>
            </div>
          </div>
        </section>

        {/* 5. VISUAL DEVICE SETUP (PHONE VS LAPTOP) + WHAT'S INSIDE ICON GRID */}
        <section id="inside" className="gn-cv-section w-full border-b border-white/10 py-12 sm:py-16">
          <div className="max-w-[1260px] mx-auto px-4 sm:px-[30px] space-y-12">
            {/* Visual Device Selector */}
            <div className="rounded-3xl bg-[#101223] border border-purple-400/25 p-5 sm:p-8 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[2px] gn-text-grad font-bold" style={{ fontFamily: "var(--gn-fh)" }}>
                    Zero Confusion Setup
                  </p>
                  <h2 className="text-2xl sm:text-3xl font-semibold text-white mt-1" style={{ fontFamily: "var(--gn-fh)" }}>
                    How it runs on your device
                  </h2>
                </div>
                <div className="inline-flex p-1 rounded-full bg-[#161930] border border-white/15 self-start">
                  <button
                    type="button"
                    onClick={() => setDeviceTab("android")}
                    className={`px-4 py-2 rounded-full text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                      deviceTab === "android" ? "gn-brand-grad text-white" : "text-slate-300"
                    }`}
                  >
                    <Smartphone className="h-3.5 w-3.5" /> Android Phone
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeviceTab("laptop")}
                    className={`px-4 py-2 rounded-full text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                      deviceTab === "laptop" ? "gn-brand-grad text-white" : "text-slate-300"
                    }`}
                  >
                    <Laptop className="h-3.5 w-3.5" /> Windows / Mac
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                <div className="lg:col-span-5 flex justify-center">
                  <img
                    src="/images/ai-reel-system/3d-phone-laptop.webp"
                    alt="Runs on Android Phone and Windows/Mac Laptop"
                    width={560}
                    height={436}
                    loading="lazy"
                    decoding="async"
                    className="w-full max-w-[380px] h-auto object-contain gn-3d-float"
                  />
                </div>
                <div className="lg:col-span-7 grid grid-cols-1 gap-3.5">
                  {(deviceTab === "android"
                    ? [
                        { step: "01", title: "Download on Phone", desc: "Instant link on WhatsApp & Email" },
                        { step: "02", title: "Open Gemini Free, Claude or Muse", desc: "No paid AI subscription mandatory" },
                        { step: "03", title: "Generate & Edit 1-Min Reel", desc: "Type 1 prompt in 5 languages & post" },
                      ]
                    : [
                        { step: "01", title: "Unzip on Windows / Mac", desc: "Ready-to-use AI reel system pack" },
                        { step: "02", title: "Open Claude, Antigravity or Gemini", desc: "10-min setup video included" },
                        { step: "03", title: "Render 60FPS & Full Edit", desc: "Unlimited prompt-based scene edits" },
                      ]
                  ).map((item) => (
                    <div key={item.step} className="rounded-2xl bg-[#161930] border border-white/10 p-4 flex items-center gap-4">
                      <span className="h-10 w-10 rounded-xl gn-brand-grad text-white font-bold text-sm flex items-center justify-center shrink-0" style={{ fontFamily: "var(--gn-m)" }}>
                        {item.step}
                      </span>
                      <div>
                        <h3 className="text-base font-semibold text-white">{item.title}</h3>
                        <p className="text-xs text-slate-300">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Visual 8-Card Icon Grid (Instead of dense folder text) */}
            <div className="space-y-6">
              <div className="text-center space-y-3">
                <img
                  src="/images/ai-reel-system/3d-studio-pack.webp"
                  alt="GrabNext AI Reel Studio 3D Pack"
                  width={420}
                  height={327}
                  loading="lazy"
                  decoding="async"
                  className="w-36 sm:w-44 h-auto mx-auto object-contain gn-3d-float"
                />
                <p className="text-xs uppercase tracking-[2.5px] gn-text-grad font-bold" style={{ fontFamily: "var(--gn-fh)" }}>
                  What You Buy for ₹{price}
                </p>
                <h2 className="text-2xl sm:text-[38px] font-semibold text-white" style={{ fontFamily: "var(--gn-fh)" }}>
                  Everything included inside the pack
                </h2>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                {INSIDE_CARDS.map((card) => {
                  const Icon = card.icon
                  return (
                    <div key={card.title} className="rounded-2xl bg-[#101223] border border-purple-400/20 p-3.5 sm:p-5 space-y-2">
                      <div className="h-9 w-9 sm:h-10 sm:w-10 rounded-xl bg-[#161930] border border-purple-400/25 flex items-center justify-center text-pink-300">
                        <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
                      </div>
                      <h3 className="text-xs sm:text-base font-semibold text-white leading-snug">{card.title}</h3>
                      <p className="text-[11px] sm:text-xs text-slate-300 leading-relaxed">{card.sub}</p>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </section>

        {/* 6. PRICING + TUTORIAL + REVIEWS */}
        <section id="price" className="gn-cv-section w-full border-b border-white/10 py-12 sm:py-16">
          <div className="max-w-[1140px] mx-auto px-4 sm:px-[30px] space-y-14">
            {/* Compact Offer Box */}
            <div className="rounded-3xl bg-[#101223] border-2 border-purple-400/45 p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center shadow-2xl">
              <div className="lg:col-span-7 space-y-4">
                <span className="inline-block px-3 py-1 rounded-full gn-brand-grad text-white text-[11px] font-bold uppercase">
                  {discountPercent}% OFF · ONE-TIME PAYMENT
                </span>
                <h2 className="text-2xl sm:text-4xl font-semibold text-white" style={{ fontFamily: "var(--gn-fh)" }}>
                  GrabNext AI Reel System
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs sm:text-sm text-slate-200">
                  {[
                    "Claude, Gemini Free & Antigravity",
                    "Android Phone + Windows/Mac",
                    "1-Min+ 60fps Reels (5 Languages)",
                    "Unlimited Prompt Revisions",
                    "10-Min Setup Videos Included",
                    "Commercial Client Licence",
                  ].map((feat) => (
                    <div key={feat} className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-emerald-400 shrink-0" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-5 rounded-2xl bg-[#161930] border border-white/10 p-6 text-center space-y-4 relative">
                <img
                  src="/images/ai-reel-system/satisfaction-badge.webp"
                  alt="100% Satisfaction Guarantee"
                  width={200}
                  height={199}
                  loading="lazy"
                  decoding="async"
                  className="h-16 w-16 object-contain mx-auto -mt-2"
                />
                <div className="flex items-baseline justify-center gap-2.5">
                  <span className="text-base text-slate-400 line-through">₹{originalPrice.toLocaleString("en-IN")}</span>
                  <span className="text-4xl sm:text-5xl font-bold text-white" style={{ fontFamily: "var(--gn-fh)" }}>₹{price}</span>
                </div>
                <button type="button" onClick={handleBuy} className="gn-btn-primary w-full py-4 text-base cursor-pointer">
                  Buy &amp; Download Now — ₹{price}
                </button>
                <img src={MEDIA.paymentLogos} alt="UPI, GPay, PhonePe, Paytm" loading="lazy" decoding="async" className="h-6 w-auto mx-auto opacity-95" />
              </div>
            </div>

            {/* Tutorial Video */}
            <div className="max-w-3xl mx-auto space-y-4">
              <div className="text-center">
                <p className="text-xs uppercase tracking-[2px] gn-text-grad font-bold" style={{ fontFamily: "var(--gn-fh)" }}>
                  Setup Preview · 0:33
                </p>
                <h3 className="text-xl sm:text-2xl font-semibold text-white mt-1" style={{ fontFamily: "var(--gn-fh)" }}>
                  See how simple the setup is
                </h3>
              </div>
              <div className="rounded-2xl border border-purple-400/25 overflow-hidden bg-black aspect-video relative shadow-2xl">
                {activeVideoKey === "tut" ? (
                  <video
                    src={MEDIA.tutorialVideo}
                    poster={MEDIA.tutorialPoster}
                    autoPlay
                    playsInline
                    controls
                    onEnded={() => setActiveVideoKey(null)}
                    onPause={() => setActiveVideoKey(null)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => toggleVideoKey("tut")}
                    aria-label="Play 33-second setup guide"
                    className="absolute inset-0 w-full h-full flex flex-col items-center justify-center cursor-pointer group overflow-hidden"
                  >
                    <img
                      src={MEDIA.tutorialPoster}
                      alt="33-second setup guide preview"
                      width={960}
                      height={540}
                      loading="lazy"
                      decoding="async"
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/35 group-hover:bg-black/20 transition-colors" />
                    <div className="relative z-10 flex flex-col items-center">
                      <div className="h-14 w-14 rounded-full gn-brand-grad group-hover:scale-110 transition-transform flex items-center justify-center shadow-[0_0_28px_rgba(236,72,153,0.65)]">
                        <Play className="h-6 w-6 text-white fill-white ml-0.5" />
                      </div>
                      <span className="mt-3 px-3.5 py-1 rounded-full bg-black/80 border border-white/20 text-xs text-white">
                        Play 33-second setup guide
                      </span>
                    </div>
                  </button>
                )}
              </div>
            </div>

            {/* Written Creator Testimonials (Objection-Busting Proof) */}
            <div className="space-y-4">
              <div className="text-center">
                <p className="text-xs uppercase tracking-[2px] gn-text-grad font-bold" style={{ fontFamily: "var(--gn-fh)" }}>
                  Verified Creator Feedback · 4.92/5 ★
                </p>
                <h3 className="text-xl sm:text-2xl font-semibold text-white mt-1" style={{ fontFamily: "var(--gn-fh)" }}>
                  What creators &amp; editors say after setup
                </h3>
              </div>
              <div className="flex overflow-x-auto snap-x snap-mandatory gap-3 pb-2 -mx-4 px-4 gn-no-scrollbar md:mx-0 md:px-0 md:grid md:grid-cols-3 md:gap-4 md:overflow-visible">
                {WRITTEN_REVIEWS.map((rev) => (
                  <div key={rev.name} className="shrink-0 w-[82vw] max-w-[320px] md:w-full md:max-w-none snap-center rounded-2xl bg-[#101223] border border-purple-400/25 p-4 sm:p-5 flex flex-col justify-between space-y-4">
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[#facc15] text-xs tracking-wide">★★★★★</span>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-[10px] font-bold text-emerald-300">
                          {rev.badge}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">"{rev.quote}"</p>
                    </div>
                    <div className="flex items-center gap-2.5 pt-2 border-t border-white/10">
                      <img src={rev.avatar} alt={rev.name} width={36} height={36} loading="lazy" decoding="async" className="h-9 w-9 rounded-full object-cover border border-purple-400/30" />
                      <div>
                        <div className="text-xs font-semibold text-white">{rev.name}</div>
                        <div className="text-[11px] text-slate-400">{rev.role}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Compact WhatsApp Proof Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
              {MEDIA.whatsappScreenshots.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => setLightboxSrc(src)}
                  className="group relative rounded-2xl overflow-hidden border border-purple-400/20 bg-[#101223] cursor-pointer hover:border-pink-400/60 transition-colors"
                >
                  <img src={src} alt={`Review ${i + 1}`} loading="lazy" className="w-full h-auto object-cover group-hover:scale-[1.02] transition-transform" />
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* 7. SHORT FAQs */}
        <section id="faq" className="gn-cv-section w-full border-b border-white/10 py-12 sm:py-16">
          <div className="max-w-3xl mx-auto px-4 sm:px-[30px]">
            <h2 className="text-2xl sm:text-[36px] font-semibold text-white text-center mb-8" style={{ fontFamily: "var(--gn-fh)" }}>
              Quick Questions
            </h2>
            <div className="space-y-3">
              {faqs.map((faq) => (
                <details key={faq.q} className="group rounded-2xl bg-[#101223] border border-purple-400/20 px-4 sm:px-5 py-4 open:border-pink-400/50">
                  <summary className="flex items-center justify-between gap-4 cursor-pointer list-none font-semibold text-sm sm:text-base text-slate-100">
                    <span>{faq.q}</span>
                    <ChevronDown className="h-4 w-4 text-pink-400 shrink-0 transition-transform group-open:rotate-180" />
                  </summary>
                  <p className="mt-2.5 text-sm text-[#cbd5e1]">{faq.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* 8. FINAL CTA */}
        <section className="gn-cv-section w-full py-12 sm:py-16">
          <div className="max-w-4xl mx-auto px-4 sm:px-[30px]">
            <div
              className="rounded-3xl p-7 sm:p-12 text-center space-y-4"
              style={{
                background: "linear-gradient(137deg, rgba(147,51,234,0.22) 0%, rgba(236,72,153,0.12) 45%, #070811 85%)",
                border: "1px solid rgba(192,132,252,0.5)",
              }}
            >
              <h2 className="text-2xl sm:text-[38px] font-semibold text-white" style={{ fontFamily: "var(--gn-fh)" }}>
                Ready to make 1-minute+ reels from phone or laptop?
              </h2>
              <button type="button" onClick={handleBuy} className="gn-btn-primary w-full sm:w-auto px-9 py-4 text-base cursor-pointer">
                Get Instant Access — ₹{price}
              </button>
              <p className="text-xs text-pink-300 font-semibold" style={{ fontFamily: "var(--gn-m)" }}>
                Limited Time Offer · ₹{price} One-Time ({discountPercent}% OFF · Lifetime Access)
              </p>
            </div>
          </div>
        </section>

        {/* FOOTER */}
        <footer className="w-full border-t border-white/10 py-8 text-center text-xs text-[#94a3b8] space-y-3">
          <div className="flex flex-wrap items-center justify-center gap-4 px-4">
            <span className="font-semibold text-white">GrabNext © 2026</span>
            <Link href="/privacy" className="hover:text-white">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-white">Terms</Link>
            <Link href="/refund" className="hover:text-white">Refund Policy</Link>
            <Link href="/contact" className="hover:text-white">Contact</Link>
          </div>
        </footer>

        {/* STICKY BOTTOM BAR (TALL MOBILE-FRIENDLY TAP TARGET) */}
        <div className="fixed bottom-0 inset-x-0 z-[100] bg-[#070811]/98 backdrop-blur-md border-t border-purple-400/35 px-3.5 sm:px-5 pt-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-10px_30px_rgba(0,0,0,0.9)]">
          <div className="max-w-[1260px] mx-auto flex flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 shrink-0">
              <div className="flex flex-col sm:flex-row sm:items-center sm:gap-2 leading-tight">
                <span className="text-[#94a3b8] line-through font-semibold text-xs">₹{originalPrice}</span>
                <span className="px-2.5 py-1 rounded-md gn-brand-grad text-white font-extrabold text-sm sm:text-base">₹{price}</span>
              </div>
              <span className="hidden md:inline-flex items-center gap-1 text-xs text-emerald-400">
                <Zap className="h-3.5 w-3.5" /> Claude · Gemini · Antigravity
              </span>
              <span className="hidden md:inline-flex items-center gap-1 text-xs text-emerald-400">
                <InfinityIcon className="h-3.5 w-3.5" /> Lifetime Access
              </span>
            </div>
            <button
              type="button"
              onClick={handleBuy}
              className="gn-btn-primary flex-1 sm:flex-initial sm:min-w-[270px] min-h-[48px] sm:min-h-[52px] px-5 sm:px-6 py-3 sm:py-3.5 text-sm sm:text-base font-extrabold uppercase cursor-pointer touch-manipulation active:scale-[0.98]"
            >
              <span className="relative z-10 flex items-center justify-center gap-2">
                <ShieldCheck className="h-4 w-4 sm:h-5 sm:w-5 shrink-0" />
                <span>GET INSTANT ACCESS</span>
              </span>
            </button>
          </div>
        </div>

        {/* LIGHTBOX MODAL */}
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
