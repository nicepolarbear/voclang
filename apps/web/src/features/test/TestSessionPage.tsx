import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  apiFetch,
  type PublicWordList,
  type SafeUser,
  type UserWordList,
  type WordItem,
} from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { AVAILABLE_LANGUAGES } from '../../constants/languages';
import { MasteryStars } from '../../components/MasteryStars';
import {
  createTestSession,
  getWordsForRestart,
  handleBackspace,
  triggerIdk,
  typeCharacter,
  type RestartMode,
  type TestSessionState,
  type TestWord,
} from './testEngine';
import { useAudio } from './useAudio';
import { useTestTimer } from './useTestTimer';

type Phase = 'select' | 'running' | 'end' | 'review' | 'restart';

interface ListDetailsResponse {
  list: PublicWordList | UserWordList;
  words: WordItem[];
}

function formatLocalDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function TestSessionPage() {
  const { type, listId } = useParams<{ type: 'builtin' | 'custom'; listId: string }>();
  const navigate = useNavigate();
  const { isAuthenticated, mastery, updateUser, refreshMastery } = useAuth();
  const { playCorrect, playWrong } = useAudio();

  const [phase, setPhase] = useState<Phase>('select');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [targetLangName, setTargetLangName] = useState('English');
  const [allWords, setAllWords] = useState<TestWord[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [session, setSession] = useState<TestSessionState | null>(null);
  const [showScoreInfo, setShowScoreInfo] = useState(false);
  const [shakeTrigger, setShakeTrigger] = useState(false);

  const hiddenInputRef = useRef<HTMLInputElement | null>(null);
  const submittedSessionRef = useRef(false);
  const shakeTimerRef = useRef<number | null>(null);
  const composingRef = useRef(false);

  const { isAfk, resetAfk, resumeFromAfk, flushTime } = useTestTimer(phase === 'running');

  useEffect(() => {
    return () => {
      if (shakeTimerRef.current !== null) {
        window.clearTimeout(shakeTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!type || !listId) return;
    if (type !== 'builtin' && type !== 'custom') {
      setError('Invalid test type.');
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);
    setError(null);

    const endpoint = type === 'builtin' ? `/public-tests/${listId}` : `/lists/${listId}`;
    apiFetch<ListDetailsResponse>(endpoint)
      .then((data) => {
        if (!active) return;
        const lang = AVAILABLE_LANGUAGES[data.list.lang_to];
        setTargetLangName(lang?.name ?? 'English');
        const mapped = data.words.map((w) => ({
          id: w.id,
          prompt: w.word_1,
          target: w.word_2,
        }));
        setAllWords(mapped);
        setSelectedIds(new Set());

        if (isAuthenticated) {
          void apiFetch('/history', {
            method: 'POST',
            body: JSON.stringify({
              type,
              testId: Number(listId),
              name: data.list.list_name,
              langFrom: data.list.lang_from,
              langTo: data.list.lang_to,
            }),
          }).catch(() => {});
        }
      })
      .catch(() => {
        if (active) setError('Could not load test words.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [type, listId, isAuthenticated]);

  const toggleWord = (id: number) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const allSelected = allWords.length > 0 && selectedIds.size === allWords.length;

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(allWords.map((w) => w.id)));
    }
  };

  const startTestWithWords = useCallback((words: TestWord[]) => {
    if (words.length === 0) return;
    submittedSessionRef.current = false;
    setShowScoreInfo(false);
    setSession(createTestSession(words, allWords.length));
    setPhase('running');
  }, [allWords.length]);

  useEffect(() => {
    if (phase === 'running' && !isAfk) {
      hiddenInputRef.current?.focus();
    }
  }, [phase, isAfk, session?.currentIndex]);

  useEffect(() => {
    if (phase !== 'running' || !session?.isComplete) return;
    setPhase('end');
  }, [phase, session?.isComplete]);

  useEffect(() => {
    if (phase !== 'end' || !session || submittedSessionRef.current) return;
    submittedSessionRef.current = true;

    const persistResults = async () => {
      await flushTime();
      if (!isAuthenticated || !type || !listId) return;

      const flawlessWords = session.firstAttemptWords.map((w) => w.target);
      const failedWords = [
        ...session.secondAttemptWords,
        ...session.thirdAttemptWords,
        ...session.fourthAttemptWords,
      ].map((w) => w.target);
      const testFlawless = failedWords.length === 0;
      const isFullTest = flawlessWords.length + failedWords.length >= allWords.length;

      try {
        await apiFetch<{ success: boolean; user: SafeUser }>('/mastery/submit', {
          method: 'POST',
          body: JSON.stringify({
            testType: type,
            testId: Number(listId),
            flawlessWords,
            failedWords,
            testFlawless,
            isFullTest,
          }),
        });

        const updatedUser = await apiFetch<SafeUser>('/stats', {
          method: 'POST',
          body: JSON.stringify({
            xpToAdd: Math.max(0, session.score),
            clientDate: formatLocalDate(new Date()),
          }),
        });
        updateUser(updatedUser);
        await refreshMastery();
      } catch {
        // Non-blocking persistence error
      }
    };

    void persistResults();
  }, [phase, session, flushTime, isAuthenticated, type, listId, allWords.length, updateUser, refreshMastery]);

  const applyEngineUpdate = (next: TestSessionState) => {
    if (next.lastOutcome === 'correct') {
      playCorrect();
    } else if (next.lastOutcome === 'wrong') {
      playWrong();
      setShakeTrigger(true);
      if (shakeTimerRef.current !== null) {
        window.clearTimeout(shakeTimerRef.current);
      }
      shakeTimerRef.current = window.setTimeout(() => setShakeTrigger(false), 300);
    }
    setSession(next);
  };

  const handleExitTest = async () => {
    await flushTime();
    navigate('/');
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', marginTop: '60px', color: 'var(--white)' }}>
        <h2>Loading test...</h2>
      </div>
    );
  }

  if (error || allWords.length === 0) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: '60px', gap: '20px', color: 'var(--white)' }}>
        <h2>{error || 'This test is empty!'}</h2>
        <button className="button" onClick={() => navigate('/')}>
          Back Home
        </button>
      </div>
    );
  }

  if (phase === 'select') {
    return (
      <div id="words" style={{ display: 'grid' }}>
        <div id="wordsHeader">
          <div className="leftSide">
            <p id="wordsSelected">
              Words selected: {selectedIds.size}/{allWords.length}
            </p>
            <p id="wordsSelectedDescription">Select words you want in your test.</p>
          </div>
          <div className="rightSide">
            <button className="button" id="selectAllButton" onClick={toggleSelectAll}>
              {allSelected ? 'Deselect all' : 'Select All'}
            </button>
            <button
              className="button"
              disabled={selectedIds.size === 0}
              style={{ opacity: selectedIds.size === 0 ? 0.5 : 1 }}
              onClick={() => startTestWithWords(allWords.filter((w) => selectedIds.has(w.id)))}
            >
              Start test
            </button>
          </div>
        </div>

        {allWords.map((word) => {
          const checked = selectedIds.has(word.id);
          const streak = mastery.words[word.target] ?? 0;
          return (
            <div key={word.id} className="wordDiv" onClick={() => toggleWord(word.id)}>
              <div className="leftSide">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <p className="firstWord">{word.target}</p>
                  <MasteryStars streak={streak} />
                </div>
                <p className="secondWord">{word.prompt}</p>
              </div>
              <div className="rightSide">
                <label className="switch" onClick={(e) => e.stopPropagation()}>
                  <input type="checkbox" checked={checked} onChange={() => toggleWord(word.id)} />
                  <div className="slider">
                    <div className="circle" />
                  </div>
                </label>
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  if (phase === 'running' && session) {
    const currentWord = session.remaining[session.currentIndex];
    if (!currentWord) return null;

    const commitTypedText = (val: string) => {
      if (val.length === 0) return;
      let next = session;
      for (const ch of val) {
        next = typeCharacter(next, ch);
      }
      applyEngineUpdate(next);
    };

    return (
      <>
        <div
          id="test"
          onClick={() => hiddenInputRef.current?.focus()}
        >
          <div
            id="testContainer"
            className={shakeTrigger ? 'shake' : ''}
            style={{ filter: isAfk ? 'blur(10px)' : 'none' }}
          >
            <p id="question">
              What is the {targetLangName} word for:{' '}
              <span id="questionWord">{currentWord.prompt}</span>?
            </p>

            {/* Keep sentinel space so mobile virtual keyboards still fire Backspace when empty */}
            <input
              ref={hiddenInputRef}
              type="text"
              value=" "
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              aria-label="Type your answer"
              style={{
                position: 'absolute',
                opacity: 0,
                pointerEvents: 'none',
                width: '1px',
                height: '1px',
                fontSize: '16px',
              }}
              onCompositionStart={() => {
                composingRef.current = true;
              }}
              onCompositionEnd={(e) => {
                composingRef.current = false;
                const typed = e.currentTarget.value.replace(/^ /, '');
                commitTypedText(typed);
              }}
              onChange={(e) => {
                resetAfk();
                const val = e.target.value;
                if (val === '') {
                  setSession((prev) => (prev ? handleBackspace(prev) : prev));
                  return;
                }
                if (composingRef.current) return;
                const typed = val.startsWith(' ') ? val.slice(1) : val;
                commitTypedText(typed);
              }}
              onKeyDown={(e) => {
                resetAfk();
                if (e.key === 'Backspace') {
                  e.preventDefault();
                  setSession((prev) => (prev ? handleBackspace(prev) : prev));
                }
              }}
            />

            <div id="inputs">
              {Array.from(currentWord.target).map((ch, idx) => {
                const isSpace = ch === ' ';
                const isActive = !isSpace && idx === session.cursorIndex;
                return (
                  <div key={idx} className="letterBox">
                    <input
                      type="text"
                      className="letters"
                      value={isSpace ? '' : (session.answerChars[idx] ?? '')}
                      readOnly
                      tabIndex={-1}
                    />
                    <div
                      className={`${isSpace ? 'space' : 'underscores'} ${isActive ? 'underscoreAnimation' : ''} ${shakeTrigger && !isSpace ? 'red' : ''}`}
                    />
                  </div>
                );
              })}
            </div>

            {session.wrongCount < 3 && (
              <button
                type="button"
                className="button"
                id="idkButton"
                onClick={(e) => {
                  e.stopPropagation();
                  applyEngineUpdate(triggerIdk(session));
                  hiddenInputRef.current?.focus();
                }}
              >
                idk
              </button>
            )}

            {session.revealedAnswer && (
              <p id="correctAnswerIs">correct answer is: {session.revealedAnswer}</p>
            )}
          </div>
        </div>

        {isAfk && (
          <div id="afkOverlay" className="modal-overlay">
            <div className="modal-box text-center">
              <h1 className="modal-title">Are you still there?</h1>
              <p className="modal-subtitle">You were AFK for more than one minute!</p>
              <button
                type="button"
                className="button mx-auto"
                onClick={() => {
                  resumeFromAfk();
                  hiddenInputRef.current?.focus();
                }}
              >
                I&apos;m back!
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  if (phase === 'end' && session) {
    return (
      <div id="testEnd">
        <h1 id="testComplete">You have completed the test!</h1>
        <p style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span>
            You got: {session.score}/{session.solvedWords.length * 10} xp!
          </span>
          <span
            id="scoreInfo"
            role="button"
            tabIndex={0}
            aria-label="Explain scoring"
            className="icon-masked-not-absolute info-icon-mask"
            onClick={() => setShowScoreInfo((v) => !v)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setShowScoreInfo((v) => !v);
              }
            }}
          />
        </p>

        <div id="endButtons">
          <button type="button" className="button endButtons" onClick={() => setPhase('restart')}>
            <img src="/images/restart-black.png" className="icon" alt="" />
            <span>start again</span>
          </button>
          <button type="button" className="button" onClick={() => setPhase('review')}>
            <img src="/images/search-black.png" className="icon" alt="" />
            <span>review</span>
          </button>
          <button type="button" className="button endButtons" onClick={handleExitTest}>
            <img src="/images/exit-black.png" className="icon" alt="" />
            <span>exit</span>
          </button>
        </div>

        {showScoreInfo && (
          <p className="textCenter" id="scoreInfoElement">
            You have 3 attempts to get a word right: you get 10 XP for each word and lose 5 XP on
            the first and third mistakes. After 2 mistakes, the correct answer is revealed.
          </p>
        )}
      </div>
    );
  }

  if (phase === 'review' && session) {
    return (
      <div id="review">
        <div id="reviewHeader">
          <div className="leftSide">
            <p id="reviewTitle">Review your answers</p>
            <div id="reviewDescription">
              <span className="reviewIconsDescription">
                <img src="/images/star.png" className="icon" id="firstAttemptIconDescription" alt="" /> - first attempt
              </span>
              <span className="reviewIconsDescription">
                <img src="/images/question-mark.png" className="icon" id="secondAttemptIconDescription" alt="" /> - second attempt
              </span>
              <span className="reviewIconsDescription">
                <img src="/images/question-exclamation-mark.png" className="icon" id="thirdAttemptIconDescription" alt="" /> - third attempt
              </span>
              <span className="reviewIconsDescription">
                <img src="/images/x-mark.png" className="icon" id="fourthAttemptIconDescription" alt="" /> - fourth and subsequent attempts
              </span>
            </div>
          </div>
          <div className="rightSide">
            <button type="button" className="button" onClick={() => setPhase('end')}>
              <img src="/images/exit-black.png" className="icon" alt="" />
              exit review
            </button>
          </div>
        </div>

        {session.solvedWords.map((word) => {
          let className = 'fourthAttemptWords';
          let icon = 'x-mark';
          if (session.firstAttemptWords.some((w) => w.id === word.id)) {
            className = 'firstAttemptWords';
            icon = 'star';
          } else if (session.secondAttemptWords.some((w) => w.id === word.id)) {
            className = 'secondAttemptWords';
            icon = 'question-mark';
          } else if (session.thirdAttemptWords.some((w) => w.id === word.id)) {
            className = 'thirdAttemptWords';
            icon = 'question-exclamation-mark';
          }

          return (
            <div key={word.id} className={`${className} reviewedWordsDiv`}>
              <div className="leftSide">
                <p className="enNameReview">{word.target}</p>
                <p className="plNameReview">{word.prompt}</p>
              </div>
              <img src={`/images/${icon}.png`} className="icon attemptsIcon" alt="" />
            </div>
          );
        })}
      </div>
    );
  }

  if (phase === 'restart' && session) {
    const hasMisspelled =
      session.secondAttemptWords.length > 0 || session.thirdAttemptWords.length > 0;
    const hasWrong = session.fourthAttemptWords.length > 0;

    const handleRestart = (mode: RestartMode) => {
      startTestWithWords(getWordsForRestart(session, mode));
    };

    return (
      <div id="restart">
        <h1 id="restartTittle">Which words would you like to repeat?</h1>
        <div id="restartButtonsContainer">
          <button
            type="button"
            id="restartButtonAll"
            className="restartButtons button"
            onClick={() => handleRestart('all')}
          >
            <img src="/images/star.png" className="icon attemptsIcon" alt="" />
            <span>All words</span>
          </button>

          {hasMisspelled && (
            <button
              type="button"
              id="restartButtonMisspelled"
              className="restartButtons button"
              onClick={() => handleRestart('misspelled')}
            >
              <img src="/images/question-mark.png" className="icon attemptsIcon" alt="" />
              <span>Misspelled words</span>
            </button>
          )}

          {hasWrong && (
            <button
              type="button"
              id="restartButtonWrong"
              className="restartButtons button"
              onClick={() => handleRestart('wrong')}
            >
              <img src="/images/x-mark.png" className="icon attemptsIcon" alt="" />
              <span>Wrong words</span>
            </button>
          )}
        </div>

        {!hasMisspelled && !hasWrong && (
          <p id="restartWindowText">(You got all the words correct)</p>
        )}
      </div>
    );
  }

  return null;
}
