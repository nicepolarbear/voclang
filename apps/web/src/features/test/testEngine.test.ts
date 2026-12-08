import { describe, expect, it } from 'vitest';
import {
  createTestSession,
  getWordsForRestart,
  handleBackspace,
  triggerIdk,
  typeCharacter,
} from './testEngine';

describe('testEngine', () => {
  it('handles spaces at start and middle safely and awards 10 XP on first try', () => {
    let state = createTestSession([{ id: 1, prompt: 'auto', target: ' das  Auto' }], 1, () => 0);
    expect(state.cursorIndex).toBe(1);

    for (const ch of ['d', 'a', 's', 'A', 'u', 't', 'o']) {
      state = typeCharacter(state, ch, () => 0);
    }

    expect(state.isComplete).toBe(true);
    expect(state.score).toBe(10);
    expect(state.firstAttemptWords).toHaveLength(1);
  });

  it('skips space cleanly on backspace', () => {
    let state = createTestSession([{ id: 1, prompt: 'auto', target: 'das Auto' }], 1, () => 0);
    state = typeCharacter(state, 'd');
    state = typeCharacter(state, 'a');
    state = typeCharacter(state, 's');
    // Cursor auto-advanced past space to index 4 ('A')
    expect(state.cursorIndex).toBe(4);
    state = handleBackspace(state);
    expect(state.cursorIndex).toBe(2);
    expect(state.answerChars[2]).toBe('');
  });

  it('reveals answer and deducts 10 XP on idk, then classifies into fourthAttemptWords', () => {
    let state = createTestSession([{ id: 1, prompt: 'kot', target: 'cat' }], 1, () => 0);
    state = triggerIdk(state);
    expect(state.revealedAnswer).toBe('cat');
    expect(state.score).toBe(-10);

    for (const ch of ['c', 'a', 't']) {
      state = typeCharacter(state, ch, () => 0);
    }
    expect(state.isComplete).toBe(true);
    expect(state.score).toBe(0);
    expect(state.fourthAttemptWords).toHaveLength(1);
    expect(getWordsForRestart(state, 'misspelled')).toHaveLength(1);
    expect(getWordsForRestart(state, 'wrong')).toHaveLength(1);
  });
});
