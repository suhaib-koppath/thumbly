import axios from 'axios';

// Base URL from environment variable or fallback to local server
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const ENDPOINT = `${API_BASE_URL}/contact-messages`;

/**
 * Service class containing all frontend API calls for Contact Messages.
 */
class ContactMessageService {
  /**
   * Helper method to attach the Authorization token if the user is logged in.
   * @returns {Object} Axios request configuration with headers
   */
  getAuthHeaders() {
    const token = localStorage.getItem('token');
    return token
      ? { headers: { Authorization: `Bearer ${token}` } }
      : {};
  }

  /**
   * Sends a new contact form submission (subject and message) to the backend.
   * Automatically attaches auth token if available so the backend knows login status.
   *
   * @param {Object} payload - The contact form data
   * @param {string} [payload.subject] - Optional subject of the message
   * @param {string} [payload.message] - Optional body content of the message
   * @returns {Promise<Object>} Server response containing created data and login status
   */
  async submitContactMessage(payload) {
    try {
      const response = await axios.post(
        ENDPOINT,
        payload,
        this.getAuthHeaders()
      );
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Network error while submitting message.' };
    }
  }

  /**
   * Fetches all submitted contact messages from the server.
   * Typically used in an admin dashboard to view user inquiries.
   *
   * @returns {Promise<Object>} Server response containing list of messages and total count
   */
  async fetchAllContactMessages() {
    try {
      const response = await axios.get(ENDPOINT, this.getAuthHeaders());
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to fetch contact messages.' };
    }
  }

  /**
   * Fetches details of a specific contact message using its unique MongoDB ID.
   *
   * @param {string} messageId - The unique ID of the contact message
   * @returns {Promise<Object>} Server response containing the single message object
   */
  async fetchContactMessageById(messageId) {
    try {
      const response = await axios.get(
        `${ENDPOINT}/${messageId}`,
        this.getAuthHeaders()
      );
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to fetch the contact message.' };
    }
  }

  /**
   * Updates an existing contact message's subject or message content by ID.
   *
   * @param {string} messageId - The unique ID of the contact message to update
   * @param {Object} updatedData - Object containing updated subject and/or message
   * @returns {Promise<Object>} Server response containing the updated message object
   */
  async updateContactMessage(messageId, updatedData) {
    try {
      const response = await axios.put(
        `${ENDPOINT}/${messageId}`,
        updatedData,
        this.getAuthHeaders()
      );
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to update the contact message.' };
    }
  }

  /**
   * Permanently deletes a contact message from the database using its ID.
   *
   * @param {string} messageId - The unique ID of the contact message to delete
   * @returns {Promise<Object>} Server confirmation response
   */
  async deleteContactMessage(messageId) {
    try {
      const response = await axios.delete(
        `${ENDPOINT}/${messageId}`,
        this.getAuthHeaders()
      );
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to delete the contact message.' };
    }
  }
}

export default new ContactMessageService();