'use client'

import { useEffect, useRef, useState } from 'react'
import { useMessages } from '@/hooks/useMessages'
import { useSession } from 'next-auth/react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ChatInput } from './ChatInput'
import { MessageBubble } from './MessageBubble'
import { Megaphone, MessageSquare } from 'lucide-react'

interface ChatWindowProps {
  groupId: string
  currentUserId: string
  isLeader: boolean
}

function MessageList({ groupId, currentUserId, isAnnouncement }: {
  groupId: string
  currentUserId: string
  isAnnouncement: boolean
}) {
  const { messages, loading, sendMessage } = useMessages(groupId, isAnnouncement)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages.length])

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
        {loading && (
          <div className="text-center text-sm text-gray-400 py-8">Loading messages...</div>
        )}
        {!loading && messages.length === 0 && (
          <div className="text-center text-sm text-gray-400 py-8">
            {isAnnouncement ? 'No announcements yet' : 'No messages yet. Say hello!'}
          </div>
        )}
        {messages.map((msg) => (
          <MessageBubble
            key={msg.id}
            message={msg}
            isMe={msg.userId === currentUserId}
          />
        ))}
        <div ref={bottomRef} />
      </div>
    </div>
  )
}

export function ChatWindow({ groupId, currentUserId, isLeader }: ChatWindowProps) {
  const { sendMessage: sendChat } = useMessages(groupId, false)
  const { sendMessage: sendAnnouncement } = useMessages(groupId, true)

  return (
    <Tabs defaultValue="chat" className="flex flex-col flex-1 min-h-0">
      <div className="px-4 pt-2 border-b bg-white">
        <TabsList className="w-full max-w-xs">
          <TabsTrigger value="chat" className="flex-1 gap-1.5">
            <MessageSquare className="h-3.5 w-3.5" />
            Group Chat
          </TabsTrigger>
          <TabsTrigger value="announcements" className="flex-1 gap-1.5">
            <Megaphone className="h-3.5 w-3.5" />
            Announcements
          </TabsTrigger>
        </TabsList>
      </div>

      <TabsContent value="chat" className="flex flex-col flex-1 min-h-0 mt-0 data-[state=inactive]:hidden">
        <MessageList groupId={groupId} currentUserId={currentUserId} isAnnouncement={false} />
        <ChatInput
          onSend={(content) => sendChat(content, false)}
          placeholder="Message the team..."
        />
      </TabsContent>

      <TabsContent value="announcements" className="flex flex-col flex-1 min-h-0 mt-0 data-[state=inactive]:hidden">
        <MessageList groupId={groupId} currentUserId={currentUserId} isAnnouncement={true} />
        {isLeader ? (
          <ChatInput
            onSend={(content) => sendAnnouncement(content, true)}
            placeholder="Post an announcement..."
            isAnnouncement
          />
        ) : (
          <div className="px-4 py-3 border-t bg-gray-50 text-center text-xs text-gray-500">
            Only the group leader can post announcements
          </div>
        )}
      </TabsContent>
    </Tabs>
  )
}
