"use client"

import { useState, useEffect } from "react"
import { usePathname } from "next/navigation"
import { MessageCircle, X } from "lucide-react"
import { useCart } from "@/contexts/cart-context"
import { SupportChatClient } from "@/components/support-chat-client"

export function AISupportToggle() {
  const pathname = usePathname()
  const { isDrawerOpen } = useCart()
  const [isOpen, setIsOpen] = useState(false)
  const [wiggle, setWiggle] = useState(false)

  useEffect(() => {
    const interval = setInterval(() => {
      setWiggle(true)
      setTimeout(() => setWiggle(false), 1200)
    }, 9000)
    return () => clearInterval(interval)
  }, [])

  // Hide on admin panel, dedicated /support page, product pages, landing funnels with sticky bottom Buy bars, or when cart drawer is open
  if (
    pathname?.startsWith("/admin") ||
    pathname?.startsWith("/support") ||
    pathname?.startsWith("/products") ||
    pathname?.startsWith("/software") ||
    pathname?.startsWith("/ai-reel-system") ||
    pathname?.startsWith("/capcut-pro") ||
    pathname?.startsWith("/capcut-prp") ||
    pathname?.startsWith("/pro") ||
    pathname?.startsWith("/editing") ||
    pathname === "/cp" ||
    pathname?.startsWith("/cp/") ||
    pathname === "/claude-skill" ||
    pathname?.startsWith("/claude-skill/") ||
    isDrawerOpen
  ) {
    return null
  }

  return (
    <>
      {/* Popup Chat Window */}
      {isOpen && (
        <div
          className="fixed bottom-[132px] md:bottom-[86px] right-3 md:right-5 z-[9999] flex flex-col"
          style={{
            width: "min(385px, calc(100vw - 24px))",
            height: "min(560px, calc(100dvh - 150px))",
            animation: "aiChatPopIn 0.22s cubic-bezier(0.22, 1, 0.36, 1) forwards",
          }}
        >
          <SupportChatClient variant="widget" onClose={() => setIsOpen(false)} />
        </div>
      )}

      {/* Floating Side Button — styled identically to classic WhatsApp support pill */}
      <div className="gn-global-floating fixed bottom-[72px] md:bottom-5 right-3 md:right-5 z-[9999]">
        <button
          type="button"
          onClick={() => setIsOpen((v) => !v)}
          aria-label={isOpen ? "Close Support Chat" : "Need Help? Chat With Us"}
          className={`group relative flex items-center bg-[#25D366] hover:bg-[#20ba59] text-white shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105 active:scale-95 border border-white/30 cursor-pointer ${
            isOpen
              ? "w-13 h-13 p-0 rounded-full justify-center"
              : "px-4 py-3 rounded-full gap-3"
          } ${wiggle && !isOpen ? "wa-ai-wiggle" : ""}`}
        >
          {/* Soft Breathing Glow Ring */}
          {!isOpen && (
            <span className="absolute -inset-1 rounded-full bg-[#25D366]/35 animate-pulse pointer-events-none opacity-65" />
          )}

          {isOpen ? (
            <X className="w-6 h-6 text-white relative z-10" />
          ) : (
            <>
              {/* Clean Chat Icon with Online Dot */}
              <div className="relative flex items-center justify-center shrink-0 z-10">
                <MessageCircle className="w-7 h-7 fill-white text-white drop-shadow" />
                <span className="absolute -top-0.5 -right-0.5 h-3 w-3 bg-emerald-200 rounded-full border-2 border-[#25D366]" />
              </div>

              {/* Two-line Label */}
              <div className="flex flex-col text-left relative z-10">
                <span className="text-xs font-semibold text-white/95 leading-none">Need Help?</span>
                <span className="text-sm font-extrabold text-white tracking-wide leading-tight whitespace-nowrap">
                  Chat with AI
                </span>
              </div>
            </>
          )}
        </button>

        <style jsx global>{`
          @keyframes waAiWiggle {
            0% { transform: rotate(0deg) scale(1); }
            25% { transform: rotate(-4deg) scale(1.03); }
            50% { transform: rotate(4deg) scale(1.03); }
            75% { transform: rotate(-2deg) scale(1.01); }
            100% { transform: rotate(0deg) scale(1); }
          }
          @keyframes aiChatPopIn {
            from { opacity: 0; transform: translateY(14px) scale(0.96); }
            to { opacity: 1; transform: translateY(0) scale(1); }
          }
          .wa-ai-wiggle {
            animation: waAiWiggle 1.2s ease-in-out;
          }
        `}</style>
      </div>
    </>
  )
}
