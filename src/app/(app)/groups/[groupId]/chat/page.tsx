import { getServerSession } from 'next-auth'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { Button } from '@/components/ui/button'
import { ArrowLeft } from 'lucide-react'
import { ChatWindow } from '@/components/chat/ChatWindow'

export default async function GroupChatPage({ params }: { params: { groupId: string } }) {
  const session = await getServerSession(authOptions)
  const userId = (session?.user as { id?: string })?.id ?? ''
  const role = (session?.user as { role?: string })?.role ?? 'MEMBER'

  const group = await prisma.group.findUnique({
    where: { id: params.groupId },
    select: { id: true, name: true, leaderId: true, type: true },
  })

  if (!group) notFound()

  const isLeader = group.leaderId === userId || role === 'ADMIN'

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-3 px-4 py-3 border-b bg-white sticky top-0 z-10">
        <Link href={`/groups/${group.id}`}>
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="font-semibold text-gray-900">{group.name}</h1>
          <p className="text-xs text-gray-500">Team chat</p>
        </div>
      </div>

      <ChatWindow groupId={group.id} currentUserId={userId} isLeader={isLeader} />
    </div>
  )
}
