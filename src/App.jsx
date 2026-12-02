import { useEffect, useState } from 'react';
import { Navigate, Outlet, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import ProtectedRoute, { AuthProvider, useAuth } from './components/ProtectedRoute';

import Home from './pages/candidate/Home';
import SubmitRequest from './pages/candidate/SubmitRequest';
import TrackRequest from './pages/candidate/TrackRequest';

import AdminLogin from './pages/admin/AdminLogin';
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageTickets from './pages/admin/ManageTickets';
import ManageStaff from './pages/admin/ManageStaff';
import Reports from './pages/admin/Reports';

import SupportLogin from './pages/support/SupportLogin';
import SupportDashboard from './pages/support/SupportDashboard';
import AssignedTickets from './pages/support/AssignedTickets';
import SupportReports from './pages/support/SupportReports';
import AccountProfile from './pages/account/AccountProfile';

function CandidateLayout() {
  return (
    <div id="candidate-site">
      <Navbar variant="candidate" />
      <main className="container py-4 py-md-5">
        <Outlet />
      </main>
      <footer className="text-center text-secondary small pb-4">
        &copy; 2026 HelpPoint. All rights reserved.
      </footer>
    </div>
  );
}

function StaffLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="staff-shell">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="staff-main">
        <Navbar variant="staff" onToggleSidebar={() => setSidebarOpen((prev) => !prev)} />
        <div className="page">
          <Outlet />
        </div>
      </div>
    </div>
  );
}

function AppOverlays() {
  const { toastMsg, clearToast, confirmModal, closeConfirm } = useAuth();

  useEffect(() => {
    if (!toastMsg) return undefined;
    const timer = setTimeout(clearToast, 3500);
    return () => clearTimeout(timer);
  }, [toastMsg, clearToast]);

  return (
    <>
      {confirmModal && (
        <div
          className="modal fade show d-block"
          style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content" style={{ borderRadius: 14 }}>
              <div className="modal-header border-0 pb-0">
                <h2 className="modal-title h5 fw-bold">{confirmModal.title}</h2>
                <button
                  type="button"
                  className="btn-close"
                  aria-label="Close"
                  onClick={closeConfirm}
                />
              </div>
              <div className="modal-body">{confirmModal.body}</div>
              <div className="modal-footer border-0">
                <button type="button" className="btn btn-light" onClick={closeConfirm}>
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    const cb = confirmModal.onConfirm;
                    closeConfirm();
                    cb?.();
                  }}
                >
                  {confirmModal.okLabel}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {toastMsg && (
        <div className="toast-container position-fixed bottom-0 end-0 p-3" aria-live="polite">
          <div
            className="toast show align-items-center text-white border-0"
            style={{ background: 'var(--hp-primary)' }}
            role="status"
          >
            <div className="d-flex">
              <div className="toast-body">{toastMsg}</div>
              <button
                type="button"
                className="btn-close btn-close-white me-2 m-auto"
                aria-label="Close"
                onClick={clearToast}
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route element={<CandidateLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/submit" element={<SubmitRequest />} />
          <Route path="/track" element={<TrackRequest />} />
        </Route>

        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/support/login" element={<SupportLogin />} />

        <Route
          path="/admin"
          element={<ProtectedRoute allowedRoles={['admin']} redirectTo="/admin/login" />}
        >
          <Route element={<StaffLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="tickets" element={<ManageTickets />} />
            <Route path="staff" element={<ManageStaff />} />
            <Route path="reports" element={<Reports />} />
            <Route path="profile" element={<AccountProfile />} />
          </Route>
        </Route>

        <Route
          path="/support"
          element={<ProtectedRoute allowedRoles={['support']} redirectTo="/support/login" />}
        >
          <Route element={<StaffLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<SupportDashboard />} />
            <Route path="tickets" element={<AssignedTickets />} />
            <Route path="reports" element={<SupportReports />} />
            <Route path="profile" element={<AccountProfile />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <AppOverlays />
    </AuthProvider>
  );
}
