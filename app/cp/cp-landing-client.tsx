"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Space_Grotesk, DM_Sans } from "next/font/google"
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Clapperboard,
  Film,
  Gauge,
  Layers,
  Minus,
  Plus,
  Smartphone,
  Spline,
  Subtitles,
  Wand2,
  X,
} from "lucide-react"
import { useCart } from "@/contexts/cart-context"
import { Product } from "@/lib/types"
import { getActivePixelId, trackViewContent, trackAddToCart } from "@/lib/pixel"
import { saveScopedCoupon, readScopedCoupon, clearScopedCoupon } from "@/lib/coupon-session"
import { ProductDiscountPopup } from "@/components/product-discount-popup"
import { toast } from "@/hooks/use-toast"
import "./cp.css"

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--dc-h",
  display: "swap",
})

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--dc-b",
  display: "swap",
})

const HERO_INTERFACE_IMG = "/images/cp/hero-interface.jpg"
const PREVIEW_PHONE_VIDEO = "/images/cp/preview-mobile.mp4"
const PREVIEW_LAPTOP_IMG = "/images/cp/preview-laptop.jpg"
const WHATSAPP_SUPPORT_URL = `https://wa.me/917500167987?text=${encodeURIComponent(
  "Hi GrabNext, I need help with CapCut Pro (Android + Windows PC)."
)}`

const REVIEW_SHOTS = [
  {
    src: "/images/cp/review-1.jpg",
    fallback: "/images/capcut-pro/proof-wa-1.jpg",
    alt: "Customer review confirming CapCut Pro works smoothly",
  },
  {
    src: "/images/cp/review-2.jpg",
    fallback: "/images/capcut-pro/proof-wa-2.jpg",
    alt: "Customer review about CapCut Pro mobile setup without login",
  },
  {
    src: "/images/cp/review-3.jpg",
    fallback: "/images/capcut-pro/proof-wa-3.jpg",
    alt: "Customer appreciating fast support and setup help",
  },
  {
    src: "/images/cp/review-4.jpg",
    fallback: "/images/capcut-pro/proof-wa-4.jpg",
    alt: "Customer review thanking for editing tip and quick support",
  },
  {
    src: "/images/cp/review-5.jpg",
    fallback: "/images/capcut-pro/proof-wa-1.jpg",
    alt: "Customer confirming Windows desktop CapCut Pro shortcut setup",
  },
  {
    src: "/images/cp/review-6.jpg",
    fallback: "/images/capcut-pro/proof-wa-2.jpg",
    alt: "Customer confirming CapCut Pro setup done with great support",
  },
]

function GrabNextBrandMark({ showProductLabel = false }: { showProductLabel?: boolean }) {
  return (
    <span className="dc-logo">
      <span className="dc-brand-pill">
        <img src="/logo.webp" alt="GrabNext" width={120} height={32} />
      </span>
      {showProductLabel && (
        <>
          <span className="dc-brand-divider hidden sm:inline-block" aria-hidden="true" />
          <span className="hidden sm:inline-flex items-center gap-1">
            <span>CapCut</span>
            <span className="dc-logo-pro">Pro</span>
          </span>
        </>
      )}
    </span>
  )
}

function WindowsIcon({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M2 3.5L10.8 2.3V11.2H2V3.5ZM12 2.1L22 0.7V11.2H12V2.1ZM2 12.4H10.8V21.3L2 20.1V12.4ZM12 12.4H22V22.9L12 21.5V12.4Z" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <span className="dc-check-icon" aria-hidden="true">
      <Check size={13} strokeWidth={3} />
    </span>
  )
}

export function CpLandingClient({ initialProduct }: { initialProduct: Product }) {
  const router = useRouter()
  const { replaceCart } = useCart()

  const [liveProduct, setLiveProduct] = useState<Product>(initialProduct)
  const [openFaq, setOpenFaq] = useState<number | null>(0)
  const [isCheckingOut, setIsCheckingOut] = useState(false)
  const [reviewIdx, setReviewIdx] = useState<number | null>(null)
  const [videoFailed, setVideoFailed] = useState(false)

  // Admin-controlled discount popup & scoped coupon state
  const [showDiscountPopup, setShowDiscountPopup] = useState(false)
  const [appliedDiscount, setAppliedDiscount] = useState<{
    code: string
    discountedPrice: number
    savings: number
  } | null>(null)
  const appliedRef = useRef(appliedDiscount)
  appliedRef.current = appliedDiscount

  // Hide global GrabNext floating bars cleanly
  useEffect(() => {
    document.body.dataset.capcutLanding = "1"
    return () => {
      delete document.body.dataset.capcutLanding
    }
  }, [])

  // Sync live product pricing & admin settings from API for /products/capcut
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
          enableDiscountPopup: Boolean(data.enableDiscountPopup),
          discountPopupType: data.discountPopupType || prev.discountPopupType || "percentage",
          discountPopupPercent: Number(data.discountPopupPercent ?? prev.discountPopupPercent ?? 50),
          discountPopupAmount: Number(data.discountPopupAmount ?? prev.discountPopupAmount ?? 0),
          discountPopupCoupon: data.discountPopupCoupon || prev.discountPopupCoupon || "SAVE50",
          discountPopupTimerMinutes: Number(
            data.discountPopupTimerMinutes ?? prev.discountPopupTimerMinutes ?? 10
          ),
          discountPopupDelaySeconds: Number(
            data.discountPopupDelaySeconds ?? prev.discountPopupDelaySeconds ?? 30
          ),
          discountPopupHeadline: data.discountPopupHeadline ?? prev.discountPopupHeadline ?? "",
          metaPixelId: data.metaPixelId ?? prev.metaPixelId,
        }))
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [initialProduct.id, initialProduct.slug])

  // Meta Pixel resolution & single ViewContent tracking
  const [resolvedPixel, setResolvedPixel] = useState<string | null>(null)
  const trackedViewRef = useRef<string | null>(null)
  useEffect(() => {
    const pixel = getActivePixelId(liveProduct.metaPixelId) || null
    if (pixel) setResolvedPixel(pixel)
    if (trackedViewRef.current !== liveProduct.id) {
      trackedViewRef.current = liveProduct.id
      try {
        trackViewContent(
          {
            content_name: liveProduct.title,
            content_ids: [liveProduct.id],
            contents: [{ id: liveProduct.id, quantity: 1, item_price: liveProduct.price }],
            value: liveProduct.price,
            currency: "INR",
          },
          undefined,
          pixel
        )
      } catch {}
    }
  }, [liveProduct.id, liveProduct.title, liveProduct.price, liveProduct.metaPixelId])

  // Restore scoped coupon if discount popup is enabled for this product
  useEffect(() => {
    if (!liveProduct.enableDiscountPopup) {
      setShowDiscountPopup(false)
      setAppliedDiscount(null)
      return
    }
    const saved = readScopedCoupon([liveProduct.id, liveProduct.slug || "capcut"])
    if (!saved?.code) return

    fetch("/api/coupons/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: saved.code,
        cartTotal: liveProduct.price,
        items: [{ productId: liveProduct.id, slug: liveProduct.slug, price: liveProduct.price, quantity: 1 }],
        couponProductId: liveProduct.id,
      }),
    })
      .then((r) => r.json())
      .then((data) => {
        if (data?.valid) {
          const savings = Math.min(liveProduct.price, Math.max(0, Math.round(Number(data.discountAmount) || 0)))
          setAppliedDiscount({
            code: String(data.code || saved.code).toUpperCase(),
            savings,
            discountedPrice: Math.max(1, liveProduct.price - savings),
          })
        } else {
          clearScopedCoupon()
          setAppliedDiscount(null)
        }
      })
      .catch(() => {})
  }, [liveProduct.id, liveProduct.slug, liveProduct.price, liveProduct.enableDiscountPopup])

  useEffect(() => {
    if (!liveProduct.enableDiscountPopup) return
    const delaySec = Math.max(3, Number(liveProduct.discountPopupDelaySeconds || 30))
    const timer = setTimeout(() => {
      if (!appliedRef.current) setShowDiscountPopup(true)
    }, delaySec * 1000)
    return () => clearTimeout(timer)
  }, [liveProduct.id, liveProduct.enableDiscountPopup, liveProduct.discountPopupDelaySeconds])

  // Lightbox keyboard support
  const reviewShots = REVIEW_SHOTS
  const stepReview = useCallback(
    (delta: number) => {
      setReviewIdx((idx) => (idx === null ? null : (idx + delta + reviewShots.length) % reviewShots.length))
    },
    [reviewShots.length]
  )

  useEffect(() => {
    if (reviewIdx === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setReviewIdx(null)
      if (e.key === "ArrowRight") stepReview(1)
      if (e.key === "ArrowLeft") stepReview(-1)
    }
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    window.addEventListener("keydown", onKey)
    return () => {
      window.removeEventListener("keydown", onKey)
      document.body.style.overflow = prevOverflow
    }
  }, [reviewIdx, stepReview])

  const basePrice = Number(liveProduct.price) || 199
  const displayPrice = appliedDiscount ? appliedDiscount.discountedPrice : basePrice
  const compareAtPrice =
    liveProduct.originalPrice && liveProduct.originalPrice > displayPrice
      ? Number(liveProduct.originalPrice)
      : null
  const priceLabel = `₹${displayPrice.toLocaleString("en-IN")}`

  const handleBuyNow = () => {
    if (isCheckingOut) return
    setIsCheckingOut(true)
    replaceCart(liveProduct, 1, false)
    try {
      trackAddToCart(
        {
          content_name: liveProduct.title,
          content_ids: [liveProduct.id],
          contents: [{ id: liveProduct.id, quantity: 1, item_price: displayPrice }],
          value: displayPrice,
          currency: "INR",
        },
        undefined,
        resolvedPixel
      )
    } catch {}
    router.push("/checkout")
  }

  const handleClaimDiscount = (info: {
    code: string
    discountedPrice: number
    savings: number
  }) => {
    setAppliedDiscount({
      code: info.code,
      discountedPrice: info.discountedPrice,
      savings: info.savings,
    })
    setShowDiscountPopup(false)
    saveScopedCoupon(info.code, liveProduct.id)
    toast({
      title: `Coupon ${info.code} Applied!`,
      description: `Instant ₹${info.savings} OFF unlocked — Now ₹${info.discountedPrice}!`,
    })
  }

  const features = [
    {
      title: "AI auto captions",
      desc: "Turn speech into styled, timed captions in one tap, then fine-tune every word.",
      tone: "dc-icon-lime",
      Icon: Subtitles,
    },
    {
      title: "Background removal",
      desc: "Cut subjects out of any clip without a green screen and drop in a new scene.",
      tone: "dc-icon-cyan",
      Icon: Wand2,
    },
    {
      title: "Premium effects",
      desc: "Transitions, filters, overlays and text styles that make edits look finished.",
      tone: "dc-icon-violet",
      Icon: Layers,
    },
    {
      title: "Keyframe animation",
      desc: "Animate position, scale, rotation and opacity for smooth, controlled motion.",
      tone: "dc-icon-lime",
      Icon: Spline,
    },
    {
      title: "Speed curves",
      desc: "Ramp speed up and down for cinematic slow-motion and punchy cuts.",
      tone: "dc-icon-cyan",
      Icon: Gauge,
    },
    {
      title: "High-res export",
      desc: "Export crisp video ready for Reels, Shorts and YouTube.",
      tone: "dc-icon-violet",
      Icon: Film,
    },
  ]

  const faqs = [
    {
      q: "What do I get with CapCut Pro?",
      a: "Access to CapCut Pro for Android and Windows PC, plus a step-by-step setup guide delivered right after payment.",
    },
    {
      q: `Is the ${priceLabel} payment one-time?`,
      a: "Yes. You pay once. There is no monthly or yearly subscription.",
    },
    {
      q: "Which devices are supported?",
      a: "Android phones and tablets, and Windows 10 and 11 PCs.",
    },
    {
      q: "How quickly will I get access?",
      a: "Your access details are available instantly after payment and also sent to your email.",
    },
    {
      q: "Can I use it on both Android and PC?",
      a: "Yes. The offer covers both platforms.",
    },
    {
      q: "What if I need help with setup?",
      a: (
        <>
          Message us on{" "}
          <a
            href={WHATSAPP_SUPPORT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="dc-inline-link"
          >
            WhatsApp Support
          </a>{" "}
          or visit our{" "}
          <Link href="/contact" className="dc-inline-link">
            Contact page
          </Link>{" "}
          and the GrabNext team will help you get set up.
        </>
      ),
    },
  ]

  const currentYear = new Date().getFullYear()

  return (
    <div id="top" className={`dc-page ${spaceGrotesk.variable} ${dmSans.variable}`}>
      {/* Section 1: Sticky Header */}
      <header className="dc-header">
        <div className="dc-header-inner">
          <Link href="/" aria-label="GrabNext Home">
            <GrabNextBrandMark showProductLabel />
          </Link>

          <nav className="dc-nav" aria-label="Page sections">
            <a href="#features">Features</a>
            <a href="#preview">Preview</a>
            <a href="#devices">Devices</a>
            <a href="#how">How It Works</a>
            <a href="#faq">FAQ</a>
          </nav>

          <button
            type="button"
            onClick={handleBuyNow}
            disabled={isCheckingOut}
            className="dc-btn dc-btn-primary dc-btn-sm"
          >
            {isCheckingOut ? "OPENING..." : "BUY NOW"}
          </button>
        </div>
      </header>

      <main>
        {/* Section 2: Hero */}
        <section className="dc-hero">
          <div className="dc-container">
            <div className="dc-hero-grid">
              <div className="dc-hero-copy">
                <div className="dc-badge">
                  <span className="dc-dot" aria-hidden="true" />
                  <span>ANDROID + WINDOWS PC + ONE-TIME OFFER</span>
                </div>

                <h1 className="dc-h1">
                  EDIT WITHOUT LIMITS.
                  <span className="dc-grad">CREATE LIKE A PRO.</span>
                </h1>

                <p className="dc-lead dc-hero-lead">
                  Take your video editing further with CapCut Pro for Android and Windows PC.
                  Premium editing tools, creative effects and AI features, set up in minutes.
                </p>

                <div className="dc-btn-row">
                  <button
                    type="button"
                    onClick={handleBuyNow}
                    disabled={isCheckingOut}
                    className="dc-btn dc-btn-primary"
                  >
                    {isCheckingOut ? "OPENING CHECKOUT..." : `GET ACCESS — ${priceLabel}`}
                  </button>
                  <a href="#preview" className="dc-btn dc-btn-ghost">
                    <Clapperboard size={17} aria-hidden="true" />
                    <span>WATCH PREVIEW</span>
                  </a>
                </div>

                <ul className="dc-checks dc-checks-grid">
                  <li>
                    <CheckIcon />
                    <span>One-time payment</span>
                  </li>
                  <li>
                    <CheckIcon />
                    <span>Android + Windows PC ( NO VPN)</span>
                  </li>
                  <li>
                    <CheckIcon />
                    <span>Instant access by email</span>
                  </li>
                  <li>
                    <CheckIcon />
                    <span>Lifetime Access</span>
                  </li>
                </ul>
              </div>

              <div className="dc-hero-visual">
                <div className="dc-hero-glow" aria-hidden="true" />
                <div className="dc-chip dc-chip-a">
                  <span className="dc-dot dc-dot-cyan" aria-hidden="true" />
                  <span>AI captions</span>
                </div>
                <div className="dc-hero-frame">
                  <img
                    src={HERO_INTERFACE_IMG}
                    onError={(e) => {
                      const target = e.currentTarget
                      if (!target.dataset.fallback) {
                        target.dataset.fallback = "1"
                        target.src = "/images/capcut-pro/win-live-editor.jpg"
                      }
                    }}
                    alt="CapCut Pro editing interface with AI captions, speed curve and color grading"
                    className="dc-hero-img"
                    width={900}
                    height={533}
                  />
                </div>
                <div className="dc-chip dc-chip-b">
                  <span className="dc-dot" aria-hidden="true" />
                  <span>4K export</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 3: Highlight Stat Strip */}
        <section className="dc-strip" aria-label="Offer highlights">
          <div className="dc-container">
            <div className="dc-grid-4">
              <div className="dc-stat">
                <div className="dc-stat-val">{priceLabel}</div>
                <div className="dc-stat-label">One-time payment, no renewals</div>
              </div>
              <div className="dc-stat">
                <div className="dc-stat-val">2 platforms</div>
                <div className="dc-stat-label">Android phones and Windows PC</div>
              </div>
              <div className="dc-stat">
                <div className="dc-stat-val">Instant</div>
                <div className="dc-stat-label">Access details sent by email</div>
              </div>
              <div className="dc-stat">
                <div className="dc-stat-val">Guided</div>
                <div className="dc-stat-label">Step-by-step setup included</div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 4: Features */}
        <section id="features" className="dc-section dc-section-alt">
          <div className="dc-container">
            <div className="dc-section-head">
              <p className="dc-eyebrow">Features</p>
              <h2 className="dc-h2">Every tool you need to edit like a pro.</h2>
              <p className="dc-lead">
                From quick social clips to longer projects, CapCut Pro puts pro-level tools on
                your phone and your PC.
              </p>
            </div>

            <div className="dc-grid-3">
              {features.map(({ title, desc, tone, Icon }) => (
                <div key={title} className="dc-card">
                  <div className={`dc-icon-box ${tone}`}>
                    <Icon size={24} strokeWidth={2} aria-hidden="true" />
                  </div>
                  <h3 className="dc-h3">{title}</h3>
                  <p>{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Section 5: Preview */}
        <section id="preview" className="dc-section">
          <div className="dc-container">
            <div className="dc-section-head">
              <p className="dc-eyebrow">Preview</p>
              <h2 className="dc-h2">Built for phone and desktop editing.</h2>
              <p className="dc-lead">
                The same creative toolkit, laid out for touch on Android and for mouse and keyboard
                on Windows PC.
              </p>
            </div>

            <div className="dc-preview-grid">
              <div>
                <div className="dc-phone">
                  <div className="dc-phone-screen">
                    <div className="dc-phone-notch" aria-hidden="true" />
                    {!videoFailed ? (
                      <video
                        src={PREVIEW_PHONE_VIDEO}
                        poster="/images/capcut-pro/mobile-editor-6.webp"
                        autoPlay
                        muted
                        loop
                        playsInline
                        controls
                        controlsList="nodownload"
                        onError={() => setVideoFailed(true)}
                        className="dc-phone-video"
                        aria-label="CapCut Pro mobile editing preview"
                      />
                    ) : (
                      <img
                        src="/images/capcut-pro/mobile-editor-6.webp"
                        alt="CapCut Pro Android editing preview"
                        className="dc-phone-video"
                      />
                    )}
                  </div>
                </div>
              </div>

              <div className="dc-laptop">
                <div className="dc-laptop-screen">
                  <img
                    src={PREVIEW_LAPTOP_IMG}
                    onError={(e) => {
                      const target = e.currentTarget
                      if (!target.dataset.fallback) {
                        target.dataset.fallback = "1"
                        target.src = "/images/pro/pro_features.webp"
                      }
                    }}
                    alt="CapCut Pro Windows desktop timeline and Pro tools"
                    loading="lazy"
                  />
                </div>
                <div className="dc-laptop-base" aria-hidden="true" />
              </div>
            </div>
          </div>
        </section>

        {/* Section 6: Devices */}
        <section id="devices" className="dc-section dc-section-alt">
          <div className="dc-container">
            <div className="dc-section-head">
              <p className="dc-eyebrow">Devices</p>
              <h2 className="dc-h2">One offer. Two platforms.</h2>
            </div>

            <div className="dc-grid-2">
              <div className="dc-card dc-device">
                <div className="dc-icon-box dc-icon-lime">
                  <Smartphone size={26} strokeWidth={2} aria-hidden="true" />
                </div>
                <h3 className="dc-h3">Android</h3>
                <p className="dc-device-desc">
                  Edit on the go with a touch-first timeline and quick sharing.
                </p>
                <ul className="dc-checks">
                  <li>
                    <CheckIcon />
                    <span>Phones and tablets</span>
                  </li>
                  <li>
                    <CheckIcon />
                    <span>Fast 4K export | No watermark</span>
                  </li>
                  <li>
                    <CheckIcon />
                    <span>No login No VPN</span>
                  </li>
                </ul>
              </div>

              <div className="dc-card dc-device">
                <div className="dc-icon-box dc-icon-cyan">
                  <WindowsIcon size={24} />
                </div>
                <h3 className="dc-h3">Windows PC</h3>
                <p className="dc-device-desc">
                  A full-screen timeline for longer, more detailed projects.
                </p>
                <ul className="dc-checks">
                  <li>
                    <CheckIcon />
                    <span>Windows 10 and 11</span>
                  </li>
                  <li>
                    <CheckIcon />
                    <span>Keyboard shortcuts</span>
                  </li>
                  <li>
                    <CheckIcon />
                    <span>No login No VPN</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Section 7: How It Works */}
        <section id="how" className="dc-section">
          <div className="dc-container">
            <div className="dc-section-head">
              <p className="dc-eyebrow">How it works</p>
              <h2 className="dc-h2">Up and running in three steps.</h2>
            </div>

            <div className="dc-grid-3">
              <div className="dc-card">
                <span className="dc-step-pill dc-step-lime">Step 1</span>
                <h3 className="dc-h3">Get access</h3>
                <p>Pay {priceLabel} once through secure checkout.</p>
              </div>
              <div className="dc-card">
                <span className="dc-step-pill dc-step-cyan">Step 2</span>
                <h3 className="dc-h3">Check your email</h3>
                <p>Your access details and setup guide arrive right after payment.</p>
              </div>
              <div className="dc-card">
                <span className="dc-step-pill dc-step-violet">Step 3</span>
                <h3 className="dc-h3">Start creating</h3>
                <p>Follow the guide on Android or Windows PC and start editing.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Section 8: Pricing */}
        <section id="pricing" className="dc-section dc-section-alt">
          <div className="dc-container">
            <div className="dc-section-head-center">
              <p className="dc-eyebrow">Pricing</p>
              <h2 className="dc-h2">Simple, one-time pricing.</h2>
            </div>

            <div className="dc-price">
              <div className="dc-badge">
                <span className="dc-dot" aria-hidden="true" />
                <span>ONE-TIME OFFER</span>
              </div>

              <h3>CapCut Pro — Android + Windows PC</h3>

              <div className="dc-amount">
                <span className="dc-amount-num">{priceLabel}</span>
                {compareAtPrice && (
                  <span className="dc-amount-old">₹{compareAtPrice.toLocaleString("en-IN")}</span>
                )}
                <span className="dc-amount-note">one-time</span>
              </div>

              {appliedDiscount && (
                <p className="text-xs font-semibold text-[#c8ff4d] -mt-3 mb-5">
                  Coupon {appliedDiscount.code} applied (saved ₹{appliedDiscount.savings})
                </p>
              )}

              <ul className="dc-checks">
                <li>
                  <CheckIcon />
                  <span>Access for Android and Windows PC</span>
                </li>
                <li>
                  <CheckIcon />
                  <span>Premium effects, transitions and AI tools</span>
                </li>
                <li>
                  <CheckIcon />
                  <span>Step-by-step video setup guide</span>
                </li>
                <li>
                  <CheckIcon />
                  <a
                    href={WHATSAPP_SUPPORT_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="dc-inline-link"
                  >
                    WhatsApp chat support
                  </a>
                </li>
              </ul>

              <button
                type="button"
                onClick={handleBuyNow}
                disabled={isCheckingOut}
                className="dc-btn dc-btn-primary dc-btn-block"
              >
                {isCheckingOut ? "OPENING CHECKOUT..." : "GET ACCESS NOW"}
              </button>

              <p className="dc-fine">Secure checkout · Access sent by email</p>
            </div>
          </div>
        </section>

        {/* Section 9: Customer Reviews */}
        <section id="reviews" className="dc-section dc-rv">
          <div className="dc-container">
            <p className="dc-rv-eyebrow">CUSTOMER REVIEWS</p>
            <h2 className="dc-rv-title">
              What <span className="dc-rv-accent">Creators</span> Say
            </h2>

            <div className="dc-rv-grid">
              {reviewShots.map((shot, idx) => (
                <button
                  key={shot.src}
                  type="button"
                  onClick={() => setReviewIdx(idx)}
                  className="dc-shot"
                  aria-label={`View customer review ${idx + 1} full size`}
                >
                  <img
                    src={shot.src}
                    onError={(e) => {
                      const target = e.currentTarget
                      if (!target.dataset.fallback) {
                        target.dataset.fallback = "1"
                        target.src = shot.fallback
                      }
                    }}
                    alt={shot.alt}
                    loading="lazy"
                  />
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Section 10: FAQ */}
        <section id="faq" className="dc-section dc-section-alt">
          <div className="dc-container">
            <div className="dc-section-head-center">
              <p className="dc-eyebrow">FAQ</p>
              <h2 className="dc-h2">Questions, answered.</h2>
            </div>

            <div className="dc-faq">
              {faqs.map((item, idx) => {
                const isOpen = openFaq === idx
                return (
                  <div
                    key={item.q}
                    className={`dc-faq-item ${isOpen ? "dc-faq-item-open" : ""}`}
                  >
                    <button
                      type="button"
                      className="dc-faq-trigger"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                    >
                      <span>{item.q}</span>
                      <span className="dc-faq-icon" aria-hidden="true">
                        {isOpen ? <Minus size={20} /> : <Plus size={20} />}
                      </span>
                    </button>
                    {isOpen && <div className="dc-faq-body">{item.a}</div>}
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        {/* Section 11: Final CTA Banner */}
        <section className="dc-cta">
          <div className="dc-container">
            <div className="dc-cta-box">
              <h2 className="dc-h2">Ready to edit without limits?</h2>
              <p className="dc-lead">
                Get CapCut Pro for Android and Windows PC for a one-time {priceLabel}.
              </p>
              <button
                type="button"
                onClick={handleBuyNow}
                disabled={isCheckingOut}
                className="dc-btn dc-btn-primary"
              >
                {isCheckingOut ? "OPENING CHECKOUT..." : `GET ACCESS — ${priceLabel}`}
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Section 12: Footer */}
      <footer className="dc-footer">
        <div className="dc-footer-inner">
          <Link href="/" aria-label="GrabNext Home">
            <GrabNextBrandMark />
          </Link>

          <div className="dc-foot-links">
            <Link href="/privacy">Privacy Policy</Link>
            <Link href="/terms">Terms</Link>
            <Link href="/refund">Refund Policy</Link>
            <Link href="/contact">Contact</Link>
          </div>

          <span className="dc-copy">© {currentYear} GrabNext. All rights reserved.</span>
        </div>
      </footer>

      {/* Floating WhatsApp Support Button */}
      <a
        href={WHATSAPP_SUPPORT_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp Support"
        className="dc-wa-float"
      >
        <span className="dc-wa-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
            <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
          </svg>
          <span className="dc-wa-dot" aria-hidden="true" />
        </span>
        <span className="dc-wa-text">
          <span className="dc-wa-sub">Need Help?</span>
          <span className="dc-wa-main">WhatsApp Support</span>
        </span>
      </a>

      {/* Review Screenshot Lightbox */}
      {reviewIdx !== null && (
        <div
          className="fixed inset-0 z-[9999] bg-slate-950/92 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setReviewIdx(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Customer review preview"
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              setReviewIdx(null)
            }}
            className="absolute top-4 right-4 h-10 w-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center"
            aria-label="Close review preview"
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

          <img
            src={reviewShots[reviewIdx].src}
            onError={(e) => {
              const target = e.currentTarget
              if (!target.dataset.fallback) {
                target.dataset.fallback = "1"
                target.src = reviewShots[reviewIdx].fallback
              }
            }}
            alt={reviewShots[reviewIdx].alt}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[88vh] max-w-[92vw] rounded-2xl border border-white/15 shadow-2xl object-contain"
          />
        </div>
      )}

      {/* Admin-Controlled Discount Popup (synced with /products/capcut) */}
      {liveProduct.enableDiscountPopup && (
        <ProductDiscountPopup
          product={liveProduct}
          isOpen={showDiscountPopup}
          onClose={() => setShowDiscountPopup(false)}
          onClaim={handleClaimDiscount}
        />
      )}
    </div>
  )
}
