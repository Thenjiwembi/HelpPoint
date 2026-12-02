import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from './ProtectedRoute';

export default function Navbar({ variant = 'candidate', onToggleSidebar }) {
  const { user, logout, searchQuery, setSearchQuery } = useAuth();
  const navigate = useNavigate();

  if (variant === 'staff') {
    const handleLogout = () => {
      logout();
      navigate('/');
    };

    return (
      <header className="topbar">
        <button
          type="button"
          className="btn d-lg-none p-1"
          onClick={onToggleSidebar}
          aria-label="Open menu"
        >
          <span className="material-symbols-rounded">menu</span>
        </button>

        <div className="search">
          <span className="material-symbols-rounded">search</span>
          <input
            type="search"
            className="form-control"
            placeholder="Search reference, name, email or subject"
            aria-label="Global search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="ms-auto d-flex align-items-center gap-2">
          <div className="dropdown">
            <button
              type="button"
              className="btn position-relative p-2"
              data-bs-toggle="dropdown"
              aria-label="Notifications"
            >
              <span className="material-symbols-rounded">notifications</span>
              <span className="notif-dot">3</span>
            </button>
            <ul className="dropdown-menu dropdown-menu-end p-2" style={{ minWidth: 290 }}>
              <li className="dropdown-item small rounded">
                <strong>New assignment</strong>
                <br />
                HP-2026-00123 assigned to you
              </li>
              <li className="dropdown-item small rounded">
                <strong>Overdue warning</strong>
                <br />
                HP-2026-00087 is past its due date
              </li>
              <li className="dropdown-item small rounded">
                <strong>Candidate reply</strong>
                <br />
                HP-2026-00098 has a new reply
              </li>
            </ul>
          </div>

          <div className="dropdown">
            <button
              type="button"
              className="btn d-flex align-items-center gap-2"
              data-bs-toggle="dropdown"
            >
              <span
                className="rounded-circle d-grid text-white fw-bold"
                style={{
                  width: 34,
                  height: 34,
                  background: 'var(--hp-primary)',
                  placeItems: 'center',
                }}
              >
                {user?.initials || 'TM'}
              </span>
              <span className="d-none d-md-inline text-start lh-sm">
                <span className="fw-semibold d-block">{user?.name || 'Thabo Mokoena'}</span>
                <small className="text-secondary">{user?.roleLabel || 'Staff'}</small>
              </span>
            </button>
            <ul className="dropdown-menu dropdown-menu-end">
              <li>
                <Link
                  className="dropdown-item"
                  to={user?.role === 'admin' ? '/admin/profile' : '/support/profile'}
                >
                  My Profile
                </Link>
              </li>
              <li>
                <button type="button" className="dropdown-item" onClick={handleLogout}>
                  Sign out
                </button>
              </li>
            </ul>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="pub-header">
      <div className="container py-3 d-flex align-items-center justify-content-between">
        <Link to="/" className="brand">
          <span className="brand-mark">
            <span className="material-symbols-rounded">support_agent</span>
          </span>
          HelpPoint
        </Link>
      </div>
    </header>
  );
}
