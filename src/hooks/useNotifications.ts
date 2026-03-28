'use client'

import useSWR from 'swr'
import type { Notification } from '@/types'

const fetcher = (url: string) => fetch(url).then((r) => r.json())

export function useNotifications() {
  const { data, error, mutate } = useSWR<Notification[]>('/api/notifications', fetcher, {
    refreshInterval: 30000,
  })

  const unreadCount = data?.filter((n) => !n.read).length ?? 0

  async function markRead(id: string) {
    await fetch(`/api/notifications/${id}`, { method: 'PATCH' })
    mutate()
  }

  async function markAllRead() {
    const unread = data?.filter((n) => !n.read) ?? []
    await Promise.all(unread.map((n) => fetch(`/api/notifications/${n.id}`, { method: 'PATCH' })))
    mutate()
  }

  return {
    notifications: data ?? [],
    unreadCount,
    loading: !data && !error,
    markRead,
    markAllRead,
    mutate,
  }
}
