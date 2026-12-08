import { useCallback, useEffect, useState } from 'react';
import { apiFetch, type LeaderboardEntry } from '../../api/client';

type LeaderboardType = 'streak' | 'time' | 'xp' | 'learned_words' | 'achievements';

interface CategoryConfig {
  id: LeaderboardType;
  title: string;
  desc: string;
  iconClass: string;
  formatScore: (user: LeaderboardEntry) => string;
}

function formatLeaderboardTime(t: number): string {
  const d = Math.floor(t / 86400);
  const h = Math.floor((t % 86400) / 3600);
  const m = Math.floor((t % 3600) / 60);
  const s = t % 60;

  let out = '';
  if (d > 0) out += `${d}d `;
  if (h > 0 || d > 0) out += `${h}h `;
  if (m > 0 || h > 0 || d > 0) out += `${m}m `;
  out += `${s}s`;
  return out.trim();
}

const CATEGORIES: CategoryConfig[] = [
  {
    id: 'streak',
    title: 'Longest Streaks',
    desc: 'Users with the longest active streak.',
    iconClass: 'mask-icon-fire',
    formatScore: (u) => `${u.streak} ${u.streak === 1 ? 'day' : 'days'}`,
  },
  {
    id: 'time',
    title: 'Time Masters',
    desc: 'Users with the most time spent learning.',
    iconClass: 'mask-icon-clock',
    formatScore: (u) => formatLeaderboardTime(u.total_time_seconds),
  },
  {
    id: 'xp',
    title: 'Global Rankings',
    desc: 'Users with the most XP of all time.',
    iconClass: 'mask-icon-star',
    formatScore: (u) => `${u.xp_points} XP`,
  },
  {
    id: 'learned_words',
    title: 'Vocabulary Masters',
    desc: 'Users with the most mastered words.',
    iconClass: 'mask-icon-learning',
    formatScore: (u) => String(u.learned_words),
  },
  {
    id: 'achievements',
    title: 'Achievement Hunters',
    desc: 'Users with the most achievements.',
    iconClass: 'mask-icon-trophy',
    formatScore: () => '0',
  },
];

export function LeaderboardsPage() {
  const [activeTab, setActiveTab] = useState<'General' | 'League'>('General');
  const [catIdx, setCatIdx] = useState(2);
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(false);

  const category = CATEGORIES[catIdx]!;

  const fetchEntries = useCallback(
    async (offset: number, append: boolean, signal?: AbortSignal) => {
      if (append) {
        setLoadingMore(true);
      } else {
        setLoading(true);
      }
      setError(false);
      try {
        const batch = await apiFetch<LeaderboardEntry[]>(
          `/leaderboard/global?offset=${offset}&type=${category.id}`,
          { signal },
        );
        if (signal?.aborted) return;
        setEntries((prev) => (append ? [...prev, ...batch] : batch));
        setHasMore(batch.length === 20);
      } catch (err) {
        if ((err as { name?: string }).name !== 'AbortError' && !append) {
          setError(true);
        }
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    },
    [category.id],
  );

  useEffect(() => {
    const controller = new AbortController();
    void fetchEntries(0, false, controller.signal);
    return () => controller.abort();
  }, [fetchEntries]);

  return (
    <div className="leaderboards-container">
      <div className="leaderboards-header">
        <div
          className={`line leaderboards-tab ${activeTab === 'General' ? 'hover' : ''}`}
          onClick={() => setActiveTab('General')}
        >
          <span className="tab-text">General</span>
        </div>
        <div
          className={`line leaderboards-tab ${activeTab === 'League' ? 'hover' : ''}`}
          onClick={() => setActiveTab('League')}
        >
          <span className="tab-text">League</span>
        </div>
      </div>

      {activeTab === 'General' ? (
        <div className="lb-content active" style={{ display: 'flex' }}>
          <div className="homePageElement lb-list-container">
            <div
              style={{
                display: 'flex',
                flexDirection: 'row',
                justifyContent: 'center',
                alignItems: 'center',
                marginTop: '15px',
                gap: '15px',
              }}
            >
              <div
                className="mask-arrow-left"
                onClick={() => setCatIdx((i) => (i - 1 + CATEGORIES.length) % CATEGORIES.length)}
              />
              <h2 className="settings-title" style={{ margin: 0, minWidth: '250px', textAlign: 'center' }}>
                {category.title}
              </h2>
              <div
                className="mask-arrow-right"
                onClick={() => setCatIdx((i) => (i + 1) % CATEGORIES.length)}
              />
            </div>

            <p className="settings-desc" style={{ textAlign: 'center', marginTop: '5px', marginBottom: '5px' }}>
              {category.desc}
            </p>

            <div
              style={{
                display: 'flex',
                gap: '20px',
                justifyContent: 'center',
                alignItems: 'center',
                marginTop: '10px',
                marginBottom: '15px',
                height: '30px',
              }}
            >
              {CATEGORIES.map((cat, idx) => (
                <div
                  key={cat.id}
                  className={`lb-icon-dot ${cat.iconClass} ${idx === catIdx ? 'active' : ''}`}
                  onClick={() => setCatIdx(idx)}
                />
              ))}
            </div>

            <div id="globalLeaderboardList" style={{ marginTop: '10px' }}>
              {loading && <p className="empty-list-text">Loading...</p>}
              {!loading && error && (
                <p className="empty-list-text">Failed to load leaderboard.</p>
              )}
              {!loading && !error && entries.length === 0 && (
                <p className="empty-list-text">No entries yet.</p>
              )}
              {!loading &&
                !error &&
                entries.map((user, idx) => {
                  let rankColor = 'var(--gray-light)';
                  if (idx === 0) rankColor = '#FFD700';
                  else if (idx === 1) rankColor = '#C0C0C0';
                  else if (idx === 2) rankColor = '#CD7F32';

                  return (
                    <div key={user.id} className="lb-entry">
                      <div
                        className="lb-rank"
                        style={{ color: rankColor, fontWeight: idx < 3 ? 900 : 700 }}
                      >
                        #{idx + 1}
                      </div>
                      <div className="lb-user">
                        <div
                          className="lb-avatar icon-masked-not-absolute mask-profile-white"
                          style={{ backgroundColor: 'var(--gray)' }}
                        />
                        <span className="lb-name">{user.username || `User ${user.id}`}</span>
                      </div>
                      <div className="lb-score">
                        <span style={{ color: 'var(--green)', fontWeight: 'bold' }}>
                          {category.formatScore(user)}
                        </span>
                      </div>
                    </div>
                  );
                })}

              {hasMore && (
                <button
                  className="button"
                  disabled={loadingMore}
                  style={{
                    margin: '20px auto',
                    width: '200px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    opacity: loadingMore ? 0.6 : 1,
                  }}
                  onClick={() => void fetchEntries(entries.length, true)}
                >
                  {loadingMore ? 'Loading...' : 'Load more'}
                </button>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="lb-content" style={{ display: 'flex' }}>
          <div className="homePageElement lb-list-container">
            <div
              className="icon-masked-not-absolute mask-crown-white"
              style={{
                width: '80px',
                height: '80px',
                backgroundColor: 'var(--green)',
                margin: '30px auto 10px',
              }}
            />
            <h2 className="settings-title">League System</h2>
            <p className="settings-desc">Compete with others based on your weekly XP gain!</p>
            <h1 style={{ color: 'var(--green)', marginTop: '50px' }}>Under Construction...</h1>
          </div>
        </div>
      )}
    </div>
  );
}
