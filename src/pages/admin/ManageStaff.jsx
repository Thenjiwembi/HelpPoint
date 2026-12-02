import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../components/ProtectedRoute';

const PERMISSIONS = [
  { key: 'viewAssigned', label: 'View assigned requests', defaultAgent: true },
  { key: 'replyCandidates', label: 'Reply to candidates', defaultAgent: true },
  { key: 'viewAllReassign', label: 'View all requests and reassign', defaultAgent: false },
  { key: 'manageUsersCats', label: 'Manage users and categories', defaultAgent: false },
  { key: 'viewReportsLog', label: 'View reports and activity log', defaultAgent: false },
];

export default function ManageStaff() {
  const navigate = useNavigate();
  const {
    staff,
    setStaff,
    categories,
    setCategories,
    confirmAction,
    showToast,
    addActivity,
  } = useAuth();

  const [tab, setTab] = useState('team');
  const [userSearch, setUserSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All roles');
  const [statusFilter, setStatusFilter] = useState('All statuses');

  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('Support Agent');

  const [showCatModal, setShowCatModal] = useState(false);
  const [editingCatId, setEditingCatId] = useState(null);
  const [catName, setCatName] = useState('');

  const [agentPerms, setAgentPerms] = useState(
    Object.fromEntries(PERMISSIONS.map((p) => [p.key, p.defaultAgent]))
  );

  const filteredStaff = staff.filter((member) => {
    const q = userSearch.trim().toLowerCase();
    if (q && !`${member.name} ${member.email}`.toLowerCase().includes(q)) return false;
    if (roleFilter !== 'All roles' && member.role !== roleFilter) return false;
    if (statusFilter === 'Active' && !member.active) return false;
    if (statusFilter === 'Inactive' && member.active) return false;
    return true;
  });

  const handleInviteSubmit = (e) => {
    e.preventDefault();
    if (!inviteEmail.trim()) return;
    const rawName = inviteEmail.split('@')[0].replace(/[._]/g, ' ');
    const formattedName = rawName
      .split(' ')
      .filter(Boolean)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ');

    setStaff((prev) => [
      ...prev,
      {
        id: 'u-' + Date.now(),
        name: formattedName || inviteEmail,
        email: inviteEmail.trim(),
        role: inviteRole,
        active: true,
        openCount: 0,
        overdueCount: 0,
        resolvedWeek: 0,
        capacity: 0,
      },
    ]);
    addActivity({
      action: 'User invited',
      target: inviteEmail.trim(),
      change: `Invited as ${inviteRole}`,
    });
    setInviteEmail('');
    setShowInviteModal(false);
    showToast('Invitation sent.');
  };

  const handleSaveCategory = (e) => {
    e.preventDefault();
    if (!catName.trim()) return;
    if (editingCatId) {
      setCategories((prev) =>
        prev.map((c) => (c.id === editingCatId ? { ...c, name: catName.trim() } : c))
      );
      addActivity({
        action: 'Category change',
        target: catName.trim(),
        change: 'Category renamed',
      });
    } else {
      setCategories((prev) => [
        ...prev,
        { id: 'c-' + Date.now(), name: catName.trim(), openCount: 0, active: true },
      ]);
      addActivity({
        action: 'Category change',
        target: catName.trim(),
        change: 'Category created',
      });
    }
    setShowCatModal(false);
    setEditingCatId(null);
    setCatName('');
    showToast('Category saved.');
  };

  return (
    <section>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
        <h1 className="h4 fw-bold mb-0">Manage Staff</h1>
        {tab === 'users' && (
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => setShowInviteModal(true)}
          >
            <span className="material-symbols-rounded">person_add</span> Invite user
          </button>
        )}
        {tab === 'categories' && (
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => {
              setEditingCatId(null);
              setCatName('');
              setShowCatModal(true);
            }}
          >
            <span className="material-symbols-rounded">add</span> New category
          </button>
        )}
      </div>

      <ul className="nav quick-tabs mb-3 flex-wrap gap-1">
        {[
          { id: 'team', label: 'Team and Workload' },
          { id: 'users', label: 'Users' },
          { id: 'categories', label: 'Categories' },
          { id: 'roles', label: 'Roles and Permissions' },
        ].map((item) => (
          <li key={item.id} className="nav-item">
            <button
              type="button"
              className={`nav-link border-0 bg-transparent ${tab === item.id ? 'active' : ''}`}
              style={
                tab === item.id
                  ? { background: 'var(--hp-primary)', color: '#fff' }
                  : undefined
              }
              onClick={() => setTab(item.id)}
            >
              {item.label}
            </button>
          </li>
        ))}
      </ul>

      {tab === 'team' && (
        <div className="row g-3">
          {staff.map((member) => (
            <div key={member.id} className="col-md-6 col-xl-4">
              <div className="card p-3">
                <div className="d-flex justify-content-between">
                  <strong>{member.name}</strong>
                  <span className="small text-secondary">
                    {member.role === 'Administrator' ? 'Admin' : 'Agent'}
                  </span>
                </div>
                <div className="row text-center my-3 small">
                  <div className="col">
                    <div className="fw-bold fs-5">{member.openCount}</div>Open
                  </div>
                  <div className="col">
                    <div className="fw-bold fs-5 overdue">{member.overdueCount}</div>Overdue
                  </div>
                  <div className="col">
                    <div className="fw-bold fs-5">{member.resolvedWeek}</div>Resolved (wk)
                  </div>
                </div>
                <div className="small text-secondary mb-1">Capacity {member.capacity}%</div>
                <div className="progress mb-3" style={{ height: 8 }}>
                  <div
                    className={`progress-bar ${member.capacity >= 90 ? 'bg-danger' : ''}`}
                    style={{
                      width: `${member.capacity}%`,
                      background: member.capacity >= 90 ? undefined : 'var(--hp-primary)',
                    }}
                  />
                </div>
                <button
                  type="button"
                  className="btn btn-outline-primary btn-sm"
                  onClick={() => navigate('/admin/tickets')}
                >
                  View requests
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'users' && (
        <>
          <div className="card p-3 mb-3">
            <div className="row g-2">
              <div className="col-md-6">
                <input
                  className="form-control form-control-sm"
                  placeholder="Search name or email"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                />
              </div>
              <div className="col-6 col-md-3">
                <select
                  className="form-select form-select-sm"
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                >
                  <option>All roles</option>
                  <option>Administrator</option>
                  <option>Support Agent</option>
                </select>
              </div>
              <div className="col-6 col-md-3">
                <select
                  className="form-select form-select-sm"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option>All statuses</option>
                  <option>Active</option>
                  <option>Inactive</option>
                </select>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="table-responsive">
              <table className="table table-stack mb-0">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStaff.map((member) => (
                    <tr key={member.id}>
                      <td data-label="Name" className="fw-semibold">
                        {member.name}
                      </td>
                      <td data-label="Email">{member.email}</td>
                      <td data-label="Role">
                        <select
                          className="form-select form-select-sm"
                          style={{ maxWidth: 180 }}
                          value={member.role}
                          onChange={(e) => {
                            const nextRole = e.target.value;
                            confirmAction(
                              'Change role?',
                              'This changes what this user can access and is recorded in the activity log.',
                              'Change role',
                              () => {
                                setStaff((prev) =>
                                  prev.map((s) =>
                                    s.id === member.id ? { ...s, role: nextRole } : s
                                  )
                                );
                                addActivity({
                                  action: 'Role change',
                                  target: member.name,
                                  change: `${member.role} → ${nextRole}`,
                                });
                                showToast('Done. This action has been recorded in the activity log.');
                              }
                            );
                          }}
                        >
                          <option>Support Agent</option>
                          <option>Administrator</option>
                        </select>
                      </td>
                      <td data-label="Status">
                        <div className="form-check form-switch">
                          <input
                            className="form-check-input"
                            type="checkbox"
                            checked={member.active}
                            aria-label="Active"
                            onChange={(e) => {
                              const nextActive = e.target.checked;
                              confirmAction(
                                'Update account status?',
                                'Deactivated users cannot sign in. Their open requests will need reassigning.',
                                'Confirm',
                                () => {
                                  setStaff((prev) =>
                                    prev.map((s) =>
                                      s.id === member.id ? { ...s, active: nextActive } : s
                                    )
                                  );
                                  addActivity({
                                    action: 'Deactivation',
                                    target: member.name,
                                    change: nextActive ? 'Activated' : 'Deactivated',
                                  });
                                  showToast('Done. This action has been recorded in the activity log.');
                                }
                              );
                            }}
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {tab === 'categories' && (
        <div className="card">
          <div className="table-responsive">
            <table className="table table-stack mb-0">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>In use</th>
                  <th>Active</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {categories.map((cat) => (
                  <tr key={cat.id}>
                    <td data-label="Category" className="fw-semibold">
                      {cat.name}
                    </td>
                    <td data-label="In use">{cat.openCount} open</td>
                    <td data-label="Active">
                      <div className="form-check form-switch">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          checked={cat.active}
                          onChange={(e) => {
                            const nextActive = e.target.checked;
                            confirmAction(
                              nextActive ? 'Activate category?' : 'Deactivate category?',
                              `${cat.openCount} requests are open in this category. ${
                                nextActive
                                  ? 'It will appear on the candidate form.'
                                  : 'It will no longer appear on the candidate form.'
                              }`,
                              nextActive ? 'Activate' : 'Deactivate',
                              () => {
                                setCategories((prev) =>
                                  prev.map((c) =>
                                    c.id === cat.id ? { ...c, active: nextActive } : c
                                  )
                                );
                                addActivity({
                                  action: 'Category change',
                                  target: cat.name,
                                  change: nextActive ? 'Activated' : 'Deactivated',
                                });
                                showToast('Done. This action has been recorded in the activity log.');
                              }
                            );
                          }}
                        />
                      </div>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-primary"
                        onClick={() => {
                          setEditingCatId(cat.id);
                          setCatName(cat.name);
                          setShowCatModal(true);
                        }}
                      >
                        <span className="material-symbols-rounded">edit</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'roles' && (
        <div className="card">
          <div className="table-responsive">
            <table className="table mb-0">
              <thead>
                <tr>
                  <th>Permission</th>
                  <th className="text-center">Support Agent</th>
                  <th className="text-center">Administrator</th>
                </tr>
              </thead>
              <tbody>
                {PERMISSIONS.map((perm) => (
                  <tr key={perm.key}>
                    <td>{perm.label}</td>
                    <td className="text-center">
                      <div className="form-check form-switch d-inline-block">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          checked={agentPerms[perm.key]}
                          onChange={(e) => {
                            const nextVal = e.target.checked;
                            confirmAction(
                              'Change permission?',
                              'This is recorded in the activity log.',
                              'Confirm',
                              () => {
                                setAgentPerms((prev) => ({ ...prev, [perm.key]: nextVal }));
                                addActivity({
                                  action: 'Permission change',
                                  target: 'Support Agent',
                                  change: `${perm.label}: ${nextVal ? 'Enabled' : 'Disabled'}`,
                                });
                                showToast('Done. This action has been recorded in the activity log.');
                              }
                            );
                          }}
                        />
                      </div>
                    </td>
                    <td className="text-center">
                      <div className="form-check form-switch d-inline-block">
                        <input className="form-check-input" type="checkbox" checked disabled />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="p-3 small text-secondary">
            Administrator permissions are locked so the last administrator cannot be removed.
          </div>
        </div>
      )}

      {showInviteModal && (
        <div
          className="modal fade show d-block"
          style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
          tabIndex={-1}
          role="dialog"
        >
          <div className="modal-dialog modal-dialog-centered">
            <form className="modal-content" style={{ borderRadius: 14 }} onSubmit={handleInviteSubmit}>
              <div className="modal-header border-0 pb-0">
                <h2 className="modal-title h5 fw-bold">Invite user</h2>
                <button
                  type="button"
                  className="btn-close"
                  aria-label="Close"
                  onClick={() => setShowInviteModal(false)}
                />
              </div>
              <div className="modal-body">
                <label className="form-label">Email</label>
                <input
                  className="form-control mb-3"
                  type="email"
                  required
                  placeholder="name@organisation.com"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                />
                <label className="form-label">Role</label>
                <select
                  className="form-select"
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value)}
                >
                  <option>Support Agent</option>
                  <option>Administrator</option>
                </select>
              </div>
              <div className="modal-footer border-0">
                <button
                  type="button"
                  className="btn btn-light"
                  onClick={() => setShowInviteModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Send invite
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showCatModal && (
        <div
          className="modal fade show d-block"
          style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
          tabIndex={-1}
          role="dialog"
        >
          <div className="modal-dialog modal-dialog-centered">
            <form className="modal-content" style={{ borderRadius: 14 }} onSubmit={handleSaveCategory}>
              <div className="modal-header border-0 pb-0">
                <h2 className="modal-title h5 fw-bold">Category</h2>
                <button
                  type="button"
                  className="btn-close"
                  aria-label="Close"
                  onClick={() => setShowCatModal(false)}
                />
              </div>
              <div className="modal-body">
                <label className="form-label">Category name</label>
                <input
                  className="form-control mb-3"
                  required
                  placeholder="e.g. Quiz"
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                />
              </div>
              <div className="modal-footer border-0">
                <button
                  type="button"
                  className="btn btn-light"
                  onClick={() => setShowCatModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
