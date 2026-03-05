// SPOT — Quiz Screen "The Expert's Test"
// Adaptive breed identification quiz that gets harder as you improve

import React, { useCallback } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  Pressable,
  Text,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Colors from '../../constants/Colors';
import { useCollection } from '../../hooks/useCollection';
import { useQuiz, DifficultyLevel } from '../../hooks/useQuiz';
import VintageCard from '../../components/VintageCard';
import Divider from '../../components/Divider';
import { Heading, Subheading, Body, Caption, Label } from '../../components/VintageText';

const LEVEL_LABELS: Record<DifficultyLevel, string> = {
  1: 'Novice',
  2: 'Keen',
  3: 'Expert',
  4: 'Master',
};

const LEVEL_DESCRIPTIONS: Record<DifficultyLevel, string> = {
  1: 'Breeds from different groups — a gentle introduction.',
  2: 'Breeds from the same group — the field narrows.',
  3: 'Similar breeds described by silhouette alone.',
  4: 'Six choices, same group. The Master\'s examination.',
};

function LevelPip({ level, current }: { level: number; current: number }) {
  return (
    <View
      style={[
        styles.pip,
        level <= current ? styles.pipActive : styles.pipInactive,
      ]}
    />
  );
}

export default function QuizScreen() {
  const { spotted } = useCollection();
  const {
    question,
    answered,
    streak,
    score,
    wrongCount,
    level,
    submitAnswer,
    nextQuestion,
  } = useQuiz(spotted);

  const isCorrect = answered === question.correctBreed.id;

  const getOptionStyle = useCallback(
    (breedId: string) => {
      if (!answered) return styles.optionDefault;
      if (breedId === question.correctBreed.id) return styles.optionCorrect;
      if (breedId === answered) return styles.optionWrong;
      return styles.optionDimmed;
    },
    [answered, question]
  );

  const getOptionTextStyle = useCallback(
    (breedId: string) => {
      if (!answered) return styles.optionTextDefault;
      if (breedId === question.correctBreed.id) return styles.optionTextCorrect;
      if (breedId === answered) return styles.optionTextWrong;
      return styles.optionTextDimmed;
    },
    [answered, question]
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Header ──────────────────────────────────────────────── */}
        <View style={styles.pageHeader}>
          <Label>The Expert's Test</Label>
          <Heading>Breed Quiz</Heading>
        </View>

        {/* ── Stats Bar ───────────────────────────────────────────── */}
        <VintageCard variant="inset" style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{score}</Text>
            <Label>Score</Label>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{streak}</Text>
            <Label>Streak</Label>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{wrongCount}</Text>
            <Label>Missed</Label>
          </View>
        </VintageCard>

        {/* ── Level Indicator ─────────────────────────────────────── */}
        <VintageCard style={styles.levelCard}>
          <View style={styles.levelRow}>
            <View>
              <Label style={{ color: Colors.gold }}>Difficulty</Label>
              <Subheading style={{ color: Colors.inkDark }}>
                Level {level} — {LEVEL_LABELS[level]}
              </Subheading>
            </View>
            <View style={styles.pips}>
              {[1, 2, 3, 4].map((l) => (
                <LevelPip key={l} level={l} current={level} />
              ))}
            </View>
          </View>
          <Caption style={{ marginTop: 6, fontStyle: 'italic' }}>
            {LEVEL_DESCRIPTIONS[level]}
          </Caption>
        </VintageCard>

        <Divider />

        {/* ── Question Card ───────────────────────────────────────── */}
        <VintageCard variant="elevated" style={styles.questionCard}>
          <Label style={{ color: Colors.burgundy, marginBottom: 8 }}>
            {question.clueType === 'fieldNote'
              ? 'Field Note'
              : question.clueType === 'silhouette'
              ? 'Silhouette Description'
              : 'Observe the Subject'}
          </Label>

          {/* The clue text */}
          <View style={styles.clueBox}>
            {question.clueType === 'fieldNote' ? (
              <Body style={styles.clueText}>
                "{question.correctBreed.fieldNote}"
              </Body>
            ) : (
              <Body style={styles.clueText}>
                <Text style={{ fontWeight: '700' }}>Silhouette: </Text>
                {question.correctBreed.silhouetteHint}
              </Body>
            )}
          </View>

          <Divider style={{ marginVertical: 14 }} />
          <Label style={{ marginBottom: 12 }}>Identify the Breed</Label>

          {/* Answer options */}
          <View style={styles.optionsGrid}>
            {question.options.map((breed) => (
              <Pressable
                key={breed.id}
                style={({ pressed }) => [
                  styles.option,
                  getOptionStyle(breed.id),
                  { opacity: answered && breed.id !== question.correctBreed.id && breed.id !== answered ? 0.5 : pressed && !answered ? 0.8 : 1 },
                ]}
                onPress={() => !answered && submitAnswer(breed.id)}
                disabled={!!answered}
              >
                <Text style={[styles.optionText, getOptionTextStyle(breed.id)]}>
                  {breed.name}
                </Text>
                {answered && breed.id === question.correctBreed.id && (
                  <Text style={styles.optionCheck}>✓</Text>
                )}
                {answered && breed.id === answered && breed.id !== question.correctBreed.id && (
                  <Text style={styles.optionX}>✕</Text>
                )}
              </Pressable>
            ))}
          </View>

          {/* Result feedback */}
          {answered && (
            <View
              style={[
                styles.feedbackBox,
                isCorrect ? styles.feedbackCorrect : styles.feedbackWrong,
              ]}
            >
              {isCorrect ? (
                <>
                  <Text style={styles.feedbackEmoji}>✓</Text>
                  <Body style={styles.feedbackTextCorrect}>
                    Correct — {question.correctBreed.name}.{' '}
                    {streak > 1 ? `${streak} in a row.` : ''}
                  </Body>
                </>
              ) : (
                <>
                  <Text style={styles.feedbackEmoji}>✕</Text>
                  <Body style={styles.feedbackTextWrong}>
                    The correct answer was the{' '}
                    <Text style={{ fontWeight: '700' }}>{question.correctBreed.name}</Text>
                    {', '}from {question.correctBreed.origin}.
                  </Body>
                </>
              )}
            </View>
          )}
        </VintageCard>

        {/* ── Next Question Button ─────────────────────────────────── */}
        {answered && (
          <Pressable
            style={({ pressed }) => [styles.nextBtn, { opacity: pressed ? 0.85 : 1 }]}
            onPress={nextQuestion}
          >
            <Text style={styles.nextBtnText}>Next Breed  →</Text>
          </Pressable>
        )}

        {/* ── How the quiz works ──────────────────────────────────── */}
        {!answered && streak === 0 && score === 0 && (
          <VintageCard variant="inset" style={styles.helpCard}>
            <Label style={{ marginBottom: 6 }}>How It Works</Label>
            <Body>
              Read the clue and select the correct breed from the options. Get
              answers right to build your streak and advance through the
              difficulty levels. A wrong answer resets your streak to zero.
            </Body>
            <Divider style={{ marginVertical: 10 }} />
            <View style={{ gap: 4 }}>
              {([1, 2, 3, 4] as DifficultyLevel[]).map((l) => (
                <View key={l} style={{ flexDirection: 'row', gap: 8 }}>
                  <Caption style={{ fontWeight: '700', width: 20 }}>L{l}</Caption>
                  <Caption style={{ flex: 1 }}>{LEVEL_DESCRIPTIONS[l]}</Caption>
                </View>
              ))}
            </View>
          </VintageCard>
        )}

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

  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 12,
    marginBottom: 12,
  },
  statItem: { alignItems: 'center', gap: 4 },
  statNumber: { fontSize: 24, fontWeight: '700', color: Colors.forest, letterSpacing: 0.5 },
  statDivider: { width: 1, backgroundColor: Colors.border },

  levelCard: { marginBottom: 4 },
  levelRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  pips: { flexDirection: 'row', gap: 6 },
  pip: { width: 12, height: 12, borderRadius: 6 },
  pipActive: { backgroundColor: Colors.gold },
  pipInactive: { backgroundColor: Colors.borderLight },

  questionCard: { marginBottom: 12 },

  clueBox: {
    backgroundColor: Colors.cream,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    borderRadius: 3,
    padding: 14,
  },
  clueText: { fontStyle: 'italic', lineHeight: 24 },

  optionsGrid: { gap: 10 },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1.5,
    borderRadius: 4,
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  optionDefault: {
    borderColor: Colors.border,
    backgroundColor: Colors.creamLight,
  },
  optionCorrect: {
    borderColor: Colors.spotGreen,
    backgroundColor: '#EBF4EB',
  },
  optionWrong: {
    borderColor: Colors.burgundy,
    backgroundColor: '#F4EBEC',
  },
  optionDimmed: {
    borderColor: Colors.borderLight,
    backgroundColor: Colors.cream,
  },
  optionText: { fontSize: 15, letterSpacing: 0.3, flex: 1 },
  optionTextDefault: { color: Colors.inkDark, fontWeight: '500' },
  optionTextCorrect: { color: Colors.spotGreen, fontWeight: '700' },
  optionTextWrong: { color: Colors.burgundy, fontWeight: '700' },
  optionTextDimmed: { color: Colors.inkLight },
  optionCheck: { fontSize: 18, color: Colors.spotGreen, fontWeight: '700' },
  optionX: { fontSize: 18, color: Colors.burgundy, fontWeight: '700' },

  feedbackBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginTop: 14,
    padding: 12,
    borderRadius: 3,
    borderWidth: 1,
  },
  feedbackCorrect: { backgroundColor: '#EBF4EB', borderColor: Colors.spotGreen },
  feedbackWrong: { backgroundColor: '#F4EBEC', borderColor: Colors.burgundy },
  feedbackEmoji: { fontSize: 18, marginTop: 1 },
  feedbackTextCorrect: { flex: 1, color: Colors.spotGreen },
  feedbackTextWrong: { flex: 1, color: Colors.burgundy },

  nextBtn: {
    backgroundColor: Colors.forest,
    paddingVertical: 14,
    borderRadius: 3,
    alignItems: 'center',
    marginBottom: 16,
  },
  nextBtnText: {
    color: Colors.creamLight,
    fontWeight: '700',
    letterSpacing: 1.5,
    fontSize: 14,
  },

  helpCard: { marginTop: 4 },
});
