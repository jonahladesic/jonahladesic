'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { UserMinus } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

export function RemoveMemberButton({
  groupId,
  userId,
  userName,
}: {
  groupId: string
  userId: string
  userName: string
}) {
  const router = useRouter()
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)

  async function handleRemove() {
    if (!confirm(`Remove ${userName} from this group?`)) return
    setLoading(true)
    try {
      const res = await fetch(`/api/groups/${groupId}/members?userId=${userId}`, {
        method: 'DELETE',
      })
      if (!res.ok) throw new Error()
      toast({ title: 'Member removed' })
      router.refresh()
    } catch {
      toast({ title: 'Error', description: 'Failed to remove member', variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Button
      size="sm"
      variant="ghost"
      className="h-8 w-8 p-0 text-gray-400 hover:text-red-500"
      onClick={handleRemove}
      disabled={loading}
    >
      <UserMinus className="h-4 w-4" />
    </Button>
  )
}
