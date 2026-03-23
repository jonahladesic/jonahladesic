'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent } from '@/components/ui/card'
import { useToast } from '@/hooks/use-toast'
import { GROUP_TYPE_LABELS } from '@/lib/utils'

interface GroupFormProps {
  users: { id: string; name: string; email: string }[]
  group?: { id: string; name: string; type: string; leaderId: string }
}

export function GroupForm({ users, group }: GroupFormProps) {
  const router = useRouter()
  const { toast } = useToast()
  const isEdit = !!group

  const [name, setName] = useState(group?.name ?? '')
  const [type, setType] = useState(group?.type ?? '')
  const [leaderId, setLeaderId] = useState(group?.leaderId ?? '')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    try {
      const url = isEdit ? `/api/groups/${group.id}` : '/api/groups'
      const method = isEdit ? 'PATCH' : 'POST'
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, type, leaderId }),
      })
      if (!res.ok) throw new Error()
      const data = await res.json()
      toast({ title: isEdit ? 'Group updated' : 'Group created' })
      router.push(`/groups/${isEdit ? group.id : data.id}`)
      router.refresh()
    } catch {
      toast({ title: 'Error', description: 'Failed to save group', variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card>
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label>Group Name</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Worship Team" required />
          </div>
          <div className="space-y-2">
            <Label>Type</Label>
            <Select value={type} onValueChange={setType} required>
              <SelectTrigger>
                <SelectValue placeholder="Select type..." />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(GROUP_TYPE_LABELS).map(([value, label]) => (
                  <SelectItem key={value} value={value}>{label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Group Leader</Label>
            <Select value={leaderId} onValueChange={setLeaderId} required>
              <SelectTrigger>
                <SelectValue placeholder="Select leader..." />
              </SelectTrigger>
              <SelectContent>
                {users.map((u) => (
                  <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex gap-3 pt-2">
            <Button type="submit" disabled={loading || !name || !type || !leaderId}>
              {loading ? 'Saving...' : isEdit ? 'Save changes' : 'Create group'}
            </Button>
            <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
