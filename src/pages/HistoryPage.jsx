import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getHistory, deleteHistory, getImageUrl } from '../api/api';

const TREAT_ICONS = { leaf: '🌿', sprout: '🌱', water: '💧', sun: '☀️', default: '💊' };

export default function HistoryPage({ onToast }) {
  const { user } = useAuth();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState({});
  const [deleting, setDeleting] = useState(null);

  const load = async () => {
    if (!user?.id) return;
    const d = await getHistory(user.id).catch(() => null);
    if (d?.status === 'success') setHistory(d.data);
    setLoading(false);
  };

  useEffect(() => { load(); }, [user]);

  const toggleExpand = (id) => setExpanded(e => ({ ...e, [id]: !e[id] }));

  const handleDelete = async (id) => {
    setDeleting(id);
    try {
      await deleteHistory(id);
      onToast('Record deleted', 'success');
      load();
    } catch { onToast('Delete failed', 'error'); }
    setDeleting(null);
  };

  const formatDate = (dt) => {
    if (!dt) return 'Unknown';
    const d = new Date(dt);
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  const isHealthy = (name) => (name || '').toLowerCase().includes('healthy');

  return (
    <div>
      <div className="page-header">
        <div className="page-header-title">📜 Diagnosis History</div>
        <div className="page-header-sub">{history.length} past diagnoses</div>
      </div>
      <div className="page-body">
        {loading ? (
          <div className="history-list">
            {[1,2,3].map(i => <div key={i} className="skeleton" style={{ height: 100, borderRadius: 18 }} />)}
          </div>
        ) : history.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📋</div>
            <div className="empty-title">No diagnosis history</div>
            <div className="empty-sub">Your plant diagnosis records will appear here after your first scan</div>
          </div>
        ) : (
          <div className="history-list">
            {history.map(item => {
              const imgUrl = getImageUrl(item.image_path);
              const pct = Math.round((item.confidence || 0) * 10) / 10;
              const treats = item.treatments || [];
              const exp = expanded[item.id];
              const healthy = isHealthy(item.disease_name);

              return (
                <div key={item.id} className="history-card">
                  <div className="history-card-top">
                    <div className="history-img">
                      {imgUrl ? <img src={imgUrl} alt="Plant" /> : '🌿'}
                    </div>
                    <div className="history-info">
                      <div className="history-disease">{item.disease_name}</div>
                      <div className="history-meta">
                        📅 {formatDate(item.created_at)}
                        {healthy && <span style={{ marginLeft: 8, color: 'var(--primary)', fontWeight: 600 }}>✅ Healthy</span>}
                      </div>
                      <div className="history-conf-row">
                        <div className="history-conf-bar">
                          <div className="history-conf-fill" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="history-conf-pct">{pct}%</span>
                      </div>
                    </div>
                    <div className="history-card-delete">
                      <button
                        className="icon-btn danger"
                        onClick={() => handleDelete(item.id)}
                        disabled={deleting === item.id}
                        title="Delete"
                      >
                        {deleting === item.id ? '⏳' : '🗑️'}
                      </button>
                    </div>
                  </div>

                  {treats.length > 0 && (
                    <>
                      <button
                        onClick={() => toggleExpand(item.id)}
                        style={{ width: '100%', textAlign: 'left', background: 'none', border: 'none', padding: '8px 14px', fontSize: '0.82rem', fontWeight: 700, color: 'var(--primary)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, borderTop: '1px solid var(--border)', fontFamily: 'inherit' }}
                      >
                        💊 {exp ? 'Hide' : 'View'} Treatment Plan ({treats.length})
                        <span style={{ marginLeft: 'auto', transform: exp ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}>▾</span>
                      </button>
                      {exp && (
                        <div className="history-treatments">
                          {treats.map((t, i) => (
                            <div key={i} className="history-treat-mini">
                              <span className="history-treat-icon">{TREAT_ICONS[t.icon_type] || TREAT_ICONS.default}</span>
                              <span className="history-treat-text">
                                <span className="history-treat-name">{t.title}: </span>
                                {t.description}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
