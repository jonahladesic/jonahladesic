'use client'

import useSWR from 'swr'
import type { Message } from '@/types'

const fetcher = (url: string) => fetch(url).then((r) => r.json())

export function useMessages(groupId: string, isAnnouncement?: boolean) {
  const url = isAnnouncement !== undefined
    ? `/api/groups/${groupId}/messages?announcements=${isAnnouncement}`
    : `/api/groups/${groupId}/messages`

  const { data, error, mutate } = useSWR<Message[]>(url, fetcher, {
    refreshInterval: 5000,
  })

  async function sendMessage(content: string, announcement = false) {
    const res = await fetch(`/api/groups/${groupId}/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content, isAnnouncement: announcement }),
    })
    if (!res.ok) throw new Error(await res.text())
    mutate()
  }

  return {
    messages: data ?? [],
    loading: !data && !error,
    sendMessage,
    mutate,
  }
}
