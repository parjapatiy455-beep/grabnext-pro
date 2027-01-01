"use client"

import { AISupportToggle } from "@/components/ai-support-toggle"

// Replaced WhatsApp floating button with on-site AI Support Chat toggle
export function WhatsAppToggle(_props: { phoneNumber?: string; message?: string }) {
  return <AISupportToggle />
}
