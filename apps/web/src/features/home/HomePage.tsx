import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  apiFetch,
  type PublicWordList,
  type RecentTestItem,
  type UserWordList,
} from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { TestCard } from '../../components/TestCard';
import { getDisplayLanguage } from '../../constants/languages';

function formatCompactTime(totalSecs: number): string {
  if (totalSecs >= 86400) return `${Math.floor(totalSecs / 86400)}d`;
  if (totalSecs >= 3600) return `${Math.floor(totalSecs / 3600)}h`;
  if (totalSecs >= 60) return `${Math.floor(totalSecs / 60)}m`;
  return `${totalSecs}s`;
}

function formatDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function HomePage() {
  const { user, isAuthenticated, mastery } = useAuth();
  const navigate = useNavigate();

  const [publicTests, setPublicTests] = useState<PublicWordList[]>([]);
  const [recentTests, setRecentTests] = useState<RecentTestItem[]>([]);
  const [userLists, setUserLists] = useState<UserWordList[]>([]);
  const [completedDays, setCompletedDays] = useState<string[]>([]);
  const [loadingPublic, setLoadingPublic] = useState(true);
  const [loadingUser, setLoadingUser] = useState(false);

  useEffect(() => {
    let active = true;
    setLoadingPublic(true);
    apiFetch<PublicWordList[]>('/public-tests?limit=5')
      .then((data) => {
        if (active) setPublicTests(data.slice(0, 5));
      })
      .catch(() => {
        if (active) setPublicTests([]);
      })
      .finally(() => {
        if (active) setLoadingPublic(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!isAuthenticated || !user) {
      setRecentTests([]);
      setUserLists([]);
      setCompletedDays([]);
      return;
    }

    let active = true;
    setLoadingUser(true);

    const now = new Date();
    const dow = now.getDay();
    const distFromMon = dow === 0 ? 6 : dow - 1;
    const monday = new Date(now);
    monday.setDate(now.getDate() - distFromMon);
    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);

    Promise.all([
      apiFetch<RecentTestItem[]>('/history'),
      apiFetch<UserWordList[]>('/lists'),
      apiFetch<string[]>(`/stats/weekly?startDate=${formatDate(monday)}&endDate=${formatDate(sunday)}`),
    ])
      .then(([hist, lists, weekly]) => {
        if (!active) return;
        setRecentTests(hist);
        setUserLists(lists);
        const merged = [...weekly];
        if (user.last_activity) {
          const lastAct = String(user.last_activity).split('T')[0]!;
          if (!merged.includes(lastAct)) merged.push(lastAct);
        }
        setCompletedDays(merged);
      })
      .catch(() => {
        // 401 handled globally by AuthContext
      })
      .finally(() => {
        if (active) setLoadingUser(false);
      });

    return () => {
      active = false;
    };
  }, [isAuthenticated, user?.id, user?.last_activity]);

  const xp = user?.xp_points ?? 0;
  const xpPerLevel = 1000;
  const level = Math.floor(xp / xpPerLevel) + 1;
  const currentLevelXp = xp % xpPerLevel;
  const progressPercent = (currentLevelXp / xpPerLevel) * 100;
  const r = 56;
  const c = 2 * Math.PI * r;
  const offset = c - (progressPercent / 100) * c;

  const streakCount = user?.streak ?? 0;
  const now = new Date();
  const dow = now.getDay();
  const distFromMon = dow === 0 ? 6 : dow - 1;
  const mondayDate = new Date(now);
  mondayDate.setDate(now.getDate() - distFromMon);
  const todayStr = formatDate(now);
  const joinDateStr = user?.join_date ? String(user.join_date).split('T')[0]! : '2000-01-01';
  const dayLetters = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

  return (
    <div id="homePageContent">
      <div className="homePageContainer">
        <div
          id="readyTestsHeader"
          className="search-header-container"
          onClick={() => navigate('/search')}
        >
          <div id="toggleSearchWrapper" className="icon-wrapper">
            <img src="/images/search-white.png" className="search-icon-img" alt="Search" />
          </div>
          <div className="text-overlay-wrapper">
            <h1 className="static-title-h1">Ready to use tests</h1>
            <span className="click-for-more-hint" style={{ color: 'var(--gray-light)', opacity: 0.9 }}>
              click to search
            </span>
          </div>
        </div>

        <div id="readyToUseTest" className="homePageElement">
          {loadingPublic && <p className="empty-list-text">Loading...</p>}
          {!loadingPublic && publicTests.length === 0 && (
            <p className="empty-list-text">No tests found.</p>
          )}
          {publicTests.map((test) => (
            <TestCard
              key={test.id}
              title={`${getDisplayLanguage(test.lang_from, test.lang_to).name} ${test.level} - ${test.word_type}`}
              subtitle={test.list_name}
              langFrom={test.lang_from}
              langTo={test.lang_to}
              streak={mastery.tests.builtin[test.id] ?? 0}
              onClick={() => navigate(`/test/builtin/${test.id}`)}
            />
          ))}
        </div>
      </div>

      <div className="verticalLine" />

      <div className="homePageContainer">
        <h1>Recently used</h1>
        <div id="recentlyUsedTest" className="homePageElement2">
          {!isAuthenticated && (
            <p className="empty-list-text">Sign in to track your recent tests.</p>
          )}
          {isAuthenticated && loadingUser && <p className="empty-list-text">Loading...</p>}
          {isAuthenticated && !loadingUser && recentTests.length === 0 && (
            <p className="empty-list-text">No recent activity.</p>
          )}
          {recentTests.map((item) => {
            const displayLang = getDisplayLanguage(item.lang_from, item.lang_to).name;
            const headerText =
              item.test_type === 'custom'
                ? `${displayLang} - custom`
                : `${displayLang} ${item.level || 'mixed'} - ${item.word_type || 'mixed'}`;
            return (
              <TestCard
                key={`${item.test_type}-${item.test_reference_id}`}
                title={headerText}
                subtitle={item.test_name}
                langFrom={item.lang_from}
                langTo={item.lang_to}
                streak={mastery.tests[item.test_type][item.test_reference_id] ?? 0}
                onClick={() => navigate(`/test/${item.test_type}/${item.test_reference_id}`)}
              />
            );
          })}
        </div>

        <h1>Create your own test</h1>
        <div
          id="createOwnTest"
          className="homePageElement3"
          onClick={() => navigate(isAuthenticated ? '/create' : '/profile')}
        >
          <div id="createOwnTestButton">+</div>
        </div>

        <h1>Your tests</h1>
        <div className="homePageElement35" id="userTestsContainer">
          {!isAuthenticated && (
            <div id="noOwnTestsDisplay">Sign in to create and save custom tests.</div>
          )}
          {isAuthenticated && loadingUser && (
            <div id="noOwnTestsDisplay">Loading your tests...</div>
          )}
          {isAuthenticated && !loadingUser && userLists.length === 0 && (
            <div id="noOwnTestsDisplay">Your tests will appear here.</div>
          )}
          {userLists.map((list) => {
            const isUnfinished = list.status === 'editing';
            return (
              <TestCard
                key={list.id}
                title="Custom test"
                subtitle={list.list_name}
                langFrom={list.lang_from}
                langTo={list.lang_to}
                streak={mastery.tests.custom[list.id] ?? 0}
                unfinished={isUnfinished}
                onClick={() =>
                  navigate(isUnfinished ? `/editor/${list.id}` : `/test/custom/${list.id}`)
                }
                onEdit={() => navigate(`/editor/${list.id}`)}
              />
            );
          })}
        </div>
      </div>

      <div className="verticalLine" />

      <div className="homePageContainer">
        <h1>Your streak</h1>
        <div id="streakCounter" className="homePageElement4">
          <div id="streakInfo">
            <div className="icon-masked" id="streakIcon" />
            <span id="big">{streakCount}</span>
            <span id="streakInfoDays">&nbsp;{streakCount === 1 ? 'day' : 'days'}</span>
          </div>
          <div id="streakWeek">
            {dayLetters.map((letter, idx) => {
              const iter = new Date(mondayDate);
              iter.setDate(mondayDate.getDate() + idx);
              const iterStr = formatDate(iter);

              let stateClass = '';
              if (isAuthenticated && iterStr >= joinDateStr && iterStr <= todayStr) {
                if (completedDays.includes(iterStr)) {
                  stateClass = 'streak-check';
                } else if (iterStr === todayStr) {
                  stateClass = 'streak-question';
                } else {
                  stateClass = 'streak-xmark';
                }
              }

              return (
                <div key={idx} className="weekDay">
                  <p className="weekday-label">{letter}</p>
                  <div className="streak-day-wrapper">
                    <div className="icon-masked-not-absolute streak-icon-layer streak-circle-base" />
                    {stateClass && (
                      <div className={`icon-masked-not-absolute streak-icon-layer ${stateClass}`} />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div id="homePageElement5">
          <div id="firstRow">
            <div className="homePageElement5tile time-spent-tile">
              <div className="icon-masked-not-absolute mask-clock" />
              <p className="time-spent-text">
                Time spent
                <br />
                learning:{' '}
                <span className="time-spent-value">
                  {formatCompactTime(user?.total_time_seconds ?? 0)}
                </span>
              </p>
            </div>
            <div className="homePageElement5tile words-learned-tile">
              <div className="icon-masked-not-absolute mask-learning" />
              <p className="words-learned-text" style={{ textAlign: 'center' }}>
                Words learned:
                <br />
                <span style={{ fontSize: '1.1em', fontWeight: 'bold' }}>
                  {user?.learned_words ?? 0}
                </span>
              </p>
            </div>
          </div>

          <div id="secondRow">
            <div className="homePageElementProgressBar xp-circular-tile">
              <svg className="circular-progress-svg" viewBox="0 0 120 120">
                <circle className="bg-circle" cx="60" cy="60" r={r} />
                <circle
                  className="progress-circle"
                  cx="60"
                  cy="60"
                  r={r}
                  strokeDasharray={c}
                  strokeDashoffset={offset}
                />
              </svg>
              <div className="inner-circle-svg">
                <span className="lvl-text">Lvl: {level}</span>
                <span className="xp-text-small">
                  {currentLevelXp}/{xpPerLevel} XP
                </span>
              </div>
            </div>

            <div className="homePageElement5tile trophies-tile">
              <div className="icon-masked-not-absolute mask-trophy" />
              <p className="trophies-text" style={{ textAlign: 'center', marginTop: '5px', marginBottom: '10px' }}>
                Your achievements:
                <br />
                <span style={{ fontSize: '1.4em', fontWeight: 'bold' }}>0 / 12</span>
              </p>
              <div className="achievements-progress-bar-container">
                <div className="achievements-progress-bar-fill" style={{ width: '0%' }} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
