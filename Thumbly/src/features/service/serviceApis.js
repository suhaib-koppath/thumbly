import api from "../../lib/axios";

const SERVICE = "/service";

/**
 * Fetch all services from the backend.
 */
export async function getServices({
  page = 1,
  limit = 10,
  search = "",
  providers = false,
  locations = true,
  status = "",
}) {
  const response = await api.get(
    `${SERVICE}?page=${page}&limit=${limit}&search=${search}&locations=${locations}&status=${status}`,
  );
  return response.data;
}

/**
 * Fetch a single service by slug.
 */
export async function getServiceBySlug({
  slug,
  providers = false,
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
  const response = await api.delete(`${SERVICE}/${id}`);
  return response.data;
}

/**
 * Fetch the nearest active location using latitude and longitude coordinates.
 */
