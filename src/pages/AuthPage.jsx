import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { loginUser, registerUser } from '../api/api';

export default function AuthPage({ onToast }) {
  const [tab, setTab] = useState('login');
  const { login } = useAuth();

  return (
    <div className="auth-page auth-page-modern">
      <div className="auth-card auth-card-modern">
        <div className="auth-logo-modern">
          <svg width="64" height="64" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M36.66 66.6545C30.8079 66.6722 25.1629 64.4899 20.8446 60.5403C16.5262 56.5907 13.85 51.1625 13.3467 45.3321C12.8433 39.5017 14.5496 33.695 18.1272 29.0638C21.7047 24.4326 26.8922 21.3151 32.6607 20.3296C51.6572 16.6636 56.6563 14.9306 63.3217 6.66545C66.6545 13.3309 69.9872 20.5962 69.9872 33.3272C69.9872 51.6572 54.0568 66.6545 36.66 66.6545Z" stroke="white" strokeWidth="6.66545" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M6.66545 69.9872C6.66545 59.989 12.831 52.1238 23.5957 49.9908C31.6609 48.3911 39.9927 43.3254 43.3254 39.9927" stroke="white" strokeWidth="6.66545" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
        <h1 className="auth-main-title">GreenLeaf AI</h1>
        <div className="auth-tabs">
          <button className={`auth-tab ${tab === 'login' ? 'active' : ''}`} onClick={() => setTab('login')}>Login</button>
          <button className={`auth-tab ${tab === 'register' ? 'active' : ''}`} onClick={() => setTab('register')}>Sign Up</button>
        </div>
        <div className="auth-form-container">
          {tab === 'login'
            ? <LoginForm login={login} switchTab={() => setTab('register')} onToast={onToast} />
            : <RegisterForm login={login} switchTab={() => setTab('login')} onToast={onToast} />}
        </div>
      </div>
    </div>
  );
}

function LoginForm({ login, switchTab, onToast }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!email || !password) return onToast('Please fill all fields', 'error');
    setLoading(true);
    try {
      const data = await loginUser(email, password);
      if (data.status === 'success') {
        onToast('Welcome back! 🌿', 'success');
        login(data.user);
      } else {
        onToast(data.message || 'Invalid credentials', 'error');
      }
    } catch {
      onToast('Cannot connect to server. Is backend running?', 'error');
    }
    setLoading(false);
  };

  return (
    <form className="auth-form-fade-in" onSubmit={submit}>
      <div className="auth-form-title">Login</div>
      <div className="form-group form-group-modern">
        <label className="form-label">Email Address</label>
        <div className="input-wrap input-wrap-modern">
          <span className="input-icon input-icon-modern">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
          </span>
          <input type="email" placeholder="your.email@example.com" value={email} onChange={e => setEmail(e.target.value)} />
        </div>
      </div>
      <div className="form-group form-group-modern">
        <label className="form-label">Password</label>
        <div className="input-wrap input-wrap-modern">
          <span className="input-icon input-icon-modern">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
          </span>
          <input type={showPw ? 'text' : 'password'} placeholder="Enter your password" value={password} onChange={e => setPassword(e.target.value)} />
          <button type="button" className="input-eye-btn" onClick={() => setShowPw(p => !p)}>
            {showPw ? 
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/></svg> :
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
            }
          </button>
        </div>
      </div>
      <button type="submit" className="btn-primary btn-primary-modern" disabled={loading}>
        {loading ? <div className="btn-spinner"></div> : 'Sign In'}
      </button>
      <div className="auth-footer">
        <span>Don't have an account?</span>
        <button type="button" onClick={switchTab}>Sign Up</button>
      </div>
    </form>
  );
}

function RegisterForm({ login, switchTab, onToast }) {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!username || !email || !password) return onToast('Please fill all fields', 'error');
    if (password.length < 6) return onToast('Password must be at least 6 characters', 'error');
    setLoading(true);
    try {
      const data = await registerUser(username, email, password);
      if (data.status === 'success') {
        onToast('Account created successfully! 🎉', 'success');
        login(data.user);
      } else {
        onToast(data.message || 'Registration failed', 'error');
      }
    } catch {
      onToast('Cannot connect to server. Is backend running?', 'error');
    }
    setLoading(false);
  };

  return (
    <form className="auth-form-fade-in" onSubmit={submit}>
      <div className="auth-form-title">Sign Up</div>
      <div className="form-group form-group-modern">
        <label className="form-label">Username</label>
        <div className="input-wrap input-wrap-modern">
          <span className="input-icon input-icon-modern">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
          </span>
          <input type="text" placeholder="Choose a username" value={username} onChange={e => setUsername(e.target.value)} />
        </div>
      </div>
      <div className="form-group form-group-modern">
        <label className="form-label">Email Address</label>
        <div className="input-wrap input-wrap-modern">
          <span className="input-icon input-icon-modern">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
          </span>
          <input type="email" placeholder="your.email@example.com" value={email} onChange={e => setEmail(e.target.value)} />
        </div>
      </div>
      <div className="form-group form-group-modern">
        <label className="form-label">Password</label>
        <div className="input-wrap input-wrap-modern">
          <span className="input-icon input-icon-modern">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
          </span>
          <input type={showPw ? 'text' : 'password'} placeholder="Minimum 6 characters" value={password} onChange={e => setPassword(e.target.value)} />
          <button type="button" className="input-eye-btn" onClick={() => setShowPw(p => !p)}>
            {showPw ? 
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/></svg> :
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
            }
          </button>
        </div>
      </div>
      <button type="submit" className="btn-primary btn-primary-modern" disabled={loading}>
        {loading ? <div className="btn-spinner"></div> : 'Create Account'}
      </button>
      <div className="auth-footer">
        <span>Already have an account?</span>
        <button type="button" onClick={switchTab}>Sign In</button>
      </div>
    </form>
  );
}
