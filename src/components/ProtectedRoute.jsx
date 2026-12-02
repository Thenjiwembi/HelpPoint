import { createContext, useContext, useEffect, useState } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import {
  INITIAL_ACTIVITY,
  INITIAL_CATEGORIES,
  INITIAL_STAFF,
  INITIAL_TICKETS,
} from '../services/api';

const AuthContext = createContext(null);

const STORAGE_KEY = 'helppoint_user';
const ACTIVITY_STORAGE_KEY = 'helppoint_activity_log';

function readStoredUser() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function readStoredActivity() {
  try {
    const raw = localStorage.getItem(ACTIVITY_STORAGE_KEY);
    if (!raw) return INITIAL_ACTIVITY;
    const activity = JSON.parse(raw);
    if (!Array.isArray(activity)) throw new Error('Stored activity log is invalid');
    return activity;
  } catch (error) {
    console.error('Unable to restore activity log:', error);
    return INITIAL_ACTIVITY;
  }
}

function deriveProfile(role, email) {
  const cleanEmail = (email || '').trim();
  const isAdmin = role === 'admin';
  const defaultName = isAdmin ? 'Thabo Mokoena' : 'Lerato Nkosi';
  const namePart = cleanEmail.split('@')[0];
  const displayName =
    namePart && namePart.includes('.')
      ? namePart
          .split('.')
          .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
          .join(' ')
      : defaultName;
  const initials = displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p.charAt(0).toUpperCase())
    .join('');

  return {
    name: displayName,
    email: cleanEmail || (isAdmin ? 'thabo@helppoint.org' : 'lerato@helppoint.org'),
    initials: initials || (isAdmin ? 'TM' : 'LN'),
    role,
    roleLabel: isAdmin ? 'Administrator' : 'Support Agent',
    accountStatus: 'Active',
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser);
  const [tickets, setTickets] = useState(INITIAL_TICKETS);
  const [staff, setStaff] = useState(INITIAL_STAFF);
  const [categories, setCategories] = useState(INITIAL_CATEGORIES);
  const [activityLog, setActivityLog] = useState(readStoredActivity);
  const [searchQuery, setSearchQuery] = useState('');
  const [toastMsg, setToastMsg] = useState('');
  const [confirmModal, setConfirmModal] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(ACTIVITY_STORAGE_KEY, JSON.stringify(activityLog));
    } catch (error) {
      console.error('Unable to save activity log:', error);
    }
  }, [activityLog]);

  const showToast = (msg) => {
    setToastMsg('');
    requestAnimationFrame(() => setToastMsg(msg));
  };

  const clearToast = () => setToastMsg('');

  const addActivity = ({ actor, actorRole, action, target, change }) => {
    const timestamp = new Date();
    setActivityLog((prev) => [
      {
        id: 'act-' + timestamp.getTime() + '-' + Math.random().toString(36).slice(2),
        timestamp: timestamp.toISOString(),
        when: timestamp.toLocaleString(),
        actor: actor || user?.name || 'System',
        actorRole: actorRole || user?.role || 'system',
        action,
        target,
        change,
      },
      ...prev,
    ]);
  };

  const confirmAction = (title, body, okLabel, onConfirm) => {
    setConfirmModal({ title, body, okLabel: okLabel || 'Confirm', onConfirm });
  };

  const closeConfirm = () => setConfirmModal(null);

  const login = (role, email) => {
    const profile = deriveProfile(role, email);
    setUser(profile);
    addActivity({
      actor: profile.name,
      actorRole: profile.role,
      action: 'Sign in',
      target: profile.roleLabel,
      change: 'Signed in to HelpPoint.',
    });
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // ignore storage errors
    }
    return profile;
  };

  const logout = () => {
    if (user) {
      addActivity({
        actor: user.name,
        actorRole: user.role,
        action: 'Sign out',
        target: user.roleLabel,
        change: 'Signed out of HelpPoint.',
      });
    }
    setUser(null);
    setSearchQuery('');
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
  };

  const updateUserProfile = (updates) => {
    if (!user) throw new Error('You must be signed in to update your profile');

    const updatedUser = {
      ...user,
      ...(typeof updates.name === 'string' ? { name: updates.name.trim() } : {}),
      ...(typeof updates.email === 'string' ? { email: updates.email.trim() } : {}),
    };
    updatedUser.initials = updatedUser.name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join('');

    setUser(updatedUser);
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(updatedUser));
    } catch (error) {
      console.error('Unable to save profile changes for this session:', error);
    }

    const changedFields = ['name', 'email'].filter((field) => user[field] !== updatedUser[field]);
    if (changedFields.length > 0) {
      addActivity({
        actor: user.name,
        actorRole: user.role,
        action: 'Profile updated',
        target: 'Own profile',
        change: `Updated ${changedFields.join(' and ')} in this session.`,
      });
    }
    return updatedUser;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        updateUserProfile,
        tickets,
        setTickets,
        staff,
        setStaff,
        categories,
        setCategories,
        activityLog,
        addActivity,
        searchQuery,
        setSearchQuery,
        toastMsg,
        showToast,
        clearToast,
        confirmModal,
        confirmAction,
        closeConfirm,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}

export default function ProtectedRoute({ allowedRoles, redirectTo = '/support/login' }) {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    return <Navigate to={redirectTo} state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const fallback = user.role === 'admin' ? '/admin/dashboard' : '/support/dashboard';
    return <Navigate to={fallback} replace />;
  }

  return <Outlet />;
}
