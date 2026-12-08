import { useEffect } from 'react';
import { AVAILABLE_LANGUAGES } from '../constants/languages';

interface LanguageModalProps {
  isOpen: boolean;
  onSelect: (code: string) => void;
  onClose: () => void;
}

export function LanguageModal({ isOpen, onSelect, onClose }: LanguageModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="modal-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-box max-w-500">
        <h2 className="modal-title">Choose language</h2>
        <div className="lang-modal-grid">
          {Object.values(AVAILABLE_LANGUAGES).map((lang) => (
            <div
              key={lang.code}
              className="lang-modal-item"
              onClick={() => {
                onSelect(lang.code);
                onClose();
              }}
            >
              <img src={lang.flag} alt={lang.name} />
              <p className="lang-modal-name">{lang.name}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
