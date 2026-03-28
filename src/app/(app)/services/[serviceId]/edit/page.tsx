import { getServerSession } from 'next-auth'
import { notFound, redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { ServiceForm } from '@/components/services/ServiceForm'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export default async function EditServicePage({ params }: { params: { serviceId: string } }) {
  const session = await getServerSession(authOptions)
  const role = (session?.user as { role?: string })?.role
  if (role !== 'ADMIN') redirect(`/services/${params.serviceId}`)

  const service = await prisma.servicePlan.findUnique({ where: { id: params.serviceId } })
  if (!service) notFound()

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-4">
      <div className="flex items-center gap-3">
        <Link href={`/services/${params.serviceId}`}>
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">Edit Service</h1>
      </div>
      <ServiceForm
        service={{
          id: service.id,
          title: service.title,
          date: service.date.toISOString(),
          notes: service.notes,
          status: service.status,
        }}
      />
    </div>
  )
}
