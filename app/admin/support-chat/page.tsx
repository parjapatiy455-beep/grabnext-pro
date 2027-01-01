"use client"
export const runtime = "edge"

import { useState, useEffect, useCallback, useRef } from "react"
import Link from "next/link"
import {
  Headphones,
  Bot,
  Send,
  Search,
  RefreshCw,
  Trash2,
  CheckCircle2,
  Clock,
  MessageSquare,
  Sparkles,
  Settings,
  Save,
  RotateCcw,
  ArrowLeft,
  User,
  Mail,
  Package,
  Loader2,
  AlertCircle,
  ExternalLink,
  Play,
  Cpu,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { toast } from "@/hooks/use-toast"

interface ConvSummary {
  id: string
  userId: string | null
  visitorName: string | null
  visitorEmail: string | null
  orderId: string | null
  status: "open" | "waiting_admin" | "resolved"
  aiEnabled: boolean
  unreadByAdmin: number
  lastMessagePreview: string
  lastMessageSender: "user" | "ai" | "admin"
  lastMessageAt: number
  createdAt: number
  messageCount?: number
}

interface ChatMessage {
  id: string
  conversation_id: string
  sender: "user" | "ai" | "admin"
  content: string
  model?: string | null
  attachment_url?: string | null
  created_at: number
}

interface SupportStats {
  total: number
  open: number
  waiting: number
  resolved: number
  unread: number
}

const NVIDIA_MODELS = [
  { id: "", label: "Use default from AI Settings" },
  { id: "minimaxai/minimax-m1-40k", label: "MiniMax M1 (40K)" },
  { id: "minimaxai/minimax-m1", label: "MiniMax M1" },
  { id: "deepseek-ai/deepseek-v4-pro", label: "DeepSeek V4 Pro" },
  { id: "deepseek-ai/deepseek-r1", label: "DeepSeek R1" },
  { id: "meta/llama-3.3-70b-instruct", label: "Llama 3.3 70B Instruct" },
  { id: "meta/llama-3.1-8b-instruct", label: "Llama 3.1 8B Instruct" },
  { id: "mistralai/mistral-7b-instruct-v0.3", label: "Mistral 7B Instruct" },
  { id: "google/gemma-3-27b-it", label: "Gemma 3 27B IT" },
  { id: "nvidia/llama-3.1-nemotron-70b-instruct", label: "Nemotron 70B Instruct" },
  { id: "custom", label: "Custom NVIDIA Model ID" },
]

function formatRelative(ts: number) {
  if (!ts) return ""
  const diff = Date.now() - ts
  const min = Math.floor(diff / 60000)
  if (min < 1) return "just now"
  if (min < 60) return `${min}m ago`
  const hr = Math.floor(min / 60)
  if (hr < 24) return `${hr}h ago`
  return new Date(ts).toLocaleDateString("en-IN", { day: "numeric", month: "short" })
}

function formatTime(ts: number) {
  try {
    return new Date(ts).toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    })
  } catch {
    return ""
  }
}

export default function AdminSupportChatPage() {
  const [activeTab, setActiveTab] = useState<"inbox" | "settings">("inbox")

  // Inbox state
  const [conversations, setConversations] = useState<ConvSummary[]>([])
  const [stats, setStats] = useState<SupportStats>({ total: 0, open: 0, waiting: 0, resolved: 0, unread: 0 })
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [searchQuery, setSearchQuery] = useState("")
  const [loadingList, setLoadingList] = useState(true)

  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [activeConv, setActiveConv] = useState<ConvSummary | null>(null)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [loadingThread, setLoadingThread] = useState(false)

  const [replyText, setReplyText] = useState("")
  const [pauseAiOnReply, setPauseAiOnReply] = useState(true)
  const [sendingReply, setSendingReply] = useState(false)
  const [generatingAi, setGeneratingAi] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Settings state
  const [loadingSettings, setLoadingSettings] = useState(true)
  const [savingSettings, setSavingSettings] = useState(false)
  const [supportAiEnabled, setSupportAiEnabled] = useState(true)
  const [botName, setBotName] = useState("GrabNext AI Support")
  const [welcomeMessage, setWelcomeMessage] = useState("")
  const [systemPrompt, setSystemPrompt] = useState("")
  const [defaultPrompt, setDefaultPrompt] = useState("")
  const [defaultWelcome, setDefaultWelcome] = useState("")
  const [modelSelection, setModelSelection] = useState("")
  const [customModel, setCustomModel] = useState("")
  const [temperature, setTemperature] = useState(0.6)
  const [maxTokens, setMaxTokens] = useState(700)
  const [nvidiaConfigured, setNvidiaConfigured] = useState(false)
  const [nvidiaDefaultModel, setNvidiaDefaultModel] = useState("")
  const [geminiFallback, setGeminiFallback] = useState(false)

  // Prompt test sandbox
  const [testInput, setTestInput] = useState("Mera payment ho gaya but download link nahi mila, please help!")
  const [testingPrompt, setTestingPrompt] = useState(false)
  const [testOutput, setTestOutput] = useState<{ ok: boolean; reply: string; model?: string; provider?: string; error?: string } | null>(null)

  const loadConversations = useCallback(
    async (silent = false) => {
      if (!silent) setLoadingList(true)
      try {
        const params = new URLSearchParams()
        if (statusFilter && statusFilter !== "all") params.set("status", statusFilter)
        if (searchQuery.trim()) params.set("q", searchQuery.trim())
        const res = await fetch(`/api/admin/support/conversations?${params.toString()}`, {
          cache: "no-store",
        })
        if (!res.ok) return
        const data = await res.json()
        setConversations(Array.isArray(data.conversations) ? data.conversations : [])
        if (data.stats) setStats(data.stats)
      } finally {
        if (!silent) setLoadingList(false)
      }
    },
    [statusFilter, searchQuery]
  )

  const lastMsgTsRef = useRef<number>(0)

  useEffect(() => {
    const last = messages[messages.length - 1]
    if (last?.created_at && last.created_at > lastMsgTsRef.current) {
      lastMsgTsRef.current = last.created_at
    }
  }, [messages])

  const loadThread = useCallback(async (id: string, silent = false) => {
    if (!silent) {
      setLoadingThread(true)
      lastMsgTsRef.current = 0
    }
    try {
      const afterParam = silent && lastMsgTsRef.current > 0 ? `?after=${lastMsgTsRef.current}` : ""
      const res = await fetch(`/api/admin/support/conversations/${encodeURIComponent(id)}${afterParam}`, {
        cache: "no-store",
      })
      if (!res.ok) return
      const data = await res.json()
      if (data.conversation) setActiveConv(data.conversation)
      if (Array.isArray(data.messages)) {
        if (silent && data.delta) {
          if (data.messages.length > 0) {
            setMessages((prev) => {
              const seen = new Set(prev.map((m) => m.id))
              const additions = data.messages.filter((m: ChatMessage) => !seen.has(m.id))
              return additions.length > 0 ? [...prev, ...additions] : prev
            })
          }
        } else {
          setMessages(data.messages)
        }
      }
      if (!silent) {
        setConversations((prev) =>
          prev.map((c) => (c.id === id ? { ...c, unreadByAdmin: 0 } : c))
        )
      }
    } finally {
      if (!silent) setLoadingThread(false)
    }
  }, [])

  const loadSettings = useCallback(async () => {
    setLoadingSettings(true)
    try {
      const res = await fetch("/api/admin/support/settings", { cache: "no-store" })
      if (!res.ok) return
      const data = await res.json()
      setSupportAiEnabled(data.support_ai_enabled !== false)
      setBotName(data.support_ai_bot_name || "GrabNext AI Support")
      setWelcomeMessage(data.support_ai_welcome_message || "")
      setSystemPrompt(data.support_ai_system_prompt || "")
      setDefaultPrompt(data.default_system_prompt || "")
      setDefaultWelcome(data.default_welcome_message || "")
      setTemperature(Number(data.support_ai_temperature ?? 0.6))
      setMaxTokens(Number(data.support_ai_max_tokens ?? 700))
      setNvidiaConfigured(Boolean(data.nvidia_api_key_configured))
      setNvidiaDefaultModel(data.nvidia_default_model || "")
      setGeminiFallback(Boolean(data.gemini_fallback_configured))

      const savedModel = String(data.support_ai_nvidia_model || "")
      if (!savedModel) {
        setModelSelection("")
        setCustomModel("")
      } else if (NVIDIA_MODELS.some((m) => m.id === savedModel)) {
        setModelSelection(savedModel)
        setCustomModel("")
      } else {
        setModelSelection("custom")
        setCustomModel(savedModel)
      }
    } finally {
      setLoadingSettings(false)
    }
  }, [])

  useEffect(() => {
    loadConversations()
  }, [loadConversations])

  useEffect(() => {
    loadSettings()
  }, [loadSettings])

  // Auto-refresh conversations & active thread (delta) every 12s to minimize D1 reads
  useEffect(() => {
    const iv = setInterval(() => {
      if (document.hidden || activeTab !== "inbox") return
      loadConversations(true)
      if (selectedId && !sendingReply && !generatingAi) {
        loadThread(selectedId, true)
      }
    }, 12000)
    return () => clearInterval(iv)
  }, [activeTab, selectedId, loadConversations, loadThread, sendingReply, generatingAi])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages.length, selectedId])

  const handleSelectConv = (id: string) => {
    setSelectedId(id)
    loadThread(id)
  }

  const handleSendManualReply = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedId || !replyText.trim() || sendingReply) return
    setSendingReply(true)
    try {
      const res = await fetch(`/api/admin/support/conversations/${encodeURIComponent(selectedId)}/reply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: replyText.trim(),
          pauseAi: pauseAiOnReply,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Failed to send reply")
      setReplyText("")
      if (data.message) setMessages((prev) => [...prev, data.message])
      if (typeof data.aiEnabled === "boolean") {
        setActiveConv((prev) => (prev ? { ...prev, aiEnabled: data.aiEnabled } : prev))
      }
      loadConversations(true)
      toast({
        title: "Reply sent!",
        description: pauseAiOnReply ? "AI auto-reply paused for this chat." : "Visible to the user live.",
      })
    } catch (err: any) {
      toast({ title: "Reply failed", description: err.message, variant: "destructive" })
    } finally {
      setSendingReply(false)
    }
  }

  const handleGenerateAiReply = async () => {
    if (!selectedId || generatingAi) return
    setGeneratingAi(true)
    try {
      const res = await fetch(`/api/admin/support/conversations/${encodeURIComponent(selectedId)}/reply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ generateAiReply: true }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "AI reply failed")
      if (data.message) setMessages((prev) => [...prev, data.message])
      loadConversations(true)
      toast({
        title: data.aiOk ? "AI reply sent!" : "Fallback reply sent",
        description: data.aiOk ? `Powered by ${data.provider?.toUpperCase()} (${data.model})` : data.error,
        variant: data.aiOk ? "default" : "destructive",
      })
    } catch (err: any) {
      toast({ title: "AI reply failed", description: err.message, variant: "destructive" })
    } finally {
      setGeneratingAi(false)
    }
  }

  const handleToggleConvAi = async () => {
    if (!activeConv) return
    const next = !activeConv.aiEnabled
    const res = await fetch(`/api/admin/support/conversations/${encodeURIComponent(activeConv.id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ aiEnabled: next }),
    })
    if (res.ok) {
      setActiveConv((prev) => (prev ? { ...prev, aiEnabled: next } : prev))
      setConversations((prev) =>
        prev.map((c) => (c.id === activeConv.id ? { ...c, aiEnabled: next } : c))
      )
      toast({
        title: next ? "AI Auto-Reply Resumed" : "AI Paused (Manual Takeover)",
        description: next ? "AI will answer new user messages automatically." : "Only you will reply in this chat.",
      })
    }
  }

  const handleUpdateStatus = async (status: "open" | "waiting_admin" | "resolved") => {
    if (!activeConv) return
    const res = await fetch(`/api/admin/support/conversations/${encodeURIComponent(activeConv.id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    })
    if (res.ok) {
      setActiveConv((prev) => (prev ? { ...prev, status } : prev))
      loadConversations(true)
      toast({ title: `Status updated to ${status.replace("_", " ")}` })
    }
  }

  const handleDeleteConv = async (id: string) => {
    if (!confirm("Delete this entire conversation permanently?")) return
    const res = await fetch(`/api/admin/support/conversations/${encodeURIComponent(id)}`, {
      method: "DELETE",
    })
    if (res.ok) {
      if (selectedId === id) {
        setSelectedId(null)
        setActiveConv(null)
        setMessages([])
      }
      loadConversations(true)
      toast({ title: "Conversation deleted" })
    }
  }

  const handleSaveSettings = async () => {
    setSavingSettings(true)
    try {
      const effectiveOverride = modelSelection === "custom" ? customModel.trim() : modelSelection
      const res = await fetch("/api/admin/support/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          support_ai_enabled: supportAiEnabled,
          support_ai_bot_name: botName.trim(),
          support_ai_welcome_message: welcomeMessage.trim(),
          support_ai_system_prompt: systemPrompt.trim(),
          support_ai_nvidia_model: effectiveOverride,
          support_ai_temperature: temperature,
          support_ai_max_tokens: maxTokens,
        }),
      })
      if (!res.ok) throw new Error("Failed to save settings")
      toast({ title: "AI Support settings saved!", description: "Changes apply immediately to new replies." })
    } catch (err: any) {
      toast({ title: "Save failed", description: err.message, variant: "destructive" })
    } finally {
      setSavingSettings(false)
    }
  }

  const handleTestPrompt = async () => {
    if (!testInput.trim()) return
    setTestingPrompt(true)
    setTestOutput(null)
    try {
      const effectiveOverride = modelSelection === "custom" ? customModel.trim() : modelSelection
      const res = await fetch("/api/admin/support/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "test",
          testMessage: testInput.trim(),
          support_ai_system_prompt: systemPrompt.trim(),
          support_ai_nvidia_model: effectiveOverride,
          support_ai_temperature: temperature,
          support_ai_max_tokens: maxTokens,
        }),
      })
      const data = await res.json()
      setTestOutput(data)
    } catch (err: any) {
      setTestOutput({ ok: false, reply: "", error: err.message })
    } finally {
      setTestingPrompt(false)
    }
  }

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white flex items-center justify-center shadow-sm">
              <Headphones className="h-5 w-5" />
            </div>
            AI Support Chat
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            View user chats, reply manually, trigger NVIDIA AI replies, and configure your system prompt.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={async () => {
              if (!confirm("Delete resolved chats older than 30 days? Open & waiting chats will be kept safe.")) return
              const res = await fetch("/api/admin/support/cleanup", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ retentionDays: 30 }),
              })
              const data = await res.json()
              if (res.ok) {
                loadConversations(true)
                toast({ title: "Cleanup complete", description: `Removed ${data.deletedConversations || 0} old resolved chat(s).` })
              }
            }}
            className="text-xs font-semibold rounded-xl"
          >
            <Trash2 className="h-3.5 w-3.5 mr-1.5" />
            Clean 30d+ Resolved
          </Button>
          <Link
            href="/support"
            target="_blank"
            className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 transition-colors"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Open Live Chat Page
          </Link>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-0">
        <button
          type="button"
          onClick={() => setActiveTab("inbox")}
          className={`px-4 py-2.5 text-sm font-bold border-b-2 transition-colors flex items-center gap-2 cursor-pointer ${
            activeTab === "inbox"
              ? "border-indigo-600 text-indigo-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <MessageSquare className="h-4 w-4" />
          User Chats
          {stats.unread > 0 && (
            <span className="text-[10px] font-black bg-red-500 text-white px-1.5 py-0.5 rounded-full">
              {stats.unread}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("settings")}
          className={`px-4 py-2.5 text-sm font-bold border-b-2 transition-colors flex items-center gap-2 cursor-pointer ${
            activeTab === "settings"
              ? "border-indigo-600 text-indigo-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Settings className="h-4 w-4" />
          AI Prompt &amp; Settings
        </button>
      </div>

      {/* ────────────────── TAB 1: INBOX ────────────────── */}
      {activeTab === "inbox" && (
        <div className="space-y-4">
          {/* Stats strip */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {[
              { label: "Total Chats", value: stats.total, color: "text-slate-900 bg-white" },
              { label: "Open", value: stats.open, color: "text-indigo-700 bg-indigo-50/70" },
              { label: "Needs Admin", value: stats.waiting, color: "text-amber-700 bg-amber-50/70" },
              { label: "Unread", value: stats.unread, color: "text-red-700 bg-red-50/70" },
              { label: "Resolved", value: stats.resolved, color: "text-emerald-700 bg-emerald-50/70" },
            ].map((s) => (
              <div
                key={s.label}
                className={`rounded-2xl border border-slate-200/80 px-3.5 py-2.5 ${s.color}`}
              >
                <p className="text-[10px] font-bold uppercase tracking-wider opacity-70">{s.label}</p>
                <p className="text-xl font-black mt-0.5">{s.value}</p>
              </div>
            ))}
          </div>

          {/* Master-detail responsive inbox */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12 h-[calc(100vh-280px)] min-h-[520px]">
            {/* Conversation List */}
            <div
              className={`lg:col-span-4 border-r border-slate-200 flex flex-col min-h-0 ${
                selectedId ? "hidden lg:flex" : "flex"
              }`}
            >
              <div className="p-3 border-b border-slate-100 space-y-2 shrink-0">
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <Input
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search name, email, order ID..."
                      className="pl-8 h-9 text-xs rounded-xl"
                    />
                  </div>
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-9 w-9 rounded-xl shrink-0"
                    onClick={() => loadConversations()}
                    title="Refresh"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${loadingList ? "animate-spin" : ""}`} />
                  </Button>
                </div>

                <div className="flex gap-1 overflow-x-auto pb-0.5">
                  {[
                    { key: "all", label: "All" },
                    { key: "unread", label: "Unread" },
                    { key: "waiting_admin", label: "Waiting" },
                    { key: "open", label: "Open" },
                    { key: "resolved", label: "Resolved" },
                  ].map((f) => (
                    <button
                      key={f.key}
                      type="button"
                      onClick={() => setStatusFilter(f.key)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold whitespace-nowrap cursor-pointer transition-colors ${
                        statusFilter === f.key
                          ? "bg-slate-900 text-white"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex-1 overflow-y-auto divide-y divide-slate-100 min-h-0">
                {loadingList && conversations.length === 0 ? (
                  <div className="flex items-center justify-center py-12 text-slate-400 text-xs gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" /> Loading chats...
                  </div>
                ) : conversations.length === 0 ? (
                  <div className="text-center py-12 px-4 text-slate-400 space-y-1">
                    <MessageSquare className="h-7 w-7 mx-auto opacity-40" />
                    <p className="text-xs font-semibold">No support chats yet</p>
                    <p className="text-[11px]">Chats started on /support or the popup button will appear here.</p>
                  </div>
                ) : (
                  conversations.map((conv) => {
                    const isSelected = conv.id === selectedId
                    const displayTitle =
                      conv.visitorName || conv.visitorEmail || conv.orderId || `Visitor #${conv.id.slice(-5)}`
                    return (
                      <button
                        key={conv.id}
                        type="button"
                        onClick={() => handleSelectConv(conv.id)}
                        className={`w-full text-left p-3.5 hover:bg-slate-50 transition-colors cursor-pointer ${
                          isSelected ? "bg-indigo-50/70 border-l-4 border-l-indigo-600" : ""
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="font-bold text-xs text-slate-900 truncate">
                              {displayTitle}
                            </span>
                            {conv.unreadByAdmin > 0 && (
                              <span className="h-4 min-w-[16px] px-1 rounded-full bg-red-500 text-white text-[10px] font-black flex items-center justify-center shrink-0">
                                {conv.unreadByAdmin}
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] text-slate-400 shrink-0">
                            {formatRelative(conv.lastMessageAt)}
                          </span>
                        </div>

                        <p className="text-[11px] text-slate-500 line-clamp-1 mt-1">
                          {conv.lastMessageSender === "user"
                            ? "User: "
                            : conv.lastMessageSender === "admin"
                            ? "You: "
                            : "AI: "}
                          {conv.lastMessagePreview || "(empty)"}
                        </p>

                        <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                          <span
                            className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-full ${
                              conv.status === "resolved"
                                ? "bg-emerald-100 text-emerald-700"
                                : conv.status === "waiting_admin"
                                ? "bg-amber-100 text-amber-700"
                                : "bg-indigo-100 text-indigo-700"
                            }`}
                          >
                            {conv.status === "waiting_admin" ? "Waiting" : conv.status}
                          </span>
                          <span
                            className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${
                              conv.aiEnabled
                                ? "bg-teal-50 text-teal-700 border border-teal-200"
                                : "bg-slate-100 text-slate-600 border border-slate-200"
                            }`}
                          >
                            {conv.aiEnabled ? "AI ON" : "Manual"}
                          </span>
                          {conv.orderId && (
                            <span className="text-[9px] font-mono bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">
                              {conv.orderId}
                            </span>
                          )}
                        </div>
                      </button>
                    )
                  })
                )}
              </div>
            </div>

            {/* Active Conversation Thread */}
            <div
              className={`lg:col-span-8 flex flex-col min-h-0 ${
                selectedId ? "flex" : "hidden lg:flex"
              }`}
            >
              {!selectedId || !activeConv ? (
                <div className="flex-1 flex flex-col items-center justify-center text-slate-400 p-6 text-center gap-2">
                  <div className="h-12 w-12 rounded-2xl bg-slate-100 flex items-center justify-center">
                    <MessageSquare className="h-6 w-6 text-slate-300" />
                  </div>
                  <p className="text-sm font-bold text-slate-600">Select a conversation</p>
                  <p className="text-xs max-w-xs">
                    Click any user chat on the left to inspect messages, take over manually, or trigger an AI reply.
                  </p>
                </div>
              ) : (
                <>
                  {/* Thread Header */}
                  <div className="px-4 py-3 border-b border-slate-200 bg-slate-50/70 flex flex-wrap items-center justify-between gap-2 shrink-0">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <button
                        type="button"
                        onClick={() => setSelectedId(null)}
                        className="lg:hidden h-8 w-8 rounded-lg hover:bg-slate-200 flex items-center justify-center"
                      >
                        <ArrowLeft className="h-4 w-4" />
                      </button>
                      <div className="min-w-0">
                        <p className="font-bold text-sm text-slate-900 truncate">
                          {activeConv.visitorName || activeConv.visitorEmail || `Visitor #${activeConv.id.slice(-5)}`}
                        </p>
                        <div className="flex items-center gap-2 text-[11px] text-slate-500 flex-wrap">
                          {activeConv.visitorEmail && (
                            <span className="flex items-center gap-1">
                              <Mail className="h-3 w-3" /> {activeConv.visitorEmail}
                            </span>
                          )}
                          {activeConv.orderId && (
                            <span className="flex items-center gap-1 font-mono bg-white border border-slate-200 px-1.5 rounded">
                              <Package className="h-3 w-3 text-indigo-500" /> {activeConv.orderId}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      <button
                        type="button"
                        onClick={handleToggleConvAi}
                        className={`text-[11px] font-bold px-2.5 py-1.5 rounded-xl border transition-colors flex items-center gap-1.5 cursor-pointer ${
                          activeConv.aiEnabled
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                            : "bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100"
                        }`}
                      >
                        <Bot className="h-3.5 w-3.5" />
                        {activeConv.aiEnabled ? "AI ON" : "AI Paused"}
                      </button>

                      <select
                        value={activeConv.status}
                        onChange={(e) => handleUpdateStatus(e.target.value as any)}
                        className="text-[11px] font-bold rounded-xl border border-slate-200 bg-white px-2 py-1.5 text-slate-700"
                      >
                        <option value="open">Open</option>
                        <option value="waiting_admin">Waiting Admin</option>
                        <option value="resolved">Resolved</option>
                      </select>

                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-red-500 hover:bg-red-50 hover:text-red-700 rounded-xl"
                        onClick={() => handleDeleteConv(activeConv.id)}
                        title="Delete chat"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  {/* Thread Messages */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/40 min-h-0">
                    {loadingThread ? (
                      <div className="flex items-center justify-center py-12 gap-2 text-xs text-slate-400">
                        <Loader2 className="h-4 w-4 animate-spin" /> Loading messages...
                      </div>
                    ) : (
                      messages.map((m) => {
                        const isUser = m.sender === "user"
                        const isAdmin = m.sender === "admin"
                        return (
                          <div
                            key={m.id}
                            className={`flex gap-2 ${isUser ? "justify-start" : "justify-end"}`}
                          >
                            {isUser && (
                              <div className="h-7 w-7 rounded-lg bg-slate-200 text-slate-700 flex items-center justify-center shrink-0 mt-1">
                                <User className="h-3.5 w-3.5" />
                              </div>
                            )}
                            <div className={`max-w-[82%] flex flex-col ${isUser ? "items-start" : "items-end"}`}>
                              <span className="text-[10px] font-semibold text-slate-400 mb-0.5 px-1">
                                {isUser ? "User" : isAdmin ? "You (Admin)" : `AI (${m.model || "nvidia"})`} •{" "}
                                {formatTime(m.created_at)}
                              </span>
                              <div
                                className={`px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm leading-relaxed whitespace-pre-wrap shadow-2xs ${
                                  isUser
                                    ? "bg-white border border-slate-200 text-slate-800 rounded-tl-sm"
                                    : isAdmin
                                    ? "bg-indigo-600 text-white rounded-tr-sm"
                                    : "bg-emerald-50 border border-emerald-200 text-emerald-950 rounded-tr-sm"
                                }`}
                              >
                                {m.attachment_url && (
                                  <a
                                    href={m.attachment_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="block mb-2 rounded-xl overflow-hidden border border-black/10"
                                  >
                                    <img
                                      src={m.attachment_url}
                                      alt="User attachment"
                                      className="max-h-60 w-auto object-contain bg-slate-100"
                                    />
                                  </a>
                                )}
                                {m.content}
                              </div>
                            </div>
                            {!isUser && (
                              <div
                                className={`h-7 w-7 rounded-lg text-white flex items-center justify-center shrink-0 mt-1 ${
                                  isAdmin ? "bg-indigo-600" : "bg-emerald-600"
                                }`}
                              >
                                {isAdmin ? <Headphones className="h-3.5 w-3.5" /> : <Bot className="h-3.5 w-3.5" />}
                              </div>
                            )}
                          </div>
                        )
                      })
                    )}
                    <div ref={messagesEndRef} />
                  </div>

                  {/* Admin Reply Composer */}
                  <div className="p-3 border-t border-slate-200 bg-white shrink-0 space-y-2">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <label className="flex items-center gap-2 text-[11px] text-slate-600 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={pauseAiOnReply}
                          onChange={(e) => setPauseAiOnReply(e.target.checked)}
                          className="rounded border-slate-300"
                        />
                        Pause AI auto-reply for this chat when I reply manually
                      </label>

                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={generatingAi}
                        onClick={handleGenerateAiReply}
                        className="h-7 text-[11px] font-bold border-emerald-200 text-emerald-700 hover:bg-emerald-50 rounded-lg"
                      >
                        {generatingAi ? (
                          <Loader2 className="h-3 w-3 animate-spin mr-1" />
                        ) : (
                          <Sparkles className="h-3 w-3 mr-1" />
                        )}
                        Reply with AI Now
                      </Button>
                    </div>

                    <form onSubmit={handleSendManualReply} className="flex gap-2 items-end">
                      <Textarea
                        rows={2}
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && !e.shiftKey) {
                            e.preventDefault()
                            handleSendManualReply(e)
                          }
                        }}
                        placeholder="Type your manual reply to this user (Enter to send)..."
                        className="resize-none text-xs sm:text-sm rounded-xl"
                      />
                      <Button
                        type="submit"
                        disabled={sendingReply || !replyText.trim()}
                        className="h-11 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold shrink-0"
                      >
                        {sendingReply ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <>
                            <Send className="h-4 w-4 sm:mr-1.5" />
                            <span className="hidden sm:inline">Send</span>
                          </>
                        )}
                      </Button>
                    </form>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ────────────────── TAB 2: AI PROMPT & SETTINGS ────────────────── */}
      {activeTab === "settings" && (
        <div className="max-w-4xl space-y-5">
          {loadingSettings ? (
            <div className="flex items-center justify-center py-20 text-slate-400 gap-2 text-sm">
              <Loader2 className="h-5 w-5 animate-spin" /> Loading AI support settings...
            </div>
          ) : (
            <>
              {/* Connection Status Banner */}
              <div
                className={`rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  nvidiaConfigured
                    ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                    : "bg-red-50 border-red-200 text-red-900"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`h-9 w-9 rounded-xl flex items-center justify-center shrink-0 ${
                      nvidiaConfigured ? "bg-emerald-600 text-white" : "bg-red-600 text-white"
                    }`}
                  >
                    {nvidiaConfigured ? <Cpu className="h-5 w-5" /> : <AlertCircle className="h-5 w-5" />}
                  </div>
                  <div className="text-xs">
                    <p className="font-bold">
                      {nvidiaConfigured
                        ? `NVIDIA AI Connected (Default model: ${nvidiaDefaultModel || "minimaxai/minimax-m1-40k"})`
                        : "NVIDIA API Key Not Configured"}
                    </p>
                    <p className="opacity-80 mt-0.5">
                      {nvidiaConfigured
                        ? geminiFallback
                          ? "Gemini fallback is also active if NVIDIA times out."
                          : "Using the NVIDIA key configured in Admin → AI Settings."
                        : "Please add your NVIDIA API key in Admin → AI Settings to enable instant AI replies."}
                    </p>
                  </div>
                </div>
                <Link
                  href="/admin/ai-settings"
                  className="text-xs font-bold underline shrink-0"
                >
                  Manage API Keys →
                </Link>
              </div>

              {/* Main Config Card */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6 space-y-5">
                <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-100">
                  <div>
                    <p className="font-bold text-sm text-slate-900">Global AI Auto-Reply</p>
                    <p className="text-xs text-slate-500">
                      Turn off to pause AI across all chats and reply manually only.
                    </p>
                  </div>
                  <Switch checked={supportAiEnabled} onCheckedChange={setSupportAiEnabled} />
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="botName" className="text-xs font-bold">Bot Display Name</Label>
                    <Input
                      id="botName"
                      value={botName}
                      onChange={(e) => setBotName(e.target.value)}
                      placeholder="GrabNext AI Support"
                      className="rounded-xl"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="nvidiaModel" className="text-xs font-bold">NVIDIA Model Override</Label>
                    <select
                      id="nvidiaModel"
                      value={modelSelection}
                      onChange={(e) => setModelSelection(e.target.value)}
                      className="w-full h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
                    >
                      {NVIDIA_MODELS.map((m) => (
                        <option key={m.id || "default"} value={m.id}>
                          {m.label}
                        </option>
                      ))}
                    </select>
                    {modelSelection === "custom" && (
                      <Input
                        value={customModel}
                        onChange={(e) => setCustomModel(e.target.value)}
                        placeholder="e.g. mistralai/mistral-large-2-instruct"
                        className="mt-2 font-mono text-xs rounded-xl"
                      />
                    )}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="welcomeMsg" className="text-xs font-bold">Welcome Message</Label>
                    {defaultWelcome && (
                      <button
                        type="button"
                        onClick={() => setWelcomeMessage(defaultWelcome)}
                        className="text-[11px] font-semibold text-indigo-600 hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <RotateCcw className="h-3 w-3" /> Reset
                      </button>
                    )}
                  </div>
                  <Textarea
                    id="welcomeMsg"
                    rows={2}
                    value={welcomeMessage}
                    onChange={(e) => setWelcomeMessage(e.target.value)}
                    className="rounded-xl text-sm"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="sysPrompt" className="text-xs font-bold">
                      System Prompt (Instructions for how AI replies)
                    </Label>
                    {defaultPrompt && (
                      <button
                        type="button"
                        onClick={() => setSystemPrompt(defaultPrompt)}
                        className="text-[11px] font-semibold text-indigo-600 hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <RotateCcw className="h-3 w-3" /> Reset to Default
                      </button>
                    )}
                  </div>
                  <Textarea
                    id="sysPrompt"
                    rows={12}
                    value={systemPrompt}
                    onChange={(e) => setSystemPrompt(e.target.value)}
                    placeholder="Define tone, language rules, refund policy, installation steps, troubleshooting guidelines..."
                    className="rounded-xl font-mono text-xs leading-relaxed"
                  />
                  <p className="text-[11px] text-slate-500">
                    Tip: Your live store product catalog and verified customer order details are automatically appended when a user chats or shares their Order ID.
                  </p>
                </div>

                <div className="grid sm:grid-cols-2 gap-4 pt-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="temp" className="text-xs font-bold">
                      Temperature ({temperature})
                    </Label>
                    <input
                      id="temp"
                      type="range"
                      min={0}
                      max={1.2}
                      step={0.1}
                      value={temperature}
                      onChange={(e) => setTemperature(parseFloat(e.target.value))}
                      className="w-full accent-indigo-600"
                    />
                    <p className="text-[10px] text-slate-400">Lower = strict &amp; consistent, Higher = warmer &amp; creative</p>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="maxTokens" className="text-xs font-bold">Max Reply Length (tokens)</Label>
                    <Input
                      id="maxTokens"
                      type="number"
                      min={120}
                      max={2048}
                      value={maxTokens}
                      onChange={(e) => setMaxTokens(parseInt(e.target.value || "700", 10))}
                      className="rounded-xl"
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-3 border-t border-slate-100">
                  <Button
                    onClick={handleSaveSettings}
                    disabled={savingSettings}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl px-6"
                  >
                    {savingSettings ? (
                      <><Loader2 className="h-4 w-4 animate-spin mr-2" /> Saving...</>
                    ) : (
                      <><Save className="h-4 w-4 mr-2" /> Save Support AI Settings</>
                    )}
                  </Button>
                </div>
              </div>

              {/* Test Prompt Sandbox */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6 space-y-4">
                <div>
                  <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                    <Play className="h-4 w-4 text-emerald-600" /> Test Your System Prompt
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Preview how NVIDIA AI responds using the prompt above (without creating a real user chat).
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <Input
                    value={testInput}
                    onChange={(e) => setTestInput(e.target.value)}
                    placeholder="Type a sample customer question..."
                    className="rounded-xl flex-1"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    disabled={testingPrompt}
                    onClick={handleTestPrompt}
                    className="rounded-xl border-emerald-300 text-emerald-700 hover:bg-emerald-50 font-bold shrink-0"
                  >
                    {testingPrompt ? (
                      <><Loader2 className="h-4 w-4 animate-spin mr-1.5" /> Testing...</>
                    ) : (
                      <><Sparkles className="h-4 w-4 mr-1.5" /> Run Test</>
                    )}
                  </Button>
                </div>

                {testOutput && (
                  <div
                    className={`rounded-xl border p-4 text-xs sm:text-sm space-y-1.5 ${
                      testOutput.ok
                        ? "bg-emerald-50/70 border-emerald-200 text-emerald-950"
                        : "bg-red-50 border-red-200 text-red-900"
                    }`}
                  >
                    <p className="text-[10px] font-bold uppercase tracking-wider opacity-70">
                      {testOutput.ok
                        ? `✅ ${testOutput.provider?.toUpperCase()} • ${testOutput.model}`
                        : "❌ Test Failed"}
                    </p>
                    <p className="whitespace-pre-wrap leading-relaxed">
                      {testOutput.ok ? testOutput.reply : testOutput.error || testOutput.reply}
                    </p>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}
