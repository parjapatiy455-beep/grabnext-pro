"use client"

import React, { useState, useEffect, useRef, useCallback } from "react"
import Link from "next/link"
import {
  Send,
  Bot,
  User,
  Headphones,
  Sparkles,
  RefreshCw,
  Maximize2,
  X,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Package,
  ShieldCheck,
  Clock,
  Loader2,
  MessageSquarePlus,
} from "lucide-react"
import { useAuth } from "@/contexts/auth-context"

export const SUPPORT_CONV_ID_KEY = "grabnext_support_conv_id"
export const SUPPORT_TOKEN_KEY = "grabnext_support_session_token"

export interface SupportMessage {
  id: string
  conversation_id?: string
  sender: "user" | "ai" | "admin"
  content: string
  created_at: number
}

interface ConversationMeta {
  id: string
  visitorName?: string | null
  visitorEmail?: string | null
  orderId?: string | null
  status: "open" | "waiting_admin" | "resolved"
  aiEnabled: boolean
}

const QUICK_TOPICS = [
  { label: "Download link nahi mila", text: "Mera payment ho gaya hai but download link nahi mila. Please help!" },
  { label: "Order pending issue", text: "Mera order abhi tak pending show ho raha hai, payment complete ho chuka hai." },
  { label: "Installation help", text: "Mujhe product download aur install karne me help chahiye." },
  { label: "Refund / Billing", text: "Mujhe refund ya billing ke baare me puchna hai." },
]

function renderFormattedContent(text: string) {
  const lines = String(text || "").split("\n")
  return lines.map((line, lineIdx) => {
    const parts: React.ReactNode[] = []
    // Match **bold**, *italic*, https:// links, or /dashboard/downloads paths
    const regex = /(\*\*[^*]+\*\*|\*[^*\n]+\*|https?:\/\/[^\s)]+|\/dashboard\/downloads|\/products\/[a-zA-Z0-9_-]+)/g
    let lastIdx = 0
    let match: RegExpExecArray | null
    let keyIdx = 0

    while ((match = regex.exec(line)) !== null) {
      if (match.index > lastIdx) {
        parts.push(line.slice(lastIdx, match.index))
      }
      const token = match[0]
      if (token.startsWith("**") && token.endsWith("**")) {
        parts.push(
          <strong key={`b-${lineIdx}-${keyIdx++}`} className="font-bold">
            {token.slice(2, -2)}
          </strong>
        )
      } else if (token.startsWith("*") && token.endsWith("*")) {
        parts.push(
          <em key={`i-${lineIdx}-${keyIdx++}`} className="italic">
            {token.slice(1, -1)}
          </em>
        )
      } else if (token.startsWith("http://") || token.startsWith("https://")) {
        parts.push(
          <a
            key={`a-${lineIdx}-${keyIdx++}`}
            href={token}
            target="_blank"
            rel="noopener noreferrer"
            className="underline font-medium break-all hover:opacity-80"
          >
            {token}
          </a>
        )
      } else if (token.startsWith("/")) {
        parts.push(
          <Link
            key={`l-${lineIdx}-${keyIdx++}`}
            href={token}
            className="underline font-semibold hover:opacity-80"
          >
            {token}
          </Link>
        )
      }
      lastIdx = regex.lastIndex
    }

    if (lastIdx < line.length) {
      parts.push(line.slice(lastIdx))
    }

    return (
      <React.Fragment key={`line-${lineIdx}`}>
        {parts.length > 0 ? parts : null}
        {lineIdx < lines.length - 1 && <br />}
      </React.Fragment>
    )
  })
}

function formatMessageTime(ts: number) {
  try {
    return new Date(ts).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    })
  } catch {
    return ""
  }
}

interface SupportChatClientProps {
  variant?: "page" | "widget"
  initialOrderId?: string
  onClose?: () => void
}

export function SupportChatClient({
  variant = "page",
  initialOrderId = "",
  onClose,
}: SupportChatClientProps) {
  const { user } = useAuth()
  const isWidget = variant === "widget"

  const [botName, setBotName] = useState("GrabNext AI Support")
  const [welcomeMessage, setWelcomeMessage] = useState(
    "Hi! 👋 Welcome to GrabNext Support. I can help you with downloads, orders, payments, and setup right here. How can I help you today?"
  )
  const [globalAiEnabled, setGlobalAiEnabled] = useState(true)

  const [conversationId, setConversationId] = useState<string>("")
  const [sessionToken, setSessionToken] = useState<string>("")
  const [convMeta, setConvMeta] = useState<ConversationMeta | null>(null)
  const [messages, setMessages] = useState<SupportMessage[]>([])

  const [input, setInput] = useState("")
  const [sending, setSending] = useState(false)
  const [initializing, setInitializing] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [showContextForm, setShowContextForm] = useState(Boolean(initialOrderId))
  const [visitorName, setVisitorName] = useState("")
  const [visitorEmail, setVisitorEmail] = useState("")
  const [orderId, setOrderId] = useState(initialOrderId)
  const [savingContext, setSavingContext] = useState(false)

  const messagesEndRef = useRef<HTMLDivElement>(null)
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const isUserNearBottomRef = useRef(true)

  // Prefill from logged-in user
  useEffect(() => {
    if (user?.displayName && !visitorName) setVisitorName(user.displayName)
    if (user?.email && !visitorEmail) setVisitorEmail(user.email)
  }, [user, visitorName, visitorEmail])

  useEffect(() => {
    if (initialOrderId) {
      setOrderId(initialOrderId)
      setShowContextForm(true)
    }
  }, [initialOrderId])

  // Load config & existing session
  useEffect(() => {
    let active = true

    const init = async () => {
      try {
        const cfgRes = await fetch("/api/support/config", { cache: "no-store" })
        if (cfgRes.ok) {
          const cfg = await cfgRes.json()
          if (active) {
            if (cfg.botName) setBotName(cfg.botName)
            if (cfg.welcomeMessage) setWelcomeMessage(cfg.welcomeMessage)
            if (typeof cfg.aiEnabled === "boolean") setGlobalAiEnabled(cfg.aiEnabled)
          }
        }
      } catch {}

      try {
        const savedId = localStorage.getItem(SUPPORT_CONV_ID_KEY) || ""
        const savedToken = localStorage.getItem(SUPPORT_TOKEN_KEY) || ""
        if (savedId && savedToken) {
          const convRes = await fetch(
            `/api/support/conversations?id=${encodeURIComponent(savedId)}&token=${encodeURIComponent(savedToken)}`,
            { cache: "no-store" }
          )
          if (convRes.ok) {
            const data = await convRes.json()
            if (active && data.conversation) {
              setConversationId(savedId)
              setSessionToken(savedToken)
              setConvMeta(data.conversation)
              setMessages(Array.isArray(data.messages) ? data.messages : [])
              if (data.conversation.visitorName) setVisitorName(data.conversation.visitorName)
              if (data.conversation.visitorEmail) setVisitorEmail(data.conversation.visitorEmail)
              if (data.conversation.orderId && !initialOrderId) setOrderId(data.conversation.orderId)
              setInitializing(false)
              return
            }
          } else if (convRes.status === 404 || convRes.status === 403) {
            localStorage.removeItem(SUPPORT_CONV_ID_KEY)
            localStorage.removeItem(SUPPORT_TOKEN_KEY)
          }
        }
      } catch {}

      if (active) {
        setInitializing(false)
      }
    }

    init()
    return () => {
      active = false
    }
  }, [initialOrderId])

  // Poll for live manual admin replies every 4 seconds
  useEffect(() => {
    if (!conversationId || !sessionToken) return

    const interval = setInterval(async () => {
      if (document.hidden || sending) return
      try {
        const res = await fetch(
          `/api/support/conversations?id=${encodeURIComponent(conversationId)}&token=${encodeURIComponent(sessionToken)}`,
          { cache: "no-store" }
        )
        if (!res.ok) return
        const data = await res.json()
        if (data.conversation) setConvMeta(data.conversation)
        if (Array.isArray(data.messages)) {
          setMessages((prev) => {
            if (prev.length !== data.messages.length) return data.messages
            const prevLast = prev[prev.length - 1]?.id
            const nextLast = data.messages[data.messages.length - 1]?.id
            return prevLast === nextLast ? prev : data.messages
          })
        }
      } catch {}
    }, 4000)

    return () => clearInterval(interval)
  }, [conversationId, sessionToken, sending])

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (isUserNearBottomRef.current) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
    }
  }, [messages, sending])

  const handleScroll = () => {
    const el = scrollContainerRef.current
    if (!el) return
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight
    isUserNearBottomRef.current = distanceFromBottom < 120
  }

  const handleSend = useCallback(
    async (textOverride?: string) => {
      const content = (textOverride ?? input).trim()
      if (!content || sending) return

      setError(null)
      setSending(true)
      isUserNearBottomRef.current = true
      if (!textOverride) setInput("")

      const tempId = `temp-${Date.now()}`
      const optimisticMsg: SupportMessage = {
        id: tempId,
        sender: "user",
        content,
        created_at: Date.now(),
      }
      setMessages((prev) => [...prev, optimisticMsg])

      try {
        const res = await fetch("/api/support/messages", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            conversationId: conversationId || undefined,
            sessionToken: sessionToken || undefined,
            content,
            visitorName: visitorName.trim() || undefined,
            visitorEmail: visitorEmail.trim() || undefined,
            orderId: orderId.trim() || undefined,
          }),
        })

        const data = await res.json()
        if (!res.ok) {
          throw new Error(data.error || "Could not send message")
        }

        if (data.conversationId && data.sessionToken) {
          setConversationId(data.conversationId)
          setSessionToken(data.sessionToken)
          try {
            localStorage.setItem(SUPPORT_CONV_ID_KEY, data.conversationId)
            localStorage.setItem(SUPPORT_TOKEN_KEY, data.sessionToken)
          } catch {}
        }

        if (data.conversation) {
          setConvMeta(data.conversation)
        }

        setMessages((prev) => {
          const withoutTemp = prev.filter((m) => m.id !== tempId)
          const next = [...withoutTemp]
          if (data.userMessage) next.push(data.userMessage)
          if (data.aiMessage) next.push(data.aiMessage)
          return next
        })
      } catch (err: any) {
        setError(err?.message || "Connection issue. Please try again.")
        setMessages((prev) => prev.filter((m) => m.id !== tempId))
        if (!textOverride) setInput(content)
      } finally {
        setSending(false)
        setTimeout(() => inputRef.current?.focus(), 60)
      }
    },
    [input, sending, conversationId, sessionToken, visitorName, visitorEmail, orderId]
  )

  const handleSaveContext = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!conversationId || !sessionToken) {
      setShowContextForm(false)
      return
    }
    setSavingContext(true)
    try {
      const res = await fetch("/api/support/conversations", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conversationId,
          sessionToken,
          visitorName: visitorName.trim(),
          visitorEmail: visitorEmail.trim(),
          orderId: orderId.trim(),
        }),
      })
      if (res.ok) {
        const data = await res.json()
        if (data.conversation) setConvMeta(data.conversation)
        setShowContextForm(false)
      }
    } finally {
      setSavingContext(false)
    }
  }

  const handleNewChat = () => {
    try {
      localStorage.removeItem(SUPPORT_CONV_ID_KEY)
      localStorage.removeItem(SUPPORT_TOKEN_KEY)
    } catch {}
    setConversationId("")
    setSessionToken("")
    setConvMeta(null)
    setMessages([])
    setError(null)
    setInput("")
  }

  const isHumanMode = convMeta && !convMeta.aiEnabled
  const isResolved = convMeta?.status === "resolved"

  const displayedMessages: SupportMessage[] =
    messages.length > 0
      ? messages
      : [
          {
            id: "welcome-local",
            sender: "ai",
            content: welcomeMessage,
            created_at: Date.now(),
          },
        ]

  return (
    <div
      className={
        isWidget
          ? "flex flex-col h-full bg-white dark:bg-slate-950 rounded-2xl overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-800"
          : "flex flex-col flex-1 min-h-0 bg-white dark:bg-slate-900 rounded-none sm:rounded-3xl border-y sm:border border-slate-200/80 dark:border-slate-800 shadow-none sm:shadow-xl overflow-hidden"
      }
    >
      {/* Top Chat Header */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white px-4 py-3.5 flex items-center justify-between gap-2 shrink-0 border-b border-white/10">
        <div className="flex items-center gap-3 min-w-0">
          <div className="relative shrink-0">
            <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/20">
              {isHumanMode ? (
                <Headphones className="h-5 w-5 text-white" />
              ) : (
                <Bot className="h-5 w-5 text-white" />
              )}
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-emerald-400 border-2 border-slate-900" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="font-bold text-sm sm:text-base truncate leading-tight">
                {isHumanMode ? "Human Support Agent" : botName}
              </h2>
              {!isWidget && (
                <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 px-2 py-0.5 rounded-full">
                  <Sparkles className="h-2.5 w-2.5" /> Live AI
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-300 flex items-center gap-1.5 mt-0.5">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
              <span className="truncate">
                {isResolved
                  ? "Marked resolved — reply anytime to reopen"
                  : isHumanMode
                  ? "Support team active in this chat"
                  : globalAiEnabled
                  ? "Instant AI replies • Human team on standby"
                  : "Our support team will reply right here"}
              </span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {messages.length > 0 && (
            <button
              type="button"
              onClick={handleNewChat}
              title="Start new chat"
              className="h-8 px-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-[11px] font-semibold flex items-center gap-1 transition-colors cursor-pointer"
            >
              <MessageSquarePlus className="h-3.5 w-3.5" />
              <span className={isWidget ? "sr-only" : "hidden sm:inline"}>New Chat</span>
            </button>
          )}
          {isWidget && (
            <>
              <Link
                href={orderId ? `/support?orderId=${encodeURIComponent(orderId)}` : "/support"}
                onClick={onClose}
                title="Open full support page"
                className="h-8 w-8 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
              >
                <Maximize2 className="h-3.5 w-3.5" />
              </Link>
              {onClose && (
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close chat"
                  className="h-8 w-8 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {/* Collapsible Order / Contact Details Bar */}
      <div className="bg-slate-50 dark:bg-slate-900/90 border-b border-slate-200/80 dark:border-slate-800 shrink-0">
        <button
          type="button"
          onClick={() => setShowContextForm((v) => !v)}
          className="w-full px-4 py-2 flex items-center justify-between text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-1.5 truncate">
            <Package className="h-3.5 w-3.5 text-indigo-500 shrink-0" />
            {orderId || visitorEmail ? (
              <span className="truncate">
                Attached: {orderId ? `Order ${orderId}` : ""}{orderId && visitorEmail ? " • " : ""}{visitorEmail || ""}
              </span>
            ) : (
              <span>Add Order ID / Email for faster resolution (optional)</span>
            )}
          </span>
          {showContextForm ? (
            <ChevronUp className="h-3.5 w-3.5 shrink-0" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5 shrink-0" />
          )}
        </button>

        {showContextForm && (
          <form
            onSubmit={handleSaveContext}
            className="px-4 pb-3 pt-1 grid grid-cols-1 sm:grid-cols-3 gap-2 border-t border-slate-200/60 dark:border-slate-800"
          >
            <input
              type="text"
              value={visitorName}
              onChange={(e) => setVisitorName(e.target.value)}
              placeholder="Your Name"
              className="h-9 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
            />
            <input
              type="email"
              value={visitorEmail}
              onChange={(e) => setVisitorEmail(e.target.value)}
              placeholder="Order Email"
              className="h-9 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
            />
            <div className="flex gap-1.5">
              <input
                type="text"
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
                placeholder="Order ID (ORD-...)"
                className="flex-1 min-w-0 h-9 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              />
              <button
                type="submit"
                disabled={savingContext}
                className="h-9 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shrink-0 cursor-pointer disabled:opacity-60"
              >
                {savingContext ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Save"}
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Status banners */}
      {isHumanMode && (
        <div className="px-4 py-2 bg-amber-50 dark:bg-amber-950/40 border-b border-amber-200/80 dark:border-amber-800/60 text-[11px] font-medium text-amber-800 dark:text-amber-200 flex items-center gap-2 shrink-0">
          <Headphones className="h-3.5 w-3.5 shrink-0" />
          <span>A human support specialist has joined this conversation. Replies appear here live.</span>
        </div>
      )}

      {isResolved && (
        <div className="px-4 py-2 bg-emerald-50 dark:bg-emerald-950/40 border-b border-emerald-200/80 dark:border-emerald-800/60 text-[11px] font-medium text-emerald-800 dark:text-emerald-200 flex items-center gap-2 shrink-0">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
          <span>This issue was marked resolved. Send a message below anytime to reopen it.</span>
        </div>
      )}

      {/* Messages Area */}
      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto px-3 sm:px-5 py-4 space-y-4 bg-gradient-to-b from-slate-50/70 to-white dark:from-slate-950 dark:to-slate-900 min-h-0"
      >
        {initializing ? (
          <div className="h-full flex flex-col items-center justify-center gap-2 text-slate-400 py-10">
            <Loader2 className="h-6 w-6 animate-spin text-indigo-500" />
            <span className="text-xs font-medium">Loading your support chat...</span>
          </div>
        ) : (
          <>
            {displayedMessages.map((msg) => {
              const isUser = msg.sender === "user"
              const isAdmin = msg.sender === "admin"
              return (
                <div
                  key={msg.id}
                  className={`flex items-end gap-2.5 ${isUser ? "justify-end" : "justify-start"}`}
                >
                  {!isUser && (
                    <div
                      className={`h-8 w-8 rounded-xl flex items-center justify-center shrink-0 mb-1 shadow-sm ${
                        isAdmin
                          ? "bg-gradient-to-br from-amber-500 to-orange-600 text-white"
                          : "bg-gradient-to-br from-emerald-500 to-teal-600 text-white"
                      }`}
                    >
                      {isAdmin ? <Headphones className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                    </div>
                  )}

                  <div className={`max-w-[85%] sm:max-w-[75%] flex flex-col ${isUser ? "items-end" : "items-start"}`}>
                    <div className="flex items-center gap-1.5 mb-1 px-1">
                      <span
                        className={`text-[10px] font-bold uppercase tracking-wider ${
                          isUser
                            ? "text-indigo-600 dark:text-indigo-400"
                            : isAdmin
                            ? "text-amber-600 dark:text-amber-400"
                            : "text-emerald-600 dark:text-emerald-400"
                        }`}
                      >
                        {isUser ? "You" : isAdmin ? "Support Team" : botName}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {formatMessageTime(msg.created_at)}
                      </span>
                    </div>

                    <div
                      className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed shadow-xs break-words ${
                        isUser
                          ? "bg-gradient-to-br from-indigo-600 to-violet-600 text-white rounded-br-sm"
                          : isAdmin
                          ? "bg-amber-50 dark:bg-amber-950/50 text-slate-900 dark:text-amber-50 border border-amber-200 dark:border-amber-800/70 rounded-bl-sm"
                          : "bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200/80 dark:border-slate-700 rounded-bl-sm"
                      }`}
                    >
                      {renderFormattedContent(msg.content)}
                    </div>
                  </div>

                  {isUser && (
                    <div className="h-8 w-8 rounded-xl bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center shrink-0 mb-1">
                      <User className="h-4 w-4" />
                    </div>
                  )}
                </div>
              )
            })}

            {sending && (
              <div className="flex items-end gap-2.5 justify-start">
                <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shrink-0 mb-1 shadow-sm">
                  <Bot className="h-4 w-4" />
                </div>
                <div className="bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 rounded-2xl rounded-bl-sm px-4 py-3 shadow-xs">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-emerald-500 animate-bounce [animation-delay:0ms]" />
                    <span className="h-2 w-2 rounded-full bg-emerald-500 animate-bounce [animation-delay:150ms]" />
                    <span className="h-2 w-2 rounded-full bg-emerald-500 animate-bounce [animation-delay:300ms]" />
                  </div>
                </div>
              </div>
            )}

            {/* Quick Issue Starter Chips when conversation is fresh */}
            {messages.length === 0 && !sending && (
              <div className="pt-2">
                <p className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 mb-2 px-1">
                  Quick help topics:
                </p>
                <div className="flex flex-wrap gap-2">
                  {QUICK_TOPICS.map((topic) => (
                    <button
                      key={topic.label}
                      type="button"
                      onClick={() => handleSend(topic.text)}
                      className="text-xs font-semibold px-3 py-1.5 rounded-full bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50/50 dark:hover:bg-indigo-950/30 transition-all cursor-pointer shadow-2xs"
                    >
                      {topic.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {error && (
              <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-xs text-red-700 dark:text-red-300 flex items-center justify-between gap-2">
                <span>{error}</span>
                <button
                  type="button"
                  onClick={() => setError(null)}
                  className="text-red-500 hover:text-red-700 font-bold cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* Composer */}
      <div className="p-3 sm:p-4 bg-white dark:bg-slate-900 border-t border-slate-200/80 dark:border-slate-800 shrink-0">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            handleSend()
          }}
          className="flex items-end gap-2"
        >
          <textarea
            ref={inputRef}
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault()
                handleSend()
              }
            }}
            placeholder="Describe your issue (English, Hinglish, or Hindi)..."
            className="flex-1 resize-none max-h-28 min-h-[44px] py-2.5 px-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 transition-all"
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            aria-label="Send message"
            className="h-11 w-11 rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 disabled:opacity-40 disabled:cursor-not-allowed text-white flex items-center justify-center shrink-0 shadow-md transition-all active:scale-95 cursor-pointer"
          >
            {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </button>
        </form>

        <div className="flex items-center justify-between mt-2 px-1 text-[10px] text-slate-400">
          <span className="flex items-center gap-1">
            <ShieldCheck className="h-3 w-3 text-emerald-500" />
            Private on-site support chat
          </span>
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            Auto-saves &amp; updates live
          </span>
        </div>
      </div>
    </div>
  )
}
