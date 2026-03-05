import { useState, useCallback, useMemo } from 'react';
import { Breed, BREEDS, BreedGroup } from '../constants/Breeds';

// ─── Adaptive Difficulty ──────────────────────────────────────────────────────
// Level 1  (0–4 correct)    : 4 choices, very different breed groups
// Level 2  (5–9 correct)    : 4 choices, same group
// Level 3  (10–19 correct)  : 4 choices, same group + similar silhouettes
// Level 4  (20+ correct)    : 6 choices, same group, description-only clue

export type DifficultyLevel = 1 | 2 | 3 | 4;

export interface QuizQuestion {
  correctBreed: Breed;
  options: Breed[];     // shuffled, includes correct
  clueType: 'image' | 'fieldNote' | 'silhouette';
  difficulty: DifficultyLevel;
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function getLevel(streak: number): DifficultyLevel {
  if (streak < 5) return 1;
  if (streak < 10) return 2;
  if (streak < 20) return 3;
  return 4;
}

function buildQuestion(spottedIds: Set<string>, streak: number): QuizQuestion {
  const level = getLevel(streak);

  // Prefer breeds the user has spotted for the question subject (they'll recognise them)
  const spottedBreeds = BREEDS.filter((b) => spottedIds.has(b.id));
  const pool = spottedBreeds.length >= 4 ? spottedBreeds : BREEDS;
  const correct = pool[Math.floor(Math.random() * pool.length)];

  let distractors: Breed[];
  const optionCount = level >= 4 ? 6 : 4;

  if (level === 1) {
    // Different groups
    const others = BREEDS.filter(
      (b) => b.id !== correct.id && b.group !== correct.group
    );
    distractors = shuffle(others).slice(0, optionCount - 1);
  } else {
    // Same group
    const sameGroup = BREEDS.filter(
      (b) => b.id !== correct.id && b.group === correct.group
    );
    if (sameGroup.length >= optionCount - 1) {
      distractors = shuffle(sameGroup).slice(0, optionCount - 1);
    } else {
      const extras = BREEDS.filter(
        (b) => b.id !== correct.id && b.group !== correct.group
      );
      distractors = [
        ...sameGroup,
        ...shuffle(extras).slice(0, optionCount - 1 - sameGroup.length),
      ];
    }
  }

  const clueType: QuizQuestion['clueType'] =
    level <= 2 ? 'fieldNote' : level === 3 ? 'silhouette' : 'fieldNote';

  return {
    correctBreed: correct,
    options: shuffle([correct, ...distractors]),
    clueType,
    difficulty: level,
  };
}

export function useQuiz(spottedIds: Set<string>) {
  const [streak, setStreak] = useState(0);
  const [score, setScore] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [answered, setAnswered] = useState<string | null>(null); // chosen breedId
  const [question, setQuestion] = useState<QuizQuestion>(() =>
    buildQuestion(spottedIds, 0)
  );

  const submitAnswer = useCallback(
    (breedId: string) => {
      if (answered !== null) return; // already answered

      setAnswered(breedId);
      const correct = breedId === question.correctBreed.id;

      if (correct) {
        setStreak((s) => s + 1);
        setScore((s) => s + getLevel(streak) * 10);
      } else {
        setStreak(0);
        setWrongCount((w) => w + 1);
      }
    },
    [answered, question, streak]
  );

  const nextQuestion = useCallback(() => {
    setAnswered(null);
    setQuestion(buildQuestion(spottedIds, streak));
  }, [spottedIds, streak]);

  const level = getLevel(streak);

  return {
    question,
    answered,
    streak,
    score,
    wrongCount,
    level,
    submitAnswer,
    nextQuestion,
  };
}
