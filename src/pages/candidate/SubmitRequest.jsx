import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CATEGORIES, URGENCY_HELP, HelpPointApi } from '../../services/api';
import { useAuth } from '../../components/ProtectedRoute';

export default function SubmitRequest() {
  const navigate = useNavigate();
  const { showToast } = useAuth();

  const [form, setForm] = useState({
    website: '',
    name: '',
    email: '',
    category: '',
    urgency: 'normal',
    subject: '',
    description: '',
    consent: false,
  });
  const [showAttach, setShowAttach] = useState(false);
  const [validated, setValidated] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [latestRequest, setLatestRequest] = useState(null);

  const handleChange = (field) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.website) return;

    const formEl = e.currentTarget;
    setValidated(true);
    if (!formEl.checkValidity()) {
      formEl.querySelector(':invalid')?.focus();
      return;
    }

    const request = {
      name: form.name.trim(),
      email: form.email.trim(),
      category: form.category,
      subject: form.subject.trim(),
      description: form.description.trim(),
      urgency: form.urgency,
    };

    setSubmitting(true);
    setSubmitError('');

    try {
      const saved = await HelpPointApi.submitRequest(request);
      setLatestRequest(saved);
      setForm({
        website: '',
        name: '',
        email: '',
        category: '',
        urgency: 'normal',
        subject: '',
        description: '',
        consent: false,
      });
      setShowAttach(false);
      setValidated(false);
    } catch (error) {
      setSubmitError('We could not submit your request. Please try again.');
      console.error('Request submission failed:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const copyRef = () => {
    if (!latestRequest?.reference) return;
    navigator.clipboard?.writeText(latestRequest.reference);
    showToast('Reference number copied.');
  };

  if (latestRequest) {
    return (
      <div className="pub-wrap">
        <div className="card text-center p-4 p-md-5">
          <div
            className="mx-auto mb-3 rounded-circle d-grid"
            style={{
              width: 72,
              height: 72,
              background: '#dff5e6',
              color: '#17663a',
              placeItems: 'center',
            }}
          >
            <span className="material-symbols-rounded" style={{ fontSize: 40 }}>
              check_circle
            </span>
          </div>
          <h1 className="h4 fw-bold">Request submitted</h1>
          <p className="text-secondary mb-3">
            Your request has been received. Reference details are shown below.
          </p>

          <div
            className="d-inline-flex align-items-center gap-2 mx-auto px-3 py-2 rounded-3 mb-4"
            style={{ background: 'var(--hp-primary-tint)' }}
          >
            <span className="small text-secondary">Reference</span>
            <strong className="fs-5" style={{ color: 'var(--hp-primary)' }}>
              {latestRequest.reference}
            </strong>
            <button
              type="button"
              className="btn btn-sm btn-outline-primary"
              onClick={copyRef}
              aria-label="Copy reference number"
            >
              <span className="material-symbols-rounded">content_copy</span>
            </button>
          </div>

          <ol className="text-start mx-auto small" style={{ maxWidth: 380 }}>
            <li className="mb-1">Keep your reference number to track this request.</li>
            <li className="mb-1">Use the same email address you entered on the form.</li>
            <li>
              {HelpPointApi.isConfigured()
                ? 'Your request is stored by the connected service.'
                : 'Requests are kept in this browser session only.'}
            </li>
          </ol>

          <div className="d-flex gap-2 justify-content-center mt-4 flex-wrap">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => navigate('/track', { state: { request: latestRequest } })}
            >
              Track this request
            </button>
            <button
              type="button"
              className="btn btn-outline-primary"
              onClick={() => setLatestRequest(null)}
            >
              Submit another request
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pub-wrap">
      <div className="card">
        <div className="hp-hero">
          <h1 className="h4 mb-1 fw-bold">Submit a request</h1>
          <p className="mb-0 opacity-75">No account needed. You&apos;ll receive a reference number.</p>
        </div>

        <form
          className={`card-body p-4 ${validated ? 'was-validated' : ''}`}
          noValidate
          onSubmit={handleSubmit}
        >
          <input
            type="text"
            name="website"
            className="honeypot"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            value={form.website}
            onChange={handleChange('website')}
          />

          <div className="mb-3">
            <label htmlFor="fullName" className="form-label">
              Full name
            </label>
            <input
              type="text"
              id="fullName"
              className="form-control"
              placeholder="Enter your full name"
              required
              value={form.name}
              onChange={handleChange('name')}
            />
            <div className="invalid-feedback">Please enter your full name.</div>
          </div>

          <div className="mb-3">
            <label htmlFor="email" className="form-label">
              Email address
            </label>
            <input
              type="email"
              id="email"
              className="form-control"
              placeholder="you@example.com"
              required
              value={form.email}
              onChange={handleChange('email')}
            />
            <div className="form-text">You&apos;ll need this email address to track your request.</div>
            <div className="invalid-feedback">Please enter a valid email address.</div>
          </div>

          <div className="mb-3">
            <label htmlFor="category" className="form-label">
              Category
            </label>
            <select
              id="category"
              className="form-select"
              required
              value={form.category}
              onChange={handleChange('category')}
            >
              <option value="">Select category</option>
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
            <div className="invalid-feedback">Please choose a category.</div>
          </div>

          <div className="mb-3">
            <label htmlFor="urgency" className="form-label">
              How urgent is this?
            </label>
            <select
              id="urgency"
              className="form-select"
              required
              value={form.urgency}
              onChange={handleChange('urgency')}
            >
              <option value="low">Low</option>
              <option value="normal">Normal</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
            <div className="form-text">{URGENCY_HELP[form.urgency]}</div>
          </div>

          <div className="mb-3">
            <label htmlFor="subject" className="form-label">
              Subject
            </label>
            <input
              type="text"
              id="subject"
              className="form-control"
              maxLength={120}
              placeholder="Enter a short summary"
              required
              value={form.subject}
              onChange={handleChange('subject')}
            />
            {form.subject.length >= 100 && (
              <div className="form-text text-end">{form.subject.length} / 120</div>
            )}
            <div className="invalid-feedback">Please add a short subject.</div>
          </div>

          <div className="mb-3">
            <label htmlFor="description" className="form-label">
              Description
            </label>
            <textarea
              id="description"
              className="form-control"
              rows={4}
              minLength={20}
              placeholder="Describe your request in at least 20 characters"
              required
              value={form.description}
              onChange={handleChange('description')}
            />
            <div className="invalid-feedback">Please write at least 20 characters.</div>
          </div>

          <div className="mb-3">
            <button
              type="button"
              className="btn btn-link p-0 text-decoration-none fw-semibold"
              onClick={() => setShowAttach((prev) => !prev)}
            >
              <span className="material-symbols-rounded">attach_file</span> Attach a file (optional)
            </button>
            {showAttach && (
              <div className="mt-2">
                <input
                  type="file"
                  className="form-control"
                  accept=".pdf,.jpg,.jpeg,.png"
                  multiple
                />
                <div className="form-text">PDF, JPG or PNG. Up to 3 files, 5 MB each.</div>
              </div>
            )}
          </div>

          <div className="form-check mb-4">
            <input
              className="form-check-input"
              type="checkbox"
              id="consent"
              required
              checked={form.consent}
              onChange={handleChange('consent')}
            />
            <label className="form-check-label" htmlFor="consent">
              I agree to be contacted by email about this request.
            </label>
            <div className="invalid-feedback">Please tick this box to continue.</div>
          </div>

          <div className="d-flex flex-wrap gap-3 align-items-center">
            <button type="submit" className="btn btn-primary px-4" disabled={submitting}>
              {submitting ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" />
                  Submitting
                </>
              ) : (
                'Submit request'
              )}
            </button>
            <Link to="/track" className="btn btn-primary px-4">
              Track a request
            </Link>
          </div>

          {submitError && (
            <div className="alert alert-danger mt-3 mb-0" role="alert">
              {submitError}
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
