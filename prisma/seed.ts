import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'
import { addDays, nextSunday, setHours, setMinutes, subDays } from 'date-fns'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding database...')

  // Clean existing data
  await prisma.availability.deleteMany()
  await prisma.teamPresetMember.deleteMany()
  await prisma.teamPreset.deleteMany()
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

  const member6 = await prisma.user.create({
    data: {
      name: 'Jonah Ladesic',
      email: 'jonah@church.com',
      passwordHash: hash('password'),
      role: 'LEADER',
      phone: '(555) 100-0010',
    },
  })

  console.log('Users created')

  // Groups
  const worshipGroup = await prisma.group.create({
    data: { name: 'Worship Team', type: 'WORSHIP', leaderId: worshipLeader.id },
  })

  const prayerGroup = await prisma.group.create({
    data: { name: 'Prayer Team', type: 'PRAYER', leaderId: prayerLeader.id },
  })

  const setupGroup = await prisma.group.create({
    data: { name: 'Setup Crew', type: 'SETUP', leaderId: member6.id },
  })

  const soundGroup = await prisma.group.create({
    data: { name: 'Sound & Tech', type: 'SOUND', leaderId: logistics.id },
  })

  const captureGroup = await prisma.group.create({
    data: { name: 'Capture Team', type: 'CAPTURE', leaderId: member3.id },
  })

  const hospitalityGroup = await prisma.group.create({
    data: { name: 'Hospitality Team', type: 'HOSPITALITY', leaderId: member5.id },
  })

  console.log('Groups created')

  // Group memberships
  const memberships = [
    { userId: worshipLeader.id, groupId: worshipGroup.id },
    { userId: member1.id, groupId: worshipGroup.id },
    { userId: member2.id, groupId: worshipGroup.id },
    { userId: member4.id, groupId: worshipGroup.id },
    { userId: member6.id, groupId: worshipGroup.id },
    { userId: prayerLeader.id, groupId: prayerGroup.id },
    { userId: member1.id, groupId: prayerGroup.id },
    { userId: member3.id, groupId: prayerGroup.id },
    { userId: member5.id, groupId: prayerGroup.id },
    { userId: member6.id, groupId: setupGroup.id },
    { userId: admin.id, groupId: setupGroup.id },
    { userId: member2.id, groupId: setupGroup.id },
    { userId: member4.id, groupId: setupGroup.id },
    { userId: logistics.id, groupId: soundGroup.id },
    { userId: member2.id, groupId: soundGroup.id },
    { userId: member3.id, groupId: captureGroup.id },
    { userId: member4.id, groupId: captureGroup.id },
    { userId: member5.id, groupId: hospitalityGroup.id },
    { userId: member1.id, groupId: hospitalityGroup.id },
    { userId: member6.id, groupId: hospitalityGroup.id },
  ]

  for (const m of memberships) {
    await prisma.groupMember.upsert({
      where: { userId_groupId: m },
      update: {},
      create: m,
    })
  }

  console.log('Group memberships created')

  // Team Presets
  const setupLeadPreset = await prisma.teamPreset.create({
    data: {
      name: 'Setup Lead',
      type: 'SETUP_LEAD',
      members: {
        create: [
          { userId: member6.id, roleName: 'Setup Lead' },
          { userId: admin.id, roleName: 'Setup Co-Lead' },
        ],
      },
    },
  })

  const setupTeamPreset = await prisma.teamPreset.create({
    data: {
      name: 'Setup Team',
      type: 'SETUP_TEAM',
      members: {
        create: [
          { userId: member6.id, roleName: 'Setup Lead' },
          { userId: member2.id, roleName: 'Chairs & Tables' },
          { userId: member4.id, roleName: 'Stage Setup' },
          { userId: admin.id, roleName: 'A/V Setup' },
        ],
      },
    },
  })

  const worshipTeamPreset = await prisma.teamPreset.create({
    data: {
      name: 'Worship Team',
      type: 'WORSHIP_TEAM',
      members: {
        create: [
          { userId: worshipLeader.id, roleName: 'Worship Leader' },
          { userId: member1.id, roleName: 'Vocalist' },
          { userId: member2.id, roleName: 'Guitarist' },
          { userId: member4.id, roleName: 'Drummer' },
          { userId: member6.id, roleName: 'Keys' },
        ],
      },
    },
  })

  const hospitalityPreset = await prisma.teamPreset.create({
    data: {
      name: 'Hospitality Team',
      type: 'HOSPITALITY_TEAM',
      members: {
        create: [
          { userId: member5.id, roleName: 'Hospitality Lead' },
          { userId: member1.id, roleName: 'Welcome & Greeter' },
          { userId: member6.id, roleName: 'Coffee & Refreshments' },
        ],
      },
    },
  })

  console.log('Team presets created')

  // Service Plans
  const thisSunday = nextSunday(new Date())
  const nextSundayDate = addDays(thisSunday, 7)
  const sundayAfter = addDays(thisSunday, 14)
  const lastSunday = subDays(thisSunday, 7)

  // Past service (last Sunday)
  const pastService = await prisma.servicePlan.create({
    data: {
      date: setHours(lastSunday, 10),
      title: `Sunday Service — ${lastSunday.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}`,
      status: 'FINALIZED',
      notes: 'Regular Sunday service',
    },
  })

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

  const service3 = await prisma.servicePlan.create({
    data: {
      date: setHours(sundayAfter, 10),
      title: `Sunday Service — ${sundayAfter.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}`,
      status: 'DRAFT',
      notes: 'Guest speaker week',
    },
  })

  // Segments for past service
  await prisma.serviceSegment.createMany({
    data: [
      { servicePlanId: pastService.id, order: 0, type: 'SETUP', title: 'Setup', startTime: '08:00', duration: 90 },
      { servicePlanId: pastService.id, order: 1, type: 'WORSHIP_OPENING', title: 'Opening Worship', startTime: '10:00', duration: 20 },
      { servicePlanId: pastService.id, order: 2, type: 'COMMUNITY_UPDATES', title: 'Community Updates', startTime: '10:20', duration: 10 },
      { servicePlanId: pastService.id, order: 3, type: 'SERMON', title: 'Sermon', startTime: '10:30', duration: 35 },
      { servicePlanId: pastService.id, order: 4, type: 'WORSHIP_COMMUNION', title: 'Worship & Communion', startTime: '11:05', duration: 15 },
      { servicePlanId: pastService.id, order: 5, type: 'CLOSE', title: 'Close', startTime: '11:20', duration: 10 },
      { servicePlanId: pastService.id, order: 6, type: 'TEARDOWN', title: 'Teardown', startTime: '11:30', duration: 45 },
    ],
  })

  // Segments for service1 (this Sunday) - full run of show with setup & teardown
  const setupSeg = await prisma.serviceSegment.create({
    data: {
      servicePlanId: service1.id,
      order: 0,
      type: 'SETUP',
      title: 'Setup',
      notes: 'Arrive early — chairs, stage, A/V, signage, coffee station',
      startTime: '08:00',
      duration: 90,
      assignedGroupId: setupGroup.id,
    },
  })

  const seg1 = await prisma.serviceSegment.create({
    data: {
      servicePlanId: service1.id,
      order: 1,
      type: 'WORSHIP_OPENING',
      title: 'Opening Worship',
      notes: '3 songs — set list TBD by worship team',
      startTime: '10:00',
      duration: 20,
    },
  })

  const seg2 = await prisma.serviceSegment.create({
    data: {
      servicePlanId: service1.id,
      order: 2,
      type: 'COMMUNITY_UPDATES',
      title: 'Community Updates',
      notes: 'Announcements + upcoming events',
      startTime: '10:20',
      duration: 10,
    },
  })

  const seg3 = await prisma.serviceSegment.create({
    data: {
      servicePlanId: service1.id,
      order: 3,
      type: 'SERMON',
      title: 'Sermon',
      notes: 'Series: New Beginnings — Week 4',
      startTime: '10:30',
      duration: 35,
    },
  })

  const seg4 = await prisma.serviceSegment.create({
    data: {
      servicePlanId: service1.id,
      order: 4,
      type: 'WORSHIP_COMMUNION',
      title: 'Worship & Communion',
      notes: '2 songs during communion',
      startTime: '11:05',
      duration: 15,
    },
  })

  const seg5 = await prisma.serviceSegment.create({
    data: {
      servicePlanId: service1.id,
      order: 5,
      type: 'CLOSE',
      title: 'Close',
      notes: 'Closing prayer + dismissal',
      startTime: '11:20',
      duration: 10,
    },
  })

  const teardownSeg = await prisma.serviceSegment.create({
    data: {
      servicePlanId: service1.id,
      order: 6,
      type: 'TEARDOWN',
      title: 'Teardown',
      notes: 'Break down stage, stack chairs, clean up coffee station, pack A/V',
      startTime: '11:30',
      duration: 45,
      assignedGroupId: setupGroup.id,
    },
  })

  console.log('Segments created')

  // Assignments with arrival times
  await prisma.assignment.createMany({
    data: [
      // Setup
      { segmentId: setupSeg.id, userId: member6.id, roleName: 'Setup Lead', status: 'ACCEPTED', arrivalTime: '07:30' },
      { segmentId: setupSeg.id, userId: member2.id, roleName: 'Chairs & Tables', status: 'ACCEPTED', arrivalTime: '08:00' },
      { segmentId: setupSeg.id, userId: member4.id, roleName: 'Stage Setup', status: 'PENDING', arrivalTime: '08:00' },
      { segmentId: setupSeg.id, userId: admin.id, roleName: 'A/V Setup', status: 'ACCEPTED', arrivalTime: '08:00' },
      // Opening Worship
      { segmentId: seg1.id, userId: worshipLeader.id, roleName: 'Worship Leader', status: 'ACCEPTED', arrivalTime: '09:00' },
      { segmentId: seg1.id, userId: member1.id, roleName: 'Vocalist', status: 'ACCEPTED', arrivalTime: '09:00' },
      { segmentId: seg1.id, userId: member2.id, roleName: 'Guitarist', status: 'PENDING', arrivalTime: '09:00' },
      { segmentId: seg1.id, userId: member4.id, roleName: 'Drummer', status: 'DECLINED', arrivalTime: '09:00' },
      { segmentId: seg1.id, userId: member6.id, roleName: 'Keys', status: 'ACCEPTED', arrivalTime: '09:00' },
      // Community Updates
      { segmentId: seg2.id, userId: logistics.id, roleName: 'Emcee', status: 'ACCEPTED', arrivalTime: '09:30' },
      // Sermon
      { segmentId: seg3.id, userId: admin.id, roleName: 'Speaker', status: 'ACCEPTED', arrivalTime: '09:00' },
      { segmentId: seg3.id, userId: member3.id, roleName: 'Photographer', status: 'PENDING', arrivalTime: '09:30' },
      // Worship & Communion
      { segmentId: seg4.id, userId: worshipLeader.id, roleName: 'Worship Leader', status: 'ACCEPTED', arrivalTime: '09:00' },
      { segmentId: seg4.id, userId: prayerLeader.id, roleName: 'Prayer', status: 'PENDING', arrivalTime: '09:30' },
      // Close
      { segmentId: seg5.id, userId: prayerLeader.id, roleName: 'Closing Prayer', status: 'ACCEPTED', arrivalTime: '09:30' },
      // Teardown
      { segmentId: teardownSeg.id, userId: member6.id, roleName: 'Teardown Lead', status: 'ACCEPTED', arrivalTime: null },
      { segmentId: teardownSeg.id, userId: member2.id, roleName: 'Chairs & Tables', status: 'ACCEPTED', arrivalTime: null },
      { segmentId: teardownSeg.id, userId: member4.id, roleName: 'Stage Breakdown', status: 'PENDING', arrivalTime: null },
      // Hospitality
      { segmentId: seg1.id, userId: member5.id, roleName: 'Hospitality Lead', status: 'ACCEPTED', arrivalTime: '09:00' },
    ],
  })

  // Segments for service2 (draft — next week)
  await prisma.serviceSegment.createMany({
    data: [
      { servicePlanId: service2.id, order: 0, type: 'SETUP', title: 'Setup', startTime: '08:00', duration: 90 },
      { servicePlanId: service2.id, order: 1, type: 'WORSHIP_OPENING', title: 'Opening Worship', startTime: '10:00', duration: 20 },
      { servicePlanId: service2.id, order: 2, type: 'COMMUNITY_UPDATES', title: 'Community Updates', startTime: '10:20', duration: 10 },
      { servicePlanId: service2.id, order: 3, type: 'SERMON', title: 'Sermon', startTime: '10:30', duration: 35 },
      { servicePlanId: service2.id, order: 4, type: 'WORSHIP_COMMUNION', title: 'Worship & Communion', startTime: '11:05', duration: 15 },
      { servicePlanId: service2.id, order: 5, type: 'CLOSE', title: 'Close', startTime: '11:20', duration: 10 },
      { servicePlanId: service2.id, order: 6, type: 'TEARDOWN', title: 'Teardown', startTime: '11:30', duration: 45 },
    ],
  })

  // Segments for service3
  await prisma.serviceSegment.createMany({
    data: [
      { servicePlanId: service3.id, order: 0, type: 'SETUP', title: 'Setup', startTime: '08:00', duration: 90 },
      { servicePlanId: service3.id, order: 1, type: 'WORSHIP_OPENING', title: 'Opening Worship', startTime: '10:00', duration: 20 },
      { servicePlanId: service3.id, order: 2, type: 'COMMUNITY_UPDATES', title: 'Community Updates', startTime: '10:20', duration: 10 },
      { servicePlanId: service3.id, order: 3, type: 'SERMON', title: 'Sermon', startTime: '10:30', duration: 35 },
      { servicePlanId: service3.id, order: 4, type: 'WORSHIP_COMMUNION', title: 'Worship & Communion', startTime: '11:05', duration: 15 },
      { servicePlanId: service3.id, order: 5, type: 'CLOSE', title: 'Close', startTime: '11:20', duration: 10 },
      { servicePlanId: service3.id, order: 6, type: 'TEARDOWN', title: 'Teardown', startTime: '11:30', duration: 45 },
    ],
  })

  console.log('Assignments created')

  // Availability
  await prisma.availability.createMany({
    data: [
      { userId: member6.id, servicePlanId: service1.id, status: 'AVAILABLE' },
      { userId: worshipLeader.id, servicePlanId: service1.id, status: 'AVAILABLE' },
      { userId: member1.id, servicePlanId: service1.id, status: 'AVAILABLE' },
      { userId: member2.id, servicePlanId: service1.id, status: 'TENTATIVE', notes: 'May be late' },
      { userId: member4.id, servicePlanId: service1.id, status: 'UNAVAILABLE', notes: 'Out of town' },
      { userId: member5.id, servicePlanId: service1.id, status: 'AVAILABLE' },
      { userId: member6.id, servicePlanId: service2.id, status: 'AVAILABLE' },
      { userId: worshipLeader.id, servicePlanId: service2.id, status: 'AVAILABLE' },
      { userId: member1.id, servicePlanId: service2.id, status: 'AVAILABLE' },
    ],
  })

  console.log('Availability created')

  // Chat messages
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
        userId: member6.id,
        content: 'Setup team — we need everyone there by 8am this Sunday. Extra chairs needed for Easter.',
        isAnnouncement: true,
      },
    ],
  })

  // Notifications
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
      {
        userId: member6.id,
        type: 'SCHEDULE_PUBLISHED',
        title: 'Schedule Published',
        body: `The schedule for ${thisSunday.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })} has been published. Check your assignments.`,
        link: `/services/${service1.id}`,
        read: false,
      },
    ],
  })

  console.log('Seed complete!')
  console.log('\nDemo accounts:')
  console.log('  admin@church.com     / password  (Admin)')
  console.log('  logistics@church.com / password  (Admin)')
  console.log('  worship@church.com   / password  (Leader - Worship)')
  console.log('  prayer@church.com    / password  (Leader - Prayer)')
  console.log('  jonah@church.com     / password  (Leader - Setup)')
  console.log('  member1@church.com   / password  (Member)')
  console.log('  member2@church.com   / password  (Member)')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
