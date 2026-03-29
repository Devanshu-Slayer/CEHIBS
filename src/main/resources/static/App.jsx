import React, { Suspense, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './hooks/useAuth';
import { PageLoader } from './components/Loader';
import { connectWebSocket, disconnectWebSocket } from './services/websocket';

/* Lazy pages */
const LandingPage       = React.lazy(() => import('./pages/LandingPage'));
const Login             = React.lazy(() => import('./pages/Login'));
const Register          = React.lazy(() => import('./pages/Register'));
const UserDashboard     = React.lazy(() => import('./pages/UserDashboard'));
const DriverDashboard   = React.lazy(() => import('./pages/DriverDashboard'));
const HospitalDashboard = React.lazy(() => import('./pages/HospitalDashboard'));
const AdminDashboard    = React.lazy(() => import('./pages/AdminDashboard'));
const ReceiptPage       = React.lazy(() => import('./pages/ReceiptPage'));

/* ── Protected Route ───────────────── */
const ProtectedRoute = ({ element, allowedRoles }) => {
    const { user, loading } = useAuth();

    if (loading) return <PageLoader />;

    if (!user) return <Navigate to="/login" replace />;

    if (allowedRoles && !allowedRoles.includes(user.role)) {
        const routes = {
            USER: '/dashboard',
            DRIVER: '/driver',
            HOSPITAL: '/hospital',
            ADMIN: '/admin',
        };
        return <Navigate to={routes[user.role] || '/dashboard'} replace />;
    }

    return element;
};

/* ── Public Route ───────────────── */
const PublicRoute = ({ element }) => {
    const { user, loading } = useAuth();

    if (loading) return <PageLoader />;

    if (user) {
        const routes = {
            USER: '/dashboard',
            DRIVER: '/driver',
            HOSPITAL: '/hospital',
            ADMIN: '/admin',
        };
        return <Navigate to={routes[user.role] || '/dashboard'} replace />;
    }

    return element;
};

/* ── App Routes + WebSocket Manager ───────────────── */
const AppRoutes = () => {
    const { user } = useAuth();

    // 🔥 GLOBAL WebSocket connection (only once)
    useEffect(() => {
        if (user) {
            connectWebSocket(
                () => console.log('✅ WebSocket Connected'),
                (err) => console.error('❌ WS Error', err)
            );
        }

        return () => {
            disconnectWebSocket();
        };
    }, [user]);

    return (
        <Suspense fallback={<PageLoader />}>
            <Routes>
                {/* Public */}
                <Route path="/"         element={<LandingPage />} />
                <Route path="/login"    element={<PublicRoute element={<Login />} />} />
                <Route path="/register" element={<PublicRoute element={<Register />} />} />

                {/* Protected */}
                <Route path="/dashboard" element={<ProtectedRoute element={<UserDashboard />} allowedRoles={['USER']} />} />
                <Route path="/driver"    element={<ProtectedRoute element={<DriverDashboard />} allowedRoles={['DRIVER']} />} />
                <Route path="/hospital"  element={<ProtectedRoute element={<HospitalDashboard />} allowedRoles={['HOSPITAL']} />} />
                <Route path="/admin"     element={<ProtectedRoute element={<AdminDashboard />} allowedRoles={['ADMIN']} />} />

                <Route path="/receipt/:sosId" element={<ProtectedRoute element={<ReceiptPage />} allowedRoles={['USER','ADMIN']} />} />
                <Route path="/receipt"        element={<ProtectedRoute element={<ReceiptPage />} allowedRoles={['USER','ADMIN']} />} />

                {/* Fallback */}
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </Suspense>
    );
};

/* ── Root App ───────────────── */
const App = () => (
    <BrowserRouter>
        <AuthProvider>
            <AppRoutes />

            <Toaster
                position="top-right"
                gutter={12}
                toastOptions={{
                    duration: 4000,
                    style: {
                        background: '#0d1220',
                        color: '#f0f4f8',
                        border: '1px solid rgba(255,255,255,0.1)',
                        borderRadius: '12px',
                        fontSize: '13px',
                        boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
                    },
                }}
            />
        </AuthProvider>
    </BrowserRouter>
);

export default App;