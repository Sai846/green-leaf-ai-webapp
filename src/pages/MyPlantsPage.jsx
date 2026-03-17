import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { getPlants, addPlant, updatePlant, deletePlant, getImageUrl } from '../api/api';

export default function MyPlantsPage({ onToast }) {
  const { user } = useAuth();
  const [plants, setPlants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // null | 'add' | 'edit' | 'delete'
  const [selected, setSelected] = useState(null);

  const load = async () => {
    if (!user?.id) return;
    const d = await getPlants(user.id).catch(() => null);
    if (d?.status === 'success') setPlants(d.data);
    setLoading(false);
  };

  useEffect(() => { load(); }, [user]);

  const openEdit = (plant) => { setSelected(plant); setModal('edit'); };
  const openDelete = (plant) => { setSelected(plant); setModal('delete'); };
  const closeModal = () => { setModal(null); setSelected(null); };

  const handleDelete = async () => {
    try {
      await deletePlant(selected.id);
      onToast('Plant deleted', 'success');
      closeModal();
      load();
    } catch { onToast('Delete failed', 'error'); }
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-header-title">🌱 My Plants</div>
        <div className="page-header-sub">{plants.length} plants in your collection</div>
      </div>
      <div className="page-body">
        {loading ? (
          <div className="plants-grid">
            {[1,2,3].map(i => <div key={i} className="skeleton" style={{ height: 220, borderRadius: 18 }} />)}
          </div>
        ) : (
          <div className="plants-grid">
            <button className="add-plant-btn" onClick={() => setModal('add')}>
              <span>➕</span>
              <span>Add Plant</span>
            </button>
            {plants.map(plant => {
              const imgUrl = getImageUrl(plant.image_path);
              const date = plant.created_at ? plant.created_at.substring(0, 10) : 'Unknown';
              return (
                <div key={plant.id} className="plant-grid-card">
                  <div className="plant-grid-img">
                    {imgUrl ? <img src={imgUrl} alt={plant.name} /> : '🌿'}
                  </div>
                  <div className="plant-grid-info">
                    <div className="plant-grid-name">{plant.name}</div>
                    <div className="plant-grid-meta">
                      {plant.location && <span>📍 {plant.location}</span>}
                      {plant.water_frequency_days && <span style={{ marginLeft: 6 }}>💧 Every {plant.water_frequency_days}d</span>}
                      {!plant.location && !plant.water_frequency_days && <span>Added {date}</span>}
                    </div>
                    <div className="plant-grid-actions">
                      <button className="icon-btn" title="Edit" onClick={() => openEdit(plant)}>✏️</button>
                      <button className="icon-btn danger" title="Delete" onClick={() => openDelete(plant)}>🗑️</button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {plants.length === 0 && !loading && (
          <div className="empty-state" style={{ marginTop: 0 }}>
            <div className="empty-icon">🌱</div>
            <div className="empty-title">No plants yet</div>
            <div className="empty-sub">Tap "Add Plant" above to start your collection</div>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {(modal === 'add' || modal === 'edit') && (
        <PlantFormModal
          plant={selected}
          userId={user?.id}
          onClose={closeModal}
          onSaved={() => { closeModal(); load(); onToast(modal === 'add' ? 'Plant added! 🌱' : 'Plant updated!', 'success'); }}
          onToast={onToast}
        />
      )}

      {/* Delete Confirm Modal */}
      {modal === 'delete' && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-sheet modal-center" onClick={e => e.stopPropagation()}>
            <div style={{ textAlign: 'center', padding: '8px 0 16px' }}>
              <div style={{ fontSize: '3rem', marginBottom: 12 }}>🗑️</div>
              <div className="modal-title" style={{ justifyContent: 'center', display: 'flex' }}>Delete Plant?</div>
              <div style={{ fontSize: '0.9rem', color: 'var(--text-sub)' }}>
                Are you sure you want to delete "{selected?.name}"? This cannot be undone.
              </div>
            </div>
            <div className="modal-actions">
              <button className="btn-secondary" onClick={closeModal}>Cancel</button>
              <button className="btn-danger" onClick={handleDelete}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function PlantFormModal({ plant, userId, onClose, onSaved, onToast }) {
  const [name, setName] = useState(plant?.name || '');
  const [location, setLocation] = useState(plant?.location || '');
  const [waterDays, setWaterDays] = useState(plant?.water_frequency_days || '');
  const [imgFile, setImgFile] = useState(null);
  const [imgPreview, setImgPreview] = useState(plant?.image_path ? getImageUrl(plant.image_path) : null);
  const [saving, setSaving] = useState(false);
  const imgRef = useRef();

  const handleImg = (f) => {
    if (!f) return;
    setImgFile(f);
    setImgPreview(URL.createObjectURL(f));
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return onToast('Plant name is required', 'error');
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('user_id', userId);
      fd.append('name', name.trim());
      if (location) fd.append('location', location);
      if (waterDays) fd.append('water_frequency_days', waterDays);
      if (imgFile) fd.append('image', imgFile);
      if (plant) {
        await updatePlant(plant.id, fd);
      } else {
        await addPlant(fd);
      }
      onSaved();
    } catch { onToast('Save failed', 'error'); }
    setSaving(false);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-sheet" onClick={e => e.stopPropagation()}>
        <div className="modal-handle" />
        <div className="modal-title">{plant ? '✏️ Edit Plant' : '🌱 Add New Plant'}</div>
        <form onSubmit={submit}>
          <div className="form-group">
            <label className="form-label">Plant Photo</label>
            <div className="img-preview-wrap" onClick={() => imgRef.current.click()}>
              {imgPreview ? (
                <>
                  <img src={imgPreview} alt="Plant" />
                  <div className="img-preview-overlay">📷</div>
                </>
              ) : (
                <>
                  <span style={{ fontSize: '2rem' }}>🌿</span>
                  <span>Tap to add photo</span>
                </>
              )}
            </div>
            <input ref={imgRef} type="file" accept="image/*" hidden onChange={e => handleImg(e.target.files[0])} />
          </div>
          <div className="form-group">
            <label className="form-label">Plant Name *</label>
            <input className="form-input" placeholder="e.g. Basil, Rose, Tomato" value={name} onChange={e => setName(e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Location</label>
            <input className="form-input" placeholder="e.g. Balcony, Garden, Living Room" value={location} onChange={e => setLocation(e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Water Every (days)</label>
            <input className="form-input" type="number" min="1" placeholder="e.g. 3" value={waterDays} onChange={e => setWaterDays(e.target.value)} />
          </div>
          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-primary" style={{ flex: 1, height: 48, marginTop: 0, fontSize: '0.95rem' }} disabled={saving}>
              {saving ? '⏳ Saving...' : plant ? '✅ Update' : '🌱 Add Plant'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
