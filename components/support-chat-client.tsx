"use client"

import React, { useState, useEffect, useRef, useCallback } from "react"
import Link from "next/link"
import {
  Send,
  Paperclip,
  Bot,
  Headphones,
  CheckCheck,
  Maximize2,
  X,
  UserRound,
  RotateCcw,
  Loader2,
  CheckCircle2,
  Image as ImageIcon,
  AlertCircle,
} from "lucide-react"
import { useAuth } from "@/contexts/auth-context"

export const SUPPORT_CONV_ID_KEY = "grabnext_support_conv_id"
export const SUPPORT_TOKEN_KEY = "grabnext_support_session_token"

export interface SupportMessage {
  id: string
  conversation_id?: string
  sender: "user" | "ai" | "admin"
  content: string
  attachment_url?: string | null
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

const QUICK_REPLIES = [
  "Download link nahi mila",
  "Payment done, order pending",
  "Installation help chahiye",
  "Refund / Billing query",
]

// Compress screenshots client-side so uploads are fast & lightweight on mobile
async function compressImageToFile(file: File): Promise<File> {
  if (!file.type.startsWith("image/")) return file
  return new Promise((resolve) => {
    const img = new Image()
    const objUrl = URL.createObjectURL(file)
    img.onload = () => {
      URL.revokeObjectURL(objUrl)
      const maxDim = 1280
      let { width, height } = img
      if (width > maxDim || height > maxDim) {
        if (width >= height) {
          height = Math.round((height * maxDim) / width)
          width = maxDim
        } else {
          width = Math.round((width * maxDim) / height)
          height = maxDim
        }
      }
      const canvas = document.createElement("canvas")
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext("2d")
      if (!ctx) {
        resolve(file)
        return
      }
      ctx.drawImage(img, 0, 0, width, height)
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            resolve(file)
            return
          }
          const compressed = new File([blob], file.name.replace(/\.[^.]+$/, "") + ".jpg", {
            type: "image/jpeg",
          })
          resolve(compressed.size < file.size ? compressed : file)
        },
        "image/jpeg",
        0.78
      )
    }
    img.onerror = () => {
      URL.revokeObjectURL(objUrl)
      resolve(file)
    }
    img.src = objUrl
  })
}

function renderFormattedText(text: string) {
  const lines = String(text || "").split("\n")
  return lines.map((line, lineIdx) => {
    const parts: React.ReactNode[] = []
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
          <strong key={`b-${lineIdx}-${keyIdx++}`} className="font-semibold">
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
            className="text-[#027eb5] dark:text-[#53bdeb] underline break-all"
          >
            {token}
          </a>
        )
      } else if (token.startsWith("/")) {
        parts.push(
          <Link
            key={`l-${lineIdx}-${keyIdx++}`}
            href={token}
            className="text-[#027eb5] dark:text-[#53bdeb] underline font-medium"
          >
            {token}
          </Link>
        )
      }
      lastIdx = regex.lastIndex
    }
    if (lastIdx < line.length) parts.push(line.slice(lastIdx))
    return (
      <React.Fragment key={`ln-${lineIdx}`}>
        {parts}
        {lineIdx < lines.length - 1 && <br />}
      </React.Fragment>
    )
  })
}

function formatTime(ts: number) {
  try {
    return new Date(ts).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    })
  } catch {
    return ""
  }
}

function formatDateLabel(ts: number) {
  try {
    const d = new Date(ts)
    const today = new Date()
    if (d.toDateString() === today.toDateString()) return "Today"
    const yesterday = new Date(Date.now() - 86400000)
    if (d.toDateString() === yesterday.toDateString()) return "Yesterday"
    return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
  } catch {
    return "Today"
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

  const [botName, setBotName] = useState("GrabNext Support")
  const [welcomeMessage, setWelcomeMessage] = useState(
    "Hello! 👋 How can I help you today? You can ask about your order, download links, payment, or setup — right here."
  )
  const [globalAiEnabled, setGlobalAiEnabled] = useState(true)

  const [conversationId, setConversationId] = useState("")
  const [sessionToken, setSessionToken] = useState("")
  const [convMeta, setConvMeta] = useState<ConversationMeta | null>(null)
  const [messages, setMessages] = useState<SupportMessage[]>([])

  const [input, setInput] = useState("")
  const [sending, setSending] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [pendingAttachment, setPendingAttachment] = useState<string | null>(null)
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null)
  const [initializing, setInitializing] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [showProfilePanel, setShowProfilePanel] = useState(Boolean(initialOrderId))
  const [visitorName, setVisitorName] = useState("")
  const [visitorEmail, setVisitorEmail] = useState("")
  const [orderId, setOrderId] = useState(initialOrderId)
  const [savingInfo, setSavingInfo] = useState(false)

  const endRef = useRef<HTMLDivElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const nearBottomRef = useRef(true)

  useEffect(() => {
    if (user?.displayName && !visitorName) setVisitorName(user.displayName)
    if (user?.email && !visitorEmail) setVisitorEmail(user.email)
  }, [user, visitorName, visitorEmail])

  useEffect(() => {
    if (initialOrderId) {
      setOrderId(initialOrderId)
      setShowProfilePanel(true)
    }
  }, [initialOrderId])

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
          const res = await fetch(
            `/api/support/conversations?id=${encodeURIComponent(savedId)}&token=${encodeURIComponent(savedToken)}`,
            { cache: "no-store" }
          )
          if (res.ok) {
            const data = await res.json()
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
          } else if (res.status === 403 || res.status === 404) {
            localStorage.removeItem(SUPPORT_CONV_ID_KEY)
            localStorage.removeItem(SUPPORT_TOKEN_KEY)
          }
        }
      } catch {}

      if (active) setInitializing(false)
    }
    init()
    return () => {
      active = false
    }
  }, [initialOrderId])

  // Track latest message timestamp for low-read delta polling
  const lastMsgTsRef = useRef<number>(0)
  const lastActivityRef = useRef<number>(Date.now())

  useEffect(() => {
    const last = messages[messages.length - 1]
    if (last?.created_at && last.created_at > lastMsgTsRef.current) {
      lastMsgTsRef.current = last.created_at
    }
  }, [messages])

  // Smart delta polling (every 10s, pauses on resolved/hidden/idle >15m)
  useEffect(() => {
    if (!conversationId || !sessionToken) return
    if (convMeta?.status === "resolved") return

    const iv = setInterval(async () => {
      if (document.hidden || sending) return
      if (Date.now() - lastActivityRef.current > 15 * 60_000) return
      try {
        const afterParam = lastMsgTsRef.current > 0 ? `&after=${lastMsgTsRef.current}` : ""
        const res = await fetch(
          `/api/support/conversations?id=${encodeURIComponent(conversationId)}&token=${encodeURIComponent(sessionToken)}${afterParam}`,
          { cache: "no-store" }
        )
        if (!res.ok) return
        const data = await res.json()
        if (data.conversation) setConvMeta(data.conversation)
        if (Array.isArray(data.messages) && data.messages.length > 0) {
          lastActivityRef.current = Date.now()
          if (data.delta) {
            setMessages((prev) => {
              const seen = new Set(prev.map((m) => m.id))
              const additions = data.messages.filter((m: SupportMessage) => !seen.has(m.id))
              return additions.length > 0 ? [...prev, ...additions] : prev
            })
          } else {
            setMessages(data.messages)
          }
        }
      } catch {}
    }, 10000)
    return () => clearInterval(iv)
  }, [conversationId, sessionToken, sending, convMeta?.status])

  useEffect(() => {
    if (nearBottomRef.current) {
      endRef.current?.scrollIntoView({ behavior: "smooth" })
    }
  }, [messages, sending])

  const handleScroll = () => {
    const el = scrollRef.current
    if (!el) return
    nearBottomRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 120
  }

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawFile = e.target.files?.[0]
    e.target.value = ""
    if (!rawFile) return
    if (!rawFile.type.startsWith("image/")) {
      setError("Please select an image screenshot (JPG, PNG, or WebP).")
      return
    }
    setError(null)
    setUploading(true)
    try {
      const file = await compressImageToFile(rawFile)
      const fd = new FormData()
      fd.append("file", file)
      const res = await fetch("/api/support/upload", { method: "POST", body: fd })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Screenshot upload failed")
      setPendingAttachment(data.url)
    } catch (err: any) {
      setError(err?.message || "Could not upload image.")
    } finally {
      setUploading(false)
    }
  }

  const handleSend = useCallback(
    async (overrideText?: string) => {
      const text = (overrideText ?? input).trim()
      const attachmentUrl = overrideText ? null : pendingAttachment
      if ((!text && !attachmentUrl) || sending) return

      setError(null)
      setSending(true)
      lastActivityRef.current = Date.now()
      nearBottomRef.current = true
      if (!overrideText) {
        setInput("")
        setPendingAttachment(null)
      }

      const tempId = `temp-${Date.now()}`
      setMessages((prev) => [
        ...prev,
        {
          id: tempId,
          sender: "user",
          content: text || "Shared a screenshot",
          attachment_url: attachmentUrl,
          created_at: Date.now(),
        },
      ])

      try {
        const res = await fetch("/api/support/messages", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            conversationId: conversationId || undefined,
            sessionToken: sessionToken || undefined,
            content: text,
            attachmentUrl: attachmentUrl || undefined,
            visitorName: visitorName.trim() || undefined,
            visitorEmail: visitorEmail.trim() || undefined,
            orderId: orderId.trim() || undefined,
          }),
        })
        const data = await res.json()
        if (!res.ok) throw new Error(data.error || "Message failed to send")

        if (data.conversationId && data.sessionToken) {
          setConversationId(data.conversationId)
          setSessionToken(data.sessionToken)
          try {
            localStorage.setItem(SUPPORT_CONV_ID_KEY, data.conversationId)
            localStorage.setItem(SUPPORT_TOKEN_KEY, data.sessionToken)
          } catch {}
        }
        if (data.conversation) setConvMeta(data.conversation)

        setMessages((prev) => {
          const rest = prev.filter((m) => m.id !== tempId)
          const next = [...rest]
          if (data.userMessage) next.push(data.userMessage)
          if (data.aiMessage) next.push(data.aiMessage)
          return next
        })
      } catch (err: any) {
        setError(err?.message || "Connection error. Please try again.")
        setMessages((prev) => prev.filter((m) => m.id !== tempId))
        if (!overrideText) {
          setInput(text)
          if (attachmentUrl) setPendingAttachment(attachmentUrl)
        }
      } finally {
        setSending(false)
        setTimeout(() => inputRef.current?.focus(), 60)
      }
    },
    [input, pendingAttachment, sending, conversationId, sessionToken, visitorName, visitorEmail, orderId]
  )

  const handleSaveInfo = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!conversationId || !sessionToken) {
      setShowProfilePanel(false)
      return
    }
    setSavingInfo(true)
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
        setShowProfilePanel(false)
      }
    } finally {
      setSavingInfo(false)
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
    setPendingAttachment(null)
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
            id: "welcome-msg",
            sender: "ai",
            content: welcomeMessage,
            created_at: Date.now(),
          },
        ]

  return (
    <div
      className={
        isWidget
          ? "flex flex-col h-full rounded-2xl overflow-hidden shadow-2xl border border-black/10 dark:border-white/10 bg-[#efeae2] dark:bg-[#0b141a]"
          : "flex flex-col flex-1 min-h-0 overflow-hidden bg-[#efeae2] dark:bg-[#0b141a] sm:rounded-2xl sm:border sm:border-black/10 sm:dark:border-white/10 sm:shadow-xl"
      }
    >
      {/* WhatsApp-grade Emerald Header */}
      <div className="bg-[#075e54] dark:bg-[#202c33] text-white px-3.5 py-2.5 flex items-center justify-between gap-2 shrink-0 shadow-sm z-10">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="relative shrink-0">
            <div className="h-10 w-10 rounded-full bg-[#25D366] flex items-center justify-center shadow-inner">
              {isHumanMode ? (
                <Headphones className="h-5 w-5 text-white" />
              ) : (
                <Bot className="h-5 w-5 text-white" />
              )}
            </div>
            <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-[#25D366] border-2 border-[#075e54] dark:border-[#202c33]" />
          </div>

          <div className="min-w-0 leading-tight">
            <p className="font-semibold text-[15px] truncate">
              {isHumanMode ? "Support Specialist" : botName}
            </p>
            <p className="text-[11px] text-emerald-100/90 dark:text-[#8696a0] truncate mt-0.5">
              {sending
                ? "typing..."
                : isHumanMode
                ? "Online • Human agent active"
                : isResolved
                ? "Resolved • Message to reopen"
                : globalAiEnabled
                ? "Online • Replies instantly"
                : "Online • Team replies shortly"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setShowProfilePanel((v) => !v)}
            title="Add Order ID / Email"
            className={`h-8 w-8 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
              showProfilePanel || orderId
                ? "bg-white/25 text-white"
                : "hover:bg-white/15 text-white/90"
            }`}
          >
            <UserRound className="h-4 w-4" />
          </button>

          {messages.length > 0 && (
            <button
              type="button"
              onClick={handleNewChat}
              title="New Chat"
              className="h-8 w-8 rounded-full hover:bg-white/15 text-white/90 flex items-center justify-center transition-colors cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          )}

          {isWidget && (
            <>
              <Link
                href={orderId ? `/support?orderId=${encodeURIComponent(orderId)}` : "/support"}
                onClick={onClose}
                title="Open full chat"
                className="h-8 w-8 rounded-full hover:bg-white/15 text-white/90 flex items-center justify-center transition-colors"
              >
                <Maximize2 className="h-4 w-4" />
              </Link>
              {onClose && (
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close chat"
                  className="h-8 w-8 rounded-full hover:bg-white/15 text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {/* Optional Compact Order Details Drawer */}
      {showProfilePanel && (
        <form
          onSubmit={handleSaveInfo}
          className="bg-[#f0f2f5] dark:bg-[#111b21] border-b border-black/10 dark:border-white/10 px-3 py-2.5 grid grid-cols-1 sm:grid-cols-3 gap-2 shrink-0"
        >
          <input
            type="text"
            value={visitorName}
            onChange={(e) => setVisitorName(e.target.value)}
            placeholder="Your name"
            className="h-8 px-3 rounded-lg bg-white dark:bg-[#2a3942] border border-black/10 dark:border-white/10 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#00a884]"
          />
          <input
            type="email"
            value={visitorEmail}
            onChange={(e) => setVisitorEmail(e.target.value)}
            placeholder="Order email"
            className="h-8 px-3 rounded-lg bg-white dark:bg-[#2a3942] border border-black/10 dark:border-white/10 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#00a884]"
          />
          <div className="flex gap-1.5">
            <input
              type="text"
              value={orderId}
              onChange={(e) => setOrderId(e.target.value)}
              placeholder="Order ID (ORD-...)"
              className="flex-1 min-w-0 h-8 px-3 rounded-lg bg-white dark:bg-[#2a3942] border border-black/10 dark:border-white/10 text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:border-[#00a884]"
            />
            <button
              type="submit"
              disabled={savingInfo}
              className="h-8 px-3 rounded-lg bg-[#00a884] hover:bg-[#008f70] text-white text-xs font-semibold shrink-0 cursor-pointer"
            >
              {savingInfo ? "..." : "Save"}
            </button>
          </div>
        </form>
      )}

      {/* Subtle Messenger Wallpaper Messages Area */}
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto px-3 sm:px-5 py-3 space-y-1.5 min-h-0 relative"
        style={{
          backgroundImage:
            "radial-gradient(rgba(11,20,26,0.06) 1px, transparent 1px)",
          backgroundSize: "18px 18px",
        }}
      >
        {initializing ? (
          <div className="h-full flex flex-col items-center justify-center gap-2 text-slate-500">
            <Loader2 className="h-6 w-6 animate-spin text-[#00a884]" />
            <span className="text-xs font-medium">Starting chat...</span>
          </div>
        ) : (
          <>
            {/* Date pill */}
            <div className="flex justify-center my-2">
              <span className="bg-white/90 dark:bg-[#182229] text-slate-600 dark:text-[#8696a0] text-[11px] font-medium px-3 py-1 rounded-lg shadow-xs">
                {formatDateLabel(displayedMessages[0]?.created_at || Date.now())}
              </span>
            </div>

            {/* Status notice */}
            {isHumanMode && (
              <div className="flex justify-center my-1.5">
                <span className="bg-[#fff5c4] dark:bg-[#2a2f1d] text-[#5c4a00] dark:text-[#ffd279] text-[11px] font-medium px-3 py-1 rounded-lg shadow-xs flex items-center gap-1.5">
                  <Headphones className="h-3 w-3" />
                  Human support agent joined this chat
                </span>
              </div>
            )}

            {isResolved && (
              <div className="flex justify-center my-1.5">
                <span className="bg-[#d9fdd3] dark:bg-[#103529] text-[#14532d] dark:text-[#a7f3d0] text-[11px] font-medium px-3 py-1 rounded-lg shadow-xs flex items-center gap-1.5">
                  <CheckCircle2 className="h-3 w-3" />
                  Marked resolved — send a message to reopen
                </span>
              </div>
            )}

            {/* Message Bubbles */}
            {displayedMessages.map((msg) => {
              const isUser = msg.sender === "user"
              const isAdmin = msg.sender === "admin"
              return (
                <div
                  key={msg.id}
                  className={`flex ${isUser ? "justify-end" : "justify-start"} mb-1`}
                >
                  <div
                    className={`relative max-w-[84%] sm:max-w-[74%] px-3 py-2 text-[13.5px] leading-[1.42] shadow-[0_1px_1.5px_rgba(11,20,26,0.13)] break-words ${
                      isUser
                        ? "bg-[#d9fdd3] dark:bg-[#005c4b] text-[#111b21] dark:text-[#e9edef] rounded-lg rounded-tr-none"
                        : "bg-white dark:bg-[#202c33] text-[#111b21] dark:text-[#e9edef] rounded-lg rounded-tl-none"
                    }`}
                  >
                    {/* Tiny corner label for human agent replies */}
                    {isAdmin && (
                      <div className="text-[10px] font-bold text-[#008069] dark:text-[#25D366] mb-0.5 flex items-center gap-1">
                        <Headphones className="h-3 w-3" />
                        Support Team
                      </div>
                    )}

                    {/* Image Attachment */}
                    {msg.attachment_url && (
                      <button
                        type="button"
                        onClick={() => setLightboxUrl(msg.attachment_url || null)}
                        className="block mb-1.5 rounded-md overflow-hidden border border-black/5 cursor-zoom-in"
                      >
                        <img
                          src={msg.attachment_url}
                          alt="Uploaded screenshot"
                          className="max-h-56 w-auto object-cover"
                        />
                      </button>
                    )}

                    <div className="pr-14">{renderFormattedText(msg.content)}</div>

                    {/* Inline messenger-style timestamp + ticks */}
                    <div className="flex items-center justify-end gap-1 -mt-3.5 text-[10px] text-[#667781] dark:text-[#8696a0] select-none">
                      <span>{formatTime(msg.created_at)}</span>
                      {isUser && (
                        <CheckCheck className="h-3.5 w-3.5 text-[#53bdeb]" />
                      )}
                    </div>
                  </div>
                </div>
              )
            })}

            {/* Typing indicator bubble */}
            {sending && (
              <div className="flex justify-start mb-1">
                <div className="bg-white dark:bg-[#202c33] rounded-lg rounded-tl-none px-3.5 py-2.5 shadow-[0_1px_1.5px_rgba(11,20,26,0.13)] flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-[#8696a0] animate-bounce [animation-delay:0ms]" />
                  <span className="h-2 w-2 rounded-full bg-[#8696a0] animate-bounce [animation-delay:160ms]" />
                  <span className="h-2 w-2 rounded-full bg-[#8696a0] animate-bounce [animation-delay:320ms]" />
                </div>
              </div>
            )}

            {/* Quick Reply Chips (only before first message) */}
            {messages.length === 0 && !sending && (
              <div className="pt-2 pb-1 flex flex-wrap gap-1.5">
                {QUICK_REPLIES.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => handleSend(q)}
                    className="text-xs font-medium px-3 py-1.5 rounded-full bg-white dark:bg-[#202c33] text-[#008069] dark:text-[#25D366] border border-[#00a884]/30 hover:bg-[#e7f8f3] dark:hover:bg-[#1a332e] shadow-xs transition-colors cursor-pointer"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}

            {error && (
              <div className="flex justify-center my-2">
                <div className="bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-xs px-3 py-1.5 rounded-lg flex items-center gap-1.5 shadow-xs">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{error}</span>
                  <button
                    type="button"
                    onClick={() => setError(null)}
                    className="ml-1 font-bold hover:opacity-70 cursor-pointer"
                  >
                    ×
                  </button>
                </div>
              </div>
            )}

            <div ref={endRef} />
          </>
        )}
      </div>

      {/* Pending Screenshot Preview Strip */}
      {pendingAttachment && (
        <div className="bg-[#f0f2f5] dark:bg-[#111b21] px-3 py-2 border-t border-black/10 dark:border-white/10 flex items-center gap-2.5 shrink-0">
          <img
            src={pendingAttachment}
            alt="Preview"
            className="h-12 w-12 rounded-lg object-cover border border-black/10"
          />
          <div className="flex-1 min-w-0 text-xs text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
            <ImageIcon className="h-3.5 w-3.5 text-[#00a884] shrink-0" />
            <span className="truncate font-medium">Screenshot attached — add note or send</span>
          </div>
          <button
            type="button"
            onClick={() => setPendingAttachment(null)}
            className="h-7 w-7 rounded-full hover:bg-black/10 dark:hover:bg-white/10 flex items-center justify-center cursor-pointer"
          >
            <X className="h-4 w-4 text-slate-500" />
          </button>
        </div>
      )}

      {/* Messenger-style Bottom Composer */}
      <div className="bg-[#f0f2f5] dark:bg-[#202c33] px-2.5 py-2 flex items-end gap-2 shrink-0 border-t border-black/5 dark:border-white/5">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFileChange}
          className="hidden"
        />
        <button
          type="button"
          disabled={uploading || sending}
          onClick={() => fileInputRef.current?.click()}
          title="Attach payment or error screenshot"
          className="h-10 w-10 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-[#54656f] dark:text-[#8696a0] flex items-center justify-center shrink-0 transition-colors cursor-pointer disabled:opacity-50"
        >
          {uploading ? <Loader2 className="h-5 w-5 animate-spin text-[#00a884]" /> : <Paperclip className="h-5 w-5" />}
        </button>

        <div className="flex-1 bg-white dark:bg-[#2a3942] rounded-3xl px-4 py-2 flex items-center shadow-xs min-h-[42px]">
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
            placeholder="Type a message..."
            className="w-full resize-none max-h-24 bg-transparent text-[14px] text-[#111b21] dark:text-[#e9edef] placeholder:text-[#667781] dark:placeholder:text-[#8696a0] focus:outline-none leading-snug"
          />
        </div>

        <button
          type="button"
          disabled={sending || uploading || (!input.trim() && !pendingAttachment)}
          onClick={() => handleSend()}
          aria-label="Send message"
          className="h-10 w-10 rounded-full bg-[#00a884] hover:bg-[#008f70] disabled:opacity-45 disabled:cursor-not-allowed text-white flex items-center justify-center shrink-0 shadow-sm transition-all active:scale-95 cursor-pointer"
        >
          {sending ? <Loader2 className="h-4.5 w-4.5 animate-spin" /> : <Send className="h-4.5 w-4.5 ml-0.5" />}
        </button>
      </div>

      {/* Screenshot Lightbox */}
      {lightboxUrl && (
        <div
          onClick={() => setLightboxUrl(null)}
          className="fixed inset-0 z-[10000] bg-black/85 flex items-center justify-center p-4"
        >
          <button
            type="button"
            onClick={() => setLightboxUrl(null)}
            className="absolute top-4 right-4 h-10 w-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
          >
            <X className="h-6 w-6" />
          </button>
          <img
            src={lightboxUrl}
            alt="Screenshot preview"
            className="max-w-full max-h-[88vh] rounded-lg object-contain shadow-2xl"
          />
        </div>
      )}
    </div>
  )
}
