import api from "../../lib/axios";

const LOCATION = '/location'

/**
 * Fetch all locations from the backend.
 */
export async function getAllLocations() {
  const response = await api.get(`${LOCATION}/`);
  return response.data;
}

/**
 * Fetch a single location by its MongoDB ID.
 */
export async function getSingleLocationById(
  id
) {
  const response = await api.get(`${LOCATION}/${id}`);
  return response.data;
}

/**
 * Create a new location record.
 */
export async function createNewLocation(
  payload
) {
  const response = await api.post(
    `${LOCATION}/`,
    payload
  );
  return response.data;
}

/**
 * Replace an existing location record completely by ID (PUT).
 */
export async function updateLocationById(
  id,
  payload
) {
  const response = await api.put(
    `${LOCATION}/${id}`,
    payload
  );
  return response.data;
}

/**
 * Partially update an existing location record by ID (PATCH).
 */
export async function partiallyUpdateLocationById(
  id,
  payload
) {
  const response = await api.patch>>(
    `${LOCATION}/${id}`,
    payload
  );
  return response.data;
}

/**
 * Delete an existing location record by ID (DELETE).
 */
export async function deleteLocationById(
  id
) {
  const response = await api.delete>>(
    `${LOCATION}/${id}`
  );
  return response.data;
}

/**
 * Fetch the nearest active location using latitude and longitude coordinates.
 */
export async function getNearestLocation({
  lat,
  lng,
  maxDistance,
}) {
  const response = await api.get(
    "/nearest",
    {
      params: {
        lat,
        lng,
        ...(maxDistance !== undefined ? { maxDistance } : {}),
      },
    }
  );
  return response.data;
}

export default api;