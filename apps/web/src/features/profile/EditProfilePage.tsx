import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiFetch, ApiClientError, type SafeUser } from '../../api/client';
import { useAuth } from '../../context/AuthContext';

export function EditProfilePage() {
  const { user, updateUser, logout } = useAuth();
  const navigate = useNavigate();

  const [nickname, setNickname] = useState(user?.nickname ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirmStep, setConfirmStep] = useState<0 | 1 | 2>(0);

  if (!user) {
    navigate('/profile');
    return null;
  }

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const updated = await apiFetch<SafeUser>('/profile', {
        method: 'PATCH',
        body: JSON.stringify({
          nickname: nickname.trim(),
          email: email.trim(),
          password: password.trim() || undefined,
        }),
      });
      updateUser(updated);
      navigate('/profile');
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    try {
      await apiFetch<{ success: boolean }>('/profile', { method: 'DELETE' });
      logout();
      navigate('/profile');
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Failed to delete account');
      setConfirmStep(0);
    }
  };

  return (
    <>
      <div className="homePageContainer center-screen">
        <h1>Edit Profile</h1>

        <form className="edit-profile-container" onSubmit={handleSave}>
          {error && <p style={{ color: 'var(--red)', margin: 0 }}>{error}</p>}

          <div className="creation-input-group">
            <p className="input-label">Nickname</p>
            <input
              type="text"
              className="creation-input w-100"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              required
            />
          </div>

          <div className="creation-input-group">
            <p className="input-label">Email</p>
            <input
              type="email"
              className="creation-input w-100"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="creation-input-group">
            <p className="input-label">New Password (leave empty to keep current)</p>
            <input
              type="password"
              className="creation-input w-100"
              placeholder="New Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <div className="creation-buttons">
            <button type="button" className="button btn-cancel" onClick={() => navigate('/profile')}>
              Cancel
            </button>
            <button type="submit" className="button" disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>

      <button type="button" className="button delete-account-btn" onClick={() => setConfirmStep(1)}>
        Delete Account
      </button>

      {confirmStep > 0 && (
        <div className="modal-overlay" onClick={() => setConfirmStep(0)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <h2>{confirmStep === 1 ? 'Delete Account?' : 'Final Confirmation'}</h2>
            <p>
              {confirmStep === 1
                ? 'All your progress, statistics, and custom lists will be permanently deleted.'
                : 'This action cannot be undone. Permanently delete your account?'}
            </p>
            <div className="modal-buttons">
              <button type="button" className="button btn-cancel" onClick={() => setConfirmStep(0)}>
                Cancel
              </button>
              {confirmStep === 1 ? (
                <button type="button" className="button btn-danger" onClick={() => setConfirmStep(2)}>
                  Continue
                </button>
              ) : (
                <button type="button" className="button btn-danger" onClick={handleDeleteAccount}>
                  Delete Forever
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
