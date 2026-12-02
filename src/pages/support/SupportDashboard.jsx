import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../components/ProtectedRoute';
import { PRIORITY_BADGES } from '../../services/api';

export default function SupportDashboard() {
  const navigate = useNavigate();
  const { user, tickets } = useAuth();

  const myTickets = tickets.filter((t) => t.assignee === (user?.name || 'Lerato Nkosi'));
  const queueTickets = myTickets.length > 0 ? myTickets : tickets.slice(0, 3);

  return (
    <section>
      <h1 className="h4 fw-bold mb-1">Support Team Dashboard</h1>
      <p className="text-secondary mb-3">
        A summary of your assigned requests and workload.
      </p>

      <div className="row g-3 mb-3">
        <div className="col-6 col-xl-3">
          <div className="card p-3 kpi" onClick={() => navigate('/support/tickets')}>
            <div className="ico">
              <span className="material-symbols-rounded">inbox</span>
            </div>
            <div>
              <div className="num">14</div>
              <small className="text-secondary">My open requests</small>
            </div>
          </div>
        </div>

        <div className="col-6 col-xl-3">
          <div className="card p-3 kpi" onClick={() => navigate('/support/tickets')}>
            <div className="ico">
              <span className="material-symbols-rounded">schedule</span>
            </div>
            <div>
              <div className="num">5</div>
              <small className="text-secondary">Due soon</small>
            </div>
          </div>
        </div>

        <div className="col-6 col-xl-3">
          <div className="card p-3 kpi" onClick={() => navigate('/support/tickets')}>
            <div className="ico" style={{ background: '#fde1e1', color: '#a11a1a' }}>
              <span className="material-symbols-rounded">alarm</span>
            </div>
            <div>
              <div className="num">2</div>
              <small className="text-secondary">Overdue</small>
            </div>
          </div>
        </div>

        <div className="col-6 col-xl-3">
          <div className="card p-3 kpi">
            <div className="ico" style={{ background: '#dff5e6', color: '#17663a' }}>
              <span className="material-symbols-rounded">task_alt</span>
            </div>
            <div>
              <div className="num">9</div>
              <small className="text-secondary">Resolved this week</small>
            </div>
          </div>
        </div>
      </div>

      <div className="row g-3">
        <div className="col-lg-8">
          <div className="card p-3">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <h2 className="h6 fw-bold mb-0">My queue</h2>
              <button
                type="button"
                className="btn btn-outline-primary btn-sm"
                onClick={() => navigate('/support/tickets')}
              >
                View requests
              </button>
            </div>

            {queueTickets.map((ticket, index) => {
              const badge = PRIORITY_BADGES[ticket.priority] || PRIORITY_BADGES.Medium;
              return (
                <div
                  key={ticket.reference}
                  className={`d-flex justify-content-between align-items-center gap-2 py-2 ${
                    index < queueTickets.length - 1 ? 'border-bottom' : ''
                  }`}
                  style={{ cursor: 'pointer' }}
                  onClick={() =>
                    navigate('/support/tickets', { state: { selectedRef: ticket.reference } })
                  }
                >
                  <div>
                    <strong className="d-block">{ticket.reference}</strong>
                    <span className="small text-secondary">{ticket.subject}</span>
                  </div>
                  <span className={`hp-badge ${badge.cls}`}>{ticket.priority}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="col-lg-4">
          <div className="card p-3 h-100">
            <h2 className="h6 fw-bold">Workload</h2>
            <div className="d-flex justify-content-between small mb-1">
              <span>Assigned capacity</span>
              <strong>70%</strong>
            </div>
            <div
              className="progress mb-3"
              role="progressbar"
              aria-label="Assigned capacity"
              aria-valuenow={70}
              aria-valuemin={0}
              aria-valuemax={100}
              style={{ height: 8 }}
            >
              <div
                className="progress-bar"
                style={{ width: '70%', background: 'var(--hp-primary)' }}
              />
            </div>
            <p className="small text-secondary mb-0">
              Prioritize overdue requests and those due soon.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
