"use client"
export const runtime = "edge"

import { Suspense } from "react"
import { useSearchParams } from "next/navigation"
import Link from "next/link"
import { StoreHeader } from "@/components/store-header"
import { SupportChatClient } from "@/components/support-chat-client"
import {
  ShieldCheck,
  Zap,
  Headphones,
  Download,
  Mail,
  ArrowRight,
  Loader2,
} from "lucide-react"

function SupportPageInner() {
  const searchParams = useSearchParams()
  const orderId = (searchParams.get("orderId") || searchParams.get("order_id") || "").trim()

  return (
    <div className="min-h-[100dvh] h-[100dvh] flex flex-col bg-gradient-to-br from-slate-50 via-indigo-50/30 to-slate-100 dark:from-slate-950 dark:via-slate-950 dark:to-slate-900">
      <div className="shrink-0">
        <StoreHeader />
      </div>

      <main className="flex-1 min-h-0 w-full max-w-6xl mx-auto px-0 sm:px-4 md:px-6 pt-0 sm:pt-5 pb-[64px] md:pb-5 flex flex-col lg:flex-row gap-0 sm:gap-5">
        {/* Desktop Side Help Panel */}
        <aside className="hidden lg:flex w-80 shrink-0 flex-col gap-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/80 dark:border-emerald-800 px-3 py-1 rounded-full">
              <Zap className="h-3 w-3" /> 24/7 On-Site Help
            </div>

            <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight leading-snug">
              GrabNext AI Support Center
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Get instant answers for download links, order status, payments, and setup — directly here. If needed, our human team joins the exact same chat.
            </p>

            <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-start gap-3">
                <div className="h-9 w-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <Zap className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900 dark:text-white">Instant AI Replies</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">English, Hinglish &amp; Hindi supported</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="h-9 w-9 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                  <Headphones className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900 dark:text-white">Human Team Backup</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">Admin can reply right inside this thread</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="h-9 w-9 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                  <ShieldCheck className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900 dark:text-white">Safe &amp; Private</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">No external app redirect needed</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-2.5">
            <p className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
              Quick Links
            </p>
            <Link
              href="/dashboard/downloads"
              className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors"
            >
              <span className="flex items-center gap-2">
                <Download className="h-4 w-4 text-indigo-500" />
                My Downloads
              </span>
              <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
            </Link>
            <Link
              href="/dashboard"
              className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors"
            >
              <span className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-500" />
                My Orders &amp; Receipts
              </span>
              <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
            </Link>
            <a
              href="mailto:support@grabnext.com"
              className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors"
            >
              <span className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-slate-500" />
                support@grabnext.com
              </span>
              <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
            </a>
          </div>
        </aside>

        {/* Main Full-Height Responsive Chat Area */}
        <section className="flex-1 min-h-0 flex flex-col">
          <SupportChatClient variant="page" initialOrderId={orderId} />
        </section>
      </main>
    </div>
  )
}

export default function SupportPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
          <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
        </div>
      }
    >
      <SupportPageInner />
    </Suspense>
  )
}
