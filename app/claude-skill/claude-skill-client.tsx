"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Space_Grotesk, Inter, JetBrains_Mono, Archivo, Poppins } from "next/font/google"
import {
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Download,
  Film,
  Folder,
  Heart,
  Infinity as InfinityIcon,
  Lock,
  MessageCircle,
  Play,
  Send,
  ShieldCheck,
  Star,
  Volume2,
  VolumeX,
  X,
} from "lucide-react"
import { useCart } from "@/contexts/cart-context"
import { Product } from "@/lib/types"
import { getActivePixelId, trackViewContent, trackAddToCart } from "@/lib/pixel"
import { toast } from "@/hooks/use-toast"
import "./claude-skill.css"

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--bz-fh",
  display: "swap",
})

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--bz-f",
  display: "swap",
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--bz-m",
  display: "swap",
})

const archivo = Archivo({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--bz-arch",
  display: "swap",
})

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--bz-pop",
  display: "swap",
})

const WHATSAPP_URL = `https://wa.me/917500167987?text=${encodeURIComponent(
  "Hi GrabNext, I need help with the AI Reel System (Claude Code)."
)}`

const PROOF_REELS = [
  {
    views: "1.3M",
    followers: "1,205",
    mult: "1,000×+ their follower count",
    video: "/videos/claude-skill/proof-1.mp4",
    poster: "/images/claude-skill/poster-proof-1.webp",
    handle: "@showrov.studio",
    note: "Fully animated by Claude",
  },
  {
    views: "728K",
    followers: "16.1K",
    mult: "45× their follower count",
    video: "/videos/claude-skill/proof-2.mp4",
    poster: "/images/claude-skill/poster-proof-2.webp",
    handle: "@damianodesu",
    note: "Animation and sound, all by Claude",
  },
  {
    views: "130K",
    followers: "185",
    mult: "700× their follower count",
    video: "/videos/claude-skill/proof-3.mp4",
    poster: "/images/claude-skill/poster-proof-3.webp",
    handle: "@aries.motion",
    note: "Raw footage animated by Claude",
  },
]

const MARQUEE_ROW_1 = [
  "/reel 3 gym mistakes beginners make",
  "/reel 2BHK vs 3BHK: which to buy?",
  "/reel UPSC strategy in 60 seconds",
  "/reel 5 AI tools for teachers",
  "/reel why Dubai property is hot",
  "/reel skincare myths, Hinglish",
]

const MARQUEE_ROW_2 = [
  "/reel morning routine for focus",
  "/reel credit card ka sahi use",
  "/reel our new menu launch",
  "/reel 3 Excel tricks for freshers",
  "/reel home loan EMI explained",
  "/reel D2C brand story in 30 sec",
]

const TREE_ITEMS = [
  {
    name: "01_engines/",
    desc: "Motion graphics engine: spring physics, zoom kicks, whip pans and 3D depth.",
    pill: "Motion",
    bonus: false,
  },
  {
    name: "02_writing/",
    desc: "Hook formulas, curiosity loops and the pacing rules that keep people watching.",
    pill: "Hooks",
    bonus: false,
  },
  {
    name: "03_voice/",
    desc: "Natural AI voiceover in any language, or use your own voice.",
    pill: "Voice",
    bonus: false,
  },
  {
    name: "04_sound/",
    desc: "Music and sound effects on every beat, mixed under the voice.",
    pill: "Audio",
    bonus: false,
  },
  {
    name: "05_captions/",
    desc: "Word-timed kinetic captions, kept inside Instagram’s safe zones.",
    pill: "Text",
    bonus: false,
  },
  {
    name: "06_scenes/",
    desc: "Ready scenes: hooks, lists, charts, comparisons and calls-to-action.",
    pill: "Library",
    bonus: false,
  },
  {
    name: "07_quality/",
    desc: "Claude watches its own render and fixes flat moments before you see it.",
    pill: "QA",
    bonus: false,
  },
  {
    name: "08_setup/",
    desc: "Guided setup: Claude checks your laptop and walks you through every step.",
    pill: "Win + Mac",
    bonus: false,
  },
  {
    name: "09_licence/",
    desc: "Commercial licence: make reels for your own brand or for clients.",
    pill: "Commercial",
    bonus: false,
  },
  {
    name: "bonus/",
    desc: "Step-by-step setup video guide and 5,000+ ChatGPT prompts.",
    pill: "FREE",
    bonus: true,
  },
]

const WA_REVIEWS = [
  { src: "/images/claude-skill/wa-review-1.webp", alt: "Customer review 1" },
  { src: "/images/claude-skill/wa-review-2.webp", alt: "Customer review 2" },
  { src: "/images/claude-skill/wa-review-3.webp", alt: "Customer review 3" },
  { src: "/images/claude-skill/wa-review-4.webp", alt: "Customer review 4" },
]

const TEXT_REVIEWS = [
  {
    name: "Anjali Verma",
    role: "Founder, CEO",
    avatar: "/images/claude-skill/avatar-anjali.webp",
  },
  {
    name: "Abhinav Kumar",
    role: "Content Creator",
    avatar: "/images/claude-skill/avatar-guddu.webp",
  },
  {
    name: "Aditya Verma",
    role: "Content Creator",
    avatar: "/images/claude-skill/avatar-aditya.webp",
  },
]

function GrabNextPill() {
  return (
    <span className="bz-brand-pill">
      <img src="/logo.webp" alt="GrabNext" width={116} height={30} />
    </span>
  )
}

function FiveStars() {
  return (
    <span className="bz-stars" aria-label="5 out of 5 stars">
      {[0, 1, 2, 3, 4].map((i) => (
        <Star key={i} size={14} fill="currentColor" stroke="none" aria-hidden="true" />
      ))}
    </span>
  )
}

export function ClaudeSkillClient({ initialProduct }: { initialProduct: Product }) {
  const router = useRouter()
  const { replaceCart } = useCart()

  const [liveProduct, setLiveProduct] = useState<Product>(initialProduct)
  const [isCheckingOut, setIsCheckingOut] = useState(false)
  const [heroPlaying, setHeroPlaying] = useState(false)
  const [tutPlaying, setTutPlaying] = useState(false)
  const [unmutedIdx, setUnmutedIdx] = useState<number | null>(null)
  const [copied, setCopied] = useState(false)
  const [reviewIdx, setReviewIdx] = useState<number | null>(null)

  const [couponSecs, setCouponSecs] = useState(4 * 60 + 52)
  const [launchSecs, setLaunchSecs] = useState(13 * 3600 + 21 * 60 + 44)

  const heroVidRef = useRef<HTMLVideoElement | null>(null)
  const tutVidRef = useRef<HTMLVideoElement | null>(null)
  const proofVidRefs = useRef<(HTMLVideoElement | null)[]>([])

  // Hide global GrabNext floating bars cleanly
  useEffect(() => {
    document.body.dataset.capcutLanding = "1"
    return () => {
      delete document.body.dataset.capcutLanding
    }
  }, [])

  // Live sync product price / metadata from API
  useEffect(() => {
    let active = true
    fetch(`/api/products/${encodeURIComponent(initialProduct.slug || initialProduct.id)}`, {
      cache: "no-store",
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data || !data.id) return
        setLiveProduct((prev) => ({
          ...prev,
          ...data,
          price: data.price !== undefined && data.price !== null ? Number(data.price) : prev.price,
          originalPrice:
            data.originalPrice !== undefined && data.originalPrice !== null
              ? Number(data.originalPrice)
              : prev.originalPrice,
          metaPixelId: data.metaPixelId ?? prev.metaPixelId,
        }))
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [initialProduct.id, initialProduct.slug])

  // Meta Pixel ViewContent
  const [resolvedPixel, setResolvedPixel] = useState<string | null>(null)
  const trackedRef = useRef<string | null>(null)
  useEffect(() => {
    const pixel = getActivePixelId(liveProduct.metaPixelId) || null
    if (pixel) setResolvedPixel(pixel)
    if (trackedRef.current !== liveProduct.id) {
      trackedRef.current = liveProduct.id
      try {
        trackViewContent(
          {
            content_name: liveProduct.title,
            content_ids: [liveProduct.id],
            contents: [{ id: liveProduct.id, quantity: 1, item_price: Number(liveProduct.price) || 449 }],
            value: Number(liveProduct.price) || 449,
            currency: "INR",
          },
          undefined,
          pixel
        )
      } catch {}
    }
  }, [liveProduct.id, liveProduct.title, liveProduct.price, liveProduct.metaPixelId])

  // Countdown timers
  useEffect(() => {
    const id = setInterval(() => {
      setCouponSecs((s) => (s > 0 ? s - 1 : 4 * 60 + 59))
      setLaunchSecs((s) => (s > 0 ? s - 1 : 13 * 3600 + 59 * 60 + 59))
    }, 1000)
    return () => clearInterval(id)
  }, [])

  // Lightbox keyboard navigation
  const stepReview = useCallback((delta: number) => {
    setReviewIdx((idx) => (idx === null ? null : (idx + delta + WA_REVIEWS.length) % WA_REVIEWS.length))
  }, [])

  useEffect(() => {
    if (reviewIdx === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setReviewIdx(null)
      if (e.key === "ArrowRight") stepReview(1)
      if (e.key === "ArrowLeft") stepReview(-1)
    }
    const prev = document.body.style.overflow
    document.body.style.overflow = "hidden"
    window.addEventListener("keydown", onKey)
    return () => {
      window.removeEventListener("keydown", onKey)
      document.body.style.overflow = prev
    }
  }, [reviewIdx, stepReview])

  const price = Number(liveProduct.price) || 449
  const originalPrice =
    liveProduct.originalPrice && Number(liveProduct.originalPrice) > price
      ? Number(liveProduct.originalPrice)
      : 2499
  const discountPct = Math.round(((originalPrice - price) / originalPrice) * 100)
  const priceStr = `₹${price.toLocaleString("en-IN")}`
  const origStr = `₹${originalPrice.toLocaleString("en-IN")}`

  const cMins = String(Math.floor(couponSecs / 60)).padStart(2, "0")
  const cSecs = String(couponSecs % 60).padStart(2, "0")
  const lHrs = String(Math.floor(launchSecs / 3600)).padStart(2, "0")
  const lMins = String(Math.floor((launchSecs % 3600) / 60)).padStart(2, "0")
  const lSecs = String(launchSecs % 60).padStart(2, "0")

  const handleBuy = () => {
    if (isCheckingOut) return
    setIsCheckingOut(true)
    replaceCart(liveProduct, 1, false)
    try {
      trackAddToCart(
        {
          content_name: liveProduct.title,
          content_ids: [liveProduct.id],
          contents: [{ id: liveProduct.id, quantity: 1, item_price: price }],
          value: price,
          currency: "INR",
        },
        undefined,
        resolvedPixel
      )
    } catch {}
    router.push("/checkout")
  }

  const handleCopyCoupon = async () => {
    try {
      await navigator.clipboard.writeText("LIMITED10")
    } catch {}
    setCopied(true)
    toast({
      title: "Coupon LIMITED10 Copied!",
      description: "Apply it at checkout for an extra 10% off.",
    })
    setTimeout(() => setCopied(false), 2400)
  }

  const handlePlayHero = () => {
    setHeroPlaying(true)
    const v = heroVidRef.current
    if (v) {
      if (!v.src) v.src = "/videos/claude-skill/hero-demo.mp4"
      v.play().catch(() => {})
    }
  }

  const handlePlayTut = () => {
    setTutPlaying(true)
    const v = tutVidRef.current
    if (v) {
      if (!v.src) v.src = "/videos/claude-skill/tutorial.mp4"
      v.play().catch(() => {})
    }
  }

  const toggleProofSound = (idx: number) => {
    const next = unmutedIdx === idx ? null : idx
    setUnmutedIdx(next)
    proofVidRefs.current.forEach((v, i) => {
      if (!v) return
      v.muted = next !== i
      if (next === i) v.play().catch(() => {})
    })
  }

  const reviewQuotes = [
    `Honestly, ${priceStr} mein itna complete system expect nahi kiya tha. Script, AI voiceover, animations, captions aur music sab ek hi workflow mein! Reels create karna pehle ke comparison mein kaafi easier ho gaya.`,
    "I always had ideas for Instagram reels, but turning those ideas into properly animated videos was the difficult part. This system makes the entire process much more easier and now I do not have to do anything at all.",
    "Har reel ke liye editor ko brief karna aur phir wait karna kaafi time-consuming tha. Ab khud different topics par reels create kar sakta hu. Especially captions aur animations are top notch.",
  ]

  const faqs = [
    {
      q: "What exactly will I receive after I pay?",
      a: "You will receive a download link on your email and WhatsApp containing the full AI Reel System, plus the Step-by-Step Video Guide and 5000+ prompt bundle as a free bonus. Everything arrives immediately after checkout.",
    },
    {
      q: 'Will I also receive "Step by Step Setup Videos"?',
      a: "YES, you will receive a complete step by step video on how to set up this system and how to generate the reels.",
    },
    {
      q: "Do I need coding or video editing skills to use these?",
      a: "No. You don't need any editing or coding skills. Just download the folder, add it to Claude Code and type what you want in plain words. Claude checks your setup and walks you through every step. You will also receive a Step by Step Video Guide with your purchase so you don't get stuck on anything.",
    },
    {
      q: "Can I generate these reels from my mobile phone?",
      a: "No. These motion graphic reels are made and rendered on a laptop or PC (Windows or Mac). Once a reel is ready, send it to your phone and post it like any other video.",
    },
    {
      q: "How many languages does it support?",
      a: "It supports all languages.",
    },
    {
      q: "Do I need to show my face or record my voice?",
      a: "No. You don't need to show your face to make animated reels. The reels are fully animated with an AI voiceover, and Claude does everything. So they work for faceless pages.",
    },
    {
      q: "Can I use these for my client work?",
      a: "Yes, you can use it for commercial and client purposes.",
    },
    {
      q: `Is ${priceStr} a one-time payment, or does it renew?`,
      a: "THIS IS A ONE TIME PAYMENT ONLY with LIFETIME VALIDITY. No subscription or recurring charges.",
    },
    {
      q: "How can I contact support?",
      a: (
        <>
          You can contact GrabNext support on our official WhatsApp number{" "}
          <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
            +91 75001 67987
          </a>{" "}
          or via our <Link href="/contact">Contact page</Link>.
        </>
      ),
    },
  ]

  const currentYear = new Date().getFullYear()

  return (
    <div
      className={`bzx ${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable} ${archivo.variable} ${poppins.variable}`}
    >
      {/* 1. Announcement Bar */}
      <div className="bz-top-bar">🔥 BUILD YOUR ENTIRE REEL USING CLAUDE</div>

      {/* 2. Liquid Glass Header */}
      <header className="bz-header">
        <div className="bz-header-inner">
          <Link href="/" className="bz-brand-link" aria-label="GrabNext Home">
            <GrabNextPill />
          </Link>
          <button
            type="button"
            onClick={handleBuy}
            disabled={isCheckingOut}
            className="bz-header-cta"
          >
            {isCheckingOut ? "Opening..." : "Get Instant Access"}
          </button>
        </div>
      </header>

      <main>
        {/* 3. Hero Section */}
        <section className="bz-hero">
          <div className="bz-wrap">
            <div className="bz-hero-grid">
              <div>
                <div className="bz-ey-pill">
                  <span className="bz-dot-live" aria-hidden="true" />
                  <span>For creators, coaches &amp; businesses</span>
                </div>

                <h1 className="bz-h1">
                  Type one line.
                  <br />
                  Claude makes the
                  <br />
                  <span className="bz-ul-wrap">
                    entire reel.
                    <svg
                      className="bz-ul-svg"
                      viewBox="0 0 320 18"
                      fill="none"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M3 13C78 4 198 2 317 11"
                        stroke="#ff7a2f"
                        strokeWidth="5"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                  <span className="bz-caret" aria-hidden="true" />
                </h1>

                <p className="bz-sub">
                  …and you never pay a video editor{" "}
                  <span style={{ color: "var(--or)", fontWeight: 700 }}>₹1,000 per reel</span>{" "}
                  again.
                </p>

                <p className="bz-lead bz-hero-lead">
                  Add it to Claude Code once. Type{" "}
                  <span className="bz-code-chip">make me a reel about (your topic)</span> and get a
                  ready-to-post reel with script, voiceover, motion, captions and music, in any
                  language.
                </p>

                <div className="bz-hero-price">
                  <span className="bz-hp-now">Rs. {price}.00</span>
                  <span className="bz-hp-old">{origStr}</span>
                  <span className="bz-off-pill">{discountPct}% OFF · ONE-TIME PAYMENT</span>
                </div>

                <div className="bz-btn-row">
                  <button type="button" onClick={handleBuy} disabled={isCheckingOut} className="bz-b1">
                    {isCheckingOut ? "Opening checkout..." : `Get the AI Reel System - ${priceStr}`}
                  </button>
                  <a href="#proof" className="bz-b2">
                    See sample reels
                  </a>
                </div>

                <div className="bz-rating">
                  <div className="bz-avs">
                    <img src="/images/claude-skill/avatar-anjali.webp" alt="Anjali Verma" />
                    <img src="/images/claude-skill/avatar-guddu.webp" alt="Abhinav Kumar" />
                    <img src="/images/claude-skill/avatar-aditya.webp" alt="Aditya Verma" />
                  </div>
                  <div className="bz-rat-text">
                    <span className="bz-rat-top">
                      4.92/5 <FiveStars />
                    </span>
                    <span>Loved by our Customers</span>
                  </div>
                </div>
              </div>

              <div>
                <div className="bz-dw">
                  <div className="bz-dw-bar">
                    <span className="bz-dw-dots" aria-hidden="true">
                      <span />
                      <span />
                      <span />
                    </span>
                    <span>ai-reel-system · demo.mp4</span>
                  </div>
                  <div className="bz-dw-stage" onClick={!heroPlaying ? handlePlayHero : undefined}>
                    <video
                      ref={heroVidRef}
                      src={heroPlaying ? "/videos/claude-skill/hero-demo.mp4" : undefined}
                      poster="/images/claude-skill/poster-tutorial.webp"
                      controls={heroPlaying}
                      playsInline
                      preload="metadata"
                    />
                    {!heroPlaying && (
                      <button
                        type="button"
                        onClick={handlePlayHero}
                        className="bz-dw-ov"
                        aria-label="Play demo video with sound"
                      >
                        <span className="bz-dw-play">
                          <Play size={28} fill="currentColor" style={{ marginLeft: 3 }} />
                        </span>
                        <span className="bz-dw-pill">Watch with sound · 0:35</span>
                      </button>
                    )}
                  </div>
                  <div className="bz-dw-foot">
                    <span>setup → one line → finished reel</span>
                    <span className="bz-dur-pill">0:35</span>
                  </div>
                </div>

                {/* Coupon Box */}
                <div className="bz-cpn">
                  <span className="bz-cpn-tag">FLAT 10% OFF | LIMITED TIME OFFER</span>
                  <div className="bz-cpn-row">
                    <span className="bz-cpn-code">LIMITED10</span>
                    <button
                      type="button"
                      onClick={handleCopyCoupon}
                      className={`bz-cpb ${copied ? "ok" : ""}`}
                    >
                      {copied ? <Check size={15} /> : <Copy size={15} />}
                      <span>{copied ? "Copied!" : "Copy code"}</span>
                    </button>
                  </div>
                  <div className="bz-cpn-bottom">
                    <span className="bz-cpn-note">Apply it at checkout for an extra 10% off.</span>
                    <div className="bz-timer" aria-label="Offer ends in">
                      <span className="bz-tm-box">
                        <span className="bz-tm-num">{cMins}</span>
                        <span className="bz-tm-lbl">Min</span>
                      </span>
                      <span className="bz-tm-sep">:</span>
                      <span className="bz-tm-box">
                        <span className="bz-tm-num">{cSecs}</span>
                        <span className="bz-tm-lbl">Sec</span>
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Trust Strip */}
        <section className="bz-trust" aria-label="Key benefits">
          <div className="bz-wrap">
            <div className="bz-trust-row">
              <span className="bz-trust-item">
                <Download size={18} /> Instant download
              </span>
              <span className="bz-trust-item">
                <Film size={18} /> Unlimited reels
              </span>
              <span className="bz-trust-item">
                <Play size={18} /> Step-by-step video included
              </span>
              <span className="bz-trust-item">
                <Lock size={18} /> Secure checkout
              </span>
              <span className="bz-trust-item">
                <InfinityIcon size={18} /> Lifetime access
              </span>
            </div>
          </div>
        </section>

        {/* 5. Creator Proof Reels */}
        <section id="proof" className="bz-sec bz-sec-proof">
          <div className="bz-wrap">
            <div className="bz-head">
              <span className="bz-ey">The format works</span>
              <h2 className="bz-h2">
                Creators are pulling millions of views with AI-animated reels.
              </h2>
              <p className="bz-lead">
                Faceless, AI-animated explainers are all over your feed, and the best ones cross a
                million views. The AI Reel System makes reels in this exact style, from one line.
              </p>
              <div className="bz-spills">
                <span className="bz-spill">2.1M+ views across these 3 reels</span>
                <span className="bz-spill hidden sm:inline-flex">1 of them crossed 1M</span>
                <span className="bz-spill">All 3 accounts have under 20K followers</span>
              </div>
            </div>

            <div className="bz-proof-grid">
              {PROOF_REELS.map((reel, idx) => (
                <article key={reel.handle} className="bz-pcard">
                  <div className="bz-pstats">
                    <div>
                      <div className="bz-pst-val">{reel.views}</div>
                      <div className="bz-pst-lbl">VIEWS</div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <div className="bz-pst-val">{reel.followers}</div>
                      <div className="bz-pst-lbl">FOLLOWERS</div>
                    </div>
                  </div>
                  <span className="bz-pmult">{reel.mult}</span>
                  <div className="bz-pvid">
                    <video
                      ref={(el) => {
                        proofVidRefs.current[idx] = el
                      }}
                      src={reel.video}
                      poster={reel.poster}
                      muted={unmutedIdx !== idx}
                      loop
                      playsInline
                      autoPlay
                      preload="metadata"
                    />
                    <button
                      type="button"
                      onClick={() => toggleProofSound(idx)}
                      className={`bz-csa ${unmutedIdx === idx ? "on" : ""}`}
                    >
                      {unmutedIdx === idx ? <Volume2 size={14} /> : <VolumeX size={14} />}
                      <span>{unmutedIdx === idx ? "Sound on" : "Tap for sound"}</span>
                    </button>
                  </div>
                  <div className="bz-pmeta">
                    <span className="bz-phandle">{reel.handle}</span>
                    <span className="bz-pnote">{reel.note}</span>
                  </div>
                </article>
              ))}
            </div>

            <div className="bz-cta-block">
              <button type="button" onClick={handleBuy} disabled={isCheckingOut} className="bz-b1">
                {isCheckingOut ? "Opening checkout..." : `Make reels like these - ${priceStr}`}
              </button>
              <p className="bz-note">The complete AI Reel System · one-time {priceStr}</p>
            </div>
          </div>
        </section>

        {/* 6. Market Timing / Gold Rush */}
        <section className="bz-sec">
          <div className="bz-wrap">
            <div className="bz-head">
              <span className="bz-ey">Don&apos;t be left behind</span>
              <h2 className="bz-h2">
                AI-animated reels are the new gold rush. The window is still open.
              </h2>
              <p className="bz-lead">
                Every few years a new format rewards whoever moves first. Right now it&apos;s
                AI-animated reels, and very few creators have a system that makes them well.
              </p>
            </div>

            <div className="bz-gp">
              <div className="bz-gp-track">
                <div className="bz-gp-marker">
                  <span className="bz-gp-lbl">You are here</span>
                </div>
              </div>
              <div className="bz-gp-ends">
                <span>Early</span>
                <span>Crowded</span>
                <span>Saturated</span>
              </div>
            </div>

            <div className="bz-grid-3">
              <div className="bz-c bz-c-now">
                <span className="bz-c-tag">You are here</span>
                <h3 className="bz-h3">Now: early</h3>
                <p>Very few creators do it well yet. Huge reach for whoever shows up.</p>
              </div>
              <div className="bz-c">
                <span className="bz-c-tag">Next year</span>
                <h3 className="bz-h3">Crowded</h3>
                <p>Every page starts posting AI reels. Reach gets harder.</p>
              </div>
              <div className="bz-c">
                <span className="bz-c-tag">After that</span>
                <h3 className="bz-h3">Saturated</h3>
                <p>Only the best-made reels get seen. Early wins are gone.</p>
              </div>
            </div>

            <p className="bz-quote-hi">Jo pehle aayega, wahi jeetega.</p>
          </div>
        </section>

        {/* 7. Niche Showcase & Dual Prompt Marquee */}
        <section id="reels" className="bz-sec">
          <div className="bz-wrap">
            <div className="bz-center bz-head">
              <span className="bz-ey">One line in · Reel out</span>
              <h2 className="bz-h2">Any niche. Any language. One prompt.</h2>
              <p className="bz-lead">
                Finance, cafés, tech, fitness, real estate, coaching. Type the topic and get a reel
                like these.
              </p>
              <div style={{ marginTop: 18 }}>
                <span className="bz-ey-pill" style={{ marginBottom: 0 }}>
                  Make unlimited reels on any topic, in just 1 prompt
                </span>
              </div>
            </div>

            <div className="bz-niche-grid">
              {/* Finance */}
              <div className="bz-niche-col">
                <div className="bz-ph">
                  <div className="bz-ph-screen bz-ph-fin">
                    <div className="bz-ph-island" aria-hidden="true" />
                    <div className="bz-ph-top">
                      <span>Reels</span>
                      <span>4.2M</span>
                    </div>
                    <div className="bz-ph-center">
                      <div className="bz-ph-kicker">20 Year Truth</div>
                      <div className="bz-ph-headline">SIP vs FD: kahaan zyada paisa?</div>
                      <div className="bz-ph-bars">
                        <span className="bz-ph-bar" style={{ height: "34%", background: "#909090" }} />
                        <span className="bz-ph-bar" style={{ height: "54%", background: "#ff7a47" }} />
                        <span className="bz-ph-bar" style={{ height: "94%", background: "#2fd36e" }} />
                      </div>
                    </div>
                    <div className="bz-ph-bot">
                      <div className="bz-ph-cap">
                        <strong>@yourbrand</strong>
                        <br />
                        SIP vs FD: 20 saal ka sach
                      </div>
                      <div className="bz-ph-rail">
                        <span><Heart size={15} />1.3M</span>
                        <span><MessageCircle size={15} />8,412</span>
                        <span><Send size={15} />52.1K</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="bz-prompt-card">
                  <div className="bz-prompt-txt">/reel SIP vs FD, Hinglish</div>
                  <div className="bz-tags">
                    <span className="bz-tag">Hinglish</span>
                    <span className="bz-tag">Finance</span>
                  </div>
                </div>
              </div>

              {/* Cafe */}
              <div className="bz-niche-col">
                <div className="bz-ph">
                  <div className="bz-ph-screen bz-ph-cafe">
                    <div className="bz-ph-island" aria-hidden="true" />
                    <div className="bz-ph-top">
                      <span>Reels</span>
                      <span>1.1M</span>
                    </div>
                    <div className="bz-ph-center">
                      <div className="bz-ph-kicker">Local Business</div>
                      <div className="bz-ph-headline">3 mistakes cafés make</div>
                      <div className="bz-ph-list">
                        <div className="bz-ph-li">01 · Weak first 2s hook</div>
                        <div className="bz-ph-li">02 · No menu close-ups</div>
                        <div className="bz-ph-li">03 · Missing location CTA</div>
                      </div>
                    </div>
                    <div className="bz-ph-bot">
                      <div className="bz-ph-cap">
                        <strong>@yourbrand</strong>
                        <br />
                        3 mistakes café owners make
                      </div>
                      <div className="bz-ph-rail">
                        <span><Heart size={15} />300K</span>
                        <span><MessageCircle size={15} />2,190</span>
                        <span><Send size={15} />18.4K</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="bz-prompt-card">
                  <div className="bz-prompt-txt">/reel 3 Instagram mistakes cafes make</div>
                  <div className="bz-tags">
                    <span className="bz-tag">English</span>
                    <span className="bz-tag">Local business</span>
                  </div>
                </div>
              </div>

              {/* Tech */}
              <div className="bz-niche-col">
                <div className="bz-ph">
                  <div className="bz-ph-screen bz-ph-tech">
                    <div className="bz-ph-island" aria-hidden="true" />
                    <div className="bz-ph-top">
                      <span>Reels</span>
                      <span>2.9M</span>
                    </div>
                    <div className="bz-ph-center">
                      <div className="bz-ph-kicker">AI Battle</div>
                      <div className="bz-ph-headline">ChatGPT vs Claude</div>
                      <div className="bz-ph-list">
                        <div className="bz-ph-li">Round 1 · Writing &amp; hooks</div>
                        <div className="bz-ph-li">Round 2 · Code &amp; motion</div>
                        <div className="bz-ph-li">Round 3 · Speed &amp; output</div>
                      </div>
                    </div>
                    <div className="bz-ph-bot">
                      <div className="bz-ph-cap">
                        <strong>@yourbrand</strong>
                        <br />
                        ChatGPT vs Claude, round by round
                      </div>
                      <div className="bz-ph-rail">
                        <span><Heart size={15} />846K</span>
                        <span><MessageCircle size={15} />12.6K</span>
                        <span><Send size={15} />31.7K</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="bz-prompt-card">
                  <div className="bz-prompt-txt">/reel ChatGPT vs Claude</div>
                  <div className="bz-tags">
                    <span className="bz-tag">English</span>
                    <span className="bz-tag">Tech</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Dual Prompt Marquee */}
            <div className="bz-mq" aria-label="Example prompts">
              <div className="bz-mq-track">
                {[...MARQUEE_ROW_1, ...MARQUEE_ROW_1].map((txt, i) => (
                  <span key={`r1-${i}`} className="bz-mq-pill">
                    {txt}
                  </span>
                ))}
              </div>
              <div className="bz-mq-track rev">
                {[...MARQUEE_ROW_2, ...MARQUEE_ROW_2].map((txt, i) => (
                  <span key={`r2-${i}`} className="bz-mq-pill">
                    {txt}
                  </span>
                ))}
              </div>
            </div>

            <div className="bz-cta-block">
              <button type="button" onClick={handleBuy} disabled={isCheckingOut} className="bz-b1">
                {isCheckingOut ? "Opening checkout..." : `Get the AI Reel System - ${priceStr}`}
              </button>
              <p className="bz-note">One-time {priceStr} · Instant download · 2 free gifts</p>
            </div>
          </div>
        </section>

        {/* 8. What's Inside / Folder Tree */}
        <section id="inside" className="bz-sec bz-sec-inside">
          <div className="bz-wrap">
            <div className="bz-head">
              <span className="bz-ey">What&apos;s inside?</span>
              <h2 className="bz-h2">Every secret behind these viral AI reels. Yours today.</h2>
              <p className="bz-lead">
                Not a PDF. Not a prompt list. A complete working system that Claude Code runs for
                you: 9 modules, each one handling a part of the reel.
              </p>
            </div>

            <div className="bz-tree">
              <div className="bz-dw-bar">
                <span className="bz-dw-dots" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </span>
                <span>ai-reel-system/</span>
              </div>
              {TREE_ITEMS.map((item) => (
                <div
                  key={item.name}
                  className={`bz-tree-row ${item.bonus ? "bz-tree-bonus" : ""}`}
                >
                  <span className="bz-tree-name">
                    <Folder size={16} />
                    <span>{item.name}</span>
                  </span>
                  <span className="bz-tree-desc">{item.desc}</span>
                  <span className={`bz-tree-pill ${item.bonus ? "bz-tree-pill-free" : ""}`}>
                    {item.pill}
                  </span>
                </div>
              ))}
              <div className="bz-dw-foot">
                <span>10 folders · runs inside Claude Code · Windows &amp; Mac</span>
              </div>
            </div>

            <div className="bz-vs-pills">
              <span className="bz-vs-strike">PDF guides</span>
              <span className="bz-vs-strike">Prompt lists</span>
              <span className="bz-vs-strike">Video courses</span>
              <span className="bz-vs-win">
                <Check size={15} /> A working system Claude runs
              </span>
            </div>

            <div className="bz-cta-block">
              <button type="button" onClick={handleBuy} disabled={isCheckingOut} className="bz-b1">
                {isCheckingOut ? "Opening checkout..." : `Get the AI Reel System - ${priceStr}`}
              </button>
              <p className="bz-note">One-time {priceStr} · Instant download · 2 free gifts</p>
            </div>
          </div>
        </section>

        {/* 9. Bonuses */}
        <section className="bz-sec">
          <div className="bz-wrap bz-center">
            <span className="bz-gfb">FREE GIFTS INCLUDED</span>
            <h2 className="bz-h2">2 bonuses worth ₹1,998, free with your order.</h2>

            <div className="bz-bonus-grid" style={{ textAlign: "left" }}>
              <div className="bz-bonus-card">
                <span className="bz-dw-play" style={{ width: 52, height: 52, boxShadow: "none" }}>
                  <Play size={22} fill="currentColor" style={{ marginLeft: 2 }} />
                </span>
                <h3 className="bz-h3">Step-by-Step Video Guide</h3>
                <p style={{ margin: 0, color: "var(--p2)", fontSize: 15 }}>
                  Watch the full setup on Windows or Mac, then generate your first reel.
                </p>
                <div className="bz-bonus-price">
                  <s>₹999</s>
                  <span className="bz-bonus-free">FREE</span>
                </div>
              </div>

              <div className="bz-bonus-card">
                <img
                  src="/images/claude-skill/chatgpt-bonus.webp"
                  alt="5,000+ ChatGPT Prompts Bundle"
                  className="bz-bonus-img"
                />
                <h3 className="bz-h3">5,000+ ChatGPT Prompts Bundle</h3>
                <p style={{ margin: 0, color: "var(--p2)", fontSize: 15 }}>
                  Prompts for ChatGPT too: marketing, sales, emails and productivity.
                </p>
                <div className="bz-bonus-price">
                  <s>₹999</s>
                  <span className="bz-bonus-free">FREE</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 10. Comparison / Math */}
        <section className="bz-sec">
          <div className="bz-wrap">
            <div className="bz-head">
              <span className="bz-ey">The {priceStr} math</span>
              <h2 className="bz-h2">One reel from an editor costs more than this entire system.</h2>
            </div>

            <div className="bz-tb">
              <div className="bz-tb-row bz-tb-head">
                <div className="bz-tb-cell" />
                <div className="bz-tb-cell">Video editor</div>
                <div className="bz-tb-cell bz-tb-win">AI Reel System</div>
              </div>
              {[
                ["Cost", "₹800–3,000 per reel", `${priceStr} once`],
                ["30 reels a month", "₹24,000–90,000", "No extra cost"],
                ["Turnaround", "1–3 days per reel", "Minutes"],
                ["Revisions", "More waiting, often extra cost", "Unlimited, instant"],
                ["Languages", "Usually 1–2", "Any language"],
                ["What you do", "Brief, follow up, wait", "Type one line"],
              ].map(([metric, ed, sys]) => (
                <div key={metric} className="bz-tb-row">
                  <div className="bz-tb-cell bz-tb-label">{metric}</div>
                  <div className="bz-tb-cell">{ed}</div>
                  <div className="bz-tb-cell bz-tb-win">
                    <Check size={16} />
                    <span>{sys}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="bz-cta-block">
              <button type="button" onClick={handleBuy} disabled={isCheckingOut} className="bz-b1">
                {isCheckingOut ? "Opening checkout..." : `Get the AI Reel System - ${priceStr}`}
              </button>
            </div>
          </div>
        </section>

        {/* 11. Pricing Card */}
        <section id="price" className="bz-sec bz-sec-price">
          <div className="bz-wrap">
            <div className="bz-price-grid">
              <div>
                <span className="bz-ey">Launch pricing</span>
                <h2 className="bz-h2">
                  The complete AI Reel System + Setup Video Guide, for a one-time payment of{" "}
                  <span className="bz-hl">{priceStr}</span>
                </h2>
                <p className="bz-lead">
                  Everything you need to post a reel every day: the reel system for Claude Code,
                  guided setup, and 2 free bonuses. Pay once, use it forever.
                </p>
              </div>

              <div className="bz-pcard-big">
                <div className="bz-prow">
                  <span>AI Reel System for Claude Code</span>
                  <strong>{origStr}</strong>
                </div>
                <div className="bz-prow">
                  <span>Step-by-step setup video guide</span>
                  <span>Included</span>
                </div>
                <div className="bz-prow">
                  <span>5,000+ ChatGPT Prompts Bundle</span>
                  <span className="bz-prow-free">FREE</span>
                </div>
                <div className="bz-prow">
                  <span>Lifetime access &amp; future updates</span>
                  <span>Included</span>
                </div>

                <div className="bz-ptotal">
                  <span className="bz-ptotal-lbl">Today</span>
                  <span>
                    <span className="bz-ptotal-old">{origStr}</span>
                    <span className="bz-ptotal-now">{priceStr}</span>
                  </span>
                </div>

                <div style={{ marginBottom: 18 }}>
                  <span className="bz-off-pill">{discountPct}% OFF · ONE-TIME PAYMENT</span>
                </div>

                <button
                  type="button"
                  onClick={handleBuy}
                  disabled={isCheckingOut}
                  className="bz-b1"
                  style={{ width: "100%" }}
                >
                  {isCheckingOut ? "Opening checkout..." : `Get the AI Reel System - ${priceStr}`}
                </button>

                <div className="bz-pay-note">
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                    <ShieldCheck size={15} /> Secure checkout
                  </span>
                  <img
                    src="/images/claude-skill/payment-logos.webp"
                    alt="RuPay, UPI, Google Pay, Apple Pay, PhonePe or Paytm"
                    className="bz-pay-strip"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 12. Reviews */}
        <section id="bz-reviews" className="bz-sec">
          <div className="bz-wrap">
            <div className="bz-head">
              <span className="bz-ey">What they say</span>
              <h2 className="bz-h2">
                Reviews from people who have used our 4,140+ Claude Skills Library
              </h2>
            </div>

            <div className="bz-wa-grid">
              {WA_REVIEWS.map((r, i) => (
                <button
                  key={r.src}
                  type="button"
                  onClick={() => setReviewIdx(i)}
                  className="bz-wa-btn"
                  aria-label={`Open review ${i + 1}`}
                >
                  <img src={r.src} alt={r.alt} loading="lazy" />
                </button>
              ))}
            </div>

            <div className="bz-grid-3">
              {TEXT_REVIEWS.map((t, i) => (
                <article key={t.name} className="bz-tcard">
                  <FiveStars />
                  <p>&ldquo;{reviewQuotes[i]}&rdquo;</p>
                  <div className="bz-tauthor">
                    <img src={t.avatar} alt={t.name} loading="lazy" />
                    <div>
                      <div className="bz-tname">{t.name}</div>
                      <div className="bz-trole">{t.role}</div>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <div className="bz-cta-block">
              <button type="button" onClick={handleBuy} disabled={isCheckingOut} className="bz-b1">
                {isCheckingOut ? "Opening checkout..." : `Get the AI Reel System - ${priceStr}`}
              </button>
              <p className="bz-note">One-time {priceStr} · Instant download · 2 free gifts</p>
            </div>
          </div>
        </section>

        {/* 13. Video Tutorial & Steps */}
        <section id="tutorial" className="bz-sec">
          <div className="bz-wrap">
            <div className="bz-center bz-head">
              <span className="bz-ey">Video tutorial</span>
              <h2 className="bz-h2">How to Use the AI Reel System?</h2>
              <p className="bz-lead">
                Simply download it, add it to Claude Code and type one line. That&apos;s it!
              </p>
            </div>

            <div className="bz-dw" style={{ maxWidth: 920, margin: "0 auto 34px" }}>
              <div className="bz-dw-bar">
                <span className="bz-dw-dots" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </span>
                <span>how-to · ai-reel-system.mp4</span>
              </div>
              <div className="bz-dw-stage" onClick={!tutPlaying ? handlePlayTut : undefined}>
                <video
                  ref={tutVidRef}
                  src={tutPlaying ? "/videos/claude-skill/tutorial.mp4" : undefined}
                  poster="/images/claude-skill/poster-tutorial.webp"
                  controls={tutPlaying}
                  playsInline
                  preload="metadata"
                />
                {!tutPlaying && (
                  <button
                    type="button"
                    onClick={handlePlayTut}
                    className="bz-dw-ov"
                    aria-label="Play setup tutorial with sound"
                  >
                    <span className="bz-dw-play">
                      <Play size={28} fill="currentColor" style={{ marginLeft: 3 }} />
                    </span>
                    <span className="bz-dw-pill">Watch with sound · 0:33</span>
                  </button>
                )}
              </div>
              <div className="bz-dw-foot">
                <span>checkout → files → Claude → reel</span>
                <span className="bz-dur-pill">0:33</span>
              </div>
            </div>

            <div className="bz-grid-3">
              <div className="bz-c">
                <span className="bz-step-num">01</span>
                <h3 className="bz-h3">Download the system</h3>
                <p>
                  After purchase, you get an email and a WhatsApp message with the download link for
                  the AI Reel System folder and both free gifts.
                </p>
                <span className="bz-step-meta">Instant</span>
              </div>
              <div className="bz-c">
                <span className="bz-step-num">02</span>
                <h3 className="bz-h3">Add it to Claude Code</h3>
                <p>
                  Open Claude Code, drop the folder in and say &ldquo;set up&rdquo;. Claude checks
                  your laptop and installs what it needs.
                </p>
                <span className="bz-step-meta">About 10 min, once</span>
              </div>
              <div className="bz-c">
                <span className="bz-step-num">03</span>
                <h3 className="bz-h3">Type one line, get a reel</h3>
                <p>
                  Type /reel and your topic, like &ldquo;/reel 5 money habits, Hinglish&rdquo;.
                  Claude writes, voices, animates and renders it.
                </p>
                <span className="bz-step-meta">Minutes per reel</span>
              </div>
            </div>

            <div className="bz-env">
              <strong>Runs on · Posts to</strong>
              <span>Claude AI</span>
              <span>·</span>
              <span>ElevenLabs free plan</span>
              <span>·</span>
              <span>Windows or Mac</span>
              <span>·</span>
              <span>Instagram Reels</span>
              <span>·</span>
              <span>YouTube Shorts</span>
            </div>

            <div className="bz-cta-block">
              <button type="button" onClick={handleBuy} disabled={isCheckingOut} className="bz-b1">
                {isCheckingOut ? "Opening checkout..." : `Get the AI Reel System - ${priceStr}`}
              </button>
              <p className="bz-note">One-time {priceStr} · Instant download · 2 free gifts</p>
            </div>
          </div>
        </section>

        {/* 14. FAQ */}
        <section id="faq" className="bz-sec">
          <div className="bz-wrap">
            <div className="bz-center bz-head">
              <span className="bz-ey">FAQ</span>
              <h2 className="bz-h2">Common questions</h2>
            </div>

            <div className="bz-faq">
              {faqs.map((f, i) => (
                <details key={f.q} open={i === 0}>
                  <summary>
                    <span>{f.q}</span>
                    <span className="bz-faq-plus" aria-hidden="true">+</span>
                  </summary>
                  <div className="bz-faq-a">{f.a}</div>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* 15. Final CTA */}
        <section className="bz-sec">
          <div className="bz-wrap">
            <div className="bz-fbox">
              <span className="bz-ey-pill">~ Stop editing. Start posting</span>
              <h2 className="bz-h2">
                You&apos;re just <span className="bz-hl">one decision away</span> from posting a
                reel every day
              </h2>
              <p className="bz-lead">
                One reel from an editor costs about ₹1,000. This entire system costs {priceStr} and
                makes unlimited reels, in any language, for as long as you want.
              </p>
              <p className="bz-hindi-q">Soch lo: ek reel ka kharcha, ya poora reel studio?</p>
              <button type="button" onClick={handleBuy} disabled={isCheckingOut} className="bz-b1">
                {isCheckingOut ? "Opening checkout..." : `Get the AI Reel System - ${priceStr}`}
              </button>
              <div className="bz-launch-cd">
                <Clock size={14} style={{ display: "inline", marginRight: 6, verticalAlign: -2 }} />
                Launch price ends in {lHrs}:{lMins}:{lSecs}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 16. Footer (GrabNext Branding & Links) */}
      <footer className="bz-footer">
        <div className="bz-wrap">
          <Link href="/" className="bz-brand-link" aria-label="GrabNext Home">
            <GrabNextPill />
          </Link>
          <div className="bz-foot-links">
            <Link href="/privacy">Privacy Policy</Link>
            <Link href="/terms">Terms and Conditions</Link>
            <Link href="/refund">Refund Policy</Link>
            <Link href="/contact">Contact Us</Link>
          </div>
          <div className="bz-foot-copy">GrabNext © {currentYear} · All rights reserved</div>
        </div>
      </footer>

      {/* 17. Sticky Bottom Offer Bar */}
      <div className="bz-sticky" role="region" aria-label="Offer bar">
        <div className="bz-sticky-inner">
          <div className="bz-sticky-left">
            <div className="bz-sticky-prices">
              <span className="bz-sticky-old">Rs. {originalPrice}/-</span>
              <span className="bz-sticky-now">Rs. {price}/- Only</span>
              <span className="bz-sticky-note">(Limited Time Offer)</span>
            </div>
            <div className="bz-sticky-checks">
              <span>
                <CheckCircle2 size={14} /> Instant Access
              </span>
              <span>
                <CheckCircle2 size={14} /> Lifetime Validity
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={handleBuy}
            disabled={isCheckingOut}
            className="bz-sticky-btn"
          >
            {isCheckingOut ? "OPENING..." : "YES, I WANT THIS OFFER!"}
          </button>
        </div>
      </div>

      {/* Review Screenshot Lightbox */}
      {reviewIdx !== null && (
        <div
          className="fixed inset-0 z-[9999] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setReviewIdx(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Customer review screenshot"
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              setReviewIdx(null)
            }}
            className="absolute top-4 right-4 h-10 w-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center"
            aria-label="Close review"
          >
            <X size={20} />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              stepReview(-1)
            }}
            className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center"
            aria-label="Previous review"
          >
            <ChevronLeft size={20} />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              stepReview(1)
            }}
            className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center"
            aria-label="Next review"
          >
            <ChevronRight size={20} />
          </button>
          <div className="flex flex-col items-center gap-3" onClick={(e) => e.stopPropagation()}>
            <img
              src={WA_REVIEWS[reviewIdx].src}
              alt={WA_REVIEWS[reviewIdx].alt}
              className="max-h-[82vh] max-w-[92vw] rounded-xl border border-white/15 shadow-2xl object-contain"
            />
            <span className="text-xs font-mono text-white/80 bg-white/10 px-3 py-1 rounded-full">
              {reviewIdx + 1} / {WA_REVIEWS.length}
            </span>
          </div>
        </div>
      )}
    </div>
  )
}
