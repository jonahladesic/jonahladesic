'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent } from '@/components/ui/card'
import { useToast } from '@/hooks/use-toast'
import { format } from 'date-fns'

interface ServiceFormProps {
  service?: {
    id: string
    title: string
    date: string
    notes?: string | null
    status: string
  }
}

export function ServiceForm({ service }: ServiceFormProps) {
  const router = useRouter()
  const { toast } = useToast()
  const isEdit = !!service

  const [title, setTitle] = useState(service?.title ?? '')
  const [date, setDate] = useState(
    service?.date ? format(new Date(service.date), 'yyyy-MM-dd') : ''
  )
  const [notes, setNotes] = useState(service?.notes ?? '')
  const [status, setStatus] = useState(service?.status ?? 'DRAFT')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)

    try {
      const url = isEdit ? `/api/services/${service.id}` : '/api/services'
      const method = isEdit ? 'PATCH' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, date, notes, status }),
      })

      if (!res.ok) throw new Error('Failed to save')
      const data = await res.json()

      toast({ title: isEdit ? 'Service updated' : 'Service created' })
      router.push(`/services/${isEdit ? service.id : data.id}`)
      router.refresh()
    } catch {
      toast({ title: 'Error', description: 'Failed to save service', variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card>
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="title">Service Title</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Sunday Service — April 6, 2025"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="date">Service Date</Label>
            <Input
              id="date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="status">Status</Label>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="DRAFT">Draft</SelectItem>
                <SelectItem value="PUBLISHED">Published</SelectItem>
                <SelectItem value="FINALIZED">Finalized</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes (optional)</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any notes about this service..."
              rows={3}
            />
          </div>

          <div className="flex gap-3 pt-2">
            <Button type="submit" disabled={loading}>
              {loading ? 'Saving...' : isEdit ? 'Save changes' : 'Create service'}
            </Button>
            <Button type="button" variant="outline" onClick={() => router.back()}>
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
