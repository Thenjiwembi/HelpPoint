import { useEffect, useRef, useState } from 'react';
import { Chart, registerables } from 'chart.js';
import { CATEGORIES, downloadCsv } from '../../services/api';
import { useAuth } from '../../components/ProtectedRoute';

Chart.register(...registerables);

export default function Reports() {
  const { activityLog, staff, showToast } = useAuth();
  const [tab, setTab] = useState('analytics');
  const [actorFilter, setActorFilter] = useState('All actors');
  const [actionFilter, setActionFilter] = useState('All actions');
  const [dateFilter, setDateFilter] = useState('Any date');

  const catChartRef = useRef(null);
  const priChartRef = useRef(null);

  useEffect(() => {
    if (tab !== 'analytics') return undefined;

    const catCanvas = catChartRef.current;
    const priCanvas = priChartRef.current;
    const instances = [];

    if (catCanvas) {
      instances.push(
        new Chart(catCanvas, {
          type: 'bar',
          data: {
            labels: CATEGORIES,
            datasets: [
              {
                label: 'Requests',
                data: [68, 52, 44, 30, 34, 20],
                backgroundColor: '#153B50',
                borderRadius: 6,
              },
            ],
          },
          options: {
            plugins: { legend: { display: false } },
            responsive: true,
          },
        })
      );
    }

    if (priCanvas) {
      instances.push(
        new Chart(priCanvas, {
          type: 'doughnut',
          data: {
            labels: ['Low', 'Medium', 'High', 'Urgent'],
            datasets: [
              {
                data: [40, 95, 80, 33],
                backgroundColor: ['#adb5bd', '#5b97b5', '#f59e42', '#d92d20'],
              },
            ],
          },
          options: {
            responsive: true,
            plugins: { legend: { position: 'bottom' } },
          },
        })
      );
    }

    return () => {
      instances.forEach((chart) => chart.destroy());
    };
  }, [tab]);

  const filteredActivity = activityLog.filter((item) => {
    if (actorFilter !== 'All actors' && item.actor !== actorFilter) return false;
    if (actionFilter !== 'All actions' && item.action !== actionFilter) return false;
    return true;
  });

  const handleExportReport = () => {
    downloadCsv(
      'helppoint-report.csv',
      ['Category', 'Requests'],
      CATEGORIES.map((category, idx) => [category, [68, 52, 44, 30, 34, 20][idx] || 0])
    );
    showToast('Report CSV exported.');
  };

  return (
    <section>
      <div className="d-flex justify-content-between flex-wrap gap-2 mb-3">
        <h1 className="h4 fw-bold mb-0">Reports and Analytics</h1>
        <button type="button" className="btn btn-outline-primary btn-sm" onClick={handleExportReport}>
          <span className="material-symbols-rounded">download</span> Export CSV
        </button>
      </div>

      <ul className="nav quick-tabs mb-3 flex-wrap gap-1">
        <li className="nav-item">
          <button
            type="button"
            className={`nav-link border-0 bg-transparent ${tab === 'analytics' ? 'active' : ''}`}
            style={
              tab === 'analytics'
                ? { background: 'var(--hp-primary)', color: '#fff' }
                : undefined
            }
            onClick={() => setTab('analytics')}
          >
            Analytics
          </button>
        </li>
        <li className="nav-item">
          <button
            type="button"
            className={`nav-link border-0 bg-transparent ${tab === 'activity' ? 'active' : ''}`}
            style={
              tab === 'activity'
                ? { background: 'var(--hp-primary)', color: '#fff' }
                : undefined
            }
            onClick={() => setTab('activity')}
          >
            Activity Log
          </button>
        </li>
      </ul>

      {tab === 'analytics' ? (
        <>
          <div className="card p-3 mb-3">
            <div className="row g-2">
              <div className="col-6 col-md-3">
                <select className="form-select form-select-sm" defaultValue="Last 30 days">
                  <option>Last 7 days</option>
                  <option>Last 30 days</option>
                  <option>Last 90 days</option>
                  <option>Custom</option>
                </select>
              </div>
              <div className="col-6 col-md-3">
                <select className="form-select form-select-sm">
                  <option>All categories</option>
                  {CATEGORIES.map((category) => (
                    <option key={category}>{category}</option>
                  ))}
                </select>
              </div>
              <div className="col-6 col-md-3">
                <select className="form-select form-select-sm">
                  <option>All priorities</option>
                  <option>Low</option>
                  <option>Medium</option>
                  <option>High</option>
                  <option>Urgent</option>
                </select>
              </div>
              <div className="col-6 col-md-3">
                <select className="form-select form-select-sm">
                  <option>All assignees</option>
                  {staff.map((member) => (
                    <option key={member.id}>{member.name}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="row g-3 mb-3">
            <div className="col-6 col-lg-3">
              <div className="card p-3">
                <small className="text-secondary">Resolution rate</small>
                <div className="fs-3 fw-bold">78%</div>
              </div>
            </div>
            <div className="col-6 col-lg-3">
              <div className="card p-3">
                <small className="text-secondary">Avg. first response</small>
                <div className="fs-3 fw-bold">3h 20m</div>
              </div>
            </div>
            <div className="col-6 col-lg-3">
              <div className="card p-3">
                <small className="text-secondary">Avg. resolution time</small>
                <div className="fs-3 fw-bold">1.8 days</div>
              </div>
            </div>
            <div className="col-6 col-lg-3">
              <div className="card p-3">
                <small className="text-secondary">Requests</small>
                <div className="fs-3 fw-bold">248</div>
              </div>
            </div>
          </div>

          <div className="row g-3">
            <div className="col-lg-7">
              <div className="card p-3">
                <h2 className="h6 fw-bold">By category</h2>
                <canvas ref={catChartRef} height="120" />
              </div>
            </div>
            <div className="col-lg-5">
              <div className="card p-3">
                <h2 className="h6 fw-bold">By priority</h2>
                <canvas ref={priChartRef} height="170" />
              </div>
            </div>
          </div>
        </>
      ) : (
        <>
          <div className="card p-3 mb-3">
            <div className="row g-2">
              <div className="col-md-4">
                <select
                  className="form-select form-select-sm"
                  value={actorFilter}
                  onChange={(e) => setActorFilter(e.target.value)}
                >
                  <option>All actors</option>
                  <option>Thabo Mokoena</option>
                </select>
              </div>
              <div className="col-md-4">
                <select
                  className="form-select form-select-sm"
                  value={actionFilter}
                  onChange={(e) => setActionFilter(e.target.value)}
                >
                  <option>All actions</option>
                  <option>Role change</option>
                  <option>Permission change</option>
                  <option>Deactivation</option>
                  <option>Reassignment</option>
                  <option>Category change</option>
                  <option>Status change</option>
                </select>
              </div>
              <div className="col-md-4">
                <select
                  className="form-select form-select-sm"
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                >
                  <option>Any date</option>
                  <option>Last 7 days</option>
                  <option>Last 30 days</option>
                </select>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="table-responsive">
              <table className="table table-stack mb-0">
                <thead>
                  <tr>
                    <th>When</th>
                    <th>Actor</th>
                    <th>Action</th>
                    <th>Target</th>
                    <th>Change</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredActivity.map((entry) => (
                    <tr key={entry.id}>
                      <td data-label="When">{entry.when}</td>
                      <td data-label="Actor">{entry.actor}</td>
                      <td data-label="Action">{entry.action}</td>
                      <td data-label="Target">{entry.target}</td>
                      <td data-label="Change">{entry.change}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
