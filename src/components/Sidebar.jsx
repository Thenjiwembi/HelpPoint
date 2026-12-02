import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from './ProtectedRoute';

export default function Sidebar({ isOpen, onClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const isAdmin = user?.role === 'admin';

  const handleLogout = () => {
    logout();
    onClose?.();
    navigate('/');
  };

  return (
    <>
      {isOpen && (
        <div
          className="sidebar-backdrop d-lg-none"
          onClick={onClose}
          aria-hidden="true"
        />
      )}
      <aside className={`sidebar ${isOpen ? 'open' : ''}`} id="sidebar">
        <NavLink
          to={isAdmin ? '/admin/dashboard' : '/support/dashboard'}
          className="brand"
          onClick={onClose}
        >
          <span className="brand-mark">
            <span className="material-symbols-rounded">support_agent</span>
          </span>
          HelpPoint
        </NavLink>

        <nav className="nav flex-column gap-1">
          {isAdmin ? (
            <>
              <NavLink
                to="/admin/dashboard"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                onClick={onClose}
              >
                <span className="material-symbols-rounded">dashboard</span>
                Dashboard
              </NavLink>
              <NavLink
                to="/admin/tickets"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                onClick={onClose}
              >
                <span className="material-symbols-rounded">inbox</span>
                Manage Tickets
              </NavLink>

              <div className="nav-label">Administration</div>
              <NavLink
                to="/admin/staff"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                onClick={onClose}
              >
                <span className="material-symbols-rounded">groups</span>
                Manage Staff
              </NavLink>
              <NavLink
                to="/admin/reports"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                onClick={onClose}
              >
                <span className="material-symbols-rounded">bar_chart</span>
                Reports
              </NavLink>
            </>
          ) : (
            <>
              <NavLink
                to="/support/dashboard"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                onClick={onClose}
              >
                <span className="material-symbols-rounded">dashboard</span>
                Dashboard
              </NavLink>
              <NavLink
                to="/support/tickets"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                onClick={onClose}
              >
                <span className="material-symbols-rounded">assignment_ind</span>
                Assigned Tickets
              </NavLink>
              <NavLink
                to="/support/reports"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                onClick={onClose}
              >
                <span className="material-symbols-rounded">bar_chart</span>
                Reports
              </NavLink>
            </>
          )}
        </nav>

        <div className="mt-auto pt-3">
          <NavLink
            to={isAdmin ? '/admin/profile' : '/support/profile'}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            onClick={onClose}
          >
            <span className="material-symbols-rounded">account_circle</span>
            My Profile
          </NavLink>
          <button
            type="button"
            className="nav-link text-white-50 border-0 bg-transparent w-100 text-start"
            onClick={handleLogout}
          >
            <span className="material-symbols-rounded">logout</span>
            Sign out
          </button>
        </div>
      </aside>
    </>
  );
}
