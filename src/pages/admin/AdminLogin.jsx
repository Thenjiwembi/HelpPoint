import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../components/ProtectedRoute';

export default function AdminLogin() {
  const { login, showToast } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('thabo@helppoint.org');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [validated, setValidated] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setValidated(true);
    if (!e.currentTarget.checkValidity()) return;

    login('admin', email);
    navigate('/admin/dashboard');
  };

  return (
    <div
      className="min-vh-100 d-flex align-items-center justify-content-center p-3"
      style={{ background: 'var(--hp-primary)' }}
    >
      <div className="card p-4" style={{ width: '100%', maxWidth: 400 }}>
        <div className="brand mb-3 justify-content-center">
          <span className="brand-mark">
            <span className="material-symbols-rounded">support_agent</span>
          </span>
          HelpPoint Admin
        </div>

        <form
          className={validated ? 'was-validated' : ''}
          noValidate
          onSubmit={handleSubmit}
        >
          <div className="mb-3">
            <label className="form-label" htmlFor="adminEmail">
              Email
            </label>
            <input
              id="adminEmail"
              type="email"
              className="form-control"
              placeholder="you@organisation.com"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <div className="invalid-feedback">Enter a valid email.</div>
          </div>

          <div className="mb-3">
            <label className="form-label" htmlFor="adminPass">
              Password
            </label>
            <div className="input-group">
              <input
                id="adminPass"
                type={showPass ? 'text' : 'password'}
                className="form-control"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                className="btn btn-outline-secondary"
                type="button"
                aria-label="Show password"
                onClick={() => setShowPass((prev) => !prev)}
              >
                <span className="material-symbols-rounded">
                  {showPass ? 'visibility_off' : 'visibility'}
                </span>
              </button>
              <div className="invalid-feedback">Enter your password.</div>
            </div>
          </div>

          <button className="btn btn-primary w-100" type="submit">
            Sign in as Administrator
          </button>

          <div className="d-flex justify-content-between mt-3 small">
            <button
              type="button"
              className="btn btn-link p-0 small text-decoration-none"
              onClick={() => showToast('Password reset link sent if account exists.')}
            >
              Forgot password?
            </button>
            <Link to="/support/login">Support login</Link>
            <Link to="/">Back to site</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
