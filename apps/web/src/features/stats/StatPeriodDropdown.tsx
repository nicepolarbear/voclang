import { useEffect, useRef, useState } from 'react';

export type StatPeriod = '24h' | '30d' | '3m' | '1y';

const PERIODS: { key: StatPeriod; label: string; headerLabel: string }[] = [
  { key: '24h', label: '24h', headerLabel: '24 hours' },
  { key: '30d', label: '30 days', headerLabel: '30 days' },
  { key: '3m', label: '3 months', headerLabel: '3 months' },
  { key: '1y', label: 'Year', headerLabel: 'year' },
];

interface StatPeriodDropdownProps {
  value: StatPeriod;
  onChange: (period: StatPeriod) => void;
}

export function StatPeriodDropdown({ value, onChange }: StatPeriodDropdownProps) {
  const [open, setOpen] = useState(false);
  const anchorRef = useRef<HTMLDivElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (anchorRef.current && !anchorRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('click', handleOutsideClick);
    return () => {
      document.removeEventListener('click', handleOutsideClick);
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  const currentHeaderLabel = PERIODS.find((p) => p.key === value)?.headerLabel ?? '30 days';

  const handleSelect = (period: StatPeriod) => {
    onChange(period);
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
    }
    closeTimerRef.current = window.setTimeout(() => {
      setOpen(false);
    }, 220);
  };

  return (
    <div className="stat-dropdown-anchor" ref={anchorRef}>
      <div
        className={`stat-dropdown ${open ? 'open' : ''}`}
        onClick={(e) => {
          e.stopPropagation();
          setOpen((prev) => !prev);
        }}
      >
        <div className="stat-dropdown-header">
          <span id="statPeriodLabel">{currentHeaderLabel}</span>
          <span className="stat-dropdown-arrow" />
        </div>
        <div className={`dropdown-menu ${open ? 'show' : ''}`} id="statPeriodMenu">
          <div className="stat-dropdown-divider" />
          {PERIODS.map((p) => (
            <div
              key={p.key}
              className={`dropdown-item ${value === p.key ? 'active' : ''}`}
              onClick={(e) => {
                e.stopPropagation();
                handleSelect(p.key);
              }}
            >
              <span>{p.label}</span>
              <span className="dropdown-item-indicator">
                <span className="dropdown-dot" />
                <svg className="dropdown-check-icon" viewBox="0 0 24 24">
                  <path
                    fill="currentColor"
                    d="M9.707 19.121a.997.997 0 0 1-1.414 0l-5.646-5.647a1.5 1.5 0 0 1 0-2.121l.707-.707a1.5 1.5 0 0 1 2.121 0L9 14.171l9.525-9.525a1.5 1.5 0 0 1 2.121 0l.707.707a1.5 1.5 0 0 1 0 2.121z"
                  />
                </svg>
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
