import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  apiFetch,
  ApiClientError,
  type UserWordList,
  type WordItem,
} from '../../api/client';
import { AVAILABLE_LANGUAGES } from '../../constants/languages';
import { useAuth } from '../../context/AuthContext';
import { MasteryStars } from '../../components/MasteryStars';

export function WordEditorPage() {
  const { listId } = useParams<{ listId: string }>();
  const [searchParams] = useSearchParams();
  const isEditMode = searchParams.get('mode') === 'edit';
  const navigate = useNavigate();
  const { mastery } = useAuth();

  const [list, setList] = useState<UserWordList | null>(null);
  const [listName, setListName] = useState('');
  const [words, setWords] = useState<WordItem[]>([]);
  const [word1, setWord1] = useState('');
  const [word2, setWord2] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [duplicatePair, setDuplicatePair] = useState<{ w1: string; w2: string } | null>(null);
  const [confirmDeleteList, setConfirmDeleteList] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const word1InputRef = useRef<HTMLInputElement | null>(null);
  const wordsContainerRef = useRef<HTMLDivElement | null>(null);
  const scrollTimerRef = useRef<number | null>(null);

  const loadDetails = async (signal?: AbortSignal) => {
    if (!listId) return;
    try {
      const data = await apiFetch<{ list: UserWordList; words: WordItem[] }>(`/lists/${listId}`, {
        signal,
      });
      if (signal?.aborted) return;
      setList(data.list);
      setListName(data.list.list_name);
      setWords(data.words);
    } catch (err) {
      if ((err as { name?: string }).name !== 'AbortError') {
        setError('Could not load list details.');
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    void loadDetails(controller.signal);
    return () => {
      controller.abort();
      if (scrollTimerRef.current !== null) {
        window.clearTimeout(scrollTimerRef.current);
      }
    };
  }, [listId]);

  const handleAddWord = async (force = false) => {
    if (!listId || submitting) return;
    const w1 = word1.trim();
    const w2 = word2.trim();
    if (!w1 || !w2) return;

    setSubmitting(true);
    setError(null);
    try {
      await apiFetch(`/lists/${listId}/words`, {
        method: 'POST',
        body: JSON.stringify({ word: w1, meaning: w2, force }),
      });
      setWord1('');
      setWord2('');
      setDuplicatePair(null);
      await loadDetails();
      word1InputRef.current?.focus();
      if (scrollTimerRef.current !== null) {
        window.clearTimeout(scrollTimerRef.current);
      }
      scrollTimerRef.current = window.setTimeout(() => {
        if (wordsContainerRef.current) {
          wordsContainerRef.current.scrollTop = wordsContainerRef.current.scrollHeight;
        }
      }, 20);
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 409) {
        setDuplicatePair({ w1, w2 });
      } else {
        setError(err instanceof Error ? err.message : 'Failed to add word.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteWord = async (wordId: number) => {
    if (submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      await apiFetch(`/words/${wordId}`, { method: 'DELETE' });
      await loadDetails();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete word.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveAndFinish = async () => {
    if (!listId || submitting) return;
    const trimmedName = listName.trim();
    if (!trimmedName) {
      setError('Test name cannot be empty.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await apiFetch(`/lists/${listId}`, {
        method: 'PATCH',
        body: JSON.stringify({ name: trimmedName, status: 'ready' }),
      });
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save list.');
      setSubmitting(false);
    }
  };

  const handleDeleteList = async () => {
    if (!listId || submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      await apiFetch(`/lists/${listId}`, { method: 'DELETE' });
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete list.');
      setSubmitting(false);
    }
  };

  const fromLangName = list ? (AVAILABLE_LANGUAGES[list.lang_from]?.name ?? 'Native') : 'Native';
  const toLangName = list ? (AVAILABLE_LANGUAGES[list.lang_to]?.name ?? 'Target') : 'Target';

  return (
    <div id="editor">
      <div className="creation-container">
        <div className="creation-left">
          <h1>{isEditMode ? 'Edit Test' : 'Add Words'}</h1>
          {loading && <p className="empty-list-text">Loading list...</p>}
          {error && <p style={{ color: 'var(--red)', margin: 0 }}>{error}</p>}

          <div className="creation-name-container">
            <p className="test-name-label">Test Name:</p>
            <input
              type="text"
              className="creation-input creation-name-input"
              value={listName}
              disabled={loading || submitting}
              onChange={(e) => setListName(e.target.value)}
            />
          </div>

          <div className="creation-inputs-container">
            <div className="creation-input-group">
              <p className="word-input-label">{fromLangName} Word</p>
              <input
                ref={word1InputRef}
                type="text"
                className="creation-input"
                placeholder="e.g. Apple"
                value={word1}
                disabled={loading || submitting}
                onChange={(e) => setWord1(e.target.value)}
                autoFocus
              />
            </div>
            <div className="creation-input-group">
              <p className="word-input-label">{toLangName} Word</p>
              <input
                type="text"
                className="creation-input"
                placeholder="e.g. Apfel"
                value={word2}
                disabled={loading || submitting}
                onChange={(e) => setWord2(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') void handleAddWord(false);
                }}
              />
            </div>
          </div>

          <button
            className="button mt-10 align-self-center"
            disabled={loading || submitting}
            onClick={() => void handleAddWord(false)}
          >
            Add Word
          </button>

          <div className="creation-buttons editor-bottom-buttons">
            <button
              className="button btn-danger"
              disabled={loading || submitting}
              onClick={() => setConfirmDeleteList(true)}
            >
              {isEditMode ? 'Delete Test' : 'Cancel & Delete'}
            </button>
            <button
              className="button btn-success"
              disabled={loading || submitting}
              onClick={() => void handleSaveAndFinish()}
            >
              Save &amp; Finish
            </button>
          </div>
        </div>

        <div className="creation-right">
          <h3 className="words-list-title">Words List</h3>
          <div id="addedWordsList" className="added-words-list" ref={wordsContainerRef}>
            {words.map((w) => (
              <div key={w.id} className="wordDiv">
                <div className="leftSide">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <p className="firstWord">{w.word_2}</p>
                    <MasteryStars streak={mastery.words[w.word_2] ?? 0} />
                  </div>
                  <p className="secondWord">{w.word_1}</p>
                </div>
                <div className="rightSide">
                  <button
                    type="button"
                    className="delete-word-btn"
                    aria-label={`Delete ${w.word_2}`}
                    disabled={submitting}
                    onClick={() => void handleDeleteWord(w.id)}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {duplicatePair && (
        <div className="modal-overlay" onClick={() => setDuplicatePair(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <h2>Duplicate Detected!</h2>
            <p>
              The word <b>&quot;{duplicatePair.w1}&quot;</b> or{' '}
              <b>&quot;{duplicatePair.w2}&quot;</b> is already in this list.
            </p>
            <div className="modal-buttons">
              <button className="button btn-cancel" onClick={() => setDuplicatePair(null)}>
                Cancel
              </button>
              <button className="button" onClick={() => void handleAddWord(true)}>
                Continue
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmDeleteList && (
        <div className="modal-overlay" onClick={() => setConfirmDeleteList(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <h2>{isEditMode ? 'Delete this entire test?' : 'Cancel and delete draft?'}</h2>
            <p>This will permanently remove the test and all of its words.</p>
            <div className="modal-buttons">
              <button className="button btn-cancel" onClick={() => setConfirmDeleteList(false)}>
                Cancel
              </button>
              <button className="button btn-danger" onClick={handleDeleteList}>
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
