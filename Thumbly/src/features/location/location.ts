import axios, { AxiosInstance } from "axios";
import api from "../../lib/axios";

/**
 * Location record structure returned by the backend API.
 */
export interface LocationItem {
  _id: string;
  name?: string;
  place?: string;
  district: string;
  state?: string;
  country?: string;
  pincode?: string;
  coordinates?: {
    type: "Point";
    coordinates: [number, number]; // [longitude, latitude]
  };
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

/**
 * Payload used when creating or replacing a location.
 */
export interface LocationPayload {
  name?: string;
  place?: string;
  district: string;
  state?: string;
  country?: string;
  pincode?: string;
  coordinates?: {
    type?: "Point";
    coordinates: [number, number]; // [longitude, latitude]
  };
  isActive?: boolean;
}

/**
 * Partial payload used when updating specific location fields via PATCH.
 */
export type PartialLocationPayload = Partial<LocationPayload>;

/**
 * Standard API response wrapper returned by location endpoints.
 */
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}

/**
 * Query parameters for finding the nearest location by coordinates.
 */
export interface NearestLocationParams {
  lat: number;
  lng: number;
  maxDistance?: number;
}



/**
 * Fetch all locations from the backend.
 */
export async function getAllLocations(): Promise<ApiResponse<LocationItem[]>> {
  const response = await api.get<ApiResponse<LocationItem[]>>("/");
  return response.data;
}

/**
 * Fetch a single location by its MongoDB ID.
 */
export async function getSingleLocationById(
  id: string
): Promise<ApiResponse<LocationItem>> {
  const response = await api.get<ApiResponse<LocationItem>>(`/${id}`);
  return response.data;
}

/**
 * Create a new location record.
 */
export async function createNewLocation(
  payload: LocationPayload
): Promise<ApiResponse<LocationItem>> {
  const response = await api.post<ApiResponse<LocationItem>>(
    "/",
    payload
  );
  return response.data;
}

/**
 * Replace an existing location record completely by ID (PUT).
 */
export async function updateLocationById(
  id: string,
  payload: LocationPayload
): Promise<ApiResponse<LocationItem>> {
  const response = await api.put<ApiResponse<LocationItem>>(
    `/${id}`,
    payload
  );
  return response.data;
}

/**
 * Partially update an existing location record by ID (PATCH).
 */
export async function partiallyUpdateLocationById(
  id: string,
  payload: PartialLocationPayload
): Promise<ApiResponse<LocationItem>> {
  const response = await api.patch<ApiResponse<LocationItem>>(
    `/${id}`,
    payload
  );
  return response.data;
}

/**
 * Delete an existing location record by ID (DELETE).
 */
export async function deleteLocationById(
  id: string
): Promise<ApiResponse<LocationItem>> {
  const response = await api.delete<ApiResponse<LocationItem>>(
    `/${id}`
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
}: NearestLocationParams): Promise<ApiResponse<LocationItem>> {
  const response = await api.get<ApiResponse<LocationItem>>(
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