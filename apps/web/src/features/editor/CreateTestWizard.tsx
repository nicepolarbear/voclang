import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiFetch, ApiClientError } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { AVAILABLE_LANGUAGES } from '../../constants/languages';
import { LanguageModal } from '../../components/LanguageModal';

export function CreateTestWizard() {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState<1 | 2>(1);
  const [name, setName] = useState('');
  const [langTo, setLangTo] = useState('en');
  const [langModalOpen, setLangModalOpen] = useState(false);
  const [conflictListId, setConflictListId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!isAuthenticated || !user) {
    navigate('/profile');
    return null;
  }

  const targetLang = AVAILABLE_LANGUAGES[langTo] ?? AVAILABLE_LANGUAGES.en!;

  const handleNextStep1 = () => {
    if (!name.trim()) {
      setError('Please enter a test name.');
      return;
    }
    setError(null);
    setStep(2);
  };

  const handleCreate = async () => {
    setError(null);
    setSubmitting(true);
    try {
      const data = await apiFetch<{ listId: number; name: string }>('/lists', {
        method: 'POST',
        body: JSON.stringify({
          name: name.trim(),
          langFrom: user.user_language || 'en',
          langTo,
        }),
      });
      navigate(`/editor/${data.listId}`);
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 409 && err.listId) {
        setConflictListId(err.listId);
      } else {
        setError(err instanceof ApiClientError ? err.message : 'Error creating list.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="homePageContainer center-screen">
      {step === 1 ? (
        <>
          <h1>Create New Test</h1>
          <div className="creation-container-small align-center mt-10">
            {error && <p style={{ color: 'var(--red)', margin: 0 }}>{error}</p>}
            <div className="creation-input-group">
              <p className="input-label">Test Name</p>
              <input
                type="text"
                className="creation-input"
                placeholder="e.g. My Holiday Words"
                autoComplete="off"
                autoFocus
                value={name}
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleNextStep1();
                }}
              />
            </div>

            <div className="creation-buttons">
              <button className="button btn-cancel" onClick={() => navigate('/')}>
                Cancel
              </button>
              <button className="button" onClick={handleNextStep1}>
                Next
              </button>
            </div>
          </div>
        </>
      ) : (
        <>
          <h1 className="modal-title-spaced">Language you want to learn</h1>
          <div className="creation-container-small align-center mt-10">
            {error && <p style={{ color: 'var(--red)', margin: 0 }}>{error}</p>}
            <div className="language-select-box w-150" onClick={() => setLangModalOpen(true)}>
              <img src={targetLang.flag} className="lang-flag-large" alt={targetLang.name} />
              <p className="lang-select-text">{targetLang.name}</p>
            </div>
          </div>

          <div className="creation-buttons mt-50 gap-20">
            <button className="button lang-back-btn" onClick={() => setStep(1)}>
              <div className="lang-back-icon" />
              Back
            </button>
            <button className="button lang-next-btn" onClick={handleCreate} disabled={submitting}>
              {submitting ? 'Creating...' : 'Next'}
              <div className="lang-next-icon" />
            </button>
          </div>
        </>
      )}

      <LanguageModal
        isOpen={langModalOpen}
        onSelect={(code) => setLangTo(code)}
        onClose={() => setLangModalOpen(false)}
      />

      {conflictListId !== null && (
        <div className="modal-overlay" onClick={() => setConflictListId(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <h2>Unfinished Test Found</h2>
            <p>You already have an unfinished draft test. Do you want to edit it now?</p>
            <div className="modal-buttons">
              <button className="button btn-cancel" onClick={() => setConflictListId(null)}>
                Cancel
              </button>
              <button className="button" onClick={() => navigate(`/editor/${conflictListId}?mode=edit`)}>
                Edit Draft
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
