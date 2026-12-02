import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { HelpPointApi } from '../../services/api';

const TIMELINE_STEPS = ['Received', 'Assigned', 'In Progress', 'Resolved'];

function getStepIndex(status) {
  switch (status) {
    case 'Open':
      return 1;
    case 'In Progress':
    case 'Waiting on Candidate':
      return 2;
    case 'Resolved':
    case 'Closed':
      return 3;
    default:
      return 0;
  }
}

export default function TrackRequest() {
  const location = useLocation();
  const [reference, setReference] = useState('');
  const [email, setEmail] = useState('');
  const [validated, setValidated] = useState(false);
  const [error, setError] = useState('');
  const [searching, setSearching] = useState(false);
  const [trackedRequest, setTrackedRequest] = useState(location.state?.request || null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formEl = e.currentTarget;
    setValidated(true);
    if (!formEl.checkValidity()) return;

    setError('');
    setSearching(true);
    try {
      const result = await HelpPointApi.trackRequest(
        reference.trim().toUpperCase(),
        email.trim()
      );
      if (!result) {
        setError("We couldn't find a request with those details.");
        return;
      }
      setTrackedRequest(result);
    } catch (err) {
      setError('We could not look up your request. Please try again.');
      console.error('Request lookup failed:', err);
    } finally {
      setSearching(false);
    }
  };

  if (trackedRequest) {
    const activeStep = getStepIndex(trackedRequest.status);

    return (
      <div className="pub-wrap">
        <div className="card p-4">
          <div className="d-flex justify-content-between flex-wrap gap-2 mb-1">
            <div>
              <div className="text-secondary small">{trackedRequest.reference}</div>
              <h1 className="h5 fw-bold mb-0">{trackedRequest.subject}</h1>
            </div>
            <span className="hp-badge st-new align-self-start">
              <span className="material-symbols-rounded">fiber_new</span>
              {trackedRequest.status || 'Received'}
            </span>
          </div>

          <div className="text-secondary small mb-4">
            {trackedRequest.name} &middot; {trackedRequest.email}
          </div>

          <ul className="timeline mb-4">
            {TIMELINE_STEPS.map((step, index) => (
              <li key={step} className={index <= activeStep ? 'done' : ''}>
                <div className="dot">
                  {index <= activeStep && (
                    <span className="material-symbols-rounded" style={{ fontSize: 16 }}>
                      check
                    </span>
                  )}
                </div>
                {step}
              </li>
            ))}
          </ul>

          <h2 className="h6 fw-bold">Request details</h2>
          <p className="mb-1">{trackedRequest.description}</p>
          <div className="text-secondary small mb-4">
            {trackedRequest.category} &middot; {trackedRequest.urgency} priority
          </div>

          <div className="d-flex gap-2 flex-wrap">
            <button
              type="button"
              className="btn btn-outline-primary btn-sm"
              onClick={() => {
                setTrackedRequest(null);
                setValidated(false);
              }}
            >
              Track another request
            </button>
            <Link to="/submit" className="btn btn-primary btn-sm">
              Submit a new request
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pub-wrap">
      <div className="card">
        <div className="hp-hero">
          <h1 className="h4 mb-1 fw-bold">Track a request</h1>
          <p className="mb-0 opacity-75">Enter your reference number and email address.</p>
        </div>

        <form
          className={`card-body p-4 ${validated ? 'was-validated' : ''}`}
          noValidate
          onSubmit={handleSubmit}
        >
          <div className="mb-3">
            <label htmlFor="trackRef" className="form-label">
              Reference number
            </label>
            <input
              type="text"
              id="trackRef"
              className="form-control"
              placeholder="Enter your reference number"
              required
              value={reference}
              onChange={(e) => setReference(e.target.value)}
            />
            <div className="invalid-feedback">Please enter your reference number.</div>
          </div>

          <div className="mb-3">
            <label htmlFor="trackEmail" className="form-label">
              Email address
            </label>
            <input
              type="email"
              id="trackEmail"
              className="form-control"
              placeholder="you@example.com"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <div className="invalid-feedback">Please enter a valid email address.</div>
          </div>

          {error && (
            <div className="alert alert-danger py-2 small" role="alert">
              {error}
            </div>
          )}

          <button className="btn btn-primary px-4" type="submit" disabled={searching}>
            {searching ? 'Tracking...' : 'Track request'}
          </button>
        </form>
      </div>
    </div>
  );
}
