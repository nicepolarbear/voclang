import { getDisplayLanguage } from '../constants/languages';
import { MasteryStars } from './MasteryStars';

interface TestCardProps {
  title: string;
  subtitle: string;
  langFrom: string;
  langTo: string;
  streak?: number;
  unfinished?: boolean;
  onClick: () => void;
  onEdit?: () => void;
}

export function TestCard({
  title,
  subtitle,
  langFrom,
  langTo,
  streak = 0,
  unfinished = false,
  onClick,
  onEdit,
}: TestCardProps) {
  const lang = getDisplayLanguage(langFrom, langTo);

  return (
    <div className="readyTestElement homePageTest" onClick={onClick}>
      <div className="innerHomePageTest new-tile-layout">
        <div className="leftSide flex-row-center" style={{ gap: '15px' }}>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
            }}
          >
            <img src={lang.flag} alt={lang.name} style={{ width: '35px', borderRadius: '6px' }} />
            <MasteryStars streak={streak} />
          </div>
          <div className="tile-text-content">
            <p className="test-header-text">
              <b>{title}</b>
            </p>
            <p className="test-description-text" style={{ color: 'var(--gray-light)' }}>
              {subtitle}
              {unfinished && (
                <span className="unfinished-alert" title="Unfinished">
                  !
                </span>
              )}
            </p>
          </div>
        </div>
        <div className="rightSide iconContainer">
          <div
            className="icon iconHover icon-masked mask-play-green"
            style={{ width: '30px', height: '30px' }}
          />
          <div
            className="icon iconBase icon-masked mask-play-white"
            style={{ width: '30px', height: '30px' }}
          />
          {onEdit && (
            <div
              className="edit-test-icon"
              role="button"
              aria-label={`Edit ${subtitle}`}
              onClick={(e) => {
                e.stopPropagation();
                onEdit();
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
