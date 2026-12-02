window.HelpPointApi = (() => {
  // Set the base URL and endpoint paths when the backend is ready.
  const config = {
    baseUrl: '',
    submitPath: '/requests',
    trackPath: '/requests/track'
  };
  const sessionRequests = new Map();

  function createReference() {
    let reference;
    do {
      reference = 'HP-' + new Date().getFullYear() + '-' + Math.floor(10000 + Math.random() * 90000);
    } while (sessionRequests.has(reference));
    return reference;
  }

  async function send(path, method, body) {
    const baseUrl = config.baseUrl.replace(/\/+$/, '');
    const response = await fetch(baseUrl + path, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    if (!response.ok) {
      const error = new Error('API request failed with status ' + response.status);
      error.status = response.status;
      throw error;
    }
    return response.json();
  }

  async function submitRequest(request) {
    if (!config.baseUrl) {
      const savedRequest = { ...request, reference: createReference() };
      sessionRequests.set(savedRequest.reference, savedRequest);
      return savedRequest;
    }

    const result = await send(config.submitPath, 'POST', request);
    if (!result || typeof result.reference !== 'string' || !result.reference.trim()) {
      throw new Error('Submit response must include a reference string');
    }
    return { ...request, ...result };
  }

  async function trackRequest(reference, email) {
    if (!config.baseUrl) {
      const request = sessionRequests.get(reference);
      return request && request.email.toLowerCase() === email.toLowerCase() ? request : null;
    }

    try {
      const request = await send(config.trackPath, 'POST', { reference, email });
      const requiredFields = ['reference', 'name', 'email', 'subject', 'description', 'category', 'urgency'];
      if (!request || requiredFields.some(field => typeof request[field] !== 'string')) {
        throw new Error('Track response is missing required request details');
      }
      return request;
    } catch (error) {
      if (error.status === 404) return null;
      throw error;
    }
  }

  return {
    submitRequest,
    trackRequest,
    isConfigured: () => Boolean(config.baseUrl)
  };
})();
