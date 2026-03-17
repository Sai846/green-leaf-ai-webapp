import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getPlants, getImageUrl } from '../api/api';

export default function HomePage({ setPage, onToast }) {
  const { user } = useAuth();
  const [plants, setPlants] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.id) {
      getPlants(user.id).then(d => {
        if (d.status === 'success') setPlants(d.data.slice(0, 5));
      }).catch(() => {}).finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [user]);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div>
      <div className="page-header">
        <div className="home-greeting">
          {greeting}, {user?.username || 'Gardener'} <span className="home-greeting-leaf">🌿</span>
        </div>
        <div className="home-subtitle">Let's check your plants today</div>
      </div>
      <div className="page-body">
        <div className="actions-row" style={{ marginBottom: 32 }}>
          <button className="action-card" onClick={() => setPage('diagnose')}>
            <div className="action-icon-circle">📤</div>
            <span className="action-label">Upload Image</span>
          </button>
          <button className="action-card" onClick={() => setPage('diagnose')}>
            <div className="action-icon-circle">📷</div>
            <span className="action-label">Scan Plant</span>
          </button>
        </div>

        {/* Quick stats */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: 28 }}>
          <div className="card" style={{ textAlign: 'center', padding: '16px 8px' }}>
            <div style={{ fontSize: '1.6rem', fontWeight: 900, color: 'var(--primary)' }}>{plants.length}</div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-sub)', fontWeight: 600 }}>Plants</div>
          </div>
          <div className="card" style={{ textAlign: 'center', padding: '16px 8px' }}>
            <div style={{ fontSize: '1.6rem', fontWeight: 900, color: 'var(--primary)' }}>38+</div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-sub)', fontWeight: 600 }}>Diseases</div>
          </div>
          <div className="card" style={{ textAlign: 'center', padding: '16px 8px' }}>
            <div style={{ fontSize: '1.6rem', fontWeight: 900, color: 'var(--primary)' }}>95%</div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-sub)', fontWeight: 600 }}>Accuracy</div>
          </div>
        </div>

        <div className="section-title-row">
          <span className="section-title">My Plants</span>
          <button className="view-all-btn" onClick={() => setPage('myplants')}>View All</button>
        </div>

        {loading ? (
          <div className="plant-list">
            {[1,2,3].map(i => (
              <div key={i} className="plant-card">
                <div className="skeleton plant-img" style={{ width: 52, height: 52 }} />
                <div style={{ flex: 1 }}>
                  <div className="skeleton" style={{ height: 14, width: '60%', marginBottom: 6 }} />
                  <div className="skeleton" style={{ height: 12, width: '40%' }} />
                </div>
              </div>
            ))}
          </div>
        ) : plants.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🌱</div>
            <div className="empty-title">No plants yet</div>
            <div className="empty-sub">Add your first plant to start tracking its health</div>
            <button className="btn-primary" style={{ width: 'auto', padding: '12px 24px', marginTop: 12 }} onClick={() => setPage('myplants')}>
              + Add Plant
            </button>
          </div>
        ) : (
          <div className="plant-list">
            {plants.map(plant => {
              const imgUrl = getImageUrl(plant.image_path);
              const date = plant.created_at ? plant.created_at.substring(0, 10) : 'Unknown';
              return (
                <div key={plant.id} className="plant-card" onClick={() => setPage('myplants')}>
                  <div className="plant-img">
                    {imgUrl ? <img src={imgUrl} alt={plant.name} /> : '🌿'}
                  </div>
                  <div className="plant-info">
                    <div className="plant-name">{plant.name}</div>
                    <div className="plant-meta">{plant.location || 'No location'} • Added {date}</div>
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--primary)', fontWeight: 600 }}>›</div>
                </div>
              );
            })}
          </div>
        )}

        {/* Tips card */}
        <div className="card" style={{ marginTop: 24, background: 'var(--surface2)', border: '1px solid var(--border)' }}>
          <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-title)', marginBottom: 8 }}>💡 Plant Care Tips</div>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 8 }}>
            {['Water plants in the morning to reduce evaporation', 'Check leaves weekly for early signs of disease', 'Good drainage prevents root rot'].map((tip, i) => (
              <li key={i} style={{ fontSize: '0.85rem', color: 'var(--text-sub)', display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                <span style={{ color: 'var(--primary)', fontWeight: 700, flexShrink: 0 }}>✓</span>
                {tip}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
