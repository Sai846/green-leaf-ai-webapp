const API_BASE = 'http://localhost:5000';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, options);
  const data = await res.json();
  return data;
}

// Auth
export const loginUser = (email, password) =>
  request('/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

export const registerUser = (username, email, password) =>
  request('/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, email, password }),
  });

// Plants
export const getPlants = (userId) =>
  request(`/plants?user_id=${userId}`);

export const addPlant = (formData) =>
  request('/plants', { method: 'POST', body: formData });

export const updatePlant = (plantId, formData) =>
  request(`/plants/${plantId}`, { method: 'PUT', body: formData });

export const deletePlant = (plantId) =>
  request(`/plants/${plantId}`, { method: 'DELETE' });

// Diagnose
export const diagnosePlant = (formData) =>
  request('/diagnose', { method: 'POST', body: formData });

// History
export const getHistory = (userId) =>
  request(`/history?user_id=${userId}`);

export const deleteHistory = (historyId) =>
  request(`/history/${historyId}`, { method: 'DELETE' });

// Profile
export const getProfile = (userId) =>
  request(`/user/${userId}`);

export const updateProfile = (userId, formData) =>
  request(`/user/${userId}`, { method: 'PUT', body: formData });

export const changePassword = (userId, currentPassword, newPassword) =>
  request(`/user/${userId}/change-password`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ current_password: currentPassword, new_password: newPassword }),
  });

export const getImageUrl = (imagePath) =>
  imagePath ? `${API_BASE}/${imagePath}` : null;
