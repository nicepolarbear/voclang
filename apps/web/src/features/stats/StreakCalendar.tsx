import type { DailyStat } from '../../api/client';

interface StreakCalendarProps {
  activityMap: Record<string, DailyStat>;
}

const DAY_NAMES = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];

function toDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function StreakCalendar({ activityMap }: StreakCalendarProps) {
  const todayDate = new Date();
  const todayStr = toDateKey(todayDate);
  const dow = todayDate.getDay();
  const daysFromMon = dow === 0 ? 6 : dow - 1;
  const monday = new Date(todayDate);
  monday.setDate(todayDate.getDate() - daysFromMon);
  const startDate = new Date(monday);
  startDate.setDate(monday.getDate() - 21);

  const days = Array.from({ length: 28 }, (_, i) => {
    const d = new Date(startDate);
    d.setDate(startDate.getDate() + i);
    const dateStr = toDateKey(d);
    const row = activityMap[dateStr];
    const hasStreak = Boolean(row && (row.time_spent > 0 || row.xp > 0 || row.words > 0));
    const isFuture = dateStr > todayStr;
    return {
      dateStr,
      dayNum: d.getDate(),
      hasStreak,
      isFuture,
      isToday: dateStr === todayStr,
    };
  });

  return (
    <div className="streak-calendar-container">
      <div className="streak-calendar">
        <div className="streak-cal-row streak-cal-header">
          {DAY_NAMES.map((name) => (
            <div key={name} className="streak-cal-cell streak-cal-day-label">
              {name}
            </div>
          ))}
        </div>

        {[0, 1, 2, 3].map((week) => (
          <div key={week} className="streak-cal-row">
            {days.slice(week * 7, week * 7 + 7).map((day) => {
              if (day.isFuture) {
                return (
                  <div key={day.dateStr} className="streak-cal-cell">
                    <div className="streak-cal-circle streak-cal-future" />
                  </div>
                );
              }
              return (
                <div key={day.dateStr} className="streak-cal-cell">
                  <div
                    className={`streak-cal-circle ${day.hasStreak ? 'streak-cal-active' : 'streak-cal-empty'} ${day.isToday ? 'streak-cal-today' : ''}`}
                  >
                    <span className="streak-cal-num">{day.dayNum}</span>
                  </div>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
