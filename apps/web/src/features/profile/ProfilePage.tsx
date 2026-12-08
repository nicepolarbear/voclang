import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { AuthPage } from '../auth/AuthPage';

function formatDuration(totalSecs: number): string {
  const hours = Math.floor(totalSecs / 3600);
  const minutes = Math.floor((totalSecs % 3600) / 60);
  const seconds = totalSecs % 60;
  let result = '';
  if (hours > 0) result += `${hours}h `;
  if (minutes > 0 || hours > 0) result += `${minutes}m `;
  result += `${seconds}s`;
  return result.trim();
}

export function ProfilePage() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  if (!isAuthenticated || !user) {
    return <AuthPage />;
  }

  const xp = user.xp_points || 0;
  const xpPerLevel = 1000;
  const level = Math.floor(xp / xpPerLevel) + 1;
  const currentLevelXp = xp % xpPerLevel;
  const progressPercent = (currentLevelXp / xpPerLevel) * 100;
  const joinDate = new Date(user.join_date || Date.now());
  const dateString = joinDate.toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const firstLetter = user.nickname ? user.nickname.charAt(0).toUpperCase() : '?';

  return (
    <>
      <div className="profile-container">
        <div className="profile-header">
          <div className="profile-avatar-large">{firstLetter}</div>

          <div className="nickname-container">
            <h1 className="profile-nickname">{user.nickname}</h1>
            <div
              className="edit-profile-icon"
              title="Edit Profile"
              role="button"
              onClick={() => navigate('/profile/edit')}
            />
          </div>

          <p className="profile-join-date">Member since {dateString}</p>

          <div className="level-section">
            <div className="level-info">
              <span>Lvl {level}</span>
              <span>
                {currentLevelXp} / {xpPerLevel} XP
              </span>
            </div>
            <div className="progress-bar-bg">
              <div className="progress-bar-fill" style={{ width: `${progressPercent}%` }} />
            </div>
            <p className="xp-remaining-text">Next level in {xpPerLevel - currentLevelXp} XP</p>
          </div>
        </div>

        <div className="stats-grid-container">
          <div className="stat-card">
            <div className="stat-icon-wrapper mask-fire" />
            <p className="stat-value">{user.streak}</p>
            <p className="stat-label">Streak</p>
          </div>
          <div className="stat-card">
            <div className="stat-icon-wrapper mask-star" />
            <p className="stat-value">{user.xp_points}</p>
            <p className="stat-label">Total XP</p>
          </div>
          <div className="stat-card">
            <div className="stat-icon-wrapper mask-learning" />
            <p className="stat-value">{user.learned_words}</p>
            <p className="stat-label">Words</p>
          </div>
          <div className="stat-card">
            <div className="stat-icon-wrapper mask-clock" />
            <p className="stat-value text-md">{formatDuration(user.total_time_seconds)}</p>
            <p className="stat-label">Time</p>
          </div>
          <div className="stat-card">
            <div className="stat-icon-wrapper mask-trophy" />
            <p className="stat-value">0</p>
            <p className="stat-label">Achievements</p>
          </div>
          <div className="stat-card">
            <div className="stat-icon-wrapper mask-friends" />
            <p className="stat-value">0</p>
            <p className="stat-label">Friends</p>
          </div>
        </div>
      </div>

      <button className="logout-btn-fixed" onClick={() => logout()}>
        <div className="icon-logout" />
        Log Out
      </button>
    </>
  );
}
