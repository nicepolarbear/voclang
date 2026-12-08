import { useState } from 'react';
import { apiFetch } from '../../api/client';
import { AVAILABLE_LANGUAGES } from '../../constants/languages';
import { useAuth } from '../../context/AuthContext';
import { LanguageModal } from '../../components/LanguageModal';

export function SettingsPage() {
  const { user, isAuthenticated, updateUser } = useAuth();
  const [langModalOpen, setLangModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const currentLang = user?.user_language || 'en';
  const langDetails = AVAILABLE_LANGUAGES[currentLang] ?? AVAILABLE_LANGUAGES.en!;

  const handleLanguageSelect = async (newLang: string) => {
    setStatusMessage(null);
    setErrorMessage(null);
    if (!isAuthenticated || !user) {
      setErrorMessage('Please sign in to save your native language.');
      return;
    }

    setSaving(true);
    try {
      await apiFetch<{ success: boolean; user_language: string }>('/settings/language', {
        method: 'PATCH',
        body: JSON.stringify({ language: newLang }),
      });
      updateUser({ ...user, user_language: newLang });
      setStatusMessage('Native language updated.');
    } catch {
      setErrorMessage('Failed to update native language.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="homePageContainer">
      <h1>Settings</h1>

      <div className="homePageElement settings-container">
        <h2 className="settings-title">Account Preferences</h2>
        <div className="settings-section">
          <p className="settings-label">Your Native Language</p>
          <p className="settings-desc">
            This language will be used as the base for generating your vocabulary tests.
          </p>

          <button
            type="button"
            className="language-select-box w-150"
            disabled={saving}
            onClick={() => setLangModalOpen(true)}
          >
            <img src={langDetails.flag} className="lang-flag-large" alt={langDetails.name} />
            <span className="lang-select-text">{langDetails.name}</span>
          </button>

          {errorMessage && (
            <p className="settings-desc" style={{ color: 'var(--red)', marginTop: '12px' }}>
              {errorMessage}
            </p>
          )}
          {statusMessage && (
            <p className="settings-desc" style={{ color: 'var(--green)', marginTop: '12px' }}>
              {statusMessage}
            </p>
          )}
        </div>
      </div>

      <LanguageModal
        isOpen={langModalOpen}
        onSelect={(code) => void handleLanguageSelect(code)}
        onClose={() => setLangModalOpen(false)}
      />
    </div>
  );
}
