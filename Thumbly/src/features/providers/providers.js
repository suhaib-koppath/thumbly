import api from "../../lib/axios";

const SERVICE_PROVIDERS = "/service-providers";

// Create a new service provider
export const createServiceProvider = async ({ data }) => {
  const response = await api.post(`${SERVICE_PROVIDERS}`, data);
  return response.data;
};

// Retrieve all service providers with pagination
export const getAllServiceProviders = async ({
  page = 1,
  limit = 10,
  status = null,
  serviceId = null,
  locationId = null,
  search = null,
} = {}) => {
  let cleanedParams = {};
  if (status && status.trim() && status !== "all") {
    cleanedParams.status = status.trim();
  }
  if (page) {
    cleanedParams.page = page;
  }
  if (limit) {
    cleanedParams.limit = limit;
  }
  if (serviceId && serviceId.trim()) {
    cleanedParams.serviceId = serviceId.trim();
  }
  if (locationId && locationId.trim()) {
    cleanedParams.locationId = locationId.trim();
  }
  if (search && search.trim()) {
    cleanedParams.search = search.trim();
  }

  const response = await api.get(`${SERVICE_PROVIDERS}`, {
    params: cleanedParams,
  });
  return response.data;
};

// Retrieve a service provider by ID
export const getServiceProviderById = async (id) => {
  const response = await api.get(`${SERVICE_PROVIDERS}/${id}`);
  return response.data;
};

// Retrieve providers by service ID with pagination
export const getServiceProvidersByService = async ({
  serviceId,
  page = 1,
  limit = 10,
}) => {
  const response = await api.get(`${SERVICE_PROVIDERS}/service/${serviceId}`, {
    params: { page, limit },
  });
  return response.data;
};


// Retrieve providers by service ID with pagination
export const getServiceProvidersByServiceSlug = async ({
  serviceSlug,
  page = 1,
  limit = 10,
}) => {
  const response = await api.get(`${SERVICE_PROVIDERS}/service-slug/${serviceSlug}`, {
    params: { page, limit },
  });
  return response.data;
};

// Retrieve providers by location ID with pagination
export const getServiceProvidersByLocation = async ({
  locationId,
  page = 1,
  limit = 10,
}) => {
  const response = await api.get(
    `${SERVICE_PROVIDERS}/location/${locationId}`,
    {
      params: { page, limit },
    },
  );
  return response.data;
};

// Retrieve the top three service providers
export const getTopServiceProviders = async ({ locationId }) => {
  let params = {};
  if (locationId) {
    params.locationId = locationId;
  }
  const response = await api.get(`${SERVICE_PROVIDERS}/top`, { params });
  return response.data;
};

// Retrieve the ten latest service providers
export const getLatestServiceProviders = async () => {
  const response = await api.get(`${SERVICE_PROVIDERS}/latest`);
  return response.data;
};

// Retrieve a custom number of service providers
export const getServiceProvidersByLimit = async ({ limit = 10 } = {}) => {
  const response = await api.get(`${SERVICE_PROVIDERS}/limit`, {
    params: { limit },
  });
  return response.data;
};

// Update a service provider completely
export const updateServiceProvider = async ({ id, data }) => {
  const response = await api.put(`${SERVICE_PROVIDERS}/${id}`, data);
  console.log(response.data);
  console.log("response.data");

  return response.data;
};

// Partially update a service provider
export const patchServiceProvider = async ({ id, data }) => {
  const response = await api.patch(`${SERVICE_PROVIDERS}/${id}`, data);
  return response.data;
};

// Delete a service provider
export const deleteServiceProvider = async (id) => {
  const response = await api.delete(`${SERVICE_PROVIDERS}/${id}`);
  return response.data;
};
