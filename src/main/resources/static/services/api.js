import axios from 'axios';

const api = axios.create({
  baseURL: "http://localhost:8080/api",
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

/* ── Attach JWT ───────────────── */
api.interceptors.request.use(
    (config) => {
      const token = localStorage.getItem('cehibs_token');
      if (token) config.headers.Authorization = `Bearer ${token}`;
      return config;
    },
    (error) => Promise.reject(error)
);

/* ── Handle 401 ───────────────── */
api.interceptors.response.use(
    (res) => res,
    (err) => {
      if (err.response?.status === 401) {
        localStorage.removeItem('cehibs_token');
        localStorage.removeItem('cehibs_user');
        window.location.href = '/login';
      }
      return Promise.reject(err);
    }
);

/* ── Auth ───────────────── */
export const authAPI = {
  login:    (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
};

/* ── SOS ───────────────── */
export const sosAPI = {
  // 🔥 FIXED (your backend uses /sos/request)
  trigger:   (data) => api.post('/sos/request', data),

  getById:   (id)   => api.get(`/sos/${id}`),

  // TEMP (backend doesn’t have these yet)
  cancel:    (id)   => Promise.resolve({}),
  complete:  (id)   => Promise.resolve({}),
  history:   ()     => Promise.resolve([]),
};

/* ── Driver ───────────────── */
export const driverAPI = {
  // 🔥 FIXED (backend expects PUT /driver/location/{id})
  updateLocation: (id, data) => api.put(`/driver/location/${id}`, data),

  acceptSOS: (sosId) => api.post(`/driver/accept/${sosId}`),
  rejectSOS: (sosId) => api.post(`/driver/reject/${sosId}`),

  // TEMP (not implemented in backend)
  updateStatus:   () => Promise.resolve({}),
  getAssigned:    () => Promise.resolve([]),
  arrivedPatient: () => Promise.resolve({}),
  arrivedHospital:() => Promise.resolve({}),
};

/* ── Hospital ───────────────── */
export const hospitalAPI = {
  getAll: () => api.get('/hospitals'),

  // 🔥 FIXED (backend uses POST not GET)
  getNearest: (data) => api.post('/hospitals/nearest', data),

  updateResources: (data) => api.post('/hospitals/resources', data),
};

/* ── Receipt ───────────────── */
export const receiptAPI = {
  // 🔥 FIXED path
  getBySOSId: (sosId) => api.get(`/receipts/sos/${sosId}`),
};

/* ── Admin (TEMP) ───────────────── */
export const adminAPI = {
  getStats: () => Promise.resolve({}),
};

export default api;