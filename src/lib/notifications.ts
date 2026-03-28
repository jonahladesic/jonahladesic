import { prisma } from './prisma'

export async function createNotification({
  userId,
  type,
  title,
  body,
  link,
}: {
  userId: string
  type: string
  title: string
  body: string
  link?: string
}) {
  return prisma.notification.create({
    data: { userId, type, title, body, link },
  })
}

export async function createAssignmentNotification({
  userId,
  roleName,
  segmentTitle,
  serviceDate,
  serviceId,
}: {
  userId: string
  roleName: string
  segmentTitle: string
  serviceDate: Date
  serviceId: string
}) {
  const dateStr = serviceDate.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })
  return createNotification({
    userId,
    type: 'ASSIGNMENT_REQUEST',
    title: 'New Assignment Request',
    body: `You've been assigned as ${roleName} for ${segmentTitle} on ${dateStr}. Please accept or decline.`,
    link: `/services/${serviceId}`,
  })
}
