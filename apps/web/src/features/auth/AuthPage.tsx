import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { AVAILABLE_LANGUAGES } from '../../constants/languages';
import { ApiClientError } from '../../api/client';

export function AuthPage() {
  const { login, register, sessionNotice, clearSessionNotice } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [loginInfo, setLoginInfo] = useState('');
  const [password, setPassword] = useState('');

  const [nickname, setNickname] = useState('');
  const [email, setEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [repeatPassword, setRepeatPassword] = useState('');
  const [language, setLanguage] = useState('en');

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    clearSessionNotice();
    setSubmitting(true);
    try {
      await login(loginInfo, password);
      navigate('/profile');
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Unable to sign in');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegister = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    clearSessionNotice();
    if (regPassword !== repeatPassword) {
      setError('Passwords do not match');
      return;
    }
    setSubmitting(true);
    try {
      await register(nickname, email, regPassword, language);
      navigate('/profile');
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Unable to register');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div id="loginPage">
      <div id="loginContainer">
        <div id="loginHeader">
          <div
            id="loginHeaderTittle"
            className={`line loginHeaderSingle ${mode === 'login' ? 'hover' : ''}`}
            onClick={() => {
              setMode('login');
              setError(null);
            }}
          >
            <p>Login</p>
          </div>
          <div
            id="registerHeaderTittle"
            className={`line loginHeaderSingle ${mode === 'register' ? 'hover' : ''}`}
            onClick={() => {
              setMode('register');
              setError(null);
            }}
          >
            <p>Register</p>
          </div>
        </div>

        {(sessionNotice || error) && (
          <p style={{ color: 'var(--red)', textAlign: 'center', margin: '8px 0 4px', fontSize: '14px' }}>
            {error || sessionNotice}
          </p>
        )}

        {mode === 'login' ? (
          <form id="loginForm" onSubmit={handleLogin} style={{ display: 'flex' }}>
            <div className="inputDiv">
              <input
                type="text"
                spellCheck={false}
                autoComplete="username"
                placeholder="email/nickname"
                value={loginInfo}
                onChange={(e) => setLoginInfo(e.target.value)}
                required
              />
            </div>
            <div className="inputDiv">
              <input
                type="password"
                spellCheck={false}
                autoComplete="current-password"
                placeholder="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="auth-btn button" disabled={submitting}>
              {submitting ? 'Signing in...' : 'Login'}
            </button>
          </form>
        ) : (
          <form id="registerForm" onSubmit={handleRegister} style={{ display: 'flex' }}>
            <div className="inputDiv">
              <input
                type="text"
                spellCheck={false}
                autoComplete="username"
                placeholder="nickname"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                required
              />
            </div>
            <div className="inputDiv">
              <input
                type="email"
                spellCheck={false}
                autoComplete="email"
                placeholder="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="inputDiv">
              <input
                type="password"
                spellCheck={false}
                autoComplete="new-password"
                placeholder="password"
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
                required
              />
            </div>
            <div className="inputDiv">
              <input
                type="password"
                spellCheck={false}
                autoComplete="new-password"
                placeholder="repeat password"
                value={repeatPassword}
                onChange={(e) => setRepeatPassword(e.target.value)}
                required
              />
            </div>
            <div className="inputDiv select-wrapper">
              <select id="registerLanguageInput" value={language} onChange={(e) => setLanguage(e.target.value)}>
                {Object.values(AVAILABLE_LANGUAGES).map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    Native Language: {lang.name}
                  </option>
                ))}
              </select>
            </div>
            <button type="submit" className="auth-btn button" disabled={submitting}>
              {submitting ? 'Creating account...' : 'Register'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
