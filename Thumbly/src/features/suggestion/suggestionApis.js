import api from "../../lib/axios";

// Base API URL configured via Vite environment variable or local fallback
const SUGGESTIONS_URL = `/suggestion`;

/**
 * Frontend service class encapsulating all API calls related to Suggestions.
 */
  /**
   * Builds request headers including the auth token when the user is logged in.
   *
   * @returns {Object} api config object with Authorization header if token exists
   */

  /**
   * Submits a new suggestion containing `message` and `status` from the frontend.
   * Sends the auth token if available so the backend links `userId` or marks as `guest`.
   *
   * @param {Object} payload - Suggestion data sent from UI
   * @param {string} [payload.message] - Suggestion message text
   * @param {string} [payload.status] - Suggestion status value (e.g., 'pending', 'open')
   * @returns {Promise<Object>} Created suggestion response from backend
   */
   export async function sendSuggestion(payload) {
    try {
      const response = await api.post(SUGGESTIONS_URL, payload);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: "Failed to submit suggestion." };
    }
  }

  /**
   * Retrieves suggestions from the backend with optional filter parameters.
   *
   * @param {Object} [params={}] - Optional query filters (status, isRead, isHighlighted, senderType)
   * @returns {Promise<Object>} List of suggestions and count
   */
   export async function getSuggestions(params = {}) {
    try {
      const response = await api.get(SUGGESTIONS_URL, {
        params,
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: "Failed to fetch suggestions." };
    }
  }

  /**
   * Fetches a single suggestion by ID (also triggers read tracking on the backend).
   *
   * @param {string} suggestionId - Unique ID of the suggestion
   * @returns {Promise<Object>} Suggestion details response
   */
   export async function readSuggestionById(suggestionId) {
    try {
      const response = await api.get(`${SUGGESTIONS_URL}/${suggestionId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: "Failed to read suggestion." };
    }
  }

  /**
   * Explicitly marks a suggestion as read (or unread).
   *
   * @param {string} suggestionId - Unique ID of the suggestion
   * @param {boolean} [isRead=true] - Desired read state
   * @returns {Promise<Object>} Updated suggestion response
   */
   export async function markAsRead(suggestionId, isRead = true) {
    try {
      const response = await api.patch(
        `${SUGGESTIONS_URL}/${suggestionId}/read`,
        { isRead },
      );
      return response.data;
    } catch (error) {
      throw (
        error.response?.data || {
          message: "Failed to mark suggestion as read.",
        }
      );
    }
  }

  /**
   * Marks or unmarks a suggestion as a good/highlighted suggestion.
   *
   * @param {string} suggestionId - Unique ID of the suggestion
   * @param {boolean} [isHighlighted] - Optional explicit boolean; toggles if omitted
   * @returns {Promise<Object>} Updated suggestion response
   */
   export async function markGoodSuggestion(suggestionId, isHighlighted) {
    try {
      const body = isHighlighted !== undefined ? { isHighlighted } : {};
      const response = await api.patch(
        `${SUGGESTIONS_URL}/${suggestionId}/highlight`,
        body,
      );
      return response.data;
    } catch (error) {
      throw (
        error.response?.data || { message: "Failed to mark good suggestion." }
      );
    }
  }

  /**
   * Updates an existing suggestion's fields (such as `message` or `status`).
   *
   * @param {string} suggestionId - Unique ID of the suggestion
   * @param {Object} updateData - Fields to update
   * @returns {Promise<Object>} Updated suggestion response
   */
   export async function updateSuggestion(suggestionId, updateData) {
    try {
      const response = await api.put(
        `${SUGGESTIONS_URL}/${suggestionId}`,
        updateData,
      );
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: "Failed to update suggestion." };
    }
  }

  /**
   * Deletes a suggestion permanently by ID.
   *
   * @param {string} suggestionId - Unique ID of the suggestion
   * @returns {Promise<Object>} Deletion confirmation response
   */
   export async function deleteSuggestion(suggestionId) {
    try {
      const response = await api.delete(`${SUGGESTIONS_URL}/${suggestionId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: "Failed to delete suggestion." };
    }
  }

