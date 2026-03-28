import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'
import { addDays, nextSunday, setHours, subDays } from 'date-fns'

export async function POST() {
  // Only allow seeding if no users exist (first-time setup)
  const existingUsers = await prisma.user.count()
  if (existingUsers > 0) {
    return NextResponse.json({ error: 'Database already seeded. Delete all data first.' }, { status: 400 })
  }

  const hash = (pw: string) => bcrypt.hashSync(pw, 10)

  // Users
  const admin = await prisma.user.create({
    data: { name: 'Sarah Mitchell', email: 'admin@church.com', passwordHash: hash('password'), role: 'ADMIN', phone: '(555) 100-0001' },
  })
  const logistics = await prisma.user.create({
    data: { name: 'David Chen', email: 'logistics@church.com', passwordHash: hash('password'), role: 'ADMIN', phone: '(555) 100-0002' },
  })
  const worshipLeader = await prisma.user.create({
    data: { name: 'Grace Williams', email: 'worship@church.com', passwordHash: hash('password'), role: 'LEADER', phone: '(555) 100-0003' },
  })
  const prayerLeader = await prisma.user.create({
    data: { name: 'Marcus Johnson', email: 'prayer@church.com', passwordHash: hash('password'), role: 'LEADER', phone: '(555) 100-0004' },
  })
  const member1 = await prisma.user.create({
    data: { name: 'Emily Rodriguez', email: 'member1@church.com', passwordHash: hash('password'), role: 'MEMBER', phone: '(555) 100-0005' },
  })
  const member2 = await prisma.user.create({
    data: { name: 'James Thompson', email: 'member2@church.com', passwordHash: hash('password'), role: 'MEMBER', phone: '(555) 100-0006' },
  })
  const member3 = await prisma.user.create({
    data: { name: 'Aisha Patel', email: 'member3@church.com', passwordHash: hash('password'), role: 'MEMBER', phone: '(555) 100-0007' },
  })
  const member4 = await prisma.user.create({
    data: { name: 'Noah Kim', email: 'member4@church.com', passwordHash: hash('password'), role: 'MEMBER', phone: '(555) 100-0008' },
  })
  const member5 = await prisma.user.create({
    data: { name: 'Olivia Brown', email: 'member5@church.com', passwordHash: hash('password'), role: 'MEMBER', phone: '(555) 100-0009' },
  })
  const member6 = await prisma.user.create({
    data: { name: 'Jonah Ladesic', email: 'jonah@church.com', passwordHash: hash('password'), role: 'LEADER', phone: '(555) 100-0010' },
  })

  // Groups
  const worshipGroup = await prisma.group.create({ data: { name: 'Worship Team', type: 'WORSHIP', leaderId: worshipLeader.id } })
  const prayerGroup = await prisma.group.create({ data: { name: 'Prayer Team', type: 'PRAYER', leaderId: prayerLeader.id } })
  const setupGroup = await prisma.group.create({ data: { name: 'Setup Crew', type: 'SETUP', leaderId: member6.id } })
  const soundGroup = await prisma.group.create({ data: { name: 'Sound & Tech', type: 'SOUND', leaderId: logistics.id } })
  const captureGroup = await prisma.group.create({ data: { name: 'Capture Team', type: 'CAPTURE', leaderId: member3.id } })
  const hospitalityGroup = await prisma.group.create({ data: { name: 'Hospitality Team', type: 'HOSPITALITY', leaderId: member5.id } })

  // Memberships
  const memberships = [
    { userId: worshipLeader.id, groupId: worshipGroup.id }, { userId: member1.id, groupId: worshipGroup.id },
    { userId: member2.id, groupId: worshipGroup.id }, { userId: member4.id, groupId: worshipGroup.id },
    { userId: member6.id, groupId: worshipGroup.id },
    { userId: prayerLeader.id, groupId: prayerGroup.id }, { userId: member1.id, groupId: prayerGroup.id },
    { userId: member3.id, groupId: prayerGroup.id }, { userId: member5.id, groupId: prayerGroup.id },
    { userId: member6.id, groupId: setupGroup.id }, { userId: admin.id, groupId: setupGroup.id },
    { userId: member2.id, groupId: setupGroup.id }, { userId: member4.id, groupId: setupGroup.id },
    { userId: logistics.id, groupId: soundGroup.id }, { userId: member2.id, groupId: soundGroup.id },
    { userId: member3.id, groupId: captureGroup.id }, { userId: member4.id, groupId: captureGroup.id },
    { userId: member5.id, groupId: hospitalityGroup.id }, { userId: member1.id, groupId: hospitalityGroup.id },
    { userId: member6.id, groupId: hospitalityGroup.id },
  ]
  for (const m of memberships) {
    await prisma.groupMember.upsert({ where: { userId_groupId: m }, update: {}, create: m })
  }

  // Team Presets
  await prisma.teamPreset.create({
    data: { name: 'Setup Lead', type: 'SETUP_LEAD', members: { create: [
      { userId: member6.id, roleName: 'Setup Lead' }, { userId: admin.id, roleName: 'Setup Co-Lead' },
    ]}},
  })
  await prisma.teamPreset.create({
    data: { name: 'Setup Team', type: 'SETUP_TEAM', members: { create: [
      { userId: member6.id, roleName: 'Setup Lead' }, { userId: member2.id, roleName: 'Chairs & Tables' },
      { userId: member4.id, roleName: 'Stage Setup' }, { userId: admin.id, roleName: 'A/V Setup' },
    ]}},
  })
  await prisma.teamPreset.create({
    data: { name: 'Worship Team', type: 'WORSHIP_TEAM', members: { create: [
      { userId: worshipLeader.id, roleName: 'Worship Leader' }, { userId: member1.id, roleName: 'Vocalist' },
      { userId: member2.id, roleName: 'Guitarist' }, { userId: member4.id, roleName: 'Drummer' },
      { userId: member6.id, roleName: 'Keys' },
    ]}},
  })
  await prisma.teamPreset.create({
    data: { name: 'Hospitality Team', type: 'HOSPITALITY_TEAM', members: { create: [
      { userId: member5.id, roleName: 'Hospitality Lead' }, { userId: member1.id, roleName: 'Welcome & Greeter' },
      { userId: member6.id, roleName: 'Coffee & Refreshments' },
    ]}},
  })

  // Services
  const thisSunday = nextSunday(new Date())
  const nextSundayDate = addDays(thisSunday, 7)
  const sundayAfter = addDays(thisSunday, 14)
  const lastSunday = subDays(thisSunday, 7)

  const pastService = await prisma.servicePlan.create({
    data: { date: setHours(lastSunday, 10), title: `Sunday Service — ${lastSunday.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}`, status: 'FINALIZED', notes: 'Regular Sunday service' },
  })
  const service1 = await prisma.servicePlan.create({
    data: { date: setHours(thisSunday, 10), title: `Sunday Service — ${thisSunday.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}`, status: 'PUBLISHED', notes: 'Easter Sunday — special service format' },
  })
  const service2 = await prisma.servicePlan.create({
    data: { date: setHours(nextSundayDate, 10), title: `Sunday Service — ${nextSundayDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}`, status: 'DRAFT' },
  })
  const service3 = await prisma.servicePlan.create({
    data: { date: setHours(sundayAfter, 10), title: `Sunday Service — ${sundayAfter.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}`, status: 'DRAFT', notes: 'Guest speaker week' },
  })

  // Segments for all services
  const segmentTemplate = [
    { order: 0, type: 'SETUP', title: 'Setup', startTime: '08:00', duration: 90 },
    { order: 1, type: 'WORSHIP_OPENING', title: 'Opening Worship', startTime: '10:00', duration: 20 },
    { order: 2, type: 'COMMUNITY_UPDATES', title: 'Community Updates', startTime: '10:20', duration: 10 },
    { order: 3, type: 'SERMON', title: 'Sermon', startTime: '10:30', duration: 35 },
    { order: 4, type: 'WORSHIP_COMMUNION', title: 'Worship & Communion', startTime: '11:05', duration: 15 },
    { order: 5, type: 'CLOSE', title: 'Close', startTime: '11:20', duration: 10 },
    { order: 6, type: 'TEARDOWN', title: 'Teardown', startTime: '11:30', duration: 45 },
  ]

  for (const svc of [pastService, service2, service3]) {
    await prisma.serviceSegment.createMany({ data: segmentTemplate.map(s => ({ ...s, servicePlanId: svc.id })) })
  }

  // Service1 segments with group assignments
  const setupSeg = await prisma.serviceSegment.create({
    data: { servicePlanId: service1.id, order: 0, type: 'SETUP', title: 'Setup', notes: 'Arrive early — chairs, stage, A/V, signage, coffee station', startTime: '08:00', duration: 90, assignedGroupId: setupGroup.id },
  })
  const seg1 = await prisma.serviceSegment.create({
    data: { servicePlanId: service1.id, order: 1, type: 'WORSHIP_OPENING', title: 'Opening Worship', notes: '3 songs — set list TBD by worship team', startTime: '10:00', duration: 20 },
  })
  const seg2 = await prisma.serviceSegment.create({
    data: { servicePlanId: service1.id, order: 2, type: 'COMMUNITY_UPDATES', title: 'Community Updates', notes: 'Announcements + upcoming events', startTime: '10:20', duration: 10 },
  })
  const seg3 = await prisma.serviceSegment.create({
    data: { servicePlanId: service1.id, order: 3, type: 'SERMON', title: 'Sermon', notes: 'Series: New Beginnings — Week 4', startTime: '10:30', duration: 35 },
  })
  const seg4 = await prisma.serviceSegment.create({
    data: { servicePlanId: service1.id, order: 4, type: 'WORSHIP_COMMUNION', title: 'Worship & Communion', notes: '2 songs during communion', startTime: '11:05', duration: 15 },
  })
  const seg5 = await prisma.serviceSegment.create({
    data: { servicePlanId: service1.id, order: 5, type: 'CLOSE', title: 'Close', notes: 'Closing prayer + dismissal', startTime: '11:20', duration: 10 },
  })
  const teardownSeg = await prisma.serviceSegment.create({
    data: { servicePlanId: service1.id, order: 6, type: 'TEARDOWN', title: 'Teardown', notes: 'Break down stage, stack chairs, clean up coffee station, pack A/V', startTime: '11:30', duration: 45, assignedGroupId: setupGroup.id },
  })

  // Assignments
  await prisma.assignment.createMany({
    data: [
      { segmentId: setupSeg.id, userId: member6.id, roleName: 'Setup Lead', status: 'ACCEPTED', arrivalTime: '07:30' },
      { segmentId: setupSeg.id, userId: member2.id, roleName: 'Chairs & Tables', status: 'ACCEPTED', arrivalTime: '08:00' },
      { segmentId: setupSeg.id, userId: member4.id, roleName: 'Stage Setup', status: 'PENDING', arrivalTime: '08:00' },
      { segmentId: setupSeg.id, userId: admin.id, roleName: 'A/V Setup', status: 'ACCEPTED', arrivalTime: '08:00' },
      { segmentId: seg1.id, userId: worshipLeader.id, roleName: 'Worship Leader', status: 'ACCEPTED', arrivalTime: '09:00' },
      { segmentId: seg1.id, userId: member1.id, roleName: 'Vocalist', status: 'ACCEPTED', arrivalTime: '09:00' },
      { segmentId: seg1.id, userId: member2.id, roleName: 'Guitarist', status: 'PENDING', arrivalTime: '09:00' },
      { segmentId: seg1.id, userId: member4.id, roleName: 'Drummer', status: 'DECLINED', arrivalTime: '09:00' },
      { segmentId: seg1.id, userId: member6.id, roleName: 'Keys', status: 'ACCEPTED', arrivalTime: '09:00' },
      { segmentId: seg2.id, userId: logistics.id, roleName: 'Emcee', status: 'ACCEPTED', arrivalTime: '09:30' },
      { segmentId: seg3.id, userId: admin.id, roleName: 'Speaker', status: 'ACCEPTED', arrivalTime: '09:00' },
      { segmentId: seg3.id, userId: member3.id, roleName: 'Photographer', status: 'PENDING', arrivalTime: '09:30' },
      { segmentId: seg4.id, userId: worshipLeader.id, roleName: 'Worship Leader', status: 'ACCEPTED', arrivalTime: '09:00' },
      { segmentId: seg4.id, userId: prayerLeader.id, roleName: 'Prayer', status: 'PENDING', arrivalTime: '09:30' },
      { segmentId: seg5.id, userId: prayerLeader.id, roleName: 'Closing Prayer', status: 'ACCEPTED', arrivalTime: '09:30' },
      { segmentId: teardownSeg.id, userId: member6.id, roleName: 'Teardown Lead', status: 'ACCEPTED' },
      { segmentId: teardownSeg.id, userId: member2.id, roleName: 'Chairs & Tables', status: 'ACCEPTED' },
      { segmentId: teardownSeg.id, userId: member4.id, roleName: 'Stage Breakdown', status: 'PENDING' },
      { segmentId: seg1.id, userId: member5.id, roleName: 'Hospitality Lead', status: 'ACCEPTED', arrivalTime: '09:00' },
    ],
  })

  // Availability
  await prisma.availability.createMany({
    data: [
      { userId: member6.id, servicePlanId: service1.id, status: 'AVAILABLE' },
      { userId: worshipLeader.id, servicePlanId: service1.id, status: 'AVAILABLE' },
      { userId: member1.id, servicePlanId: service1.id, status: 'AVAILABLE' },
      { userId: member2.id, servicePlanId: service1.id, status: 'TENTATIVE', notes: 'May be late' },
      { userId: member4.id, servicePlanId: service1.id, status: 'UNAVAILABLE', notes: 'Out of town' },
      { userId: member5.id, servicePlanId: service1.id, status: 'AVAILABLE' },
    ],
  })

  // Messages
  await prisma.message.createMany({
    data: [
      { groupId: worshipGroup.id, userId: worshipLeader.id, content: 'Hey team! Practice is this Thursday at 6pm.', isAnnouncement: true },
      { groupId: setupGroup.id, userId: member6.id, content: 'Setup team — everyone there by 8am this Sunday. Extra chairs needed for Easter.', isAnnouncement: true },
    ],
  })

  return NextResponse.json({ success: true, message: 'Database seeded successfully' })
}
