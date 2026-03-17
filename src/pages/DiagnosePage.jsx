import { useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { diagnosePlant, getImageUrl } from '../api/api';

const TREAT_ICONS = { leaf: '🌿', sprout: '🌱', water: '💧', sun: '☀️', default: '💊' };

export default function DiagnosePage({ onToast }) {
  const { user } = useAuth();
  const [preview, setPreview] = useState(null);
  const [file, setFile] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef();

  const handleFile = (f) => {
    if (!f) return;
    if (!['image/jpeg', 'image/jpg', 'image/png'].includes(f.type)) {
      onToast('Only JPG/PNG images accepted', 'error'); return;
    }
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setResult(null);
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    handleFile(e.dataTransfer.files[0]);
  };

  const analyze = async () => {
    if (!file) return;
    setAnalyzing(true);
    setResult(null);
    try {
      const fd = new FormData();
      fd.append('image', file);
      if (user?.id) fd.append('user_id', user.id);
      const data = await diagnosePlant(fd);
      if (data.status === 'success') {
        setResult(data.data);
        onToast('Diagnosis complete! 🔬', 'success');
      } else {
        onToast(data.message || 'Diagnosis failed', 'error');
      }
    } catch {
      onToast('Cannot connect to server', 'error');
    }
    setAnalyzing(false);
  };

  const reset = () => { setPreview(null); setFile(null); setResult(null); };

  return (
    <div>
      <div className="page-header">
        <div className="page-header-title">🔬 Diagnose Plant</div>
        <div className="page-header-sub">Upload or take a photo to detect diseases</div>
      </div>
      <div className="page-body">
        {!preview ? (
          <div
            className={`drop-zone ${dragging ? 'dragging' : ''}`}
            onClick={() => inputRef.current.click()}
            onDragOver={e => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
          >
            <div className="drop-icon">🍃</div>
            <div className="drop-title">Drop your plant image here</div>
            <div className="drop-sub">or click to browse from your device</div>
            <div style={{ display: 'flex', gap: 10, marginTop: 12 }}>
              <button className="drop-btn" type="button" onClick={(e) => { e.stopPropagation(); inputRef.current.click(); }}>
                📤 File
              </button>
              <button className="drop-btn" type="button" style={{ background: 'var(--primary)', color: 'white' }} onClick={(e) => { e.stopPropagation(); inputRef.current.setAttribute('capture', 'environment'); inputRef.current.click(); }}>
                📸 Camera
              </button>
            </div>
          </div>
        ) : (
          <div>
            <img src={preview} alt="Preview" className="preview-img" />
            <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
              <button className="btn-secondary" style={{ flex: 'none', height: 44, padding: '0 20px', borderRadius: 12 }} onClick={reset}>
                🔄 Change
              </button>
              <button className="btn-primary" style={{ flex: 1, height: 44, marginTop: 0, fontSize: '0.95rem' }} onClick={analyze} disabled={analyzing}>
                {analyzing ? '⏳ Analyzing...' : '🤖 Analyze Now'}
              </button>
            </div>
          </div>
        )}
        <input 
          ref={inputRef} 
          type="file" 
          accept="image/*" 
          hidden 
          onChange={e => {
            handleFile(e.target.files[0]);
            // Reset capture attribute so it doesn't force camera if they click "File" next time
            inputRef.current.removeAttribute('capture');
          }} 
        />

        {analyzing && (
          <div className="analyzing-overlay">
            <div className="spinner" />
            <div style={{ fontWeight: 700, color: 'var(--text-title)' }}>AI is analyzing your plant...</div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-sub)' }}>This usually takes under 2 seconds</div>
          </div>
        )}

        {result && !analyzing && <DiagnosisResult result={result} />}

        {/* Info cards */}
        {!result && !analyzing && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 8 }}>
            {[
              { icon: '🧬', title: 'AI Powered', desc: 'MobileNet deep learning model with 95%+ accuracy' },
              { icon: '⚡', title: 'Instant', desc: 'Get diagnosis results in under 2 seconds' },
              { icon: '📋', title: 'Treatment', desc: 'Receive detailed treatment plans and remedies' },
              { icon: '📊', title: '38+ Diseases', desc: 'Covers tomato, apple, grape, corn & more' },
            ].map((c, i) => (
              <div key={i} className="card" style={{ padding: '16px', background: 'var(--surface2)' }}>
                <div style={{ fontSize: '1.4rem', marginBottom: 6 }}>{c.icon}</div>
                <div style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-title)', marginBottom: 2 }}>{c.title}</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-sub)', lineHeight: 1.4 }}>{c.desc}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function DiagnosisResult({ result }) {
  const pct = Math.round((result.confidence || 0) * 10) / 10;
  const treats = result.treatments || [];
  const isHealthy = (result.disease_name || '').toLowerCase().includes('healthy');

  return (
    <div className="result-card">
      <div className="result-badge">
        <span className="result-dot" /> Diagnosis Complete
      </div>
      <div className="result-disease">{result.disease_name}</div>
      <div className="confidence-row">
        <span className="confidence-label">Confidence</span>
        <div className="confidence-bar">
          <div className="confidence-fill" style={{ width: `${pct}%` }} />
        </div>
        <span className="confidence-pct">{pct}%</span>
      </div>
      {result.description && (
        <div style={{ fontSize: '0.88rem', color: 'var(--text-sub)', marginBottom: 16, lineHeight: 1.6, background: 'var(--surface2)', borderRadius: 12, padding: '12px 14px', border: '1px solid var(--border)' }}>
          {result.description}
        </div>
      )}
      {treats.length > 0 && (
        <>
          <div className="treatments-title">💊 Treatment Plan</div>
          <div className="treatment-list">
            {treats.map((t, i) => (
              <div key={i} className="treatment-item">
                <div className="treatment-icon">{TREAT_ICONS[t.icon_type] || TREAT_ICONS.default}</div>
                <div className="treatment-info">
                  <div className="treatment-title">{t.title}</div>
                  <div className="treatment-desc">{t.description}</div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
      {isHealthy && (
        <div style={{ marginTop: 16, background: 'var(--success-bg)', border: '1px solid var(--primary)', borderRadius: 12, padding: '14px', display: 'flex', gap: 10, alignItems: 'center' }}>
          <span style={{ fontSize: '1.4rem' }}>🌟</span>
          <span style={{ fontSize: '0.88rem', color: 'var(--success)', fontWeight: 600 }}>Your plant looks healthy! Keep up the great care.</span>
        </div>
      )}
    </div>
  );
}
