"use client"
export const runtime = "edge"

import { Suspense } from "react"
import { useSearchParams } from "next/navigation"
import { StoreHeader } from "@/components/store-header"
import { SupportChatClient } from "@/components/support-chat-client"
import { Loader2 } from "lucide-react"

function SupportPageInner() {
  const searchParams = useSearchParams()
  const orderId = (searchParams.get("orderId") || searchParams.get("order_id") || "").trim()

  return (
    <div className="min-h-[100dvh] h-[100dvh] flex flex-col bg-[#e7e5df] dark:bg-[#0c1317]">
      <div className="hidden sm:block shrink-0">
        <StoreHeader />
      </div>

      {/* Mobile: full-screen native chat feel; Desktop: centered sleek chat app frame */}
      <main className="flex-1 min-h-0 w-full max-w-4xl mx-auto sm:px-4 sm:py-5 pb-[60px] md:pb-5 flex flex-col">
        <SupportChatClient variant="page" initialOrderId={orderId} />
      </main>
    </div>
  )
}

export default function SupportPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#efeae2] dark:bg-[#0b141a]">
          <Loader2 className="h-8 w-8 animate-spin text-[#00a884]" />
        </div>
      }
    >
      <SupportPageInner />
    </Suspense>
  )
}
