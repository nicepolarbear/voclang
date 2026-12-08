export interface TestWord {
  id: number;
  prompt: string; // word_1 (native)
  target: string; // word_2 (target language)
}

export type RestartMode = 'all' | 'misspelled' | 'wrong';

export interface TestSessionState {
  pool: TestWord[];
  remaining: TestWord[];
  currentIndex: number;
  cursorIndex: number;
  answerChars: string[];
  wrongCount: number;
  revealedAnswer: string | null;
  score: number;
  solvedWords: TestWord[];
  firstAttemptWords: TestWord[];
  secondAttemptWords: TestWord[];
  thirdAttemptWords: TestWord[];
  fourthAttemptWords: TestWord[];
  totalOriginalCount: number;
  isComplete: boolean;
  lastOutcome: 'correct' | 'wrong' | null;
}

function advancePastSpaces(target: string, startIndex: number, chars: string[]): number {
  let idx = startIndex;
  while (idx < target.length && target[idx] === ' ') {
    chars[idx] = ' ';
    idx += 1;
  }
  return idx;
}

function setupWordState(word: TestWord | undefined): { chars: string[]; cursor: number } {
  if (!word) return { chars: [], cursor: 0 };
  const chars = Array.from({ length: word.target.length }, () => '');
  const cursor = advancePastSpaces(word.target, 0, chars);
  return { chars, cursor };
}

function pickRandomIndex(length: number, rng: () => number): number {
  if (length <= 1) return 0;
  return Math.floor(rng() * length);
}

export function createTestSession(
  words: TestWord[],
  totalOriginalCount: number = words.length,
  rng: () => number = Math.random,
): TestSessionState {
  const currentIndex = pickRandomIndex(words.length, rng);
  const firstWord = words[currentIndex];
  const { chars, cursor } = setupWordState(firstWord);

  return {
    pool: [...words],
    remaining: [...words],
    currentIndex,
    cursorIndex: cursor,
    answerChars: chars,
    wrongCount: 0,
    revealedAnswer: null,
    score: 0,
    solvedWords: [],
    firstAttemptWords: [],
    secondAttemptWords: [],
    thirdAttemptWords: [],
    fourthAttemptWords: [],
    totalOriginalCount,
    isComplete: words.length === 0,
    lastOutcome: null,
  };
}

export function evaluateCurrentWord(
  state: TestSessionState,
  rng: () => number = Math.random,
): TestSessionState {
  if (state.isComplete) return state;
  const current = state.remaining[state.currentIndex];
  if (!current) return state;

  const userAnswer = state.answerChars.join('').toLowerCase();
  const expected = current.target.toLowerCase();

  if (userAnswer === expected) {
    const nextSolved = [...state.solvedWords, current];
    const nextFirst = state.wrongCount === 0 ? [...state.firstAttemptWords, current] : state.firstAttemptWords;
    const nextSecond = state.wrongCount === 1 ? [...state.secondAttemptWords, current] : state.secondAttemptWords;
    const nextThird = state.wrongCount === 2 ? [...state.thirdAttemptWords, current] : state.thirdAttemptWords;
    const nextFourth = state.wrongCount >= 3 ? [...state.fourthAttemptWords, current] : state.fourthAttemptWords;

    const nextRemaining = state.remaining.filter((_, idx) => idx !== state.currentIndex);
    const isComplete = nextRemaining.length === 0;
    const nextIndex = isComplete ? 0 : pickRandomIndex(nextRemaining.length, rng);
    const { chars, cursor } = setupWordState(nextRemaining[nextIndex]);

    return {
      ...state,
      remaining: nextRemaining,
      currentIndex: nextIndex,
      cursorIndex: cursor,
      answerChars: chars,
      wrongCount: 0,
      revealedAnswer: null,
      score: state.score + 10,
      solvedWords: nextSolved,
      firstAttemptWords: nextFirst,
      secondAttemptWords: nextSecond,
      thirdAttemptWords: nextThird,
      fourthAttemptWords: nextFourth,
      isComplete,
      lastOutcome: 'correct',
    };
  }

  const nextWrong = state.wrongCount + 1;
  let nextScore = state.score;
  if (nextWrong <= 1 || nextWrong === 3) {
    nextScore -= 5;
  }

  const { chars, cursor } = setupWordState(current);
  return {
    ...state,
    cursorIndex: cursor,
    answerChars: chars,
    wrongCount: nextWrong,
    revealedAnswer: nextWrong >= 3 ? current.target : state.revealedAnswer,
    score: nextScore,
    lastOutcome: 'wrong',
  };
}

export function typeCharacter(
  state: TestSessionState,
  char: string,
  rng: () => number = Math.random,
): TestSessionState {
  if (state.isComplete || char.length === 0) return state;
  const current = state.remaining[state.currentIndex];
  if (!current) return state;

  const ch = char.slice(-1);
  if (state.cursorIndex >= current.target.length) return state;
  if (ch === ' ' && current.target[state.cursorIndex] !== ' ') return state;
  const nextChars = [...state.answerChars];

  nextChars[state.cursorIndex] = ch;
  const nextCursor = advancePastSpaces(current.target, state.cursorIndex + 1, nextChars);

  const updated: TestSessionState = {
    ...state,
    answerChars: nextChars,
    cursorIndex: nextCursor,
    lastOutcome: null,
  };

  if (nextCursor >= current.target.length) {
    return evaluateCurrentWord(updated, rng);
  }
  return updated;
}

export function handleBackspace(state: TestSessionState): TestSessionState {
  if (state.isComplete || state.cursorIndex <= 0) return state;
  const current = state.remaining[state.currentIndex];
  if (!current) return state;

  let prev = state.cursorIndex - 1;
  while (prev > 0 && current.target[prev] === ' ') {
    prev -= 1;
  }
  if (current.target[prev] === ' ') return state;

  const nextChars = [...state.answerChars];
  nextChars[prev] = '';

  return {
    ...state,
    cursorIndex: prev,
    answerChars: nextChars,
    lastOutcome: null,
  };
}

export function triggerIdk(state: TestSessionState): TestSessionState {
  if (state.isComplete) return state;
  const current = state.remaining[state.currentIndex];
  if (!current) return state;

  const { chars, cursor } = setupWordState(current);
  return {
    ...state,
    cursorIndex: cursor,
    answerChars: chars,
    wrongCount: Math.max(state.wrongCount, 3),
    revealedAnswer: current.target,
    score: state.score - 10,
    lastOutcome: 'wrong',
  };
}

export function getWordsForRestart(state: TestSessionState, mode: RestartMode): TestWord[] {
  if (mode === 'all') return [...state.solvedWords];
  if (mode === 'misspelled') {
    return [
      ...state.secondAttemptWords,
      ...state.thirdAttemptWords,
      ...state.fourthAttemptWords,
    ];
  }
  return [...state.fourthAttemptWords];
}
