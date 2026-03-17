import { useState } from 'react';
import { useTheme } from './context/ThemeContext';
import { useAuth } from './context/AuthContext';
import AuthPage from './pages/AuthPage';
import HomePage from './pages/HomePage';
import DiagnosePage from './pages/DiagnosePage';
import MyPlantsPage from './pages/MyPlantsPage';
import HistoryPage from './pages/HistoryPage';
import ProfilePage from './pages/ProfilePage';

const NAV_ITEMS = [
  { id: 'home', icon: '🏠', label: 'Home' },
  { id: 'diagnose', icon: '🔬', label: 'Diagnose' },
  { id: 'myplants', icon: '🌱', label: 'My Plants' },
  { id: 'history', icon: '📜', label: 'History' },
  { id: 'profile', icon: '👤', label: 'Profile' },
];

function Toast({ toasts }) {
  return (
    <div className="toast-container">
      {toasts.map(t => (
        <div key={t.id} className={`toast ${t.type}`}>{t.msg}</div>
      ))}
    </div>
  );
}

export default function App() {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [page, setPage] = useState('home');
  const [toasts, setToasts] = useState([]);

  const showToast = (msg, type = 'default') => {
    const id = Date.now();
    setToasts(ts => [...ts, { id, msg, type }]);
    setTimeout(() => setToasts(ts => ts.filter(t => t.id !== id)), 3500);
  };

  if (!user) return (
    <>
      <AuthPage onToast={showToast} />
      <Toast toasts={toasts} />
    </>
  );

  const renderPage = () => {
    switch (page) {
      case 'home': return <HomePage setPage={setPage} onToast={showToast} />;
      case 'diagnose': return <DiagnosePage onToast={showToast} />;
      case 'myplants': return <MyPlantsPage onToast={showToast} />;
      case 'history': return <HistoryPage onToast={showToast} />;
      case 'profile': return <ProfilePage onToast={showToast} />;
      default: return <HomePage setPage={setPage} onToast={showToast} />;
    }
  };

  return (
    <>
      <div className="app-layout">
        {/* Sidebar */}
        <nav className="sidebar">
          <div className="sidebar-logo">
            <img src="/logo.svg" alt="GreenLeaf AI Logo" className="sidebar-logo-img" />
            <div className="sidebar-logo-text">
              GreenLeaf AI
              <span>Plant Health Assistant</span>
            </div>
          </div>

          {NAV_ITEMS.map(item => (
            <button
              key={item.id}
              className={`nav-item ${page === item.id ? 'active' : ''}`}
              onClick={() => setPage(item.id)}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </button>
          ))}

          <div className="sidebar-footer">
            <button className="theme-toggle-btn" onClick={toggleTheme}>
              <span>{theme === 'light' ? '🌙' : '☀️'}</span>
              <span>{theme === 'light' ? 'Dark Mode' : 'Light Mode'}</span>
              <span className={`toggle-pill ${theme === 'dark' ? 'on' : ''}`} />
            </button>
          </div>
        </nav>

        {/* Main content */}
        <main className="main-content">
          {renderPage()}
        </main>
      </div>

      {/* Bottom Nav (mobile) */}
      <div className="bottom-nav">
        <div className="bottom-nav-items">
          {NAV_ITEMS.map(item => (
            <button
              key={item.id}
              className={`bottom-nav-item ${page === item.id ? 'active' : ''}`}
              onClick={() => setPage(item.id)}
            >
              <span className="bottom-nav-icon">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <Toast toasts={toasts} />
    </>
  );
}
