import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <div className="pub-wrap">
      <div className="card mb-4">
        <div className="hp-hero">
          <h1 className="h3 mb-2 fw-bold">Welcome to HelpPoint</h1>
          <p className="mb-0 opacity-75">
            Candidate support portal for exam queries, registrations,technical assistance.
          </p>
        </div>

        <div className="card-body p-4">
          <p className="text-secondary mb-4">
            No account is required. Submit a new request to receive a reference number, or track an
            existing request using your reference number and email address.
          </p>

          <div className="d-flex flex-wrap gap-3">
            <Link to="/submit" className="btn btn-primary px-4 py-2 d-inline-flex align-items-center gap-2">
              <span className="material-symbols-rounded">edit_note</span>
              Submit a request
            </Link>
            <Link
              to="/track"
              className="btn btn-outline-primary px-4 py-2 d-inline-flex align-items-center gap-2"
            >
              <span className="material-symbols-rounded">manage_search</span>
              Track a request
            </Link>
          </div>
        </div>
      </div>

      <div className="card p-3 d-flex flex-row align-items-center justify-content-between flex-wrap gap-2">
        <span className="small text-secondary">Are you a HelpPoint staff member?</span>
        <div className="d-flex gap-3 small">
          <Link to="/support/login" className="fw-semibold text-decoration-none">
            Support Login
          </Link>
          <Link to="/admin/login" className="fw-semibold text-decoration-none">
            Admin Login
          </Link>
        </div>
      </div>
    </div>
  );
}