import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { checkAuth } from './redux/slices/authSlice';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Layouts
import DashboardLayout from './layouts/DashboardLayout';

// Pages
import Login from './pages/Login';
import EmployeeDashboard from './pages/EmployeeDashboard';
import ManagerDashboard from './pages/ManagerDashboard';
import ApplyLeave from './pages/ApplyLeave';
import MyLeaves from './pages/MyLeaves';
import Profile from './pages/Profile';
import EmployeeManagement from './pages/EmployeeManagement';
import LeaveRequests from './pages/LeaveRequests';
import EmployeeHistory from './pages/EmployeeHistory';
import Analytics from './pages/Analytics';

// Protection Wrapper
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { authenticated, loading, user } = useSelector((state) => state.auth);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F9FAFB]">
        <div className="h-10 w-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!authenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.type)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

// Dispatcher to show the correct dashboard at '/'
const DashboardDispatcher = () => {
  const { user } = useSelector((state) => state.auth);
  if (user?.type === 'manager') {
    return <ManagerDashboard />;
  }
  return <EmployeeDashboard />;
};

function App() {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(checkAuth());
  }, [dispatch]);

  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<Login />} />

        {/* Private Routes with Layout */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          {/* Dispatcher at root */}
          <Route index element={<DashboardDispatcher />} />

          {/* Shared Private Routes */}
          <Route path="profile" element={<Profile />} />

          {/* Employee Only Routes */}
          <Route
            path="apply-leave"
            element={
              <ProtectedRoute allowedRoles={['employee']}>
                <ApplyLeave />
              </ProtectedRoute>
            }
          />
          <Route
            path="my-leaves"
            element={
              <ProtectedRoute allowedRoles={['employee']}>
                <MyLeaves />
              </ProtectedRoute>
            }
          />
          <Route
            path="analytics"
            element={
              <ProtectedRoute allowedRoles={['employee']}>
                <Analytics />
              </ProtectedRoute>
            }
          />

          {/* Manager Only Routes */}
          <Route
            path="employees"
            element={
              <ProtectedRoute allowedRoles={['manager']}>
                <EmployeeManagement />
              </ProtectedRoute>
            }
          />
          <Route
            path="leave-requests"
            element={
              <ProtectedRoute allowedRoles={['manager']}>
                <LeaveRequests />
              </ProtectedRoute>
            }
          />
          <Route
            path="employee/history/:id"
            element={
              <ProtectedRoute allowedRoles={['manager']}>
                <EmployeeHistory />
              </ProtectedRoute>
            }
          />
        </Route>

        {/* Fallback redirect */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      />
    </Router>
  );
}

export default App;
