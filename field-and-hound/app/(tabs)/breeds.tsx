// SPOT — Breed Registry Screen
// Full list of all breeds, grouped, with spotted/unspotted status

import React, { useState } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  Pressable,
  Text,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Colors from '../../constants/Colors';
import {
  BREEDS,
  Breed,
  BreedGroup,
  RARITY_COLORS,
  RarityTier,
} from '../../constants/Breeds';
import { useCollection } from '../../hooks/useCollection';
import VintageCard from '../../components/VintageCard';
import Divider from '../../components/Divider';
import RarityBadge from '../../components/RarityBadge';
import { Heading, Subheading, Body, Caption, Label } from '../../components/VintageText';

const GROUPS: BreedGroup[] = [
  'Sporting', 'Hound', 'Working', 'Terrier', 'Toy', 'Non-Sporting', 'Herding',
];

type FilterMode = 'all' | 'spotted' | 'unspotted';

export default function BreedsScreen() {
  const { spotted, sightingCount, totalPoints, spottedCount } = useCollection();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<FilterMode>('all');
  const [expandedBreed, setExpandedBreed] = useState<string | null>(null);
  const [expandedGroup, setExpandedGroup] = useState<BreedGroup | null>(null);

  const filteredBreeds = BREEDS.filter((b) => {
    const matchSearch = b.name.toLowerCase().includes(search.toLowerCase());
    const matchFilter =
      filter === 'all' ||
      (filter === 'spotted' && spotted.has(b.id)) ||
      (filter === 'unspotted' && !spotted.has(b.id));
    return matchSearch && matchFilter;
  });

  // Group the filtered breeds
  const grouped = GROUPS.map((g) => ({
    group: g,
    breeds: filteredBreeds.filter((b) => b.group === g),
    total: BREEDS.filter((b) => b.group === g).length,
    spotted: BREEDS.filter((b) => b.group === g && spotted.has(b.id)).length,
  })).filter((g) => g.breeds.length > 0);

  const toggleBreed = (id: string) =>
    setExpandedBreed((prev) => (prev === id ? null : id));

  const toggleGroup = (g: BreedGroup) =>
    setExpandedGroup((prev) => (prev === g ? null : g));

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* ── Header ──────────────────────────────────────────────── */}
        <View style={styles.pageHeader}>
          <Label>The Register</Label>
          <Heading>Breed Registry</Heading>
          <Body>{spottedCount} of {BREEDS.length} breeds entered in the register.</Body>
        </View>

        {/* ── Search ──────────────────────────────────────────────── */}
        <View style={styles.searchRow}>
          <TextInput
            style={styles.searchInput}
            placeholder="Search the register..."
            placeholderTextColor={Colors.inkLight}
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && (
            <Pressable onPress={() => setSearch('')} style={styles.clearBtn}>
              <Text style={{ color: Colors.inkLight }}>✕</Text>
            </Pressable>
          )}
        </View>

        {/* ── Filter Pills ─────────────────────────────────────────── */}
        <View style={styles.filterRow}>
          {(['all', 'spotted', 'unspotted'] as FilterMode[]).map((f) => (
            <Pressable
              key={f}
              style={[styles.filterPill, filter === f && styles.filterPillActive]}
              onPress={() => setFilter(f)}
            >
              <Text style={[styles.filterPillText, filter === f && styles.filterPillTextActive]}>
                {f === 'all' ? 'ALL' : f === 'spotted' ? '✓ SPOTTED' : '○ UNSPOTTED'}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* ── Stats Bar ────────────────────────────────────────────── */}
        <VintageCard variant="inset" style={styles.statsBar}>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Caption style={{ color: Colors.spotGreen, fontWeight: '700', letterSpacing: 1 }}>
                {spottedCount}
              </Caption>
              <Label>Spotted</Label>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Caption style={{ color: Colors.unspotted, fontWeight: '700', letterSpacing: 1 }}>
                {BREEDS.length - spottedCount}
              </Caption>
              <Label>Remaining</Label>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Caption style={{ color: Colors.gold, fontWeight: '700', letterSpacing: 1 }}>
                {totalPoints}
              </Caption>
              <Label>Points</Label>
            </View>
          </View>
        </VintageCard>

        <Divider />

        {/* ── Breed Groups ─────────────────────────────────────────── */}
        {grouped.map(({ group, breeds, total, spotted: groupSpotted }) => {
          const isOpen = expandedGroup === group || search.length > 0;
          return (
            <View key={group} style={styles.groupBlock}>
              {/* Group header / accordion toggle */}
              <Pressable
                style={styles.groupHeader}
                onPress={() => toggleGroup(group)}
                disabled={search.length > 0}
              >
                <View style={styles.groupHeaderLeft}>
                  <Subheading>{group}</Subheading>
                  <Caption style={{ marginLeft: 8 }}>
                    {groupSpotted}/{total}
                  </Caption>
                </View>
                <Text style={styles.chevron}>{isOpen ? '▲' : '▼'}</Text>
              </Pressable>

              {/* Group progress mini-bar */}
              <View style={styles.groupBar}>
                <View
                  style={[
                    styles.groupBarFill,
                    {
                      width: `${(groupSpotted / total) * 100}%`,
                      backgroundColor:
                        groupSpotted === total ? Colors.gold : Colors.forestMid,
                    },
                  ]}
                />
              </View>

              {/* Breed entries */}
              {isOpen &&
                breeds.map((breed) => {
                  const isSpotted = spotted.has(breed.id);
                  const isExpanded = expandedBreed === breed.id;
                  const count = sightingCount(breed.id);
                  return (
                    <Pressable
                      key={breed.id}
                      onPress={() => toggleBreed(breed.id)}
                      style={({ pressed }) => [
                        styles.breedEntry,
                        isSpotted && styles.breedEntrySpotted,
                        { opacity: pressed ? 0.9 : 1 },
                      ]}
                    >
                      {/* Breed name row */}
                      <View style={styles.breedEntryTop}>
                        <View style={styles.breedStatus}>
                          <Text
                            style={[
                              styles.breedStatusDot,
                              { color: isSpotted ? Colors.spotGreen : Colors.unspotted },
                            ]}
                          >
                            {isSpotted ? '●' : '○'}
                          </Text>
                        </View>
                        <View style={{ flex: 1 }}>
                          <Body
                            style={{
                              fontWeight: '600',
                              color: isSpotted ? Colors.inkDark : Colors.inkMid,
                            }}
                          >
                            {breed.name}
                          </Body>
                          {count > 0 && (
                            <Caption style={{ color: Colors.spotGreen }}>
                              {count} sighting{count !== 1 ? 's' : ''}
                            </Caption>
                          )}
                        </View>
                        <View style={styles.breedEntryRight}>
                          <RarityBadge rarity={breed.rarity} />
                          <Caption style={{ marginTop: 4, textAlign: 'right' }}>
                            {breed.points} pts
                          </Caption>
                        </View>
                      </View>

                      {/* Expanded detail */}
                      {isExpanded && (
                        <View style={styles.breedDetail}>
                          <Divider style={{ marginVertical: 10 }} />
                          <Caption style={{ letterSpacing: 1.5, color: Colors.inkLight }}>
                            {breed.origin.toUpperCase()}  ·  {breed.group.toUpperCase()}
                          </Caption>
                          <Body style={{ fontStyle: 'italic', marginTop: 6 }}>
                            "{breed.fieldNote}"
                          </Body>
                        </View>
                      )}
                    </Pressable>
                  );
                })}

              <View style={{ height: 8 }} />
            </View>
          );
        })}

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

  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 3,
    backgroundColor: Colors.creamLight,
    paddingHorizontal: 12,
    marginBottom: 10,
  },
  searchInput: {
    flex: 1,
    height: 42,
    color: Colors.inkDark,
    fontSize: 15,
    letterSpacing: 0.3,
  },
  clearBtn: { padding: 4 },

  filterRow: { flexDirection: 'row', gap: 8, marginBottom: 14 },
  filterPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 2,
  },
  filterPillActive: { backgroundColor: Colors.forest, borderColor: Colors.forest },
  filterPillText: { fontSize: 9, letterSpacing: 1.5, color: Colors.inkLight, fontWeight: '700' },
  filterPillTextActive: { color: Colors.creamLight },

  statsBar: { paddingVertical: 12 },
  statsRow: { flexDirection: 'row', justifyContent: 'space-around' },
  statItem: { alignItems: 'center', gap: 3 },
  statDivider: { width: 1, backgroundColor: Colors.border },

  groupBlock: { marginBottom: 4 },
  groupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  groupHeaderLeft: { flexDirection: 'row', alignItems: 'baseline' },
  chevron: { color: Colors.inkLight, fontSize: 11 },
  groupBar: {
    height: 3,
    backgroundColor: Colors.creamDark,
    marginBottom: 8,
    overflow: 'hidden',
  },
  groupBarFill: { height: '100%' },

  breedEntry: {
    backgroundColor: Colors.creamLight,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    borderRadius: 3,
    padding: 12,
    marginBottom: 6,
  },
  breedEntrySpotted: {
    borderColor: Colors.forestLight,
    backgroundColor: '#F0F5EE',
  },
  breedEntryTop: { flexDirection: 'row', alignItems: 'flex-start' },
  breedStatus: { width: 24, paddingTop: 2 },
  breedStatusDot: { fontSize: 14 },
  breedEntryRight: { alignItems: 'flex-end', marginLeft: 10 },

  breedDetail: {},
});
