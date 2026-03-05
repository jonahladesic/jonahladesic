// SPOT — Leaderboard Screen "The Championship"
// Nationwide dog spotting rankings

import React, { useState } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  Pressable,
  Text,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Colors from '../../constants/Colors';
import { useCollection } from '../../hooks/useCollection';
import VintageCard from '../../components/VintageCard';
import Divider from '../../components/Divider';
import { Heading, Subheading, Body, Caption, Label } from '../../components/VintageText';

// ── Mock nationwide leaderboard data ──────────────────────────────────────────
// In a production app, this would be fetched from a backend (e.g. Supabase, Firebase)
const MOCK_LEADERS = [
  { rank: 1, name: 'Margaret H.', city: 'Edinburgh', spotted: 61, points: 2480, badge: '★' },
  { rank: 2, name: 'Charles B.', city: 'Bath', spotted: 54, points: 2105, badge: '★' },
  { rank: 3, name: 'Eleanor F.', city: 'London', spotted: 51, points: 1990, badge: '★' },
  { rank: 4, name: 'Robert A.', city: 'Dublin', spotted: 48, points: 1870, badge: null },
  { rank: 5, name: 'Cordelia M.', city: 'York', spotted: 44, points: 1720, badge: null },
  { rank: 6, name: 'Thomas W.', city: 'Bristol', spotted: 41, points: 1610, badge: null },
  { rank: 7, name: 'Beatrice C.', city: 'Oxford', spotted: 39, points: 1540, badge: null },
  { rank: 8, name: 'Arthur P.', city: 'Cambridge', spotted: 36, points: 1420, badge: null },
  { rank: 9, name: 'Harriet J.', city: 'Brighton', spotted: 33, points: 1290, badge: null },
  { rank: 10, name: 'Frederick N.', city: 'Manchester', spotted: 30, points: 1150, badge: null },
  { rank: 11, name: 'Violet K.', city: 'Norwich', spotted: 28, points: 1080, badge: null },
  { rank: 12, name: 'William D.', city: 'Exeter', spotted: 25, points: 970, badge: null },
  { rank: 13, name: 'Agnes T.', city: 'Chester', spotted: 22, points: 845, badge: null },
  { rank: 14, name: 'Hugo L.', city: 'Aberdeen', spotted: 19, points: 730, badge: null },
  { rank: 15, name: 'Clara S.', city: 'Salisbury', spotted: 16, points: 620, badge: null },
];

const RECENT_SPOTS = [
  { user: 'Margaret H.', city: 'Edinburgh', breed: 'Borzoi', ago: '2 min ago', points: 30 },
  { user: 'Charles B.', city: 'Bath', breed: 'Afghan Hound', ago: '7 min ago', points: 30 },
  { user: 'Eleanor F.', city: 'London', breed: 'Vizsla', ago: '14 min ago', points: 15 },
  { user: 'Cordelia M.', city: 'York', breed: 'Saluki', ago: '31 min ago', points: 30 },
  { user: 'Thomas W.', city: 'Bristol', breed: 'Golden Retriever', ago: '1 hr ago', points: 5 },
];

type LeaderboardTab = 'all-time' | 'weekly' | 'nearby';

const MEDAL = ['🥇', '🥈', '🥉'];

export default function LeaderboardScreen() {
  const { totalPoints, spottedCount } = useCollection();
  const [activeTab, setActiveTab] = useState<LeaderboardTab>('all-time');

  // Insert the local user into the rankings
  const userRank = MOCK_LEADERS.findIndex((l) => l.points < totalPoints);
  const effectiveRank = userRank === -1 ? MOCK_LEADERS.length + 1 : userRank + 1;

  const podium = MOCK_LEADERS.slice(0, 3);
  const rest = MOCK_LEADERS.slice(3);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Header ──────────────────────────────────────────────── */}
        <View style={styles.pageHeader}>
          <Label>The Championship</Label>
          <Heading>Nationwide Rankings</Heading>
          <Body>The finest spotters across the nation, ranked by total points.</Body>
        </View>

        {/* ── Your Position ───────────────────────────────────────── */}
        <VintageCard variant="elevated" style={styles.yourCard}>
          <Label style={{ color: Colors.gold, marginBottom: 4 }}>Your Standing</Label>
          <View style={styles.yourRow}>
            <View style={styles.yourRank}>
              <Text style={styles.yourRankNumber}>#{effectiveRank}</Text>
              <Label>Nationwide</Label>
            </View>
            <View style={styles.yourStatsDivider} />
            <View style={styles.yourStats}>
              <View style={styles.yourStatItem}>
                <Text style={styles.yourStatVal}>{totalPoints}</Text>
                <Label>Points</Label>
              </View>
              <View style={styles.yourStatItem}>
                <Text style={styles.yourStatVal}>{spottedCount}</Text>
                <Label>Spotted</Label>
              </View>
            </View>
          </View>
          {totalPoints === 0 && (
            <>
              <Divider style={{ marginVertical: 10 }} />
              <Caption style={{ fontStyle: 'italic' }}>
                Head to The Hunt to start spotting and earn your first points.
              </Caption>
            </>
          )}
        </VintageCard>

        {/* ── Tab Selector ────────────────────────────────────────── */}
        <View style={styles.tabs}>
          {(['all-time', 'weekly', 'nearby'] as LeaderboardTab[]).map((t) => (
            <Pressable
              key={t}
              style={[styles.tab, activeTab === t && styles.tabActive]}
              onPress={() => setActiveTab(t)}
            >
              <Text style={[styles.tabText, activeTab === t && styles.tabTextActive]}>
                {t === 'all-time' ? 'ALL TIME' : t === 'weekly' ? 'THIS WEEK' : 'NEARBY'}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* ── Podium (Top 3) ──────────────────────────────────────── */}
        <View style={styles.podium}>
          {/* 2nd place */}
          <Pressable style={[styles.podiumBlock, styles.podiumSecond]}>
            <Text style={styles.podiumMedal}>{MEDAL[1]}</Text>
            <Body style={styles.podiumName} numberOfLines={1}>{podium[1].name}</Body>
            <Caption style={styles.podiumCity}>{podium[1].city}</Caption>
            <Text style={styles.podiumPoints}>{podium[1].points}</Text>
            <Label style={{ marginTop: 2 }}>pts</Label>
          </Pressable>

          {/* 1st place */}
          <Pressable style={[styles.podiumBlock, styles.podiumFirst]}>
            <Text style={styles.podiumMedal}>{MEDAL[0]}</Text>
            <Body style={[styles.podiumName, { color: Colors.inkDark }]} numberOfLines={1}>
              {podium[0].name}
            </Body>
            <Caption style={styles.podiumCity}>{podium[0].city}</Caption>
            <Text style={[styles.podiumPoints, { color: Colors.gold, fontSize: 22 }]}>
              {podium[0].points}
            </Text>
            <Label style={{ marginTop: 2 }}>pts</Label>
          </Pressable>

          {/* 3rd place */}
          <Pressable style={[styles.podiumBlock, styles.podiumThird]}>
            <Text style={styles.podiumMedal}>{MEDAL[2]}</Text>
            <Body style={styles.podiumName} numberOfLines={1}>{podium[2].name}</Body>
            <Caption style={styles.podiumCity}>{podium[2].city}</Caption>
            <Text style={styles.podiumPoints}>{podium[2].points}</Text>
            <Label style={{ marginTop: 2 }}>pts</Label>
          </Pressable>
        </View>

        {/* ── Rest of Rankings ────────────────────────────────────── */}
        <VintageCard variant="inset" style={{ padding: 0 }}>
          {rest.map((entry, i) => (
            <View key={entry.rank}>
              <View style={styles.rankRow}>
                <Text style={styles.rankNum}>#{entry.rank}</Text>
                <View style={{ flex: 1 }}>
                  <Body style={{ fontWeight: '600' }}>{entry.name}</Body>
                  <Caption>{entry.city}</Caption>
                </View>
                <View style={styles.rankRight}>
                  <Text style={styles.rankPoints}>{entry.points}</Text>
                  <Caption>{entry.spotted} breeds</Caption>
                </View>
              </View>
              {i < rest.length - 1 && (
                <Divider style={{ marginVertical: 0, marginHorizontal: 16 }} />
              )}
            </View>
          ))}
        </VintageCard>

        {/* ── Live Activity Feed ──────────────────────────────────── */}
        <Divider style={{ marginVertical: 20 }} />
        <Label style={{ marginBottom: 10 }}>Recent Sightings Nationwide</Label>
        {RECENT_SPOTS.map((s, i) => (
          <VintageCard key={i} style={styles.activityRow}>
            <View style={styles.activityInner}>
              <View style={{ flex: 1 }}>
                <Body style={{ fontWeight: '600' }}>
                  {s.user}
                  <Body style={{ fontWeight: '400', color: Colors.inkLight }}>
                    {' '}in {s.city}
                  </Body>
                </Body>
                <Caption>spotted a <Text style={{ fontStyle: 'italic' }}>{s.breed}</Text></Caption>
              </View>
              <View style={styles.activityRight}>
                <Text style={styles.activityPoints}>+{s.points}</Text>
                <Caption>{s.ago}</Caption>
              </View>
            </View>
          </VintageCard>
        ))}

        {/* ── Note about backend ──────────────────────────────────── */}
        <VintageCard variant="inset" style={styles.noteCard}>
          <Label style={{ marginBottom: 6 }}>A Note on Rankings</Label>
          <Caption>
            Live nationwide rankings require a backend service (Supabase or Firebase
            recommended). The figures shown above are illustrative. Connect your preferred
            database to replace this mock data with real-time scores.
          </Caption>
        </VintageCard>

        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.cream },
  scroll: { flex: 1 },
  content: { paddingHorizontal: 20, paddingTop: 16 },

  pageHeader: { marginBottom: 16, gap: 6 },

  yourCard: { marginBottom: 16 },
  yourRow: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  yourRank: { alignItems: 'center', paddingRight: 20 },
  yourRankNumber: { fontSize: 36, fontWeight: '700', color: Colors.forest, letterSpacing: 0.5 },
  yourStatsDivider: { width: 1, height: 50, backgroundColor: Colors.border, marginRight: 20 },
  yourStats: { flexDirection: 'row', gap: 24 },
  yourStatItem: { alignItems: 'center', gap: 4 },
  yourStatVal: { fontSize: 22, fontWeight: '700', color: Colors.inkDark },

  tabs: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 3,
    marginBottom: 16,
    overflow: 'hidden',
  },
  tab: { flex: 1, paddingVertical: 9, alignItems: 'center', backgroundColor: Colors.creamLight },
  tabActive: { backgroundColor: Colors.forest },
  tabText: { fontSize: 9, letterSpacing: 1.5, fontWeight: '700', color: Colors.inkLight },
  tabTextActive: { color: Colors.creamLight },

  podium: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
    gap: 6,
    marginBottom: 16,
  },
  podiumBlock: {
    flex: 1,
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 4,
    paddingVertical: 12,
    paddingHorizontal: 6,
    backgroundColor: Colors.creamLight,
    borderColor: Colors.border,
  },
  podiumFirst: {
    borderColor: Colors.gold,
    backgroundColor: '#FBF5E5',
    paddingTop: 16,
    paddingBottom: 16,
  },
  podiumSecond: {},
  podiumThird: {},
  podiumMedal: { fontSize: 24, marginBottom: 4 },
  podiumName: { fontWeight: '700', textAlign: 'center', fontSize: 12 },
  podiumCity: { textAlign: 'center', marginTop: 2 },
  podiumPoints: { fontSize: 18, fontWeight: '700', color: Colors.inkMid, marginTop: 6 },

  rankRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  rankNum: { fontSize: 12, fontWeight: '700', color: Colors.inkLight, width: 28, letterSpacing: 0.5 },
  rankRight: { alignItems: 'flex-end', gap: 2 },
  rankPoints: { fontSize: 15, fontWeight: '700', color: Colors.forest },

  activityRow: { marginBottom: 8, padding: 12 },
  activityInner: { flexDirection: 'row', alignItems: 'center' },
  activityRight: { alignItems: 'flex-end', marginLeft: 10, gap: 2 },
  activityPoints: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.gold,
    letterSpacing: 0.5,
  },

  noteCard: { marginTop: 8 },
});
