import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiFetch, type PublicWordList } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { TestCard } from '../../components/TestCard';
import { getDisplayLanguage } from '../../constants/languages';

export function AdvancedSearchPage() {
  const { mastery } = useAuth();
  const navigate = useNavigate();

  const [lang, setLang] = useState('all');
  const [level, setLevel] = useState('all');
  const [wordType, setWordType] = useState('all');
  const [search, setSearch] = useState('');
  const [tests, setTests] = useState<PublicWordList[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setLoading(true);
      setError(false);
      try {
        const params = new URLSearchParams({
          lang,
          level,
          type: wordType,
          search,
        });
        const data = await apiFetch<PublicWordList[]>(`/public-tests?${params.toString()}`, {
          signal: controller.signal,
        });
        setTests(data);
      } catch (err) {
        if ((err as { name?: string }).name !== 'AbortError') {
          setError(true);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 200);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [lang, level, wordType, search]);

  return (
    <div id="advancedSearch" style={{ display: 'flex' }}>
      <div className="advanced-search-header">
        <div className="search-title-container">
          <h1>Search Tests</h1>
          <div className="search-title-icon" />
        </div>
        <button className="exit-search-btn" onClick={() => navigate('/')}>
          <div className="exit-icon" />
          Exit
        </button>
      </div>

      <div className="filters-row">
        <div className="filter-group">
          <label className="filter-label" style={{ color: 'var(--gray-light)' }}>
            Language
          </label>
          <select className="filter-select" value={lang} onChange={(e) => setLang(e.target.value)}>
            <option value="all">All Languages</option>
            <option value="en">English</option>
            <option value="de">German</option>
            <option value="fr">French</option>
            <option value="es">Spanish</option>
            <option value="it">Italian</option>
            <option value="ru">Russian</option>
          </select>
        </div>
        <div className="filter-group">
          <label className="filter-label" style={{ color: 'var(--gray-light)' }}>
            Level
          </label>
          <select className="filter-select" value={level} onChange={(e) => setLevel(e.target.value)}>
            <option value="all">All Levels</option>
            <option value="A1">A1</option>
            <option value="A2">A2</option>
            <option value="B1">B1</option>
            <option value="B2">B2</option>
            <option value="C1">C1</option>
            <option value="C2">C2</option>
          </select>
        </div>
        <div className="filter-group">
          <label className="filter-label" style={{ color: 'var(--gray-light)' }}>
            Type
          </label>
          <select className="filter-select" value={wordType} onChange={(e) => setWordType(e.target.value)}>
            <option value="all">All Types</option>
            <option value="noun">Noun</option>
            <option value="verb">Verb</option>
            <option value="adjective">Adjective</option>
            <option value="mixed">Mixed</option>
            <option value="other">Other</option>
          </select>
        </div>
      </div>

      <div className="advanced-search-input-container">
        <input
          type="text"
          className="advanced-search-input"
          placeholder="Search by name..."
          autoComplete="off"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="advanced-results-grid">
        {loading && <p className="empty-list-text">Loading tests...</p>}
        {!loading && error && (
          <p className="empty-list-text" style={{ color: 'var(--red)' }}>
            Error loading tests.
          </p>
        )}
        {!loading && !error && tests.length === 0 && (
          <p className="empty-list-text">No tests found matching your filters.</p>
        )}
        {!loading &&
          !error &&
          tests.map((test) => {
            const displayLang = getDisplayLanguage(test.lang_from, test.lang_to);
            return (
              <TestCard
                key={test.id}
                title={`${displayLang.name} ${test.level} - ${test.word_type}`}
                subtitle={test.list_name}
                langFrom={test.lang_from}
                langTo={test.lang_to}
                streak={mastery.tests.builtin[test.id] ?? 0}
                onClick={() => navigate(`/test/builtin/${test.id}`)}
              />
            );
          })}
      </div>
    </div>
  );
}
