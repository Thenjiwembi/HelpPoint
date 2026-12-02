// Set VITE_API_BASE_URL (or config.baseUrl) when the backend is ready.
const config = {
  baseUrl: import.meta.env.VITE_API_BASE_URL || '',
  submitPath: '/requests',
  trackPath: '/requests/track',
};

const sessionRequests = new Map();

export const CATEGORIES = [
  'Registration and Enrolment',
  'Course Content and Materials',
  'Technical Support',
  'Quiz',
];

export const URGENCY_HELP = {
  low: 'Not time-sensitive.',
  normal: 'A reply within 3 working days is fine.',
  high: 'Time-sensitive, needs a reply within a day.',
  urgent: 'Needs immediate attention (e.g. exam within 48 hours).',
};

export const STATUS_BADGES = {
  New: { cls: 'st-new', icon: 'fiber_new' },
  Open: { cls: 'st-open', icon: 'folder_open' },
  'In Progress': { cls: 'st-prog', icon: 'autorenew' },
  'Waiting on Candidate': { cls: 'st-wait', icon: 'hourglass_top' },
  Resolved: { cls: 'st-res', icon: 'task_alt' },
  Closed: { cls: 'st-closed', icon: 'lock' },
};

export const PRIORITY_BADGES = {
  Low: { cls: 'pr-low', icon: 'keyboard_arrow_down' },
  Medium: { cls: 'pr-med', icon: 'remove' },
  High: { cls: 'pr-high', icon: 'keyboard_double_arrow_up' },
  Urgent: { cls: 'pr-urg', icon: 'priority_high' },
};

export const CANNED_RESPONSES = {
  'Request received':
    'Thank you for contacting HelpPoint. We have received your request and are reviewing it.',
  'Need more information':
    'Could you please share any additional details or supporting documents so we can assist you further?',
  'Issue resolved':
    'Your request has now been resolved. Please let us know if you need any further assistance.',
};

export function filterTickets(tickets, filters, searchQuery = '', currentUserName = '') {
  const q = searchQuery.trim().toLowerCase();
  return tickets.filter((ticket) => {
    if (filters.quickTab === 'Unassigned' && ticket.assignee !== 'Unassigned') return false;
    if (filters.quickTab === 'Overdue' && !ticket.isOverdue) return false;
    if (filters.quickTab === 'My requests' && ticket.assignee !== currentUserName) return false;
    if (
      filters.quickTab === 'Waiting on candidate' &&
      ticket.status !== 'Waiting on Candidate'
    ) {
      return false;
    }
    if (filters.status !== 'All statuses' && ticket.status !== filters.status) return false;
    if (filters.priority !== 'All priorities' && ticket.priority !== filters.priority) return false;
    if (filters.category !== 'All categories' && ticket.category !== filters.category) return false;
    if (filters.assignee !== 'All assignees' && ticket.assignee !== filters.assignee) return false;
    if (filters.overdue === 'Yes' && !ticket.isOverdue) return false;
    if (filters.overdue === 'No' && ticket.isOverdue) return false;
    if (q) {
      const haystack = `${ticket.reference} ${ticket.subject} ${ticket.name} ${ticket.email}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
}

export function downloadCsv(filename, headers, rows) {
  const escape = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
  const csv = [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export const INITIAL_TICKETS = [
  {
    reference: 'HP-2026-00123',
    subject: 'Exam clashes with my work shift',
    name: 'Naledi Dlamini',
    email: 'naledi@email.com',
    category: 'Exams and Results',
    subCategory: 'Exam date or venue change',
    priority: 'High',
    status: 'In Progress',
    assignee: 'Lerato Nkosi',
    due: 'Tomorrow',
    dueDate: '2026-12-02',
    isOverdue: false,
    messages: [
      {
        id: 'm1',
        author: 'Naledi Dlamini (candidate)',
        timestamp: 'Yesterday, 14:05',
        type: 'candidate',
        body: "I was given an exam date that overlaps with a shift I can't move. Can it be rescheduled?",
      },
      {
        id: 'm2',
        author: 'Internal note, Lerato Nkosi',
        timestamp: 'Today, 09:10',
        type: 'internal',
        body: 'Checked with the exams office. Alternative date possible on the 14th.',
      },
      {
        id: 'm3',
        author: 'Lerato Nkosi (public reply)',
        timestamp: 'Today, 10:42',
        type: 'public',
        emailed: true,
        body: "Hi Naledi, we've asked the exams office about alternative dates.",
      },
    ],
  },
  {
    reference: 'HP-2026-00087',
    subject: 'Refund not received',
    name: 'Jabu Mthembu',
    email: 'jabu@email.com',
    category: 'Payments and Fees',
    subCategory: 'Fee refund enquiry',
    priority: 'Urgent',
    status: 'Open',
    assignee: 'Sipho Dube',
    due: '2 days overdue',
    dueDate: '2026-11-29',
    isOverdue: true,
    messages: [
      {
        id: 'm4',
        author: 'Jabu Mthembu (candidate)',
        timestamp: '3 days ago, 11:20',
        type: 'candidate',
        body: 'I withdrew from the module two weeks ago and have not yet received my fee refund.',
      },
    ],
  },
  {
    reference: 'HP-2026-00121',
    subject: 'Cannot log in to the platform',
    name: 'Karabo Sithole',
    email: 'karabo@email.com',
    category: 'Technical Support',
    subCategory: 'Account access',
    priority: 'Medium',
    status: 'New',
    assignee: 'Unassigned',
    due: '3 days',
    dueDate: '2026-12-04',
    isOverdue: false,
    messages: [
      {
        id: 'm5',
        author: 'Karabo Sithole (candidate)',
        timestamp: 'Today, 08:15',
        type: 'candidate',
        body: 'Every time I reset my password I get an invalid token error on the portal.',
      },
    ],
  },
  {
    reference: 'HP-2026-00119',
    subject: 'Missing study guide PDF for Module 4',
    name: 'Zanele Khumalo',
    email: 'zanele@email.com',
    category: 'Course Content and Materials',
    subCategory: 'Downloads',
    priority: 'Low',
    status: 'New',
    assignee: 'Unassigned',
    due: '4 days',
    dueDate: '2026-12-05',
    isOverdue: false,
    messages: [
      {
        id: 'm6',
        author: 'Zanele Khumalo (candidate)',
        timestamp: 'Today, 07:45',
        type: 'candidate',
        body: 'The Module 4 study guide link returns a 404 page.',
      },
    ],
  },
];

export const INITIAL_STAFF = [
  {
    id: 'u1',
    name: 'Lerato Nkosi',
    email: 'lerato@helppoint.org',
    role: 'Support Agent',
    active: true,
    openCount: 14,
    overdueCount: 2,
    resolvedWeek: 9,
    capacity: 70,
  },
  {
    id: 'u2',
    name: 'Sipho Dube',
    email: 'sipho@helppoint.org',
    role: 'Support Agent',
    active: true,
    openCount: 19,
    overdueCount: 5,
    resolvedWeek: 6,
    capacity: 95,
  },
  {
    id: 'u3',
    name: 'Aisha Patel',
    email: 'aisha@helppoint.org',
    role: 'Administrator',
    active: true,
    openCount: 8,
    overdueCount: 0,
    resolvedWeek: 11,
    capacity: 45,
  },
  {
    id: 'u4',
    name: 'Thabo Mokoena',
    email: 'thabo@helppoint.org',
    role: 'Administrator',
    active: true,
    openCount: 4,
    overdueCount: 0,
    resolvedWeek: 7,
    capacity: 30,
  },
];

export const INITIAL_CATEGORIES = [
  { id: 'c1', name: 'Registration and Enrolment', openCount: 9, active: true },
  { id: 'c2', name: 'Course Content and Materials', openCount: 5, active: true },
  { id: 'c3', name: 'Technical Support', openCount: 14, active: true },
  { id: 'c4', name: 'Quiz', openCount: 0, active: true },
];

export const INITIAL_ACTIVITY = [
  {
    id: 'a1',
    when: 'Today 09:14',
    actor: 'Thabo Mokoena',
    action: 'Role change',
    target: 'Aisha Patel',
    change: 'Support Agent → Administrator',
  },
  {
    id: 'a2',
    when: 'Yesterday 16:02',
    actor: 'Thabo Mokoena',
    action: 'Reassignment',
    target: 'HP-2026-00087',
    change: 'Lerato Nkosi → Sipho Dube',
  },
];

function createReference() {
  let reference;
  do {
    reference =
      'HP-' +
      new Date().getFullYear() +
      '-' +
      Math.floor(10000 + Math.random() * 90000);
  } while (sessionRequests.has(reference));
  return reference;
}

async function send(path, method, body) {
  const baseUrl = config.baseUrl.replace(/\/+$/, '');
  const response = await fetch(baseUrl + path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    const error = new Error('API request failed with status ' + response.status);
    error.status = response.status;
    throw error;
  }
  return response.json();
}

export async function submitRequest(request) {
  if (!config.baseUrl) {
    const savedRequest = {
      ...request,
      reference: createReference(),
      status: 'Received',
    };
    sessionRequests.set(savedRequest.reference, savedRequest);
    return savedRequest;
  }

  const result = await send(config.submitPath, 'POST', request);
  if (!result || typeof result.reference !== 'string' || !result.reference.trim()) {
    throw new Error('Submit response must include a reference string');
  }
  return { ...request, ...result };
}

export async function trackRequest(reference, email) {
  if (!config.baseUrl) {
    const request = sessionRequests.get(reference);
    if (request && request.email.toLowerCase() === email.toLowerCase()) {
      return request;
    }
    const seeded = INITIAL_TICKETS.find(
      (t) =>
        t.reference.toUpperCase() === reference.toUpperCase() &&
        t.email.toLowerCase() === email.toLowerCase()
    );
    if (seeded) {
      return {
        reference: seeded.reference,
        name: seeded.name,
        email: seeded.email,
        subject: seeded.subject,
        description: seeded.messages[0]?.body || '',
        category: seeded.category,
        urgency: seeded.priority.toLowerCase(),
        status: seeded.status,
      };
    }
    return null;
  }

  try {
    const request = await send(config.trackPath, 'POST', { reference, email });
    const requiredFields = [
      'reference',
      'name',
      'email',
      'subject',
      'description',
      'category',
      'urgency',
    ];
    if (!request || requiredFields.some((field) => typeof request[field] !== 'string')) {
      throw new Error('Track response is missing required request details');
    }
    return request;
  } catch (error) {
    if (error.status === 404) return null;
    throw error;
  }
}

export function isConfigured() {
  return Boolean(config.baseUrl);
}

export const HelpPointApi = {
  submitRequest,
  trackRequest,
  isConfigured,
};

export default HelpPointApi;
