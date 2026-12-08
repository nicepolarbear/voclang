import { useEffect, useState } from 'react';
import { apiFetch, type DailyStat, type HourlyStat } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { StatPeriodDropdown, type StatPeriod } from './StatPeriodDropdown';
import { StreakCalendar } from './StreakCalendar';
import { StatBarChart, type ChartPoint } from './StatBarChart';

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function toDateStr(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function StatisticsPage() {
  const { isAuthenticated } = useAuth();
  const [period, setPeriod] = useState<StatPeriod>('30d');
  const [chartIdx, setChartIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const [activityMap30d, setActivityMap30d] = useState<Record<string, DailyStat>>({});
  const [xpData, setXpData] = useState<ChartPoint[]>([]);
  const [timeData, setTimeData] = useState<ChartPoint[]>([]);
  const [wordsData, setWordsData] = useState<ChartPoint[]>([]);
  const [xLeft, setXLeft] = useState('');
  const [xRight, setXRight] = useState('Today');

  useEffect(() => {
    if (!isAuthenticated) return;
    let active = true;
    setLoading(true);
    setError(false);

    const load = async () => {
      try {
        const calData = await apiFetch<DailyStat[]>('/stats/daily?days=30');
        if (!active) return;

        const map30: Record<string, DailyStat> = {};
        for (const row of calData) {
          map30[row.date] = row;
        }
        setActivityMap30d(map30);

        if (period === '24h') {
          const hourlyRaw = await apiFetch<HourlyStat[]>('/stats/hourly');
          if (!active) return;

          const hourMap: Record<number, HourlyStat> = {};
          for (const r of hourlyRaw) {
            hourMap[r.hour] = r;
          }

          const nextXp: ChartPoint[] = [];
          const nextTime: ChartPoint[] = [];
          const nextWords: ChartPoint[] = [];

          for (let h = 0; h < 24; h += 1) {
            const row = hourMap[h];
            const label = `${h}h`;
            nextXp.push({ date: label, label, value: row?.xp ?? 0 });
            nextTime.push({ date: label, label, value: row?.time_spent ?? 0 });
            nextWords.push({ date: label, label, value: 0 });
          }

          setXpData(nextXp);
          setTimeData(nextTime);
          setWordsData(nextWords);
          setXLeft('0h');
          setXRight('Now');
          return;
        }

        const daysCount = period === '30d' ? 30 : period === '3m' ? 90 : 365;
        const rawData =
          period === '30d' ? calData : await apiFetch<DailyStat[]>(`/stats/daily?days=${daysCount}`);
        if (!active) return;

        const dateList: string[] = [];
        const today = new Date();
        for (let i = daysCount - 1; i >= 0; i -= 1) {
          const d = new Date(today);
          d.setDate(today.getDate() - i);
          dateList.push(toDateStr(d));
        }

        const activityMap: Record<string, DailyStat> = {};
        for (const row of rawData) {
          activityMap[row.date] = row;
        }

        const nextXp: ChartPoint[] = [];
        const nextTime: ChartPoint[] = [];
        const nextWords: ChartPoint[] = [];

        if (period === '30d') {
          for (const date of dateList) {
            const row = activityMap[date];
            nextXp.push({ date, value: row?.xp ?? 0 });
            nextTime.push({ date, value: row?.time_spent ?? 0 });
            nextWords.push({ date, value: row?.words ?? 0 });
          }
          const fp = dateList[0]!.split('-');
          setXLeft(`${parseInt(fp[2]!, 10)} ${MONTH_NAMES[parseInt(fp[1]!, 10) - 1]}`);
          setXRight('Today');
        } else {
          const groupSize = period === '3m' ? 3 : 7;
          for (let i = 0; i < dateList.length; i += groupSize) {
            const slice = dateList.slice(i, i + groupSize);
            let timeSum = 0;
            let xpSum = 0;
            let wordsSum = 0;
            for (const date of slice) {
              const row = activityMap[date];
              if (row) {
                timeSum += row.time_spent || 0;
                xpSum += row.xp || 0;
                wordsSum += row.words || 0;
              }
            }
            const sp = slice[0]!.split('-');
            const label =
              period === '3m'
                ? `${parseInt(sp[2]!, 10)} ${MONTH_NAMES[parseInt(sp[1]!, 10) - 1]}`
                : MONTH_NAMES[parseInt(sp[1]!, 10) - 1]!;
            nextXp.push({ date: slice[0]!, label, value: xpSum });
            nextTime.push({ date: slice[0]!, label, value: timeSum });
            nextWords.push({ date: slice[0]!, label, value: wordsSum });
          }

          const fp = dateList[0]!.split('-');
          const lp = dateList[dateList.length - 1]!.split('-');
          if (period === '3m') {
            setXLeft(`${parseInt(fp[2]!, 10)} ${MONTH_NAMES[parseInt(fp[1]!, 10) - 1]}`);
            setXRight('Today');
          } else {
            setXLeft(MONTH_NAMES[parseInt(fp[1]!, 10) - 1]!);
            setXRight(MONTH_NAMES[parseInt(lp[1]!, 10) - 1]!);
          }
        }

        setXpData(nextXp);
        setTimeData(nextTime);
        setWordsData(nextWords);
      } catch {
        if (active) setError(true);
      } finally {
        if (active) setLoading(false);
      }
    };

    void load();
    return () => {
      active = false;
    };
  }, [isAuthenticated, period]);

  if (!isAuthenticated) {
    return (
      <h1 style={{ color: 'white', textAlign: 'center', paddingTop: '50px' }}>
        Please log in to view statistics.
      </h1>
    );
  }

  const chartConfigs = [
    { title: 'XP Gained', data: xpData, type: 'default' as const, label: 'XP', iconClass: 'mask-stats-white' },
    { title: 'Time Spent', data: timeData, type: 'time' as const, label: '', iconClass: 'mask-icon-clock' },
    { title: 'Words Mastered', data: wordsData, type: 'default' as const, label: 'words', iconClass: 'mask-icon-learning' },
  ];

  return (
    <div className="statistics-container">
      <div className="stat-period-header top-right">
        <h1 className="statistics-title-inline">Your statistics from last:</h1>
        <StatPeriodDropdown value={period} onChange={setPeriod} />
        <span className="click-to-change-tip-inline">click to change</span>
      </div>

      <div id="statsChartsContent">
        {loading && (
          <p className="statistics-title" style={{ color: 'var(--gray-light)', marginTop: '30px', fontWeight: 400 }}>
            Loading...
          </p>
        )}
        {!loading && error && (
          <h1 style={{ color: 'var(--red)', textAlign: 'center', marginTop: '50px' }}>
            Error loading statistics
          </h1>
        )}
        {!loading && !error && (
          <div className="statistics-charts-flex-container main-redesign">
            <div className="charts-column left-main">
              <h2 className="chart-title">Activity Streak</h2>
              <StreakCalendar activityMap={activityMap30d} />
            </div>

            <div className="verticalLine" />

            <div className="charts-column right-main">
              <div className="chart-nav-header">
                <div
                  role="button"
                  tabIndex={0}
                  aria-label="Previous chart"
                  className="chart-nav-arrow left"
                  onClick={() => setChartIdx((i) => (i + 2) % 3)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setChartIdx((i) => (i + 2) % 3);
                    }
                  }}
                >
                  <div className="icon-masked mask-arrow-left" />
                </div>
                <h2 id="currentChartTitle" className="chart-title">
                  {chartConfigs[chartIdx]!.title}
                </h2>
                <div
                  role="button"
                  tabIndex={0}
                  aria-label="Next chart"
                  className="chart-nav-arrow right"
                  onClick={() => setChartIdx((i) => (i + 1) % 3)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setChartIdx((i) => (i + 1) % 3);
                    }
                  }}
                >
                  <div className="icon-masked mask-arrow-right" />
                </div>
              </div>

              <div className="chart-indicators">
                {chartConfigs.map((cfg, idx) => (
                  <div
                    key={cfg.title}
                    role="button"
                    tabIndex={0}
                    aria-label={cfg.title}
                    className={`indicator-dot-wrapper ${chartIdx === idx ? 'active' : ''}`}
                    onClick={() => setChartIdx(idx)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setChartIdx(idx);
                      }
                    }}
                  >
                    <div className={`indicator-icon icon-masked-not-absolute ${cfg.iconClass}`} />
                  </div>
                ))}
              </div>

              {period === '24h' && chartIdx === 2 && (
                <p style={{ color: 'var(--gray-light)', fontSize: '13px', margin: '0 0 8px' }}>
                  Words mastered are tracked daily; switch to 30 days, 3 months, or 1 year to view totals.
                </p>
              )}

              <div className="charts-viewport">
                {chartConfigs.map((cfg, idx) => (
                  <div
                    key={cfg.title}
                    className={`single-chart-wrapper ${chartIdx === idx ? 'active' : ''}`}
                  >
                    <div className="vanilla-chart-container single-chart chart-fade-in">
                      <StatBarChart
                        data={cfg.data}
                        type={cfg.type}
                        valueLabel={cfg.label}
                        xLeft={xLeft}
                        xRight={xRight}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
