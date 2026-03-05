# Spot — The Distinguished Dog Spotter's Register

A mobile app for spotting and collecting dog breeds in the wild. Think Pokémon Go, but for dogs — with a vintage 1960s European kennel-club aesthetic.

---

## Features

| Screen | Name | Description |
|--------|------|-------------|
| 🏠 Home | The Kennel | Dashboard — progress, breed of the day, quick stats |
| 📷 Hunt | The Hunt | Camera + breed picker to log new sightings |
| 📖 Registry | Breed Registry | Full list of 60+ breeds, filtered by group/spotted status |
| ❓ Quiz | The Expert's Test | Adaptive breed ID quiz (4 difficulty levels) |
| 🏆 Leaderboard | The Championship | Nationwide rankings and live activity feed |

---

## Design Philosophy

- **Vintage 60s European** — warm parchment colours, serif typography, fine borders
- **Premium, not techy** — kennel club register, not a startup app
- **Colour palette**: Parchment cream · Forest green · Burgundy · Antique gold

---

## Breed Database

60+ breeds from all 7 AKC groups with:
- Rarity tiers (Common → Very Rare) and point values
- Country of origin
- Vintage-style field notes
- Silhouette hints for the quiz

---

## Getting Started

```bash
cd field-and-hound
npm install
npx expo start
```

Scan the QR code with **Expo Go** (iOS or Android) to run on your phone.

---

## Tech Stack

- **React Native** with **Expo** (SDK 55)
- **Expo Router** — file-based navigation
- **AsyncStorage** — local persistence for your collection
- **expo-camera / expo-image-picker** — dog photography
- TypeScript throughout

---

## Adding a Real Leaderboard

The leaderboard currently uses mock data. To add live nationwide rankings:

1. Create a [Supabase](https://supabase.com) or Firebase project
2. Add a `scores` table: `user_id`, `display_name`, `city`, `points`, `spotted_count`
3. Replace the `MOCK_LEADERS` array in `app/(tabs)/leaderboard.tsx` with a Supabase query
4. Call `upsertScore()` in `useCollection.addSighting()` whenever points change

---

*"The finest nose is useless without a steady eye and a good register."*
