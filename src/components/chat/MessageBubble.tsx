'use client'

import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { getInitials, formatMessageTime } from '@/lib/utils'
import type { Message } from '@/types'

interface MessageBubbleProps {
  message: Message & { user?: { id: string; name: string; avatarUrl?: string | null } }
  isMe: boolean
}

export function MessageBubble({ message, isMe }: MessageBubbleProps) {
  return (
    <div className={`flex gap-2.5 ${isMe ? 'flex-row-reverse' : 'flex-row'}`}>
      {!isMe && (
        <Avatar className="h-8 w-8 shrink-0 mt-0.5">
          <AvatarFallback className="bg-gray-200 text-gray-600 text-xs">
            {getInitials(message.user?.name ?? '?')}
          </AvatarFallback>
        </Avatar>
      )}
      <div className={`max-w-[75%] ${isMe ? 'items-end' : 'items-start'} flex flex-col`}>
        {!isMe && (
          <span className="text-xs text-gray-500 mb-1 ml-1">{message.user?.name}</span>
        )}
        <div
          className={`rounded-2xl px-3.5 py-2 text-sm ${
            message.isAnnouncement
              ? 'bg-blue-600 text-white'
              : isMe
              ? 'bg-blue-500 text-white'
              : 'bg-gray-100 text-gray-900'
          }`}
        >
          {message.isAnnouncement && (
            <div className="text-xs opacity-75 mb-1 font-medium">ANNOUNCEMENT</div>
          )}
          <p className="leading-snug">{message.content}</p>
        </div>
        <span className="text-[10px] text-gray-400 mt-1 mx-1">
          {formatMessageTime(message.createdAt)}
        </span>
      </div>
    </div>
  )
}
