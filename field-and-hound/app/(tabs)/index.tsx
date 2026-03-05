// SPOT — Home Screen "The Kennel"
// Shows the user's progress, recent sightings, and daily breed spotlight

import React, { useMemo } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  Pressable,
  Text,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import Colors from '../../constants/Colors';
import { BREEDS, TOTAL_POSSIBLE_POINTS, RARITY_COLORS } from '../../constants/Breeds';
import { useCollection } from '../../hooks/useCollection';
import VintageCard from '../../components/VintageCard';
import Divider from '../../components/Divider';
import { Display, Heading, Subheading, Body, Caption, Label } from '../../components/VintageText';
import RarityBadge from '../../components/RarityBadge';

// Progress bar with vintage fill style
function ProgressBar({ progress, color = Colors.forest }: { progress: number; color?: string }) {
  return (
    <View style={pStyles.track}>
      <View style={[pStyles.fill, { width: `${Math.min(100, progress * 100)}%`, backgroundColor: color }]} />
    </View>
  );
}
const pStyles = StyleSheet.create({
  track: { height: 6, backgroundColor: Colors.creamDark, borderRadius: 3, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 3 },
});

export default function HomeScreen() {
  const { spotted, sightings, totalPoints, spottedCount, totalBreeds } = useCollection();

  // Daily breed of the day — deterministic by date
  const dailyBreed = useMemo(() => {
    const day = Math.floor(Date.now() / 86400000);
    return BREEDS[day % BREEDS.length];
  }, []);

  // Group progress summary
  const groups = ['Sporting', 'Hound', 'Working', 'Terrier', 'Toy', 'Non-Sporting', 'Herding'];
  const groupProgress = groups.map((g) => {
    const total = BREEDS.filter((b) => b.group === g).length;
    const done = BREEDS.filter((b) => b.group === g && spotted.has(b.id)).length;
    return { group: g, total, done, pct: total > 0 ? done / total : 0 };
  });

  const progressPct = totalBreeds > 0 ? spottedCount / totalBreeds : 0;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* ── App Header ─────────────────────────────────────────── */}
        <View style={styles.header}>
          <View style={styles.headerBorder} />
          <Display style={styles.appTitle}>SPOT</Display>
          <Caption style={styles.tagline}>The Distinguished Dog Spotter's Register</Caption>
          <View style={styles.headerBorder} />
        </View>

        {/* ── Master Progress ────────────────────────────────────── */}
        <VintageCard style={styles.progressCard}>
          <View style={styles.progressRow}>
            <View style={styles.progressStat}>
              <Heading style={styles.bigStat}>{spottedCount}</Heading>
              <Label>Breeds Spotted</Label>
            </View>
            <View style={styles.progressDivider} />
            <View style={styles.progressStat}>
              <Heading style={styles.bigStat}>{totalPoints}</Heading>
              <Label>Points Earned</Label>
            </View>
            <View style={styles.progressDivider} />
            <View style={styles.progressStat}>
              <Heading style={styles.bigStat}>{totalBreeds - spottedCount}</Heading>
              <Label>Remaining</Label>
            </View>
          </View>
          <ProgressBar progress={progressPct} />
          <Caption style={{ marginTop: 6, textAlign: 'center' }}>
            {(progressPct * 100).toFixed(1)}% of the register complete
          </Caption>
        </VintageCard>

        {/* ── Breed of the Day ───────────────────────────────────── */}
        <Divider />
        <Label style={styles.sectionLabel}>Today's Quarry</Label>
        <Pressable
          onPress={() => router.push(`/breed/${dailyBreed.id}` as any)}
          style={({ pressed }) => [{ opacity: pressed ? 0.85 : 1 }]}
        >
          <VintageCard variant="elevated" style={styles.dailyCard}>
            <View style={styles.dailyTop}>
              <View style={{ flex: 1 }}>
                <Label style={{ color: Colors.gold }}>Breed of the Day</Label>
                <Subheading style={{ marginTop: 4 }}>{dailyBreed.name}</Subheading>
                <Label style={{ color: Colors.inkLight, marginTop: 2 }}>
                  {dailyBreed.group} · {dailyBreed.origin}
                </Label>
              </View>
              <RarityBadge rarity={dailyBreed.rarity} />
            </View>
            <Divider style={{ marginVertical: 10 }} />
            <Body style={{ fontStyle: 'italic' }}>{dailyBreed.fieldNote}</Body>
            <View style={styles.dailyPoints}>
              <Text style={styles.pointsPill}>+{dailyBreed.points} pts</Text>
              {spotted.has(dailyBreed.id) && (
                <Text style={styles.spotStamp}>✓ SPOTTED</Text>
              )}
            </View>
          </VintageCard>
        </Pressable>

        {/* ── Quick Actions ──────────────────────────────────────── */}
        <Divider />
        <Label style={styles.sectionLabel}>The Field</Label>
        <View style={styles.actionsRow}>
          <Pressable
            style={({ pressed }) => [styles.actionBtn, { opacity: pressed ? 0.8 : 1 }]}
            onPress={() => router.push('/hunt')}
          >
            <View style={[styles.actionIcon, { backgroundColor: Colors.forest }]}>
              <Text style={styles.actionIconText}>◎</Text>
            </View>
            <Subheading style={styles.actionLabel}>Hunt</Subheading>
            <Caption>Spot a dog</Caption>
          </Pressable>
          <Pressable
            style={({ pressed }) => [styles.actionBtn, { opacity: pressed ? 0.8 : 1 }]}
            onPress={() => router.push('/quiz')}
          >
            <View style={[styles.actionIcon, { backgroundColor: Colors.burgundy }]}>
              <Text style={styles.actionIconText}>?</Text>
            </View>
            <Subheading style={styles.actionLabel}>Quiz</Subheading>
            <Caption>Test yourself</Caption>
          </Pressable>
          <Pressable
            style={({ pressed }) => [styles.actionBtn, { opacity: pressed ? 0.8 : 1 }]}
            onPress={() => router.push('/leaderboard')}
          >
            <View style={[styles.actionIcon, { backgroundColor: Colors.gold }]}>
              <Text style={styles.actionIconText}>★</Text>
            </View>
            <Subheading style={styles.actionLabel}>Rankings</Subheading>
            <Caption>Nationwide</Caption>
          </Pressable>
        </View>

        {/* ── Group Progress ─────────────────────────────────────── */}
        <Divider />
        <Label style={styles.sectionLabel}>Progress by Group</Label>
        <VintageCard variant="inset">
          {groupProgress.map((g, i) => (
            <View key={g.group}>
              <View style={styles.groupRow}>
                <Body style={{ flex: 1, fontWeight: '600' }}>{g.group}</Body>
                <Caption style={{ marginRight: 10 }}>
                  {g.done}/{g.total}
                </Caption>
                <View style={{ width: 80 }}>
                  <ProgressBar
                    progress={g.pct}
                    color={g.pct === 1 ? Colors.gold : Colors.forestMid}
                  />
                </View>
              </View>
              {i < groupProgress.length - 1 && <Divider style={{ marginVertical: 8 }} />}
            </View>
          ))}
        </VintageCard>

        {/* ── Recent Sightings ───────────────────────────────────── */}
        {sightings.length > 0 && (
          <>
            <Divider />
            <Label style={styles.sectionLabel}>Recent Sightings</Label>
            {sightings.slice(0, 5).map((s) => {
              const breed = BREEDS.find((b) => b.id === s.breedId);
              if (!breed) return null;
              const date = new Date(s.date);
              return (
                <VintageCard key={s.id} style={styles.sightingRow}>
                  <View style={styles.sightingInner}>
                    <View style={{ flex: 1 }}>
                      <Body style={{ fontWeight: '600' }}>{breed.name}</Body>
                      <Caption>
                        {date.toLocaleDateString('en-GB', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                        })}
                      </Caption>
                      {s.notes ? <Caption style={{ fontStyle: 'italic' }}>{s.notes}</Caption> : null}
                    </View>
                    <Text style={[styles.pointsPill, { marginLeft: 8 }]}>+{breed.points}</Text>
                  </View>
                </VintageCard>
              );
            })}
          </>
        )}

        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.cream },
  scroll: { flex: 1 },
  content: { paddingHorizontal: 20, paddingTop: 8 },

  header: { alignItems: 'center', paddingVertical: 20 },
  headerBorder: { width: '100%', height: 1, backgroundColor: Colors.border },
  appTitle: {
    fontSize: 44,
    letterSpacing: 10,
    color: Colors.forest,
    marginVertical: 8,
  },
  tagline: { letterSpacing: 1.5, textAlign: 'center', marginBottom: 8 },

  progressCard: { marginTop: 8 },
  progressRow: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 14 },
  progressStat: { alignItems: 'center', gap: 4 },
  progressDivider: { width: 1, backgroundColor: Colors.border },
  bigStat: { fontSize: 30, color: Colors.forest },

  sectionLabel: { marginBottom: 10 },

  dailyCard: { marginBottom: 4 },
  dailyTop: { flexDirection: 'row', alignItems: 'flex-start' },
  dailyPoints: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 12 },
  pointsPill: {
    backgroundColor: Colors.forest,
    color: Colors.creamLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 2,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
    overflow: 'hidden',
  },
  spotStamp: {
    color: Colors.spotGreen,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.5,
  },

  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
    gap: 10,
  },
  actionBtn: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: Colors.creamLight,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 4,
    paddingVertical: 16,
    gap: 6,
  },
  actionIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionIconText: { fontSize: 20, color: Colors.creamLight, fontWeight: '700' },
  actionLabel: { fontSize: 13, textAlign: 'center' },

  groupRow: { flexDirection: 'row', alignItems: 'center' },

  sightingRow: { marginBottom: 8, padding: 12 },
  sightingInner: { flexDirection: 'row', alignItems: 'center' },
});
