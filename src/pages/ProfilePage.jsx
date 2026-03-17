import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { getProfile, updateProfile, changePassword, getImageUrl } from '../api/api';

export default function ProfilePage({ onToast }) {
  const { user, logout, updateUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // null|'edit'|'password'|'logout'

  const load = async () => {
    if (!user?.id) return;
    const d = await getProfile(user.id).catch(() => null);
    if (d?.status === 'success') setProfile(d.data);
    setLoading(false);
  };
  useEffect(() => { load(); }, [user]);

  const avatarUrl = profile?.profile_image_path ? getImageUrl(profile.profile_image_path) : null;

  return (
    <div>
      <div className="page-header" style={{ paddingBottom: 90 }}>
        <div className="profile-hero">
          <div className="profile-avatar-wrap">
            <div className="profile-avatar">
              {avatarUrl ? <img src={avatarUrl} alt="Avatar" /> : '👤'}
            </div>
            <div className="profile-avatar-edit" onClick={() => setModal('edit')}>✏️</div>
          </div>
          <div className="profile-name">{profile?.username || user?.username || 'User'}</div>
          <div className="profile-email">{profile?.email || user?.email}</div>
        </div>
      </div>
      <div className="page-body">
        {loading ? (
          <div className="skeleton" style={{ height: 80, borderRadius: 16, marginBottom: 24 }} />
        ) : (
          <div className="stats-row">
            <div className="stat-item">
              <span className="stat-value">{profile?.plants_count ?? 0}</span>
              <span className="stat-label">My Plants</span>
            </div>
            <div className="stat-divider-v" />
            <div className="stat-item">
              <span className="stat-value">{profile?.scans_count ?? 0}</span>
              <span className="stat-label">Scans Done</span>
            </div>
          </div>
        )}

        {/* Profile info */}
        <div className="menu-section">
          <div className="menu-section-title">Account Info</div>
          {[
            { icon: '👤', label: 'Username', value: profile?.username || '—' },
            { icon: '✉️', label: 'Email', value: profile?.email || '—' },
            { icon: '📞', label: 'Phone', value: profile?.phone_number || '—' },
            { icon: '📍', label: 'Location', value: profile?.location || '—' },
          ].map((item, i) => (
            <div key={i} className="menu-item" style={{ cursor: 'default', flexWrap: 'wrap' }}>
              <span className="menu-item-icon">{item.icon}</span>
              <span style={{ color: 'var(--text-sub)', fontSize: '0.82rem', flex: '0 0 80px' }}>{item.label}</span>
              <span style={{ marginLeft: 'auto', color: 'var(--text-body)', fontWeight: 500, fontSize: '0.9rem' }}>{item.value}</span>
            </div>
          ))}
        </div>

        <div className="menu-section">
          <div className="menu-section-title">Settings</div>
          <button className="menu-item" onClick={() => setModal('edit')}>
            <span className="menu-item-icon">✏️</span>
            Edit Profile
            <span className="menu-item-chevron">›</span>
          </button>
          <button className="menu-item" onClick={() => setModal('password')}>
            <span className="menu-item-icon">🔒</span>
            Change Password
            <span className="menu-item-chevron">›</span>
          </button>
        </div>

        <div className="menu-section">
          <div className="menu-section-title">About</div>
          <div className="menu-item" style={{ cursor: 'default' }}>
            <span className="menu-item-icon">📱</span>
            App Version
            <span style={{ marginLeft: 'auto', color: 'var(--text-sub)', fontSize: '0.85rem' }}>1.0.0</span>
          </div>
          <div className="menu-item" style={{ cursor: 'default' }}>
            <span className="menu-item-icon">🧬</span>
            AI Model
            <span style={{ marginLeft: 'auto', color: 'var(--text-sub)', fontSize: '0.85rem' }}>MobileNet v2</span>
          </div>
          <div className="menu-item" style={{ cursor: 'default' }}>
            <span className="menu-item-icon">🎓</span>
            Made for
            <span style={{ marginLeft: 'auto', color: 'var(--text-sub)', fontSize: '0.85rem' }}>SIMATS Engineering</span>
          </div>
        </div>

        <div className="menu-section">
          <button className="menu-item danger" onClick={() => setModal('logout')}>
            <span className="menu-item-icon">🚪</span>
            Logout
          </button>
        </div>
      </div>

      {modal === 'edit' && (
        <EditProfileModal
          profile={profile}
          userId={user?.id}
          onClose={() => setModal(null)}
          onSaved={(updated) => { updateUser(updated); setModal(null); load(); onToast('Profile updated! ✅', 'success'); }}
          onToast={onToast}
        />
      )}
      {modal === 'password' && (
        <ChangePasswordModal
          userId={user?.id}
          onClose={() => setModal(null)}
          onSaved={() => { setModal(null); onToast('Password changed! 🔒', 'success'); }}
          onToast={onToast}
        />
      )}
      {modal === 'logout' && (
        <div className="modal-overlay" onClick={() => setModal(null)}>
          <div className="modal-sheet modal-center" onClick={e => e.stopPropagation()}>
            <div style={{ textAlign: 'center', padding: '8px 0 16px' }}>
              <div style={{ fontSize: '3rem', marginBottom: 12 }}>🚪</div>
              <div className="modal-title" style={{ justifyContent: 'center', display: 'flex' }}>Logout?</div>
              <div style={{ fontSize: '0.9rem', color: 'var(--text-sub)' }}>Are you sure you want to sign out?</div>
            </div>
            <div className="modal-actions">
              <button className="btn-secondary" onClick={() => setModal(null)}>Cancel</button>
              <button className="btn-danger" onClick={logout}>Logout</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function EditProfileModal({ profile, userId, onClose, onSaved, onToast }) {
  const [username, setUsername] = useState(profile?.username || '');
  const [email, setEmail] = useState(profile?.email || '');
  const [phone, setPhone] = useState(profile?.phone_number || '');
  const [location, setLocation] = useState(profile?.location || '');
  const [imgFile, setImgFile] = useState(null);
  const [imgPreview, setImgPreview] = useState(profile?.profile_image_path ? getImageUrl(profile.profile_image_path) : null);
  const [saving, setSaving] = useState(false);
  const imgRef = useRef();

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      if (username) fd.append('username', username);
      if (email) fd.append('email', email);
      if (phone) fd.append('phone_number', phone);
      if (location) fd.append('location', location);
      if (imgFile) fd.append('profile_image', imgFile);
      const d = await updateProfile(userId, fd);
      if (d.status === 'success') {
        onSaved(d.data);
      } else {
        onToast(d.message || 'Update failed', 'error');
      }
    } catch { onToast('Update failed', 'error'); }
    setSaving(false);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-sheet" onClick={e => e.stopPropagation()}>
        <div className="modal-handle" />
        <div className="modal-title">✏️ Edit Profile</div>
        <form onSubmit={submit}>
          <div className="form-group">
            <label className="form-label">Profile Photo</label>
            <div className="img-preview-wrap" style={{ height: 110 }} onClick={() => imgRef.current.click()}>
              {imgPreview ? (
                <>
                  <img src={imgPreview} alt="Profile" />
                  <div className="img-preview-overlay">📷</div>
                </>
              ) : (
                <><span style={{ fontSize: '2rem' }}>👤</span><span>Change photo</span></>
              )}
            </div>
            <input ref={imgRef} type="file" accept="image/*" hidden onChange={e => { const f = e.target.files[0]; if (f) { setImgFile(f); setImgPreview(URL.createObjectURL(f)); }}} />
          </div>
          <div className="form-group"><label className="form-label">Username</label><input className="form-input" value={username} onChange={e => setUsername(e.target.value)} placeholder="Username" /></div>
          <div className="form-group"><label className="form-label">Email</label><input className="form-input" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" /></div>
          <div className="form-group"><label className="form-label">Phone Number</label><input className="form-input" type="tel" value={phone} onChange={e => setPhone(e.target.value)} placeholder="+91 XXXXX XXXXX" /></div>
          <div className="form-group"><label className="form-label">Location</label><input className="form-input" value={location} onChange={e => setLocation(e.target.value)} placeholder="City, Country" /></div>
          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-primary" style={{ flex: 1, height: 48, marginTop: 0, fontSize: '0.95rem' }} disabled={saving}>
              {saving ? '⏳' : '✅ Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function ChangePasswordModal({ userId, onClose, onSaved, onToast }) {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!current || !next) return onToast('Fill all fields', 'error');
    if (next.length < 6) return onToast('New password too short (min 6)', 'error');
    setLoading(true);
    try {
      const d = await changePassword(userId, current, next);
      if (d.status === 'success') onSaved();
      else onToast(d.message || 'Failed', 'error');
    } catch { onToast('Error', 'error'); }
    setLoading(false);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-sheet modal-center" onClick={e => e.stopPropagation()}>
        <div className="modal-handle" />
        <div className="modal-title">🔒 Change Password</div>
        <form onSubmit={submit}>
          <div className="form-group"><label className="form-label">Current Password</label><input className="form-input" type="password" value={current} onChange={e => setCurrent(e.target.value)} placeholder="Enter current password" /></div>
          <div className="form-group"><label className="form-label">New Password</label><input className="form-input" type="password" value={next} onChange={e => setNext(e.target.value)} placeholder="Minimum 6 characters" /></div>
          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-primary" style={{ flex: 1, height: 48, marginTop: 0, fontSize: '0.95rem' }} disabled={loading}>
              {loading ? '⏳' : '🔑 Update'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
