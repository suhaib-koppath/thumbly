import api from "../../lib/axios";

const SERVICE = "/service";

/**
 * Fetch paginated services with optional search, location population, and status filtering.
 */
export const getServices= async({
  page = 1,
  limit = 5,
  search = "",
  locationsId = "",
  status = "",
}) => {
  const trimmedSearch = search.trim();
  const normalizedStatus = status.trim();

  // Build query params cleanly and omit empty/default-all filters
  const params= {
    page,
    limit,
    locationsId,
  };

  if (trimmedSearch) {
    params.search = trimmedSearch;
  }

  if (normalizedStatus && normalizedStatus.toLowerCase() !== "all") {
    params.status = normalizedStatus;
  }

  const response = await api.get(SERVICE, {
    params,
  });

  return response.data;
}

/**
 * Fetch a single service by slug.
 */
export async function getServiceBySlug({
  slug,
  locations = true,
}) {
  const response = await api.get(
    `${SERVICE}/slug/${slug}?locations=${locations}`,
  );
  return response.data;
}

/**
 * Create a new Service record.
 */
export async function createNewService(payload) {
  const response = await api.post(`${SERVICE}/`, payload);
  return response.data;
}

/**
 * Replace an existing service completely by ID (PUT).
 */
export async function updateService(id, payload) {
  const response = await api.put(`${SERVICE}/${id}`, payload);
  return response.data;
}

/**
 * Partially update an existing location record by ID (PATCH).
 */

/**
 * Delete an existing location record by ID (DELETE).
 */
export async function deleteService(id) {
  console.log(`Deleting service with ID: ${id}`);
  const response = await api.delete(`${SERVICE}/${id}`);
  return response.data;
}

/**
 * Fetch the nearest active location using latitude and longitude coordinates.
 */
