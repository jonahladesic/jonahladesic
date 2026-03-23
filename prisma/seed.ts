import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'
import { addDays, nextSunday, setHours } from 'date-fns'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding database...')

  // Clean existing data
  await prisma.notification.deleteMany()
  await prisma.message.deleteMany()
  await prisma.assignment.deleteMany()
  await prisma.serviceSegment.deleteMany()
  await prisma.servicePlan.deleteMany()
  await prisma.groupMember.deleteMany()
  await prisma.group.deleteMany()
  await prisma.user.deleteMany()

  const hash = (pw: string) => bcrypt.hashSync(pw, 10)

  // Users
  const admin = await prisma.user.create({
    data: {
      name: 'Sarah Mitchell',
      email: 'admin@church.com',
      passwordHash: hash('password'),
      role: 'ADMIN',
      phone: '(555) 100-0001',
    },
  })

  const logistics = await prisma.user.create({
    data: {
      name: 'David Chen',
      email: 'logistics@church.com',
      passwordHash: hash('password'),
      role: 'ADMIN',
      phone: '(555) 100-0002',
    },
  })

  const worshipLeader = await prisma.user.create({
    data: {
      name: 'Grace Williams',
      email: 'worship@church.com',
      passwordHash: hash('password'),
      role: 'LEADER',
      phone: '(555) 100-0003',
    },
  })

  const prayerLeader = await prisma.user.create({
    data: {
      name: 'Marcus Johnson',
      email: 'prayer@church.com',
      passwordHash: hash('password'),
      role: 'LEADER',
      phone: '(555) 100-0004',
    },
  })

  const member1 = await prisma.user.create({
    data: {
      name: 'Emily Rodriguez',
      email: 'member1@church.com',
      passwordHash: hash('password'),
      role: 'MEMBER',
      phone: '(555) 100-0005',
    },
  })

  const member2 = await prisma.user.create({
    data: {
      name: 'James Thompson',
      email: 'member2@church.com',
      passwordHash: hash('password'),
      role: 'MEMBER',
      phone: '(555) 100-0006',
    },
  })

  const member3 = await prisma.user.create({
    data: {
      name: 'Aisha Patel',
      email: 'member3@church.com',
      passwordHash: hash('password'),
      role: 'MEMBER',
      phone: '(555) 100-0007',
    },
  })

  const member4 = await prisma.user.create({
    data: {
      name: 'Noah Kim',
      email: 'member4@church.com',
      passwordHash: hash('password'),
      role: 'MEMBER',
      phone: '(555) 100-0008',
    },
  })

  const member5 = await prisma.user.create({
    data: {
      name: 'Olivia Brown',
      email: 'member5@church.com',
      passwordHash: hash('password'),
      role: 'MEMBER',
      phone: '(555) 100-0009',
    },
  })

  console.log('Users created')

  // Groups
  const worshipGroup = await prisma.group.create({
    data: {
      name: 'Worship Team',
      type: 'WORSHIP',
      leaderId: worshipLeader.id,
    },
  })

  const prayerGroup = await prisma.group.create({
    data: {
      name: 'Prayer Team',
      type: 'PRAYER',
      leaderId: prayerLeader.id,
    },
  })

  const setupGroup = await prisma.group.create({
    data: {
      name: 'Setup Crew',
      type: 'SETUP',
      leaderId: admin.id,
    },
  })

  const soundGroup = await prisma.group.create({
    data: {
      name: 'Sound & Tech',
      type: 'SOUND',
      leaderId: logistics.id,
    },
  })

  const captureGroup = await prisma.group.create({
    data: {
      name: 'Capture Team',
      type: 'CAPTURE',
      leaderId: member3.id,
    },
  })

  const hospitalityGroup = await prisma.group.create({
    data: {
      name: 'Hospitality',
      type: 'HOSPITALITY',
      leaderId: member5.id,
    },
  })

  console.log('Groups created')

  // Group memberships
  const memberships = [
    // Worship
    { userId: worshipLeader.id, groupId: worshipGroup.id },
    { userId: member1.id, groupId: worshipGroup.id },
    { userId: member2.id, groupId: worshipGroup.id },
    { userId: member4.id, groupId: worshipGroup.id },
    // Prayer
    { userId: prayerLeader.id, groupId: prayerGroup.id },
    { userId: member1.id, groupId: prayerGroup.id },
    { userId: member3.id, groupId: prayerGroup.id },
    { userId: member5.id, groupId: prayerGroup.id },
    // Setup
    { userId: admin.id, groupId: setupGroup.id },
    { userId: member2.id, groupId: setupGroup.id },
    { userId: member4.id, groupId: setupGroup.id },
    // Sound
    { userId: logistics.id, groupId: soundGroup.id },
    { userId: member2.id, groupId: soundGroup.id },
    // Capture
    { userId: member3.id, groupId: captureGroup.id },
    { userId: member4.id, groupId: captureGroup.id },
    // Hospitality
    { userId: member5.id, groupId: hospitalityGroup.id },
    { userId: member1.id, groupId: hospitalityGroup.id },
  ]

  for (const m of memberships) {
    await prisma.groupMember.upsert({
      where: { userId_groupId: m },
      update: {},
      create: m,
    })
  }

  console.log('Group memberships created')

  // Service Plans
  const thisSunday = nextSunday(new Date())
  const nextSundayDate = addDays(thisSunday, 7)

  const service1 = await prisma.servicePlan.create({
    data: {
      date: setHours(thisSunday, 10),
      title: `Sunday Service — ${thisSunday.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}`,
      status: 'PUBLISHED',
      notes: 'Easter Sunday — special service format',
    },
  })

  const service2 = await prisma.servicePlan.create({
    data: {
      date: setHours(nextSundayDate, 10),
      title: `Sunday Service — ${nextSundayDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}`,
      status: 'DRAFT',
      notes: '',
    },
  })

  // Segments for service1
  const seg1 = await prisma.serviceSegment.create({
    data: {
      servicePlanId: service1.id,
      order: 1,
      type: 'WORSHIP_OPENING',
      title: 'Opening Worship',
      notes: '3 songs — set list TBD by worship team',
    },
  })

  const seg2 = await prisma.serviceSegment.create({
    data: {
      servicePlanId: service1.id,
      order: 2,
      type: 'COMMUNITY_UPDATES',
      title: 'Community Updates',
      notes: 'Announcements + upcoming events',
    },
  })

  const seg3 = await prisma.serviceSegment.create({
    data: {
      servicePlanId: service1.id,
      order: 3,
      type: 'SERMON',
      title: 'Sermon',
      notes: 'Series: New Beginnings — Week 4',
    },
  })

  const seg4 = await prisma.serviceSegment.create({
    data: {
      servicePlanId: service1.id,
      order: 4,
      type: 'WORSHIP_COMMUNION',
      title: 'Worship & Communion',
      notes: '2 songs during communion',
    },
  })

  const seg5 = await prisma.serviceSegment.create({
    data: {
      servicePlanId: service1.id,
      order: 5,
      type: 'CLOSE',
      title: 'Close',
      notes: 'Closing prayer + dismissal',
    },
  })

  console.log('Segments created')

  // Assignments
  await prisma.assignment.createMany({
    data: [
      // Seg 1 — Opening Worship
      { segmentId: seg1.id, userId: worshipLeader.id, roleName: 'Worship Leader', status: 'ACCEPTED' },
      { segmentId: seg1.id, userId: member1.id, roleName: 'Vocalist', status: 'ACCEPTED' },
      { segmentId: seg1.id, userId: member2.id, roleName: 'Guitarist', status: 'PENDING' },
      { segmentId: seg1.id, userId: member4.id, roleName: 'Drummer', status: 'DECLINED' },
      // Seg 2 — Community Updates
      { segmentId: seg2.id, userId: logistics.id, roleName: 'Emcee', status: 'ACCEPTED' },
      // Seg 3 — Sermon
      { segmentId: seg3.id, userId: admin.id, roleName: 'Speaker', status: 'ACCEPTED' },
      { segmentId: seg3.id, userId: member3.id, roleName: 'Photographer', status: 'PENDING' },
      // Seg 4 — Worship & Communion
      { segmentId: seg4.id, userId: worshipLeader.id, roleName: 'Worship Leader', status: 'ACCEPTED' },
      { segmentId: seg4.id, userId: prayerLeader.id, roleName: 'Prayer', status: 'PENDING' },
      // Seg 5 — Close
      { segmentId: seg5.id, userId: prayerLeader.id, roleName: 'Closing Prayer', status: 'ACCEPTED' },
    ],
  })

  // Segments for service2 (draft)
  await prisma.serviceSegment.createMany({
    data: [
      { servicePlanId: service2.id, order: 1, type: 'WORSHIP_OPENING', title: 'Opening Worship' },
      { servicePlanId: service2.id, order: 2, type: 'COMMUNITY_UPDATES', title: 'Community Updates' },
      { servicePlanId: service2.id, order: 3, type: 'SERMON', title: 'Sermon' },
      { servicePlanId: service2.id, order: 4, type: 'WORSHIP_COMMUNION', title: 'Worship & Communion' },
      { servicePlanId: service2.id, order: 5, type: 'CLOSE', title: 'Close' },
    ],
  })

  console.log('Assignments created')

  // Seed some chat messages
  await prisma.message.createMany({
    data: [
      {
        groupId: worshipGroup.id,
        userId: worshipLeader.id,
        content: 'Hey team! Practice is this Thursday at 6pm. Please be on time!',
        isAnnouncement: true,
      },
      {
        groupId: worshipGroup.id,
        userId: member1.id,
        content: "Will be there! Should I bring the chord charts or are they on Planning Center?",
        isAnnouncement: false,
      },
      {
        groupId: worshipGroup.id,
        userId: member2.id,
        content: "I'll have the charts printed. See you all Thursday!",
        isAnnouncement: false,
      },
      {
        groupId: prayerGroup.id,
        userId: prayerLeader.id,
        content: 'Prayer requests for this Sunday — please submit by Saturday evening.',
        isAnnouncement: true,
      },
      {
        groupId: setupGroup.id,
        userId: admin.id,
        content: 'Setup team — we need everyone there by 8am this Sunday. Extra chairs needed.',
        isAnnouncement: true,
      },
    ],
  })

  // Notifications for member1
  await prisma.notification.createMany({
    data: [
      {
        userId: member1.id,
        type: 'ASSIGNMENT_REQUEST',
        title: 'New Assignment Request',
        body: `You've been assigned as Vocalist for Opening Worship on ${thisSunday.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}`,
        link: `/services/${service1.id}`,
        read: true,
      },
      {
        userId: member2.id,
        type: 'ASSIGNMENT_REQUEST',
        title: 'New Assignment Request',
        body: `You've been assigned as Guitarist for Opening Worship on ${thisSunday.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}`,
        link: `/services/${service1.id}`,
        read: false,
      },
      {
        userId: member3.id,
        type: 'ASSIGNMENT_REQUEST',
        title: 'New Assignment Request',
        body: `You've been assigned as Photographer for Sermon on ${thisSunday.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}`,
        link: `/services/${service1.id}`,
        read: false,
      },
      {
        userId: member4.id,
        type: 'ASSIGNMENT_REQUEST',
        title: 'New Assignment Request',
        body: `You've been assigned as Drummer for Opening Worship on ${thisSunday.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}`,
        link: `/services/${service1.id}`,
        read: false,
      },
    ],
  })

  console.log('Seed complete!')
  console.log('\nDemo accounts:')
  console.log('  admin@church.com     / password  (Admin - Director of Operations)')
  console.log('  logistics@church.com / password  (Admin - Logistics Coordinator)')
  console.log('  worship@church.com   / password  (Leader - Worship Team)')
  console.log('  prayer@church.com    / password  (Leader - Prayer Team)')
  console.log('  member1@church.com   / password  (Member)')
  console.log('  member2@church.com   / password  (Member)')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
