import { Routes, Route, Navigate, Outlet } from "react-router-dom";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import { useAuth } from "./pages/AuthContext.jsx";
import { Toaster } from "sonner";
import Dashboard from "./pages/Dashboard.jsx";
import DriverDashboard from "./pages/DriverDashboard.jsx";

function ProtectedRoute({ allowedRoles }) {
    const { token, role } = useAuth();

    if (!token) {
        return <Navigate to="/login" replace />;
    }
    if (allowedRoles && !allowedRoles.includes(role)) {
        return <Navigate to="/login" replace />;
    }
    return <Outlet />;
}

function PublicRoute({ children }) {
    const { token, role } = useAuth();
    if (token) {
        const redirectMap = { admin: "/admin", driver: "/driver", passenger: "/dashboard" };
        return <Navigate to={redirectMap[role] || "/dashboard"} replace />;
    }
    return children;
}

function NotFound() {
    return (
        <div className="min-h-screen flex items-center justify-center">
            <p className="text-gray-500">Page not found.</p>
        </div>
    );
}

function App() {
    return (
        <>
            <Toaster
                position="top-right"
                closeButton
                toastOptions={{
                    classNames: {
                        toast: 'rounded-[10px] shadow-[0_4px_16px_rgba(0,0,0,0.10)] !min-w-[420px] !p-4 !text-[15px] !font-medium border',
                        success: '!bg-blue-600 !text-white !border-blue-600',
                        error: '!bg-red-50 !text-red-600 !border-red-200',
                    },
                }}
            />
            <Routes>
                <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
                <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
                <Route path="/" element={<Navigate to="/login" replace />} />

<Route element={<ProtectedRoute allowedRoles={["passenger"]} />}>
                    <Route path="/dashboard" element={<Dashboard />} />
                  
                </Route>
                  <Route element={<ProtectedRoute allowedRoles={["driver"]} />}>
                    <Route path="/driver" element={<DriverDashboard />} />
                </Route>
                {/* Uncomment as you build these pages */}
                {/* 
              
                <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
                    <Route path="/admin" element={<AdminDashboard />} />
                </Route> */}

                <Route path="*" element={<NotFound />} />
            </Routes>
        </>
    );
}

export default App;