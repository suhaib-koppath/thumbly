import api from "../../lib/axios";

const CONTACT_ROUTES = {
  BASE: "/contactinfo",
  PRIMARY: "/contactinfo/primary",
  BY_ID: (id) => `/contactinfo/${encodeURIComponent(id)}`,
};

class ContactServiceApis {
  /**
   * Creates a new contact information record.
   * Route: POST /api/contact
   *
   * @param {Object} payload - Contact details to store
   * @param {string} payload.mobileNumber - Primary contact mobile number (required)
   * @param {string} payload.whatsappNumber - Primary WhatsApp number (required)
   * @param {string} payload.email - Official contact email address (required)
   * @param {Object} [payload.customerContact] - Customer support contact details
   * @param {string} [payload.customerContact.phone] - Customer care phone number
   * @param {string} [payload.customerContact.email] - Customer care email address
   * @param {string} [payload.customerContact.supportHours] - Support availability hours
   * @param {Object} payload.mainBranchLocation - Main branch address and location details
   * @param {string} [payload.mainBranchLocation.branchName] - Branch title (default: "Main Branch")
   * @param {string} payload.mainBranchLocation.addressLine1 - Primary street/building address (required)
   * @param {string} [payload.mainBranchLocation.addressLine2] - Secondary address line
   * @param {string} [payload.mainBranchLocation.city] - City name
   * @param {string} [payload.mainBranchLocation.state] - State or province name
   * @param {string} [payload.mainBranchLocation.postalCode] - PIN or ZIP code
   * @param {string} [payload.mainBranchLocation.country] - Country name
   * @param {string} [payload.mainBranchLocation.googleMapsUrl] - Google Maps link
   * @param {Object} [payload.mainBranchLocation.coordinates] - Geographic coordinates
   * @param {number|null} [payload.mainBranchLocation.coordinates.lat] - Latitude coordinate
   * @param {number|null} [payload.mainBranchLocation.coordinates.lng] - Longitude coordinate
   * @param {boolean} [payload.isActive=true] - Active status flag
   * @returns {Promise<Object>} Created contact response from the server
   */
  async createContact(payload = {}) {
    const response = await api.post(CONTACT_ROUTES.BASE, payload);
    return response?.data ?? response;
  }

  /**
   * Retrieves all contact information records with optional status filtering.
   * Route: GET /api/contact
   *
   * @param {Object} [params={}] - Query parameters
   * @param {boolean|string} [params.isActive] - Filter by active status ("true" or "false")
   * @returns {Promise<Object>} List of contact records
   */
  async getAllContacts(params = {}) {
    const response = await api.get(CONTACT_ROUTES.BASE, { params });
    return response?.data ?? response;
  }

  /**
   * Retrieves the primary active contact record for display on the website.
   * Route: GET /api/contact/primary
   *
   * @returns {Promise<Object>} Primary contact record
   */
  async getPrimaryContact() {
    const response = await api.get(CONTACT_ROUTES.PRIMARY);
    return response?.data ?? response;
  }

  /**
   * Retrieves a single contact information record by ID.
   * Route: GET /api/contact/:id
   *
   * @param {string} id - MongoDB ObjectId of the contact record (required)
   * @returns {Promise<Object>} Single contact record
   */
  async getContactById(id) {
    if (!id) {
      throw new Error("Contact ID is required.");
    }

    const response = await api.get(CONTACT_ROUTES.BY_ID(id));
    return response?.data ?? response;
  }

  /**
   * Updates an existing contact information record by ID.
   * Route: PUT /api/contact/:id
   *
   * @param {string} id - MongoDB ObjectId of the contact record (required)
   * @param {Object} payload - Fields to update (mobileNumber, whatsappNumber, email, customerContact, mainBranchLocation, isActive)
   * @returns {Promise<Object>} Updated contact record
   */
  async updateContact(id, payload = {}) {
    if (!id) {
      throw new Error("Contact ID is required.");
    }

    const response = await api.put(CONTACT_ROUTES.BY_ID(id), payload);
    return response?.data ?? response;
  }

  /**
   * Deletes a contact information record by ID.
   * Route: DELETE /api/contact/:id
   *
   * @param {string} id - MongoDB ObjectId of the contact record (required)
   * @returns {Promise<Object>} Deleted contact confirmation response
   */
  async deleteContact(id) {
    if (!id) {
      throw new Error("Contact ID is required.");
    }

    const response = await api.delete(CONTACT_ROUTES.BY_ID(id));
    return response?.data ?? response;
  }
}

export default new ContactServiceApis();