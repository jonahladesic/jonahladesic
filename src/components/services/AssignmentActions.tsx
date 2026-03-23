'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Check, X } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

export function AssignmentActions({ assignmentId }: { assignmentId: string }) {
  const router = useRouter()
  const { toast } = useToast()
  const [loading, setLoading] = useState<'accept' | 'decline' | null>(null)

  async function handleAction(status: 'ACCEPTED' | 'DECLINED') {
    setLoading(status === 'ACCEPTED' ? 'accept' : 'decline')
    try {
      const res = await fetch(`/api/assignments/${assignmentId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      })
      if (!res.ok) throw new Error()
      toast({
        title: status === 'ACCEPTED' ? 'Assignment accepted' : 'Assignment declined',
        description: status === 'ACCEPTED' ? "You're confirmed for this role." : 'You can find a replacement.',
      })
      router.refresh()
    } catch {
      toast({ title: 'Error', description: 'Could not update assignment', variant: 'destructive' })
    } finally {
      setLoading(null)
    }
  }

  return (
    <div className="flex gap-2">
      <Button
        size="sm"
        className="h-8 gap-1.5 text-xs bg-green-600 hover:bg-green-700"
        onClick={() => handleAction('ACCEPTED')}
        disabled={!!loading}
      >
        <Check className="h-3.5 w-3.5" />
        Accept
      </Button>
      <Button
        size="sm"
        variant="outline"
        className="h-8 gap-1.5 text-xs border-red-200 text-red-600 hover:bg-red-50"
        onClick={() => handleAction('DECLINED')}
        disabled={!!loading}
      >
        <X className="h-3.5 w-3.5" />
        Decline
      </Button>
    </div>
  )
}
