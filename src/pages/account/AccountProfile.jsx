import { useEffect, useState } from 'react';
import { useAuth } from '../../components/ProtectedRoute';

const PASSWORD_RULES = [
  { label: 'At least 8 characters', test: (value) => value.length >= 8 },
  { label: 'One uppercase letter', test: (value) => /[A-Z]/.test(value) },
  { label: 'One lowercase letter', test: (value) => /[a-z]/.test(value) },
  { label: 'One number', test: (value) => /\d/.test(value) },
  { label: 'One special character', test: (value) => /[^A-Za-z0-9]/.test(value) },
];

function Feedback({ message, type = 'success' }) {
  if (!message) return null;
  return (
    <div className={`alert alert-${type} py-2 mb-3`} role={type === 'danger' ? 'alert' : 'status'}>
      {message}
    </div>
  );
}

function PasswordInput({ id, label, value, onChange, visible, onToggle, error, autoComplete }) {
  const errorId = `${id}Error`;
  return (
    <div className="mb-3">
      <label className="form-label" htmlFor={id}>{label}</label>
      <div className="input-group">
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          className={`form-control ${error ? 'is-invalid' : ''}`}
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
          required
          aria-describedby={error ? errorId : undefined}
        />
        <button
          type="button"
          className="btn btn-outline-secondary"
          aria-label={`${visible ? 'Hide' : 'Show'} ${label.toLowerCase()}`}
          aria-pressed={visible}
          onClick={onToggle}
        >
          <span className="material-symbols-rounded" aria-hidden="true">
            {visible ? 'visibility_off' : 'visibility'}
          </span>
        </button>
      </div>
      {error && <div id={errorId} className="invalid-feedback d-block">{error}</div>}
    </div>
  );
}

export default function AccountProfile() {
  const { user, staff, updateUserProfile, addActivity } = useAuth();
  const [editingProfile, setEditingProfile] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [profileFeedback, setProfileFeedback] = useState(null);

  const [newEmail, setNewEmail] = useState('');
  const [confirmEmail, setConfirmEmail] = useState('');
  const [emailSubmitted, setEmailSubmitted] = useState(false);
  const [emailErrors, setEmailErrors] = useState({});
  const [emailFeedback, setEmailFeedback] = useState(null);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordErrors, setPasswordErrors] = useState({});
  const [passwordFeedback, setPasswordFeedback] = useState(null);
  const [visiblePasswords, setVisiblePasswords] = useState({});

  useEffect(() => {
    setName(user?.name || '');
    setNewEmail('');
    setConfirmEmail('');
  }, [user?.name, user?.email]);

  const accountStatus = user?.accountStatus || 'Active';
  const accountRole = user?.role === 'admin' ? 'Administrator' : 'Support Staff';

  const handleProfileSave = (event) => {
    event.preventDefault();
    const fullName = name.trim();
    if (!fullName) {
      setProfileFeedback({ type: 'danger', message: 'Please enter your full name.' });
      return;
    }

    updateUserProfile({ name: fullName });
    setEditingProfile(false);
    setProfileFeedback({ type: 'success', message: 'Profile name updated for this session.' });
  };

  const cancelProfileEdit = () => {
    setName(user?.name || '');
    setEditingProfile(false);
    setProfileFeedback(null);
  };

  const cancelEmailChange = () => {
    setNewEmail('');
    setConfirmEmail('');
    setEmailSubmitted(false);
    setEmailErrors({});
    setEmailFeedback(null);
  };

  const handleEmailSubmit = (event) => {
    event.preventDefault();
    setEmailSubmitted(true);

    const normalizedEmail = newEmail.trim().toLowerCase();
    const normalizedConfirmation = confirmEmail.trim().toLowerCase();
    const errors = {};
    if (!normalizedEmail) {
      errors.newEmail = 'Enter a new email address.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      errors.newEmail = 'Enter a valid email address.';
    } else if (normalizedEmail === user?.email?.toLowerCase()) {
      errors.newEmail = 'Enter an email address different from your current one.';
    } else if (
      staff.some((member) => member.email.toLowerCase() === normalizedEmail) &&
      normalizedEmail !== user?.email?.toLowerCase()
    ) {
      errors.newEmail = 'This email is already used by a staff account in the demo.';
    }

    if (!normalizedConfirmation) {
      errors.confirmEmail = 'Confirm your new email address.';
    } else if (normalizedEmail !== normalizedConfirmation) {
      errors.confirmEmail = 'The email addresses do not match.';
    }

    setEmailErrors(errors);
    if (Object.keys(errors).length > 0) {
      setEmailFeedback(null);
      return;
    }

    updateUserProfile({ email: normalizedEmail });
    setEmailSubmitted(false);
    setEmailErrors({});
    setEmailFeedback({
      type: 'success',
      message: 'Email updated in this browser session only. No verification email was sent.',
    });
  };

  const passwordRuleStatus = PASSWORD_RULES.map((rule) => ({
    ...rule,
    passed: rule.test(newPassword),
  }));

  const cancelPasswordChange = () => {
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setPasswordErrors({});
    setPasswordFeedback(null);
    setVisiblePasswords({});
  };

  const handlePasswordSubmit = (event) => {
    event.preventDefault();
    const errors = {};
    if (!currentPassword) errors.currentPassword = 'Enter your current password.';
    if (!newPassword) {
      errors.newPassword = 'Enter a new password.';
    } else if (passwordRuleStatus.some((rule) => !rule.passed)) {
      errors.newPassword = 'Your new password does not meet all the requirements.';
    }
    if (!confirmPassword) {
      errors.confirmPassword = 'Confirm your new password.';
    } else if (newPassword !== confirmPassword) {
      errors.confirmPassword = 'The passwords do not match.';
    }

    setPasswordErrors(errors);
    if (Object.keys(errors).length > 0) {
      setPasswordFeedback(null);
      return;
    }

    addActivity({
      actor: user?.name,
      actorRole: user?.role,
      action: 'Password change simulated',
      target: 'Own account',
      change: 'A password change was simulated in the frontend.',
    });
    cancelPasswordChange();
    setPasswordFeedback({
      type: 'success',
      message: 'Password change simulated. No password was stored or changed.',
    });
  };

  const togglePassword = (field) => {
    setVisiblePasswords((previous) => ({ ...previous, [field]: !previous[field] }));
  };

  return (
    <section className="account-profile">
      <div className="mb-3">
        <h1 className="h4 fw-bold mb-1">My Profile</h1>
        <p className="text-secondary mb-0">Manage your personal information and account security.</p>
      </div>

      <div className="alert alert-info" role="note">
        This is a frontend preview. Changes are temporary for this browser session; email verification
        and password updates will require backend integration.
      </div>

      <div className="card p-3 p-md-4 mb-3">
        <div className="d-flex flex-wrap justify-content-between align-items-start gap-3">
          <div className="d-flex align-items-center gap-3">
            <div className="profile-avatar" aria-hidden="true">{user?.initials || 'HP'}</div>
            <div>
              <h2 className="h5 fw-bold mb-1">{user?.name || 'HelpPoint user'}</h2>
              <p className="text-secondary mb-2">{user?.email}</p>
              <div className="d-flex flex-wrap gap-2">
                <span className="hp-badge st-open">{accountRole}</span>
                <span className="hp-badge st-res">{accountStatus}</span>
              </div>
            </div>
          </div>
          {!editingProfile && (
            <button
              type="button"
              className="btn btn-outline-primary"
              onClick={() => {
                setName(user?.name || '');
                setProfileFeedback(null);
                setEditingProfile(true);
              }}
            >
              <span className="material-symbols-rounded" aria-hidden="true">edit</span>
              Edit Profile
            </button>
          )}
        </div>

        {profileFeedback && (
          <div className="mt-3">
            <Feedback {...profileFeedback} />
          </div>
        )}

        {editingProfile && (
          <form className="profile-edit-form mt-4" onSubmit={handleProfileSave} noValidate>
            <div className="mb-3">
              <label className="form-label" htmlFor="profileFullName">Full name</label>
              <input
                id="profileFullName"
                className={`form-control ${profileFeedback?.type === 'danger' ? 'is-invalid' : ''}`}
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  setProfileFeedback(null);
                }}
                autoComplete="name"
                required
              />
              {profileFeedback?.type === 'danger' && (
                <div className="invalid-feedback">{profileFeedback.message}</div>
              )}
            </div>
            <div className="d-flex gap-2">
              <button type="submit" className="btn btn-primary">Save Profile</button>
              <button type="button" className="btn btn-light" onClick={cancelProfileEdit}>Cancel</button>
            </div>
          </form>
        )}

        <div className="profile-details-grid mt-4">
          <div><span className="text-secondary small d-block">Full name</span><strong>{user?.name}</strong></div>
          <div><span className="text-secondary small d-block">Account role</span><strong>{accountRole}</strong></div>
          <div><span className="text-secondary small d-block">Account status</span><strong>{accountStatus}</strong></div>
        </div>
      </div>

      <div className="row g-3">
        <div className="col-12 col-xl-6" id="profile-email">
          <div className="card p-3 p-md-4 h-100">
            <div className="d-flex align-items-center gap-2 mb-1">
              <span className="material-symbols-rounded text-primary" aria-hidden="true">mail</span>
              <h2 className="h5 fw-bold mb-0">Change Email</h2>
            </div>
            <p className="text-secondary small mb-3">Update the email address associated with your profile.</p>
            <Feedback {...(emailFeedback || {})} />
            <form onSubmit={handleEmailSubmit} noValidate>
              <div className="mb-3">
                <label className="form-label" htmlFor="currentEmail">Current email address</label>
                <input id="currentEmail" className="form-control" value={user?.email || ''} readOnly />
              </div>
              <div className="mb-3">
                <label className="form-label" htmlFor="newEmail">New email address</label>
                <input
                  id="newEmail"
                  type="email"
                  className={`form-control ${emailSubmitted && emailErrors.newEmail ? 'is-invalid' : ''}`}
                  value={newEmail}
                  onChange={(event) => setNewEmail(event.target.value)}
                  autoComplete="email"
                  required
                  aria-describedby={emailErrors.newEmail ? 'newEmailError' : undefined}
                />
                {emailSubmitted && emailErrors.newEmail && (
                  <div id="newEmailError" className="invalid-feedback">{emailErrors.newEmail}</div>
                )}
              </div>
              <div className="mb-3">
                <label className="form-label" htmlFor="confirmEmail">Confirm new email address</label>
                <input
                  id="confirmEmail"
                  type="email"
                  className={`form-control ${emailSubmitted && emailErrors.confirmEmail ? 'is-invalid' : ''}`}
                  value={confirmEmail}
                  onChange={(event) => setConfirmEmail(event.target.value)}
                  autoComplete="email"
                  required
                  aria-describedby={emailErrors.confirmEmail ? 'confirmEmailError' : undefined}
                />
                {emailSubmitted && emailErrors.confirmEmail && (
                  <div id="confirmEmailError" className="invalid-feedback">{emailErrors.confirmEmail}</div>
                )}
              </div>
              <div className="d-flex gap-2 flex-wrap">
                <button type="submit" className="btn btn-primary">Save Changes</button>
                <button type="button" className="btn btn-light" onClick={cancelEmailChange}>Cancel</button>
              </div>
            </form>
          </div>
        </div>

        <div className="col-12 col-xl-6" id="profile-password">
          <div className="card p-3 p-md-4 h-100">
            <div className="d-flex align-items-center gap-2 mb-1">
              <span className="material-symbols-rounded text-primary" aria-hidden="true">lock</span>
              <h2 className="h5 fw-bold mb-0">Change Password</h2>
            </div>
            <p className="text-secondary small mb-3">Choose a strong password to help protect your account.</p>
            <Feedback {...(passwordFeedback || {})} />
            <form onSubmit={handlePasswordSubmit} noValidate>
              <PasswordInput
                id="currentPassword"
                label="Current password"
                value={currentPassword}
                onChange={(event) => setCurrentPassword(event.target.value)}
                visible={Boolean(visiblePasswords.current)}
                onToggle={() => togglePassword('current')}
                error={passwordErrors.currentPassword}
                autoComplete="current-password"
              />
              <PasswordInput
                id="newPassword"
                label="New password"
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                visible={Boolean(visiblePasswords.new)}
                onToggle={() => togglePassword('new')}
                error={passwordErrors.newPassword}
                autoComplete="new-password"
              />
              <ul className="password-rules small mb-3" aria-label="Password requirements">
                {passwordRuleStatus.map((rule) => (
                  <li key={rule.label} className={rule.passed ? 'text-success' : 'text-secondary'}>
                    <span className="material-symbols-rounded" aria-hidden="true">
                      {rule.passed ? 'check_circle' : 'radio_button_unchecked'}
                    </span>
                    {rule.label}
                  </li>
                ))}
              </ul>
              <PasswordInput
                id="confirmPassword"
                label="Confirm new password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                visible={Boolean(visiblePasswords.confirm)}
                onToggle={() => togglePassword('confirm')}
                error={passwordErrors.confirmPassword}
                autoComplete="new-password"
              />
              <div className="d-flex gap-2 flex-wrap">
                <button type="submit" className="btn btn-primary">Save Changes</button>
                <button type="button" className="btn btn-light" onClick={cancelPasswordChange}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      </div>

      <div className="card p-3 p-md-4 mt-3">
        <div className="d-flex align-items-center gap-2 mb-3">
          <span className="material-symbols-rounded text-primary" aria-hidden="true">shield</span>
          <h2 className="h5 fw-bold mb-0">Account Security</h2>
        </div>
        <div className="profile-details-grid">
          <div><span className="text-secondary small d-block">Account status</span><strong>{accountStatus}</strong></div>
          <div><span className="text-secondary small d-block">Account role</span><strong>{accountRole}</strong></div>
          <div><span className="text-secondary small d-block">Registered email</span><strong>{user?.email}</strong></div>
        </div>
        <div className="d-flex gap-2 flex-wrap mt-3">
          <a className="btn btn-outline-primary btn-sm" href="#profile-email">Manage email</a>
          <a className="btn btn-outline-primary btn-sm" href="#profile-password">Manage password</a>
        </div>
        <p className="text-secondary small mb-0 mt-3">
          Role and account status are read-only here. Updating them requires authorized administrator tools.
        </p>
      </div>
    </section>
  );
}
