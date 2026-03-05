import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Breed, BREEDS } from '../constants/Breeds';

const COLLECTION_KEY = '@spot_collection_v1';
const SIGHTINGS_KEY = '@spot_sightings_v1';

export interface Sighting {
  id: string;          // unique sighting id
  breedId: string;
  photoUri?: string;   // local photo path
  location?: string;   // optional user note
  date: string;        // ISO date string
  notes?: string;
}

export interface CollectionState {
  spottedBreedIds: Set<string>;    // breeds confirmed spotted
  sightings: Sighting[];           // all individual sightings
  totalPoints: number;
}

export function useCollection() {
  const [spotted, setSpotted] = useState<Set<string>>(new Set());
  const [sightings, setSightings] = useState<Sighting[]>([]);
  const [loading, setLoading] = useState(true);

  // Load saved data on mount
  useEffect(() => {
    (async () => {
      try {
        const [savedSpotted, savedSightings] = await Promise.all([
          AsyncStorage.getItem(COLLECTION_KEY),
          AsyncStorage.getItem(SIGHTINGS_KEY),
        ]);
        if (savedSpotted) {
          setSpotted(new Set(JSON.parse(savedSpotted)));
        }
        if (savedSightings) {
          setSightings(JSON.parse(savedSightings));
        }
      } catch (e) {
        console.error('Failed to load collection', e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // Persist whenever state changes
  const persistSpotted = useCallback(async (ids: Set<string>) => {
    try {
      await AsyncStorage.setItem(COLLECTION_KEY, JSON.stringify([...ids]));
    } catch (e) {
      console.error('Failed to save spotted', e);
    }
  }, []);

  const persistSightings = useCallback(async (list: Sighting[]) => {
    try {
      await AsyncStorage.setItem(SIGHTINGS_KEY, JSON.stringify(list));
    } catch (e) {
      console.error('Failed to save sightings', e);
    }
  }, []);

  // Add a new sighting (and mark breed as spotted if first time)
  const addSighting = useCallback(
    async (breedId: string, photoUri?: string, notes?: string) => {
      const sighting: Sighting = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        breedId,
        photoUri,
        notes,
        date: new Date().toISOString(),
      };

      const newSightings = [sighting, ...sightings];
      setSightings(newSightings);
      await persistSightings(newSightings);

      if (!spotted.has(breedId)) {
        const newSpotted = new Set(spotted);
        newSpotted.add(breedId);
        setSpotted(newSpotted);
        await persistSpotted(newSpotted);
        return true; // first time spotting — trigger celebration
      }
      return false;
    },
    [sightings, spotted, persistSightings, persistSpotted]
  );

  // Check if a breed has been spotted
  const isSpotted = useCallback((breedId: string) => spotted.has(breedId), [spotted]);

  // Count sightings for a specific breed
  const sightingCount = useCallback(
    (breedId: string) => sightings.filter((s) => s.breedId === breedId).length,
    [sightings]
  );

  // Calculate total points
  const totalPoints = BREEDS.filter((b) => spotted.has(b.id)).reduce(
    (sum, b) => sum + b.points,
    0
  );

  return {
    spotted,
    sightings,
    loading,
    totalPoints,
    addSighting,
    isSpotted,
    sightingCount,
    spottedCount: spotted.size,
    totalBreeds: BREEDS.length,
  };
}
