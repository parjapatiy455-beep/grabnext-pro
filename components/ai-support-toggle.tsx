"use client"

import { useState, useEffect } from "react"
import { usePathname } from "next/navigation"
import { Bot, Sparkles, X } from "lucide-react"
import { useCart } from "@/contexts/cart-context"
import { SupportChatClient } from "@/components/support-chat-client"

export function AISupportToggle() {
  const pathname = usePathname()
  const { isDrawerOpen } = useCart()
  const [isOpen, setIsOpen] = useState(false)
  const [pulse, setPulse] = useState(false)

  useEffect(() => {
    const interval = setInterval(() => {
      setPulse(true)
      setTimeout(() => setPulse(false), 1200)
    }, 9000)
    return () => clearInterval(interval)
  }, [])

  // Hide on admin panel, dedicated /support page, or when cart drawer is open
  if (
    pathname?.startsWith("/admin") ||
    pathname?.startsWith("/support") ||
    isDrawerOpen
  ) {
    return null
  }

  return (
    <>
      {/* Popup Mini AI Support Chat Window */}
      {isOpen && (
        <div
          className="fixed bottom-[76px] md:bottom-24 right-3 md:right-5 z-[9999] flex flex-col"
          style={{
            width: "min(400px, calc(100vw - 24px))",
            height: "min(560px, calc(100dvh - 110px))",
            animation: "aiPopupIn 0.24s cubic-bezier(0.22, 1, 0.36, 1) forwards",
          }}
        >
          <SupportChatClient variant="widget" onClose={() => setIsOpen(false)} />
        </div>
      )}

      {/* Floating Side AI Support Button (replaces old WhatsApp button) */}
      <div className="gn-global-floating fixed bottom-[72px] md:bottom-5 right-3 md:right-5 z-[9999]">
        <button
          type="button"
          onClick={() => setIsOpen((v) => !v)}
          aria-label={isOpen ? "Close AI Support Chat" : "Need Help? Chat with AI Support"}
          className={`group relative flex items-center bg-gradient-to-r from-slate-900 via-indigo-900 to-violet-800 hover:from-indigo-800 hover:to-violet-700 text-white shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105 active:scale-95 border border-white/25 cursor-pointer ${
            isOpen ? "w-12 h-12 p-0 rounded-full justify-center" : "px-4 py-3 rounded-full gap-2.5"
          } ${pulse && !isOpen ? "ai-support-wiggle" : ""}`}
        >
          {!isOpen && (
            <span className="absolute -inset-1 rounded-full bg-indigo-500/30 animate-pulse pointer-events-none opacity-70" />
          )}

          {isOpen ? (
            <X className="h-5 w-5 text-white relative z-10" />
          ) : (
            <>
              <div className="relative flex items-center justify-center shrink-0 z-10">
                <div className="h-8 w-8 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center shadow-inner">
                  <Bot className="h-4.5 w-4.5 text-white" />
                </div>
                <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 bg-emerald-300 rounded-full border-2 border-slate-900" />
              </div>

              <div className="flex flex-col text-left relative z-10 pr-0.5">
                <span className="text-[10px] font-semibold text-indigo-200 leading-none flex items-center gap-1">
                  <Sparkles className="h-2.5 w-2.5 text-emerald-300" />
                  Need Help?
                </span>
                <span className="text-xs sm:text-sm font-extrabold text-white tracking-wide leading-tight whitespace-nowrap">
                  AI Support Chat
                </span>
              </div>
            </>
          )}
        </button>

        <style jsx global>{`
          @keyframes aiSupportWiggle {
            0% { transform: rotate(0deg) scale(1); }
            25% { transform: rotate(-3deg) scale(1.03); }
            50% { transform: rotate(3deg) scale(1.03); }
            75% { transform: rotate(-1.5deg) scale(1.01); }
            100% { transform: rotate(0deg) scale(1); }
          }
          @keyframes aiPopupIn {
            from { opacity: 0; transform: translateY(14px) scale(0.96); }
            to { opacity: 1; transform: translateY(0) scale(1); }
          }
          .ai-support-wiggle {
            animation: aiSupportWiggle 1.1s ease-in-out;
          }
        `}</style>
      </div>
    </>
  )
}
