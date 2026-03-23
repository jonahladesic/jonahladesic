'use client'

import { Bell, CheckCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { useNotifications } from '@/hooks/useNotifications'
import Link from 'next/link'
import { formatMessageTime } from '@/lib/utils'

export default function NotificationsPage() {
  const { notifications, markRead, markAllRead, loading } = useNotifications()

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Notifications</h1>
          <p className="text-sm text-gray-500 mt-1">
            {notifications.filter((n) => !n.read).length} unread
          </p>
        </div>
        {notifications.some((n) => !n.read) && (
          <Button variant="outline" size="sm" className="gap-1.5 text-xs" onClick={markAllRead}>
            <CheckCheck className="h-3.5 w-3.5" />
            Mark all read
          </Button>
        )}
      </div>

      {loading && <p className="text-gray-500 text-center py-8">Loading...</p>}

      {!loading && notifications.length === 0 && (
        <div className="text-center py-16">
          <Bell className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">No notifications yet</p>
        </div>
      )}

      <div className="space-y-2">
        {notifications.map((notif) => (
          <div
            key={notif.id}
            className={`flex gap-3 p-4 rounded-lg border cursor-pointer transition-colors ${
              notif.read ? 'bg-white' : 'bg-blue-50 border-blue-100'
            }`}
            onClick={() => !notif.read && markRead(notif.id)}
          >
            <div className={`w-2 h-2 rounded-full mt-2 shrink-0 ${notif.read ? 'bg-gray-200' : 'bg-blue-500'}`} />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900">{notif.title}</p>
              <p className="text-sm text-gray-600 mt-0.5">{notif.body}</p>
              <p className="text-xs text-gray-400 mt-1">{formatMessageTime(notif.createdAt)}</p>
            </div>
            {notif.link && (
              <Link
                href={notif.link}
                className="text-xs text-blue-600 hover:underline shrink-0 self-start mt-0.5"
                onClick={(e) => e.stopPropagation()}
              >
                View →
              </Link>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
