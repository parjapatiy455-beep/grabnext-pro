"use client"

import { useState, useEffect } from "react"
import { Zap, Clock, X, ArrowRight, Tag } from "lucide-react"
import { Product } from "@/lib/types"

interface ProductDiscountPopupProps {
  product: Product
  isOpen: boolean
  onClose: () => void
  onClaim: (info: {
    code: string
    type?: "percentage" | "fixed"
    value?: number
    percent?: number
    discountedPrice: number
    savings: number
  }) => void
}

export function ProductDiscountPopup({
  product,
  isOpen,
  onClose,
  onClaim,
}: ProductDiscountPopupProps) {
  const isFixed = product.discountPopupType === "fixed"
  const originalPrice = product.price
  const timerMinutes = Number(product.discountPopupTimerMinutes || 10)

  let savings = 0
  let discountedPrice = originalPrice
  let tagText = ""
  let savingsText = ""
  let defaultHeadline = ""
  let defaultCoupon = "SAVE50"
  let percentValue = 50

  if (isFixed) {
    const fixedAmount = Math.round(Number(product.discountPopupAmount || 0))
    savings = Math.min(originalPrice, fixedAmount)
    discountedPrice = Math.max(1, originalPrice - savings)
    percentValue = originalPrice > 0 ? Math.round((savings / originalPrice) * 100) : 0
    tagText = `Limited Time Deal • Flat ₹${savings} OFF`
    savingsText = `Save ₹${savings} Flat`
    defaultHeadline = `Special Offer: Flat ₹${savings} OFF`
    defaultCoupon = "FLAT" + savings
  } else {
    percentValue = Number(product.discountPopupPercent || 50)
    savings = Math.round(originalPrice * (percentValue / 100))
    discountedPrice = Math.max(1, originalPrice - savings)
    tagText = `Limited Time Deal • Flat ${percentValue}% OFF`
    savingsText = `Save ₹${savings} (${percentValue}% OFF)`
    defaultHeadline = `Special Offer: Flat ${percentValue}% OFF`
    defaultCoupon = "SAVE" + percentValue
  }

  const couponCode = (product.discountPopupCoupon || defaultCoupon).trim().toUpperCase()
  const headline = product.discountPopupHeadline || defaultHeadline

  // Fresh countdown timer on every page load/refresh
  const [timeLeft, setTimeLeft] = useState<number>(timerMinutes * 60)
  const [isClaiming, setIsClaiming] = useState(false)

  useEffect(() => {
    const totalSeconds = timerMinutes * 60
    setTimeLeft(totalSeconds)
    const endTime = Date.now() + totalSeconds * 1000

    const updateTimer = () => {
      const remaining = Math.max(0, Math.floor((endTime - Date.now()) / 1000))
      setTimeLeft(remaining)
    }

    updateTimer()
    const interval = setInterval(updateTimer, 1000)
    return () => clearInterval(interval)
  }, [product?.id, timerMinutes])

  if (!isOpen) return null

  const minutes = Math.floor(timeLeft / 60)
  const seconds = timeLeft % 60

  const handleClaim = () => {
    setIsClaiming(true)
    setTimeout(() => {
      onClaim({
        code: couponCode,
        type: isFixed ? "fixed" : "percentage",
        value: isFixed ? Number(product.discountPopupAmount || 0) : percentValue,
        percent: percentValue,
        discountedPrice,
        savings,
      })
      setIsClaiming(false)
    }, 150)
  }

  // Close modal without silently auto-applying coupon across the session
  const handleCloseOnly = () => {
    onClose()
  }

  const formatPrice = (val: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(val)

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/75 backdrop-blur-xs animate-in fade-in duration-200"
      onClick={handleCloseOnly}
    >
      <div
        className="relative w-full max-w-[340px] sm:max-w-[400px] bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden transform animate-in zoom-in-95 duration-200 flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* GrabNext Brand Gradient Accent Line */}
        <div className="h-1 bg-gradient-to-r from-purple-600 via-pink-500 to-orange-500" />

        {/* Close Button */}
        <button
          onClick={handleCloseOnly}
          className="absolute top-2.5 right-2.5 z-20 h-7 w-7 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-full flex items-center justify-center transition-colors cursor-pointer"
          aria-label="Close"
        >
          <X className="h-3.5 w-3.5" />
        </button>

        <div className="p-4 sm:p-5 space-y-3">
          {/* Header: Clean Tag & Clear English Headline */}
          <div className="space-y-1 pr-7">
            <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-purple-50 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
              <Tag className="h-2.5 w-2.5 text-pink-600 dark:text-pink-400" />
              <span>{tagText}</span>
            </div>

            <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white tracking-tight leading-snug">
              {headline}
            </h2>
          </div>

          {/* Clean 2-Column Deal Box (Pricing + Urgency Timer) */}
          <div className="bg-[#fdfaf6] dark:bg-slate-800/50 rounded-xl border border-purple-200/70 dark:border-slate-700/80 p-3 grid grid-cols-2 gap-3 items-center">
            {/* Column 1: Pricing */}
            <div className="flex flex-col justify-center border-r border-purple-200/70 dark:border-slate-700/80 pr-2.5">
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Regular:</span>
                <span className="text-xs font-semibold text-slate-400 line-through">
                  {formatPrice(originalPrice)}
                </span>
              </div>

              <div className="flex items-baseline gap-1.5 mt-0.5">
                <span className="text-2xl sm:text-3xl font-black bg-clip-text text-transparent bg-gradient-to-r from-purple-600 via-pink-500 to-orange-500 font-mono tracking-tight">
                  {formatPrice(discountedPrice)}
                </span>
              </div>

              <div className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-purple-800 dark:text-purple-200 bg-purple-100/90 dark:bg-purple-950/80 px-2 py-0.5 rounded w-fit">
                <span>{savingsText}</span>
              </div>
            </div>

            {/* Column 2: Urgency Timer */}
            <div className="flex flex-col items-center justify-center">
              <div className="flex items-center gap-1 text-[10px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                <Clock className="h-3 w-3 text-orange-500 shrink-0" />
                <span>Expires In</span>
              </div>

              <div className="flex items-center gap-1">
                <div className="bg-slate-900 text-white dark:bg-black px-2.5 py-1 rounded-lg font-mono text-base sm:text-lg font-bold min-w-[42px] text-center shadow-xs border border-purple-500/30">
                  {String(minutes).padStart(2, "0")}
                  <span className="block text-[7px] text-purple-300 font-sans tracking-wider -mt-0.5 font-semibold">MIN</span>
                </div>
                <span className="text-base font-bold text-purple-400">:</span>
                <div className="bg-slate-900 text-white dark:bg-black px-2.5 py-1 rounded-lg font-mono text-base sm:text-lg font-bold min-w-[42px] text-center shadow-xs border border-purple-500/30">
                  {String(seconds).padStart(2, "0")}
                  <span className="block text-[7px] text-purple-300 font-sans tracking-wider -mt-0.5 font-semibold">SEC</span>
                </div>
              </div>

              <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium mt-1 text-center leading-tight">
                Limited time offer
              </span>
            </div>
          </div>

          {/* Primary CTA Button */}
          <div>
            <button
              onClick={handleClaim}
              disabled={isClaiming}
              className="w-full flex items-center justify-center gap-2 py-2.5 sm:py-3 px-4 rounded-xl font-bold text-white text-sm sm:text-base bg-gradient-to-r from-purple-600 via-pink-500 to-orange-500 hover:brightness-105 active:scale-[0.99] shadow-lg shadow-purple-500/25 transition-all cursor-pointer disabled:opacity-75"
            >
              <Zap className="h-4 w-4 fill-white shrink-0" />
              <span>
                {isClaiming ? "Applying Discount..." : "Claim Discount"}
              </span>
              <ArrowRight className="h-4 w-4 shrink-0" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
