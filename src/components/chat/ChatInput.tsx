'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Send } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface ChatInputProps {
  onSend: (content: string) => Promise<void>
  placeholder?: string
  isAnnouncement?: boolean
}

export function ChatInput({ onSend, placeholder = 'Type a message...', isAnnouncement }: ChatInputProps) {
  const [content, setContent] = useState('')
  const [sending, setSending] = useState(false)
  const { toast } = useToast()

  async function handleSend() {
    if (!content.trim()) return
    setSending(true)
    try {
      await onSend(content.trim())
      setContent('')
    } catch (e: unknown) {
      toast({
        title: 'Error',
        description: e instanceof Error ? e.message : 'Failed to send message',
        variant: 'destructive',
      })
    } finally {
      setSending(false)
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className={`px-4 py-3 border-t bg-white ${isAnnouncement ? 'border-l-4 border-l-blue-500' : ''}`}>
      <div className="flex gap-2 items-end">
        <Textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="resize-none min-h-[40px] max-h-32 py-2"
          rows={1}
        />
        <Button
          size="icon"
          onClick={handleSend}
          disabled={!content.trim() || sending}
          className="shrink-0 h-10 w-10"
        >
          <Send className="h-4 w-4" />
        </Button>
      </div>
      <p className="text-xs text-gray-400 mt-1">Press Enter to send, Shift+Enter for new line</p>
    </div>
  )
}
