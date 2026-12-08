import { useLocation, useNavigate } from 'react-router-dom';

interface NavItem {
  id: string;
  path: string;
  label: string;
  hoverClass: string;
  baseClass: string;
}

const LEFT_NAV: NavItem[] = [
  { id: 'homePageIcon', path: '/', label: 'Home', hoverClass: 'mask-home-green', baseClass: 'mask-home-white' },
  { id: 'leaderboardsIcon', path: '/leaderboards', label: 'Leaderboards', hoverClass: 'mask-crown-green', baseClass: 'mask-crown-white' },
  { id: 'informationsIcon', path: '/info', label: 'Information', hoverClass: 'mask-info-green', baseClass: 'mask-info-white' },
  { id: 'settingsIcon', path: '/settings', label: 'Settings', hoverClass: 'mask-settings-green', baseClass: 'mask-settings-white' },
];

const RIGHT_NAV: NavItem[] = [
  { id: 'notificationsIcon', path: '/notifications', label: 'Notifications', hoverClass: 'mask-notification-green', baseClass: 'mask-notification-white' },
  { id: 'statisticsIcon', path: '/statistics', label: 'Statistics', hoverClass: 'mask-stats-green', baseClass: 'mask-stats-white' },
  { id: 'profileIcon', path: '/profile', label: 'Profile', hoverClass: 'mask-profile-green', baseClass: 'mask-profile-white' },
];

export function Header() {
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (path: string) =>
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);

  const renderItem = (item: NavItem) => (
    <div
      key={item.id}
      id={item.id}
      className={`line navIconContainer ${isActive(item.path) ? 'hover' : ''}`}
      role="button"
      tabIndex={0}
      aria-label={item.label}
      onClick={() => navigate(item.path)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          navigate(item.path);
        }
      }}
    >
      <div className={`navIcons iconHover icon-masked ${item.hoverClass}`} />
      <div className={`navIcons iconBase icon-masked ${item.baseClass}`} />
    </div>
  );

  return (
    <header>
      <div className="leftSide">
        <div className="mask-logo" onClick={() => navigate('/')} style={{ cursor: 'pointer' }} />
        <p id="mainTittle" onClick={() => navigate('/')} style={{ cursor: 'pointer' }}>
          Voclang
        </p>
        {LEFT_NAV.map(renderItem)}
      </div>
      <div className="rightSide">{RIGHT_NAV.map(renderItem)}</div>
    </header>
  );
}
