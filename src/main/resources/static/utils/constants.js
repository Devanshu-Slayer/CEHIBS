// 🔗 Backend URLs (FIXED for local development)
export const API_BASE_URL = 'http://localhost:8080/api';
export const WS_URL       = 'http://localhost:8080/ws';

/* ── Roles ───────────────────────────────────────── */
export const ROLES = {
  USER:     'USER',
  DRIVER:   'DRIVER',
  HOSPITAL: 'HOSPITAL',
  ADMIN:    'ADMIN',
};

/* ── SOS Status ─────────────────────────────────── */
export const SOS_STATUS = {
  IDLE:       'IDLE',
  SEARCHING:  'SEARCHING',
  ASSIGNED:   'ASSIGNED',
  ENROUTE:    'ENROUTE',
  ARRIVED:    'ARRIVED',
  HOSPITAL:   'TO_HOSPITAL',
  COMPLETED:  'COMPLETED',
};

/* ── Status Labels ──────────────────────────────── */
export const SOS_STATUS_LABELS = {
  [SOS_STATUS.IDLE]:      'Standby',
  [SOS_STATUS.SEARCHING]: 'Finding Ambulance…',
  [SOS_STATUS.ASSIGNED]:  'Ambulance Assigned',
  [SOS_STATUS.ENROUTE]:   'En Route to You',
  [SOS_STATUS.ARRIVED]:   'Ambulance Arrived',
  [SOS_STATUS.HOSPITAL]:  'Going to Hospital',
  [SOS_STATUS.COMPLETED]: 'Completed',
};

/* ── UI Colors ─────────────────────────────────── */
export const STATUS_COLORS = {
  [SOS_STATUS.SEARCHING]: '#ffab40',
  [SOS_STATUS.ASSIGNED]:  '#42a5f5',
  [SOS_STATUS.ENROUTE]:   '#00e676',
  [SOS_STATUS.ARRIVED]:   '#e53935',
  [SOS_STATUS.HOSPITAL]:  '#ab47bc',
  [SOS_STATUS.COMPLETED]: '#66bb6a',
};

/* ── Driver Status ─────────────────────────────── */
export const DRIVER_STATUS = {
  AVAILABLE: 'AVAILABLE',
  BUSY:      'BUSY',
  OFFLINE:   'OFFLINE',
};

/* ── Resource Colors ───────────────────────────── */
export const RESOURCE_COLORS = {
  high:   '#00e676',
  medium: '#ffab40',
  low:    '#e53935',
};

/* ── Mock Hospitals (fallback UI) ─────────────── */
export const MOCK_HOSPITALS = [
  { id: 1, name: 'Apollo Emergency Center',   lat: 19.076, lng: 72.877, beds: 12, icu: 4, oxygen: 85, distance: 1.2 },
  { id: 2, name: 'Fortis Lifeline Hospital',  lat: 19.088, lng: 72.862, beds: 7,  icu: 2, oxygen: 70, distance: 2.1 },
  { id: 3, name: 'Kokilaben Trauma Centre',   lat: 19.063, lng: 72.889, beds: 18, icu: 6, oxygen: 92, distance: 3.4 },
  { id: 4, name: 'Hinduja Critical Care',     lat: 19.052, lng: 72.854, beds: 3,  icu: 1, oxygen: 55, distance: 4.7 },
];

/* ── Chatbot Responses ────────────────────────── */
export const CHATBOT_RESPONSES = {
  hello:    "Hello! I'm CEHIBS Assistant. How can I help you today?",
  sos:      "To trigger an SOS, press the SOS button. Ambulance will be dispatched instantly.",
  ambulance:"We find the nearest ambulance using GPS. Avg response time: 5–8 mins.",
  hospital: "Hospitals are selected based on beds, ICU, oxygen, and distance.",
  cost:     "Costs depend on distance and services. Receipt is auto-generated.",
  track:    "Track your ambulance live on dashboard once assigned.",
  default:  "Ask me about SOS, ambulances, hospitals, tracking, or cost.",
};