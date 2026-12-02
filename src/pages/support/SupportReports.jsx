import { useMemo, useState } from 'react';
import { useAuth } from '../../components/ProtectedRoute';
import { downloadCsv } from '../../services/api';

const DATE_RANGES = ['Any time', 'Last 7 days', 'Last 30 days'];
const ACTION_TYPES = [
  'All activities',
  'Public reply sent',
  'Internal note added',
  'Status change',
  'Priority change',
  'Sign in',
  'Sign out',
];

export default function SupportReports() {
  const { activityLog, showToast } = useAuth();
  const [actionFilter, setActionFilter] = useState('All activities');
  const [dateFilter, setDateFilter] = useState('Any time');

  const reportActivities = useMemo(() => {
    const cutoff = dateFilter === 'Any time'
      ? null
      : Date.now() - (dateFilter === 'Last 7 days' ? 7 : 30) * 24 * 60 * 60 * 1000;

    return activityLog.filter((entry) => {
      if (entry.actorRole !== 'support') return false;
      if (actionFilter !== 'All activities' && entry.action !== actionFilter) return false;
      if (cutoff === null) return true;
      const timestamp = Date.parse(entry.timestamp);
      return Number.isFinite(timestamp) && timestamp >= cutoff;
    });
  }, [activityLog, actionFilter, dateFilter]);

  const handleExport = () => {
    downloadCsv(
      'helppoint-support-activity.csv',
      ['Date and time', 'Team member', 'Activity', 'Ticket reference', 'Details'],
      reportActivities.map((entry) => [
        entry.timestamp ? new Date(entry.timestamp).toLocaleString() : entry.when,
        entry.actor,
        entry.action,
        entry.target,
        entry.change,
      ])
    );
    showToast('Support activity report exported.');
  };

  const replyCount = reportActivities.filter((entry) => entry.action === 'Public reply sent').length;
  const noteCount = reportActivities.filter((entry) => entry.action === 'Internal note added').length;
  const ticketChangeCount = reportActivities.filter((entry) =>
    ['Status change', 'Priority change'].includes(entry.action)
  ).length;

  return (
    <section>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
        <div>
          <h1 className="h4 fw-bold mb-1">Support Team Report</h1>
          <p className="text-secondary mb-0">
            Activity performed by support team members. Activity is stored in this browser until
            backend reporting is connected.
          </p>
        </div>
        <button type="button" className="btn btn-outline-primary btn-sm" onClick={handleExport}>
          <span className="material-symbols-rounded">download</span> Export CSV
        </button>
      </div>

      <div className="card p-3 mb-3">
        <div className="row g-2">
          <div className="col-md-6">
            <label className="visually-hidden" htmlFor="supportReportAction">Activity type</label>
            <select
              id="supportReportAction"
              className="form-select form-select-sm"
              value={actionFilter}
              onChange={(event) => setActionFilter(event.target.value)}
            >
              {ACTION_TYPES.map((action) => <option key={action}>{action}</option>)}
            </select>
          </div>
          <div className="col-md-6">
            <label className="visually-hidden" htmlFor="supportReportDate">Date range</label>
            <select
              id="supportReportDate"
              className="form-select form-select-sm"
              value={dateFilter}
              onChange={(event) => setDateFilter(event.target.value)}
            >
              {DATE_RANGES.map((range) => <option key={range}>{range}</option>)}
            </select>
          </div>
        </div>
      </div>

      <div className="row g-3 mb-3">
        <div className="col-6 col-xl-3">
          <div className="card p-3"><small className="text-secondary">Recorded activities</small><div className="fs-3 fw-bold">{reportActivities.length}</div></div>
        </div>
        <div className="col-6 col-xl-3">
          <div className="card p-3"><small className="text-secondary">Replies sent</small><div className="fs-3 fw-bold">{replyCount}</div></div>
        </div>
        <div className="col-6 col-xl-3">
          <div className="card p-3"><small className="text-secondary">Internal notes</small><div className="fs-3 fw-bold">{noteCount}</div></div>
        </div>
        <div className="col-6 col-xl-3">
          <div className="card p-3"><small className="text-secondary">Ticket changes</small><div className="fs-3 fw-bold">{ticketChangeCount}</div></div>
        </div>
      </div>

      <div className="card">
        <div className="table-responsive">
          <table className="table table-stack mb-0">
            <thead>
              <tr><th>Date and time</th><th>Team member</th><th>Activity</th><th>Ticket reference</th><th>Details</th></tr>
            </thead>
            <tbody>
              {reportActivities.map((entry) => (
                <tr key={entry.id}>
                  <td data-label="Date and time">
                    {entry.timestamp ? new Date(entry.timestamp).toLocaleString() : entry.when}
                  </td>
                  <td data-label="Team member">{entry.actor}</td>
                  <td data-label="Activity">{entry.action}</td>
                  <td data-label="Ticket reference">{entry.target}</td>
                  <td data-label="Details">{entry.change}</td>
                </tr>
              ))}
              {reportActivities.length === 0 && (
                <tr><td colSpan="5" className="text-center text-secondary py-4">No support activity matches these filters.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
