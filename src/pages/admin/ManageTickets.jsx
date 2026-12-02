import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../../components/ProtectedRoute';
import {
  CANNED_RESPONSES,
  CATEGORIES,
  PRIORITY_BADGES,
  STATUS_BADGES,
  downloadCsv,
  filterTickets,
} from '../../services/api';

const QUICK_TABS = ['All', 'Unassigned', 'Overdue', 'My requests', 'Waiting on candidate'];

export default function ManageTickets() {
  const location = useLocation();
  const {
    user,
    tickets,
    setTickets,
    staff,
    searchQuery,
    showToast,
    confirmAction,
    addActivity,
  } = useAuth();

  const [selectedRef, setSelectedRef] = useState(location.state?.selectedRef || null);
  const [selectedIds, setSelectedIds] = useState([]);
  const [filters, setFilters] = useState({
    quickTab: 'All',
    status: 'All statuses',
    priority: 'All priorities',
    category: 'All categories',
    assignee: 'All assignees',
    overdue: 'Overdue: Any',
    dateRange: 'Any date',
  });
  const [replyTab, setReplyTab] = useState('reply');
  const [replyText, setReplyText] = useState('');
  const [noteText, setNoteText] = useState('');

  useEffect(() => {
    if (location.state?.selectedRef) {
      setSelectedRef(location.state.selectedRef);
    }
  }, [location.state]);

  const activeTicket = tickets.find((t) => t.reference === selectedRef) || null;
  const visibleTickets = filterTickets(tickets, filters, searchQuery, user?.name || '');

  const updateTicket = (reference, patch, activity) => {
    setTickets((prev) =>
      prev.map((t) => (t.reference === reference ? { ...t, ...patch } : t))
    );
    if (activity) {
      addActivity(activity);
    }
  };

  const handleSendReply = () => {
    if (!replyText.trim() || !activeTicket) return;
    const nextMsg = {
      id: 'm-' + Date.now(),
      author: `${user?.name || 'Admin'} (public reply)`,
      timestamp: 'Just now',
      type: 'public',
      emailed: true,
      body: replyText.trim(),
    };
    updateTicket(activeTicket.reference, {
      messages: [...activeTicket.messages, nextMsg],
    });
    setReplyText('');
    showToast('Reply sent. Email delivered to candidate.');
  };

  const handleAddNote = () => {
    if (!noteText.trim() || !activeTicket) return;
    const nextMsg = {
      id: 'm-' + Date.now(),
      author: `Internal note, ${user?.name || 'Admin'}`,
      timestamp: 'Just now',
      type: 'internal',
      body: noteText.trim(),
    };
    updateTicket(activeTicket.reference, {
      messages: [...activeTicket.messages, nextMsg],
    });
    setNoteText('');
    showToast('Internal note saved.');
  };

  const handleExport = () => {
    downloadCsv(
      'helppoint-tickets.csv',
      ['Reference', 'Subject', 'Candidate', 'Category', 'Priority', 'Status', 'Assignee', 'Due'],
      visibleTickets.map((t) => [
        t.reference,
        t.subject,
        t.name,
        t.category,
        t.priority,
        t.status,
        t.assignee,
        t.due,
      ])
    );
    showToast('CSV exported.');
  };

  if (activeTicket) {
    const st = STATUS_BADGES[activeTicket.status] || STATUS_BADGES.New;
    const pr = PRIORITY_BADGES[activeTicket.priority] || PRIORITY_BADGES.Medium;

    return (
      <section>
        <button
          type="button"
          className="btn btn-link p-0 text-decoration-none small"
          onClick={() => setSelectedRef(null)}
        >
          <span className="material-symbols-rounded">arrow_back</span> Back to requests
        </button>

        <div className="d-flex flex-wrap justify-content-between gap-2 my-3">
          <div>
            <div className="text-secondary small">{activeTicket.reference}</div>
            <h1 className="h4 fw-bold mb-0">{activeTicket.subject}</h1>
          </div>
          <div className="d-flex gap-2 align-items-start">
            <span className={`hp-badge ${st.cls}`}>
              <span className="material-symbols-rounded">{st.icon}</span>
              {activeTicket.status}
            </span>
            <span className={`hp-badge ${pr.cls}`}>
              <span className="material-symbols-rounded">{pr.icon}</span>
              {activeTicket.priority}
            </span>
          </div>
        </div>

        <div className="row g-3">
          <div className="col-lg-8">
            <div className="card p-3 mb-3">
              {activeTicket.messages.map((msg, idx) => (
                <div
                  key={msg.id}
                  className={`msg ${msg.type === 'internal' ? 'internal' : ''} ${
                    idx < activeTicket.messages.length - 1 ? 'mb-3' : ''
                  }`}
                >
                  <div className="d-flex justify-content-between small text-secondary mb-1">
                    <strong>
                      {msg.type === 'internal' && (
                        <span className="material-symbols-rounded me-1" style={{ fontSize: 16 }}>
                          lock
                        </span>
                      )}
                      {msg.author}
                    </strong>
                    <span>{msg.timestamp}</span>
                  </div>
                  {msg.body}
                  {msg.emailed && (
                    <div className="mt-2">
                      <span className="hp-badge st-res">
                        <span className="material-symbols-rounded">mail</span>Email sent to candidate
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="card p-3">
              <ul className="nav nav-tabs mb-3" role="tablist">
                <li className="nav-item">
                  <button
                    type="button"
                    className={`nav-link ${replyTab === 'reply' ? 'active' : ''}`}
                    onClick={() => setReplyTab('reply')}
                  >
                    Public reply
                  </button>
                </li>
                <li className="nav-item">
                  <button
                    type="button"
                    className={`nav-link ${replyTab === 'note' ? 'active' : ''}`}
                    onClick={() => setReplyTab('note')}
                  >
                    Internal note
                  </button>
                </li>
              </ul>

              {replyTab === 'reply' ? (
                <div>
                  <select
                    className="form-select form-select-sm mb-2"
                    aria-label="Canned responses"
                    defaultValue=""
                    onChange={(e) => {
                      const text = CANNED_RESPONSES[e.target.value];
                      if (text) setReplyText(text);
                    }}
                  >
                    <option value="">Insert canned response...</option>
                    {Object.keys(CANNED_RESPONSES).map((label) => (
                      <option key={label} value={label}>
                        {label}
                      </option>
                    ))}
                  </select>
                  <textarea
                    className="form-control mb-2"
                    rows={3}
                    placeholder="Write a reply. It will be emailed to the candidate."
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                  />
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={handleSendReply}
                  >
                    <span className="material-symbols-rounded">send</span> Send reply
                  </button>
                </div>
              ) : (
                <div>
                  <textarea
                    className="form-control mb-2"
                    rows={3}
                    placeholder="Staff only. The candidate will not see this."
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                  />
                  <button
                    type="button"
                    className="btn btn-outline-primary btn-sm"
                    onClick={handleAddNote}
                  >
                    Add note
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="col-lg-4">
            <div className="card p-3">
              <h2 className="h6 fw-bold">Details</h2>
              <div className="small mb-3">
                <div className="fw-semibold">{activeTicket.name}</div>
                <div className="text-secondary">{activeTicket.email}</div>
                <div className="text-secondary">
                  {activeTicket.category}
                  {activeTicket.subCategory ? ` › ${activeTicket.subCategory}` : ''}
                </div>
              </div>

              <label className="form-label small">Status</label>
              <select
                className="form-select form-select-sm mb-2"
                value={activeTicket.status}
                onChange={(e) =>
                  updateTicket(activeTicket.reference, { status: e.target.value })
                }
              >
                {Object.keys(STATUS_BADGES).map((status) => (
                  <option key={status}>{status}</option>
                ))}
              </select>

              <label className="form-label small">Priority</label>
              <select
                className="form-select form-select-sm mb-2"
                value={activeTicket.priority}
                onChange={(e) =>
                  updateTicket(activeTicket.reference, { priority: e.target.value })
                }
              >
                {Object.keys(PRIORITY_BADGES).map((priority) => (
                  <option key={priority}>{priority}</option>
                ))}
              </select>

              <label className="form-label small">Assignee</label>
              <select
                className="form-select form-select-sm mb-2"
                value={activeTicket.assignee}
                onChange={(e) => {
                  const nextAssignee = e.target.value;
                  updateTicket(
                    activeTicket.reference,
                    { assignee: nextAssignee },
                    {
                      action: 'Reassignment',
                      target: activeTicket.reference,
                      change: `${activeTicket.assignee} → ${nextAssignee}`,
                    }
                  );
                }}
              >
                <option>Unassigned</option>
                {staff.map((member) => (
                  <option key={member.id}>{member.name}</option>
                ))}
              </select>

              <label className="form-label small">Due date</label>
              <input
                type="date"
                className="form-control form-control-sm mb-3"
                value={activeTicket.dueDate || ''}
                onChange={(e) =>
                  updateTicket(activeTicket.reference, { dueDate: e.target.value })
                }
              />

              <div className="d-grid gap-2">
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() =>
                    confirmAction(
                      'Mark as resolved?',
                      'A resolution note is required and the candidate will be emailed.',
                      'Mark resolved',
                      () => {
                        updateTicket(
                          activeTicket.reference,
                          { status: 'Resolved', isOverdue: false },
                          {
                            action: 'Status change',
                            target: activeTicket.reference,
                            change: `${activeTicket.status} → Resolved`,
                          }
                        );
                        showToast('Request marked as resolved.');
                      }
                    )
                  }
                >
                  Mark resolved
                </button>
                <button
                  type="button"
                  className="btn btn-outline-primary btn-sm"
                  onClick={() =>
                    confirmAction(
                      'Close this request?',
                      'The candidate will no longer be able to reply.',
                      'Close request',
                      () => {
                        updateTicket(
                          activeTicket.reference,
                          { status: 'Closed', isOverdue: false },
                          {
                            action: 'Status change',
                            target: activeTicket.reference,
                            change: `${activeTicket.status} → Closed`,
                          }
                        );
                        showToast('Request closed.');
                      }
                    )
                  }
                >
                  Close
                </button>
                <button
                  type="button"
                  className="btn btn-outline-primary btn-sm"
                  onClick={() =>
                    confirmAction(
                      'Reassign request?',
                      'The new assignee and candidate will be notified. This is recorded in the activity log.',
                      'Reassign',
                      () => showToast('Done. This action has been recorded in the activity log.')
                    )
                  }
                >
                  Reassign
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
        <h1 className="h4 fw-bold mb-0">Manage Tickets</h1>
        <button type="button" className="btn btn-outline-primary btn-sm" onClick={handleExport}>
          <span className="material-symbols-rounded">download</span> Export CSV
        </button>
      </div>

      <ul className="nav quick-tabs mb-3 flex-wrap gap-1">
        {QUICK_TABS.map((tab) => (
          <li key={tab} className="nav-item">
            <button
              type="button"
              className={`nav-link border-0 bg-transparent ${
                filters.quickTab === tab ? 'active' : ''
              }`}
              style={
                filters.quickTab === tab
                  ? { background: 'var(--hp-primary)', color: '#fff' }
                  : undefined
              }
              onClick={() => setFilters((prev) => ({ ...prev, quickTab: tab }))}
            >
              {tab}
            </button>
          </li>
        ))}
      </ul>

      <div className="card p-3 mb-3">
        <div className="row g-2">
          <div className="col-6 col-lg-2">
            <select
              className="form-select form-select-sm"
              aria-label="Status"
              value={filters.status}
              onChange={(e) => setFilters((prev) => ({ ...prev, status: e.target.value }))}
            >
              <option>All statuses</option>
              {Object.keys(STATUS_BADGES).map((status) => (
                <option key={status}>{status}</option>
              ))}
            </select>
          </div>

          <div className="col-6 col-lg-2">
            <select
              className="form-select form-select-sm"
              aria-label="Priority"
              value={filters.priority}
              onChange={(e) => setFilters((prev) => ({ ...prev, priority: e.target.value }))}
            >
              <option>All priorities</option>
              {Object.keys(PRIORITY_BADGES).map((priority) => (
                <option key={priority}>{priority}</option>
              ))}
            </select>
          </div>

          <div className="col-6 col-lg-2">
            <select
              className="form-select form-select-sm"
              aria-label="Category"
              value={filters.category}
              onChange={(e) => setFilters((prev) => ({ ...prev, category: e.target.value }))}
            >
              <option>All categories</option>
              {CATEGORIES.map((category) => (
                <option key={category}>{category}</option>
              ))}
            </select>
          </div>

          <div className="col-6 col-lg-2">
            <select
              className="form-select form-select-sm"
              aria-label="Assignee"
              value={filters.assignee}
              onChange={(e) => setFilters((prev) => ({ ...prev, assignee: e.target.value }))}
            >
              <option>All assignees</option>
              <option>Unassigned</option>
              {staff.map((member) => (
                <option key={member.id}>{member.name}</option>
              ))}
            </select>
          </div>

          <div className="col-6 col-lg-2">
            <select
              className="form-select form-select-sm"
              aria-label="Overdue"
              value={filters.overdue}
              onChange={(e) => setFilters((prev) => ({ ...prev, overdue: e.target.value }))}
            >
              <option>Overdue: Any</option>
              <option>Yes</option>
              <option>No</option>
            </select>
          </div>

          <div className="col-6 col-lg-2">
            <select
              className="form-select form-select-sm"
              aria-label="Date range"
              value={filters.dateRange}
              onChange={(e) => setFilters((prev) => ({ ...prev, dateRange: e.target.value }))}
            >
              <option>Any date</option>
              <option>Last 7 days</option>
              <option>Last 30 days</option>
              <option>Last 90 days</option>
              <option>Custom</option>
            </select>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="table-responsive">
          <table className="table table-hover table-stack mb-0">
            <thead>
              <tr>
                <th>
                  <input
                    className="form-check-input"
                    type="checkbox"
                    aria-label="Select all"
                    checked={
                      visibleTickets.length > 0 &&
                      selectedIds.length === visibleTickets.length
                    }
                    onChange={(e) =>
                      setSelectedIds(
                        e.target.checked ? visibleTickets.map((t) => t.reference) : []
                      )
                    }
                  />
                </th>
                <th>Reference</th>
                <th>Subject</th>
                <th>Candidate</th>
                <th>Category</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Assignee</th>
                <th>Due</th>
              </tr>
            </thead>
            <tbody>
              {visibleTickets.length === 0 ? (
                <tr>
                  <td colSpan={9}>
                    <div className="empty">
                      <span className="material-symbols-rounded">inbox</span>
                      <p className="mb-0 mt-2">No requests match your current filters.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                visibleTickets.map((ticket) => {
                  const pr = PRIORITY_BADGES[ticket.priority] || PRIORITY_BADGES.Medium;
                  const st = STATUS_BADGES[ticket.status] || STATUS_BADGES.New;
                  return (
                    <tr
                      key={ticket.reference}
                      style={{ cursor: 'pointer' }}
                      onClick={() => setSelectedRef(ticket.reference)}
                    >
                      <td onClick={(e) => e.stopPropagation()}>
                        <input
                          className="form-check-input"
                          type="checkbox"
                          checked={selectedIds.includes(ticket.reference)}
                          onChange={(e) =>
                            setSelectedIds((prev) =>
                              e.target.checked
                                ? [...prev, ticket.reference]
                                : prev.filter((id) => id !== ticket.reference)
                            )
                          }
                        />
                      </td>
                      <td data-label="Reference" className="fw-semibold">
                        {ticket.reference}
                      </td>
                      <td data-label="Subject">{ticket.subject}</td>
                      <td data-label="Candidate">{ticket.name}</td>
                      <td data-label="Category">{ticket.category}</td>
                      <td data-label="Priority">
                        <span className={`hp-badge ${pr.cls}`}>
                          <span className="material-symbols-rounded">{pr.icon}</span>
                          {ticket.priority}
                        </span>
                      </td>
                      <td data-label="Status">
                        <span className={`hp-badge ${st.cls}`}>
                          <span className="material-symbols-rounded">{st.icon}</span>
                          {ticket.status}
                        </span>
                      </td>
                      <td
                        data-label="Assignee"
                        className={ticket.assignee === 'Unassigned' ? 'text-secondary' : ''}
                      >
                        {ticket.assignee}
                      </td>
                      <td data-label="Due" className={ticket.isOverdue ? 'overdue' : ''}>
                        {ticket.isOverdue && (
                          <span className="material-symbols-rounded me-1" style={{ fontSize: 16 }}>
                            alarm
                          </span>
                        )}
                        {ticket.due}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="d-flex justify-content-between align-items-center p-3 small text-secondary">
          <span>
            Showing 1 to {visibleTickets.length} of {tickets.length}
          </span>
          <ul className="pagination pagination-sm mb-0">
            <li className="page-item disabled">
              <span className="page-link">Prev</span>
            </li>
            <li className="page-item active">
              <span
                className="page-link"
                style={{ background: 'var(--hp-primary)', borderColor: 'var(--hp-primary)' }}
              >
                1
              </span>
            </li>
            <li className="page-item disabled">
              <span className="page-link">Next</span>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
