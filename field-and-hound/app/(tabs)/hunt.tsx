// SPOT — Hunt Screen
// Camera view for photographing dogs; select breed to log the sighting

import React, { useState, useRef, useCallback } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  Pressable,
  Text,
  FlatList,
  TextInput,
  Modal,
  Alert,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import Colors from '../../constants/Colors';
import { BREEDS, Breed, BreedGroup } from '../../constants/Breeds';
import { useCollection } from '../../hooks/useCollection';
import VintageCard from '../../components/VintageCard';
import Divider from '../../components/Divider';
import RarityBadge from '../../components/RarityBadge';
import { Heading, Subheading, Body, Caption, Label } from '../../components/VintageText';

const GROUPS: BreedGroup[] = [
  'Sporting', 'Hound', 'Working', 'Terrier', 'Toy', 'Non-Sporting', 'Herding',
];

export default function HuntScreen() {
  const { addSighting, isSpotted, sightingCount } = useCollection();

  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [selectedGroup, setSelectedGroup] = useState<BreedGroup | null>(null);
  const [selectedBreed, setSelectedBreed] = useState<Breed | null>(null);
  const [notes, setNotes] = useState('');
  const [confirmModal, setConfirmModal] = useState(false);
  const [successModal, setSuccessModal] = useState(false);
  const [firstSpot, setFirstSpot] = useState(false);

  // Open camera or photo library
  const takePhoto = useCallback(async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Camera needed',
        'Please allow Spot to use your camera to photograph dog sightings.',
        [{ text: 'OK' }]
      );
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      quality: 0.8,
      allowsEditing: true,
      aspect: [4, 3],
    });
    if (!result.canceled && result.assets[0]) {
      setPhotoUri(result.assets[0].uri);
    }
  }, []);

  const pickPhoto = useCallback(async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
      allowsEditing: true,
      aspect: [4, 3],
    });
    if (!result.canceled && result.assets[0]) {
      setPhotoUri(result.assets[0].uri);
    }
  }, []);

  // Filter breeds for search/group
  const filteredBreeds = BREEDS.filter((b) => {
    const matchesSearch = b.name.toLowerCase().includes(search.toLowerCase());
    const matchesGroup = selectedGroup ? b.group === selectedGroup : true;
    return matchesSearch && matchesGroup;
  });

  const handleSelectBreed = (breed: Breed) => {
    setSelectedBreed(breed);
    setConfirmModal(true);
  };

  const handleConfirmSighting = async () => {
    if (!selectedBreed) return;
    setConfirmModal(false);
    const wasFirst = await addSighting(selectedBreed.id, photoUri ?? undefined, notes || undefined);
    setFirstSpot(wasFirst);
    setSuccessModal(true);
    setNotes('');
    setPhotoUri(null);
  };

  const handleDismissSuccess = () => {
    setSuccessModal(false);
    setSelectedBreed(null);
    setFirstSpot(false);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* ── Header ────────────────────────────────────────────── */}
        <View style={styles.pageHeader}>
          <Label>The Hunt</Label>
          <Heading>Spot a Dog</Heading>
          <Body>Photograph the dog, then log its breed in the register below.</Body>
        </View>

        {/* ── Photo Capture ─────────────────────────────────────── */}
        <VintageCard variant="elevated" style={styles.photoCard}>
          {photoUri ? (
            <View>
              <Image source={{ uri: photoUri }} style={styles.preview} />
              <Pressable onPress={() => setPhotoUri(null)} style={styles.clearPhoto}>
                <Caption style={{ color: Colors.burgundy, letterSpacing: 1 }}>
                  ✕  CLEAR PHOTO
                </Caption>
              </Pressable>
            </View>
          ) : (
            <View style={styles.photoPlaceholder}>
              <Text style={styles.cameraIcon}>◎</Text>
              <Body style={{ textAlign: 'center', marginBottom: 16 }}>
                Capture your sighting
              </Body>
              <View style={styles.photoButtons}>
                <Pressable
                  style={({ pressed }) => [styles.photoBtn, styles.photoBtnPrimary, { opacity: pressed ? 0.8 : 1 }]}
                  onPress={takePhoto}
                >
                  <Text style={styles.photoBtnTextPrimary}>Camera</Text>
                </Pressable>
                <Pressable
                  style={({ pressed }) => [styles.photoBtn, styles.photoBtnSecondary, { opacity: pressed ? 0.8 : 1 }]}
                  onPress={pickPhoto}
                >
                  <Text style={styles.photoBtnTextSecondary}>Library</Text>
                </Pressable>
              </View>
              <Caption style={{ marginTop: 10, textAlign: 'center' }}>
                A photo is optional — you may log without one
              </Caption>
            </View>
          )}
        </VintageCard>

        {/* ── Breed Search & Select ──────────────────────────────── */}
        <Divider />
        <Label style={{ marginBottom: 10 }}>Identify the Breed</Label>

        {/* Search bar */}
        <View style={styles.searchRow}>
          <TextInput
            style={styles.searchInput}
            placeholder="Search breeds..."
            placeholderTextColor={Colors.inkLight}
            value={search}
            onChangeText={setSearch}
            returnKeyType="search"
          />
          {search.length > 0 && (
            <Pressable onPress={() => setSearch('')} style={styles.clearBtn}>
              <Text style={{ color: Colors.inkLight, fontSize: 16 }}>✕</Text>
            </Pressable>
          )}
        </View>

        {/* Group filter pills */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.groupScroll}
          contentContainerStyle={{ gap: 8, paddingVertical: 2 }}
        >
          <Pressable
            style={[styles.groupPill, !selectedGroup && styles.groupPillActive]}
            onPress={() => setSelectedGroup(null)}
          >
            <Text style={[styles.groupPillText, !selectedGroup && styles.groupPillTextActive]}>
              ALL
            </Text>
          </Pressable>
          {GROUPS.map((g) => (
            <Pressable
              key={g}
              style={[styles.groupPill, selectedGroup === g && styles.groupPillActive]}
              onPress={() => setSelectedGroup(selectedGroup === g ? null : g)}
            >
              <Text style={[styles.groupPillText, selectedGroup === g && styles.groupPillTextActive]}>
                {g.toUpperCase()}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Breed list */}
        <View style={styles.breedList}>
          {filteredBreeds.length === 0 ? (
            <VintageCard variant="inset" style={{ alignItems: 'center', paddingVertical: 20 }}>
              <Caption>No breeds found. Try a different search.</Caption>
            </VintageCard>
          ) : (
            filteredBreeds.map((breed) => (
              <Pressable
                key={breed.id}
                onPress={() => handleSelectBreed(breed)}
                style={({ pressed }) => [
                  styles.breedRow,
                  isSpotted(breed.id) && styles.breedRowSpotted,
                  { opacity: pressed ? 0.85 : 1 },
                ]}
              >
                <View style={{ flex: 1 }}>
                  <View style={styles.breedRowTop}>
                    <Body style={{ fontWeight: '600', flex: 1 }}>{breed.name}</Body>
                    <RarityBadge rarity={breed.rarity} />
                  </View>
                  <Caption style={{ marginTop: 2 }}>
                    {breed.group} · {breed.origin}
                    {sightingCount(breed.id) > 0
                      ? `  ·  spotted ${sightingCount(breed.id)}×`
                      : ''}
                  </Caption>
                </View>
                <View style={styles.breedRowRight}>
                  {isSpotted(breed.id) ? (
                    <Text style={styles.checkmark}>✓</Text>
                  ) : (
                    <Text style={styles.plusPoints}>+{breed.points}</Text>
                  )}
                </View>
              </Pressable>
            ))
          )}
        </View>

        <View style={{ height: 32 }} />
      </ScrollView>

      {/* ── Confirm Sighting Modal ──────────────────────────────── */}
      <Modal visible={confirmModal} transparent animationType="fade">
        <View style={styles.overlay}>
          <VintageCard variant="elevated" style={styles.modalCard}>
            <Label style={{ color: Colors.forest, marginBottom: 4 }}>Log Sighting</Label>
            <Heading>{selectedBreed?.name}</Heading>
            <Caption style={{ marginTop: 2, marginBottom: 12 }}>
              {selectedBreed?.group} · {selectedBreed?.origin}
            </Caption>
            <Divider style={{ marginVertical: 12 }} />
            {photoUri && (
              <Image source={{ uri: photoUri }} style={styles.modalPreview} />
            )}
            <TextInput
              style={styles.notesInput}
              placeholder="Add a field note (optional)..."
              placeholderTextColor={Colors.inkLight}
              value={notes}
              onChangeText={setNotes}
              multiline
              numberOfLines={3}
            />
            <View style={styles.modalButtons}>
              <Pressable
                style={[styles.modalBtn, styles.modalBtnCancel]}
                onPress={() => setConfirmModal(false)}
              >
                <Text style={styles.modalBtnCancelText}>Cancel</Text>
              </Pressable>
              <Pressable
                style={[styles.modalBtn, styles.modalBtnConfirm]}
                onPress={handleConfirmSighting}
              >
                <Text style={styles.modalBtnConfirmText}>Log It</Text>
              </Pressable>
            </View>
          </VintageCard>
        </View>
      </Modal>

      {/* ── Success / First Spot Modal ──────────────────────────── */}
      <Modal visible={successModal} transparent animationType="fade">
        <View style={styles.overlay}>
          <VintageCard variant="elevated" style={styles.modalCard}>
            {firstSpot ? (
              <>
                <Text style={styles.successStar}>★</Text>
                <Label style={{ color: Colors.gold, textAlign: 'center', marginBottom: 4 }}>
                  New Entry
                </Label>
                <Heading style={{ textAlign: 'center' }}>
                  {selectedBreed?.name}
                </Heading>
                <Body style={{ textAlign: 'center', marginTop: 8, fontStyle: 'italic' }}>
                  Added to the register. {selectedBreed?.points} points awarded.
                </Body>
              </>
            ) : (
              <>
                <Text style={styles.successCheck}>✓</Text>
                <Heading style={{ textAlign: 'center' }}>Sighting Logged</Heading>
                <Body style={{ textAlign: 'center', marginTop: 8 }}>
                  Another fine {selectedBreed?.name} in the record books.
                </Body>
              </>
            )}
            <Divider style={{ marginVertical: 16 }} />
            <Pressable style={styles.doneBtn} onPress={handleDismissSuccess}>
              <Text style={styles.doneBtnText}>Carry On</Text>
            </Pressable>
          </VintageCard>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.cream },
  scroll: { flex: 1 },
  content: { paddingHorizontal: 20, paddingTop: 16 },

  pageHeader: { marginBottom: 20, gap: 6 },

  photoCard: { marginBottom: 4 },
  preview: { width: '100%', height: 220, borderRadius: 4 },
  clearPhoto: { alignItems: 'center', marginTop: 10 },
  photoPlaceholder: { alignItems: 'center', paddingVertical: 20 },
  cameraIcon: { fontSize: 48, color: Colors.inkLight, marginBottom: 12 },
  photoButtons: { flexDirection: 'row', gap: 12 },
  photoBtn: {
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 3,
    borderWidth: 1,
  },
  photoBtnPrimary: { backgroundColor: Colors.forest, borderColor: Colors.forest },
  photoBtnSecondary: { backgroundColor: 'transparent', borderColor: Colors.forest },
  photoBtnTextPrimary: { color: Colors.creamLight, fontWeight: '700', letterSpacing: 0.5 },
  photoBtnTextSecondary: { color: Colors.forest, fontWeight: '700', letterSpacing: 0.5 },

  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 3,
    backgroundColor: Colors.creamLight,
    paddingHorizontal: 12,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    height: 42,
    color: Colors.inkDark,
    fontSize: 15,
    letterSpacing: 0.3,
  },
  clearBtn: { padding: 4 },

  groupScroll: { marginBottom: 14 },
  groupPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 2,
    backgroundColor: Colors.creamLight,
  },
  groupPillActive: { backgroundColor: Colors.forest, borderColor: Colors.forest },
  groupPillText: { fontSize: 9, letterSpacing: 1.5, color: Colors.inkLight, fontWeight: '700' },
  groupPillTextActive: { color: Colors.creamLight },

  breedList: { gap: 8 },
  breedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.creamLight,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 4,
    padding: 12,
  },
  breedRowSpotted: { borderColor: Colors.forestLight, backgroundColor: '#F0F5EE' },
  breedRowTop: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  breedRowRight: { marginLeft: 12 },
  checkmark: { fontSize: 18, color: Colors.spotGreen, fontWeight: '700' },
  plusPoints: {
    fontSize: 12,
    color: Colors.gold,
    fontWeight: '700',
    letterSpacing: 0.5,
  },

  // Modals
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(42,31,20,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: { width: '100%', maxWidth: 360 },
  modalPreview: { width: '100%', height: 140, borderRadius: 3, marginBottom: 12 },
  notesInput: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 3,
    padding: 10,
    color: Colors.inkDark,
    fontSize: 14,
    backgroundColor: Colors.cream,
    minHeight: 64,
    textAlignVertical: 'top',
    letterSpacing: 0.3,
  },
  modalButtons: { flexDirection: 'row', gap: 10, marginTop: 16 },
  modalBtn: { flex: 1, paddingVertical: 12, borderRadius: 3, alignItems: 'center', borderWidth: 1 },
  modalBtnCancel: { borderColor: Colors.border, backgroundColor: 'transparent' },
  modalBtnConfirm: { borderColor: Colors.forest, backgroundColor: Colors.forest },
  modalBtnCancelText: { color: Colors.inkMid, fontWeight: '600', letterSpacing: 0.5 },
  modalBtnConfirmText: { color: Colors.creamLight, fontWeight: '700', letterSpacing: 0.5 },

  successStar: { fontSize: 48, textAlign: 'center', color: Colors.gold, marginBottom: 8 },
  successCheck: { fontSize: 44, textAlign: 'center', color: Colors.spotGreen, marginBottom: 8 },
  doneBtn: {
    backgroundColor: Colors.forest,
    paddingVertical: 13,
    borderRadius: 3,
    alignItems: 'center',
  },
  doneBtnText: { color: Colors.creamLight, fontWeight: '700', letterSpacing: 1.5, fontSize: 13 },
});
