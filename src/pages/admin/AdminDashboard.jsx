import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Chart, registerables } from 'chart.js';
import { useAuth } from '../../components/ProtectedRoute';

Chart.register(...registerables);

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { tickets, staff } = useAuth();
  const chartCanvasRef = useRef(null);

  useEffect(() => {
    const canvas = chartCanvasRef.current;
    if (!canvas) return undefined;

    const chart = new Chart(canvas, {
      type: 'line',
      data: {
        labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5', 'Week 6'],
        datasets: [
          {
            label: 'Requests',
            data: [32, 41, 38, 52, 47, 38],
            borderColor: '#153B50',
            backgroundColor: 'rgba(21,59,80,.12)',
            fill: true,
            tension: 0.35,
          },
        ],
      },
      options: {
        plugins: { legend: { display: false } },
        responsive: true,
      },
    });

    return () => chart.destroy();
  }, []);

  const attentionTickets = tickets.filter(
    (t) => t.isOverdue || t.assignee === 'Unassigned'
  );
  const activeStaffCount = staff.filter((s) => s.active).length;
  const adminCount = staff.filter((s) => s.role === 'Administrator').length;

  return (
    <section>
      <h1 className="h4 fw-bold mb-3">Administrator Dashboard</h1>

      <div className="row g-3 mb-3">
        <div className="col-6 col-xl-3">
          <div className="card p-3 kpi" onClick={() => navigate('/admin/tickets')}>
            <div className="ico">
              <span className="material-symbols-rounded">all_inbox</span>
            </div>
            <div>
              <div className="num">248</div>
              <small className="text-secondary">Total requests</small>
            </div>
          </div>
        </div>

        <div className="col-6 col-xl-3">
          <div className="card p-3 kpi" onClick={() => navigate('/admin/tickets')}>
            <div className="ico">
              <span className="material-symbols-rounded">pending_actions</span>
            </div>
            <div>
              <div className="num">64</div>
              <small className="text-secondary">Open and unresolved</small>
            </div>
          </div>
        </div>

        <div className="col-6 col-xl-3">
          <div className="card p-3 kpi" onClick={() => navigate('/admin/tickets')}>
            <div className="ico" style={{ background: '#fde1e1', color: '#a11a1a' }}>
              <span className="material-symbols-rounded">alarm</span>
            </div>
            <div>
              <div className="num">9</div>
              <small className="text-secondary">Overdue</small>
            </div>
          </div>
        </div>

        <div className="col-6 col-xl-3">
          <div className="card p-3 kpi" onClick={() => navigate('/admin/tickets')}>
            <div className="ico" style={{ background: '#dff5e6', color: '#17663a' }}>
              <span className="material-symbols-rounded">task_alt</span>
            </div>
            <div>
              <div className="num">171</div>
              <small className="text-secondary">Resolved</small>
            </div>
          </div>
        </div>

        <div className="col-6 col-xl-3">
          <div className="card p-3 kpi" onClick={() => navigate('/admin/tickets')}>
            <div className="ico" style={{ background: '#fff3d6', color: '#7a5200' }}>
              <span className="material-symbols-rounded">person_off</span>
            </div>
            <div>
              <div className="num">{tickets.filter((t) => t.assignee === 'Unassigned').length}</div>
              <small className="text-secondary">Unassigned</small>
            </div>
          </div>
        </div>

        <div className="col-6 col-xl-3">
          <div className="card p-3 kpi" onClick={() => navigate('/admin/staff')}>
            <div className="ico">
              <span className="material-symbols-rounded">groups</span>
            </div>
            <div>
              <div className="num">{activeStaffCount}</div>
              <small className="text-secondary">Active staff</small>
            </div>
          </div>
        </div>

        <div className="col-6 col-xl-3">
          <div className="card p-3 kpi" onClick={() => navigate('/admin/staff')}>
            <div className="ico">
              <span className="material-symbols-rounded">shield_person</span>
            </div>
            <div>
              <div className="num">{adminCount}</div>
              <small className="text-secondary">Administrators</small>
            </div>
          </div>
        </div>
      </div>

      <div className="row g-3">
        <div className="col-lg-8">
          <div className="card p-3">
            <h2 className="h6 fw-bold">Requests over time</h2>
            <canvas ref={chartCanvasRef} height="110" />
          </div>
        </div>

        <div className="col-lg-4">
          <div className="card p-3">
            <h2 className="h6 fw-bold">Needs attention</h2>
            <ul className="list-unstyled mb-0 small">
              {attentionTickets.map((ticket, index) => (
                <li
                  key={ticket.reference}
                  className={`d-flex justify-content-between py-2 ${
                    index < attentionTickets.length - 1 ? 'border-bottom' : ''
                  }`}
                  style={{ cursor: 'pointer' }}
                  onClick={() => navigate('/admin/tickets', { state: { selectedRef: ticket.reference } })}
                >
                  <span>{ticket.reference}</span>
                  {ticket.isOverdue ? (
                    <span className="overdue">
                      <span className="material-symbols-rounded" style={{ fontSize: 16 }}>
                        alarm
                      </span>{' '}
                      Overdue
                    </span>
                  ) : (
                    <span className="hp-badge st-new">Unassigned</span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
